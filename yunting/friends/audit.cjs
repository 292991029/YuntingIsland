/* 只用离线周表。覆盖多座岛、换年、回请因果、道路与情节的几何连续性。 */
'use strict';
const {A,F,Y,T,S}=require('./trial.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {root}=require('../build.cjs');
const report={worlds:0,days:0,episodes:0,routes:0,kept:0,nights:0,points:0,onWater:0,illegal:0,missed:0,cross:0,misses:[],overlap:0,locked:0,dt:0,positions:0,byPlan:{},types:{},cases:[],bad:[],jumps:[],hard:[]};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function check(w,steps=50){
 const z=T.activate(w),s=w.social;
 report.worlds++;
 for(const q of s.appointments){
  const job=Y.jobAt(w,q.slot);
  assert.ok(q.who.every(i=>!Y.restAt(i,q.slot/20)&&job.a!==i&&job.b!==i));
  const lot=F.routes(z,q);report.routes++;
  if(!lot){report.missed++;report.misses.push([w.seed,w.day,q.slot,q.who]);continue}
  if(q.kind==='visit'&&lot.venue!==q.who[0])report.misses.push(['home',w.seed,w.day,q.slot,q.who]);
  const frames=Array.from({length:steps+1},(_,j)=>j/steps);
  const last=new Map(),bad=new Set();let same=false;
  for(const p of frames){
   const update=lot.path?F.roaming:F.sitting;
   const cast=[],pets=[];
   for(const m of lot.members){
    const a=update(lot,m,p);if(a.appear<.06)continue;
    const id=m.who;
    const list=[[id,a]];
    if(a.partner?.mix>.5){list.push([13+id,a.partner]);pets.push(a.partner)}
    for(const [k,v] of list){
     report.points++;assert.ok(Number.isFinite(v.x)&&Number.isFinite(v.y));
     const prev=last.get(k);
     if(prev&&distance(prev,v)>76&&report.jumps.length<9)report.jumps.push([w.seed,w.day,q.slot,k,p,Math.round(distance(prev,v))]);
     last.set(k,v);
     if(!z.on(v.x,v.y)||z.wet(v.x,v.y)){
      if(k<13||v.mix>=1){report.onWater++;if(report.bad.length<10)report.bad.push([w.seed,w.day,q.slot,k,p,v.x,v.y])}
     }
    }
    for(const b of cast)if(distance(b,a)<12){
     report.overlap++;if(p>=.4&&p<=.6){report.locked++;same=true}
    }
    cast.push(a)
   }
   if(cast.length===q.who.length&&cast.length>1){
    report.dt++;if(p>=.4&&p<=.6)report.positions++;
   }
   if(p===.5){
    const f=Y.journey(w,(q.slot+p)*Y.period,5,{});Y.porch.stage(w,f,{});Y.outing.stage(w,f,{});F.stage(w,f,{friends:3});
    if(!f.social)report.illegal++;
    assert.equal(f.hosts?.length,new Set(f.hosts?.map(h=>h.i)).size);
    assert.ok(f.guests.every(g=>Y.gateOf[g.actor]===g.homeGate&&g.homeGate>=13));
    assert.ok(!f.homes.some(a=>a.abroad&&a.porch));
    assert.ok(!f.hosts?.some(a=>a.role==='friend'&&a.i>12));
    assert.ok(q.who.every(i=>f.hosts?.find(h=>h.i===i)));
    const b=Y.journey(w,(q.slot+p)*Y.period,5,{});
    F.stage(w,b,{friends:0});assert.ok(!b.social)
   }
  }
  if(same&&report.hard.length<12)report.hard.push([w.seed,w.day,q.slot,q.kind,q.who])
 }
}
function long(id,seed,days,probe){
 const plan=A.preset(id).plan,w=Y.create(seed,plan[0].profile),prev=new Map(),dates=[1,6,14,21,57,113,169,230,365,730,1095];
 const types={},count={};
 while(w.day<days){
  A.change(w,plan);
  const s=w.social;
  report.days++;
  assert.ok(F.valid(s,w.day));
  assert.ok(s.album.length<=28&&s.promises.length<=9&&Object.keys(s.edges).length<=78);
  prev.set(w.day,s.appointments);prev.delete(w.day-39);
  for(const q of s.appointments){
   report.episodes++;types[q.kind]=(types[q.kind]||0)+1;
   report.types[q.kind]=(report.types[q.kind]||0)+1;
   if(q.slot<6*20||q.slot>=22*20)report.nights++;
   assert.ok(q.who.every(i=>i>=0&&i<13));
   q.who.forEach(i=>count[i]=(count[i]||0)+1);
   if(q.promise){
    const a=q.promise,old=prev.get(a.day)?.find(o=>o.slot===a.slot);
    assert.ok(old&&old.special&&!old.promise&&old.token===q.token,'回请来源缺失 '+w.day);
    assert.deepEqual(old.who,[q.who[1],q.who[0]]);
    assert.ok(a.due<=w.day&&a.day+2<=w.day);report.kept++
   }
  }
  if(probe&&dates.includes(w.day))check(w,probe);
 }
 const loyalty=Object.values(w.social.edges).reduce((v,e)=>{v[F.rank(e)]++;return v},[0,0,0,0,0]);
 assert.equal(Object.keys(count).length,13);
 if(days>=365)assert.ok(loyalty[4]<50&&loyalty.filter(Boolean).length>=3);
 report.byPlan[id+'-'+seed]={days,types,loyalty,min:Math.min(...Object.values(count)),max:Math.max(...Object.values(count)),bytes:Buffer.byteLength(JSON.stringify(w.social))};
 if(days>=365){
  const repeat=A.cultivate(plan,seed,days);
  assert.deepEqual(repeat.social,w.social)
 }
}
const full=process.argv.includes('full');
long(0,217,full?1095:365,100);
if(full){
 for(const id of [7,12,13,14,15,16,17,18])long(id,217,365,60);
 for(const seed of [4,23,564,9876])long(0,seed,365,50);
 for(const k of [0,1,2,3,4,5,6,7,8,9,10,11]){
  const w=Y.world({profile:k,seed:318+k,day:84});check(w,80)
 }
}
fs.mkdirSync(path.join(root,'checks'),{recursive:true});
fs.writeFileSync(path.join(root,'checks',full?'yt-friends-audit.json':'yt-friends-fast.json'),JSON.stringify(report,null,2));
console.log({...report,byPlan:report.byPlan['0-217'],misses:report.misses.slice(0,5)});
assert.deepEqual([report.illegal,report.onWater,report.missed,report.locked,report.misses.length],[0,0,0,0,0]);
