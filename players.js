const DEMO_PLAYERS = [
  {id:"P001",displayName:"ACE TAN",department:"OPERATIONS",active:true},
  {id:"P002",displayName:"NOVA LIM",department:"FINANCE",active:true},
  {id:"P003",displayName:"KAI WONG",department:"ENGINEERING",active:true},
  {id:"P004",displayName:"JAYDEN LEE",department:"OPERATIONS",active:true},
  {id:"P005",displayName:"RYAN CHAN",department:"MARKETING",active:true},
  {id:"P006",displayName:"ETHAN GOH",department:"FINANCE",active:true},
  {id:"P007",displayName:"DANIEL ONG",department:"ENGINEERING",active:true},
  {id:"P008",displayName:"MARCUS YAP",department:"MARKETING",active:true}
];
async function renderRoster() {
  const grid=document.querySelector("#roster-grid");
  const count=document.querySelector("#player-count");
  const notice=document.querySelector("#demo-notice");
  let players=DEMO_PLAYERS;
  try {
    const response=await fetch("data/competition.json",{cache:"no-store"});
    if(response.ok) {
      const data=await response.json();
      players=(data.players||[]).filter(player=>player.active);
      if(data.datasetMode!=="demo") notice.hidden=true;
    }
  } catch(error) {
    // Local file preview fallback: keep the fictional sample roster visible.
  }
  count.textContent=String(players.length).padStart(2,"0")+" LISTED";
  if(!players.length) {
    grid.innerHTML='<div class="roster-empty">No competitors have been published yet.</div>';
    return;
  }
  grid.innerHTML=players.map((player,index)=>{
    const initials=String(player.displayName||"").split(/\\s+/).map(part=>part[0]||"").slice(0,2).join("").toUpperCase();
    return `<article class="player-card">
      <div class="player-avatar avatar-${index%8}" aria-hidden="true">${escapeText(initials)}</div>
      <span class="player-id">${escapeText(player.id)}</span>
      <h2 class="player-name">${escapeText(player.displayName)}</h2>
      <span class="player-dept">${escapeText(player.department)}</span>
    </article>`;
  }).join("");
}
function escapeText(value) {
  return String(value??"").replace(/[&<>"']/g,character=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[character]));
}
renderRoster();