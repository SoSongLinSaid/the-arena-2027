const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const context={window:{},URL,Intl,Date,Set,Map,Number,Math};vm.createContext(context);vm.runInContext(fs.readFileSync('arena-data.js','utf8'),context);const api=context.window.ArenaData;
const fixture={datasetMode:'live',competition:{year:2027},seasons:[{id:'S01',quarter:1},{id:'S02',quarter:2}],players:[{id:'P1',displayName:'A',active:true,recordType:'official'},{id:'P2',displayName:'B',active:true,recordType:'official'},{id:'P3',displayName:'Sample',active:true,recordType:'sample'}],matches:[{id:'M1',seasonId:'S01',week:1,title:'Test',status:'published',recordType:'official',rules:'One|Two'},{id:'M2',seasonId:'S02',week:1,title:'Test 2',status:'published',recordType:'official'},{id:'M3',seasonId:'S01',week:2,title:'Draft',status:'draft',recordType:'official'}],results:[{matchId:'M1',playerId:'P1',placement:1,points:5,status:'published',recordType:'official'},{matchId:'M1',playerId:'P2',placement:2,points:5,status:'published',recordType:'official'},{matchId:'M2',playerId:'P2',placement:1,points:7,status:'published',recordType:'official'},{matchId:'M1',playerId:'P3',placement:3,points:99,status:'published',recordType:'official'},{matchId:'M3',playerId:'P1',placement:1,points:99,status:'published',recordType:'official'},{matchId:'M1',playerId:'P1',placement:1,points:99,status:'draft',recordType:'official'}],awards:[]};
const data=api.normalize(fixture);assert.equal(data.players.length,2);assert.equal(data.matches.length,2);assert.equal(data.results.length,3);assert.equal(data.matches[0].rules.length,2);assert.equal(api.standings(data,'S01')[1].rank,2);assert.equal(api.standings(data,'ANNUAL')[0].points,12);assert.equal(api.standings(data,'S02')[0].points,7);assert.equal(api.standings(api.normalize({...fixture,players:[],matches:[],results:[]}),'ANNUAL').length,0);assert.throws(()=>api.normalize({...fixture,datasetMode:'demo'}));assert.equal(api.url('javascript:alert(1)'),'');assert.equal(api.safe('<img>'),'&lt;img&gt;');console.log('PASS: live validation, draft/sample/orphan exclusion, ties, quarterly and annual standings, empty data, URL/text safety');

// The public opening announcement is not a substitute for published results.
const emptyData=api.normalize({...fixture,matches:[],results:[]});
assert.equal(api.announcedMatches(emptyData)[0].title,'Flappy Bird');
assert.equal(api.announcedMatches(emptyData)[0].practiceUrl,'https://flappybird.io/');
assert.equal(api.hallOfFame(emptyData).length,0);
const openingFixture={...fixture,players:Array.from({length:7},(_,i)=>({id:'P'+i,displayName:'Player '+i,active:true,recordType:'official'})),matches:[
  {id:'NEXT',seasonId:'S02',week:1,title:'Later',status:'published',recordType:'official'},
  {id:'S01-E01',seasonId:'S01',week:1,title:'Flappy Bird',status:'published',recordType:'official',scheduledAt:'2027-01-15'}
],results:[...Array.from({length:7},(_,i)=>({matchId:'S01-E01',playerId:'P'+i,placement:i+1,points:10-i,round1:0,round2:3,round3:5,gameScore:8,status:'published',recordType:'official'})),{matchId:'NEXT',playerId:'P1',placement:1,points:2,status:'published',recordType:'official'}]};
const openingData=api.normalize(openingFixture);
assert.equal(api.announcedMatches(openingData).length,2);
assert.equal(api.announcedMatches(openingData).find(api.isOpening).scheduledAt,'2027-01-15');
assert.equal(api.hallOfFame(openingData)[0].match.title,'Flappy Bird');
assert.equal(api.hallOfFame(openingData)[0].top.length,5);
assert.equal(api.hallOfFame(openingData)[0].top[4].placement,5);
assert.equal(api.hallOfFame(openingData)[0].top[0].round1,0);
assert.equal(api.hallOfFame(openingData)[0].top[0].gameScore,8);
assert.equal(api.hallOfFame(openingData)[1].match.title,'Later');
assert.equal(api.hallOfFame(openingData)[1].top[0].gameScore,null);
assert.equal(api.standings(openingData,'ANNUAL').length,7);
assert.equal(api.matchDate('2027-01-15').includes('15'),true);
console.log('PASS: opening announcement, match date, optional round scores, chronological top-five archive, and full standings preserved');

 
// Data-driven public navigation: blank/unpublished/sample data never unlocks a page.
const visible=d=>JSON.parse(JSON.stringify(api.pageAvailability(d)));
const none={competitors:false,rankings:false,hallOfFame:false};
const rosterOnly={competitors:true,rankings:false,hallOfFame:false};
const allVisible={competitors:true,rankings:true,hallOfFame:true};
assert.deepEqual(visible(api.normalize({...fixture,players:[],matches:[],results:[]})),none);
assert.deepEqual(visible(api.normalize({...fixture,players:[fixture.players[2]],results:[]})),none);
assert.deepEqual(visible(api.normalize({...fixture,results:[]})),rosterOnly);
assert.deepEqual(visible(api.normalize({...fixture,results:fixture.results.map(r=>({...r,status:'draft'}))})),rosterOnly);
assert.deepEqual(visible(api.normalize({...fixture,results:[{...fixture.results[0],points:''},{...fixture.results[1],points:'   '}]})),rosterOnly);
assert.deepEqual(visible(api.normalize({...fixture,results:[{...fixture.results[0],placement:6,points:0}]})),{competitors:true,rankings:true,hallOfFame:false});
assert.deepEqual(visible(api.normalize({...fixture,results:[{...fixture.results[0],points:0}]})),allVisible);
assert.deepEqual(visible(data),allVisible);

