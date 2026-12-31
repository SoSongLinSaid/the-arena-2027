(async()=>{
  const state=document.querySelector('#hall-status');
  const timeline=document.querySelector('#hall-timeline');
  const {safe,weekLabel:pad}=ArenaData;
  const empty=(heading,message,link=false)=>{
    state.innerHTML='<h2>'+safe(heading)+'</h2><p>'+safe(message)+'</p>'+(link?'<a class="button button-primary" href="flappy-bird.html">VIEW OPENING CHALLENGE →</a>':'');
  };
  try{
    const data=await ArenaData.load();
    const archive=ArenaData.hallOfFame(data);
    if(!archive.length){
      empty('HISTORY STARTS HERE.','The first top-five record will appear after the organiser verifies and publishes official results.',true);
      return;
    }
    const scoreMarkup=r=>{
      const rounds=[r.round1,r.round2,r.round3];
      return (r.gameScore!==null?'<span class="hall-game-score">'+r.gameScore+' GAME SCORE</span>':'')+(rounds.every(v=>v!==null)?'<span class="hall-rounds">R1 '+rounds[0]+' · R2 '+rounds[1]+' · R3 '+rounds[2]+'</span>':'');
    };
    timeline.innerHTML=archive.map(({match,top,quarter})=>{
      const date=ArenaData.matchDate(match.scheduledAt);
      const opening=ArenaData.isOpening(match);
      return '<li class="hall-entry"><div class="hall-entry-marker" aria-hidden="true"></div><div class="hall-event-header '+(opening?'hall-opening':'')+'"><div><p class="eyebrow">SEASON '+pad(quarter)+' · WEEK '+pad(match.week)+'</p><h2>'+safe(match.title)+'</h2><p class="hall-event-date">'+safe(date==='TO BE ANNOUNCED'?'Date not published':date)+'</p></div>'+(opening?'<a class="text-link" href="flappy-bird.html">MATCH DETAILS →</a>':'')+'</div><ol class="hall-places" aria-label="Top finishers">'+top.map(r=>'<li class="hall-place '+(r.placement===1?'hall-champion':'')+'"><span class="hall-rank" aria-label="Rank '+r.placement+'">'+pad(r.placement)+'</span><div class="hall-person">'+(r.player.avatarUrl?'<img src="'+safe(r.player.avatarUrl)+'" alt="" loading="lazy">':'')+'<div><strong>'+safe(r.player.displayName)+'</strong><span>'+safe(r.player.department)+'</span></div></div><div class="hall-score">'+scoreMarkup(r)+'<strong>'+r.points+' <small>PTS</small></strong></div></li>').join('')+'</ol></li>';
    }).join('');
    state.hidden=true;timeline.hidden=false;
  }catch{
    empty('RECORDS UNAVAILABLE.','Official results could not be loaded. Refresh this page to try again.');
  }
})();
