const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const context={window:{},URL,Intl,Date,Set,Map,Number,Math};vm.createContext(context);vm.runInContext(fs.readFileSync('arena-data.js','utf8'),context);const api=context.window.ArenaData;
const fixture={datasetMode:'live',competition:{year:2027},seasons:[{id:'S01',quarter:1},{id:'S02',quarter:2}],players:[{id:'P1',displayName:'A',active:true,recordType:'official'},{id:'P2',displayName:'B',active:true,recordType:'official'},{id:'P3',displayName:'Sample',active:true,recordType:'sample'}],matches:[{id:'M1',seasonId:'S01',week:1,title:'Test',status:'published',recordType:'official',rules:'One|Two'},{id:'M2',seasonId:'S02',week:1,title:'Test 2',status:'published',recordType:'official'},{id:'M3',seasonId:'S01',week:2,title:'Draft',status:'draft',recordType:'official'}],results:[{matchId:'M1',playerId:'P1',placement:1,points:5,status:'published',recordType:'official'},{matchId:'M1',playerId:'P2',placement:2,points:5,status:'published',recordType:'official'},{matchId:'M2',playerId:'P2',placement:1,points:7,status:'published',recordType:'official'},{matchId:'M1',playerId:'P3',placement:3,points:99,status:'published',recordType:'official'},{matchId:'M3',playerId:'P1',placement:1,points:99,status:'published',recordType:'official'},{matchId:'M1',playerId:'P1',placement:1,points:99,status:'draft',recordType:'official'}],awards:[]};
const data=api.normalize(fixture);assert.equal(data.players.length,2);assert.equal(data.matches.length,2);assert.equal(data.results.length,3);assert.equal(data.matches[0].rules.length,2);assert.equal(api.standings(data,'S01')[1].rank,1);assert.equal(api.standings(data,'ANNUAL')[0].points,12);assert.equal(api.standings(data,'S02')[0].points,7);assert.equal(api.standings(api.normalize({...fixture,players:[],matches:[],results:[]}),'ANNUAL').length,0);assert.throws(()=>api.normalize({...fixture,datasetMode:'demo'}));assert.equal(api.url('javascript:alert(1)'),'');assert.equal(api.safe('<img>'),'&lt;img&gt;');console.log('PASS: live validation, draft/sample/orphan exclusion, ties, quarterly and annual standings, empty data, URL/text safety');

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

// All pages must start with their data-dependent links and header menu hidden.
for(const file of ['index.html','players.html','results.html','hall-of-fame.html','flappy-bird.html']){
  const html=fs.readFileSync(file,'utf8');
  for(const [href,key] of [['results.html','rankings'],['players.html','competitors'],['hall-of-fame.html','hallOfFame']]){
    const links=[...html.matchAll(new RegExp('<a\\b[^>]*href="'+href+'"[^>]*>','g'))].map(m=>m[0]);
    assert.ok(links.length,file+' missing '+href);
    for(const link of links){assert.ok(link.includes('data-requires-page="'+key+'"'),file+' missing condition');assert.match(link,/\bhidden\b/);}
  }
  assert.match(html,/<nav hidden id="main-nav"/);
  assert.match(html,/<button hidden class="menu-toggle"/);
}
assert.match(fs.readFileSync('index.html','utf8'),/id="leaderboard" data-home-rankings hidden/);
console.log('PASS: automatic visibility for zero scores, draft/sample data, and initially hidden navigation');


// Exercise the shared UI logic with a minimal DOM, including mobile menu and direct links.
const visibilityLinks=['rankings','competitors','hallOfFame','rankings'].map(key=>({dataset:{requiresPage:key},hidden:true,addEventListener(){}}));
const nav={hidden:true,querySelectorAll:()=>visibilityLinks.slice(0,3),querySelector:()=>visibilityLinks.slice(0,3).find(link=>!link.hidden),classList:{remove(){}}};
const toggle={hidden:true,addEventListener(){},setAttribute(name,value){this[name]=value;}};
const body={dataset:{}};const redirects=[];
const uiContext={ArenaData:{pageAvailability:api.pageAvailability,load:()=>new Promise(()=>{})},window:{location:{replace:path=>redirects.push(path)}},document:{body,querySelector:selector=>selector==='.menu-toggle'?toggle:selector==='#main-nav'?nav:null,querySelectorAll:selector=>selector==='[data-requires-page]'?visibilityLinks:[]}};
vm.createContext(uiContext);vm.runInContext(fs.readFileSync('app.js','utf8'),uiContext);
const update=uiContext.updatePageVisibility;
assert.equal(update(api.normalize({...fixture,players:[],results:[]})),true);
assert.equal(nav.hidden,true);assert.equal(toggle.hidden,true);assert.ok(visibilityLinks.every(link=>link.hidden));
assert.equal(update(api.normalize({...fixture,results:[]})),true);
assert.equal(nav.hidden,false);assert.equal(toggle.hidden,false);
assert.deepEqual(visibilityLinks.map(link=>link.hidden),[true,false,true,true]);
assert.equal(update(data),true);assert.ok(visibilityLinks.every(link=>!link.hidden));
body.dataset.arenaPage='hallOfFame';
assert.equal(update(api.normalize({...fixture,results:[]})),false);assert.deepEqual(redirects,['index.html']);
assert.equal(update(data),true);assert.deepEqual(redirects,['index.html']);
console.log('PASS: shared UI logic, mobile menu visibility, cross-page links, and confirmed-empty redirect');
