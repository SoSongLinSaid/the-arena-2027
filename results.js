const byId=(id)=>document.getElementById(id);
const DEMO_DATA={
  datasetMode:"demo",
  seasons:[{id:"S01",label:"Season 01"},{id:"S02",label:"Season 02"},{id:"S03",label:"Season 03"},{id:"S04",label:"Season 04"}],
  players:[
    {id:"P001",displayName:"ACE TAN",department:"OPERATIONS",active:true},
    {id:"P002",displayName:"NOVA LIM",department:"FINANCE",active:true},
    {id:"P003",displayName:"KAI WONG",department:"ENGINEERING",active:true},
    {id:"P004",displayName:"JAYDEN LEE",department:"OPERATIONS",active:true},
    {id:"P005",displayName:"RYAN CHAN",department:"MARKETING",active:true},
    {id:"P006",displayName:"ETHAN GOH",department:"FINANCE",active:true},
    {id:"P007",displayName:"DANIEL ONG",department:"ENGINEERING",active:true},
    {id:"P008",displayName:"MARCUS YAP",department:"MARKETING",active:true}
  ],
  matches:[{id:"M001",seasonId:"S01",week:1,title:"THE OPENING TRIAL",description:"A fictional sample match to preview the competition results layout.",status:"published"}],
  results:[10,8,6,5,4,3,2,1].map((points,index)=>({matchId:"M001",playerId:"P00"+(index+1),placement:index+1,points,status:"published"}))
};
function safe(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function initResults(){
  let data=DEMO_DATA;
  try{
    const response=await fetch("data/competition.json",{cache:"no-store"});
    if(response.ok)data=await response.json();
  }catch(error){
    // Local file preview fallback: render the fictional sample data below.
  }
  if(data.datasetMode!=="demo")byId("demo-banner").hidden=true;
  const filter=byId("season-filter");
  let selectedWeek=1;
  let expandedWeek=null;
  const render=()=>{
    const seasonId=filter.value;
    const season=data.seasons.find(s=>s.id===seasonId);
    const matches=(data.matches||[]).filter(m=>m.seasonId===seasonId&&m.status==="published");
    const matchIds=new Set(matches.map(m=>m.id));
    const players=(data.players||[]).filter(p=>p.active);
    const results=(data.results||[]).filter(r=>matchIds.has(r.matchId)&&r.status==="published");
    const totals=players.map(player=>{
      const own=results.filter(r=>r.playerId===player.id);
      return {...player,matches:own.length,points:own.reduce((sum,r)=>sum+Number(r.points||0),0)};
    }).sort((a,b)=>b.points-a.points||a.displayName.localeCompare(b.displayName));
    byId("season-label").textContent=(season?.label||seasonId).toUpperCase();
    byId("result-count").textContent=String(results.length).padStart(2,"0");
    byId("leader-points").textContent=results.length?String(totals[0]?.points??"—"):"—";
    byId("ranking-body").innerHTML=results.length?totals.map((p,i)=>`<tr><td class="rank">${String(i+1).padStart(2,"0")}</td><td class="player">${safe(p.displayName)}</td><td class="department">${safe(p.department)}</td><td>${p.matches}</td><td class="points">${p.points}</td></tr>`).join(""):'<tr><td colspan="5">No published results for this season yet.</td></tr>';
    const target=byId("match-results-list");
    const weeks=Array.from({length:13},(_,i)=>i+1);
    if(!weeks.includes(selectedWeek))selectedWeek=1;
    const selectedMatch=matches.find(m=>Number(m.week)===selectedWeek);
    const weekResults=selectedMatch?results.filter(r=>r.matchId===selectedMatch.id).sort((a,b)=>a.placement-b.placement):[];
    const podium=weekResults.slice(0,3).map(r=>({...r,player:players.find(p=>p.id===r.playerId)}));
    const monthRange={S01:"JAN — MAR",S02:"APR — JUN",S03:"JUL — SEP",S04:"OCT — DEC"}[seasonId]||"";
    target.className="season-match-panel";
    target.innerHTML=`
      <div class="season-match-top"><span>${safe((season?.label||seasonId).toUpperCase())} / ${monthRange}</span><span>13 WEEKLY MATCHES</span></div>
      <div class="season-match-track" role="group" aria-label="Select a match week">${weeks.map(week=>{
        const match=matches.find(m=>Number(m.week)===week);
        return `<button type="button" class="season-week ${week===selectedWeek?"active":""} ${match?"has-result":""}" data-week="${week}" aria-pressed="${week===selectedWeek}">${String(week).padStart(2,"0")}</button>`;
      }).join("")}</div>
      <div class="week-detail">
        <div class="week-detail-head"><div><div class="micro-label">WEEK ${String(selectedWeek).padStart(2,"0")} / MATCH REPORT</div><h3>${safe(selectedMatch?.title||"MATCH DETAILS PENDING")}</h3><p>${safe(selectedMatch?.description||"This weekly match has not been published. Results will appear here after the organiser verifies and publishes the scores.")}</p></div><span class="week-state">${selectedMatch?"RESULT PUBLISHED":"AWAITING RESULTS"}</span></div>
        ${selectedMatch&&podium.length?`<div class="podium-grid">${podium.map((r,i)=>`<div class="podium-card ${i===0?"first":""}"><div class="podium-place">0${r.placement}</div><div class="podium-name">${safe(r.player?.displayName||r.playerId)}</div><div class="podium-dept">${safe(r.player?.department||"")}</div><div class="podium-points">${r.points} POINTS</div></div>`).join("")}</div>`: '<div class="week-empty">No verified results are available for this week yet.</div>'}
        ${selectedMatch&&weekResults.length>3?`<button type="button" class="expand-results" id="expand-week-results" aria-expanded="${expandedWeek===selectedWeek}"><span>${expandedWeek===selectedWeek?"HIDE":"EXPAND"} FULL MATCH RESULTS · ${weekResults.length} COMPETITORS</span><span>${expandedWeek===selectedWeek?"−":"+"}</span></button><div class="full-results" ${expandedWeek===selectedWeek?"":"hidden"}><div class="table-wrap"><table class="ranking-table"><thead><tr><th>PLACE</th><th>COMPETITOR</th><th>DEPARTMENT</th><th>SCORE</th></tr></thead><tbody>${weekResults.map(r=>{const p=players.find(player=>player.id===r.playerId);return `<tr><td class="rank">${String(r.placement).padStart(2,"0")}</td><td class="player">${safe(p?.displayName||r.playerId)}</td><td class="department">${safe(p?.department||"—")}</td><td class="points">${r.points} PTS</td></tr>`;}).join("")}</tbody></table></div></div>`:selectedMatch?'<div class="week-empty">The published match currently has fewer than four result entries.</div>':""}
      </div>`;
    target.querySelectorAll("[data-week]").forEach(button=>button.addEventListener("click",()=>{selectedWeek=Number(button.dataset.week);expandedWeek=null;render();}));
    const expand=byId("expand-week-results");
    if(expand)expand.addEventListener("click",()=>{expandedWeek=expandedWeek===selectedWeek?null:selectedWeek;render();});
  };
  filter.addEventListener("change",()=>{selectedWeek=1;expandedWeek=null;render();});
  render();
}
initResults();
