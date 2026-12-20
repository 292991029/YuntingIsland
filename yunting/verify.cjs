/* 运行 node yunting/verify.cjs。只生成虚构一周，用离线像素图检查几何。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {catalog,root}=require('./build.cjs'),{trace}=require('./roads.cjs');
for(const f of ['biome','daylight','pixel','ideas'])require('../src/'+f);
for(const f of ['life','customs','bridgework','playdates','visits','keepsakes','calendar'])require('./'+f);
const Y=Yunting,S=Silicon;
const stats={};
function dates(){
 let val=null;
 const storage={setItem(k,v){val=v},getItem(){return val}};
 const start=new Date(2026,1,8,12,34,5).getTime(),week=7*864e5;
 const sameBrowser=new Map(),disk={setItem:(k,v)=>sameBrowser.set(k,v),getItem:k=>sameBrowser.get(k)??null};
 for(const wall of [true,false]){
  const copyAt=scope=>Y.calendar({wall,scope,storage:disk,now:start});
  let orig=copyAt('');orig.skip(7);orig.apply({caption:4},start);
  const a=copyAt('/projects/原目录/a.html'),b=copyAt('/projects/新目录/a.html');
  assert.equal(a.w.day,21);assert.equal(a.prefs.caption,4);assert.equal(b.w.day,14);
  b.skip(2);a.skip(3);
  assert.equal(copyAt('/projects/原目录/a.html').w.day,24);
  assert.equal(copyAt('/projects/新目录/a.html').w.day,16);assert.equal(copyAt('').w.day,21);
  assert.ok(!JSON.stringify([...sameBrowser]).includes('/projects/'))
 }
 let main=Y.calendar({now:start,wall:true,storage});assert.equal(main.w.day,14);
 main.apply({habit:3},start);
 main=Y.calendar({now:start+week,wall:true,storage});assert.equal(main.w.day,21);assert.equal(main.offlineNotice.count,7);
 let saved=Y.world({profile:0,seed:217});Y.plan(saved,3);Y.advance(saved,7);
 assert.deepEqual(main.w,saved);
 assert.equal(main.reply([]),false);assert.equal(main.reply([[1,2]]),false);
 assert.ok(main.reply([[.1,.2],[.5,.2],[.8,.74]]));assert.ok(!main.reply(5));
 main.skip(2);assert.equal(main.w.signal.rite,'三点航标');main.skip(12);assert.equal(main.w.signal.returns,1);
 assert.deepEqual(main.rewind(21).signal.dots,main.w.signal.dots);
 const prior=main.w.day;
 main.apply({offline:false},start+week);
 main=Y.calendar({wall:true,now:start+2*week,storage});assert.equal(main.w.day,prior);
 main.apply({offline:true},start+2*week);main.tick(1,start+2*week-864e5);main.tick(1,start+2*week);assert.equal(main.w.day,prior);
 main.apply({pace:4,length:12});main.tick(12);assert.equal(main.w.day,prior+1);
 main.apply({pace:3});const day0=main.w.day;for(let n=0;n<24;n++)main.tick(8);assert.equal(main.w.day,day0+1);
 let d=main.w.day;main.pause(true);main.tick(192);assert.equal(main.w.day,d);
 const recipe=main.serialize();main.save();const reload=Y.calendar({storage,now:start+3*week,wall:true});
 assert.deepEqual(reload.w,recipe.w);assert.equal(reload.sec,recipe.sec);
 const plan=Y.profileOf(3,1);assert.ok(!main.schedule(['bad']));assert.ok(main.schedule(plan));main.skip(2);
 assert.deepEqual(main.w.today,plan[S.turn(main.w.day)]);
 const bad=Y.calendar({wall:true,storage:{getItem:()=>'{bad',setItem(){throw Error()}}});assert.equal(bad.w.day,14);assert.equal(bad.save(),false);
 const valid=Y.validate({habit:{value:'6'},motion:{value:'-13'},rate:{value:2500},bad:{value:'ok'},work:{value:NaN}});
 assert.deepEqual(valid,{habit:6,motion:0,rate:30});
 stats.calendar={after7Dates:saved.day,rite:main.w.signal.rite,paused:'ok',customWeek:'ok',clockRollback:'ok',withoutStorage:'ok'};
}
function replay(){
 const a=Y.world(),r=a.events.find(x=>x.id==='R8');
 assert.ok(r&&r.a===0&&r.b===10&&r.courier===4&&r.source.prop==='sprout'&&r.prop==='post');
 const w=Y.world({seed:220,profile:7,day:52}),t=w.events[0];
 assert.equal(t.prop,'theatre');assert.equal(t.a,8);assert.equal(t.b,3);
 const samples=[];
 for(let d=52;d<=111;d++){
  if(d>52)Y.advance(w);
  if(d===56||d===62){
   const e=w.events.find(x=>x.b===3),f=Y.journey(w,180*(e.slot+.73));f.cards=Y.cardsAt(w,f);
   let card=Y.watering(w,f);assert.equal(card.day,52);assert.equal(card.stamps.length,d===56?1:2);
   samples.push({day:d,carrier:catalog.scene.dots[e.courier].name,entrance:Y.gateOf[e.courier]})
  }
 }
 const e=w.events.find(a=>a.id==='R52');assert.deepEqual([e.day,e.a,e.b,e.prop],[111,3,8,'sprout']);
 assert.deepEqual(e.source.stamps,[13,15]);
 for(const ev of [r,e]){
  const sim=ev===r?a:w;
  let z=(ev.slot+.675)*180,m=Y.eventsNow(sim,z-.001),n=Y.eventsNow(sim,z);
  assert.equal(n.returned,m.returned+1);assert.equal(n.archive[0].id,ev.id);
  assert.equal(n.yards[ev.b].id,ev.id);assert.equal(n.garden.at(-1).id,ev.id);
  assert.deepEqual(Y.eventsNow(sim,z),n);
  const at=u=>Y.visit(ev,u);
  assert.equal(at(0).homeGate,at(.999).homeGate);assert.equal(at(0).door,Y.gateOf[ev.courier]);assert.equal(at(.999).door,at(0).door);
  assert.equal(at(.261).x,Y.buildings[ev.a].porch[0]);assert.equal(at(.66).y,Y.buildings[ev.b].porch[1])
 }
 stats.tales={short:{seed:217,from:8,to:14},theatre:{seed:220,profile:7,from:t.day,to:e.day,samples}}
}
function roads(){
 let count=0,air=0,unique=new Set();
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
  const r=Y.route(i,j);assert.ok(Number.isFinite(r.length));count++;
  if(i===j)continue;
  for(let n=0;n<=Math.ceil(r.length);n++){
   const {x,y}=r.sample(n/Math.ceil(r.length)),[mid,wide]=Y.riverAt(y);
   if(Math.abs(x-mid)<=wide+1){
    const idx=Y.bridges.findIndex(([cx,cy])=>Math.abs(cy-y)<.001&&Math.abs(cx-x)<=28);
    assert.notEqual(idx,-1,'有一段路没有经过桥');unique.add(idx);air++
   }
  }
 }
 assert.equal(unique.size,3);
 stats.roads={routes:count,bridgeSamples:air,bridges:unique.size};
}
function traffic(){
 const w=Y.world(),gates=new Set(),combinations=new Set(),hours=new Set(),phases=new Set();
 const snapshot=JSON.stringify(w);
 let close=100,wet=0,inside=0,frames=0,badDoor=0,unique=true,missing=0;
 for(let d=0;d<7;d++){
  for(let s=0;s<480;s++)for(let t=.01;t<1;t+=1/32){
   const f=Y.journey(w,(s+t)*180);
   assert.equal(f.homes.length,13);frames++;
   if(!f.homes.some(a=>!a.rest&&!a.nap)&&!f.guests.length)missing++;
   if(f.e.personal){phases.add(f.phase);combinations.add(f.e.together);assert.equal(f.guests.length,0)}
   if(f.guests.length>1&&f.guests[0].actor===f.guests[1].actor)unique=false;
   for(let a of f.guests){
    if(a.homeGate<13||!catalog.scene.entrances[a.homeGate-13].dots.includes(catalog.scene.dots[a.actor].id))badDoor++;
    if(a.door!=null&&a.open<=.5&&a.fade>.3)badDoor++;
    gates.add(a.actor)
   }
   for(let a of f.homes){
    assert.ok(Number.isFinite(a.x+a.y));if(a.rest)continue;
    let [c,r]=Y.riverAt(a.y);
    if(Math.abs(c-a.x)<=r&&!Y.bridges.some(b=>Math.abs(b[1]-a.y)<.001))wet++;
    if(Y.buildings.some(b=>b.i!==a.i&&Math.abs(b.x-a.x)<b.w*.32&&a.y>=b.y-b.w*.35&&a.y<b.y))inside++;
    if(a.doing||a.abroad||a.join>.6)hours.add(Math.floor(f.hour));
   }
   for(const traveller of f.e.personal?[f.homes[f.e.a]]:f.guests){
    if(traveller.door!=null||traveller.fade<.5)continue;
    for(let b of f.homes)if(traveller!==b&&!b.rest)close=Math.min(close,Math.hypot(traveller.x-b.x,traveller.y-b.y))
   }
  }
  if(!d)assert.equal(snapshot,JSON.stringify(w));Y.advance(w)
 }
 assert.equal(missing,0);
 stats.traffic={days:7,frames,unique,misplaced:badDoor,public:gates.size,personalKinds:combinations.size,closest:Number(close.toFixed(3)),offBridge:wet,throughOtherHouse:inside,hours:hours.size,noOneAwake:missing};
 console.log(stats.traffic);
 assert.equal(gates.size,7);assert.ok(unique);assert.equal(hours.size,24);assert.equal(phases.size,4);assert.equal(inside+wet+badDoor,0);assert.ok(close>=15)
}

function breed(){
 const rows=[],durations=new Set(),allSkills=new Set(),shapes=new Set(),ideas=new Set();
 const seeds=32,span=56;
 for(let profile=0;profile<12;profile++){
  const spots=Array(7).fill(0);
  let fresh=0,same=0,returns=0,visits=0,projects=0,relations=0,age=0;
  const styles=new Set(),tools=new Set();
  for(let seed=217;seed<217+seeds;seed++){
   const w=Y.world({day:14,seed,profile}),first=new Set(),all=new Set(),people=new Set(),met=new Set(),q=new Set();
   let asked=false;
   for(let d=0;d<span;d++){
    if(d)Y.advance(w);
    if(!asked&&w.signal.stage===4){age+=w.day;asked=true}
    if(d===13){spots[w.style]++;shapes.add(w.style);styles.add(w.fusion.title)}
    for(const e of w.events){
     if(e.returning){
      assert.equal(e.source.a,e.b);assert.equal(e.source.b,e.a);assert.ok(e.day>e.source.day);
      if(e.source.prop==='theatre')durations.add(e.day-e.source.day);returns++
     }else people.add(e.a);
     met.add([e.a,e.b].sort((a,b)=>a-b).join('-'));
     const key=e.a+'>'+e.b+':'+e.prop;
     if(d<7)first.add(key);else if(d<14){if(first.has(key))same++;else fresh++}
    }
    q.add(w.quest.id);ideas.add(w.quest.id);
    for(let h of [7,10,13,16,19,22]){
     const evt=Y.jobAt(w,h*20+8);
     if(evt.personal)visits++;
     tools.add(evt.prop)
    }
    assert.ok(w.archive.length<=60&&w.garden.length<=18&&w.pending.length<=32);
    assert.equal(new Set(w.events.map(e=>e.slot)).size,w.events.length);
    assert.equal(w.stats.sent-w.stats.returned,w.pending.length+w.events.filter(e=>e.returning).length);
   }
   assert.ok(asked);assert.equal(people.size,13);
   projects+=q.size;relations+=met.size;
   if(seed===217){
    let s=Y.world({profile,day:365,seed});allSkills.add(s.style);
    assert.equal(s.archive.length,60);assert.equal(s.stats.sent,364);
    assert.ok(JSON.stringify(s).length<60000);
    for(let i=0;i<13;i++)for(let j=0;j<13;j++)assert.equal(s.friend[i][j],s.friend[j][i]);
    for(const ret of s.archive)if(ret.source?.prop==='theatre')durations.add(ret.day-ret.source.day)
   }
  }
  const avg=n=>Number((n/seeds).toFixed(2));
  rows.push({profile,name:S.profiles[profile].name,groundOn27:S.landscapes[S.best(spots)].name,counts:spots,
   newGiftFractionWeek2:Number((fresh/(fresh+same)).toFixed(3)),newCombinations:fresh,repeats:same,
   meanCompletedReplies:avg(returns),meanRelationships:avg(relations),meanInventions:avg(projects),meanGreetingDay:avg(age),observedProps:tools.size})
 }
 const a=Y.world({day:1,profile:2}),b=Y.world({day:1,profile:3}),c=Y.world({day:1,profile:Y.profileOf(2,1).map(r=>r.map(k=>k.replace('ide','webc')))});
 const compare=v=>[v.culture,v.habit,v.workType,v.fusion,v.terrainState,v.events,v.signal,v.quest,v.handwork];
 for(let d=1;d<=365;d++){
  assert.deepEqual(compare(a),compare(b));assert.deepEqual(compare(a),compare(c));
  if(d<365)for(const w of [a,b,c])Y.advance(w)
 }
 assert.equal(ideas.size,21);assert.equal(shapes.size,7);
 const transitions=[],switcher=Y.world({day:21,profile:1});Y.plan(switcher,3);
 for(let i=0;i<16;i++){
  const state=S.bio(switcher);
  transitions.push([switcher.day,state.air,state.ground,state.soil.filter(z=>z===1).length,switcher.handwork.filter(x=>x.art===1).length]);
  Y.advance(switcher)
 }
 assert.equal(transitions.at(-1)[2],1);
 stats.trials={seeds:'217…248',number:12*seeds,from:14,days:span,ideas:ideas.size,biomes:shapes.size,
  toolEquivalenceInDays:365,ticketDelayDays:[...durations].sort((a,b)=>a-b),rows,transitions};
 console.table(rows.map(({name,groundOn27,meanInventions,meanRelationships,newGiftFractionWeek2})=>({name,groundOn27,meanInventions,meanRelationships,newGiftFractionWeek2})));
 console.log(stats.trials.ticketDelayDays,transitions)
}
async function main(){
 fs.mkdirSync(path.join(root,'checks'),{recursive:true});
 dates();replay();roads();stats.roads.occlusionPercent=await trace();assert.ok(stats.roads.occlusionPercent<16);
 traffic();breed();
 fs.writeFileSync(path.join(root,'checks','yt-test.json'),JSON.stringify(stats,null,2));
 console.log('日历、长期试养、角色、交接、几何全部通过')
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
