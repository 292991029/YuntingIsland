'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const testingDots=process.argv.includes('dots');
const {test,out}=require('../../test/browser.cjs'),{we}=require(testingDots?'../dots/build.cjs':'./build.cjs');
test(async p=>{
 p.setDefaultTimeout(30000);await p.goto(pathToFileURL(path.join(we,'index.html')).href);
 await p.waitForFunction(()=>globalThis.ready);
 const stats=await p.evaluate(()=>{
  const Y=Yunting,F=Y.friends,api=CloudIsle,h=wallpaperPropertyListener;
  h.applyUserProperties({pace:{value:'5'},friends:{value:'3'},touch:{value:'2'},speech:{value:'1'}});
  const w=api.sim.w;
  const results={},hidden=[],bad=[],labels=new Set(),saved=JSON.stringify(w.social);
  let meets=0,hits=0,available=0,transparent=0,house=0,sleep=0,sig=0;
  function local(q,x,y){
   const r=document.getElementById('island').getBoundingClientRect();
   const u=Math.round(r.left+x*r.width/640),v=Math.round(r.top+y*r.height/480);
   if(F.pick(api.scene.f,(u-r.left)*640/r.width,(v-r.top)*480/r.height)?.key===q.key)return [u,v]
  }
  function tap(pt){
   for(const name of ['mousedown','mouseup','click'])document.body.dispatchEvent(new MouseEvent(name,{bubbles:true,button:0,clientX:pt[0],clientY:pt[1]}))
  }
  const point=q=>{
   const x=q.x+q.w/2,y=q.y+q.h/2;
   for(const u of [0,4,-4,8,-8,11,-11,14,-14])for(const v of [0,-3,3,-6,6,-9,9,12,-12]){
    const pt=local(q,x+u,y+v);if(pt)return pt
   }
  };
  for(const a of w.social.appointments){
   F.clear();api.sim.change((a.slot+.486)/20);api.refresh();const f=api.scene.f;
   if(!f.social)throw Error(a.slot+' 缺席');meets++;
   const e=Y.jobAt(w,a.slot);
   for(const q of f.targets){
    if(q.type==='house'){house++;continue}
    const attending=q.type==='owner'&&q.a.role==='friend';
    if(!attending&&results[q.key]&&(!q.a.nap||sleep))continue;
    const pt=point(q);
    if(!pt){if(attending)hidden.push([a.slot,q.i]);continue}
    available++;if(attending)hits++;
    if(q.a.nap)sleep++;
    if(results[q.key]&&(!q.a.nap||sleep>1))continue;
    F.clear();
    if(local(q,q.x+.2,q.y+.2)===undefined)transparent++;
    tap(pt);
    const r=api.scene.f.responses.find(m=>!m.reply);
    if(r?.key!==q.key){bad.push(q.key);continue}
    results[q.key]={name:q.name,slot:a.slot,action:r.action};
    if(q.type==='owner'){labels.add(r.action);sig++}
    F.clear();api.refresh()
   }
  }
  const types=k=>Object.keys(results).filter(key=>key.startsWith(k+'-')).length;
  const stable=JSON.stringify(w.social)===saved;
  return {counts:['owner','pet','guest'].map(types),sig,voices:labels.size,available,hits,meets,hidden,transparent,house,stable,sleep,bad,results}
 });
 fs.writeFileSync(path.join(out,testingDots?'yt-dots-cast.json':'yt-friends-cast.json'),JSON.stringify(stats,null,2));console.log({...stats,results:undefined});
 assert.deepEqual(stats.counts,[13,13,7]);assert.equal(stats.voices,13);assert.equal(stats.bad.length,0);assert.ok(stats.stable);
 const diary=await p.evaluate(()=>{
  const Y=Yunting,S=Silicon,F=Y.friends,stamp=new Date(2026,1,1,8,4,0).getTime(),then=stamp+8*864e5;
  const disk=new Map(),storage={getItem:k=>disk.get(k),setItem:(k,s)=>disk.set(k,s)};
  const s=Y.calendar({wall:true,now:stamp,storage,scope:'virtual-clock',initial:firstIsland});
  s.apply({habit:{value:'7'},pace:{value:'0'}},stamp);
  const second=Y.calendar({wall:true,now:then,storage,scope:'virtual-clock',initial:firstIsland});
  const test=S.copy(firstIsland.w);Y.plan(test,7);Y.advance(test,8);
  const day=second.w.day,same=JSON.stringify(second.w.social)===JSON.stringify(test.social);
  const back=second.rewind(365);
  second.apply({offline:{value:false}},then);
  const third=Y.calendar({wall:true,now:then+2*864e5,storage,scope:'virtual-clock',initial:firstIsland});
  return {day,same,back:JSON.stringify(back.social)===JSON.stringify(firstIsland.w.social),disabled:third.w.day}
 });
 console.log(diary);assert.deepEqual(diary,{day:373,same:true,back:true,disabled:373})
}).catch(e=>{console.error(e);process.exitCode=1})
