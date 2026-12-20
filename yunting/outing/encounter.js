/* 屋主的日程只消费现有的行程快照。允许倒放，不给岛历多投一封信。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,P=Y.porch,{go,span,pulse}=P;
const {between,ramp}=Y,{clamp,hash}=S;
const O=Y.outing={};
const roles=[
 ['折好信封，等一个印','捏住信封的两角','卷卷把铜章按进红蜡','抬起尾巴才松手'],
 ['夹在书里的春天','摊开一本新书','小橘按住书页，干花落下','合上那一页，留一截花梗'],
 ['追到一颗小星星','把镜筒转向门口','星糖扑向小光点','接住光点，印进星图'],
 ['试水的小纸船','在水槽里放下一只船','泡泡拨了两下水','在另一头接住船'],
 ['比钟声早半拍','举起手里的小鼓槌','斧斧抢先拍了两下','跟着它补上一拍'],
 ['等弯弯的尾音','掀开小琴盖','弯弯竖起耳朵听','等最后一个音落下再合盖'],
 ['少了一枚书签','翻找掉下来的书签','墨粒把最后一张推过来','扶正纸角，盖上木章'],
 ['线留在手心里','迎风撑开扇面','团扇抱住快飞走的穗子','收住风筝线，绕回线轴'],
 ['总有一张慢半拍','摆好镜头，向路口招手','咔嚓把场记板举高','等它站稳，再留一张合影'],
 ['留给客人的那一粒','掰开一块热面包','麦尖把第一粒推向门外','又给它留下一粒'],
 ['棉线绕过耳朵','牵住一根粉色毛线','棉团钻进线篮，耳朵被缠住了','松开线头，给花盆系一个结'],
 ['借来两声海风','托住一枚海螺','小螺贴上去听了两回','把海边的小报贴好'],
 ['第十颗珠子','从第一颗算珠开始','小算跟着珠子点头','最后那颗给风铃当铃锤']
];
// 公共小dot的编号与三扇公用门共用原来的顺序。小动作只在松手以后开始。
const courtesies=[
 ['light','替它挡一下灯边的风'],['grain','数完三粒麦子，留下一粒'],
 ['water','低头看看刚浇过的小苗'],['boat','循着纸船的方向挥手'],
 ['bubble','目送最后一只泡泡升起来'],['acorn','朝藏松果的地方悄悄点头'],
 ['moss','俯身扶一扶脚边的小青苔']
];
function response(f,h,v){
 const {e,part:p}=f,{i,role,craft,d}=h;
 const working=role==='home'||role==='give'&&p<.233&&!!f.homes[i].porch;
 const item=Y.goods[h.material]||'这份小礼物';
 const caption=working?roles[i][craft<.235?1:craft<.756?2:3]:role==='visit'?e.together:
    role==='give'?(p<.233?e.source?.prop==='theatre'?'把影戏票上开出的花装好':'把'+item+'包好':'把'+item+'递给来客'):
    p>.729?'把'+item+'安放在门前':'接过'+item+'，给家里的小dot看看';
 const cue=h.cue={id:working?'work':role,action:caption,house:i,partner:role==='visit'?e.a:null,
  courier:null,sourceDay:e.met??e.source?.day??null,kind:e.lamp?'lamp':e.met?'revisit':e.returning?'reply':e.mock?'order':e.project!=null?'project':role};
 if(role==='home'||!v)return;
 if(role==='visit'){
  // 旧物先认出来。装灯时目光随零件落在架子上，不再追随已消失的礼物。
  if(e.lamp&&p>.4){
   const b=h.b,k=go(p,.4,.55);
   h.look=between(h.look,{x:b.x+27*d,y:b.y-16},k);
   cue.id='lamp';cue.action=e.together;h.nod=Math.max(h.nod,pulse(p,.55,.624))
  }else if(e.met){
   cue.id='revisit';cue.action='认出第 '+e.met+' 天寄出的小礼物';
   h.nod=Math.max(h.nod,pulse(p,.355,.453))
  }else if(f.gift&&h.meeting>.25)h.look=between(h.look,f.gift,h.meeting);
  return
 }
 if(!courtesies[v.actor])return;
 cue.courier=v.actor;
 const taking=role==='receive';
 const u=taking?ramp(p,.682,.818):ramp(p,.302,.38);
 if(u<=0||u>=1)return;
 const [id,label]=courtesies[v.actor],k=span(u,0,1,.24),first=pulse(u,.09,.47),second=pulse(u,.48,.90);
 cue.id=id;cue.action=label;h.courtesy=u;v.greeting=true;
 const eye={x:v.x,y:v.y-11};
 let wave=0,nod=0,tilt=0;
 switch(id){
  case 'light':wave=.7*k;eye.x+=8*d;eye.y+=2;break;
  case 'grain':nod=.4*(first+second);eye.y+=6;tilt=.28*Math.sin(Math.PI*6*u);break;
  case 'water':nod=.9*first;eye.y+=9;eye.x+=7*d;break;
  case 'boat':wave=first+second;eye.x+=9*d;tilt=(second-first)*.4;break;
  case 'bubble':eye.y-=u*17;wave=.46*second;tilt=-.75*k;break;
  case 'acorn':nod=first+.62*second;eye.x-=6*d;eye.y+=5;break;
  case 'moss':nod=.65*k;eye.y+=10;wave=.25*first;tilt=.42*k;break
 }
 h.look=between(h.look,eye,k);h.tip+=tilt;
 h.wave=Math.max(h.wave,wave);h.nod=Math.max(h.nod,nod);
 h.hand.y-=wave*4;h.hand.x+=d*tilt;
}
// 每户依自己的手艺选择接触时刻和回应，数值是一次制作动作的归一化时间。
function touch(i,u){
 const wait=span(u,.22,.81,.12),take=span(u,.13,.36,.08),lift=pulse(u,.756,.92);
 let reach=.64*wait+.33*take,nod=lift,wave=0,tip=0;
 switch(i){
  case 0:reach=span(u,.15,.75,.095);nod=pulse(u,.51,.683);break;
  case 1:reach=span(u,.196,.643,.1);tip=go(u,.285,.493);nod=pulse(u,.53,.732);break;
  case 2:wave=span(u,.174,.66,.11);tip=wave*Math.cos((u-.21)*Math.PI*4);nod=pulse(u,.607,.765);break;
  case 3:reach=take+.94*span(u,.51,.853,.12);nod=pulse(u,.56,.771);break;
  case 4:wave=pulse(u,.19,.37)+pulse(u,.726,.854);nod=pulse(u,.465,.6);break;
  case 5:reach=wait;tip=Math.sin(12*Math.PI*u)*wait;nod=pulse(u,.73,.875);break;
  case 6:reach=.9*span(u,.434,.802,.11);nod=pulse(u,.645,.76);break;
  case 7:reach=wait;tip=Math.sin(6*Math.PI*u)*wait;wave=.52*wait;break;
  case 8:wave=span(u,.22,.71,.09);nod=pulse(u,.642,.827);break;
  case 9:reach=span(u,.23,.601,.08)+.7*span(u,.627,.81,.06);nod=pulse(u,.553,.766);break;
  case 10:reach=.78*wait;tip=span(u,.28,.72,.14);wave=pulse(u,.44,.72);break;
  case 11:reach=span(u,.176,.455,.08);nod=pulse(u,.34,.53)+pulse(u,.56,.744);break;
  case 12:reach=.83*wait;tip=Math.sin(ramp(u,.22,.79)*Math.PI*20)*wait;nod=lift;break
 }
 return {reach:clamp(reach),nod,wave,tip}
}
function plan(w,f,prefs={}){
 const e=f.e,p=f.part,staged=!!prefs.rehearsal;
 if(prefs.outings===0)return null;
 let role,i,start,stop;
 if(e.personal){
  [role,i,start,stop]=['visit',e.b,.258,.759]
 }else if(e.local){
  [role,i,start,stop]=['home',e.a,.082,.82]
 }else if(p<.429){
  [role,i,start,stop]=['give',e.a,.001,.422]
 }else{
  [role,i,start,stop]=['receive',e.b,.431,.917]
 }
 if(p<=start||p>=stop||i==null||i>=13)return null;
 const b=Y.buildings[i],a=f.homes[i],d=b.sign;
 const special=staged||!e.visit||!!e.mock||!!e.lamp||!!e.panel||e.project!=null||prefs.work>0&&i===Number(prefs.workshop||0);
 if(!special&&!a.work&&!a.nightWatch&&Y.restAt(i,f.hour))return null;
 if(!special&&prefs.outings===1&&!e.personal&&!a.work&&hash(w.seed,f.day,f.slot,618)%3)return null;
 const t=ramp(p,start,stop);
 const come=go(t,.032,.185),leave=go(t,.69,.939),door=span(t,0,1,.075);
 const appear=span(t,.028,.945,.054),walk=come-leave;
 const craft=role==='give'?ramp(p,.063,.245):role==='home'?ramp(t,.125,.824):ramp(t,.26,.69);
 const greeting=role==='visit'||role==='receive';
 const q=touch(i,craft),busy=!!a.work;
 const meeting=role==='home'?0:greeting?span(p,role==='receive'?.57:.377,role==='receive'?.761:.632,.06):span(p,.226,.341,.03);
 const nod=greeting?pulse(t,.505,.676):Math.max(q.nod,pulse(t,.59,.68));
 const wave=greeting?pulse(t,.24,.364)+pulse(t,.6,.744):Math.max(q.wave,pulse(t,.594,.712));
 const reach=greeting?span(t,.343,.592,.105):q.reach;
 const station=25+(i===3?1:0),path=walk*Math.PI;
 const x=b.x+d*(station*walk-1.4*reach*walk+Math.sin(path)*1.5);
 const y=b.y+walk*(6+nod*.7)+Math.sin(path)*4;
 const phase=t<.033?'door':t<.185?'out':t>.939?'closed':t>.69?'back':meeting>.1?'meet':greeting?'welcome':'make';
 const person={i,role,phase,b,d,x,y,home:i,face:-d,walking:walk>0&&walk<1,progress:t,
  door,walk,appear,come,leave,craft,reach:clamp(reach),nod,wave,tip:q.tip,meeting,busy,
  material:role==='home'?Y.jobs[i][0]:e.prop,look:{x:a.x,y:a.y-12},hand:{x:x-d*(10+5*reach),y:y-12+reach*4-wave*7+q.tip*1.5},
  stance:{door}};
 return person
}
function stage(w,f,prefs={}){
 const person=plan(w,f,prefs);
 if(!person)return;
 f.hosts=[person];
 const {i,b,d,role,progress:t,craft,meeting}=person;
 const e=f.e,p=f.part,a=f.homes[i],q=a.porch,other=e.personal?f.homes[e.a]:f.courier;
 const giving=role==='give',receiving=role==='receive',visiting=role==='visit';
 // 柜台只放最新的一件。再次登门时翻出当年那一件，在窗台短暂亮相。
 const remembered=giving&&e.returning?e:visiting&&e.met?f.memory.archive.find(m=>
  m.returning&&m.day===e.met&&m.a===e.b&&m.b===e.a&&m.prop===e.prop):null;
 if(remembered?.source&&remembered.source.b===i)person.reminder={item:remembered.source,alpha:go(person.walk,.34,.88)};
 // 工位靠左，来客靠前，屋主站在门边。进门与退场时让回原来的走位。
 const original={x:a.x,y:a.y},target={x:b.x+d*(-17+(q?.side||0)),y:b.y+13};
 const hold=go(t,.002,.11)-go(t,.926,.998);
 if(!a.abroad){
  Object.assign(a,between(a,target,hold));
  a.bob=(1-hold)*a.bob;
  if(hold>.16){
   a.nap=a.rest=false;a.doing=a.stepping=false;a.packed=true
  }
  if(role==='home'&&craft>0&&craft<1&&!q){
   const process=P.process(w,f,a,craft,'home');
   a.x=process.xx;a.porch=process;(f.acts??=[]).push(process);
   a.task=P.acts[i][process.phase]
  }
 }
 // 门前的人让路，沿街的客人不离开路面。避让只作用于这一帧的坐标。
 if(other&&(other.fade??1)>.01){
  // 在门前最后一段台阶，来客往街边侧一步，给屋主留出接件的手位。
  const u=(other.x-b.x)*d,v=other.y-b.y;
  const settle=giving?span(p,.237,.343,.029):receiving?span(p,.6,.765,.032):visiting?span(p,.393,.607,.034):0;
  if(settle){
   const dx=-7*d*settle,dy=5*settle;
   other.x+=dx;other.y+=dy;
   if(f.gift&&!visiting&&p>.31&&p<.615){f.gift.x+=dx;f.gift.y+=dy}
  }
  // 扫过院子时，朝相反方向错开。客人走近的那一侧先退半步。
  const amount=go(Math.hypot(u,v),Y.geo?97:83,26)*(other.fade??1);
  // 来客挡住门槛时，提前从另一侧探出身，待客人走过才收脚。
  const turn=span(t,.003,.997,.085);
  const stand=between({x:b.x+d*(15-10*go(u,-1,38)),y:b.y-(Y.geo?7:6)},{x:b.x+d*24,y:b.y+5},settle);
  // 横穿院口时一起沿前沿弧线移动，两边的脚底都能留在门槛外。
  const [m,r]=Y.riverAt(other.y),[m1,r1]=Y.riverAt(other.y+8);
  const margin=Math.min(Math.abs(other.x-m)-r,Math.abs(other.x-m1)-r1);
  // 新街图可能从院门斜切。给转身留更长的缓坡，避免礼物在坡口突然上跳。
  const relief=Y.geo?go(v,-14,10)*go(v,51,20)*(1-settle)*3.6*go(margin,4,32):
   go(v,-3,10)*go(v,36,22)*(1-settle)*7.5*go(margin,3,28);
  const forward=relief*amount*turn;
  other.y+=forward;
  if(f.gift&&(!visiting?p>.31&&p<.615:!e.lamp))f.gift.y+=forward;
  stand.y+=relief;
  const move=between(person,stand,amount*turn);
  person.hand.x+=move.x-person.x;person.hand.y+=move.y-person.y;
  Object.assign(person,move);
  const dodge=hold*amount*go(u,16,-9)*go(v,47,18)*(1-settle);
  Object.assign(a,between(a,{x:b.x+d*(-11+8*go(u,0,-27)),y:b.y-9+relief},dodge));
 }
 // 铜章、纸张、蜡封与工作台上的小dot共用挪动后的落点。
 const job=a.porch;
 if(q){
  q.xx=a.x;q.yy=a.y;
  for(const key of ['meet','exit','tick']){
   const z=q[key];z.x+=a.x-original.x;z.y+=a.y-original.y
  }
 }
 if(job){
  // 将窗边的材料交到屋主手里，再和桌上的成品衔接。
  const early=go(job.u,.065,.142),onDesk=go(job.u,.14,.263);
  job.hand=between(between(job.door,person.hand,early),job.pad,onDesk);
  job.hand.y-=pulse(job.u,.144,.263)*2
 }
 if(other&&(giving||receiving||visiting)){
  const k=giving?span(p,.175,.395,.061):receiving?span(p,.542,.815,.056):span(p,.325,.675,.065);
  person.look=meeting>.15?{x:other.x,y:other.y-9}:{x:a.x,y:a.y-11};
  // 交接时手掌朝向礼物。站位变化只移动手腕，道具追随实际手位。
  const offer=giving?span(p,.21,.33,.031):receiving?span(p,.583,.711,.033):span(p,.365,.63,.071);
  person.hand=between(person.hand,{x:person.x-9*d,y:person.y-10},offer);
  person.reach=Math.max(person.reach,offer);
  person.offer=offer;
  if(visiting&&!e.lamp&&f.gift&&k>.001){
   const u=span(p,.368,.631,.073);
   Object.assign(f.gift,between(f.gift,{x:person.hand.x,y:person.hand.y+3-2*pulse(p,.43,.59)},u));
  }
  if(f.gift&&!visiting){
   const g=f.gift,at=(X,V)=>({x:X,y:V}),hand=at(a.x+d*11,a.y-5+(a.bob||0));
   const guest=at(other.x-d*9,other.y-19),palm=person.hand;
   const shelf=e.panel?Y.quarters.cradle(b):at(b.x+d*24,b.y-1);
   const mix=(A,B,x,y,up)=>{
    const z=ramp(p,x,y);
    Object.assign(g,between(A,B,Y.smooth(z)));g.y-=up*Math.sin(z*Math.PI)
   };
   if(giving){
    if(e.source?.prop==='theatre'&&p<.24)mix({x:g.x,y:g.y},hand,.19,.24,1);
    else if(p<.267)mix(hand,palm,.245,.262,1.5);
    else if(p<.31)mix(palm,guest,.267,.31,3);
    else if(p<.384)mix(guest,{x:g.x,y:g.y},.31,.384,0);
   }else if(receiving){
    if(p<.606)mix({x:g.x,y:g.y},guest,.545,.606,0);
    else if(p<.656)mix(guest,palm,.606,.648,3);
    else if(p<.681)mix(palm,hand,.656,.681,2);
    else mix(hand,shelf,.681,.729,8);
    if(p>.65)a.thanks=span(p,.65,.789,.04)
   }
  }
 }
 if(!other||meeting<=.15)person.look={x:a.x,y:a.y-11};
 response(f,person,other);
}
Object.assign(O,{roles,courtesies,plan,touch,stage});
})();
