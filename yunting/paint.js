/* 局部重画。原生像素在两倍画布上合成，天空和整座岛不做镜头运动。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,N=neighborhood,{painter,make,R,F,clamp,TAU}=S;
const gatePlate=make(192,192);
function pet(p,w,f,a,l,t){
 if(a.rest)return;
 const h=N.households[a.i],b=Y.buildings[a.i],{g,oval}=p;
 let y=R(a.y),x=R(a.x);
 const stride=a.stepping?Math.abs(Math.sin((x+y*.5)*.45)):0;
 const huddle=a.porch?a.porch.lean:a.doing&&a.i===10?Math.max(0,Y.sin(t,4))*4:0;
 const idle=!a.stepping&&!a.porch&&!a.nap&&!a.abroad&&!a.doing&&l.moving;
 const bob=idle&&Y.sin(t,4,a.i*.389)>.45?1:0;
 let top=R(y-bob+(a.porch?0:a.bob-stride*1.3)+huddle-(a.jump||0));
 const width=h.pet.size||26;
 oval(x-1,y,9-bob,2,'#101730c0');
 if(a.join>.4)p.halo(x,y-5,15,Y.paint[f.e.style],.24*a.join);
 const asset=a.nap?h.pet.asleep:h.pet.art;
 const img=Y.lit(asset,l,x,y,idle&&Y.phase(t,4,.061+.35573*a.i)<.044);
 if(a.porch)Y.porch.beforePet(p,a.porch,l);
 Y.tile(g,img,x-width/2,top-width*.95,width);
 if(a.fire)Y.friends.firelight(g,a.fire,img,x-width/2,R((top-width*.95)*2)/2,width,width,t);
 if(f.targets)Y.friends.mark(f,'pet',a,img,x-width/2,top-width*.95,width);
 Y.habits(p,w,b,a,x,top,l,t);
 if(a.thanks)Y.porch?.thanks(p,f,a,x,top);
 if(a.porch){Y.porch.afterPet(p,a.porch,l);return}
 if(a.nightWatch&&f.e.watch&&!a.work){p.halo(x+a.sign*10,y-7,15,'#ffd191',.48);Y.renderGift(g,f.e.prop,x+a.sign*10,y-5,13)}
 else if(a.doing&&(a.join<.17||f.e.personal))Y.ritual(p,a,t,x,y)
}
function visitor(p,a,l,t,f){
 const {g,oval}=p,im=N.scene.dots[a.actor],b=Y.buildings[a.homeGate],v=N.scene.entrances[a.homeGate-13];
 const x=R(a.x*2)/2,y=R(a.y*2)/2,step=a.walking?Math.abs(Math.sin(a.stride*Math.PI/7)):0;
 const img=Y.lit(im.art,l,x,y,l.moving&&Y.phase(t,4,.317*a.actor+.38)<.04);
 g.save();g.globalAlpha=a.fade;
 const size=23,off=R(step*1.5+(a.jump||0)),left=R(x-size/2),up=R(y-off-size*23/24);
 if(a.door!==undefined){
  // 门内的部分只透过真实遮罩可见，走出门槛后不再裁切脚。
  const q=gatePlate,Q=2,bx=b.x-b.w/2,by=b.y-b.w*v.threshold[1]/v.size;
  q.setTransform(Q,0,0,Q,0,0);q.clearRect(0,0,96,96);
  q.drawImage(Y.plates[v.mask],0,0,b.w,b.w);
  q.fillStyle='#fff';q.fillRect(0,b.y-by,b.w,96-b.y+by);
  q.globalCompositeOperation='source-in';q.drawImage(img,left-bx,up-by,size,size);q.globalCompositeOperation='source-over';
  g.drawImage(q.canvas,bx,by,96,96);
  if(y<b.y+4)Y.tile(g,Y.plates[v.lip],bx,by,b.w)
 }else{
  oval(x-1,y,8,2,'#101735c9');Y.tile(g,img,left,up,size)
 }
 g.restore();
 if(f.targets&&a.fade>.34)Y.friends.mark(f,'guest',a,img,left,up,size)
}
function painterFor(sky,canvas){
 const scenery=Y.scenery(),background=Y.background(sky);
 const g=canvas.getContext('2d',{alpha:true});
 let scaleKey='',L=null;
 function size(width,height,prefs){
  let k=[width,height,prefs.anchor,prefs.size,prefs.offset].join('-');
  if(k===scaleKey)return L;scaleKey=k;
  L=Y.layout(width,height,prefs);
  const s=L.scale;
  canvas.width=1280;canvas.height=960;
  Object.assign(canvas.style,{left:R(L.x*s)+'px',top:R(L.y*s)+'px',width:R(640*s)+'px',height:R(480*s)+'px'});
  g.imageSmoothingEnabled=false;g.setTransform(2,0,0,2,0,0);return L;
 }
 function draw(w,sec,ambient,prefs,width=innerWidth,height=innerHeight){
  const L=size(width,height,prefs),elapsed=prefs.motion===0?0:ambient;
  // 只有桌面云层使用连续位移，岛面各项表演共用 48 秒相位。
  const t=elapsed%48;
  const moment=Math.floor(sec/Y.period);
  const q=sec/Y.period-moment;
  const frameTime=prefs.motion===0?(moment+(q<.31?.25:q<.675?.51:.81))*Y.period:sec;
  const f=Y.journey(w,frameTime,t,prefs);
  // 只有调度器、没有屋主绘制层时，继续用完整的原版门前走位。
  const hasOutings=typeof Y.outing?.compose==='function'&&prefs.outings!==0;
  Y.porch?.stage(w,f,Y.outing&&!hasOutings?{...prefs,outings:0}:prefs);
  if(hasOutings)Y.outing.stage(w,f,prefs);
  if(hasOutings)Y.friends?.stage(w,f,prefs);
  Y.friends?.begin?.(w,f,prefs);
  const l=Y.lighting(w,f,Y.lightAt(w,f.hour,prefs),prefs),count={sky:0,island:0};
  l.moving=prefs.motion!==0;
  l.minute=Math.floor(sec/60)%720;
  const env=Y.environment(w,f,l,t,prefs,count);
  background(w,L,l,prefs,prefs.drift?elapsed:t,count);
  g.clearRect(0,0,640,480);g.drawImage(scenery(w,f,l),0,0);
  const p=painter(g,17);
  Y.wind(p,env);Y.waterFX(p,env);Y.horizon(p,w,f,t,l);
  f.lamps=Y.dayLamps(w,f);
  Y.ground(p,w,f,l,t,env);Y.bridgeLights(p,w,f,l,t);
  f.cards=Y.cardsAt(w,f);
  if(prefs.twins)Y.windows(p,w,f,l,prefs.twins,prefs.display,t);
  Y.projectTable(p,w,f,t,l);Y.fusion(p,w,f,t,l);
  Y.year?.harbor?.(p,w,f,t,l,prefs);
  const list=[];
  if(f.social)Y.friends.compose?.(list,p,w,f,t,l,prefs);
  for(let b of Y.buildings){
   list.push([b.y,()=>{
    Y.buildHouse(p,b,f,l);Y.homeFX(p,b,env);
    if(f.targets)Y.friends.house(f,b);
    if(b.i<13){
     const a=f.homes[b.i];
     const host=f.hosts?.find(q=>q.i===b.i);
     if(host){Y.porch.door(p,host,l);if(host.reminder)Y.outing?.sill?.(p,host)}
     else if(a.porch)Y.porch.door(p,a.porch,l);
     else if(!a.packed)Y.windowTask(p,b,a,t,f,l)
    }
   }]);
   if(b.i>=13)continue;
   const i=b.i,a=f.homes[i],e=f.memory.yards[i];
   if(e&&(!f.gift||e.id!==f.e.id||Y.collective(f,e)?.length>1))
    {
     const host=f.hosts?.find(q=>q.i===i),memory=host?.reminder;
     const z=host?.role==='receive'&&e.id===f.e.id?b.y+10:b.y+4;
     list.push([z,()=>{
      const fade=memory?.item.id===e.id?1-memory.alpha:1;
      if(fade<=0)return;
      g.save();g.globalAlpha=fade;
      if(!Y.potGroup(p,b,e,f,l))Y.shelf(p,b,e,l);
      g.restore()
     }])
    }
   if(f.lamps.count&&f.lamps.today.type===i)list.push([b.y+2,()=>Y.workshopLamp(p,b,f.lamps,l,t)]);
   if(f.parcel?.home===i)list.push([b.y+5,()=>Y.quarters.stand(p,f,l,t)]);
   if(f.borrow?.b===i&&prefs.heritage!==0)list.push([b.y+5,()=>Y.year.tray(p,b,f,t,l)]);
   // 在门框前划出工作位，避让时脚底可以在地基后半格，画面仍在门框之前。
   if(!a.rest)list.push([!a.abroad&&f.hosts?.some(z=>z.i===i)?Math.max(b.y+1,a.y):a.y,()=>pet(p,w,f,a,l,t)]);
  }
  const pots=Array(13).fill(0);
  for(const c of f.cards){const j=pots[c.b]++;list.push([Y.buildings[c.b].y+5,()=>Y.pot(p,w,f,c,j)])}
  for(let a of f.guests)list.push([a.y+.3,()=>{visitor(p,a,l,t,f);Y.jobMotion(p,a,t,f)}]);
  if(hasOutings&&f.hosts?.length)Y.outing.compose(list,p,w,f,t,l,prefs);
  list.sort((a,b)=>a[0]-b[0]);for(const [,fun] of list)fun();
  if(f.gift){
   const a=f.gift;
   g.globalAlpha=a.alpha;
   p.halo(a.x,a.y,15,'#ffd38a',.35);Y.renderGift(g,a.prop,a.x,a.y,a.width||16);g.globalAlpha=1;
  }
  if(f.e.returning&&f.part>.66&&f.part<.84){
   let b=Y.buildings[f.e.b],u=(f.part-.66)/.18;
   for(let k of [-1,1]){
    g.globalAlpha=Math.sin(Math.PI*u)*.9;
    p.spark(b.x+b.sign*24+k*9*u,b.y-9-13*u+k*2,1,'#fff8b8')
   }
   g.globalAlpha=1
  }
  Y.dew(p,w,f);Y.lanterns(p,w,f,t,l);Y.atmosphere(p,env);
  Y.friends?.after?.(p,w,f,t,l,prefs);
  g.globalCompositeOperation='source-atop';g.globalAlpha=(prefs.dim??9)/100;
  p.box(0,0,640,480,'#081130');g.globalAlpha=1;g.globalCompositeOperation='source-over';
  // 静帧期间所有画面都取同一时刻，文字时钟与时间线仍显示实际岛时。
  if(prefs.motion===0){f.sec=sec;f.hour=sec/3600}
  return {f,l,L,count}
 }
 return {size,draw}
}
Object.assign(Y,{painterFor});
})();
