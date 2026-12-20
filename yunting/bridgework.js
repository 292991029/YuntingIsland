/* 门边的旧礼物，第二天下午能动手做成桥灯。只依赖已经入账的来往，跳时、回看一致。 */
(() => {
'use strict';
const Y=Yunting,S=Silicon,{R,clamp,TAU}=S;
const designs=[
 ['折翼灯','把信笺的两角重新折成翅膀'],
 ['翻页灯','把留白的一页弯成灯罩'],
 ['星轨灯','照着星图给小灯打出一圈透光的小孔'],
 ['白帆灯','把纸船的帆支在灯芯旁边'],
 ['雨鼓灯','蒙上一小面能接住雨滴的鼓皮'],
 ['月琴灯','把灯芯藏进最高的那一支音管'],
 ['拓印灯','把旧木章上的图案拓在灯纸上'],
 ['燕尾灯','剪下风筝的尾巴当灯穗'],
 ['花影灯','用影戏票给花瓣剪一个放映框'],
 ['麦穗灯','沿着面包的花纹穿起一束金色麦粒'],
 ['绒花灯','解下花盆上的棉线，绕出一圈花瓣'],
 ['蜜罐灯','把蜜罐洗干净，留一层透光的琥珀色'],
 ['珠铃灯','把风铃里那颗旧算珠穿在灯下']
];
const lampPlaces=[[405,132],[373,203],[252,295]],bridgeNames=['北桥','中桥','南桥'];
const slots=[308,317,328,337,348,357,388,397,428,437];
const cache=new WeakMap();
function madeFrom(archive,when){
 const gifts=archive.filter(e=>e.returning&&e.day===when);
 if(!gifts.length)return null;
 // 等得最久的一封先用。同场寄回的全部花瓣都会留下，先到的票根先装。
 const oldest=gifts.sort((x,y)=>x.source.day-y.source.day||x.slot-y.slot)[0];
 const group=oldest.source.prop==='theatre'?gifts.filter(e=>e.source.prop==='theatre'&&e.b===oldest.b):[oldest];
 const type=oldest.b,bridge=[1,0,2][Y.gateOf[oldest.courier]-13];
 const name=type===10&&oldest.prop==='post'?'花信灯':designs[type][0];
 return {type,name,made:when+1,bridge,group,base:oldest}
}
function oldLamps(w){
 const last=cache.get(w);
 if(last?.day===w.day&&last.archive===w.archive&&last.latest===w.archive[0]?.id)return last;
 const hanging=Array(3).fill(null);
 for(let age=2;age<=4;age++){
  const e=madeFrom(w.archive,w.day-age);
  if(e&&!hanging[e.bridge])hanging[e.bridge]=e
 }
 const result={hanging,today:madeFrom(w.archive,w.day-1),day:w.day,archive:w.archive,latest:w.archive[0]?.id};
 cache.set(w,result);return result
}
function dayLamps(w,f){
 const {hanging,today}=oldLamps(w);
 const count=today?today.group.filter((e,i)=>f.sec>=(slots[i]+.545)*Y.period).length:0;
 return {hanging,today,count}
}
function lanternVisit(w,s){
 const j=slots.indexOf(s);if(j<0)return null;
 const lamp=oldLamps(w).today,item=lamp?.group[j];if(!item)return null;
 const {a,b}=item,more=lamp.group.length>1;
 const name=lamp.name;
 let together='一起做'+name,note=designs[lamp.type][1]+'。明天挂到'+bridgeNames[lamp.bridge]+'上。';
 if(lamp.type===8){
  if(more){
   together='给花影灯装第'+('一二三四五六七八九十'[j])+'朵花';
   note='昨晚有 '+lamp.group.length+' 盆花回到映画馆。'+(j===0?'先把最早那张票根剪成灯框。':j===lamp.group.length-1?'花都到齐了。明天挂到'+bridgeNames[lamp.bridge]+'。':'每朵花都有自己的位置。')
  }else note='把花瓣和票根装进同一盏灯。明天它会在'+bridgeNames[lamp.bridge]+'放一场小影戏。'
 }else if(name==='花信灯')note='把那封回信折在花心里。等有人过桥，花瓣就会展开。';
 return {id:'B'+w.day+'.'+j,slot:s,day:w.day,a,b,prop:item.source.prop,style:item.style,together,note,
  visit:true,personal:true,local:true,returning:false,lamp,partIndex:j,mail:item}
}
function lampTrip(e,u,homes,meet){
 const b=Y.buildings[e.b],h=homes[e.b];
 if(u>.28&&u<.72)h.task=e.together;
 h.doing=false;
 const step=Y.smooth(Y.ramp(u,.404,.545)),g=meet.gift;
 g.x+=(b.x+b.sign*27-g.x)*step;g.y+=(b.y-16-g.y)*step-8*Math.sin(step*Math.PI);
 g.alpha*=1-Y.smooth(Y.ramp(u,.505,.545));
 if(u>=.545)meet.gift=null;
 return meet
}
function collective(f,e){
 if(e?.source?.prop!=='theatre')return null;
 return f.memory.archive.filter(q=>q.source?.prop==='theatre'&&q.day===e.day&&q.b===e.b).reverse()
}
function useAt(lamp,f){
 const [x,y,r]=Y.bridges[lamp.bridge];
 let light=0,reader=null;
 for(let actor of f.guests.concat(f.homes.filter(h=>h.abroad))){
  const breadth=r+13,d=Math.max(Math.abs(x-actor.x)/breadth,Math.abs(y-actor.y)/10);
  const k=Y.smooth(clamp((1-d)*2.1));
  if(k>light){light=k;reader=actor}
 }
 return {light,reader}
}
function firstCrossing(w,lamp){
 if(Y.terrain)Y.terrain.activate(w);
 // 找到真正走过这座桥的一班。优先傍晚，避开同一时段的回礼和发明。
 for(let s=375;s<460;s++){
  const e=Y.jobAt(w,s);if(!e.visit||e.local||e.project!=null)continue;
  const [x,y,width]=Y.bridges[lamp.bridge];
  const legs=[[Y.gateOf[e.courier],e.a,.032,.238],[e.a,e.b,.342,.60],[e.b,Y.gateOf[e.courier],.765,.972]];
  for(const [a,b,from,to] of legs){
   const street=Y.route(a,b);
   for(const q of street.pieces){
    if(q.y!==y||q.dy!==0||Math.abs(q.dx)<1||Math.min(q.x,q.x+q.dx)>x||Math.max(q.x,q.x+q.dx)<x)continue;
    const fraction=(q.start+Math.abs(x-q.x))/street.length;
    const mid=from+(Y.terrain?.pace?Y.terrain.pace(fraction,true):fraction)*(to-from);
    let f=Y.journey(w,(s+mid)*Y.period);
    if(useAt(lamp,f).light>.9)return {e,mid,start:Math.max(from,mid-39/street.length*(to-from))}
   }
  }
 }
 return null
}
Object.assign(Y,{oldLamps,dayLamps,lampPlaces,bridgeNames,lanternVisit,lampTrip,collective,useAt,firstCrossing,lampSlots:slots,designs});
})();
