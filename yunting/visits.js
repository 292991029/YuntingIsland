// 日内行程。取物、带路、交接、散场和庭院里留下的东西都由同一时间点求出。
(() => {
'use strict';
const Y=Yunting,S=Silicon,{hash,clamp}=S,{period,perHour,jobs}=Y;
const smooth=f=>(f=clamp(f),f*f*(3-2*f));
const mix=(a,b,f)=>a+(b-a)*f;
const between=(a,b,f)=>({x:mix(a.x,b.x,f),y:mix(a.y,b.y,f)});
const ramp=(f,a,b)=>clamp((f-a)/(b-a));
const envelope=(f,a,b,edge=.04)=>smooth((f-a)/edge)*smooth((b-f)/edge);
const asleepAt=[23,22,2,23,0,2,0,21,1,21,22,1,23];
const wakeAt=[6,6,10,5,8,9,8,6,9,4,7,8,6];
const music=['音管','回声','铃声','旋律','唱片','笛子','琴谱','风铃','曲谱','节拍','窗铃','听海','拍子'];
function restAt(i,h){return ((Math.floor(h)-asleepAt[i]+24)%24)<((wakeAt[i]-asleepAt[i]+24)%24)}
function pointAt(a,b,u,kind,actor,slot){
 const travel=Y.route(a,b),pose=travel.sample(u);
 return {...pose,street:travel,kind,actor,stride:travel.length*u,slot,walking:u>.001&&u<.999}
}
function visit(e,part){
 if(e.local)return null;
 const {a,b,courier,slot}=e,j=Y.gateOf[courier];
 let p,phase;
 const distance=(a,b)=>{const t=ramp(part,a,b);return Y.terrain?.pace?Y.terrain.pace(t):t};
 if(part<.318){p=pointAt(j,a,distance(.032,.238),'guest',courier,slot);phase=part<.238?'start':'pickup'}
 else if(part<.765){p=pointAt(a,b,distance(.342,.600),'guest',courier,slot);phase=part<.342?'pickup':part<.600?'road':part<.675?'giving':'after'}
 else {p=pointAt(b,j,distance(.765,.972),'guest',courier,slot);phase='after'}
 const gate=Y.buildings[j];let atDoor=part<.12||part>.85;
 if(atDoor&&Math.abs(gate.x-p.x)<1&&p.y<=gate.y+13)p.door=j;
 p.fade=envelope(part,.016,.99,.022);
 if(!p.walking)p.dir=-(part<.32?Y.buildings[a]:Y.buildings[b]).sign;
 return {...p,phase,homeGate:j,open:Math.max(envelope(part,0,.125,.02),envelope(part,.886,1,.02))}
}
// 偶尔会有另一只从不同的入口出来，守一会儿桥，再回到门内。
const room=new Map();
function passing(e,id,path,max){
 const key=[Y.geo?.id,e.a,e.b,e.courier,id,path.list.at(-1).join(',')].join('/');
 if(e.local)return true;
 if(room.has(key))return room.get(key);
 let ok=true;
 for(let i=13;i<=91;i++){
  let r=i*.01,v=visit(e,r),b=path.sample(max*(ramp(r,.13,.42)-ramp(r,.63,.89)));
  if(Math.hypot(v.x-b.x,v.y-b.y)<21){ok=false;break}
 }
 if(room.size>=512)room.clear();room.set(key,ok);return ok
}
function neighbor(w,e,part,sec){
 const h=sec/3600;if(h<5||h>=23||e.slot%3===2)return null;
 let candidates=[0,1,2,3,4,5,6].filter(k=>Y.gateOf[k]!==Y.gateOf[e.courier]);
 let id=candidates[hash(w.seed,w.day,e.slot,191)%candidates.length],g=Y.gateOf[id];
 let b=(g===13?[0,2,5,6]:g===14?[7,8,11,12]:[1,9,10])[hash(w.seed,e.slot,194)%(g===15?3:4)];
 const r=Y.route(g,b),v=Math.min(.80,(g===15?34:49)/r.length);
 if(!passing(e,id,r,v))return null;
 let u=ramp(part,.13,.42)-ramp(part,.63,.89),p=pointAt(g,b,v*u,'guest',id,e.slot);
 if(part>.63)p.dir*=-1;
 p.walking=u>0&&u<1;p.fade=envelope(part,.10,.92,.03);p.homeGate=g;
 if(u<1&&Math.abs(p.x-Y.buildings[g].x)<1&&p.y<=Y.buildings[g].y+13)p.door=g;
 p.open=Math.max(envelope(part,.08,.28,.025),envelope(part,.73,.96,.028));
 return p
}
function workOf(w,i,sec,prefs){
 const work=prefs.work||0;
 const target=Number(prefs.workshop||0);
 if(!work||target!==i)return null;
 let mode=+work;
 if(mode===4){const cycle=(sec%54);mode=cycle<9?1:cycle<37?2:cycle<47?3:0}
 if(!mode)return null;
 const cli=mode===2,both=mode===3;
 return {i,mode,title:cli?jobs[i][5]+'在转':both?'捆好今天的小样':jobs[i][6],
  count:cli?1+Math.floor((sec%28)/7):both?4:1,
  prop:jobs[i][0],tool:cli?'CLI':both?'收尾':'App'}
}
function poseAt(w,i,sec,e,part,ambient,prefs){
 const B=Y.buildings[i],k=hash(w.seed,i,w.day),h=sec/3600;
 let work=workOf(w,i,sec,prefs),join=e.local?0:i===e.a?envelope(part,.11,.46,.10):i===e.b?envelope(part,.40,.86,.11):0;
 const nightWatch=i===w.watch&&(h<5||h>=23);
 let sleeping=restAt(i,h)&&!work&&!nightWatch;
 // 不串门时守着自己的小院，夜间没值班时进屋。来客到门口前留足醒来的时间。
 const off=8*(k%6),clock=(sec+off)%(60+(k%5)*10),cycle=clock/(60+(k%5)*10);
 let u=envelope(cycle,.10,.79,.22);
 const swing=(i%2?1:-1)*(k%3);
 let drift=u*(12+swing);
 const exhibit=prefs.motion===0?0:1;
 const homeX=B.x-B.sign*13,homeY=B.y+13;
 let away=work?0:sleeping?0:drift;
 let x=mix(homeX-B.sign*away,B.x-B.sign*10,join),y=mix(homeY+(i%2?1:-1)*away*.35,B.y+16,join);
 const nap=sleeping&&join<.35;
 let task=nap?'在家里睡觉':join>.4?(i===e.a?'把东西交给来客':'等在门口接东西'):work?.title||jobs[i][3];
 let rest=nap&&((k%3!==0&&h<5)||((k+1)%4===0&&h>20));
 // 同一时刻少数庭院动手，别处只留窗灯或慢慢挪步。
 const doing=!!work||(!nap&&!join&&((e.local&&i===e.a)||((i+w.day+Math.floor(sec/120))%6===0)));
 if(doing&&!work&&w.workType===4&&i===5)task='听窗外的'+music[(w.day+i)%music.length];
 if(nightWatch&&!work&&e.watch)task=e.shift;
 const tide=exhibit?Math.sin(ambient*S.TAU/3+i):0;
 return {i,x,y,sign:B.sign,rest,nap,join,doing,task,work,
  working:work?.prop||jobs[i][0],nightWatch,
  stepping:!nap&&!work&&(cycle>.1&&cycle<.32||cycle>.57&&cycle<.79)&&!join,
  bob:doing?Math.min(0,tide)*1.5:0}
}
// 事先为道路选定门侧的避让点。每帧依照到来与远去的距离插值，来客不会绕到水里。
function clearSide(street,b){
 street.sides??=[];
 if(street.sides[b.i])return street.sides[b.i];
 let best=-Infinity,pos;
 for(let aside of [13,21,7,26,31,0,-10])for(let down of [7,1,14,21,26,-4]){
  if(down<0&&aside<23)continue;
  let x=b.x-b.sign*aside,y=b.y+down,[mid,r]=Y.riverAt(y);
  if(Math.abs(x-mid)<r+4)continue;
  let distance=100;
  for(let q of street.pieces){
   const u=clamp(((x-q.x)*q.dx+(y-q.y)*q.dy)/(q.d*q.d));
   distance=Math.min(distance,Math.hypot(x-q.x-u*q.dx,y-q.y-u*q.dy));
  }
  let score=Math.min(distance,22)-Math.hypot(aside-16,down-12)*.135-(down<0?2:0);
  if(score>best){pos={x,y};best=score}
 }
 return street.sides[b.i]=pos
}
function yieldWay(a,guest){
 if(a.rest||a===guest||!guest.street||guest.fade===0)return;
 const d=Math.hypot(a.x-guest.x,a.y-guest.y);
 if(d>=32||d>=22&&a.join>.8)return;
 const b=Y.buildings[a.i],target=clearSide(guest.street,b);
 const strength=smooth(ramp(d,32-10*a.join,16))*(guest.fade??1);
 const z=between(a,target,strength);
 let dx=z.x-guest.x,dy=z.y-guest.y,dist=Math.hypot(dx,dy);
 if(dist<17&&dist>.001){
  let push=(17-dist)/dist;
  z.x+=dx*push;z.y+=dy*push
 }
 Object.assign(a,z);
 if(strength>.2){a.doing=false;a.stepping=true;if(!a.nap)a.task='挪到门边给朋友让路'}
}
function journey(w,sec,ambient=0,prefs={}){
 if(Y.terrain)Y.terrain.activate(w);
 sec=clamp(sec,0,Y.daySeconds-.00001);
 const slot=Math.floor(sec/period),part=sec/period-slot;
 let e=Y.jobAt(w,slot);
 // 工坊有模拟订单时，借用普通跑腿那一班，保留来信、回礼和合作发明的时刻。
 const shop=+prefs.workshop||0;
 if(prefs.work&&e.visit&&e.project==null&&!e.lamp&&!e.districtJob&&(!e.personal||e.a===shop||e.b===shop)){
  const partner=Y.pairings.find(q=>q[0]===shop||q[1]===shop);
  const to=partner?(partner[0]===shop?partner[1]:partner[0]):(shop+1)%13;
  const cli=prefs.work===2||prefs.work===4;
  const target=cli?to:(shop+1+hash(w.seed,slot,shop)%12)%13;
  e={...e,a:shop,b:target,courier:hash(w.seed,w.day,slot,shop,123)%7,local:false,personal:false,
   shift:jobs[shop][5]+(cli?'正在赶工，第一份小样先送去试一试':'刚装好一份小样'),prop:jobs[shop][0],style:jobs[shop][1],mock:true}
 }
 const courier=visit(e,part),second=e.personal?null:neighbor(w,e,part,sec);
 let homes=Y.buildings.slice(0,13).map((_,i)=>poseAt(w,i,sec,e,part,ambient,prefs));
 const meetup=e.personal?Y.travel(e,part,homes):null;
 const guests=[courier,second].filter(p=>p&&p.fade>0);
 for(const guest of [...guests].reverse())if(guest.door==null)for(const a of homes)yieldWay(a,guest);
 if(meetup)for(const a of homes)yieldWay(a,homes[e.a]);
 const memory=Y.eventsNow(w,sec),phase=meetup?.phase||courier?.phase||'local';
 let gift=meetup?.gift||null;
 const cut=e.returning&&e.source?.prop==='theatre',show=cut?.151:.216;
 if(courier&&part>show&&part<.73){
  const A=homes[e.a],B=homes[e.b],to=Y.buildings[e.b],where=e.heir?Y.year.trayAt(to,Y.geo.field.b.works):e.panel?Y.quarters.cradle(to):{x:to.x+to.sign*24,y:to.y-1};
  const from=Y.buildings[e.a];
  const sender=between({x:from.x-from.sign*30,y:from.y-6},{x:A.x,y:A.y-8},cut?smooth(ramp(part,.17,.25)):1),recipient={x:B.x,y:B.y-8};
  // 带在头顶，转弯不换手，接到东西后先举起，放到门口再松手。
  const lifted=smooth(ramp(part,.31,.35)),down=smooth(ramp(part,.574,.615));
  const carried={x:courier.x-8*(A.sign*(1-lifted)+B.sign*down),y:courier.y-9-14*(lifted-down)};
  const q=part<.31?between(sender,{x:courier.x-A.sign*8,y:courier.y-9},smooth(ramp(part,.255,.31))):
    part<.615?carried:part<.675?between({x:courier.x-B.sign*8,y:courier.y-9},recipient,smooth(ramp(part,.615,.675))):
    between(recipient,where,smooth(ramp(part,.675,.729)));
  const lift=part<.31?ramp(part,.255,.31):part<.675?ramp(part,.615,.675):ramp(part,.675,.729);
  gift={...q,y:q.y-5*Math.sin(Math.PI*lift),prop:e.prop,width:e.visit?16:16-3*smooth(ramp(part,.675,.729)),alpha:envelope(part,show,e.visit&&!e.panel&&!e.heir?.73:.76,.026)}
 }
 const frame={day:w.day,sec,hour:sec/3600,part,slot,e,courier,guests,homes,memory,gift,phase};
 if(Y.quarters)frame.parcel=Y.quarters.parcel(w,sec);
 if(Y.year?.borrowed)frame.borrow=Y.year.borrowed(sec,Y.geo);
 return frame;
}
Object.assign(Y,{smooth,between,ramp,restAt,visit,journey});
})();
