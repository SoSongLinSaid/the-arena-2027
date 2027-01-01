const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),test=require('node:test');
const ctx={window:{},URL,Intl,Date,Set,Map,Number,Math};vm.createContext(ctx);vm.runInContext(fs.readFileSync('arena-data.js','utf8'),ctx);const api=ctx.window.ArenaData;
const players=Array.from({length:12},(_,i)=>({id:'P'+(i+1),displayName:'Player '+(i+1),active:true,recordType:'official'}));
const matches=Array.from({length:6},(_,i)=>({id:'M'+(i+1),week:i+1,seasonId:'S01',title:'Game '+(i+1),status:'published',recordType:'official'}));
const row=(i,j,placement,overrides={})=>({matchId:'M'+i,playerId:'P'+j,placement,points:1,attemptCount:3,status:'published',recordType:'official',...overrides});
const fixture=(results,ms=matches,overrides={})=>api.normalize({datasetMode:'live',competition:{year:2027},seasons:[{id:'S01',quarter:1,status:'completed'}],players,matches:ms,results,awards:[],...overrides});
const plain=x=>JSON.parse(JSON.stringify(x));
test('RM500 balance, best 4 of 5 + double final and completion points, missing final, 620 cap',()=>{
 const rows=[];
 for(let i=1;i<=6;i++)rows.push(row(i,1,1),row(i,2,i===3?10:2));
 for(let i=1;i<=5;i++)rows.push(row(i,3,3));
 const data=fixture(rows),s=api.standings(data,'S01');
 assert.equal(s[0].points,620);
 assert.equal(s[1].points,560); // 4×90 + 180 + 20
 assert.equal(s[2].points,320);
 assert.equal(api.seasonSummary(data,'S01').state,'champion');
 assert.equal(api.prizePolicy.champion+api.prizePolicy.runnerUp+api.prizePolicy.third,500);
 assert.equal(api.seasonSummary(fixture(rows.filter(r=>r.matchId!=='M6')),'S01').state,'pending');
});
test('placement ties average occupied points; lower ranks and final multiplier',()=>{
 const d=fixture([row(1,1,1),row(1,2,1),row(1,3,3),row(1,4,11),row(6,1,9),row(6,2,9),row(6,3,11)]);
 assert.deepEqual(plain(api.roundResults(d,'M1').map(r=>r.points)),[95,95,80,5]);
 assert.deepEqual(plain(api.roundResults(d,'M6').map(r=>r.points)),[30,30,10]);
 assert.equal(api.standings(d,'S01')[0].rank,1);
 assert.equal(api.standings(d,'S01')[1].rank,1);
});
test('selector: require valid attempts, exclude marked ineligible, skip prior recipients, no Round 5 or final selector',()=>{
 const selection={selectionOptions:'New A|New B|New C',selectionDeadline:'2027-01-15T12:00:00+08:00',selectionStatus:'selected',selectedGame:'New A'};
 const ms=matches.map((m,i)=>i===0?{...m,...selection,selectorPlayerId:'P2'}:i===1?{...m,...selection,selectorPlayerId:'P1'}:i>=4?{...m,...selection,selectorPlayerId:'P3'}:m);
 const results=[row(1,1,1),row(1,2,2),row(1,3,3,{attemptCount:2}),row(1,4,4,{selectorEligible:false}),row(2,2,3),row(2,1,2),row(2,3,1),row(5,3,3),row(6,3,3)];
 const d=fixture(results,ms);
 assert.deepEqual(plain(api.selectorCandidates(d,d.matches[0]).map(r=>r.playerId)),['P2']);
 assert.deepEqual(plain(api.battlefieldSelections(d).map(s=>s.playerId)),['P2','P1']);
 assert.equal(api.battlefieldSelections(d).some(s=>s.round>=5||s.nextRound===6),false);
 assert.equal(api.selectorCandidates(d,d.matches[4]).length,0);
 assert.equal(api.selectorCandidates(d,d.matches[5]).length,0);
 const invalid=fixture(results,ms.map((m,i)=>i===0?{...m,selectorPlayerId:'P3'}:m));
 assert.equal(api.battlefieldSelections(invalid).some(s=>s.round===1),false);
 const bad=fixture(results,ms.map((m,i)=>i===0?{...m,selectionOptions:'Game 1|New B|New C'}:m));
 assert.equal(api.battlefieldSelections(bad).some(s=>s.round===1),false);
});
test('no public awards for removed round, attendance, improvement awards; nonparticipant absent',()=>{
 const d=fixture([row(1,1,1)],matches,{awards:[
  {id:'a',seasonId:'S01',playerId:'P1',title:'Best Improvement',status:'published'},
  {id:'b',seasonId:'S01',playerId:'P1',title:'Attendance Bonus',status:'published'},
  {id:'c',seasonId:'S01',playerId:'P1',title:'Round Winner',status:'published'},
  {id:'d',seasonId:'S01',playerId:'P1',title:'Season Champion',status:'published'},
  {id:'e',seasonId:'S01',playerId:'P1',title:'Award',awardType:'round_prize',status:'published'}]});
 assert.deepEqual(plain(api.publicView(d).awards.map(a=>a.id)),['d']);
 assert.equal(api.standings(d,'S01').length,1);
});

