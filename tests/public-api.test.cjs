const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path');
const gs=fs.readFileSync(path.join(__dirname,'../apps-script/Code.gs'),'utf8'), client=fs.readFileSync(path.join(__dirname,'../arena-data.js'),'utf8');
const row=(objects)=>{const keys=[...new Set(objects.flatMap(Object.keys))];return [keys,...objects.map(o=>keys.map(k=>o[k]??''))]};
const reg='https://docs.google.com/forms/d/e/test/viewform';
const tables={
competition:[{name:'THE ARENA',year:2027,tagline:'NO MERCY. ONLY RANK.',currency:'MYR',annualPrizePool:1000,prizeAllocationStatus:'old',registrationUrl:reg,privateNote:'SECRET'}],
seasons:[{id:'S01',quarter:1,label:'Season 01',startMonth:1,endMonth:3,status:'planned',prizePool:250,privateNote:'SECRET'},{id:'S02',quarter:2,label:'Season 02',status:'planned'},{id:'S03',quarter:3,label:'Season 03'},{id:'S04',quarter:4,label:'Season 04'}],
players:[{id:'P1',displayName:'Official player',active:true,recordType:'official',avatarUrl:'',department:'DTO',privateEmail:'SECRET'},{id:'P2',displayName:'Inactive',active:false,recordType:'official'},{id:'P3',displayName:'Sample',active:true,recordType:'sample'},{id:'P4',displayName:'Later-season player',active:true,recordType:'official',seasonId:'S02'},{id:'P5',displayName:'Other official player',active:true,recordType:'official'}],
matches:[{id:'M1',seasonId:'S01',week:1,title:'Flappy Bird',description:'first',rules:'one | two',status:'published',recordType:'official',selectorPlayerId:'P1',selectionOptions:'A|B|C',selectionStatus:'open',privateNote:'SECRET'},{id:'M2',seasonId:'S02',week:1,title:'Future game',status:'published',recordType:'official'},{id:'M3',seasonId:'S01',week:2,title:'Draft',status:'draft',recordType:'official'},{id:'M4',seasonId:'S01',week:3,title:'Sample',status:'published',recordType:'sample'}],
results:[{matchId:'M1',playerId:'P1',placement:1,points:100,status:'published',recordType:'official',attemptCount:3,round1:0,round2:2,round3:3,gameScore:5,selectorEligible:true,privateNote:'SECRET'},{matchId:'M2',playerId:'P1',placement:1,points:100,status:'published',recordType:'official'},{matchId:'M3',playerId:'P1',placement:1,points:100,status:'published',recordType:'official'},{matchId:'M1',playerId:'P2',placement:2,points:90,status:'published',recordType:'official'},{matchId:'M1',playerId:'P5',placement:2,points:90,status:'draft',recordType:'official'}],
awards:[{id:'A1',seasonId:'S01',playerId:'P1',title:'Champion',status:'published',awardType:'season',privateNote:'SECRET'},{id:'A2',seasonId:'ANNUAL',playerId:'P1',title:'Annual',status:'published'},{id:'A3',seasonId:'S02',playerId:'P1',title:'Later',status:'published'},{id:'A4',seasonId:'S01',playerId:'P2',title:'Inactive award',status:'published'},{id:'A5',seasonId:'S01',playerId:'P1',title:'Draft',status:'draft'}],
scoring:[{status:'pending',privateNote:'SECRET',annualPrizePool:1000}],_registration_queue:[{privatePhoto:'SECRET'}]
};
const spreadsheet={getSheetByName:(name)=>tables[name]?{getDataRange:()=>({getValues:()=>row(tables[name])})}:null};
const context=vm.createContext({SpreadsheetApp:{getActiveSpreadsheet:()=>spreadsheet},ContentService:{MimeType:{JSON:'json',JAVASCRIPT:'js'},createTextOutput:s=>({body:s,setMimeType(type){this.type=type;return this}})}});
vm.runInContext(gs,context);
const output=context.doGet({parameter:{}}),data=JSON.parse(output.body);
assert.equal(output.type,'json');assert.equal(data.competition.registrationUrl,reg);assert.equal(data.competition.quarterPrizePool,500);
assert.equal(data.competition.annualPrizePool,undefined);assert.deepEqual(data.seasons.map(x=>x.id),['S01']);assert.equal(data.seasons[0].prizePool,500);
assert.deepEqual(data.players.map(x=>x.id),['P1','P5']);assert.deepEqual(data.matches.map(x=>x.id),['M1']);assert.deepEqual(data.results.map(x=>x.matchId),['M1']);
assert.deepEqual(data.awards.map(x=>x.id),['A1']);assert.equal(data.results[0].round1,0);assert.equal(data.results[0].attemptCount,3);
assert.equal(data.matches[0].selectionOptions,'A|B|C');assert.deepEqual(data.matches[0].rules,['one','two']);
assert.equal(data.scoring.seasonId,'S01');assert.equal(data.scoring.seasonPrize.champion,300);assert(!output.body.includes('SECRET'));assert(!output.body.includes('S02'));assert(!output.body.includes('ANNUAL'));
let jsonp=context.doGet({parameter:{prefix:'arenaCallback'}});assert.equal(jsonp.type,'js');assert(jsonp.body.startsWith('arenaCallback('));assert.deepEqual(JSON.parse(jsonp.body.slice(14,-2)).seasons,data.seasons);
assert.equal(JSON.parse(context.doGet({parameter:{prefix:'alert(1)'}}).body).error,'INVALID_CALLBACK');
const browser=vm.createContext({window:{},URL,Intl,Date,Set,Map,Array,Object,Number,String,JSON,Math});vm.runInContext(client,browser);const normal=browser.window.ArenaData.normalize(data);assert.equal(normal.players.length,2);assert.equal(normal.matches.length,1);assert.equal(normal.results.length,1);assert.equal(normal.competition.registrationUrl,reg);
tables.players=[];tables.matches=[];tables.results=[];tables.awards=[];const empty=JSON.parse(context.doGet({}).body);const ne=browser.window.ArenaData.normalize(empty);assert.equal(ne.players.length,0);assert.equal(ne.matches.length,0);assert.equal(browser.window.ArenaData.announcedMatches(ne)[0].title,'Flappy Bird');assert.equal(ne.competition.registrationUrl,reg);
console.log('PASS: season filters, field allowlists, public policy, registration URL, JSON/JSONP, active roster, drafts/orphans, frontend normalization, empty-state opening match.');
