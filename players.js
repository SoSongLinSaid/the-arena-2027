async function renderRoster() {
  const grid = document.querySelector("#roster-grid");
  const count = document.querySelector("#player-count");
  const notice = document.querySelector("#demo-notice");
  try {
    const response = await fetch("data/competition.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Roster data unavailable");
    const data = await response.json();
    const players = (data.players || []).filter((player) => player.active);
    count.textContent = String(players.length).padStart(2, "0") + " LISTED";
    if (data.datasetMode !== "demo") notice.hidden = true;
    if (!players.length) {
      grid.innerHTML = '<div class="roster-empty">No competitors have been published yet.</div>';
      return;
    }
    grid.innerHTML = players.map((player) => `
      <article class="player-card">
        <span class="player-id">${escapeText(player.id)}</span>
        <h2 class="player-name">${escapeText(player.displayName)}</h2>
        <span class="player-dept">${escapeText(player.department)}</span>
      </article>
    `).join("");
  } catch (error) {
    count.textContent = "DATA UNAVAILABLE";
    grid.innerHTML = '<div class="roster-empty">Competitor data could not be loaded. Please try again later.</div>';
    console.error(error);
  }
}
function escapeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}
renderRoster();