/* 来信所写的事必须来自同一天同一份演算。回看只在副本走时。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,N=neighborhood,people=N.households,dots=N.scene.dots;
function heading(w,f,mode,away){
 if(mode===0)return null;
 let e=f.e,phase=f.phase,what;
 const loc=Y.hhmm(f.sec);
 let caption='岛上此刻',stamp='第 '+w.day+' 日　'+loc;
 if(mode===3){
  const q=w.quest,item=S.ideas[q.id];
  return {stamp,caption:Y.stages[q.step],a:q.origin,b:q.helper,prop:item.prop,title:item.name,
   note:[item.wish,item.make,item.problem,item.fix,item.result][q.step]+'。'}
 }
 if(mode===1){
  const recent=f.memory.archive;
  const old=away?.day===w.day?recent.filter(t=>t.day>=away.from&&t.day<w.day&&t.returning):[];
  const prev=old.find(t=>t.source.prop==='theatre')||old[0];
  e=prev||f.posted||recent.find(t=>t.returning&&t.day>w.day-2)||recent[0]||e;
  if(!e.visit){phase='after';stamp='第 '+e.day+' 日　'+Y.hhmm((e.slot+.675)*Y.period);caption=prev?'离开这几天':e.returning?'回礼':'新收到的礼物'}
 }else if(!e.visit){caption=e.returning?'回礼':'今天的礼物'}
 what=Y.describe(e,people,dots,phase);
 if(e.districtJob)caption=e.districtJob;
 if(e.mock){
  const home=people[e.a].home.title;
  caption='工坊模拟';
  what.note=home+'的'+Y.jobs[e.a][5]+'正在赶工。'+people[e.a].pet.name+'负责最后一步。'
 }else if(e.visit&&e.local&&!e.personal){
  const a=f.homes[e.a];
  if(a.nap)what={title:people[e.a].pet.name+'睡着了',note:people[e.a].home.title+'的窗边还留着一盏灯。'}
 }else if(!e.visit&&phase==='after'){
  if(e.returning)what.title=people[e.a].pet.name+'回了'+Y.goods[e.prop];
  else what.title=people[e.b].pet.name+'收到了'+Y.goods[e.prop]
 }
 if(f.e===e&&phase==='after'&&Y.watering(w,f))what.note=dots[e.courier].name+'还给票根旁边的花浇了点水。';
 return {stamp,caption,a:e.a,b:e.local&&!e.personal?null:e.b,prop:e.prop,...what}
}
const moments={
 letter:[ [217,0,8,'S8','棉团送出的花','它给花盆裹了一圈棉线，请浮沫带到折翼邮局。'],
 [217,0,14,'R8','六天后的回信','卷卷把信角折成翅膀，又请浮沫送回棉团家。'] ],
 seed:[ [220,7,52,'S52','一张夹着花籽的票','咔嚓给泡泡留了一张影戏票。票根要插在门口的小盆里。'],
 [220,7,56,'R51','来自会馆的水','青禾送来风铃，顺手浇了点水。盆边多了一点蓝。'],
 [220,7,62,'S62','第二点蓝色','苔团从橡果驿舍带来水。两处门厅都来过了。'],
 [220,7,111,'R52','等了五十九天的花','又到了露天影戏的日子。泡泡托晨露把长大的花送回咔嚓家。'] ]
};
function replay(items){
 let k=0,elapsed=0,done=false;
 const one=()=>items[k];
 function scene(){
  const {w,e,title,note,duration=17,overview=false,focus=null,from=.015,to=.984,display=null,bridge=null}=one();
  const u=Math.min(1,elapsed/duration),q=bridge?Y.smooth(Math.min(1,u*1.18)):u;
  return {w,sec:(e.slot+from+q*(to-from))*Y.period,title,note,k,total:items.length,done,overview,focus,display,bridge}
 }
 function jump(i){k=S.clamp(i,0,items.length-1);done=false;elapsed=0;return scene()}
 return {scene,jump,tick(dt){
  if(done)return;
  elapsed+=dt;
  const limit=one().duration||17;
  if(elapsed>=limit){
   if(k<items.length-1){k++;elapsed-=limit}else{elapsed=limit;done=true}
  }
 }}
}
function changing(){
 const w=Y.world({day:21,profile:1});
 const chapters=[];
 for(const [d,title,note] of [
  [21,'城里的活页树','写作的第三周，街口叠着书页。明天起，换用轻编辑器写程序。'],
  [23,'先看天上','原来的月亮还在。旁边出现了一颗带刻度的小星。'],
  [30,'第一批铜管','先有四片街区换了手艺。工作台旁的书页还留着。'],
  [31,'校字机开起来了','十一片街区里有六片开始做机关。旧书铺的手艺成了校字机的一部分。'],
  [35,'齿轮到了门前','六户添了铜制的小东西。认一认小dot，还是原来那一只。'],
  [42,'整座岛都学会了','十三户都用上了铜齿轮。旧信、朋友和门牌一个也没换。']
 ]){
  Y.advance(w,d-w.day);const snapshot=S.copy(w);
  chapters.push({w:snapshot,e:Y.jobAt(snapshot,368),title,note,overview:true,duration:8});
  if(d===21)Y.plan(w,3)
 }
 return chapters
}
function compare(){
 return [0,1,3,4,6,5,7].map((profile,j)=>{
  const w=Y.world({day:17,profile}),title=S.landscapes[w.style].name;
  const source=['建模与配乐','纯文本写作','轻编辑器编程','网页查阅','配乐与剪辑','游戏与冒险','静置'][j];
  return {w,e:Y.jobAt(w,348),title,note:source+' · '+w.fusion.title+'。'+w.fusion.story,overview:true,duration:8}
 })
}
// 只从已发生的来往延伸。每户各有一种灯，过桥镜头取自同一座岛的真实行程。
function aftergift(items,e,sim){
 if(!e?.returning||sim.w.day<=e.day)return items;
 const day=sim.rewind(e.day+1),lamp=Y.oldLamps(day).today;
 if(!lamp||!lamp.group.some(x=>x.id===e.id))return items;
 const known=(d,sec)=>sim.w.day>d||(sim.w.day===d&&sim.sec>=sec);
 const name=lamp.name,bridge=Y.bridgeNames[lamp.bridge];
 if(lamp.group.length>1){
  const date=items.at(-1).w;
  for(const other of lamp.group){
   if(other.id===e.id)continue;
   const mail=date.events.find(a=>a.id===other.id);
   if(!mail)continue;
   const delta=other.day-other.source.day;
   items.push({w:date,e:mail,title:'还有另一盆花',note:people[other.a].pet.name+'也有一张票。它等了 '+delta+' 天，托'+dots[other.courier].name+'把花送到映画馆。',from:.44,to:.82,duration:9})
  }
  // 从第二封点入时，仍按当晚的交接顺序播放两份回礼。
  const n=lamp.group.length,split=items.length-n;
  const tail=items.splice(split).sort((a,b)=>a.e.slot-b.e.slot);
  for(let [i,scene] of tail.entries()){
   const a=scene.e;
   scene.title=i===0?'等了'+(a.day-a.source.day)+'天的花':i===1?'还有另一盆花':'又一盆花';
   scene.note=people[a.a].pet.name+'等了 '+(a.day-a.source.day)+' 天，请'+dots[a.courier].name+'把长大的花送回'+people[a.b].pet.name+'家。'
  }
  items.push(...tail)
 }
 for(let [j,envelope] of lamp.group.entries()){
  const s=Y.lampSlots[j];if(!known(day.day,(s+.545)*Y.period))break;
  const act=Y.lanternVisit(day,s);
  items.push({w:day,e:act,title:people[act.a].pet.name+'来装'+(lamp.group.length>1?'第'+('一二三四五六七八九十'[j])+'朵花':name),
    note:act.note,from:.275,to:.74,duration:10,focus:Y.buildings[act.b],display:envelope})
 }
 if(sim.w.day>=day.day+1){
  const w=sim.rewind(day.day+1),scene=Y.firstCrossing(w,lamp);
  if(scene&&known(w.day,(scene.e.slot+scene.mid)*Y.period)){
   const {e:visitor,mid}=scene,[x,y]=Y.bridges[lamp.bridge];
   items.push({w,e:visitor,from:scene.start,to:mid,duration:8,bridge:lamp,
    title:bridge+'上的'+name,note:dots[visitor.courier].name+'走过来的时候，'+(lamp.group.length===2?'两朵花一起展开了。':'灯照亮了脚下的桥板。'),
    focus:{x,y:y+12},display:lamp.base})
  }
 }
 return items
}
// 灯谱用同一座静置岛。普通户选它做出的第一盏，织屋找夹着回信的花，映画馆等两朵同开。
let catalog=null;
function lookupLamp(i){
 if(!catalog){
  const w=Y.world({seed:220,profile:7,day:1});
  catalog=Array(13).fill(null);
  while(w.day<365&&catalog.some(v=>!v)){
   Y.advance(w);
   const lamp=Y.oldLamps(w).today;
   if(!lamp||catalog[lamp.type])continue;
   if(lamp.type===8&&(lamp.group.length!==2||lamp.base.source.day!==52))continue;
   if(lamp.type===10&&lamp.name!=='花信灯')continue;
   catalog[lamp.type]={name:lamp.name,day:w.day,bridge:lamp.bridge,mail:lamp.base}
  }
 }
 return catalog[i]
}
function lampTale(i){
 const q=lookupLamp(i);
 if(!q)throw Error('灯谱中没有这盏灯');
 if(i===8)return tale('seed');
 return readEvent({w:{day:q.day+2},rewind:day=>Y.world({seed:220,profile:7,day})},q.mail)
}
function tale(id){
 if(Y.year?.book&&id.startsWith('year/'))return Y.year.book(...id.split('/').slice(1).map(Number));
 if(Y.quarters?.book&&id.startsWith('wards/'))return Y.quarters.book(...id.split('/').slice(1).map(Number));
 if(Y.terrain?.grow&&id.startsWith('geo/'))return Y.terrain.grow(...id.split('/').slice(1).map(Number));
 if(Y.terrain?.gallery&&id.startsWith('gallery/'))return Y.terrain.gallery(Number(id.split('/')[1]));
 if(Y.terrain?.gallery&&id==='compare')return Y.terrain.gallery();
 if(Y.outing?.letter&&id==='outing-letter')return Y.outing.letter();
 if(Y.outing?.tour&&id.startsWith('outing/'))return Y.outing.tour(...id.split('/').slice(1).map(Number));
 if(id.startsWith('lamp/'))return lampTale(Number(id.slice(5)));
 if(id==='change')return replay(changing());
 if(id==='compare')return replay(compare());
 const items=moments[id].map(([seed,profile,day,uid,title,note])=>{
  const w=Y.world({seed,profile,day}),e=w.events.find(e=>e.id===uid);
  if(!e)throw Error('来信与演算不相符');
  return {w,e,title,note}
 });
 const last=items.at(-1),{seed,profile,day}=last.w;
 return replay(aftergift(items,last.e,{w:{day:day+3},rewind:n=>Y.world({seed,profile,day:n})}))
}
function readEvent(sim,e){
 if(e.archiveWard&&Y.quarters?.recall)return replay([Y.quarters.recall(sim,e)]);
 const first=e.source||e,water=first.water||[];
 const list=[first,...water,...(e.source?[e]:[])];
 const items=list.map((ref,j)=>{
  const w=sim.rewind(ref.day),event=w.events.find(x=>x.id===ref.id);
  if(!event)throw Error('这一天的记忆不完整');
  let text=Y.describe(event,people,dots);
  if(ref.gate!=null){
   const who=dots[event.courier].name,house=N.scene.entrances[ref.gate-13].title;
   text={title:house+'的水',note:who+'捎来了'+Y.goods[event.prop]+'。'+people[first.b].pet.name+'的花盆边有了第'+['','一','二','三'][j]+'颗蓝点。'}
  }else if(!j&&first.prop==='theatre'&&!event.returning){
   text.note='票根里有一颗花籽。'+people[first.b].pet.name+'把它埋在了门前的小盆里。'
  }
  return {w,e:event,...text}
 });
 return replay(aftergift(items,e,sim))
}
Object.assign(Y,{heading,tale,readEvent,moments,changing,compare,lookupLamp});
})();
