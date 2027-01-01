const q=selector=>document.querySelector(selector);
function updatePageVisibility(data){
  const available=ArenaData.publicAvailability(data);
  document.querySelectorAll('[data-requires-page]').forEach(element=>{
    element.hidden=!available[element.dataset.requiresPage];
  });
  const currentPage=document.body.dataset.arenaPage;
  if(currentPage&&available[currentPage]===false){
    window.location.replace('index.html');
    return false;
  }
  return true;
}
async function initArena(){
  const home=!!q('#timeline-track');
  try{
    const data=ArenaData.publicView(await ArenaData.load());
    document.documentElement.dataset.dataStatus='loaded';
    if(!updatePageVisibility(data)||!home)return;
    q('#home-data-status').hidden=true;
    const safe=ArenaData.safe,pad=ArenaData.weekLabel;
    const matches=ArenaData.seasonMatches(data,ArenaData.publicSeasonId,true);
    const done=m=>data.results.some(r=>r.matchId===m.id);
    const current=matches.find(m=>!done(m))||matches.at(-1);
    let selected=current?.id;
    function render(){
      const match=matches.find(m=>m.id===selected);
      if(!match)return;
      const opening=ArenaData.isOpening(match);
      q('#match-heading').innerHTML=match.id===current.id?(done(current)?'LATEST <em>MATCH</em>':'CURRENT <em>MATCH</em>'):'ROUND <em>'+pad(matches.indexOf(match)+1)+'</em>';
      q('#match-round').textContent='ROUND '+pad(matches.indexOf(match)+1);
      q('#match-art').classList.toggle('opening-art',opening);
      q('#match-art').setAttribute('aria-label',opening?'Opening challenge promotional artwork':'Challenge artwork');
      q('#match-state').textContent=done(match)?'RESULTS PUBLISHED':'ANNOUNCED';
      q('#match-title').textContent=match.title;
      q('#match-description').textContent=opening&&match.description===ArenaData.openingMatch.description?'Practice for one week. Compete in three official rounds.':match.description||'Details to be announced.';
      q('#match-date').textContent=ArenaData.matchDate(match.scheduledAt);
      q('#match-format').textContent=opening?'OFFLINE · 3 ROUNDS':'SEASON CHALLENGE';
      q('#opening-details').hidden=!opening;
      q('#match-rules').hidden=opening;
      q('#match-rules').open=false;
      q('#match-rules-list').innerHTML=match.rules.length?match.rules.map(rule=>'<li>'+safe(rule)+'</li>').join(''):'<li>Rules to be announced.</li>';
      const video=q('#match-tutorial');video.hidden=!match.tutorialUrl;
      if(match.tutorialUrl)video.href=match.tutorialUrl;else video.removeAttribute('href');
      const timeline=q('#timeline-track');
      timeline.innerHTML=matches.map((m,i)=>`<button type="button" class="hub-round ${m.id===selected?'current':''}" data-match-id="${safe(m.id)}" aria-pressed="${m.id===selected}"><b>${pad(i+1)}</b><span>${safe(m.title)}<small>${done(m)?'Results published':m.id===current.id?'Current':'Announced'}</small></span></button>`).join('');
      timeline.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{
        selected=btn.dataset.matchId;render();
        [...timeline.querySelectorAll('button')].find(b=>b.dataset.matchId===selected)?.focus();
      }));
    }
    render();
  }catch(error){
    document.documentElement.dataset.dataStatus='error';
    if(home){q('#home-data-status').hidden=false;q('#home-data-status').textContent='Live updates unavailable';}
  }
}
initArena();
