const menuToggle=document.querySelector('.menu-toggle');
const mainNav=document.querySelector('#main-nav');
if(menuToggle&&mainNav){menuToggle.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')==='true';menuToggle.setAttribute('aria-expanded',String(!open));mainNav.classList.toggle('open',!open);});mainNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{mainNav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');}));}
const sectionRailLinks=[...document.querySelectorAll('.section-rail-link')];
if(sectionRailLinks.length){const sections=sectionRailLinks.map(link=>document.getElementById(link.dataset.section)).filter(Boolean);const setActiveSection=id=>sectionRailLinks.forEach(link=>{const active=link.dataset.section===id;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});const observer=new IntersectionObserver(entries=>{const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(visible)setActiveSection(visible.target.id);},{rootMargin:'-25% 0px -55% 0px',threshold:[0,.15,.35,.6]});sections.forEach(section=>observer.observe(section));sectionRailLinks.forEach(link=>link.addEventListener('click',()=>setActiveSection(link.dataset.section)));}
const q=selector=>document.querySelector(selector);
function updatePageVisibility(data){
  const available=ArenaData.pageAvailability(data);
  document.querySelectorAll('[data-requires-page]').forEach(element=>{
    element.hidden=!available[element.dataset.requiresPage];
  });
  const hasNavigation=!!mainNav?.querySelector('a:not([hidden])');
  if(mainNav)mainNav.hidden=!hasNavigation;
  if(menuToggle){
    menuToggle.hidden=!hasNavigation;
    if(!hasNavigation){
      menuToggle.setAttribute('aria-expanded','false');
      mainNav?.classList.remove('open');
    }
  }
  const currentPage=document.body.dataset.arenaPage;
  // Redirect old/direct links only after a successful live response confirms no data.
  if(currentPage&&available[currentPage]===false){
    window.location.replace('index.html');
    return false;
  }
  return true;
}
async function initArena(){
  const home=!!q('#timeline-track');
  try{
    const data=await ArenaData.load();
    document.documentElement.dataset.dataStatus='loaded';
    if(!updatePageVisibility(data))return;
    const current=ArenaData.currentSeason(data);
    const displayMatches=ArenaData.announcedMatches(data);
    const hasMatches=displayMatches.some(m=>m.seasonId===current?.id);
    const status=q('.header-status b');if(status)status.textContent=current?.status==='completed'?'COMPLETED':hasMatches?'SEASON '+ArenaData.weekLabel(current.quarter):'PRE-SEASON';
    if(!home)return;
    const s=ArenaData.safe,pad=ArenaData.weekLabel;
    q('#home-data-status').hidden=true;
    let selected=current?.quarter||1,matchId=null;
    const getSeason=()=>data.seasons.find(x=>x.quarter===selected);
    const getSeasonId=()=>getSeason()?.id||'S0'+selected;
    const getMatches=()=>ArenaData.seasonMatches(data,getSeasonId(),true);
    const done=m=>data.results.some(r=>r.matchId===m.id);
    const chooseMatch=()=>{const list=getMatches();return (list.find(m=>!done(m))||list.at(-1))?.id||null;};
    matchId=chooseMatch();
    function render(){
      const season=getSeason(),seasonId=getSeasonId();
      const matches=getMatches();
      if(!matches.some(m=>m.id===matchId))matchId=chooseMatch();
      const match=matches.find(m=>m.id===matchId);
      const label=(season?.label||'SEASON '+pad(selected)).toUpperCase();
      document.querySelectorAll('.season-tab').forEach(tab=>{
        const active=Number(tab.dataset.season)===selected;
        tab.classList.toggle('selected',active);
        tab.setAttribute('aria-pressed',String(active));
      });
      q('#timeline-season').textContent=label+' / '+ArenaData.quarterMonths[selected];
      q('#timeline-count').textContent=matches.length?matches.length+' ANNOUNCED CHALLENGE'+(matches.length===1?'':'S'):'SCHEDULE NOT ANNOUNCED';
      q('.week-list').innerHTML=matches.map((m,index)=>`<button type="button" class="challenge-tab ${m.id===matchId?'current':''} ${done(m)?'completed':''}" data-match-id="${s(m.id)}" aria-pressed="${m.id===matchId}"><span class="challenge-number">${pad(index+1)}</span><span class="challenge-title">${s(m.title)}</span><span class="challenge-state">${done(m)?'RESULTS PUBLISHED':'ANNOUNCED'}</span></button>`).join('');
      q('.week-list').querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{
        matchId=btn.dataset.matchId;render();
        // Avoid interpolating arbitrary sheet IDs into a CSS selector.
        [...q('.week-list').querySelectorAll('button')].find(button=>button.dataset.matchId===matchId)?.focus();
      }));
      q('#season-no-matches').hidden=!!match;
      q('#match-feature').hidden=!match;
      q('.match-footnote').hidden=!match;
      if(match){
        q('.match-number b').textContent=pad(matches.indexOf(match)+1);
        q('.match-meta .pill').textContent=label;
        q('.match-state').innerHTML='<i></i> '+(done(match)?'RESULTS PUBLISHED':'ANNOUNCED');
        q('.match-info h3').textContent=match.title;
        q('.match-info > p').textContent=match.description||'Game details will be announced by the organiser.';
        const opening=ArenaData.isOpening(match);
        q('#match-date').textContent=ArenaData.matchDate(match.scheduledAt);
        q('#match-format').textContent=opening?'OFFLINE · 3 ROUNDS':'SEASON CHALLENGE';
        q('#match-art').classList.toggle('opening-art',opening);
        q('#match-art').setAttribute('aria-label',opening?'Original promotional artwork for the opening challenge':'Challenge artwork');
        q('.match-art-caption').textContent=opening?'OPENING CHALLENGE / 2027':'THE ARENA / 2027';
        q('#opening-actions').hidden=!opening;
        q('.match-footnote').innerHTML='<span class="red-square"></span> '+(opening?'BATTLE DATE AND POINTS ALLOCATION WILL BE CONFIRMED BY THE ORGANISER.':'OFFICIAL CHALLENGE INFORMATION WILL BE PUBLISHED BY THE ORGANISER.');
        q('#match-rules').hidden=opening;
        q('#match-rules-list').innerHTML=match.rules.length?match.rules.map(rule=>`<li>${s(rule)}</li>`).join(''):'<li>Rules will be announced by the organiser.</li>';
        const video=q('#match-tutorial');
        video.hidden=!match.tutorialUrl||opening;
        if(match.tutorialUrl)video.href=match.tutorialUrl;else video.removeAttribute('href');
        q('#match-rules').open=false;
      }
      const totals=season?ArenaData.standings(data,seasonId):[];
      document.querySelectorAll('[data-home-rankings]').forEach(element=>element.hidden=!totals.length);
      q('#home-rankings-empty').hidden=true;
      q('#home-rankings-live').hidden=!totals.length;
      q('#home-ranking-season').textContent=label+' · Q'+selected;
      q('#home-rankings-live').innerHTML=totals.slice(0,3).map(p=>`<div class="home-ranking-row"><span>${pad(p.rank)}</span><strong>${s(p.displayName)}</strong><b>${p.points} PTS</b></div>`).join('')+`<a class="text-link" href="results.html?season=${encodeURIComponent(seasonId)}">VIEW SEASON RANKINGS →</a>`;
    }
    document.querySelectorAll('.season-tab').forEach(tab=>tab.addEventListener('click',()=>{
      selected=Number(tab.dataset.season);matchId=chooseMatch();render();
    }));
    render();
  }catch(error){
    document.documentElement.dataset.dataStatus='error';const status=q('.header-status b');if(status)status.textContent='DATA UNAVAILABLE';
    if(home){q('#home-data-status').hidden=false;q('#home-data-status').textContent='LIVE DATA UNAVAILABLE — THE CONFIRMED OPENING CHALLENGE IS SHOWN BELOW.';document.querySelectorAll('.season-tab').forEach(tab=>tab.disabled=true);}
  }
}
initArena();
