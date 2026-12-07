import { Database } from "bun:sqlite";
import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import worker from "./index";
import { renderAdminPage } from "./admin-page";
import { renderInventoryPage } from "./inventory-page";
import type { Env } from "./types";
import { version } from "../../../package.json";

// ── D1 on SQLite ─────────────────────────────────────────────────────────────
//
// The inventory is SQL only, so its tests run it on a real SQLite database
// built by the repository's migrations, rather than matching SQL patterns.

const MIGRATIONS = join(import.meta.dir, "../../../database/migrations");

function migrated(): Database {
  const sqlite = new Database(":memory:");
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort()) {
    sqlite.run(readFileSync(join(MIGRATIONS, file), "utf8"));
  }
  return sqlite;
}

type Value = string | number | null;

/** The D1 calls the scheduler makes, run on a bun:sqlite database. */
function asD1(sqlite: Database): D1Database {
  const statement = (sql: string, bindings: Value[]) => ({
    bind: (...values: Value[]) => statement(sql, values),
    all: async () => ({ results: sqlite.query(sql).all(...bindings) }),
    first: async () => sqlite.query(sql).get(...bindings) ?? null,
  });
  return {
    prepare: (sql: string) => statement(sql, []),
    batch: async (statements: { all: () => Promise<unknown> }[]) => Promise.all(statements.map((s) => s.all())),
  } as unknown as D1Database;
}

/**
 * Competition 100 has results and rankings, 101 nothing, 102 rankings only,
 * 103 no source_id. The dates of 100 sort one way as DD/MM/YYYY text and the
 * other way as dates, and one has no date at all.
 */
function lcapb(): Database {
  const sqlite = migrated();
  sqlite.run(`
    INSERT INTO leagues (name, acronym, url) VALUES ('Comité Côte d''Argent', 'lcapb', 'https://lcapb.example');
    INSERT INTO specialties (id, source_id, name) VALUES (1, '1', 'Pala'), (2, '2', 'Paleta'), (3, '3', 'Xare');
    INSERT INTO categories (id, source_id, name) VALUES (10, '1', '1ère Série'), (11, '2', '2ème Série');
    INSERT INTO clubs (id, source_id, name) VALUES (1, '1', 'CA BEGLAIS'), (2, '2', 'AVIRON BAYONNAIS');
    INSERT INTO phases (id, source_id, name) VALUES (1, '1', 'Poule 1');
    INSERT INTO competitions (id, source_id, name, enabled) VALUES
      (100, '20260501', 'Championnat 2026', 1),
      (101, '20260502', 'Jeunes 2026', 0),
      (102, '20250501', 'Championnat 2025', 0),
      (103, NULL, 'Legacy', 0);
    INSERT INTO results (competition_id, specialty_id, category_id, club_a_id, club_b_id, date_match, phase, scores) VALUES
      (100, 1, 10, 1, 2, '15/01/2026', 'P 1', '40/35'),
      (100, 1, 10, 1, 2, '20/12/2025', 'P 2', NULL),
      (100, 1, 10, 1, 2, '', 'P 3', '40/12'),
      (100, 2, 11, 2, 1, '01/01/2026', 'P 1', '15/10 15/13');
    INSERT INTO rankings (id, competition_id, specialty_id, category_id, club_id, team_number, rank, phase) VALUES
      (1, 100, 1, 10, 1, 1, 1, 'Champion'),
      (2, 100, 1, 10, 2, 1, 2, 'Finale'),
      (3, 100, 2, 11, 1, 1, 1, 'Finale'),
      (4, 102, 3, 10, 2, 1, 1, 'Champion');
  `);
  return sqlite;
}

function envWith(parts: Partial<Env>): Env {
  const none = asD1(migrated());
  return {
    DB_LEAGUE_LCAPB: none,
    DB_LEAGUE_LIDFPB: none,
    DB_LEAGUE_CTPB: none,
    DB_LEAGUE_LLPB: none,
    DB_LEAGUE_FFPB: none,
    SELF: { fetch: mock() } as unknown as Fetcher,
    ...parts,
  };
}

const get = (path: string, env: Env) => worker.fetch(new Request(`https://scheduler.internal${path}`), env);
const body = (res: Response) => res.json() as Promise<Record<string, unknown>>;

