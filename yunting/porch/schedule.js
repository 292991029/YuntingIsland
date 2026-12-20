/* 门前工序。位置用岛上的原生像素，阶段由岛时推导，整段查询不写入日历。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,{clamp,hash}=S;
const P=Y.porch={},r=Y.ramp,ease=Y.smooth,go=(u,a,b)=>ease(r(u,a,b));
const acts=[
 ['卷卷给回信盖章','一张纸落在木台上','尾巴卷着铜章压下红蜡','信封交给了信使'],
 ['小橘夹好干花','书页从左翻到右','小橘压住花瓣','合上有花的那一页'],
 ['星糖追到一束光','镜筒漏出一点光','跟着亮点跑到纸上','把天上的星带回去'],
 ['泡泡放船','船在水槽边等风','尾鳍轻轻拨了两下','纸船靠岸了'],
 ['斧斧抢了一拍','一只小槌落下来','小翅膀敲回两下','把节拍装进小鼓'],
 ['弯弯等最后一个音','第一个音落在琴键上','月牙轻轻晃了一下','合上小琴盖'],
 ['墨粒接住书签','书签从窗沿上滑下来','两只爪子把书签码齐','在上面盖一枚木章'],
 ['团扇替风筝牵线','一把折扇撑开了','风起，抓紧穗子','线绕回小小的轴上'],
 ['咔嚓总是慢半拍','镜头先对好焦','光点过去，场记板才合上','照片变成影戏票'],
 ['麦尖分面包屑','第一炉面包出炉了','把第一粒面包屑推到门边','还剩一粒藏在脚边'],
 ['棉团钻进了线篮','毛线球滚下窗沿','粉线绕上耳朵尖','给花盆裹一圈棉线'],
 ['小螺把海风带回来','海螺贴近耳朵','两声回音慢慢散开','给蜂蜜贴上海岸小报'],
 ['小算数到第十粒','第一颗珠子滑过去','一粒接一粒地跟着点头','第十粒藏进了风铃']
];
const pulse=(u,a,b)=>u>a&&u<b?Math.sin(Math.PI*(u-a)/(b-a)):0;
const span=(u,a,b,n)=>(go(u,a,a+n)-go(u,b-n,b));
function pose(id,u){
 let lean=0,side=0,tip=.5,beat=0;
 const working=span(u,.18,.926,.09),t=r(u,.22,.79);
 switch(id){
  case 0: lean=1.6*span(u,.36,.72,.12);tip=span(u,.32,.78,.17);break;
  case 1: lean=3*span(u,.35,.83,.11);side=2*working;break;
  case 2: side=working*(2+3*Math.sin(t*2*Math.PI));lean=-3*pulse(u,.53,.71);break;
  case 3: beat=pulse(u,.36,.51)+pulse(u,.53,.69);lean=-beat*2.2;side=beat*2;break;
  case 4: beat=pulse(u,.415,.536)+pulse(u,.623,.75);lean=-3*beat;break;
  case 5: lean=-2.9*pulse(u,.66,.81);tip=span(u,.55,.88,.09);break;
  case 6: lean=2.4*span(u,.49,.79,.1);side=1.7*working;break;
  case 7: side=-working*(1+1.3*Math.cos(2*t*Math.PI));lean=-2*pulse(u,.39,.57);break;
  case 8: lean=2.4*pulse(u,.52,.69);side=1.9*working;break;
  case 9: side=3*pulse(u,.395,.64);lean=1.7*pulse(u,.38,.67)-2.1*pulse(u,.7,.79);break;
  case 10: lean=5*span(u,.32,.78,.12)-3.8*pulse(u,.24,.35);break;
  case 11: lean=-1.5*pulse(u,.26,.43);side=2.8*span(u,.21,.75,.14);break;
  case 12: beat=Math.sin(Math.PI*(10*t%1))**2;lean=beat*1.6+1.1*span(u,.73,.85,.05);break
 }
 return {lean,side,tip,beat,working,t}
}
// 正式礼物的末端沿用街道交接的手里位置。其他时间桌上做的是练习品。
function process(w,f,a,u,kind){
 const i=a.i,b=Y.buildings[i],d=b.sign;
 const m=pose(i,u),strength=span(u,0,1,.1);
 const xx=a.x+d*m.side,yy=a.y;
 const at={x:b.x+d*1,y:b.y+10},door={x:b.x,y:b.y-11},pad={x:at.x,y:at.y-6};
 const meet={x:xx+d*6,y:yy-5+m.lean};
 const exit={x:xx+d*11,y:yy-5};
 const hand=Y.between(door,pad,go(u,.062,.247));
 hand.y-=6*Math.sin(Math.PI*r(u,.062,.247));
 const tick=Y.between(pad,exit,go(u,.829,.975));
 tick.y-=6*pulse(u,.829,.975);
 return {i,b,d,kind,u,...m,strength,xx,yy,at,pad,door,meet,exit,hand,tick,
  phase:u<.28?1:u<.775?2:3,material:Y.jobs[i][0],delivery:kind==='give',
  // 动作接口只提供工位与接触时刻。角色画法不参与投递结算。
  stance:{x:b.x+d*23,y:b.y+14,face:-d,look:{x:xx,y:yy-10},contact:hand,
    door:span(u,.005,.99,.075),reach:span(u,.09,.48,.12),attend:span(u,.38,.81,.13)}}
}
// 放大看门口时，巷子绕过工位，信使按弧长走。进出的方向各算一次，
// 路由存放在临时表里，回看、暂停和拖回任意时刻都得到相同的脚步。
const lanes=new WeakMap();
function lane(street,b,back){
 const cache=lanes.get(street)||new Map(),key=b.i*2+Number(back);
 if(cache.has(key))return cache.get(key);
 lanes.set(street,cache);
 const len=Math.min(65,street.length*.5),along=v=>street.sample(back?1-v/street.length:v/street.length);
 let room=Infinity;
 for(let k=0;k<=len;k+=2){
  const a=along(k);
  room=Math.min(room,Math.hypot(a.x-b.x+b.sign*16,a.y-b.y-13))
 }
 if(room>=19.5){cache.set(key,null);return null}
 const start=along(0),finish=along(len);
 const local=(x,y)=>({x:b.x+x*b.sign,y:b.y+y});
 const path=[{...start,s:0}];
 function curve(a,h,j,z){
  for(let i=1;i<=24;i++){
   const f=i/24,g=1-f,last=path.at(-1);
   const cubic=k=>a[k]*g*g*g+3*h[k]*f*g*g+3*j[k]*f*f*g+z[k]*f*f*f;
   const x=cubic('x'),y=cubic('y');
   path.push({x,y,s:last.s+Math.hypot(last.x-x,last.y-y)})
  }
 }
 const mid=local(-16,33.5),prev=along(len-7);
 curve(start,local(9,26),local(-3,33.5),mid);
 const tip={x:finish.x*.35+prev.x*.65,y:finish.y*.35+prev.y*.65};
 curve(mid,local(Math.min(-27,(finish.x-b.x)*b.sign+6),33.5),tip,finish);
 const result=dist=>{
  if(dist>len)return null;
  const s=Math.max(0,dist)*path.at(-1).s/len;
  let i=1;while(i<path.length-1&&path[i].s<s)i++;
  const u=path[i-1],v=path[i];
  return Y.between(u,v,(s-u.s)/(v.s-u.s||1))
 };
 cache.set(key,result);return result
}
function around(f){
 const c=f.courier;if(!c)return;
 const back=f.part<.318||(f.part<.765&&c.stride>c.street.length*.5);
 const b=Y.buildings[f.part<.318||!back&&f.part<.765?f.e.a:f.e.b];
 const pos=lane(c.street,b,back)?.(back?c.street.length-c.stride:c.stride);
 if(!pos)return;
 if(f.gift&&f.part>.31){f.gift.x+=pos.x-c.x;f.gift.y+=pos.y-c.y}
 Object.assign(c,pos)
}
// 接件时把包裹接在身前。落到架子的坐标与日历里留下的实物一致。
function receive(f){
 const {part,e,courier:c,gift:g}=f,b=Y.buildings[e.b],d=b.sign,a=f.homes[e.b];
 if(part<=.57)return;
 const step=span(part,.585,.743,.058);
 a.x+=d*step*2;
 a.bob=1.5*pulse(part,.635,.675)-3*pulse(part,.676,.726);
 a.thanks=span(part,.649,.806,.055);
 a.packed=true;
 if(!g||part<.615)return;
 const rest=e.panel?Y.quarters.cradle(b):{x:b.x+d*24,y:b.y-1},hand={x:a.x+10*d,y:a.y-5+a.bob};
 const getting=part<.675;
 const u=getting?r(part,.615,.675):r(part,.675,.729);
 Object.assign(g,getting?Y.between({x:c.x-d*11.5,y:c.y-7},hand,ease(u)):Y.between(hand,rest,ease(u)));
 g.y-=(getting?3.5:8)*Math.sin(Math.PI*u);
 g.alpha=1
}
function stage(w,f,prefs){
 const e=f.e,part=f.part,cast=[];
 const demo=prefs.rehearsal&&!e.personal&&!e.local;
 if(demo){
  if(!Y.outing||prefs.outings===0)around(f);
  for(const i of [e.a,e.b]){
   const a=f.homes[i],b=Y.buildings[i];
   a.x=b.x-16*b.sign;a.y=b.y+13;a.stepping=false;a.bob=0;
   a.nap=a.rest=a.doing=false;
  }
  // 讲回礼时，门口展出的是这次要答谢的旧物，来自同一条往来记录。
  if(e.returning&&e.source)f.memory.yards[e.a]=e.source;
  receive(f);
 }
 const register=(a,u,type)=>{
  if(u<=0||u>=1||a.abroad)return;
  const b=Y.buildings[a.i],pull=span(u,0,.96,.172);
  const tx=b.x-b.sign*16,ty=b.y+14;
  const room=f.guests.reduce((k,g)=>Math.min(k,go(Math.hypot(tx-g.x,ty-g.y),18,28)),1);
  const weight=demo?0:room*pull;
  a.x+=(tx-a.x)*weight;a.y+=(ty-a.y)*weight;
  const q=process(w,f,a,u,type);
  if(a.rest||a.nap){if(type!=='give')return;a.nap=a.rest=false}
  // 正在送件时保持起点连续，交接瞬间不叠两件相同的小物。
  if(type==='give'&&f.gift)f.gift.alpha=go(u,.954,.986);
  if(f.guests.some(g=>g.fade>.3&&Math.hypot(g.x-q.xx,g.y-q.yy)<16.65))q.xx=a.x;
  a.x=q.xx;a.porch=q;a.task=acts[a.i][q.phase];cast.push(q)
 };
 const deliver=!e.personal&&!e.local&&e.prop===Y.jobs[e.a][0]&&e.source?.prop!=='theatre';
 if(deliver&&part<.249)register(f.homes[e.a],r(part,Y.outing&&prefs.outings!==0?.063:.004,.245),'give');
 if(deliver&&part>=.245&&part<.32)f.homes[e.a].packed=true;
 if(deliver&&f.gift&&part<=.31&&f.courier){
  const a=f.homes[e.a],g=f.gift,c=f.courier;
  const lift=go(part,.252,.31);
  const dx=demo?11.5:8,dy=demo?7:9;
  g.x=(1-lift)*(a.x+a.sign*11)+lift*(c.x-a.sign*dx);
  g.y=(1-lift)*(a.y-5)+lift*(c.y-dy)-3.25*Math.sin(lift*Math.PI)
 }
 if(demo&&f.gift&&part>.31&&part<.615){
  const from=1-go(part,.31,.354),to=go(part,.572,.615);
  const {courier:c,gift:g}=f;
  g.x=c.x-11.5*(from*Y.buildings[e.a].sign+to*Y.buildings[e.b].sign);
  g.y=c.y-7-18*(1-from-to);
 }
 const h=f.hour;
 if(!prefs.rehearsal)for(const a of f.homes){
  if(a.porch||a.abroad||a.rest||a.nap||a.join>.03)continue;
  const i=a.i;
  if(i===e.a&&(!e.local||e.personal)||i===e.b&&!e.local||e.personal&&(i===e.a||i===e.b))continue;
  // 同一位小dot同一时刻只使用一个工坊时钟。串门时沿用原有的配对工序。
  if(Y.outing&&prefs.outings!==0&&i===e.a&&e.local)continue;
  if(!a.work&&!a.doing)continue;
  if(h<5||h>=23){if(!a.nightWatch&&!a.work)continue}
  const length=a.work?.mode===2?16:30,offset=a.work?0:(hash(i,w.seed)%4)*2;
  const u=((f.sec+offset)%length)/length;
  if(f.guests.some(g=>Math.hypot(g.x-a.x,g.y-a.y)<25))continue;
  register(a,u,a.work?'work':'home')
 }
 f.acts=cast;
 return cast
}
function samples(){
 const list=Array(13),w=Y.world({seed:217,day:1,profile:0});
 for(let j=0;j<13;j++){
  const world=S.copy(w),e=world.events[0];
  list[e.a]={w:world,e,b:Y.buildings[e.a],title:acts[e.a][0]};
  if(j<12)Y.advance(w)
 }
 Y.advance(w);const mail=w.events.find(e=>e.id==='R8');
 if(mail?.a===0)list[0]={w,e:mail,b:Y.buildings[0],title:acts[0][0]};
 return list
}
Object.assign(P,{acts,pose,process,stage,samples,go,span,pulse});
})();
