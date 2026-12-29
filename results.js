const dataUrl = "data/competition.json";
const byId = (id) => document.getElementById(id);
function safe(value) { return String(value ?? "").replace(/[&<>"\']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[c])); }
async function initResults() {
  try {
    const response = await fetch(dataUrl, { cache: "no-store" });
    if (!response.ok) throw new Error("Competition data unavailable");
    const data = await response.json();
    if (data.datasetMode !== "demo") byId("demo-banner").hidden = true;
    const filter = byId("season-filter");
    const render = () => {
      const seasonId = filter.value;
      const matches = (data.matches || []).filter(m => m.seasonId === seasonId && m.status === "published");
      const matchIds = new Set(matches.map(m => m.id));
      const players = (data.players || []).filter(p => p.active);
      const results = (data.results || []).filter(r => matchIds.has(r.matchId) && r.status === "published");
      const totals = players.map(player => {
        const own = results.filter(r => r.playerId === player.id);
        return {...player, matches: own.length, points: own.reduce((sum, r) => sum + Number(r.points || 0), 0)};
      }).sort((a,b) => b.points-a.points || a.displayName.localeCompare(b.displayName));
      byId("season-label").textContent = (data.seasons.find(s => s.id === seasonId)?.label || seasonId).toUpperCase();
      byId("result-count").textContent = String(results.length).padStart(2,"0");
      byId("leader-points").textContent = totals.length && results.length ? String(totals[0].points) : "—";
      const tbody = byId("ranking-body");
      if (!results.length) tbody.innerHTML = '<tr><td colspan="5">No published results for this season yet.</td></tr>';
      else tbody.innerHTML = totals.map((p,i) => `<tr><td class="rank">${String(i+1).padStart(2,"0")}</td><td class="player">${safe(p.displayName)}</td><td class="department">${safe(p.department)}</td><td>${p.matches}</td><td class="points">${p.points}</td></tr>`).join("");
      const target = byId("match-results-list");
      if (!matches.length) target.textContent = "No published matches for this season yet.";
      else target.innerHTML = matches.map(match => {
        const rows = results.filter(r => r.matchId === match.id).sort((a,b) => a.placement-b.placement);
        return `<div style="padding:18px 0;border-bottom:1px solid var(--line)"><div style="font:10px var(--mono);color:var(--red)">WEEK ${String(match.week).padStart(2,"0")} · ${safe(match.id)}</div><h3 style="font:700 25px var(--display);margin:8px 0">${safe(match.title)}</h3><p style="color:var(--ash);font-size:11px">${safe(match.description)}</p><p style="font:10px var(--mono);color:var(--ash)">${rows.length} PUBLISHED RESULTS</p></div>`;
      }).join("");
    };
    filter.addEventListener("change", render);
    render();
  } catch (error) {
    byId("ranking-body").innerHTML = '<tr><td colspan="5">Unable to load rankings.</td></tr>';
    byId("match-results-list").textContent = "Competition data could not be loaded.";
    console.error(error);
  }
}
initResults();