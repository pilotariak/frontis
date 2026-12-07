import { adminLeagues, checkLeague } from "./admin";
import { renderInventoryPage } from "./inventory-page";
import { logRouteError } from "./log";
import { BadRequestError, checkIds } from "./params";
import { CRON_LEAGUES, getDatabase, scrapers } from "./scraper";
import type { Env } from "./types";

/**
 * The /admin/inventory page: what D1 holds for each league the scheduler
 * supports, and what it does not. `/scrape_infos` stores every competition the
 * league site lists, so a competition in D1 without results or rankings is one
 * that was never scraped. The list is as fresh as the last /scrape_infos: a
 * season the site added since is not in D1, so the page cannot show it.
 *
 * The page reads two JSON routes, D1 alone, never the league site:
 * - /admin/inventory/league: the league's competitions, each with the counts of
 *   its results and rankings;
 * - /admin/inventory/competition: one competition's counts per specialty and
 *   category. The page crosses them with /admin/options, which reads what the
 *   league site offers, to show the combinations with nothing stored.
 *
 * The schema keeps no ingestion time, so the only time signal is the range of
 * the stored match dates.
 */

/** One competition of a league, with what D1 holds for it. */
export interface InventoryCompetition {
  id: number;
  /** null for a row that /scrape_infos did not write: no scrape route takes it. */
  source_id: string | null;
  name: string;
  enabled: boolean;
  results: number;
  /** Distinct specialties, categories and specialty × category pairs with results. */
  specialties: number;
  categories: number;
  combinations: number;
  /** Results stored without a score: matches not played when they were scraped. */
  unscored: number;
  /** The first and last match dates, YYYY-MM-DD, or null without a dated result. */
  firstMatch: string | null;
  lastMatch: string | null;
  /** Rankings stored: one per specialty × category. */
  rankings: number;
  /** Rankings with a Champion row; the others still change, and the cron refreshes them. */
  finalRankings: number;
  rankedTeams: number;
}

const HTML_HEADERS = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" };
const JSON_HEADERS = { "Content-Type": "application/json" };

/**
 * date_match as YYYY-MM-DD, so MIN and MAX order by date. The scrapers store
 * DD/MM/YYYY; anything else, such as the "" of a result without a date, is NULL.
 */
const ISO_DATE = `CASE WHEN date_match LIKE '__/__/____'
  THEN substr(date_match, 7, 4) || '-' || substr(date_match, 4, 2) || '-' || substr(date_match, 1, 2) END`;

/** A ranking is final once it has a Champion row: the cron's rule (index.ts, refreshRankings). */
const RANKINGS_BY_PAGE = `SELECT competition_id, specialty_id, category_id,
    COUNT(*) AS teams, MAX(phase = 'Champion') AS final
  FROM rankings`;

/**
 * Every competition of the league, newest source_id first, with its counts.
 * One D1 batch: one subrequest for the five queries.
 */
async function leagueInventory(env: Env, league: string) {
  const db = getDatabase(env, league);
  const [registered, lookups, competitions, results, rankings] = await db.batch([
    db.prepare("SELECT name FROM leagues WHERE acronym = ?").bind(league),
    db.prepare(
      `SELECT (SELECT COUNT(*) FROM specialties) AS specialties,
              (SELECT COUNT(*) FROM categories) AS categories,
              (SELECT COUNT(*) FROM clubs) AS clubs,
              (SELECT COUNT(*) FROM phases) AS phases`
    ),
    db.prepare(
      `SELECT id, source_id, name, enabled FROM competitions
       ORDER BY source_id IS NULL, source_id DESC, id DESC`
    ),
    db.prepare(
      `SELECT competition_id AS id, COUNT(*) AS results,
         COUNT(DISTINCT specialty_id) AS specialties,
         COUNT(DISTINCT category_id) AS categories,
         COUNT(DISTINCT specialty_id || ':' || category_id) AS combinations,
         SUM(scores IS NULL OR scores = '') AS unscored,
         MIN(${ISO_DATE}) AS first_match, MAX(${ISO_DATE}) AS last_match
       FROM results GROUP BY competition_id`
    ),
    db.prepare(
      `SELECT competition_id AS id, COUNT(*) AS rankings, SUM(final) AS final, SUM(teams) AS teams
       FROM (${RANKINGS_BY_PAGE} GROUP BY competition_id, specialty_id, category_id)
       GROUP BY competition_id`
    ),
  ]);

  type ResultsRow = {
    id: number;
    results: number;
    specialties: number;
    categories: number;
    combinations: number;
    unscored: number;
    first_match: string | null;
    last_match: string | null;
  };
  type RankingsRow = { id: number; rankings: number; final: number; teams: number };
  const resultsOf = new Map((results!.results as ResultsRow[]).map((r) => [r.id, r]));
  const rankingsOf = new Map((rankings!.results as RankingsRow[]).map((r) => [r.id, r]));

  const rows = competitions!.results as { id: number; source_id: string | null; name: string; enabled: number }[];
  return {
    league,
    name: (registered!.results[0] as { name: string } | undefined)?.name ?? null,
    url: scrapers[league]!.baseUrl,
    nightly: CRON_LEAGUES.includes(league),
    lookups: lookups!.results[0] as { specialties: number; categories: number; clubs: number; phases: number },
    competitions: rows.map((c): InventoryCompetition => {
      const r = resultsOf.get(c.id);
      const k = rankingsOf.get(c.id);
      return {
        id: c.id,
        source_id: c.source_id,
        name: c.name,
        enabled: c.enabled === 1,
        results: r?.results ?? 0,
        specialties: r?.specialties ?? 0,
        categories: r?.categories ?? 0,
        combinations: r?.combinations ?? 0,
        unscored: r?.unscored ?? 0,
        firstMatch: r?.first_match ?? null,
        lastMatch: r?.last_match ?? null,
        rankings: k?.rankings ?? 0,
        finalRankings: k?.final ?? 0,
        rankedTeams: k?.teams ?? 0,
      };
    }),
  };
}

