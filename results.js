const byId=id=>document.getElementById(id);
const safe=ArenaData.safe;
const pad=ArenaData.weekLabel;
async function initResults(){
  const filter=byId('season-filter');
  let data;
  try {data=await ArenaData.load();} catch(error){
    byId('demo-banner').hidden=false;byId('demo-banner').textContent='LIVE DATA UNAVAILABLE — PLEASE REFRESH TO TRY AGAIN.';
    byId('ranking-body').innerHTML='<tr><td colspan="5">Unable to load official rankings. Please refresh the page.</td></tr>';
    byId('match-results-list').textContent='Unable to load official match results.';filter.disabled=true;return;
  }
  byId('demo-banner').hidden=true;
  filter.innerHTML=data.seasons.map(s=>`<option value="${safe(s.id)}">${safe(s.label.toUpperCase())} · Q${s.quarter}</option>`).join('')+'<option value="ANNUAL">ANNUAL OVERALL</option>';
  const current=ArenaData.currentSeason(data);
  filter.value=current&&ArenaData.standings(data,current.id).length?current.id:'ANNUAL';
  let selectedWeek=1,expandedWeek=null;
  const render=()=>{
    const seasonId=filter.value,annual=seasonId==='ANNUAL';
    const season=data.seasons.find(s=>s.id===seasonId);
    const matches=data.matches.filter(m=>annual||m.seasonId===seasonId);
    const matchIds=new Set(matches.map(m=>m.id));
    const players=data.players;
    const results=data.results.filter(r=>matchIds.has(r.matchId));
    const totals=ArenaData.standings(data,seasonId);
    byId('season-label').textContent=annual?'ANNUAL OVERALL':(season?.label||seasonId).toUpperCase();
    byId('result-count').textContent=pad(results.length);
    byId('leader-points').textContent=totals.length?String(totals[0].points):'—';
    byId('ranking-body').innerHTML=totals.length?totals.map(p=>`<tr><td class="rank">${pad(p.rank)}</td><td class="player">${safe(p.displayName)}</td><td class="department">${safe(p.department)}</td><td>${p.matches}</td><td class="points">${p.points}</td></tr>`).join(''):'<tr><td colspan="5">No published results yet.</td></tr>';
    const awards=data.awards.filter(a=>a.seasonId===seasonId);
    byId('published-awards').hidden=!awards.length;
    byId('award-list').innerHTML=awards.map(a=>`<div class="podium-card"><div class="micro-label">${safe(a.title)}</div><div class="podium-name">${safe(players.find(p=>p.id===a.playerId)?.displayName)}</div><p>${safe(a.description)}</p></div>`).join('');
    const target=byId('match-results-list');
    if(annual){target.className='state-note';target.textContent='Select a quarterly season to view its weekly match results.';return;}
    const weeks=Array.from({length:13},(_,i)=>i+1);
    const selectedMatch=matches.find(m=>m.week===selectedWeek);
    const weekResults=selectedMatch?results.filter(r=>r.matchId===selectedMatch.id).sort((a,b)=>a.placement-b.placement):[];
    const podium=weekResults.filter(r=>r.placement<=3).map(r=>({...r,player:players.find(p=>p.id===r.playerId)}));
    const monthRange={1:'JAN — MAR',2:'APR — JUN',3:'JUL — SEP',4:'OCT — DEC'}[season?.quarter]||'';
    const full=weekResults.map(r=>{const p=players.find(player=>player.id===r.playerId);return `<tr><td class="rank">${pad(r.placement)}</td><td class="player">${safe(p.displayName)}</td><td class="department">${safe(p.department)}</td><td class="points">${r.points} PTS</td></tr>`;}).join('');
    target.className='season-match-panel';
    target.innerHTML=`<div class="season-match-top"><span>${safe((season?.label||seasonId).toUpperCase())} / ${monthRange}</span><span>13 WEEKLY MATCHES</span></div><div class="season-match-track" role="group" aria-label="Select a match week">${weeks.map(week=>{const match=matches.find(m=>m.week===week);const hasResult=match&&results.some(r=>r.matchId===match.id);return `<button type="button" class="season-week ${week===selectedWeek?'active':''} ${hasResult?'has-result':''}" data-week="${week}" aria-pressed="${week===selectedWeek}">${pad(week)}</button>`;}).join('')}</div><div class="week-detail"><div class="week-detail-head"><div><div class="micro-label">WEEK ${pad(selectedWeek)} / MATCH REPORT</div><h3>${safe(selectedMatch?.title||'MATCH DETAILS PENDING')}</h3><p>${safe(selectedMatch?.description||'Results will appear here after the organiser verifies and publishes the scores.')}</p></div><span class="week-state">${weekResults.length?'RESULTS PUBLISHED':'AWAITING RESULTS'}</span></div>${podium.length?`<div class="podium-grid">${podium.map(r=>`<div class="podium-card ${r.placement===1?'first':''}"><div class="podium-place">${pad(r.placement)}</div><div class="podium-name">${safe(r.player.displayName)}</div><div class="podium-dept">${safe(r.player.department)}</div><div class="podium-points">${r.points} POINTS</div></div>`).join('')}</div>`:''}${weekResults.length?`<button type="button" class="expand-results" id="expand-week-results" aria-expanded="${expandedWeek===selectedWeek}"><span>${expandedWeek===selectedWeek?'HIDE':'EXPAND'} FULL MATCH RESULTS · ${weekResults.length} COMPETITORS</span><span>${expandedWeek===selectedWeek?'−':'+'}</span></button><div class="full-results" ${expandedWeek===selectedWeek?'':'hidden'}><div class="table-wrap"><table class="ranking-table"><thead><tr><th>PLACE</th><th>COMPETITOR</th><th>DEPARTMENT</th><th>SCORE</th></tr></thead><tbody>${full}</tbody></table></div></div>`:'<div class="week-empty">No verified results are available for this week yet.</div>'}</div>`;
    target.querySelectorAll('[data-week]').forEach(button=>button.addEventListener('click',()=>{selectedWeek=Number(button.dataset.week);expandedWeek=null;render();target.querySelector(`[data-week="${selectedWeek}"]`)?.focus();}));
    const expand=byId('expand-week-results');if(expand)expand.addEventListener('click',()=>{expandedWeek=expandedWeek===selectedWeek?null:selectedWeek;render();byId('expand-week-results')?.focus();});
  };
  filter.addEventListener('change',()=>{selectedWeek=1;expandedWeek=null;render();});render();
}
initResults();