// All public pages show Home immediately and reveal data-dependent links only from live S01 data.
for(const file of ['index.html','players.html','results.html','flappy-bird.html']){
  const html=fs.readFileSync(file,'utf8');
  assert.match(html,/href="index.html"[^>]*>HOME/);
  assert.match(html,/href="results.html" data-requires-page="rankings" hidden/);
  assert.match(html,/href="players.html" data-requires-page="competitors" hidden/);
  assert.doesNotMatch(html,/hall-of-fame\.html|HALL OF FAME|Q2 ·|Q3 ·|Q4 ·|RM1,000|FOUR SEASONS/i);
}
assert.equal(fs.existsSync('hall-of-fame.html'),false);
const visibilityLinks=['rankings','competitors'].map(key=>({dataset:{requiresPage:key},hidden:true}));
const body={dataset:{}};const redirects=[];
const uiContext={ArenaData:{...api,load:()=>new Promise(()=>{})},window:{location:{replace:path=>redirects.push(path)}},document:{body,querySelector:()=>null,querySelectorAll:()=>visibilityLinks}};
vm.createContext(uiContext);vm.runInContext(fs.readFileSync('app.js','utf8'),uiContext);
const update=uiContext.updatePageVisibility;
assert.equal(update(api.normalize({...fixture,players:[],results:[]})),true);
assert.ok(visibilityLinks.every(link=>link.hidden));
assert.equal(update(api.normalize({...fixture,results:[fixture.results[2]]})),true);
assert.deepEqual(visibilityLinks.map(link=>link.hidden),[true,false]);
assert.equal(update(data),true);assert.ok(visibilityLinks.every(link=>!link.hidden));
body.dataset.arenaPage='rankings';
assert.equal(update(api.normalize({...fixture,results:[fixture.results[2]]})),false);assert.deepEqual(redirects,['index.html']);
assert.equal(update(data),true);
console.log('PASS: S01 navigation and confirmed-empty redirect');
// Independent quarterly championship, flexible schedule and prize policy.
assert.equal(api.prizePolicy.quarterPrize,500);
assert.equal(api.prizePolicy.champion+api.prizePolicy.runnerUp+api.prizePolicy.third+api.prizePolicy.roundWinner*api.prizePolicy.regularRounds,500);
assert.equal(api.prizePolicy.maxPoints,620);
const template=JSON.parse(fs.readFileSync('data/competition.json','utf8'));
assert.equal(template.competition.prizeAllocationStatus,'confirmed');
assert.equal(template.seasons[0].prizePool,api.prizePolicy.quarterPrize);
assert.equal(api.seasonSummary(data,'S01').leaders.length,1);
assert.equal(api.seasonSummary(data,'S01').state,'leader');
assert.equal(api.seasonSummary(data,'S02').leaders[0].points,7);
assert.equal(api.seasonSummary(data,'S01').scoredCount,1);
assert.equal(api.seasonSummary(data,'S02').scoredCount,1);
assert.equal(api.seasonSummary(api.normalize({...fixture,results:[]}),'S02').state,'empty');
const completed=api.normalize({...fixture,seasons:fixture.seasons.map(s=>({...s,status:'completed'}))});
assert.equal(api.seasonSummary(completed,'S01').state,'pending');
assert.equal(api.seasonSummary(completed,'S02').state,'champion');
assert.equal(api.defaultRankingSeason(data,'S01'),'S01');
assert.equal(api.defaultRankingSeason(data,'ANNUAL',new Date('2027-09-01T00:00:00Z')),'S01');
const flexible=api.normalize({...fixture,matches:[...fixture.matches,
 {id:'M4',seasonId:'S01',week:1,title:'Second game this slot',status:'published',recordType:'official'},
 {id:'M5',seasonId:'S01',week:8,title:'Later game',status:'published',recordType:'official'}
],seasons:fixture.seasons.map(s=>({...s,status:'completed'}))});
assert.equal(api.seasonMatches(flexible,'S01').length,3);
assert.equal(api.seasonMatches(flexible,'S01',true).length,4);
assert.equal(api.seasonSummary(flexible,'S01').state,'pending');
assert.equal(api.seasonMatches(flexible,'S02').length,1);
assert.equal(api.seasonMatches(flexible,'S03').length,0);
assert.equal(api.seasonMatches(api.normalize({...fixture,matches:[],results:[]}),'S01',true)[0].title,'Flappy Bird');
const html=fs.readFileSync('index.html','utf8');
const rankHtml=fs.readFileSync('results.html','utf8');
const rankJs=fs.readFileSync('results.js','utf8');
assert.match(html,/SEASON 01/);
assert.match(html,/<small>RM<\/small>500/);
assert.doesNotMatch(html+rankHtml,/RM1,000|Q2|Q3|Q4|FOUR SEASONS|season-filter/i);
assert.match(rankHtml,/id="season-prize">RM500/);
console.log('PASS: confirmed quarterly prize, independent season totals, tie/completion rules and flexible actual challenge lists');

