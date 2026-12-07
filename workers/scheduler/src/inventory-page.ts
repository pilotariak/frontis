/**
 * The /admin/inventory page: what D1 holds for each league, and what it does
 * not. Like the /admin page, it lives in a String.raw template: `${…}`
 * interpolates server-side values, so the inline script must use neither
 * backticks nor `${`. Names read from D1 or the league sites only ever reach
 * the DOM through textContent.
 *
 * One card per league sums up its competitions in D1. Choosing a league lists
 * them, each with its results and rankings. Choosing a competition shows a
 * specialty × category grid of what D1 stores, crossed with what the league
 * site offers for it, read through /admin/options when the grid is opened.
 *
 * The `:root` block is generated from DESIGN.md: edit DESIGN.md and run
 * `make tokens`, never the block itself.
 */
export function renderInventoryPage(leagues: string[], version: string): string {
  // A JSON island read by the script; "<" is escaped so no value can end the tag.
  const leaguesJson = JSON.stringify(leagues).replace(/</g, "\\u003c");

  return String.raw`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>Frontis Scheduler Inventory</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..800&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    [hidden] { display: none !important; }

    /* ── Design System Tokens ── */
    :root {
      --red:         #C8102E;
      --red-dark:    #970D25;
      --red-soft:    #FDE8EC;
      --red-border:  rgba(200,16,46,0.2);
      --cream:       #F7F4EF;
      --card:        #FFFDFC;
      --white:       #FFFFFF;
      --surface-alt: #F2EDE7;
      --line:        #E5DED6;
      --ink:         #141414;
      --text:        #262626;
      --muted:       #7A7A7A;
      --subtle:      #A8A49E;
      --green:       #1F7A5A;
      --green-soft:  #E6F4EE;
      --amber:       #C8900A;
      --amber-soft:  #FFF8E7;
      --panel:       #1E1E1E;
      --shadow:      rgba(103,18,31,0.10);
      --font: "Inter", Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    }

    body {
      background: var(--cream);
      color: var(--text);
      font-family: var(--font);
      font-size: 15px;
      line-height: 1.5;
      min-height: 100vh;
    }

    header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 32px;
      height: 64px;
      background: var(--white);
      border-bottom: 1px solid var(--line);
    }
    .logo {
      width: 32px; height: 32px;
      display: grid; place-items: center;
      background: var(--red);
      border-radius: 8px;
      color: var(--white);
      font-weight: 800;
      font-size: 14px;
    }
    .title { font-weight: 700; color: var(--ink); }
    .title span { color: var(--muted); font-weight: 500; }
    .nav { display: flex; gap: 4px; margin-left: 24px; }
    .nav a {
      padding: 6px 12px;
      border-radius: 9px;
      color: var(--muted);
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
    }
    .nav a:hover, .nav a[aria-current="page"] { color: var(--ink); background: var(--surface-alt); }
    .nav a:focus-visible { outline: 2px solid var(--red); outline-offset: 2px; }
    .version {
      margin-left: auto;
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      background: var(--surface-alt);
      border: 1px solid var(--line);
      border-radius: 9999px;
      padding: 4px 12px;
    }

    main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 32px 64px;
      display: grid;
      gap: 24px;
    }
    h1 { font-size: 28px; line-height: 1.2; color: var(--ink); letter-spacing: -0.02em; }
    h2 { font-size: 20px; line-height: 1.3; color: var(--ink); }
    .lede { color: var(--muted); margin-top: 6px; max-width: 760px; }
    .lede a, .hint a, .warning a { color: var(--red); }
    .label {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.4px;
      color: var(--muted);
    }
    .sr-only {
      position: absolute;
      width: 1px; height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }

    .card {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 16px;
      box-shadow: 0 1px 2px var(--shadow);
      padding: 28px;
      min-width: 0;
    }
    .card-head { display: flex; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
    .card-head > div { flex: 1 1 320px; min-width: 0; }
    .sub { font-size: 13px; color: var(--muted); margin-top: 2px; overflow-wrap: anywhere; }
    .sub code { font-family: var(--mono); font-size: 12px; }

    button {
      font: inherit;
      font-weight: 700;
      border: 1px solid transparent;
      border-radius: 10px;
      padding: 10px 20px;
      cursor: pointer;
    }
    button:focus-visible { outline: 2px solid var(--red); outline-offset: 2px; }
    .secondary { background: var(--white); color: var(--red); border-color: var(--red-border); }
    .secondary:hover { border-color: var(--red); }
    .small { padding: 6px 14px; font-size: 13px; }

    .badge {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      border-radius: 9999px;
      padding: 3px 10px;
      background: var(--surface-alt);
      color: var(--muted);
      white-space: nowrap;
    }
    .badge.ok { background: var(--green-soft); color: var(--green); }

    .segmented {
      display: inline-flex;
      padding: 4px;
      gap: 4px;
      background: var(--surface-alt);
      border: 1px solid var(--line);
      border-radius: 12px;
    }
    .segmented input { position: absolute; opacity: 0; pointer-events: none; }
    .segmented label {
      padding: 6px 16px;
      border-radius: 9px;
      font-size: 14px;
      font-weight: 600;
      color: var(--muted);
      cursor: pointer;
    }
    .segmented input:checked + label { background: var(--white); color: var(--ink); box-shadow: 0 1px 3px var(--shadow); }
    .segmented input:focus-visible + label { outline: 2px solid var(--red); outline-offset: 2px; }

    .hint { min-height: 22px; font-size: 13px; color: var(--muted); }
    .hint.error, .error { color: var(--red-dark); }
    .warning {
      font-size: 13px;
      color: var(--red-dark);
      background: var(--red-soft);
      border-radius: 10px;
      padding: 10px 14px;
    }

    /* ── League cards ── */
    .leagues { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin-top: 12px; }
    .league-card {
      display: grid;
      align-content: start;
      gap: 8px;
      padding: 18px;
      text-align: left;
      font-weight: 400;
      font-size: 13px;
      color: var(--text);
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 16px;
    }
    .league-card:hover { border-color: var(--red-border); }
    .league-card[aria-pressed="true"] { border-color: var(--red); box-shadow: inset 0 0 0 1px var(--red); }
    .league-card .acr { font-size: 15px; font-weight: 800; color: var(--ink); letter-spacing: 0.04em; }
    .league-card .name { color: var(--muted); overflow-wrap: anywhere; }
    .league-card .figure { font-weight: 600; color: var(--ink); }
    .league-card .figure.muted { font-weight: 400; color: var(--muted); }
    .league-card .badge { justify-self: start; }
    .meter { display: block; height: 6px; background: var(--surface-alt); border-radius: 9999px; overflow: hidden; }
    .meter span { display: block; height: 100%; background: var(--green); }

    /* ── League summary ── */
    .stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; margin: 20px 0 24px; }
    .stats div { background: var(--surface-alt); border-radius: 12px; padding: 12px 14px; min-width: 0; }
    .stats dt { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.2px; color: var(--muted); }
    .stats dd { font-size: 22px; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }
    .stats dd small { display: block; font-size: 12px; font-weight: 500; color: var(--muted); }

    .toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 12px; }
    .toolbar input[type="search"] {
      flex: 1 1 220px;
      font: inherit;
      font-size: 14px;
      color: var(--text);
      background: var(--white);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 8px 12px;
    }
    .toolbar input[type="search"]:focus-visible { outline: 2px solid var(--red); outline-offset: 1px; }
    .count { font-size: 13px; color: var(--muted); margin-left: auto; }

    .table-wrap { overflow-x: auto; }
    /* Fixed layout: the open competition's grid scrolls in its cell instead of
       widening the table. Child combinators keep these rules off that grid. */
    table.competitions { width: 100%; min-width: 860px; table-layout: fixed; border-collapse: collapse; font-size: 14px; }
    .competitions > thead > tr > th {
      text-align: left;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: var(--muted);
      padding: 10px 12px;
      border-bottom: 1px solid var(--line);
      white-space: nowrap;
    }
    .competitions > tbody > tr > td { padding: 12px; border-bottom: 1px solid var(--line); vertical-align: top; overflow-wrap: anywhere; }
    .competitions .name strong { display: block; color: var(--ink); font-weight: 600; }
    .competitions .name code { font-family: var(--mono); font-size: 12px; color: var(--muted); }
    .competitions .num small { display: block; font-size: 12px; color: var(--muted); }
    .competitions > * > tr > .num { text-align: right; font-variant-numeric: tabular-nums; }
    .competitions .dates { font-family: var(--mono); font-size: 12px; }
    .competitions .status .badge { margin: 0 6px 4px 0; }
    .competitions .action { text-align: right; }
    .competitions > tbody > tr.unloaded .name strong { color: var(--muted); font-weight: 500; }
    .competitions > tbody > tr.selected > td { background: var(--red-soft); }
    .competitions .placeholder { text-align: center; color: var(--muted); padding: 32px 12px; }
    .competitions > tbody > tr.detail-row > td { padding: 4px 0 20px; }
    .detail-row .card { border-color: var(--red-border); }

    /* ── Competition grid ── */
    #detail { display: grid; gap: 16px; }
    .matrix-wrap { overflow: auto; max-height: 70vh; border: 1px solid var(--line); border-radius: 12px; }
    .matrix { border-collapse: separate; border-spacing: 0; font-size: 13px; }
    .matrix th, .matrix td { padding: 6px 10px; border-right: 1px solid var(--line); border-bottom: 1px solid var(--line); }
    .matrix thead th {
      position: sticky; top: 0; z-index: 1;
      min-width: 72px; max-width: 140px;
      vertical-align: bottom;
      text-align: center;
      font-weight: 600;
      color: var(--ink);
      background: var(--surface-alt);
    }
    .matrix tbody th {
      position: sticky; left: 0; z-index: 1;
      text-align: left;
      font-weight: 600;
      color: var(--ink);
      background: var(--card);
      white-space: nowrap;
    }
    .matrix thead th:first-child { left: 0; z-index: 2; text-align: left; }
    .matrix .not-offered { color: var(--subtle); font-style: italic; }
    .matrix td { text-align: center; font-variant-numeric: tabular-nums; }
    .has { background: var(--green-soft); color: var(--green); font-weight: 700; }
    .provisional { background: var(--amber-soft); color: var(--amber); font-weight: 700; }
    .empty { color: var(--subtle); }
    .off { background: repeating-linear-gradient(135deg, var(--surface-alt) 0 4px, var(--card) 4px 8px); }
    .legend { display: flex; flex-wrap: wrap; gap: 8px 20px; list-style: none; font-size: 12px; color: var(--muted); }
    .legend li { display: inline-flex; align-items: center; gap: 6px; }
    .legend span {
      display: inline-grid; place-items: center;
      min-width: 28px; height: 20px;
      padding: 0 6px;
      border: 1px solid var(--line);
      border-radius: 4px;
      font-size: 11px;
    }

    @media (max-width: 767px) {
      header { padding: 0 16px; }
      .nav { margin-left: 8px; }
      .version { display: none; }
      main { padding: 24px 16px 48px; }
      .card { padding: 20px; }
    }
  </style>
</head>
<body>
  <header>
    <div class="logo" aria-hidden="true">F</div>
    <div class="title">Frontis Scheduler <span>· Inventory</span></div>
    <nav class="nav" aria-label="Pages">
      <a href="/admin">Load data</a>
      <a href="/admin/inventory" aria-current="page">Inventory</a>
    </nav>
    <div class="version">v${version}</div>
  </header>

  <main>
    <div>
      <h1>Database inventory</h1>
      <p class="lede">What D1 holds for each league the scheduler supports. <code>/scrape_infos</code> stores every competition the league site lists, so a competition with no result and no ranking was never scraped. That list is as fresh as the last bootstrap: a season the site added since shows up once the league is bootstrapped again. Choose a competition to compare what it stores with what the league site offers, then load what is missing from <a href="/admin">Load data</a>.</p>
    </div>

    <section aria-labelledby="leagues-title">
      <h2 class="label" id="leagues-title">Leagues</h2>
      <div class="leagues" id="leagues-grid"></div>
    </section>

    <section class="card" id="league" hidden aria-labelledby="league-title">
      <div class="card-head">
        <div>
          <h2 id="league-title"></h2>
          <p class="sub" id="league-sub"></p>
        </div>
      </div>
      <p class="hint" id="league-hint" role="status" aria-live="polite"></p>
      <dl class="stats" id="stats"></dl>
      <div id="league-body">
        <div class="toolbar">
          <div class="segmented" role="radiogroup" aria-label="Show">
            <input type="radio" name="filter" id="filter-all" value="all" checked />
            <label for="filter-all">All</label>
            <input type="radio" name="filter" id="filter-loaded" value="loaded" />
            <label for="filter-loaded">Loaded</label>
            <input type="radio" name="filter" id="filter-empty" value="empty" />
            <label for="filter-empty">Not loaded</label>
          </div>
          <input type="search" id="search" placeholder="Filter by name or source id" aria-label="Filter the competitions" autocomplete="off" spellcheck="false" />
          <span class="count" id="count" role="status"></span>
        </div>
        <div class="table-wrap">
          <table class="competitions">
            <colgroup>
              <col style="width: 25%" />
              <col style="width: 16%" />
              <col style="width: 18%" />
              <col style="width: 14%" />
              <col style="width: 18%" />
              <col style="width: 9%" />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">Competition</th>
                <th scope="col" class="num">Results</th>
                <th scope="col">Matches</th>
                <th scope="col" class="num">Rankings</th>
                <th scope="col">Status</th>
                <th scope="col"><span class="sr-only">Detail</span></th>
              </tr>
            </thead>
            <tbody id="rows"></tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="card" id="detail" hidden aria-labelledby="detail-title">
      <div class="card-head">
        <div>
          <h2 id="detail-title"></h2>
          <p class="sub" id="detail-sub"></p>
        </div>
        <button type="button" class="secondary small" id="detail-close">Close <span class="sr-only">the competition</span></button>
      </div>
      <form id="kind-form">
        <div class="segmented" role="radiogroup" aria-label="Data">
          <input type="radio" name="kind" id="kind-results" value="results" checked />
          <label for="kind-results">Match results</label>
          <input type="radio" name="kind" id="kind-rankings" value="rankings" />
          <label for="kind-rankings">Rankings</label>
        </div>
      </form>
      <p class="hint" id="detail-hint" role="status" aria-live="polite"></p>
      <p class="warning" id="detail-missing" hidden></p>
      <div class="matrix-wrap" id="matrix-wrap" hidden><table class="matrix" id="matrix"></table></div>
      <ul class="legend" id="legend" hidden>
        <li><span class="has">12</span> stored in D1</li>
        <li><span class="provisional">8</span> ranking without a Champion yet</li>
        <li><span class="empty">·</span> offered by the site, nothing in D1</li>
        <li><span class="off"></span> not offered by the site</li>
      </ul>
    </section>
  </main>

  <script type="application/json" id="leagues">${leaguesJson}</script>
  <script>
    (function () {
      "use strict";

      var SESSION_LOST = "Your Cloudflare Access session has expired: reload the page.";
      var NO_ANSWER = "No answer from the scheduler: the network request failed.";

      function el(id) { return document.getElementById(id); }
      var leagues = JSON.parse(el("leagues").textContent);
      var gridEl = el("leagues-grid");
      var leagueEl = el("league");
      var leagueTitleEl = el("league-title");
      var leagueSubEl = el("league-sub");
      var leagueHintEl = el("league-hint");
      var leagueBodyEl = el("league-body");
      var statsEl = el("stats");
      var searchEl = el("search");
      var countEl = el("count");
      var rowsEl = el("rows");
      var detailEl = el("detail");
      var detailTitleEl = el("detail-title");
      var detailSubEl = el("detail-sub");
      var detailHintEl = el("detail-hint");
      var detailMissingEl = el("detail-missing");
      var matrixWrapEl = el("matrix-wrap");
      var matrixEl = el("matrix");
      var legendEl = el("legend");
      var kindForm = el("kind-form");
      var detailCloseEl = el("detail-close");
      // The open competition's card sits in a row of its own, right under it.
      var detailRowEl = node("tr", "detail-row");
      var detailCellEl = node("td");
      detailCellEl.colSpan = 6;
      detailCellEl.appendChild(detailEl);
      detailRowEl.appendChild(detailCellEl);

      // league → its /admin/inventory/league answer, { error } or null while loading.
      var inventories = {};
      var cards = {};
      var current = null;
      // The open competition: { league, competition, stored, storedError, site: { results, rankings } }.
      var detail = null;
      var detailLoads = 0;
      // A competition named in the URL, opened once its league is read.
      var wanted = new URLSearchParams(location.search);
      var wantedCompetition = wanted.get("competition");

      function fmt(n) { return Number(n || 0).toLocaleString("en"); }
      function plural(n, one, many) { return fmt(n) + " " + (n === 1 ? one : many); }
      function kind() { return kindForm.elements.namedItem("kind").value; }
      function filterValue() { return leagueBodyEl.querySelector("input[name=filter]:checked").value; }

      function node(tag, className, text) {
        var e = document.createElement(tag);
        if (className) e.className = className;
        if (text !== undefined && text !== null) e.textContent = text;
        return e;
      }

      function say(target, text, isError) {
        target.textContent = text || "";
        target.classList.toggle("error", Boolean(isError));
      }

      // One request to the scheduler, which answers JSON. Access answers an
      // expired session with a redirect to its login page: redirect "manual"
      // stops fetch() there instead of following it cross-origin.
      async function fetchJson(url) {
        var res;
        try {
          res = await fetch(url, { headers: { Accept: "application/json" }, redirect: "manual" });
        } catch (e) {
          throw new Error(NO_ANSWER);
        }
        var type = res.headers.get("content-type") || "";
        if (res.type === "opaqueredirect" || (type.indexOf("application/json") === -1 && res.status < 500)) {
          throw new Error(SESSION_LOST);
        }
        if (type.indexOf("application/json") === -1) {
          throw new Error("HTTP " + res.status + ": Cloudflare error page (the Worker ran out of CPU time, crashed or timed out)");
        }
        var json = await res.json();
        if (!res.ok) throw new Error(json.error || "HTTP " + res.status);
        return json;
      }

      // A D1 without the scheduler's tables has not had its migrations.
      function readError(message) {
        return message.indexOf("no such table") === -1 ? message : message + ". Apply the D1 migrations of this league.";
      }

      // ── What a competition holds ────────────────────────────────────────

      function loaded(c) { return c.results > 0 || c.rankings > 0; }

      function summarize(competitions) {
        var s = {
          competitions: competitions.length, loaded: 0, withResults: 0, withRankings: 0, enabled: 0,
          noSourceId: 0, results: 0, rankings: 0, finalRankings: 0,
        };
        competitions.forEach(function (c) {
          if (loaded(c)) s.loaded++;
          if (c.results > 0) s.withResults++;
          if (c.rankings > 0) s.withRankings++;
          if (c.enabled) s.enabled++;
          if (c.source_id === null) s.noSourceId++;
          s.results += c.results;
          s.rankings += c.rankings;
          s.finalRankings += c.finalRankings;
        });
        return s;
      }

      function statusOf(c) {
        if (c.results > 0 && c.rankings > 0) return { kind: "ok", label: "Results and rankings" };
        if (c.results > 0) return { kind: "ok", label: "Results only" };
        if (c.rankings > 0) return { kind: "ok", label: "Rankings only" };
        return { kind: "", label: "Not loaded" };
      }

      function shown(c, filter, query) {
        if (filter === "loaded" && !loaded(c)) return false;
        if (filter === "empty" && loaded(c)) return false;
        if (!query) return true;
        var q = query.toLowerCase();
        return c.name.toLowerCase().indexOf(q) !== -1 || String(c.source_id || "").toLowerCase().indexOf(q) !== -1;
      }

      function dateRange(first, last) {
        if (!first) return "";
        return first === last ? first : first + " → " + last;
      }

      // The specialty x category grid of a competition: what D1 stores, crossed
      // with what the league site offers (offer), or D1 alone when offer is
      // null. An axis lists the offered values in the site's order, then the
      // stored ones the site does not offer. offered is null when unknown.
      function buildMatrix(stored, offer, kind) {
        var list = kind === "results" ? stored.results : stored.rankings;
        var cells = {};
        list.forEach(function (r) { cells[r.specialty + ":" + r.category] = r; });

        function axis(offered, field, named) {
          var names = {};
          named.forEach(function (n) { names[n.id] = n.name; });
          var seen = {};
          var head = [];
          (offered || []).forEach(function (o) {
            if (o.id === null || seen[o.id]) return;
            seen[o.id] = true;
            head.push({ id: o.id, name: o.name, offered: true });
          });
          var tail = [];
          list.forEach(function (r) {
            var id = r[field];
            if (seen[id]) return;
            seen[id] = true;
            tail.push({ id: id, name: names[id] || "#" + id, offered: offer ? false : null });
          });
          tail.sort(function (a, b) { return a.name.localeCompare(b.name); });
          return head.concat(tail);
        }

        var rows = axis(offer && offer.specialties, "specialty", stored.specialties);
        var cols = axis(offer && offer.categories, "category", stored.categories);
        var tally = { offered: 0, filled: 0, stored: list.length, outside: 0, final: 0 };
        list.forEach(function (r) { if (r.final) tally.final++; });
        rows.forEach(function (row) {
          cols.forEach(function (col) {
            var data = cells[row.id + ":" + col.id];
            if (row.offered && col.offered) {
              tally.offered++;
              if (data) tally.filled++;
            } else if (data && offer) {
              tally.outside++;
            }
          });
        });
        var missing = offer
          ? offer.specialties.concat(offer.categories)
              .filter(function (o) { return o.id === null; })
              .map(function (o) { return o.name; })
          : [];
        return { rows: rows, cols: cols, cells: cells, tally: tally, missing: missing };
      }

      function cellState(matrix, row, col, kind) {
        var data = matrix.cells[row.id + ":" + col.id];
        if (data) return kind === "rankings" && !data.final ? "provisional" : "has";
        return row.offered === false || col.offered === false ? "off" : "empty";
      }

      // ── League cards ────────────────────────────────────────────────────

      function renderCard(league) {
        var card = cards[league];
        var inv = inventories[league];
        card.replaceChildren(node("span", "acr", league.toUpperCase()));
        if (!inv) {
          card.appendChild(node("span", "name", "Reading D1…"));
          return;
        }
        if (inv.error) {
          card.appendChild(node("span", "error", inv.error));
          return;
        }
        var s = summarize(inv.competitions);
        card.appendChild(node("span", "name", inv.name || "Not registered"));
        var meter = node("span", "meter");
        meter.setAttribute("aria-hidden", "true");
        var bar = node("span");
        bar.style.width = (s.competitions ? Math.round((100 * s.loaded) / s.competitions) : 0) + "%";
        meter.appendChild(bar);
        card.appendChild(meter);
        card.appendChild(node("span", "figure", fmt(s.loaded) + " of " + plural(s.competitions, "competition", "competitions") + " loaded"));
        card.appendChild(node("span", "figure muted", plural(s.results, "result", "results") + " · " + plural(s.rankings, "ranking", "rankings")));
        card.appendChild(node("span", inv.nightly ? "badge ok" : "badge", inv.nightly ? "Nightly refresh" : "No nightly refresh"));
      }

      // ── League summary and competitions ─────────────────────────────────

      function stat(label, value, note) {
        var item = node("div");
        item.appendChild(node("dt", "", label));
        var dd = node("dd", "", value);
        if (note) dd.appendChild(node("small", "", note));
        item.appendChild(dd);
        return item;
      }

      function renderLeague() {
        var inv = inventories[current];
        leagueEl.hidden = false;
        leagueTitleEl.textContent = current.toUpperCase();
        statsEl.replaceChildren();
        rowsEl.replaceChildren();
        leagueBodyEl.hidden = true;
        if (!inv) {
          leagueSubEl.textContent = "";
          say(leagueHintEl, "Reading what D1 holds…");
          return;
        }
        if (inv.error) {
          leagueSubEl.textContent = "";
          say(leagueHintEl, "Could not read D1: " + inv.error, true);
          return;
        }
        leagueTitleEl.textContent = current.toUpperCase() + (inv.name ? " · " + inv.name : "");
        leagueSubEl.replaceChildren(node("code", "", inv.url));
        say(leagueHintEl, "");
        if (!inv.name) {
          var link = node("a", "", "Load data");
          link.href = "/admin";
          leagueHintEl.replaceChildren("This league is not registered in D1: bootstrap it from ", link, ".");
        }

        var s = summarize(inv.competitions);
        statsEl.append(
          stat("Competitions", fmt(s.competitions), s.noSourceId ? fmt(s.noSourceId) + " without source id" : "listed by the site"),
          stat("Loaded", fmt(s.loaded), fmt(s.competitions - s.loaded) + " not loaded"),
          stat("Results", fmt(s.results), "in " + plural(s.withResults, "competition", "competitions")),
          stat("Rankings", fmt(s.rankings), fmt(s.finalRankings) + " final · " + fmt(s.rankings - s.finalRankings) + " provisional"),
          stat("Nightly", inv.nightly ? fmt(s.enabled) : "Off", inv.nightly ? "competitions refreshed" : "no cron run for this league"),
          stat("Lookups", fmt(inv.lookups.specialties) + " / " + fmt(inv.lookups.categories),
            "specialties / categories · " + fmt(inv.lookups.clubs) + " clubs · " + fmt(inv.lookups.phases) + " phases")
        );
        leagueBodyEl.hidden = false;
        renderRows();
      }

      function renderRows() {
        var inv = inventories[current];
        if (!inv || inv.error) return;
        var query = searchEl.value.trim();
        var filter = filterValue();
        var list = inv.competitions.filter(function (c) { return shown(c, filter, query); });
        rowsEl.replaceChildren();
        list.forEach(function (c) { rowsEl.appendChild(rowFor(inv, c)); });
        countEl.textContent = fmt(list.length) + " of " + plural(inv.competitions.length, "competition", "competitions");
        if (list.length === 0) {
          var td = node("td", "placeholder", inv.competitions.length
            ? "No competition matches."
            : "No competition in D1: bootstrap the league from Load data.");
          td.colSpan = 6;
          var tr = node("tr");
          tr.appendChild(td);
          rowsEl.appendChild(tr);
        }
        highlight();
      }

      function rowFor(inv, c) {
        var tr = node("tr", loaded(c) ? "" : "unloaded");
        tr.dataset.id = String(c.id);
        if (isOpen(inv.league, c.id)) tr.classList.add("selected");

        var name = node("td", "name");
        name.append(node("strong", "", c.name), node("code", "", c.source_id === null ? "no source id" : c.source_id));

        var results = node("td", "num", c.results ? fmt(c.results) : "–");
        if (c.results) {
          results.appendChild(node("small", "", plural(c.specialties, "specialty", "specialties") + " · " + plural(c.categories, "category", "categories")));
          if (c.unscored) results.appendChild(node("small", "", fmt(c.unscored) + " without score"));
        }

        var matches = node("td", "dates", dateRange(c.firstMatch, c.lastMatch) || "–");

        var rankings = node("td", "num", c.rankings ? fmt(c.rankings) : "–");
        if (c.rankings) {
          rankings.appendChild(node("small", "", fmt(c.finalRankings) + " final · " + fmt(c.rankings - c.finalRankings) + " provisional"));
        }

        var status = node("td", "status");
        var st = statusOf(c);
        status.appendChild(node("span", "badge " + st.kind, st.label));
        if (c.enabled) {
          var flag = node("span", "badge", inv.nightly ? "Refreshed nightly" : "Enabled");
          flag.title = inv.nightly
            ? "The nightly cron scrapes this competition again"
            : "Results were saved once; this league has no nightly run";
          status.appendChild(flag);
        }

        var action = node("td", "action");
        var open = node("button", "secondary small", "Detail");
        open.type = "button";
        open.setAttribute("aria-label", "Detail of " + c.name);
        open.addEventListener("click", function () { openDetail(inv.league, c); });
        action.appendChild(open);

        tr.append(name, results, matches, rankings, status, action);
        return tr;
      }

      // ── One competition ─────────────────────────────────────────────────

      function isOpen(league, id) { return Boolean(detail && detail.league === league && detail.competition.id === id); }

      // Mark the open competition's row without rebuilding the table, so the
      // Detail button keeps the focus.
      function highlight() {
        var at = null;
        Array.prototype.forEach.call(rowsEl.children, function (tr) {
          if (tr === detailRowEl) return;
          var open = isOpen(current, Number(tr.dataset.id));
          tr.classList.toggle("selected", open);
          if (open) at = tr;
        });
        if (!detail || detail.league !== current) {
          detailRowEl.remove();
        } else if (at) {
          at.after(detailRowEl);
        } else {
          // Filtered out of the table: keep the card on top.
          rowsEl.prepend(detailRowEl);
        }
      }

      async function openDetail(league, competition) {
        var mine = ++detailLoads;
        detail = { league: league, competition: competition, stored: null, storedError: null, site: {} };
        detailEl.hidden = false;
        detailTitleEl.textContent = competition.name;
        detailSubEl.replaceChildren(
          node("code", "", competition.source_id === null ? "no source id" : "source id " + competition.source_id),
          " · id " + competition.id
        );
        highlight();
        setUrl();
        renderDetail();
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        detailEl.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });

        try {
          var stored = await fetchJson("/admin/inventory/competition?" + new URLSearchParams({ league: league, competition: String(competition.id) }));
          if (mine !== detailLoads) return;
          detail.stored = stored;
        } catch (e) {
          if (mine !== detailLoads) return;
          detail.storedError = e.message;
        }
        renderDetail();
        loadOffer(kind());
      }

      // What the league site offers for the open competition, read once per
      // kind through /admin/options: one small GET of the site's form.
      async function loadOffer(k) {
        var d = detail;
        if (!d || !d.stored || d.site[k]) return;
        if (d.competition.source_id === null) {
          d.site[k] = { error: "no source id, so the league site cannot be asked" };
          renderDetail();
          return;
        }
        d.site[k] = { loading: true };
        renderDetail();
        var params = new URLSearchParams({ league: d.league, competition: String(d.competition.id), script: k });
        try {
          d.site[k] = { offer: await fetchJson("/admin/options?" + params) };
        } catch (e) {
          d.site[k] = { error: e.message };
        }
        if (detail === d && kind() === k) renderDetail();
      }

      function describe(matrix, k, site) {
        var t = matrix.tally;
        var what = k === "results" ? "results" : "a ranking";
        var stored = k === "results"
          ? plural(t.stored, "combination", "combinations") + " with results in D1"
          : plural(t.stored, "ranking", "rankings") + " in D1, " + fmt(t.final) + " final";
        if (!site || site.loading) return { text: stored + ". Reading what the league site offers…" };
        if (site.error) return { text: stored + ". The league site check failed: " + site.error, error: true };
        var text = fmt(t.filled) + " of the " + plural(t.offered, "combination", "combinations") +
          " the league site offers hold " + what + " in D1, " + fmt(t.offered - t.filled) + " hold none.";
        if (k === "rankings" && t.stored) text += " " + fmt(t.final) + " final, " + fmt(t.stored - t.final) + " provisional.";
        if (t.outside) text += " " + plural(t.outside, "stored combination sits", "stored combinations sit") + " outside what the site offers now.";
        if (t.offered > t.filled) {
          text += " A specialty does not always offer every category: the Every combination walk of Load data skips the ones the site does not offer.";
        }
        return { text: text };
      }

      function renderDetail() {
        var d = detail;
        if (!d) return;
        var k = kind();
        matrixWrapEl.hidden = true;
        legendEl.hidden = true;
        detailMissingEl.hidden = true;
        if (d.storedError) {
          say(detailHintEl, "Could not read D1: " + d.storedError, true);
          return;
        }
        if (!d.stored) {
          say(detailHintEl, "Reading what D1 holds…");
          return;
        }
        var site = d.site[k];
        var matrix = buildMatrix(d.stored, site && site.offer ? site.offer : null, k);
        var line = describe(matrix, k, site);
        say(detailHintEl, line.text, line.error);
        if (matrix.missing.length) {
          detailMissingEl.textContent = "Offered by the league site but missing from D1, so never scraped: " +
            matrix.missing.join(", ") + ". Bootstrap the league with this competition as its scope from Load data.";
          detailMissingEl.hidden = false;
        }
        if (matrix.rows.length && matrix.cols.length) {
          renderMatrix(matrix, k);
          matrixWrapEl.hidden = false;
          legendEl.hidden = false;
        }
      }

      function cellTitle(row, col, state, data, k) {
        var label = row.name + " · " + col.name + ": ";
        if (state === "off") return label + "not offered by the league site";
        if (!data) return label + "nothing in D1";
        if (k === "rankings") {
          return label + plural(data.teams, "team", "teams") + (data.final ? ", final" : ", provisional: no Champion yet");
        }
        var text = label + plural(data.count, "result", "results");
        if (data.unscored) text += ", " + fmt(data.unscored) + " without score";
        var range = dateRange(data.firstMatch, data.lastMatch);
        return range ? text + ", " + range : text;
      }

      function renderMatrix(matrix, k) {
        var head = node("tr");
        var corner = node("th", "", "Specialty");
        corner.scope = "col";
        head.appendChild(corner);
        matrix.cols.forEach(function (col) {
          var th = node("th", col.offered === false ? "not-offered" : "", col.name);
          th.scope = "col";
          if (col.offered === false) th.title = "Not offered by the league site for this competition";
          head.appendChild(th);
        });
        var thead = node("thead");
        thead.appendChild(head);

        var tbody = node("tbody");
        matrix.rows.forEach(function (row) {
          var tr = node("tr");
          var th = node("th", row.offered === false ? "not-offered" : "", row.name);
          th.scope = "row";
          if (row.offered === false) th.title = "Not offered by the league site for this competition";
          tr.appendChild(th);
          matrix.cols.forEach(function (col) {
            var state = cellState(matrix, row, col, k);
            var data = matrix.cells[row.id + ":" + col.id];
            var text = data ? fmt(k === "results" ? data.count : data.teams) : state === "off" ? "" : "·";
            var td = node("td", state, text);
            td.title = cellTitle(row, col, state, data, k);
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        matrixEl.replaceChildren(thead, tbody);
      }

      function closeDetail() {
        detailLoads++;
        detail = null;
        detailEl.hidden = true;
        highlight();
        setUrl();
      }

      // ── Selection and URL ───────────────────────────────────────────────

      function setUrl() {
        var params = new URLSearchParams();
        if (current) params.set("league", current);
        if (detail) params.set("competition", String(detail.competition.id));
        var query = params.toString();
        history.replaceState(null, "", location.pathname + (query ? "?" + query : ""));
      }

      function selectLeague(league) {
        if (detail && detail.league !== league) closeDetail();
        current = league;
        leagues.forEach(function (l) { cards[l].setAttribute("aria-pressed", String(l === league)); });
        renderLeague();
        setUrl();
      }

      // Open the competition the URL names, once its league is read.
      function openWanted() {
        if (!wantedCompetition) return;
        var inv = inventories[current];
        if (!inv || inv.error) return;
        var id = wantedCompetition;
        wantedCompetition = null;
        var competition = inv.competitions.find(function (c) { return String(c.id) === id; });
        if (competition) openDetail(current, competition);
      }

      leagues.forEach(function (league) {
        var card = node("button", "league-card");
        card.type = "button";
        card.setAttribute("aria-pressed", "false");
        card.addEventListener("click", function () { selectLeague(league); });
        cards[league] = card;
        gridEl.appendChild(card);
        inventories[league] = null;
        renderCard(league);
      });

      leagueBodyEl.addEventListener("change", renderRows);
      searchEl.addEventListener("input", renderRows);
      kindForm.addEventListener("change", function () {
        renderDetail();
        loadOffer(kind());
      });
      detailCloseEl.addEventListener("click", closeDetail);
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && detail) closeDetail();
      });

      if (leagues.length === 0) {
        gridEl.appendChild(node("p", "hint", "No league has both a scraper and a D1 binding."));
        return;
      }
      selectLeague(leagues.indexOf(wanted.get("league")) !== -1 ? wanted.get("league") : leagues[0]);

      // Each league is its own request, so one league whose D1 fails shows
      // its error alone.
      leagues.forEach(function (league) {
        fetchJson("/admin/inventory/league?" + new URLSearchParams({ league: league }))
          .then(function (inv) { inventories[league] = inv; }, function (e) { inventories[league] = { error: readError(e.message) }; })
          .then(function () {
            renderCard(league);
            if (league === current) {
              renderLeague();
              openWanted();
            }
          });
      });
    })();
  </script>
</body>
</html>
`;
}