beforeEach(() => {
  // logRouteError writes the expected 400 and 500 answers.
  spyOn(console, "error").mockImplementation(() => {});
  spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => mock.restore());

// ── /admin/inventory/league ──────────────────────────────────────────────────

describe("/admin/inventory/league", () => {
  test("lists every competition, newest source_id first, with what D1 holds for it", async () => {
    const res = await get("/admin/inventory/league?league=lcapb", envWith({ DB_LEAGUE_LCAPB: asD1(lcapb()) }));
    expect(res.status).toBe(200);
    const json = await body(res);

    expect(json.league).toBe("lcapb");
    expect(json.name).toBe("Comité Côte d'Argent");
    // The URL is the scraper's own, as /admin/league answers it.
    expect(json.url).toBe("https://lcapb.euskalpilota.fr/resultats.php");
    expect(json.nightly).toBe(true);
    expect(json.lookups).toEqual({ specialties: 3, categories: 2, clubs: 2, phases: 1 });

    const none = {
      enabled: false, results: 0, specialties: 0, categories: 0, combinations: 0, unscored: 0,
      firstMatch: null, lastMatch: null, rankings: 0, finalRankings: 0, rankedTeams: 0,
    };
    expect(json.competitions).toEqual([
      { ...none, id: 101, source_id: "20260502", name: "Jeunes 2026" },
      {
        id: 100,
        source_id: "20260501",
        name: "Championnat 2026",
        enabled: true,
        results: 4,
        specialties: 2,
        categories: 2,
        combinations: 2,
        unscored: 1,
        // As dates, not as DD/MM/YYYY text, and without the undated result.
        firstMatch: "2025-12-20",
        lastMatch: "2026-01-15",
        rankings: 2,
        finalRankings: 1,
        rankedTeams: 3,
      },
      { ...none, id: 102, source_id: "20250501", name: "Championnat 2025", rankings: 1, finalRankings: 1, rankedTeams: 1 },
      { ...none, id: 103, source_id: null, name: "Legacy" },
    ]);
  });

  test("answers an empty, unregistered league with no nightly run", async () => {
    const json = await body(await get("/admin/inventory/league?league=ctpb", envWith({})));
    expect(json).toMatchObject({ league: "ctpb", name: null, nightly: false, competitions: [] });
    expect(json.lookups).toEqual({ specialties: 0, categories: 0, clubs: 0, phases: 0 });
  });

  test("answers HTTP 400 to a missing or unsupported league", async () => {
    for (const path of ["/admin/inventory/league", "/admin/inventory/league?league=nope"]) {
      const res = await get(path, envWith({}));
      expect(res.status).toBe(400);
      expect((await body(res)).error).toMatch(/league/);
    }
  });

  test("answers HTTP 500 with the D1 error when the league's database has no migrations", async () => {
    const res = await get("/admin/inventory/league?league=ffpb", envWith({ DB_LEAGUE_FFPB: asD1(new Database(":memory:")) }));
    expect(res.status).toBe(500);
    expect((await body(res)).error).toContain("no such table");
  });
});

// ── /admin/inventory/competition ─────────────────────────────────────────────

describe("/admin/inventory/competition", () => {
  test("counts results and rankings per specialty and category, with their names", async () => {
    const res = await get(
      "/admin/inventory/competition?league=lcapb&competition=100",
      envWith({ DB_LEAGUE_LCAPB: asD1(lcapb()) })
    );
    expect(res.status).toBe(200);
    expect(await body(res)).toEqual({
      competition: { id: 100, source_id: "20260501", name: "Championnat 2026", enabled: true },
      results: [
        { specialty: 1, category: 10, count: 3, unscored: 1, firstMatch: "2025-12-20", lastMatch: "2026-01-15" },
        { specialty: 2, category: 11, count: 1, unscored: 0, firstMatch: "2026-01-01", lastMatch: "2026-01-01" },
      ],
      rankings: [
        { specialty: 1, category: 10, teams: 2, final: true },
        { specialty: 2, category: 11, teams: 1, final: false },
      ],
      specialties: [{ id: 1, name: "Pala" }, { id: 2, name: "Paleta" }],
      categories: [{ id: 10, name: "1ère Série" }, { id: 11, name: "2ème Série" }],
    });
  });

  test("names the specialties of a competition with rankings only", async () => {
    const json = await body(
      await get("/admin/inventory/competition?league=lcapb&competition=102", envWith({ DB_LEAGUE_LCAPB: asD1(lcapb()) }))
    );
    expect(json.results).toEqual([]);
    expect(json.specialties).toEqual([{ id: 3, name: "Xare" }]);
  });

  test("answers HTTP 400 to a missing, malformed or unknown competition", async () => {
    const env = envWith({ DB_LEAGUE_LCAPB: asD1(lcapb()) });
    const cases: [string, RegExp][] = [
      ["", /missing required parameter: competition/],
      ["&competition=abc", /Invalid competition: 'abc'/],
      ["&competition=999", /not found in database/],
    ];
    for (const [query, error] of cases) {
      const res = await get(`/admin/inventory/competition?league=lcapb${query}`, env);
      expect(res.status).toBe(400);
      expect((await body(res)).error).toMatch(error);
    }
  });
});

// ── The page ─────────────────────────────────────────────────────────────────

const scriptOf = (html: string) => /<script>([\s\S]*?)<\/script>/.exec(html)![1]!;

/** Top-level functions of the page's script, picked by name and run outside a browser. */
function functions<T>(names: string[]): T {
  const script = scriptOf(renderInventoryPage(["lcapb"], "1.0.0"));
  const sources = names.map((name) => new RegExp(`function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n {6}\\}\\n`).exec(script)![0]);
  return new Function(`${sources.join("")}; return { ${names.join(", ")} };`)() as T;
}

describe("/admin/inventory", () => {
  test("serves the page with the leagues and version filled in", async () => {
    const res = await get("/admin/inventory", envWith({}));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/html; charset=utf-8");
    const html = await res.text();
    expect(html).toContain(`<script type="application/json" id="leagues">["lcapb","lidfpb","ctpb","llpb","ffpb"]</script>`);
    expect(html).toContain(`<div class="version">v${version}</div>`);
    expect(html).toContain(`<a href="/admin/inventory" aria-current="page">Inventory</a>`);
  });

  test("links both pages from the header", () => {
    expect(renderAdminPage(["lcapb"], "1.0.0")).toContain(`<a href="/admin/inventory">Inventory</a>`);
    expect(renderInventoryPage(["lcapb"], "1.0.0")).toContain(`<a href="/admin">Load data</a>`);
  });

  test("keeps the inline script intact through the String.raw template", () => {
    const html = renderInventoryPage(["lcapb"], "1.0.0");
    expect(html).not.toContain("${");
    expect(() => new Function(scriptOf(html))).not.toThrow();
    // One request per league, so one failing D1 shows its error alone.
    expect(html).toContain(`fetchJson("/admin/inventory/league?" + new URLSearchParams({ league: league }))`);
    // What the site offers comes from the existing /admin/options route.
    expect(html).toContain(`d.site[k] = { offer: await fetchJson("/admin/options?" + params) };`);
  });

  test("escapes '<' in the leagues JSON island", () => {
    expect(renderInventoryPage(["</script>"], "1.0.0")).toContain(`["\\u003c/script>"]`);
  });

  test("tells loaded competitions from the ones never scraped", () => {
    type C = { name: string; source_id: string | null; results: number; rankings: number };
    const { statusOf, shown } = functions<{
      statusOf(c: C): { kind: string; label: string };
      shown(c: C, filter: string, query: string): boolean;
    }>(["loaded", "statusOf", "shown"]);
    const both = { name: "Championnat 2026", source_id: "20260501", results: 4, rankings: 2 };
    const empty = { name: "Jeunes 2026", source_id: "20260502", results: 0, rankings: 0 };
    const legacy = { name: "Legacy", source_id: null, results: 0, rankings: 1 };

    expect(statusOf(both)).toEqual({ kind: "ok", label: "Results and rankings" });
    expect(statusOf({ ...both, rankings: 0 }).label).toBe("Results only");
    expect(statusOf(legacy).label).toBe("Rankings only");
    expect(statusOf(empty)).toEqual({ kind: "", label: "Not loaded" });

    expect([both, empty, legacy].filter((c) => shown(c, "loaded", "")).map((c) => c.name)).toEqual(["Championnat 2026", "Legacy"]);
    expect([both, empty, legacy].filter((c) => shown(c, "empty", "")).map((c) => c.name)).toEqual(["Jeunes 2026"]);
    expect([both, empty, legacy].filter((c) => shown(c, "all", "2026050")).map((c) => c.name)).toEqual(["Championnat 2026", "Jeunes 2026"]);
    expect([both, empty, legacy].filter((c) => shown(c, "all", "LEG")).map((c) => c.name)).toEqual(["Legacy"]);
  });

  test("crosses what D1 stores with what the league site offers", () => {
    type Axis = { id: number; name: string; offered: boolean | null };
    type Matrix = {
      rows: Axis[];
      cols: Axis[];
      tally: { offered: number; filled: number; stored: number; outside: number; final: number };
      missing: string[];
    };
    const { buildMatrix, cellState } = functions<{
      buildMatrix(stored: unknown, offer: unknown, kind: string): Matrix;
      cellState(matrix: Matrix, row: Axis, col: Axis, kind: string): string;
    }>(["buildMatrix", "cellState"]);

    const stored = {
      results: [
        { specialty: 1, category: 10, count: 3 },
        { specialty: 4, category: 10, count: 2 },
      ],
      rankings: [
        { specialty: 1, category: 10, teams: 2, final: true },
        { specialty: 2, category: 11, teams: 1, final: false },
      ],
      specialties: [{ id: 1, name: "Pala" }, { id: 2, name: "Paleta" }, { id: 4, name: "Cesta" }],
      categories: [{ id: 10, name: "1ère Série" }, { id: 11, name: "2ème Série" }],
    };
    const offer = {
      specialties: [{ id: 2, name: "Paleta" }, { id: 1, name: "Pala" }, { id: null, name: "Xare" }],
      categories: [{ id: 10, name: "1ère Série" }, { id: 11, name: "2ème Série" }],
    };

    const results = buildMatrix(stored, offer, "results");
    // The site's order first, then what D1 stores and the site no longer offers.
    expect(results.rows).toEqual([
      { id: 2, name: "Paleta", offered: true },
      { id: 1, name: "Pala", offered: true },
      { id: 4, name: "Cesta", offered: false },
    ]);
    expect(results.cols.map((c) => c.offered)).toEqual([true, true]);
    expect(results.tally).toEqual({ offered: 4, filled: 1, stored: 2, outside: 1, final: 0 });
    // Offered by the site but unknown to D1: never scraped.
    expect(results.missing).toEqual(["Xare"]);

    const [paleta, pala, cesta] = results.rows as [Axis, Axis, Axis];
    const [first, second] = results.cols as [Axis, Axis];
    expect(cellState(results, pala, first, "results")).toBe("has");
    expect(cellState(results, paleta, second, "results")).toBe("empty");
    expect(cellState(results, cesta, second, "results")).toBe("off");
    expect(cellState(results, cesta, first, "results")).toBe("has");

    const rankings = buildMatrix(stored, offer, "rankings");
    expect(rankings.tally).toMatchObject({ offered: 4, filled: 2, stored: 2, final: 1 });
    expect(cellState(rankings, pala, first, "rankings")).toBe("has");
    expect(cellState(rankings, paleta, second, "rankings")).toBe("provisional");

    // Without the site's answer, D1 alone: nothing is marked as not offered.
    const alone = buildMatrix(stored, null, "results");
    expect(alone.rows).toEqual([
      { id: 4, name: "Cesta", offered: null },
      { id: 1, name: "Pala", offered: null },
    ]);
    expect(alone.cols).toEqual([{ id: 10, name: "1ère Série", offered: null }]);
    expect(alone.missing).toEqual([]);
    expect(cellState(alone, alone.rows[0]!, alone.cols[0]!, "results")).toBe("has");
  });
});

// ── / ────────────────────────────────────────────────────────────────────────

test("the help lists the inventory page", async () => {
  expect(await (await get("/", envWith({}))).text()).toContain("/admin/inventory");
});
