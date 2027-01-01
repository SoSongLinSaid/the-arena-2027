/* Shared read-only API client. Never fall back to fictional data in production. */
(() => {
  'use strict';
  const API = 'https://script.google.com/macros/s/AKfycbxZiIXqAlsvQ_1M5RdYNEneSgAuWt747pqd12rka9ayb3eTFKlwWCPAIvu7KmFg3MDe/exec';
  const text = value => String(value ?? '').trim();
  const safe = value => text(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const official = row => text(row.recordType).toLowerCase() === 'official';
  const published = row => text(row.status).toLowerCase() === 'published';
  const number = value => value == null || typeof value === 'boolean' || (typeof value === 'string' && value.trim() === '') ? NaN : Number(value);
  const unique = (rows, key) => { const seen=new Set(); return rows.filter(row=>{const k=key(row); if(seen.has(k)) return false; seen.add(k); return true;}); };
  const url = value => {try {const u=new URL(value);return u.protocol==='https:'?u.href:'';} catch {return '';}};
  const weekLabel = n => String(n).padStart(2,'0');
  // Planned S01 prize policy; subject to published prize conditions. Legacy Sheet metadata may still say pending.
  const prizePolicy=Object.freeze({currency:'MYR',quarterPrize:500,champion:300,runnerUp:150,third:50,regularRounds:5,selectorLastSourceRound:4,totalRounds:6,regularCount:4,finalMultiplier:2,attendancePoints:20,maxPoints:620});
  const quarterMonths=Object.freeze({1:'JAN — MAR',2:'APR — JUN',3:'JUL — SEP',4:'OCT — DEC'});
  // Public, owner-confirmed announcement, independent of the live results API.
  const openingMatch=Object.freeze({
    id:'S01-E01', seasonId:'S01', week:1, title:'Flappy Bird',
    description:'One tap changes everything. Train for one week, then compete in three official in-person rounds on mobile phones only.',
    rules:Object.freeze(['Practice for one week using the designated browser game.','Attend the in-person competition and complete three official rounds on a mobile phone only. Computers and laptops are not permitted.','Absent players receive zero Arena Points and no participation credit for the missed match.','The organiser will record the official results. Season points follow the published placement-based scoring table.']),
    tutorialUrl:'', scheduledAt:'', status:'announced', practiceUrl:'https://flappybird.io/', format:'MOBILE ONLY · 3 ROUNDS'
  });
  const isOpening=m=>!!m&&m.seasonId==='S01'&&m.week===1&&text(m.title).toLowerCase()==='flappy bird';
  // Announcements are for browsing only, never used to validate or fabricate results.
  function announcedMatches(data){
    const slot=data.matches.find(isOpening)||data.matches.find(m=>m.id===openingMatch.id);
    if(!slot)return [openingMatch,...data.matches];
    if(!isOpening(slot))return data.matches;
    return data.matches.map(m=>m.id===slot.id?{...openingMatch,...m,description:m.description||openingMatch.description,rules:m.rules.length?m.rules:openingMatch.rules}:m);
  }
  const score=value=>{const n=number(value);return Number.isInteger(n)&&n>=0?n:null;};
  function normalize(raw) {
    if (!raw || raw.error || raw.datasetMode !== 'live' || !raw.competition || !['seasons','players','matches','results','awards'].every(key=>Array.isArray(raw[key]))) throw new Error('Invalid live dataset');
    const seasons=unique(raw.seasons.filter(s=>s && text(s.id) && Number.isInteger(number(s.quarter)) && number(s.quarter)>=1 && number(s.quarter)<=4).map(s=>({...s,id:text(s.id),quarter:number(s.quarter)})),s=>s.id).sort((a,b)=>a.quarter-b.quarter);
    const seasonIds=new Set(seasons.map(s=>s.id));
    const players=unique(raw.players.filter(p=>p&&official(p)&&p.active===true&&text(p.id)&&text(p.displayName)).map(p=>({id:text(p.id),displayName:text(p.displayName),department:text(p.department),avatarUrl:url(p.avatarUrl)})),p=>p.id);
    const playerIds=new Set(players.map(p=>p.id));
    const matches=unique(raw.matches.filter(m=>m&&official(m)&&published(m)&&text(m.id)&&seasonIds.has(text(m.seasonId))&&Number.isInteger(number(m.week))&&number(m.week)>=1&&number(m.week)<=13&&text(m.title)).map(m=>({id:text(m.id),seasonId:text(m.seasonId),week:number(m.week),title:text(m.title),description:text(m.description),rules:(Array.isArray(m.rules)?m.rules:text(m.rules).split('|')).map(text).filter(Boolean),tutorialUrl:url(m.tutorialUrl),scheduledAt:text(m.scheduledAt),status:'published',selectorPlayerId:text(m.selectorPlayerId),selectionOptions:unique(text(m.selectionOptions).split('|').map(text).filter(Boolean),x=>x.toLowerCase()),selectedGame:text(m.selectedGame),selectionDeadline:text(m.selectionDeadline),selectionStatus:text(m.selectionStatus).toLowerCase()})),m=>m.id);
    const matchIds=new Set(matches.map(m=>m.id));
    const seasonOneMatchIds=new Set(matches.filter(m=>m.seasonId==='S01').map(m=>m.id));
    // Absent players and players with explicitly zero official attempts have no verified result.
    // A genuine raw game score of zero is still valid; existing legacy records stay unchanged.
    const isAbsent=r=>seasonOneMatchIds.has(text(r.matchId))&&(['absent','dns','no-show','no show'].includes(text(r.attendanceStatus).toLowerCase())||score(r.attemptCount)===0);
    const results=unique(raw.results.filter(r=>r&&official(r)&&published(r)&&!isAbsent(r)&&matchIds.has(text(r.matchId))&&playerIds.has(text(r.playerId))&&Number.isInteger(number(r.placement))&&number(r.placement)>0&&Number.isFinite(number(r.points))&&number(r.points)>=0).map(r=>({matchId:text(r.matchId),playerId:text(r.playerId),placement:number(r.placement),points:number(r.points),round1:score(r.round1),round2:score(r.round2),round3:score(r.round3),gameScore:score(r.gameScore),attemptCount:score(r.attemptCount),selectorEligible:!['false','0','no'].includes(text(r.selectorEligible).toLowerCase())})),r=>JSON.stringify([r.matchId,r.playerId]));
    const awards=unique(raw.awards.filter(a=>a&&published(a)&&text(a.id)&&playerIds.has(text(a.playerId))&&text(a.title)&&(seasonIds.has(text(a.seasonId))||text(a.seasonId)==='ANNUAL')).map(a=>({id:text(a.id),seasonId:text(a.seasonId),playerId:text(a.playerId),title:text(a.title),description:text(a.description),awardType:text(a.awardType).toLowerCase()})),a=>a.id);
    return {competition:raw.competition,seasons,players,matches,results,awards,scoring:raw.scoring||{},publication:raw.publication||{}};
  }
  // S01 standings are derived from verified placements, not incomparable game scores
  // or stale legacy Sheet points. Other seasons keep their historical points.
  const basePoints=rank=>rank<=10?110-rank*10:5;
  function roundResults(data,matchId){
    const match=data.matches.find(m=>m.id===matchId);
    const rows=data.results.filter(r=>r.matchId===matchId).sort((a,b)=>a.placement-b.placement);
    if(!match||match.seasonId!=='S01'||match.week>6)return rows;
    const multiplier=match.week===6?prizePolicy.finalMultiplier:1;
    const groups=new Map();
    rows.forEach(r=>{if(!groups.has(r.placement))groups.set(r.placement,[]);groups.get(r.placement).push(r);});
    return rows.map(r=>{
      const tied=groups.get(r.placement).length;
      const average=Array.from({length:tied},(_,i)=>basePoints(r.placement+i)).reduce((a,b)=>a+b,0)/tied;
      return {...r,points:Math.round(average*multiplier*100)/100,weight:multiplier};
    });
  }
  const roundSlots=data=>data.matches.filter(m=>m.seasonId==='S01'&&m.week>=1&&m.week<=6);
  const fmt=n=>Math.round(n*100)/100;
  function standings(data,seasonId) {
    if(seasonId==='S01'){
      const matches=roundSlots(data);
      const rows=data.players.map(p=>{
        const entries=matches.flatMap(m=>roundResults(data,m.id).filter(r=>r.playerId===p.id).map(r=>({...r,round:m.week})));
        const byRound=new Map();
        entries.forEach(r=>{if(!byRound.has(r.round)||byRound.get(r.round).points<r.points)byRound.set(r.round,r);});
        const uniqueRounds=[...byRound.values()];
        const regular=uniqueRounds.filter(r=>r.round<=5).sort((a,b)=>b.points-a.points);
        const bestRegular=regular.slice(0,4).reduce((sum,r)=>sum+r.points,0);
        const final=uniqueRounds.find(r=>r.round===6)?.points||0;
        const attendance=uniqueRounds.length===6?prizePolicy.attendancePoints:0;
        const finishes=[1,2,3].map(i=>uniqueRounds.filter(r=>r.placement===i).length);
        const points=fmt(bestRegular+final+attendance);
        return {...p,points,matches:uniqueRounds.length,bestRegular:fmt(bestRegular),final,attendance,finishes};
      }).filter(p=>p.matches);
      const compare=(a,b)=>b.points-a.points||b.finishes[0]-a.finishes[0]||b.finishes[1]-a.finishes[1]||b.finishes[2]-a.finishes[2];
      rows.sort((a,b)=>compare(a,b)||a.displayName.localeCompare(b.displayName));
      return rows.map((p,i)=>({...p,rank:i&&compare(rows[i-1],p)===0?rows.findIndex(r=>compare(r,p)===0)+1:i+1}));
    }
    const matchIds=new Set(data.matches.filter(m=>!seasonId||seasonId==='ANNUAL'||m.seasonId===seasonId).map(m=>m.id));
    const sums=new Map();
    data.results.filter(r=>matchIds.has(r.matchId)).forEach(r=>{const s=sums.get(r.playerId)||{points:0,matches:0}; s.points+=r.points;s.matches++;sums.set(r.playerId,s);});
    const rows=data.players.filter(p=>sums.has(p.id)).map(p=>({...p,...sums.get(p.id)})).sort((a,b)=>b.points-a.points||a.displayName.localeCompare(b.displayName));
    return rows.map((p,i)=>({...p,rank:i&&p.points===rows[i-1].points?rows.slice(0,i).findIndex(r=>r.points===p.points)+1:i+1}));
  }
  function validAttemptCount(result){
    return result.attemptCount??[result.round1,result.round2,result.round3].filter(n=>n!==null&&n!==undefined).length;
  }
  // Selectors are published by the organiser in the existing matches Sheet.
  // A tie for the lowest eligible placement requires an organiser decision.
  function selectorCandidates(data,match,used=new Set()){
    if(!match||match.seasonId!=='S01'||match.week<1||match.week>prizePolicy.selectorLastSourceRound)return [];
    const eligible=roundResults(data,match.id).filter(r=>r.selectorEligible&&validAttemptCount(r)>=3&&!used.has(r.playerId));
    if(!eligible.length)return [];
    const worst=Math.max(...eligible.map(r=>r.placement));
    return eligible.filter(r=>r.placement===worst);
  }
  function battlefieldSelections(data){
    const used=new Set(),played=new Set(),selections=[];
    for(const match of roundSlots(data).sort((a,b)=>a.week-b.week)){
      played.add(match.title.toLowerCase());
      if(match.week>prizePolicy.selectorLastSourceRound||!['open','selected','admin'].includes(match.selectionStatus))continue;
      const options=match.selectionOptions||[];
      if(options.length!==3||options.some(o=>played.has(o.toLowerCase())))continue;
      const candidates=selectorCandidates(data,match,used);
      const player=candidates.find(r=>r.playerId===match.selectorPlayerId);
      const deadline=new Date(match.selectionDeadline);
      const chosen=options.find(o=>o.toLowerCase()===match.selectedGame.toLowerCase());
      if(!roundResults(data,match.id).length||!Number.isFinite(deadline.getTime()))continue;
      if(match.selectionStatus!=='admin'&&!player)continue;
      if(match.selectionStatus!=='open'&&!chosen)continue;
      // For an organiser fallback, retain an eligible player if one was awarded
      // the privilege and timed out; do not create a fake selector.
      if(player)used.add(player.playerId);
      selections.push({matchId:match.id,round:match.week,nextRound:match.week+1,playerId:player?.playerId||null,options,selectedGame:match.selectionStatus==='open'?'':chosen||'',deadline:match.selectionDeadline,status:match.selectionStatus});
    }
    return selections;
  }
  // The legacy "week" field establishes match order, not a fixed schedule.
  function seasonMatches(data,seasonId,includeAnnouncement=false){
    return (includeAnnouncement?announcedMatches(data):data.matches)
      .filter(m=>m.seasonId===seasonId)
      .sort((a,b)=>a.week-b.week||text(a.scheduledAt).localeCompare(text(b.scheduledAt))||a.id.localeCompare(b.id));
  }
  function seasonSummary(data,seasonId){
    const season=data.seasons.find(s=>s.id===seasonId);
    const matches=seasonMatches(data,seasonId);
    const ids=new Set(matches.map(m=>m.id));
    const scored=new Set(data.results.filter(r=>ids.has(r.matchId)).map(r=>r.matchId));
    const totals=season?standings(data,seasonId):[];
    const leaders=totals.filter(p=>p.rank===1);
    const completed=text(season?.status).toLowerCase()==='completed';
    // A completed season with unresolved tied points must not claim a winner.
    const allScored=seasonId==='S01'?matches.length===6&&new Set(matches.map(m=>m.week)).size===6&&scored.size===6:matches.length>0&&scored.size===matches.length;
    const state=!leaders.length?'empty':completed&&!allScored?'pending':leaders.length>1?(completed?'tied-completed':'tied'):(completed?'champion':'leader');
    return {season,matches,scoredCount:scored.size,totals,leaders,state,prize:seasonId==='S01'?prizePolicy.quarterPrize:season?.prizePool||250};
  }
  function defaultRankingSeason(data,preferredId,now){
    if(data.seasons.some(s=>s.id===preferredId))return preferredId;
    const current=currentSeason(data,now);
    if(current&&standings(data,current.id).length)return current.id;
    return [...data.seasons].reverse().find(s=>standings(data,s.id).length)?.id||current?.id||data.seasons[0]?.id;
  }
  function hallOfFame(data){
    const players=new Map(data.players.map(p=>[p.id,p]));
    const quarters=new Map(data.seasons.map(s=>[s.id,s.quarter]));
    return data.matches.map(match=>{
      const top=data.results.filter(r=>r.matchId===match.id&&r.placement<=5&&players.has(r.playerId))
        .map(r=>({...r,player:players.get(r.playerId)}))
        .sort((a,b)=>a.placement-b.placement||a.player.displayName.localeCompare(b.player.displayName)||a.playerId.localeCompare(b.playerId)).slice(0,5);
      return {match,top,quarter:quarters.get(match.seasonId)};
    }).filter(entry=>entry.top.length).sort((a,b)=>a.quarter-b.quarter||a.match.week-b.match.week||text(a.match.scheduledAt).localeCompare(text(b.match.scheduledAt))||a.match.id.localeCompare(b.match.id));
  }
  // Availability is derived only from validated, published live data, never announcements.
  function pageAvailability(data){
    return {
      competitors:data.players.length>0,
      rankings:data.results.length>0,
      hallOfFame:hallOfFame(data).length>0
    };
  }
  // Public Gaming Hub is intentionally pinned to the organiser-announced season.
  const publicSeasonId='S01';
  function publicView(data){
    const matches=roundSlots(data);
    const ids=new Set(matches.map(m=>m.id));
    return {...data,seasons:data.seasons.filter(s=>s.id===publicSeasonId),matches,
      results:data.results.filter(r=>ids.has(r.matchId)),
      awards:data.awards.filter(a=>a.seasonId===publicSeasonId&&!/attendance|survivor|comeback|improv|全勤|进步|(?:round|match|weekly|challenge|individual[ _-]?game)[ _-]*(?:[0-9]+[ _-]*)?(?:winner|champion|prize|award)|(?:winner|champion|prize|award)[ _-]*(?:of[ _-]*)?(?:round|match|weekly|challenge)|单期|单场|每轮/i.test([a.title,a.awardType].join(' ')))};
  }
  function publicAvailability(data){
    const view=publicView(data);
    return {competitors:view.players.length>0,rankings:view.results.length>0,hallOfFame:false};
  }
  function matchDate(value){
    const date=value?new Date(value):null;
    if(!date||isNaN(date))return 'TO BE ANNOUNCED';
    const options={dateStyle:'medium',timeZone:'Asia/Kuala_Lumpur'};
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value))options.timeStyle='short';
    return new Intl.DateTimeFormat('en-MY',options).format(date);
  }
  function currentSeason(data, now=new Date()) {
    const active=data.seasons.find(s=>text(s.status).toLowerCase()==='active');
    if(active)return active;
    const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'numeric'}).formatToParts(now);
    const year=Number(parts.find(p=>p.type==='year').value), month=Number(parts.find(p=>p.type==='month').value);
    const eventYear=number(data.competition.year);
    const quarter=year<eventYear?1:year>eventYear?4:Math.ceil(month/3);
    return data.seasons.find(s=>s.quarter===quarter)||data.seasons[0];
  }
  let pending;
  function load(){
    if(pending)return pending;
    pending=new Promise((resolve,reject)=>{
      const callback='arenaData_'+Date.now()+'_'+Math.random().toString(36).slice(2);
      const script=document.createElement('script');
      const cleanup=()=>{clearTimeout(timer);script.remove();delete window[callback];};
      const fail=()=>{cleanup();reject(new Error('Competition data is temporarily unavailable.'));};
      const timer=setTimeout(fail,15000);
      window[callback]=raw=>{try {const result=normalize(raw);cleanup();resolve(result);}catch(error){cleanup();reject(error);}};
      script.src=API+'?prefix='+encodeURIComponent(callback)+'&_='+Date.now();
      script.async=true;script.referrerPolicy='no-referrer';script.onerror=fail;
      document.head.appendChild(script);
    });
    return pending;
  }
  window.ArenaData={roundResults,selectorCandidates,battlefieldSelections,publicSeasonId,publicView,publicAvailability,load,normalize,standings,currentSeason,safe,weekLabel,url,openingMatch,isOpening,announcedMatches,hallOfFame,matchDate,pageAvailability,prizePolicy,quarterMonths,seasonMatches,seasonSummary,defaultRankingSeason};
})();