/**
 * One competition's results and rankings per specialty × category, with the
 * names of the specialties and categories they name. One D1 batch.
 */
async function competitionInventory(env: Env, league: string, competitionId: string) {
  checkIds({ competition: competitionId });
  const db = getDatabase(env, league);
  const named = (table: string, column: string) =>
    db
      .prepare(
        `SELECT id, name FROM ${table} WHERE id IN (
           SELECT ${column} FROM results WHERE competition_id = ?
           UNION SELECT ${column} FROM rankings WHERE competition_id = ?)
         ORDER BY name`
      )
      .bind(competitionId, competitionId);

  const [competition, results, rankings, specialties, categories] = await db.batch([
    db.prepare("SELECT id, source_id, name, enabled FROM competitions WHERE id = ?").bind(competitionId),
    db
      .prepare(
        `SELECT specialty_id AS specialty, category_id AS category, COUNT(*) AS count,
           SUM(scores IS NULL OR scores = '') AS unscored,
           MIN(${ISO_DATE}) AS first_match, MAX(${ISO_DATE}) AS last_match
         FROM results WHERE competition_id = ?
         GROUP BY specialty_id, category_id ORDER BY specialty_id, category_id`
      )
      .bind(competitionId),
    db
      .prepare(
        `SELECT specialty_id AS specialty, category_id AS category, teams, final
         FROM (${RANKINGS_BY_PAGE} WHERE competition_id = ? GROUP BY specialty_id, category_id)
         ORDER BY specialty_id, category_id`
      )
      .bind(competitionId),
    named("specialties", "specialty_id"),
    named("categories", "category_id"),
  ]);

  const row = competition!.results[0] as
    | { id: number; source_id: string | null; name: string; enabled: number }
    | undefined;
  if (!row) throw new BadRequestError(`Competition with id '${competitionId}' not found in database`);

  type ResultsRow = {
    specialty: number;
    category: number;
    count: number;
    unscored: number;
    first_match: string | null;
    last_match: string | null;
  };
  type RankingsRow = { specialty: number; category: number; teams: number; final: number };
  return {
    competition: { id: row.id, source_id: row.source_id, name: row.name, enabled: row.enabled === 1 },
    results: (results!.results as ResultsRow[]).map((r) => ({
      specialty: r.specialty,
      category: r.category,
      count: r.count,
      unscored: r.unscored,
      firstMatch: r.first_match,
      lastMatch: r.last_match,
    })),
    rankings: (rankings!.results as RankingsRow[]).map((r) => ({
      specialty: r.specialty,
      category: r.category,
      teams: r.teams,
      final: r.final === 1,
    })),
    specialties: specialties!.results as { id: number; name: string }[],
    categories: categories!.results as { id: number; name: string }[],
  };
}

/** Answer an /admin/inventory route, or null when the path is not one. */
export async function handleInventory(url: URL, env: Env, version: string): Promise<Response | null> {
  if (url.pathname === "/admin/inventory" || url.pathname === "/admin/inventory/") {
    return new Response(renderInventoryPage(adminLeagues(env), version), { headers: HTML_HEADERS });
  }
  if (url.pathname !== "/admin/inventory/league" && url.pathname !== "/admin/inventory/competition") return null;

  const started = Date.now();
  try {
    const league = checkLeague(env, url.searchParams.get("league"));
    if (url.pathname === "/admin/inventory/league") return Response.json(await leagueInventory(env, league));

    const competition = url.searchParams.get("competition");
    if (!competition) throw new BadRequestError("missing required parameter: competition");
    return Response.json(await competitionInventory(env, league, competition));
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const status = err instanceof BadRequestError ? 400 : 500;
    logRouteError(url, started, status, err);
    return new Response(JSON.stringify({ error: msg }), { status, headers: JSON_HEADERS });
  }
}
