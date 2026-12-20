'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {out,test,dep}=require('../../test/browser.cjs'),{preview,we}=require('./build.cjs');
const info={};
async function target(p,type,id,glass=false){
 const point=await p.evaluate(({type,id,glass})=>{
  const a=CloudIsle,Y=Yunting,F=Y.friends,f=a.scene.f,q=f.targets?.find(t=>t.type===type&&(id==null||t.i===id));
  if(!q)return;
  const el=document.getElementById(glass?'friendLens':'island'),r=el.getBoundingClientRect();
  const s=f.social,at=s?.at;
  const scale=glass?{w:el.width/2,h:el.height/2,x:Math.round(at.x-el.width/4),y:Math.round(at.y-el.height/4-20)}:{w:640,h:480,x:0,y:0};
  for(let dx of [0,2,-2,5,-5,8,-8])for(let dy of [0,-3,4,-6,7,-10,11]){
   const x=q.x+q.w/2+dx,y=q.y+q.h/2+dy;
   if(F.pick(f,x,y)?.key!==q.key)continue;
   const u=Math.round(r.x+(x-scale.x)/scale.w*r.width),v=Math.round(r.y+(y-scale.y)/scale.h*r.height);
   if(F.pick(f,scale.x+(u-r.x)/r.width*scale.w,scale.y+(v-r.y)/r.height*scale.h)?.key!==q.key)continue;
   return {u,v,key:q.key,name:q.name}
  }
 },{type,id,glass});
 assert.ok(point,'画面中没有可点的 '+type+' #'+id);
 return point
}
const goto=async(p,loc)=>{await p.goto(pathToFileURL(loc).href);await p.waitForFunction(()=>globalThis.ready)};
async function seen(p,hit){
 await p.waitForFunction(k=>CloudIsle.scene.f.responses?.some(r=>r.key===k&&r.alpha>.4),hit.key,{timeout:3000})
}
async function touch(p,type,id,glass=false){
 const hit=await target(p,type,id,glass);
 await p.mouse.click(hit.u,hit.v);await seen(p,hit);
 return hit
}
test(async(p,_,shot)=>{
 p.setDefaultTimeout(20000);await goto(p,preview);
 await p.evaluate(()=>CloudIsle.seek(.442));
 const h=await touch(p,'owner',0);
 await p.waitForFunction(()=>CloudIsle.scene.f.responses.some(r=>r.reply&&r.alpha>.42));
 info.click=await p.evaluate(()=>CloudIsle.scene.f.responses.map(a=>[a.key,a.action,a.reply]));
 assert.deepEqual(info.click.map(a=>a[0]),['owner-0','pet-0']);
 await shot('yt-friends-hi');
 await p.waitForTimeout(240);await touch(p,'pet',3,true);
 await p.waitForFunction(()=>CloudIsle.scene.f.responses.some(r=>r.key==='owner-3'&&r.reply));
 assert.equal(await p.evaluate(()=>CloudIsle.stopped()),true);
 await p.waitForTimeout(2300);
 const n=await p.evaluate(()=>CloudIsle.frames);await p.waitForTimeout(320);
 assert.equal(await p.evaluate(()=>CloudIsle.frames),n,'暂停后仍在消耗帧');
 await touch(p,'owner',0);
 const pet=await target(p,'pet',0);await p.mouse.click(pet.u,pet.v);
 await p.waitForFunction(()=>CloudIsle.scene.f.sparkle?.kind==='pass'&&CloudIsle.scene.f.sparkle.t>.56);
 await shot('yt-friends-pass');
 await p.evaluate(()=>{Yunting.friends.clear();CloudIsle.seek(.504)});
 for(const i of [0,3,5]){
  const a=await target(p,'owner',i);
  await p.mouse.click(a.u,a.v);await p.waitForTimeout(85)
 }
 await p.waitForFunction(()=>CloudIsle.scene.f.sparkle?.kind==='gather'&&CloudIsle.scene.f.sparkle.t>.385);
 await shot('yt-friends-song');
 await p.waitForTimeout(1650);
 await p.click('#friendReturn');await p.evaluate(()=>CloudIsle.seek(.47));
 const q=await p.evaluate(()=>CloudIsle.scene.f.social.q);
 await p.click('#friendReturn');
 const old=await p.evaluate(()=>({q:CloudIsle.scene.f.social.q,d:CloudIsle.scene.w.day,home:CloudIsle.sim.w.day}));
 assert.equal(old.d,q.promise.day);assert.equal(old.q.token,q.token);assert.equal(old.home,365);
 assert.deepEqual([...old.q.who].reverse(),q.who);
 assert.equal(q.reply,await p.evaluate(i=>Yunting.friends.traits[i].prop,q.who[0]));
 await p.click('#friendReturn');assert.equal(await p.evaluate(()=>CloudIsle.scene.f.slot),q.slot);
 info.story=[old,q];
 for(const type of ['duet','walk','circle','visit']){
  await p.click('[data-friend="'+type+'"]');
  await p.evaluate(()=>CloudIsle.seek(.505));
  assert.equal(await p.evaluate(()=>CloudIsle.scene.f.social.q.kind),type);
  await p.waitForTimeout(130);await shot('yt-friends-'+type)
 }
 await p.click('#friendBook');assert.equal(await p.locator('#friendFaces button').count(),13);
 for(let i=0;i<13;i++){
  await p.locator('#friendFaces button').nth(i).click();
  assert.ok(await p.locator('#friendNext button').count()>0);
 }
 await p.locator('#friendNext button').last().click();assert.ok(await p.evaluate(()=>CloudIsle.scene.f.social.q.who.includes(12)));
 await p.click('#friendBlank');assert.ok(await p.locator('#review').isHidden());
 await p.mouse.click(40,50);await p.click('#exit');await p.click('#menu');
 await p.click('button[data-tab="settings"]');
 assert.equal(await p.inputValue('#choice-touch'),'2');await p.selectOption('#choice-speech','2');
 await p.click('#close');await p.click('#friends');await p.evaluate(()=>CloudIsle.seek(.428));await shot('yt-friends-saying');
 await p.click('#exit');
 await p.click('#year');assert.ok(await p.evaluate(()=>!!CloudIsle.current().annual));await p.click('#exit');
 await p.click('#wards');assert.ok(await p.evaluate(()=>!!CloudIsle.current().wards));await p.click('#exit');
 await p.click('#outing');assert.ok(await p.evaluate(()=>!!CloudIsle.current().outing));await p.click('#exit');
 await p.click('#menu');await p.click('button[data-tab="settings"]');
 await p.selectOption('#choice-touch','1');
 const dl=p.waitForEvent('download');await p.click('#export');
 const d=await dl,Zip=dep('jszip'),zip=await Zip.loadAsync(fs.readFileSync(await d.path()),{checkCRC32:true});
 const json=JSON.parse(await zip.file('YuntingFriends/project.json').async('string'));
 assert.equal(json.general.properties.touch.value,'1');assert.equal(json.general.properties.speech.value,'2');
 const html=await zip.file('YuntingFriends/index.html').async('string');
 assert.ok(!html.includes('__SAVE__')&&html.includes('globalThis.firstIsland={"format"'));
 info.export=Object.keys(zip.files);
 await goto(p,path.join(we,'index.html'));
 assert.ok(await p.evaluate(()=>!document.getElementById('ui')&&typeof wallpaperPropertyListener.setPaused==='function'));
 const setup=await p.evaluate(()=>{
  const h=wallpaperPropertyListener;h.applyUserProperties({showcase:{value:'2'},rate:{value:24}});
  h.applyGeneralProperties({fps:24});
  return [CloudIsle.scene.f.social.q.kind,CloudIsle.sim.w.day,CloudIsle.sim.prefs.touch]
 });
 assert.deepEqual(setup,['circle',365,2]);
 const a=await touch(p,'owner',0);
 await p.waitForTimeout(290);await shot('yt-friends-wall-tap');
 await p.evaluate(()=>wallpaperPropertyListener.setPaused(true));
 const stop=await p.evaluate(()=>CloudIsle.frames);await p.waitForTimeout(390);await p.mouse.click(a.u,a.v);await p.waitForTimeout(140);
 assert.equal(await p.evaluate(()=>CloudIsle.frames),stop);
 await p.evaluate(()=>{const h=wallpaperPropertyListener;h.applyUserProperties({showcase:{value:0},pace:{value:5},touch:{value:2}});CloudIsle.sim.change((381+.429)*180/3600);h.applyUserProperties({pace:{value:5}});h.setPaused(false)});
 const v=await target(p,'owner',0);
 const idle=async()=>{await p.waitForTimeout(90);assert.equal(await p.evaluate(()=>Yunting.friends.pending()),false)};
 await p.mouse.click(v.u,v.v,{button:'right'});await idle();
 await p.mouse.move(v.u,v.v);await p.mouse.down();await p.mouse.move(v.u+40,v.v);await p.mouse.move(v.u,v.v);await p.mouse.up();await idle();
 await p.evaluate(({u,v})=>document.body.dispatchEvent(new MouseEvent('mouseup',{bubbles:true,button:0,clientX:u,clientY:v})),v);await idle();
 await p.mouse.click(125,52);await idle();
 await p.evaluate(()=>wallpaperPropertyListener.applyUserProperties({touch:{value:'0'}}));
 await p.mouse.click(v.u,v.v);await idle();
 await p.evaluate(()=>wallpaperPropertyListener.applyUserProperties({touch:{value:'1'}}));
 await touch(p,'owner',0);await p.waitForTimeout(600);
 assert.ok(await p.evaluate(()=>CloudIsle.scene.f.responses.length===1));
 info.views=[];
 for(const [width,height,anchor,size,offset] of [[1920,1080,0,100,0],[1366,768,1,75,9],[3440,1440,2,98,12],[720,1280,1,99,-12],[3840,2160,0,105,0]]){
  await p.setViewportSize({width,height});
  await p.evaluate(({anchor,size,offset})=>{Yunting.friends.clear();wallpaperPropertyListener.applyUserProperties({anchor:{value:anchor},size:{value:size},offset:{value:offset},touch:{value:'2'}})},{anchor,size,offset});
  const a=await touch(p,'pet',0);info.views.push([width,height,a.name])
 }
 await p.setViewportSize({width:1440,height:900});
 await p.evaluate(()=>{
  Yunting.friends.clear();
  const h=wallpaperPropertyListener;h.applyUserProperties({outings:{value:0},anchor:{value:0},size:{value:100},offset:{value:0}});
  if(CloudIsle.scene.f.social||CloudIsle.scene.f.hosts?.length)throw Error('屋主仍在');
  CloudIsle.sim.change((164+.43)/20);h.applyUserProperties({pace:{value:'5'},outings:{value:2},friends:{value:0}})
 });
 await touch(p,'guest',null);await p.waitForTimeout(165);await shot('yt-friends-guest');
 await p.evaluate(()=>{Yunting.friends.clear();wallpaperPropertyListener.applyGeneralProperties({fps:7});wallpaperPropertyListener.applyUserProperties({friends:{value:3},speech:{value:2},rate:{value:30},showcase:{value:'2'}})});
 const start=await p.evaluate(()=>[performance.now(),CloudIsle.frames]);await p.waitForTimeout(1700);
 info.fps=await p.evaluate(start=>1000*(CloudIsle.frames-start[1])/(performance.now()-start[0]),start);
 assert.ok(info.fps<8.5&&info.fps>2);
 await p.reload();await p.waitForFunction(()=>globalThis.ready);
 info.restored=await p.evaluate(()=>[CloudIsle.sim.prefs.showcase,CloudIsle.sim.prefs.friends,CloudIsle.sim.prefs.speech,CloudIsle.sim.prefs.pace,CloudIsle.scene.f.social?.q.kind]);
 assert.deepEqual(info.restored,[2,3,2,5,'circle']);
 console.log(info);fs.writeFileSync(path.join(out,'yt-friends-actions.json'),JSON.stringify(info,null,2));
}).catch(e=>{console.error(e);process.exitCode=1})
