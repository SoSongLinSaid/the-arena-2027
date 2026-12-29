/* Shared read-only API client. Never fall back to fictional data in production. */
(() => {
  'use strict';
  const API = 'https://script.google.com/macros/s/AKfycbxZiIXqAlsvQ_1M5RdYNEneSgAuWt747pqd12rka9ayb3eTFKlwWCPAIvu7KmFg3MDe/exec';
  const text = value => String(value ?? '').trim();
  const safe = value => text(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const official = row => text(row.recordType).toLowerCase() === 'official';
  const published = row => text(row.status).toLowerCase() === 'published';
  const number = value => value === '' || value == null || typeof value === 'boolean' ? NaN : Number(value);
  const unique = (rows, key) => { const seen=new Set(); return rows.filter(row=>{const k=key(row); if(seen.has(k)) return false; seen.add(k); return true;}); };
  const url = value => {try {const u=new URL(value);return u.protocol==='https:'?u.href:'';} catch {return '';}};
  const weekLabel = n => String(n).padStart(2,'0');
  function normalize(raw) {
    if (!raw || raw.error || raw.datasetMode !== 'live' || !raw.competition || !['seasons','players','matches','results','awards'].every(key=>Array.isArray(raw[key]))) throw new Error('Invalid live dataset');
    const seasons=unique(raw.seasons.filter(s=>s && text(s.id) && Number.isInteger(number(s.quarter)) && number(s.quarter)>=1 && number(s.quarter)<=4).map(s=>({...s,id:text(s.id),quarter:number(s.quarter)})),s=>s.id).sort((a,b)=>a.quarter-b.quarter);
    const seasonIds=new Set(seasons.map(s=>s.id));
    const players=unique(raw.players.filter(p=>p&&official(p)&&p.active===true&&text(p.id)&&text(p.displayName)).map(p=>({id:text(p.id),displayName:text(p.displayName),department:text(p.department),avatarUrl:url(p.avatarUrl)})),p=>p.id);
    const playerIds=new Set(players.map(p=>p.id));
    const matches=unique(raw.matches.filter(m=>m&&official(m)&&published(m)&&text(m.id)&&seasonIds.has(text(m.seasonId))&&Number.isInteger(number(m.week))&&number(m.week)>=1&&number(m.week)<=13&&text(m.title)).map(m=>({id:text(m.id),seasonId:text(m.seasonId),week:number(m.week),title:text(m.title),description:text(m.description),rules:(Array.isArray(m.rules)?m.rules:text(m.rules).split('|')).map(text).filter(Boolean),tutorialUrl:url(m.tutorialUrl),scheduledAt:text(m.scheduledAt),status:'published'})),m=>m.id);
    const matchIds=new Set(matches.map(m=>m.id));
    const results=unique(raw.results.filter(r=>r&&official(r)&&published(r)&&matchIds.has(text(r.matchId))&&playerIds.has(text(r.playerId))&&Number.isInteger(number(r.placement))&&number(r.placement)>0&&Number.isFinite(number(r.points))&&number(r.points)>=0).map(r=>({matchId:text(r.matchId),playerId:text(r.playerId),placement:number(r.placement),points:number(r.points)})),r=>JSON.stringify([r.matchId,r.playerId]));
    const awards=unique(raw.awards.filter(a=>a&&published(a)&&text(a.id)&&playerIds.has(text(a.playerId))&&text(a.title)&&(seasonIds.has(text(a.seasonId))||text(a.seasonId)==='ANNUAL')).map(a=>({id:text(a.id),seasonId:text(a.seasonId),playerId:text(a.playerId),title:text(a.title),description:text(a.description)})),a=>a.id);
    return {competition:raw.competition,seasons,players,matches,results,awards,scoring:raw.scoring||{},publication:raw.publication||{}};
  }
  function standings(data,seasonId) {
    const matchIds=new Set(data.matches.filter(m=>!seasonId||seasonId==='ANNUAL'||m.seasonId===seasonId).map(m=>m.id));
    const sums=new Map();
    data.results.filter(r=>matchIds.has(r.matchId)).forEach(r=>{const s=sums.get(r.playerId)||{points:0,matches:0}; s.points+=r.points;s.matches++;sums.set(r.playerId,s);});
    const rows=data.players.filter(p=>sums.has(p.id)).map(p=>({...p,...sums.get(p.id)})).sort((a,b)=>b.points-a.points||a.displayName.localeCompare(b.displayName));
    return rows.map((p,i)=>({...p,rank:i&&p.points===rows[i-1].points?rows.slice(0,i).findIndex(r=>r.points===p.points)+1:i+1}));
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
  window.ArenaData={load,normalize,standings,currentSeason,safe,weekLabel,url};
})();
