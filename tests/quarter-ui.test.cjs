const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const core={window:{},URL,Intl,Date,Set,Map,Number,Math};vm.createContext(core);vm.runInContext(fs.readFileSync('arena-data.js','utf8'),core);const api=core.window.ArenaData;
const fixtures={datasetMode:'live',competition:{year:2027,annualPrizePool:1000,prizeAllocationStatus:'pending'},seasons:[1,2,3,4].map(n=>({id:'S0'+n,quarter:n,label:'Season 0'+n,status:n===1?'active':'planned'})),players:[{id:'P1',displayName:'Player A',department:'Dept',active:true,recordType:'official'}],matches:[{id:'S01-E01',seasonId:'S01',week:1,title:'Flappy Bird',status:'published',recordType:'official'},{id:'Q1-LATER',seasonId:'S01',week:6,title:'Later challenge',status:'published',recordType:'official'},{id:'Q2-GAME',seasonId:'S02',week:3,title:'Quarter two challenge',status:'published',recordType:'official'}],results:[{matchId:'S01-E01',playerId:'P1',placement:1,points:12,status:'published',recordType:'official'},{matchId:'Q2-GAME',playerId:'P1',placement:1,points:3,status:'published',recordType:'official'}],awards:[]};
const data=api.normalize(fixtures);
function node(){return {hidden:false,textContent:'',innerHTML:'',value:'',dataset:{},listeners:{},classList:{toggle(){},remove(){}},querySelectorAll(){return[];},querySelector(){return null;},addEventListener(e,cb){this.listeners[e]=cb;},setAttribute(){},removeAttribute(){},focus(){}};}
const wait=()=>new Promise(resolve=>setImmediate(resolve));
const nodes=new Map(),get=k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k);};
(async()=>{
 const document={body:{dataset:{}},documentElement:{dataset:{}},querySelector:get,querySelectorAll:()=>[],getElementById:get};
 const context={document,ArenaData:{...api,load:async()=>data},window:{location:{replace(){throw Error('Unexpected redirect');}}},URL,Intl,Date,Set,Map,Number,Math,encodeURIComponent};
 vm.createContext(context);vm.runInContext(fs.readFileSync('app.js','utf8'),context);await wait();
 assert.equal(document.documentElement.dataset.dataStatus,'loaded');
 assert.match(get('#timeline-track').innerHTML,/Flappy Bird/);
 assert.match(get('#timeline-track').innerHTML,/Later challenge/);
 assert.doesNotMatch(get('#timeline-track').innerHTML,/Quarter two challenge/);
 assert.equal(get('#match-title').textContent,'Later challenge');
 const rankingNodes=new Map(),rank=k=>{if(!rankingNodes.has(k))rankingNodes.set(k,node());return rankingNodes.get(k);};
 const rankingContext={document:{getElementById:rank},ArenaData:{...api,load:async()=>data},window:{location:{href:'https://example.test/results.html?season=S02',search:'?season=S02'}},URL,URLSearchParams};
 vm.createContext(rankingContext);vm.runInContext(fs.readFileSync('results.js','utf8'),rankingContext);await wait();
 assert.equal(rank('leader-points').textContent,'100');
 assert.equal(rank('season-prize').textContent,'RM500');
 assert.match(rank('match-results-list').innerHTML,/Flappy Bird/);
 assert.doesNotMatch(rank('match-results-list').innerHTML,/Quarter two challenge|Later challenge/);
 console.log('PASS: only Season 01 timeline and scored matches, ignores other season URL parameters');
})().catch(e=>{console.error(e);process.exit(1);});
