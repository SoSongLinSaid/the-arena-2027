const menuToggle=document.querySelector('.menu-toggle');
const mainNav=document.querySelector('#main-nav');
if(menuToggle&&mainNav){menuToggle.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')==='true';menuToggle.setAttribute('aria-expanded',String(!open));mainNav.classList.toggle('open',!open);});mainNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{mainNav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');}));}
const sectionRailLinks=[...document.querySelectorAll('.section-rail-link')];
if(sectionRailLinks.length){const sections=sectionRailLinks.map(link=>document.getElementById(link.dataset.section)).filter(Boolean);const setActiveSection=id=>sectionRailLinks.forEach(link=>{const active=link.dataset.section===id;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});const observer=new IntersectionObserver(entries=>{const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(visible)setActiveSection(visible.target.id);},{rootMargin:'-25% 0px -55% 0px',threshold:[0,.15,.35,.6]});sections.forEach(section=>observer.observe(section));sectionRailLinks.forEach(link=>link.addEventListener('click',()=>setActiveSection(link.dataset.section)));}
const q=selector=>document.querySelector(selector);
async function initArena(){
  const home=!!q('#timeline-track');
  try{
    const data=await ArenaData.load();
    document.documentElement.dataset.dataStatus='loaded';
    const current=ArenaData.currentSeason(data);
    const hasMatches=data.matches.some(m=>m.seasonId===current?.id);
    const status=q('.header-status b');if(status)status.textContent=current?.status==='completed'?'COMPLETED':hasMatches?'SEASON '+ArenaData.weekLabel(current.quarter):'PRE-SEASON';
    if(!home)return;
    const s=ArenaData.safe,pad=ArenaData.weekLabel;
    const prize=Number(data.competition.annualPrizePool);
    q('.prize-value strong').textContent=data.competition.annualPrizePool!==''&&Number.isFinite(prize)?prize.toLocaleString('en-MY'):'—';
    q('.prize-value .currency').textContent=data.competition.currency==='MYR'?'RM':String(data.competition.currency||'');
    q('.prize-note').textContent=data.competition.prizeAllocationStatus==='pending'?'ANNUAL TOTAL · ALLOCATION PENDING':'ANNUAL TOTAL';
    q('#home-data-status').hidden=true;
    let selected=current?.quarter||1,week=1;
    const chooseWeek=season=>{
      const matches=data.matches.filter(m=>m.seasonId===season?.id).sort((a,b)=>a.week-b.week);
      const next=matches.find(m=>!data.results.some(r=>r.matchId===m.id));
      return (next||matches.at(-1))?.week||1;
    };
    week=chooseWeek(current);
    function render(){
      const season=data.seasons.find(x=>x.quarter===selected);
      const matches=data.matches.filter(m=>m.seasonId===season?.id);
      const match=matches.find(m=>m.week===week);
      document.querySelectorAll('.season-tab').forEach(tab=>{const active=Number(tab.dataset.season)===selected;tab.classList.toggle('selected',active);tab.setAttribute('aria-pressed',String(active));});
      const monthRange={1:'JAN — MAR',2:'APR — JUN',3:'JUL — SEP',4:'OCT — DEC'}[selected];
      q('#timeline-season').textContent=(season?.label||'SEASON '+pad(selected)).toUpperCase()+' / '+monthRange;
      q('.week-list').innerHTML=Array.from({length:13},(_,i)=>i+1).map(w=>{const m=matches.find(x=>x.week===w);const done=m&&data.results.some(r=>r.matchId===m.id);return `<button type="button" class="week-point ${w===week?'current':''} ${m?'published':''} ${done?'completed':''}" data-week="${w}" aria-label="Week ${w}, ${done?'results published':m?'match published':'not published'}" aria-pressed="${w===week}"><i></i><b>${pad(w)}</b></button>`;}).join('');
      q('#timeline-track').setAttribute('aria-label','Select a weekly match');
      q('.timeline-bottom').innerHTML='<span><i class="legend-dot current-dot"></i> SELECTED WEEK</span><span><i class="legend-dot published-dot"></i> MATCH PUBLISHED</span><span><i class="legend-dot"></i> NOT RELEASED</span>';
      q('.week-list').querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{week=Number(btn.dataset.week);render();q(`.week-list [data-week="${week}"]`)?.focus();}));
      q('.match-number b').textContent=pad(week);q('.match-meta .pill').textContent=(season?.label||'SEASON '+pad(selected)).toUpperCase();
      q('.match-state').innerHTML='<i></i> '+(match?(data.results.some(r=>r.matchId===match.id)?'RESULTS PUBLISHED':'MATCH PUBLISHED'):'AWAITING SCHEDULE');
      q('.match-info h3').textContent=match?.title||'MATCH DETAILS PENDING.';
      q('.match-info > p').textContent=match?.description||'The organiser has not published details for this weekly match yet.';
      const date=match?.scheduledAt?new Date(match.scheduledAt):null;
      q('#match-date').textContent=date&&!isNaN(date)?new Intl.DateTimeFormat('en-MY',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kuala_Lumpur'}).format(date):'TO BE ANNOUNCED';
      q('#match-format').textContent=match?'WEEKLY CHALLENGE':'TO BE ANNOUNCED';
      q('#match-rules').hidden=!match;
      q('#match-rules-list').innerHTML=match?.rules.length?match.rules.map(rule=>`<li>${s(rule)}</li>`).join(''):'<li>Rules will be announced by the organiser.</li>';
      const video=q('#match-tutorial');video.hidden=!match?.tutorialUrl;if(match?.tutorialUrl)video.href=match.tutorialUrl;else video.removeAttribute('href');q('#match-rules').open=false;
      const totals=ArenaData.standings(data,season?.id);
      q('#home-rankings-empty').hidden=!!totals.length;q('#home-rankings-live').hidden=!totals.length;
      q('#home-rankings-live').innerHTML=totals.slice(0,3).map(p=>`<div class="home-ranking-row"><span>${pad(p.rank)}</span><strong>${s(p.displayName)}</strong><b>${p.points} PTS</b></div>`).join('')+'<a class="text-link" href="results.html">VIEW FULL RANKINGS →</a>';
    }
    document.querySelectorAll('.season-tab').forEach(tab=>tab.addEventListener('click',()=>{selected=Number(tab.dataset.season);week=chooseWeek(data.seasons.find(x=>x.quarter===selected));render();}));render();
  }catch(error){
    document.documentElement.dataset.dataStatus='error';const status=q('.header-status b');if(status)status.textContent='DATA UNAVAILABLE';
    if(home){q('#home-data-status').hidden=false;q('#home-data-status').textContent='LIVE DATA UNAVAILABLE — PLEASE REFRESH TO TRY AGAIN.';q('.match-info h3').textContent='DATA UNAVAILABLE.';q('.match-info > p').textContent='Live match details could not be loaded. Please refresh to try again.';q('.match-state').innerHTML='<i></i> CONNECTION UNAVAILABLE';q('.prize-value strong').textContent='—';q('.prize-note').textContent='DATA UNAVAILABLE';q('#home-rankings-empty h3').textContent='RANKINGS UNAVAILABLE.';q('#home-rankings-empty p').textContent='Unable to load live rankings. Please refresh the page.';q('#home-rankings-empty .pill').textContent='CONNECTION UNAVAILABLE';document.querySelectorAll('.season-tab').forEach(tab=>tab.disabled=true);}
  }
}
initArena();