test('public copy and invitation present prize conditions, independent organiser and final decision',()=>{
 const home=fs.readFileSync('index.html','utf8'), invite=fs.readFileSync('invite/index.html','utf8'), results=fs.readFileSync('results.js','utf8'), template=JSON.parse(fs.readFileSync('data/competition.json','utf8'));
 assert.match(home,/organiser alone selects the Grand Final/i);
 assert.match(home,/not affiliated with, sponsored, endorsed, administered or funded by any company/i);
 assert.match(home,/not a salary, investment, deposit or unconditional guarantee/i);
 assert.match(home,/The organiser reserves the right to amend rules/i);
 assert.match(invite,/competition terms &amp; prize conditions/i);
 assert.doesNotMatch(home+invite+results,/RM20 ROUND PRIZE|RM20 × 5|ROUND &amp; SEASON PRIZES/);
 assert.equal(Object.hasOwn(api.prizePolicy,'roundWinner'),false);
 assert.equal(Object.hasOwn(template.scoring.seasonPrize,'regularRoundWinner'),false);
 assert.equal(template.scoring.selector.lastSourceRound,4);
 assert.equal(template.scoring.finalGameSelection,'organiser');
 assert.equal(template.scoring.seasonPrize.champion,api.prizePolicy.champion);
 assert.equal(template.scoring.seasonPrize.runnerUp,api.prizePolicy.runnerUp);
 assert.equal(template.scoring.seasonPrize.third,api.prizePolicy.third);
});

test('absences and explicit zero attempts receive no S01 result or completion credit; a verified zero score counts',()=>{
 const rows=[];
 for(let round=1;round<=6;round++)rows.push(row(round,1,1));
 rows[5]=row(6,1,1,{attendanceStatus:'absent',points:0});
 rows[4]=row(5,1,1,{attemptCount:0,points:0});
 rows.push(row(1,2,2,{gameScore:0,round1:0,round2:0,round3:0,attemptCount:3}));
 rows.push(row(1,3,3,{attendanceStatus:'absent',points:0}));
 const data=fixture(rows),rank=api.standings(data,'S01');
 assert.equal(rank.find(p=>p.id==='P1').points,400);
 assert.equal(rank.find(p=>p.id==='P1').matches,4);
 assert.equal(rank.find(p=>p.id==='P1').attendance,0);
 assert.equal(rank.find(p=>p.id==='P2').points,90);
 assert.equal(rank.some(p=>p.id==='P3'),false);
 assert.equal(api.roundResults(data,'M6').length,0);
 assert.equal(api.roundResults(data,'M5').length,0);
 assert.equal(api.selectorCandidates(data,data.matches[0]).some(p=>p.playerId==='P3'),false);
 assert.ok(api.openingMatch.rules.some(r=>/mobile phone only/i.test(r)));
 assert.ok(api.openingMatch.rules.some(r=>/zero Arena Points/i.test(r)));
});
