const byId=id=>document.getElementById(id);
const safe=ArenaData.safe;
const pad=ArenaData.weekLabel;
async function initResults(){
  let data;
  try {data=ArenaData.publicView(await ArenaData.load());} catch(error){
    byId('demo-banner').hidden=false;byId('demo-banner').textContent='LIVE DATA UNAVAILABLE — PLEASE REFRESH TO TRY AGAIN.';
    byId('ranking-body').innerHTML='<tr><td colspan="5">Unable to load official rankings. Please refresh the page.</td></tr>';
    byId('match-results-list').textContent='Unable to load official challenge results.';return;
  }
  // app.js already redirects genuinely empty ranking pages, but do not render stale content.
  if(!ArenaData.publicAvailability(data).rankings)return;
  byId('demo-banner').hidden=true;
  let selectedMatchId=null,expandedMatchId=null;
  const render=()=>{
    const seasonId=ArenaData.publicSeasonId;
    const summary=ArenaData.seasonSummary(data,seasonId);
    const {season,totals,leaders,state,scoredCount,prize}=summary;
    const matches=summary.matches.filter(m=>data.results.some(r=>r.matchId===m.id));
    const players=new Map(data.players.map(p=>[p.id,p]));
    const results=matches.flatMap(m=>ArenaData.roundResults(data,m.id));
    const label=season?'SEASON '+pad(season.quarter):'—';
    byId('season-label').textContent=label;
    byId('result-count').textContent=String(scoredCount)+' / 6';
    byId('season-prize').textContent='RM'+prize;
    const leader=byId('season-leader');
    leader.hidden=!leaders.length;
    if(leaders.length){
      const tied=leaders.length>1;
      const captions={pending:'FINAL RESULTS PENDING',leader:'CURRENT LEADER',champion:'SEASON CHAMPION',tied:'TIED FOR FIRST','tied-completed':'TIED FOR FIRST · RESULT PENDING'};
      const notes={
        pending:'One or more published challenges still have no verified results. The season champion is not yet confirmed.',
        leader:'Current verified points. The season prize is awarded after the season concludes.',
        champion:'Highest verified total in this completed season · RM'+ArenaData.prizePolicy.champion+' champion prize.',
        tied:'Equal points and podium-finish counts share the same rank. A final tie-break may be required.',
        'tied-completed':'The organiser must resolve the tie before confirming the season champion.'
      };
      byId('leader-status').textContent=captions[state];
      byId('leader-name').textContent=tied?leaders.length+' competitors':leaders[0].displayName;
      byId('leader-points').textContent=String(leaders[0].points);
      byId('leader-note').textContent=notes[state];
    }
    byId('ranking-body').innerHTML=totals.length?totals.map((p,i)=>`<tr class="${p.rank===1?'season-first':''}"><td class="rank">${pad(p.rank)}</td><td class="player">${safe(p.displayName)}</td><td class="department">${safe(p.department)}</td><td>${p.matches}</td><td class="points">${p.points}<small class="rank-gap">${i===0?'LEADER':totals[i-1].points===p.points?'TIED POINTS':Math.round((totals[i-1].points-p.points)*100)/100+' PTS TO ABOVE'}</small></td></tr>`).join(''):'<tr><td colspan="5">No published results for this season yet. </td></tr>';
    const awards=data.awards.filter(a=>a.seasonId===seasonId);
    byId('published-awards').hidden=!awards.length;
    byId('award-list').innerHTML=awards.map(a=>`<div class="podium-card"><div class="micro-label">${safe(a.title)}</div><div class="podium-name">${safe(players.get(a.playerId)?.displayName)}</div><p>${safe(a.description)}</p></div>`).join('');
    const target=byId('match-results-list');
    if(!matches.length){target.className='quarter-empty';target.innerHTML='<h3>NO CHALLENGES PUBLISHED YET.</h3><p>Match reports will appear here as the organiser publishes the season challenges and official results.</p>';return;}
    const hasResult=m=>results.some(r=>r.matchId===m.id);
    if(!matches.some(m=>m.id===selectedMatchId))selectedMatchId=(matches.filter(hasResult).at(-1)||matches[0]).id;
    const selectedMatch=matches.find(m=>m.id===selectedMatchId);
    const matchResults=results.filter(r=>r.matchId===selectedMatchId).sort((a,b)=>a.placement-b.placement);
    const podium=matchResults.filter(r=>r.placement<=3).map(r=>({...r,player:players.get(r.playerId)}));
    const full=matchResults.map(r=>{const p=players.get(r.playerId);return `<tr><td class="rank">${pad(r.placement)}</td><td class="player">${safe(p.displayName)}</td><td class="department">${safe(p.department)}</td><td class="points">${r.points} PTS</td></tr>`;}).join('');
    const matchNumber=pad(selectedMatch.week);
    const selection=ArenaData.battlefieldSelections(data).find(s=>s.matchId===selectedMatchId);
    const selector=selection&&players.get(selection.playerId);
    const decision=selection?'<div class="round-selector"><span class="micro-label">NEXT BATTLEFIELD</span><strong>'+safe(selection.selectedGame||selector?.displayName||'Pending')+'</strong><p>'+safe(selection.status==='admin'?'Organiser selected':selection.status==='open'?'Battlefield Selector: '+selector?.displayName:'Selected by '+selector?.displayName)+'</p></div>':'';
    target.className='season-match-panel';
    target.innerHTML=`<div class="season-match-top"><span>${safe(label)} / ${ArenaData.quarterMonths[season?.quarter]||''}</span><span>${matches.length} PUBLISHED CHALLENGE${matches.length===1?'':'S'}</span></div>
      <div class="season-match-track" role="group" aria-label="Select a challenge">${matches.map((m,i)=>`<button type="button" class="challenge-tab ${m.id===selectedMatchId?'current':''} ${hasResult(m)?'completed':''}" data-match-id="${safe(m.id)}" aria-pressed="${m.id===selectedMatchId}"><span class="challenge-number">${pad(m.week)}</span><span class="challenge-title">${safe(m.title)}</span><span class="challenge-state">${hasResult(m)?'RESULTS PUBLISHED':'AWAITING RESULTS'}</span></button>`).join('')}</div>
      <div class="week-detail"><div class="week-detail-head"><div><div class="micro-label">CHALLENGE ${matchNumber} / RESULTS</div><h3>${safe(selectedMatch.title)}</h3><p>${safe(selectedMatch.description||'Official scores are verified by the organiser.')}</p></div><span class="week-state">${matchResults.length?'RESULTS PUBLISHED':'AWAITING RESULTS'}</span></div>
      ${podium.length?`<div class="podium-grid">${podium.map(r=>`<div class="podium-card ${r.placement===1?'first':''}"><div class="podium-place">${pad(r.placement)}</div><div class="podium-name">${safe(r.player.displayName)}</div><div class="podium-dept">${safe(r.player.department)}</div><div class="podium-points">${r.points} POINTS${r.placement===1&&selectedMatch.week<=5&&podium.filter(p=>p.placement===1).length===1?' · RM20 ROUND PRIZE':''}</div></div>`).join('')}</div>`:''}
      ${decision}
      ${matchResults.length?`<button type="button" class="expand-results" id="expand-week-results" aria-expanded="${expandedMatchId===selectedMatchId}"><span>${expandedMatchId===selectedMatchId?'HIDE':'EXPAND'} FULL MATCH RESULTS · ${matchResults.length} COMPETITORS</span><span>${expandedMatchId===selectedMatchId?'−':'+'}</span></button><div class="full-results" ${expandedMatchId===selectedMatchId?'':'hidden'}><div class="table-wrap"><table class="ranking-table"><thead><tr><th>PLACE</th><th>COMPETITOR</th><th>DEPARTMENT</th><th>ARENA POINTS</th></tr></thead><tbody>${full}</tbody></table></div></div>`:'<div class="week-empty">No verified results are available for this challenge yet.</div>'}</div>`;
    target.querySelectorAll('[data-match-id]').forEach(button=>button.addEventListener('click',()=>{
      selectedMatchId=button.dataset.matchId;expandedMatchId=null;render();
      [...target.querySelectorAll('[data-match-id]')].find(btn=>btn.dataset.matchId===selectedMatchId)?.focus();
    }));
    const expand=byId('expand-week-results');
    if(expand)expand.addEventListener('click',()=>{
      expandedMatchId=expandedMatchId===selectedMatchId?null:selectedMatchId;render();byId('expand-week-results')?.focus();
    });
  };
  render();
}
initResults();

