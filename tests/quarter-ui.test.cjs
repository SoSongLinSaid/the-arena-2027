const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const core={window:{},URL,Intl,Date,Set,Map,Number,Math};vm.createContext(core);vm.runInContext(fs.readFileSync('arena-data.js','utf8'),core);const api=core.window.ArenaData;
const fixtures={datasetMode:'live',competition:{year:2027,annualPrizePool:1000,prizeAllocationStatus:'pending'},seasons:[1,2,3,4].map(n=>({id:'S0'+n,quarter:n,label:'Season 0'+n,status:n===1?'active':'planned'})),players:[{id:'P1',displayName:'Player A',department:'Dept',active:true,recordType:'official'}],matches:[{id:'S01-E01',seasonId:'S01',week:1,title:'Flappy Bird',status:'published',recordType:'official'},{id:'Q1-LATER',seasonId:'S01',week:6,title:'Later challenge',status:'published',recordType:'official'},{id:'Q2-GAME',seasonId:'S02',week:3,title:'Quarter two challenge',status:'published',recordType:'official'}],results:[{matchId:'S01-E01',playerId:'P1',placement:1,points:12,status:'published',recordType:'official'},{matchId:'Q2-GAME',playerId:'P1',placement:1,points:3,status:'published',recordType:'official'}],awards:[]};
const data=api.normalize(fixtures);
function node(){return {hidden:false,textContent:'',innerHTML:'',value:'',dataset:{},listeners:{},classList:{toggle(){},remove(){}},querySelectorAll(){return[];},querySelector(){return null;},addEventListener(e,cb){this.listeners[e]=cb;},setAttribute(){},removeAttribute(){},focus(){}};}
const wait=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 const nodes=new Map(),get=k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k);};
 const tabs=[1,2,3,4].map(i=>Object.assign(node(),{dataset:{season:String(i)}}));
 const rankingPreview=[node(),node()];
 const document={body:{dataset:{}},documentElement:{dataset:{}},querySelector:get,querySelectorAll:k=>k==='.season-tab'?tabs:k==='[data-home-rankings]'?rankingPreview:[],getElementById:get};
 const context={document,ArenaData:{...api,load:async()=>data},window:{location:{replace(){throw Error('Unexpected redirect');}}},URL,Intl,Date,Set,Map,Number,Math,encodeURIComponent};
 vm.createContext(context);vm.runInContext(fs.readFileSync('app.js','utf8'),context);await wait();
 assert.equal(document.documentElement.dataset.dataStatus,'loaded');
 assert.equal(get('#timeline-count').textContent,'2 ANNOUNCED CHALLENGES');
 assert.match(get('.week-list').innerHTML,/Flappy Bird/);
 assert.match(get('.week-list').innerHTML,/Later challenge/);
 // Default focus is the next unscored challenge.
 assert.equal(get('.match-info h3').textContent,'Later challenge');
 assert.match(get('#home-rankings-live').innerHTML,/12 PTS/);
 tabs[1].listeners.click();assert.equal(get('#timeline-count').textContent,'1 ANNOUNCED CHALLENGE');
 assert.equal(get('.match-info h3').textContent,'Quarter two challenge');
 assert.match(get('#home-rankings-live').innerHTML,/3 PTS/);
 assert.doesNotMatch(get('#home-rankings-live').innerHTML,/12 PTS/);
 tabs[2].listeners.click();assert.equal(get('#match-feature').hidden,true);assert.equal(get('#season-no-matches').hidden,false);
 assert.ok(rankingPreview.every(el=>el.hidden));
 // Separate ranking page with a real query for Q2.
 const rankingNodes=new Map(),rank=k=>{if(!rankingNodes.has(k))rankingNodes.set(k,node());return rankingNodes.get(k);};
 const rankingContext={document:{getElementById:rank},ArenaData:{...api,load:async()=>data},window:{location:{href:'https://example.test/results.html?season=S02',search:'?season=S02'},history:{replaceState(){}}},URL,URLSearchParams};
 vm.createContext(rankingContext);vm.runInContext(fs.readFileSync('results.js','utf8'),rankingContext);await wait();
 assert.equal(rank('season-filter').value,'S02');
 assert.equal(rank('leader-points').textContent,'3');
 assert.equal(rank('season-prize').textContent,'RM250');
 assert.equal(rank('leader-status').textContent,'CURRENT LEADER');
 assert.match(rank('match-results-list').innerHTML,/Quarter two challenge/);
 assert.doesNotMatch(rank('match-results-list').innerHTML,/Flappy Bird/);
 rank('season-filter').value='S01';rank('season-filter').listeners.change();
 assert.equal(rank('leader-points').textContent,'12');
 assert.match(rank('match-results-list').innerHTML,/Flappy Bird/);
 rank('season-filter').value='S04';rank('season-filter').listeners.change();
 assert.equal(rank('season-leader').hidden,true);
 assert.match(rank('match-results-list').innerHTML,/NO CHALLENGES/);
 console.log('PASS: homepage selection, real challenge list, quarter-only ranking, leaderboard reset, RM250 and unannounced seasons');
})().catch(e=>{console.error(e);process.exit(1);});
