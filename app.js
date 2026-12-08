/*
 * F1 Voorspellingen
 * - Afgeronde seizoenen: vaste antwoorden uit data.js.
 * - Lopend seizoen: tussenstand live uit Jolpica-F1 en OpenF1.
 * Testen met een oud seizoen als "live": voeg ?live=2026 toe aan de URL.
 */
(() => {
  "use strict";

  const D = window.F1DATA;
  const JOLPICA = "https://api.jolpi.ca/ergast/f1";
  const OPENF1 = "https://api.openf1.org/v1";
  const CACHE_MS = 10 * 60 * 1000;
  const REFRESH_MS = 10 * 60 * 1000;

  const app = document.getElementById("app");
  const nav = document.getElementById("season-nav");

  const years = Object.keys(D.seasons).map(Number).sort((a, b) => b - a);
  const configuredLive = years.find((y) => D.seasons[y].live);
  const previewYear = Number(new URLSearchParams(location.search).get("live")) || null;
  const liveYear = previewYear && D.seasons[previewYear] ? previewYear : configuredLive;

  let refreshTimer = null;

  // ---------- Hulpjes ----------

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const team = (id, fallbackName) => D.teams[id] || { name: fallbackName || id || "Onbekend", color: "#8a8a99" };

  // "Japanese Grand Prix" → "GP Japan". Onbekende namen: alleen "Grand Prix" eraf.
  const RACE_NL = {
    "Australian": "Australië", "Chinese": "China", "Japanese": "Japan", "Bahrain": "Bahrein",
    "Saudi Arabian": "Saoedi-Arabië", "Miami": "Miami", "Emilia Romagna": "Emilia-Romagna", "Monaco": "Monaco",
    "Spanish": "Spanje", "Barcelona": "Barcelona", "Canadian": "Canada", "Austrian": "Oostenrijk",
    "British": "Groot-Brittannië", "Belgian": "België", "Hungarian": "Hongarije", "Dutch": "Nederland",
    "Italian": "Italië", "Azerbaijan": "Azerbeidzjan", "Singapore": "Singapore", "United States": "Verenigde Staten",
    "Mexico City": "Mexico-Stad", "São Paulo": "São Paulo", "Brazilian": "Brazilië", "Las Vegas": "Las Vegas",
    "Qatar": "Qatar", "Abu Dhabi": "Abu Dhabi", "Portuguese": "Portugal", "Turkish": "Turkije",
    "French": "Frankrijk", "German": "Duitsland", "Malaysian": "Maleisië", "South African": "Zuid-Afrika",
    "Argentine": "Argentinië", "Korean": "Korea", "Indian": "India", "Russian": "Rusland"
  };
  const shortRace = (name) => {
    const base = String(name).replace(/\s*Grand Prix\s*/i, " ").replace(/\s+/g, " ").trim();
    const hit = Object.keys(RACE_NL).sort((x, y) => y.length - x.length).find((k) => base === k || base.startsWith(k + " "));
    return "GP " + (hit ? RACE_NL[hit] + base.slice(hit.length) : base);
  };

  // Roepnamen waar de officiële naam afwijkt.
  const CALL_NAME = { antonelli: "Kimi Antonelli" };

  const dateNL = (iso) =>
    new Date(iso + (iso.length === 10 ? "T12:00:00Z" : "")).toLocaleDateString("nl-NL", { day: "numeric", month: "long" });

  const timeNL = (d) => d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });

  function driverOf(d, constructorId, constructorName) {
    return {
      id: d.driverId,
      name: CALL_NAME[d.driverId] || `${d.givenName} ${d.familyName}`,
      code: d.code || d.familyName.slice(0, 3).toUpperCase(),
      team: constructorId,
      teamName: constructorName
    };
  }

  // Jolpica staat zo'n 4 verzoeken per seconde toe. Daarom één rij per API,
  // met een korte pauze tussen verzoeken en een nieuwe poging bij een fout.
  const queues = {};
  const GAP_MS = { "api.jolpi.ca": 280, "api.openf1.org": 400 };
  const inflight = new Map();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function queued(host, job) {
    const prev = queues[host] || Promise.resolve();
    const run = prev.then(job, job);
    queues[host] = run.catch(() => {}).then(() => sleep(GAP_MS[host] || 250));
    return run;
  }

  async function fetchWithRetry(url) {
    const host = new URL(url, location.href).host;
    for (let attempt = 0; ; attempt++) {
      try {
        const res = await queued(host, () => fetch(url));
        if (res.ok) return res.json();
        const err = new Error(`fout ${res.status}`);
        err.final = res.status !== 429 && res.status < 500; // 404 e.d.: niet opnieuw proberen
        throw err;
      } catch (e) {
        if (e.final) throw e;
        // Een 429 komt zonder CORS-kop binnen en lijkt dan een netwerkfout: ook opnieuw proberen.
        if (attempt >= 3) throw new Error(e.message === "Failed to fetch" ? "te veel verzoeken of geen verbinding" : e.message);
        await sleep(1000 * 2 ** attempt);
      }
    }
  }

  // store: sessionStorage voor live data, localStorage voor gegevens die bijna nooit veranderen.
  async function getJSON(url, { ttl = CACHE_MS, store = sessionStorage } = {}) {
    const key = "f1v:" + url;
    try {
      const hit = JSON.parse(store.getItem(key) || "null");
      if (hit && Date.now() - hit.t < ttl) return hit.v;
    } catch (_) { /* geen cache */ }
    if (inflight.has(url)) return inflight.get(url);
    const p = fetchWithRetry(url)
      .then((v) => {
        try { store.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch (_) { /* vol */ }
        return v;
      })
      .finally(() => inflight.delete(url));
    inflight.set(url, p);
    return p;
  }

  // Jolpica geeft maximaal 100 regels per keer; haal alle pagina's op en voeg races samen.
  async function jolpicaRaces(path, listKey) {
    const races = new Map();
    let offset = 0, total = Infinity;
    while (offset < total) {
      const sep = path.includes("?") ? "&" : "?";
      const data = await getJSON(`${JOLPICA}${path}${sep}limit=100&offset=${offset}`);
      total = Number(data.MRData.total);
      for (const r of data.MRData.RaceTable.Races) {
        const round = Number(r.round);
        if (!races.has(round)) races.set(round, { ...r, round, [listKey]: [] });
        races.get(round)[listKey].push(...(r[listKey] || []));
      }
      offset += 100;
      if (total === 0) break;
    }
    return [...races.values()].sort((a, b) => a.round - b.round);
  }

  async function standings(year, kind, opts) {
    const data = await getJSON(`${JOLPICA}/${year}/${kind}Standings.json?limit=100`, opts);
    const list = data.MRData.StandingsTable.StandingsLists[0];
    return list ? { round: Number(list.round), rows: list[kind === "driver" ? "DriverStandings" : "ConstructorStandings"] } : { round: 0, rows: [] };
  }

  // ---------- Bouwstenen HTML ----------

  function answerRow(item, { big = false, i = 0 } = {}) {
    const t = team(item.team, item.teamName);
    const hasCode = Boolean(item.code);
    const teamLine = item.sub ?? (item.kindTeam ? "" : t.name);
    return `
      <div class="row ${big ? "big" : ""} ${hasCode ? "" : "no-code"} ${item.none ? "none" : ""}" style="--team:${item.none ? "" : t.color};--i:${i}">
        ${hasCode ? `<span class="code">${esc(item.code)}</span>` : ""}
        <span class="who">
          <span class="name">${esc(item.name)}</span>
          ${teamLine ? `<span class="team">${esc(teamLine)}</span>` : ""}
        </span>
        <span class="detail">${esc(item.detail || "")}</span>
      </div>`;
  }

  function noneRow(text, sub) {
    return answerRow({ name: text, sub: sub || "", none: true }, { big: true });
  }

  function tower(rows, { teamOnly = false } = {}) {
    if (!rows.length) return "";
    return `<div class="tower" role="list">${rows
      .map((r, i) => {
        const t = team(r.team, r.teamName);
        return `
        <div class="tower-row ${r.lead ? "lead" : ""} ${teamOnly ? "team-only" : ""}" role="listitem" style="--team:${t.color};--i:${i}">
          <span class="pos">${esc(r.pos)}</span>
          <span class="bar"></span>
          ${teamOnly ? "" : `<span class="tcode">${esc(r.code)}</span>`}
          <span class="tname">${esc(r.label ?? (teamOnly ? t.name : r.name))}</span>
          <span class="tval">${esc(r.value)}</span>
        </div>`;
      })
      .join("")}</div>`;
  }

  function sourceLinks(sources = [], apiUrl) {
    const links = sources.map((s) => `<a class="src" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`);
    if (apiUrl) links.push(`<a class="src api" href="${esc(apiUrl)}" target="_blank" rel="noopener">ruwe data</a>`);
    return links.length ? `<div class="sources">${links.join("")}</div>` : "";
  }

  function card(num, body, { i = 0, wide = false, tag = "" } = {}) {
    const q = D.questions[num];
    return `
      <article class="card ${wide ? "wide" : ""} ${tag ? "extra" : ""}" style="--i:${i}" id="vraag-${num}" aria-labelledby="q${num}-t">
        <header class="card-head">
          <span class="qnum" aria-hidden="true">${num}</span>
          <div class="qtext">
            <h2 class="qtitle" id="q${num}-t"><span class="sr">Vraag ${num}: </span>${esc(q.title)}</h2>
            <div class="qkind">${esc(q.kind)}${q.hint ? " · " + esc(q.hint) : ""}</div>
            ${tag ? `<div class="qtag">${esc(tag)}</div>` : ""}
          </div>
        </header>
        <div class="card-body">${body}</div>
      </article>`;
  }

  function groupBlock() {
    const nums = D.groupQuestions;
    const titles = nums.map((n) => D.questions[n].title.replace(/\?$/, "").replace(/^Wie is de |^Wat is je /, "")).join(", ");
    return `
      <aside class="group">
        <div class="qnums" aria-hidden="true">${nums.map((n) => `<span>${n}</span>`).join("")}</div>
        <p><strong>Vragen ${nums[0]} t/m ${nums[nums.length - 1]}</strong> (${esc(titles)}) beslissen we samen. Die staan niet op deze site.</p>
      </aside>`;
  }

  function hero({ year, tagHTML, title, sub, statusHTML = "" }) {
    return `
      <section class="hero">
        <div class="hero-year" aria-hidden="true">${year}</div>
        <div>
          <div class="hero-kicker">${tagHTML}</div>
          <h1>${title}</h1>
          <p class="hero-sub">${sub}</p>
        </div>
        <div class="status" id="status">${statusHTML}</div>
      </section>`;
  }

  // ---------- Navigatie ----------

  function renderNav(active) {
    nav.innerHTML = years
      .map((y) => {
        const isLive = y === liveYear;
        return `<a class="season-tab" href="#${y}" ${y === active ? 'aria-current="page"' : ""}>
          ${isLive ? '<span class="live-dot" aria-hidden="true"></span>' : ""}${y}${isLive ? '<span class="sr"> live</span>' : ""}
        </a>`;
      })
      .join("");
  }

  function currentYear() {
    const y = Number(location.hash.replace("#", ""));
    return D.seasons[y] ? y : liveYear || years[0];
  }

  function route() {
    clearInterval(refreshTimer);
    const y = currentYear();
    renderNav(y);
    document.title = `F1 Voorspellingen ${y} · goede antwoorden`;
    if (y === liveYear) renderLive(y);
    else renderDone(y);
  }

  // ---------- Afgerond seizoen ----------

  function renderDone(year) {
    const s = D.seasons[year];
    const nums = s.questions;
    const asked = s.asked || nums;
    const join = (arr) => (arr.length > 2 ? arr.slice(0, -1).join(", ") + " en " + arr[arr.length - 1] : arr.join(" en "));
    const cards = nums
      .map((n, i) => {
        const a = s.answers[n];
        const tag = asked.includes(n) ? "" : `Niet gevraagd in ${year}`;
        if (!a) return card(n, `<div class="empty">Nog niet ingevuld.</div>`, { i, tag });
        const rows = a.none ? noneRow("Niemand", "geen enkele coureur") : a.items.map((it, k) => answerRow({ ...it, kindTeam: !it.code }, { big: true, i: k })).join("");
        return card(
          n,
          `<div class="label answer-label">${tag ? "Antwoord" : "Goed antwoord"}</div>
           <div class="answer">${rows}</div>
           ${a.note ? `<p class="note">${esc(a.note)}</p>` : ""}
           ${sourceLinks(a.sources)}`,
          { i, tag }
        );
      })
      .join("");

    app.innerHTML =
      hero({
        year,
        tagHTML: `<span class="tag done">Seizoen afgerond</span><span>${nums.length} vragen</span>`,
        title: `Seizoen <em>${year}</em>`,
        sub:
          (asked.length < nums.length
            ? `In ${year} deden vraag ${join(asked)} mee. De andere vragen van nu staan er ook bij, met het antwoord dat toen goed was geweest. `
            : `De goede antwoorden op vraag ${join(nums)}. `) + "Bij elke vraag staat de ranglijst of het bericht waar het antwoord vandaan komt."
      }) +
      `<div class="grid">${cards}</div>` +
      groupBlock();
  }

  // ---------- Lopend seizoen ----------

  function liveSources(year, num) {
    const base = D.seasons[configuredLive].sources[num] || [];
    if (year === configuredLive) return base;
    // Voorbeeldmodus: zet de jaartallen in de links om naar het getoonde seizoen.
    const swap = (str) => str.replaceAll(String(configuredLive - 1), String(year - 1)).replaceAll(String(configuredLive), String(year));
    return base.map((s) => ({ label: swap(s.label), url: swap(s.url) }));
  }

  function liveCard(year, num, state, i) {
    const wide = num === 1;
    if (state.loading) {
      return card(num, `<div class="label live-label">Tussenstand</div><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>${sourceLinks(liveSources(year, num))}`, { i, wide });
    }
    if (state.waiting) {
      return card(num, `<div class="empty">${esc(state.waiting)}</div>${sourceLinks(liveSources(year, num))}`, { i, wide });
    }
    if (state.error) {
      return card(num, `<div class="error">Deze tussenstand kon niet geladen worden (${esc(state.error)}). Probeer later opnieuw of kijk bij de bron.</div>${sourceLinks(liveSources(year, num))}`, { i, wide });
    }
    const r = state.result;
    const label = state.finished ? `<div class="label answer-label">Goed antwoord</div>` : `<div class="label live-label">${esc(r.leadLabel || "Nu aan kop")}</div>`;
    return card(
      num,
      `${label}
       <div class="answer">${r.leadHTML}</div>
       ${r.towerHTML ? `<div class="label">${esc(r.towerLabel || "Tussenstand")}</div>${r.towerHTML}` : ""}
       ${r.hint ? `<div class="hint">${r.hint}</div>` : ""}
       ${r.note ? `<p class="note">${esc(r.note)}</p>` : ""}
       ${sourceLinks(liveSources(year, num), r.api)}`,
      { i, wide }
    );
  }

  // Rangschik tellers (bijv. aantal poles) en markeer gedeelde leiders.
  function rankCounts(map, fmt, limit = 5) {
    const list = [...map.values()].sort((a, b) => b.n - a.n || a.first - b.first);
    let pos = 0, prev = null;
    return list.slice(0, limit).map((e, idx) => {
      if (e.n !== prev) { pos = idx + 1; prev = e.n; }
      return { ...e.d, pos, value: fmt(e.n), lead: e.n === list[0].n, n: e.n };
    });
  }

  function leadersHTML(rows, detailOf, emptyText) {
    const leads = rows.filter((r) => r.lead);
    if (!leads.length) return noneRow(emptyText);
    return leads.map((r, k) => answerRow({ ...r, detail: detailOf(r) + (leads.length > 1 ? " · gedeeld" : "") }, { big: true, i: k })).join("");
  }

  function count(map, d, roundNo) {
    if (!map.has(d.id)) map.set(d.id, { d, n: 0, first: roundNo });
    const e = map.get(d.id);
    e.n += 1;
    e.d = d; // laatste team telt
  }

  async function renderLive(year) {
    const cfg = D.seasons[configuredLive];
    const nums = cfg.questions;
    const preview = year !== configuredLive;

    app.innerHTML =
      hero({
        year,
        tagHTML: `<span class="tag"><span class="live-dot" aria-hidden="true"></span>Live</span><span>${preview ? "voorbeeld met seizoen " + year : nums.length + " vragen"}</span>`,
        title: `Seizoen <em>${year}</em>`,
        sub: `De tussenstand per vraag, rechtstreeks uit de uitslagen. Na de laatste race is dit het goede antwoord. Klik op een bron om de ranglijst zelf te checken.`,
        statusHTML: `<span class="status-round">Gegevens laden…</span>`
      }) +
      `<div class="grid" id="live-grid">${nums.map((n, i) => liveCard(year, n, { loading: true }, i)).join("")}</div>` +
      groupBlock();

    const grid = document.getElementById("live-grid");
    const put = (num, state) => {
      const el = document.getElementById(`vraag-${num}`);
      if (!el) return;
      const tmp = document.createElement("div");
      tmp.innerHTML = liveCard(year, num, state, nums.indexOf(num));
      el.replaceWith(tmp.firstElementChild);
    };

    // Basis: kalender en uitslagen.
    let calendar = [], results = [];
    try {
      [calendar, results] = await Promise.all([
        getJSON(`${JOLPICA}/${year}.json?limit=100`).then((d) => d.MRData.RaceTable.Races),
        jolpicaRaces(`/${year}/results.json`, "Results")
      ]);
    } catch (e) {
      document.getElementById("status").innerHTML = `<span class="status-round">Geen verbinding met de F1-data</span>`;
      grid.insertAdjacentHTML("beforebegin", `<p class="error">De live data kon niet geladen worden (${esc(e.message)}). De bronlinks werken wel.</p>`);
      nums.forEach((n) => put(n, { error: "geen verbinding" }));
      return;
    }

    const lastRace = results[results.length - 1];
    const lastDone = lastRace ? lastRace.round : 0;
    const totalRounds = calendar.length;
    const finished = totalRounds > 0 && lastDone >= totalRounds;
    renderStatus(year, calendar, lastRace, totalRounds, finished);

    if (!lastDone) {
      const first = calendar[0];
      const wait = first ? `Wacht op de eerste race: ${shortRace(first.raceName)}, ${dateNL(first.date)}.` : "Wacht op de eerste race. De kalender staat nog niet in de database.";
      nums.forEach((n) => put(n, { waiting: wait }));
      scheduleRefresh(year);
      return;
    }

    const tasks = {
      1: () => qChampion(year),
      2: () => qConstructors(year),
      3: () => qSamePlace(year),
      4: () => qPoles(year),
      5: () => qSprints(year),
      6: () => qRetirements(year, results),
      7: () => qPitstop(year, results),
      8: () => qComeback(year, results),
      9: () => qFirstWin(year, results),
      10: async () => manualTen(year, cfg, results)
    };

    await Promise.all(
      nums.map(async (n) => {
        try {
          const result = await tasks[n]();
          put(n, { result, finished });
        } catch (e) {
          console.error(`Vraag ${n}:`, e);
          put(n, { error: e.message || "onbekende fout" });
        }
      })
    );
    scheduleRefresh(year);
  }

  function renderStatus(year, calendar, lastRace, totalRounds, finished) {
    const el = document.getElementById("status");
    if (!el) return;
    let line;
    if (!lastRace) line = totalRounds ? `<b>0</b> van ${totalRounds} races` : "Kalender nog niet bekend";
    else if (finished) line = `<b>Eindstand</b> · alle ${totalRounds} races`;
    else line = `Na race <b>${lastRace.round}</b> van ${totalRounds || "?"} · ${esc(shortRace(lastRace.raceName))}`;
    const next = calendar.find((r) => Number(r.round) > (lastRace ? lastRace.round : 0));
    el.innerHTML = `
      <span class="status-round">${line}</span>
      ${next && !finished ? `<span>Volgende: ${esc(shortRace(next.raceName))}, ${esc(dateNL(next.date))}</span>` : ""}
      <span>Bijgewerkt ${timeNL(new Date())}</span>
      <button class="btn" type="button" id="refresh">Ververs</button>`;
    document.getElementById("refresh").addEventListener("click", () => {
      Object.keys(sessionStorage).filter((k) => k.startsWith("f1v:")).forEach((k) => sessionStorage.removeItem(k));
      renderLive(year);
    });
  }

  function scheduleRefresh(year) {
    clearInterval(refreshTimer);
    refreshTimer = setInterval(() => {
      if (document.visibilityState === "visible" && currentYear() === year) renderLive(year);
    }, REFRESH_MS);
  }

  // ---------- De vragen ----------

  async function qChampion(year) {
    const st = await standings(year, "driver");
    const rows = st.rows.slice(0, 5).map((s, i) => {
      const c = s.Constructors[s.Constructors.length - 1];
      return { ...driverOf(s.Driver, c.constructorId, c.name), pos: s.position || i + 1, value: `${s.points} pt`, lead: i === 0, points: Number(s.points) };
    });
    const gap = rows[1] ? rows[0].points - rows[1].points : 0;
    return {
      leadHTML: answerRow({ ...rows[0], detail: `${rows[0].points} pt` }, { big: true }),
      towerLabel: "Stand coureurs · top 5",
      towerHTML: tower(rows),
      note: rows[1] ? `${gap} punten voorsprong op ${rows[1].name}.` : "",
      api: `${JOLPICA}/${year}/driverStandings.json`
    };
  }

  async function qConstructors(year) {
    const st = await standings(year, "constructor");
    const rows = st.rows.slice(0, 5).map((s, i) => ({
      team: s.Constructor.constructorId, teamName: s.Constructor.name, name: team(s.Constructor.constructorId, s.Constructor.name).name,
      pos: s.position || i + 1, value: `${s.points} pt`, lead: i === 0, points: Number(s.points)
    }));
    return {
      leadHTML: answerRow({ ...rows[0], sub: "", detail: `${rows[0].points} pt` }, { big: true }),
      towerLabel: "Stand constructeurs · top 5",
      towerHTML: tower(rows, { teamOnly: true }),
      note: rows[1] ? `${rows[0].points - rows[1].points} punten voorsprong op ${rows[1].name}.` : "",
      api: `${JOLPICA}/${year}/constructorStandings.json`
    };
  }

  async function qSamePlace(year) {
    const [now, prev] = await Promise.all([standings(year, "driver"), standings(year - 1, "driver", { ttl: 864e5, store: localStorage })]);
    const prevPos = new Map(prev.rows.map((s) => [s.Driver.driverId, Number(s.position)]));
    const rows = now.rows.map((s) => {
      const c = s.Constructors[s.Constructors.length - 1];
      return { ...driverOf(s.Driver, c.constructorId, c.name), now: Number(s.position), was: prevPos.get(s.Driver.driverId) };
    }).filter((r) => r.was);
    const same = rows.filter((r) => r.now === r.was);
    const close = rows.filter((r) => Math.abs(r.now - r.was) === 1).slice(0, 4);
    return {
      leadLabel: "Nu op dezelfde plek",
      leadHTML: same.length
        ? same.map((r, k) => answerRow({ ...r, detail: `P${r.now}` }, { big: true, i: k })).join("")
        : noneRow("Op dit moment niemand", `geen coureur staat op zijn plek van ${year - 1}`),
      hint: close.length ? `Eén plek ernaast: ${close.map((r) => `<b>${esc(r.code)}</b> P${r.now} (was P${r.was})`).join(", ")}.` : "",
      note: `Vergelijkt de huidige stand met de eindstand van ${year - 1}. Rookies tellen niet mee.`,
      api: `${JOLPICA}/${year}/driverStandings.json`
    };
  }

  async function qPoles(year) {
    const races = await jolpicaRaces(`/${year}/qualifying/1.json`, "QualifyingResults");
    const map = new Map();
    // Jolpica geeft bij /qualifying/1 ook wie P1 was in Q1 of Q2; alleen de pole telt.
    races.forEach((r) => r.QualifyingResults.filter((q) => q.position === "1").forEach((q) => count(map, driverOf(q.Driver, q.Constructor.constructorId, q.Constructor.name), r.round)));
    const rows = rankCounts(map, (n) => `${n}×`);
    return {
      leadHTML: leadersHTML(rows, (r) => `${r.n} ${r.n === 1 ? "pole" : "poles"}`, "Nog geen poles"),
      towerLabel: `Pole positions · ${races.length} kwalificaties`,
      towerHTML: tower(rows),
      api: `${JOLPICA}/${year}/qualifying/1.json`
    };
  }

  async function qSprints(year) {
    const races = await jolpicaRaces(`/${year}/sprint/1.json`, "SprintResults");
    const map = new Map();
    races.forEach((r) => r.SprintResults.filter((q) => q.position === "1").forEach((q) => count(map, driverOf(q.Driver, q.Constructor.constructorId, q.Constructor.name), r.round)));
    const rows = rankCounts(map, (n) => `${n}×`);
    return {
      leadHTML: rows.length ? leadersHTML(rows, (r) => `${r.n} ${r.n === 1 ? "zege" : "zeges"}`) : noneRow("Nog geen sprintraces", "nog geen sprint verreden"),
      towerLabel: `Sprintzeges · ${races.length} sprints`,
      towerHTML: tower(rows),
      api: `${JOLPICA}/${year}/sprint/1.json`
    };
  }

  // Uitvaller = gestart maar niet gefinisht (geen DNS, diskwalificatie of terugtrekking).
  const NOT_A_DNF = ["Finished", "Lapped", "Did not start", "Disqualified", "Withdrawn", "Did not qualify", "Did not prequalify", "Excluded"];
  const isDNF = (res) => !NOT_A_DNF.includes(res.status) && !/^\+\d+ Laps?$/.test(res.status);

  async function qRetirements(year, results) {
    const map = new Map();
    results.forEach((r) => r.Results.filter(isDNF).forEach((x) => count(map, driverOf(x.Driver, x.Constructor.constructorId, x.Constructor.name), r.round)));
    const rows = rankCounts(map, (n) => `${n}× uit`);
    return {
      leadHTML: leadersHTML(rows, (r) => `${r.n}× uitgevallen`, "Nog niemand uitgevallen"),
      towerLabel: `Uitvallers · ${results.length} Grands Prix`,
      towerHTML: tower(rows),
      note: "Telt Grands Prix waarin een coureur startte maar niet finishte. Niet starten, diskwalificatie en sprints tellen niet mee.",
      api: `${JOLPICA}/${year}/results.json`
    };
  }

  async function qComeback(year, results) {
    const perf = [];
    results.forEach((r) => {
      const field = r.Results.length;
      r.Results.forEach((x) => {
        if (!/^\d+$/.test(x.positionText)) return; // alleen geklasseerd
        // De startplek uit de database is leidend. Alleen als die 0 is (geen plek), telt de laatste plek.
        const fromPit = Number(x.grid) === 0;
        const grid = fromPit ? field : Number(x.grid);
        const gained = grid - Number(x.position);
        perf.push({
          ...driverOf(x.Driver, x.Constructor.constructorId, x.Constructor.name),
          gained, grid, fin: Number(x.position), fromPit, race: shortRace(r.raceName)
        });
      });
    });
    perf.sort((a, b) => b.gained - a.gained || a.fin - b.fin);
    const top = perf.slice(0, 5);
    let pos = 0, prev = null;
    const rows = top.map((p, i) => {
      if (p.gained !== prev) { pos = i + 1; prev = p.gained; }
      return { ...p, pos, lead: p.gained === top[0].gained, label: `${p.name} · ${p.race}`, value: `+${p.gained}` };
    });
    const leads = rows.filter((r) => r.lead);
    return {
      leadHTML: leads
        .map((r, k) => answerRow({ ...r, sub: `${r.race} · ${r.fromPit ? "pitstraat" : "P" + r.grid} → P${r.fin}`, detail: `+${r.gained} plekken` }, { big: true, i: k }))
        .join(""),
      towerLabel: "Beste inhaalraces",
      towerHTML: tower(rows),
      note: "Startplek min eindplaats in één race, volgens de startplek in de uitslagen. Ook een start uit de pitstraat telt met de startplek die daar staat.",
      api: `${JOLPICA}/${year}/results.json`
    };
  }

  async function qFirstWin(year, results) {
    const winners = [];
    results.forEach((r) => {
      const w = r.Results.find((x) => x.position === "1");
      if (w) winners.push({ ...driverOf(w.Driver, w.Constructor.constructorId, w.Constructor.name), round: r.round, race: shortRace(r.raceName), date: r.date });
    });
    const unique = [...new Map(winners.map((w) => [w.id, w])).values()];
    const firsts = [];
    await Promise.all(
      unique.map(async (w) => {
        const d = await getJSON(`${JOLPICA}/drivers/${w.id}/results/1.json?limit=1`, { ttl: 7 * 864e5, store: localStorage });
        const first = d.MRData.RaceTable.Races[0];
        if (first && Number(first.season) === year) {
          const win = winners.find((x) => x.id === w.id && x.round === Number(first.round)) || w;
          firsts.push(win);
        }
      })
    );
    firsts.sort((a, b) => a.round - b.round);
    const others = unique.filter((u) => !firsts.some((f) => f.id === u.id));
    return {
      leadLabel: firsts.length ? "Eerste zege" : "Nu",
      leadHTML: firsts.length
        ? firsts.map((f, k) => answerRow({ ...f, detail: `${f.race} · ${dateNL(f.date)}` }, { big: true, i: k })).join("")
        : noneRow("Nog niemand", "alle winnaars hadden al eerder gewonnen"),
      hint: others.length ? `Ook gewonnen dit jaar, maar niet voor het eerst: ${others.map((o) => `<b>${esc(o.code)}</b>`).join(", ")}.` : "",
      api: `${JOLPICA}/${year}/results/1.json`
    };
  }

  // Vraag 7: officiële DHL-tijden (bijgewerkt door de GitHub Action), anders een indicatie uit OpenF1.
  async function qPitstop(year, results) {
    let dhl = null;
    try {
      dhl = await getJSON(`data/dhl-pitstops.json?t=${Math.floor(Date.now() / CACHE_MS)}`);
    } catch (_) { /* nog geen bestand */ }
    if (dhl && dhl.season === year && dhl.seasonFastest && dhl.seasonFastest.length) return pitFromDHL(dhl);
    return pitFromOpenF1(year, results);
  }

  const DHL_TEAM = { "Kick Sauber": "sauber", "Stake F1 Team": "sauber", "RB": "rb", "Visa Cash App RB": "rb" };
  const teamIdByName = (name) => DHL_TEAM[name] || Object.keys(D.teams).find((id) => D.teams[id].name.toLowerCase() === String(name).toLowerCase()) || name;
  const regionNL = (() => {
    try { const dn = new Intl.DisplayNames(["nl"], { type: "region" }); return (c) => dn.of(c); } catch (_) { return (c) => c; }
  })();
  function dhlRace(stop) {
    const c = stop.circuit || "";
    if (/Miami/i.test(c)) return "GP Miami";
    if (/Las Vegas/i.test(c)) return "GP Las Vegas";
    if (/Americas/i.test(c)) return "GP Verenigde Staten";
    if (/Imola|Enzo/i.test(c)) return "GP Emilia-Romagna";
    if (/Interlagos|Pace/i.test(c)) return "GP São Paulo";
    if (/Madr/i.test(c)) return "GP Spanje";
    if (stop.country === "AE") return "GP Abu Dhabi";
    if (stop.country === "GB") return "GP Groot-Brittannië";
    if (/Catalunya|Barcelona/i.test(c)) return "GP Barcelona";
    return stop.country ? "GP " + regionNL(stop.country) : c;
  }

  function pitFromDHL(dhl) {
    const fmt = (t) => `${Number(t).toFixed(2).replace(".", ",")} s`;
    const stops = [...dhl.seasonFastest]
      .map((st) => ({ ...st, driver: st.driver === "Andrea Kimi Antonelli" ? "Kimi Antonelli" : st.driver }))
      .sort((a, b) => a.duration - b.duration);
    const perTeam = [];
    stops.forEach((st) => { if (!perTeam.some((p) => p.team === st.team)) perTeam.push(st); });
    let pos = 0, prev = null;
    const rows = perTeam.slice(0, 5).map((st, i) => {
      if (st.duration !== prev) { pos = i + 1; prev = st.duration; }
      const id = teamIdByName(st.team);
      return { team: id, teamName: st.team, pos, lead: st.duration === stops[0].duration, label: `${team(id, st.team).name} · ${st.driver}, ${dhlRace(st)}`, value: fmt(st.duration), st };
    });
    const leads = rows.filter((r) => r.lead);
    const top = dhl.standings && dhl.standings[0];
    const when = dhl.fetchedAt ? new Date(dhl.fetchedAt).toLocaleString("nl-NL", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "";
    return {
      leadHTML: leads
        .map((r, k) => answerRow({ team: r.team, teamName: r.teamName, name: team(r.team, r.teamName).name, sub: `${r.st.driver} · ${dhlRace(r.st)}`, detail: fmt(r.st.duration) + (leads.length > 1 ? " · gelijk" : "") }, { big: true, i: k }))
        .join(""),
      towerLabel: "Snelste stop per team · DHL",
      towerHTML: tower(rows, { teamOnly: true }),
      note: `Officiële tijden van DHL${when ? ", opgehaald " + when : ""}.` + (top ? ` In de DHL-prijs zelf (punten per race) staat ${team(teamIdByName(top.team), top.team).name} bovenaan.` : ""),
      api: "data/dhl-pitstops.json"
    };
  }

  async function pitFromOpenF1(year, results) {
    const [sessions, pits] = await Promise.all([
      getJSON(`${OPENF1}/sessions?year=${year}&session_name=Race`),
      getJSON(`${OPENF1}/pit?date>=${year}-01-01&date<${year + 1}-01-01&stop_duration<4`)
    ]);
    const raceSessions = new Map(sessions.filter((s) => !s.is_cancelled).map((s) => [s.session_key, s]));

    // Koppel een OpenF1-race aan de Jolpica-ronde (zelfde dag, of één dag verschil door tijdzones).
    const roundFor = (session) => {
      const t = Date.parse(session.date_start);
      let best = null, bestDiff = Infinity;
      results.forEach((r) => {
        const diff = Math.abs(Date.parse(r.date + "T12:00:00Z") - t);
        if (diff < bestDiff) { bestDiff = diff; best = r; }
      });
      return bestDiff <= 36 * 3600 * 1000 ? best : null;
    };

    const perTeam = new Map();
    pits.forEach((p) => {
      const s = raceSessions.get(p.session_key);
      if (!s || !p.stop_duration) return;
      const race = roundFor(s);
      if (!race) return;
      const res = race.Results.find((x) => Number(x.number) === p.driver_number);
      if (!res) return;
      const tid = res.Constructor.constructorId;
      const cur = perTeam.get(tid);
      const entry = { team: tid, teamName: res.Constructor.name, time: p.stop_duration, code: res.Driver.code, race: shortRace(race.raceName), date: p.date };
      if (!cur || entry.time < cur.time || (entry.time === cur.time && entry.date < cur.date)) perTeam.set(tid, entry);
    });

    const list = [...perTeam.values()].sort((a, b) => a.time - b.time || a.date.localeCompare(b.date));
    if (!list.length) {
      return { leadHTML: noneRow("Nog geen pitstoptijden", "OpenF1 heeft nog geen stilstandtijden"), note: "Bekijk de officiële lijst van DHL via de bron." };
    }
    const fmt = (t) => `${t.toFixed(1).replace(".", ",")} s`;
    let pos = 0, prev = null;
    const rows = list.slice(0, 5).map((e, i) => {
      if (e.time !== prev) { pos = i + 1; prev = e.time; }
      return { ...e, pos, lead: e.time === list[0].time, label: `${team(e.team, e.teamName).name} · ${e.code}, ${e.race}`, value: fmt(e.time) };
    });
    const leads = rows.filter((r) => r.lead);
    return {
      leadHTML: leads
        .map((r, k) => answerRow({ team: r.team, teamName: r.teamName, name: team(r.team, r.teamName).name, sub: `${r.code} · ${r.race}`, detail: fmt(r.time) + (leads.length > 1 ? " · gelijk" : "") }, { big: true, i: k }))
        .join(""),
      towerLabel: "Snelste stop per team",
      towerHTML: tower(rows, { teamOnly: true }),
      leadLabel: "Indicatie",
      note: "De DHL-tijden zijn nog niet binnen. Dit is een indicatie uit OpenF1, in tienden van seconden. Het eindoordeel komt van DHL.",
      api: `${OPENF1}/pit?date>=${year}-01-01&date<${year + 1}-01-01&stop_duration<4`
    };
  }

  function manualTen(year, cfg, results) {
    const manual = (year === configuredLive ? cfg.manual?.[10] : (D.seasons[year].answers?.[10]?.items)) || [];

    // Signalen uit de data: wie reed eerder maar niet in de laatste race, en wie wisselde van team.
    let hint = "";
    if (results.length > 1) {
      const last = results[results.length - 1];
      const inLast = new Set(last.Results.map((x) => x.Driver.driverId));
      const seen = new Map();
      results.forEach((r) => r.Results.forEach((x) => {
        const d = seen.get(x.Driver.driverId) || { code: x.Driver.code, teams: [] };
        if (d.teams[d.teams.length - 1] !== x.Constructor.constructorId) d.teams.push(x.Constructor.constructorId);
        seen.set(x.Driver.driverId, d);
      }));
      const missing = [...seen.entries()].filter(([id]) => !inLast.has(id)).map(([, d]) => `<b>${esc(d.code)}</b>`);
      const moved = [...seen.values()].filter((d) => d.teams.length > 1).map((d) => `<b>${esc(d.code)}</b> (${d.teams.map((t) => esc(team(t).name)).join(" → ")})`);
      const parts = [];
      if (missing.length) parts.push(`Niet aan de start in de laatste race: ${missing.join(", ")}.`);
      if (moved.length) parts.push(`Teamwissel: ${moved.join(", ")}.`);
      if (parts.length) hint = parts.join(" ") + " Check of het om een blessure of om een ontslag gaat.";
    }

    return {
      leadLabel: "Stoeltje kwijt",
      leadHTML: manual.length
        ? manual.map((m, k) => answerRow(m, { big: true, i: k })).join("")
        : noneRow("Nog niemand", "geen coureur ontslagen of vervangen"),
      hint,
      note: "Dit antwoord vullen we met de hand in, want een ontslag staat niet in de uitslagen."
    };
  }

  // ---------- Start ----------

  window.addEventListener("hashchange", () => {
    route();
    app.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  });
  route();
})();
