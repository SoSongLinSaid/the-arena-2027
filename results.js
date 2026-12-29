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
  const render=()=>{
    const seasonId=filter.value;
    const matches=(data.matches||[]).filter(m=>m.seasonId===seasonId&&m.status==="published");
    const matchIds=new Set(matches.map(m=>m.id));
    const players=(data.players||[]).filter(p=>p.active);
    const results=(data.results||[]).filter(r=>matchIds.has(r.matchId)&&r.status==="published");
    const totals=players.map(player=>{
      const own=results.filter(r=>r.playerId===player.id);
      return {...player,matches:own.length,points:own.reduce((sum,r)=>sum+Number(r.points||0),0)};
    }).sort((a,b)=>b.points-a.points||a.displayName.localeCompare(b.displayName));
    byId("season-label").textContent=(data.seasons.find(s=>s.id===seasonId)?.label||seasonId).toUpperCase();
    byId("result-count").textContent=String(results.length).padStart(2,"0");
    byId("leader-points").textContent=results.length?String(totals[0]?.points??"—"):"—";
    const tbody=byId("ranking-body");
    tbody.innerHTML=results.length?totals.map((p,i)=>`<tr><td class="rank">${String(i+1).padStart(2,"0")}</td><td class="player">${safe(p.displayName)}</td><td class="department">${safe(p.department)}</td><td>${p.matches}</td><td class="points">${p.points}</td></tr>`).join(""):'<tr><td colspan="5">No published results for this season yet.</td></tr>';
    const target=byId("match-results-list");
    if(!matches.length){target.textContent="No published matches for this season yet.";return;}
    target.innerHTML=matches.map(match=>{
      const rows=results.filter(r=>r.matchId===match.id).sort((a,b)=>a.placement-b.placement);
      const resultRows=rows.map(r=>{
        const player=players.find(p=>p.id===r.playerId);
        return `<tr><td>${String(r.placement).padStart(2,"0")}</td><td>${safe(player?.displayName||r.playerId)}</td><td>${safe(player?.department||"—")}</td><td>${r.points} PTS</td></tr>`;
      }).join("");
      return `<article class="match-result-card"><div class="match-result-heading"><span>WEEK ${String(match.week).padStart(2,"0")} · ${safe(match.id)}</span><h3>${safe(match.title)}</h3><p>${safe(match.description)}</p></div><div class="table-wrap"><table class="ranking-table"><thead><tr><th>PLACE</th><th>COMPETITOR</th><th>DEPARTMENT</th><th>SCORE</th></tr></thead><tbody>${resultRows}</tbody></table></div></article>`;
    }).join("");
  };
  filter.addEventListener("change",render);
  render();
}
initResults();
