// The announcement works without the live API; the date and additional rules
// are enhanced only when the organiser publishes the matching Sheet row.
(async () => {
  try {
    const data=await ArenaData.load();
    const match=data.matches.find(ArenaData.isOpening);
    if(!match)return;
    if(match.scheduledAt){
      const formatted=ArenaData.matchDate(match.scheduledAt);
      if(formatted!=='TO BE ANNOUNCED'){
        document.querySelector('#event-date').textContent=formatted;
        document.querySelector('#event-date-note').textContent='Malaysia time';
      }
    }
    if(match.rules.length){
      const list=document.querySelector('#published-event-rules-list');
      for(const rule of match.rules){
        const li=document.createElement('li');
        li.textContent=rule;
        list.appendChild(li);
      }
      document.querySelector('#published-event-rules').hidden=false;
    }
  } catch {
    // Confirmed announcement remains usable without the API.
  }
})();
