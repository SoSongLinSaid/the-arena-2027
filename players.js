async function renderRoster() {
  const grid=document.querySelector('#roster-grid');
  const count=document.querySelector('#player-count');
  const notice=document.querySelector('#demo-notice');
  try {
    const data=await ArenaData.load();
    const players=data.players;
    notice.hidden=true;
    count.textContent=ArenaData.weekLabel(players.length)+' LISTED';
    if(!players.length){grid.innerHTML='<div class="roster-empty">No competitors have been published yet.</div>';return;}
    grid.innerHTML=players.map((player,index)=>{
      const initials=player.displayName.split(/\s+/).map(part=>part[0]||'').slice(0,2).join('').toUpperCase();
      const s=ArenaData.safe;
      return `<article class="player-card"><div class="player-avatar avatar-${index%8}" aria-hidden="true"><span>${s(initials)}</span>${player.avatarUrl?`<img src="${s(player.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}</div><span class="player-id">${s(player.id)}</span><h2 class="player-name">${s(player.displayName)}</h2><span class="player-dept">${s(player.department)}</span></article>`;
    }).join('');
    grid.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>img.remove()));
  } catch (error) {
    count.textContent='UNAVAILABLE';
    notice.hidden=false;notice.textContent='LIVE DATA UNAVAILABLE — PLEASE REFRESH TO TRY AGAIN.';
    grid.innerHTML='<div class="roster-empty">Unable to load the official competitor roster. Please refresh the page.</div>';
  }
}
renderRoster();
