/* 只为可见图层保留少量命中信息。按下时才取一个像素，不在绘制循环读回整张画布。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,N=neighborhood,F=Y.friends,{R,clamp}=S,{go,pulse}=Y.porch;
const taps=[],cool=new Map(),frame=document.createElement('canvas');
let gesture=null,lastTap=null;
const hands=[];
frame.width=frame.height=1;
const sample=frame.getContext('2d',{willReadFrequently:true});
sample.imageSmoothingEnabled=false;
const now=()=>performance.now()*.001;
const couriers=[
 ['sun','把小灯举高一点'],['oven','抛一粒麦子'],['pond','接住一滴水'],['boat','朝你摆尾'],['balloon','吹出一只气泡'],['sprout','藏好一颗松果'],['sprout','顶起一小片叶子']
];
const label=(type,id)=>type==='owner'?F.call(id):type==='pet'?F.pet(id):N.scene.dots[id].name;
const code=(type,id)=>type+'-'+id;
function mark(f,type,a,img,x,y,w,h=w,foot=Infinity,reveal=1){
 const i=type==='guest'?a.actor:a.i;
 const cut=type==='owner'&&reveal<1?[7+26*reveal,15+38*reveal]:null;
 f.targets.push({type,i,key:code(type,i),name:label(type,i),a,img,x:R(x*2)*.5,y:R(y*2)*.5,w,h,foot,cut})
}
function house(f,b){
 const {w,x,y,i}=b,gate=i>=13,h=gate?N.scene.entrances[i-13]:N.households[i].home;
 const opened=gate&&f.guests.some(v=>v.homeGate===i&&v.open>.5);
 f.targets.push({type:'house',i,img:Y.plates[gate?opened?h.open:h.closed:h.day],x:x-w/2,y:R((y-w*(gate?h.threshold[1]/h.size:.9))*2)/2,w,h:w})
}
function solid(img,u,v){
 if(u<0||v<0||u>=1||v>=1)return false;
 if(typeof img==='function')img=img();
 sample.clearRect(0,0,1,1);
 sample.drawImage(img,Math.floor(u*img.width),Math.floor(v*img.height),1,1,0,0,1,1);
 return sample.getImageData(0,0,1,1).data[3]>72
}
function pick(f,x,y){
 const a=f?.targets;if(!a)return;
 for(let j=a.length-1;j>=0;j--){
  const q=a[j];
  if(x<q.x||x>=q.x+q.w||y<q.y||y>=q.y+q.h||y>q.foot)continue;
  if(q.cut&&(Math.abs(x-q.a.x)>q.cut[0]||y<q.a.y-q.cut[1]))continue;
  if(!solid(q.img,(x-q.x)/q.w,(y-q.y)/q.h))continue;
  if(q.type==='house')return;
  if(q.type==='guest'&&q.a.door!=null){
   const home=Y.buildings[q.a.homeGate],v=N.scene.entrances[q.a.homeGate-13];
   if(y<home.y&&!solid(Y.plates[v.mask],(x-home.x)/home.w+.5,(y-home.y)/home.w+v.threshold[1]/v.size))continue
  }
  return q
 }
}
function resolve(f,type,i){
 return type==='owner'?f.hosts?.find(h=>h.i===i&&h.appear>.18):
  type==='pet'?!f.homes[i]?.rest&&f.homes[i]:f.guests.find(a=>a.actor===i&&a.fade>.25)
}
function react(f,hit,stamp=now()){
 if(!hit||!f?.targets)return false;
 const {type,i,key}=hit,was=cool.get(key);
 if(was&&stamp-was.at<.33)return true;
 if(f.paired&&type!=='guest'){
  const circle=f.social?.chairs&&f.social.say.wait>.5&&f.social.q.who.includes(i);
  const earlier=lastTap&&lastTap.day===f.day&&lastTap.slot===f.slot&&stamp-lastTap.at<2.2;
  if(!earlier)hands.length=0;
  if(circle&&type==='owner'&&!hands.includes(i))hands.push(i);
  const all=circle&&hands.length>=3;
  if(all||earlier&&lastTap.i===i&&lastTap.type!==type&&resolve(f,'owner',i)){
   const h=resolve(f,'owner',i),a=f.homes[i];
   if(all||!a.rest&&!a.nap&&Math.hypot(h.x-a.x,h.y-a.y)<74){
    gesture={at:stamp,slot:f.slot,day:f.day,i,kind:all?'gather':'pass',first:lastTap.type};
    taps.length=0;hands.length=0;lastTap=null;cool.set(key,{at:stamp,seq:0});return true
   }
  }
  lastTap={day:f.day,slot:f.slot,type,i,at:stamp}
 }else{lastTap=null;hands.length=0}
 const seq=was&&stamp-was.at<2.65?(was.seq+1)%3:0;
 cool.set(key,{at:stamp,seq});
 const k=taps.findIndex(m=>m.key===key);if(k>=0)taps.splice(k,1);
 const peer=type==='owner'?'pet':'owner';
 let echo=type!=='guest'&&resolve(f,peer,i)?[peer,i]:null;
 if(type==='guest'){
  const host=f.hosts?.filter(a=>a.appear>.6).sort((a,b)=>Math.hypot(a.x-hit.a.x,a.y-hit.a.y)-Math.hypot(b.x-hit.a.x,b.y-hit.a.y))[0];
  if(host&&Math.hypot(host.x-hit.a.x,host.y-hit.a.y)<66)echo=['owner',host.i]
 }
 if(echo){
  const a=resolve(f,...echo);
  if(Math.hypot(hit.a.x-a.x,hit.a.y-a.y)>88)echo=null
 }
 if(type==='owner'&&f.social?.q.who.includes(i)&&f.social.say.wait>.1&&f.social.team.length>1&&(!echo||seq===1)){
  const t=f.social.team;echo=['owner',t[(t.findIndex(a=>a.i===i)+1)%t.length].i]
 }
 taps.push({at:stamp,key,type,i,seq,echo,slot:f.slot,day:f.day});
 if(taps.length>3)taps.shift();
 return true
}
function signal(f,m,type,i,age,reply,moving){
 if(age<0||age>1.55)return;
 const who=resolve(f,type,i);if(!who)return;
 const u=moving?age/1.55:.42,alpha=go(u,0,.08)-go(u,.65,1);
 const t=F.traits[i],guest=type==='guest',human=type==='owner';
 const prop=guest?couriers[i][0]:t.prop;
 const heart=reply||m.seq===1;
 const power=reply?.55:1;
 const bump=pulse(u,.015,.32)+.56*pulse(u,.34,.548),nod=pulse(u,.26,.56);
 if(moving){
  if(human){
   const quiet=t.bold<.55;
   who.wave=Math.max(who.wave,Math.min(1,1.3*bump*power));
   who.nod=Math.max(who.nod,nod*(quiet?1:.84)*power);
   who.tip=(who.tip||0)+Math.sin(u*5*Math.PI)*alpha*(.3+t.bold);
   who.wink=i===2&&u>.12&&u<.72;
   if(!quiet)who.jump=R(power*3*bump);
   if(!reply)who.look={x:who.x+who.d*8,y:who.y-21}
  }else if(!who.nap&&who.door==null){
   who.jump=R(power*bump*(guest?6:5+i%3))
  }
 }
 f.responses.push({type,i,key:code(type,i),who,alpha,u,reply,prop,heart,seq:m.seq,
  label:label(type,i),action:who.nap?'在梦里翻了个身':guest?couriers[i][1]:human?t.tap:'跳起来和你打招呼'})
}
function begin(w,f,prefs){
 if(prefs.touch===0||prefs.touch===false)return;
 f.targets=[];f.responses=[];f.paired=prefs.touch===2;
 const t=now();
 if(gesture){
  const m=gesture,age=t-m.at,all=m.kind==='gather';
  const h=resolve(f,'owner',m.i),a=f.homes[m.i],u=age/(all?2.52:1.92);
  if(u>1||!f.paired||!h||f.slot!==m.slot||f.day!==m.day||(all?!f.social?.chairs:a.rest||a.nap||Math.hypot(h.x-a.x,h.y-a.y)>86))gesture=null;
  else{
   const v=prefs.motion===0?.49:u;
   const at=all?f.social.at:null;
   const group=all?f.social.team:[h];
   if(prefs.motion!==0){
    for(const [j,z] of group.entries()){
     const t=v-(all?j*.116:0);
     z.wave=Math.max(z.wave,pulse(t,.05,.38));
     z.nod=Math.max(z.nod,pulse(t,.28,.62));
     z.jump=R(3*pulse(t,.054,.32))
    }
    for(const [j,pal] of (all?f.social.pals:[a]).entries())pal.jump=R((all?6:7)*pulse(v,.36+j*.12,.68+j*.12))
   }
   f.sparkle={kind:m.kind,first:m.first,i:m.i,t:v,at,h,a,group}
  }
 }
 for(let k=taps.length-1;k>=0;k--){
  const m=taps[k],age=t-m.at;
  if(age>2.02||m.slot!==f.slot||m.day!==w.day){taps.splice(k,1);continue}
  signal(f,m,m.type,m.i,age,false,prefs.motion!==0);
  if(m.echo&&prefs.touch!==1&&!taps.some(a=>a.key===code(...m.echo)))signal(f,m,...m.echo,age-.43,true,prefs.motion!==0)
 }
}
function clear(){taps.length=0;cool.clear();gesture=lastTap=null;hands.length=0}
function pending(){return !!gesture||taps.length>0}
function attach(api,canTouch){
 const canvas=document.getElementById('island'),panel=document.getElementById('drawer');
 let down=null,release=null;
 function allowed(e){
  return api.scene?.f.targets&&canTouch()&&(!panel||panel.hidden)&&!e.target.closest?.('button,input,a,select,textarea,dialog,.tools,#drawer,#story,#closeup,#yearDialog,#friendsPanel')
 }
 function at(e){
  const r=canvas.getBoundingClientRect();
  return pick(api.scene.f,640*(e.clientX-r.left)/r.width,480*(e.clientY-r.top)/r.height)
 }
 const far=(a,e)=>Math.hypot(a.x-e.clientX,a.y-e.clientY)>6;
 document.addEventListener('mousedown',e=>{
  down=null;release=null;
  if(e.button!==0||!allowed(e))return;
  const hit=at(e);
  down={x:e.clientX,y:e.clientY,hit,time:now()}
 },true);
 document.addEventListener('mousemove',e=>{if(down&&far(down,e))down.drag=true},true);
 document.addEventListener('mouseup',e=>{
  if(e.button!==0)return;
  const a=down;down=null;
  // 全屏窗口里按下、在桌面上放开时可能只收到 mouseup。
  const valid=a&&allowed(e)&&!a.drag&&now()-a.time<.85&&!far(a,e);
  release={time:now(),x:e.clientX,y:e.clientY,eaten:!!a?.hit||!!a?.drag};
  if(!valid||!a.hit)return;
  const hit=at(e);
  if(hit?.key===a.hit.key&&react(api.scene.f,hit))api.refresh()
 },true);
 document.addEventListener('click',e=>{
  if(e.button!==0)return;
  const r=release;release=null;
  if(r&&now()-r.time<.35&&!far(r,e)){
   if(r.eaten)e.stopImmediatePropagation();
   return
  }
  // 某些宿主仅转发 click。这里不拦截桌面本身的默认行为。
  if(!allowed(e))return;
  const hit=at(e);
  if(hit&&react(api.scene.f,hit)){e.stopImmediatePropagation();api.refresh()}
 },true);
 const reset=()=>{down=release=null;clear()};
 window.addEventListener('blur',()=>{down=null});
 document.addEventListener('visibilitychange',reset);
 return reset
}
Object.assign(F,{mark,house,pick,react,begin,attach,clear,pending,couriers});
})();
