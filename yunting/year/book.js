/* 年轮的试养片在独立的世界中顺推。八天一个检查点，只为正在观看的那天铺路。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,A=Y.year,Q=Y.quarters,T=Y.terrain,{clamp,R}=S;
const pet=i=>neighborhood.households[i].pet.name,dot=i=>neighborhood.scene.dots[i].name;
const cache=new Map();
const selectable=[...A.cases];
// 来自 36 组每三周换一次作息的顺序试验。这里只放周表，事件仍由岛历演算。
for(const [id,title,order] of [
 [300,'从码头起步',[17,12,15,7,18,14,16,13]],
 [301,'画室后的长假',[16,7,13,17,14,15,18,12]],
 [302,'从林间起步',[7,15,17,14,13,12,16,18]]
])selectable.push({id,title,family:'三周',plan:order.map((profile,i)=>({from:1+21*i,profile})).concat([{from:169,profile:14}])});
for(const k of [12,13,14,15,16,17]){
 selectable.push({id:100+k,title:'满街后换成'+A.short[k],family:'后起',plan:[{from:1,profile:15},{from:120,profile:k},{from:169,profile:14}]});
 selectable.push({id:200+k,title:'三天'+A.short[k],family:'插曲',plan:[{from:1,profile:14},{from:166,profile:k},{from:169,profile:14}]})
}
function custom(plan){
 const next={id:99,title:'我的四季',family:'自定',plan:S.copy(plan)};
 const idx=selectable.findIndex(p=>p.id===99);
 if(idx>=0)selectable.splice(idx,1,next);else selectable.push(next)
}
const volume=d=>clamp(Math.ceil(d/A.year),1,3);
function track(P,n=1){
 const key=JSON.stringify(P.plan);if(cache.has(key))return cache.get(key).grow(n);
 const checkpoints=[],changes=new Set([1,365,366,730,731,1095,...P.plan.map(s=>s.from)]),times=[],arrivals=[],rides=[];
 const life=Y.create(217,P.plan[0].profile),starts=[];
 const keep=d=>{if(d>=1&&d<=A.year*3)changes.add(d)};
 function record(w){
  const v=A.read(w),d=w.day;
  if(d%8===1)checkpoints.push(S.copy(w));
  if(v.invite){rides.push(v.invite);if(v.invite.returnWard!=null){keep(d);keep(d+1)}}
  for(const r of Object.values(v.routes))if(r.start?.day===d-1)starts.push({...r.start,paper:'start'});
  if(v.loan){times.push(v.loan);if(v.loan.gap||!v.piers.find(a=>a.key===v.loan.key).first&&v.loan.key!==v.loan.into){keep(d);keep(d+1)}}
  for(const p of v.piers)if(p.birth.day===d-1){arrivals.push(p.birth);keep(d-1);keep(d);keep(d+3)}
 }
 function grow(n){
  const last=clamp(R(n),1,3)*A.year;
  while(life.day<last){A.change(life,P.plan);record(life)}
  return res
 }
 const frame=d=>{
  if(d>life.day)grow(volume(d));
  const w=S.copy(checkpoints[Math.floor((d-1)/8)]);
  while(w.day<d)A.change(w,P.plan);
  w.weather='晴';return w
 };
 const trips=n=>rides.filter(e=>volume(e.day+1)===n&&e.day+1<=n*A.year);
 const res={frame,changes,times,arrivals,rides,trips,grow,starts};
 if(cache.size>=3)cache.delete(cache.keys().next().value);
 cache.set(key,res);return grow(n)
}
function agenda(P,d){
 const now=P.plan.filter(o=>o.from<=d).at(-1),age=d-now.from+1;
 const phase=now.profile,tag=A.short[phase]||S.profiles[phase]?.name||'自定周表';
 return {tag,age,phase}
}
function note(P,w,v,trip,after,plain){
 const d=w.day,{tag,age,phase}=agenda(P,d);
 const caption=P.family==='同归'?'六种来路　/　0'+(P.id+1):P.title;
 if(trip){
  if(trip.old){
   const {old,fresh,a,b}=trip;
   if(A.thanks(trip)&&!after)return {caption:'第 '+old.day+' 天的'+A.slip(old),title:pet(a)+'回请'+pet(b),note:Q.labels[old.work]+'的'+pet(b)+'当年送过材料。'+pet(a)+'托'+dot(trip.courier)+'捎去'+A.jobs[a]+'，请它一起造车。'};
   if(trip.returnWard!=null)return after?{caption:'老手艺又上了街',title:pet(b)+'的'+A.cars[b],note:'两面小旗分属'+Q.labels[old.work]+'和'+Q.labels[fresh.work]+'。中间的'+A.jobs[a]+'，是'+pet(a)+'昨晚送来的。'}:
    {caption:'翻到第 '+old.day+' 天的'+A.slip(old),title:'去请'+pet(b)+'回来',note:Q.labels[old.work]+'早就不在了。'+pet(a)+'托'+dot(trip.courier)+'到'+Q.labels[trip.returnWard]+'，请'+pet(b)+'再做一回'+A.name(old.key)+'的活。'};
   return after?{caption:'新车上索',title:A.cars[b]+'装好啦',note:pet(b)+'造了车，'+pet(a)+'送来'+A.jobs[a]+'。两侧小吊坠分别是'+A.name(old.key)+'和'+A.name(fresh.key)+'。'}:
    {caption:'跟着'+dot(trip.courier)+'去赴约',title:'给老朋友捎一份礼',note:'第 '+old.day+' 天和第 '+fresh.day+' 天，'+pet(b)+'、'+pet(a)+'先后为'+Q.labels[old.work]+'接过单。今晚它们合做一辆'+A.cars[b]+'。'}
  }
  const name=A.name(trip.key),who=pet(trip.b),what=trip.into?Q.labels[trip.work]:'';
  if(trip.paper==='start')return after?{caption:'初次立约',title:'两条街成了搭档',note:A.route(trip.key)+'。四周里来往了三趟。这张初约单会留下来，八周内凑满八趟才会有旧铺。'}:
   {caption:'跟着'+dot(trip.courier)+'送件',title:'四周内第三趟',note:pet(trip.a)+'托'+dot(trip.courier)+'把'+Y.goods[Y.jobAt(w,trip.slot).prop]+'送到'+who+'家。明早就能立约。'};
  if(after)return {caption:'交接后的清晨',title:trip.gap?name+'重开了':trip.into?'模子到了'+who+'家':name+'动工了',
   note:trip.gap?what+'装上'+A.names[trip.work]+'，还把'+A.arches[trip.arch]+'修成了'+A.titles[trip.work]+'。桥心留着旧铺的小样。':trip.into?who+'让自己的'+A.jobs[trip.b]+'挂在'+name+'下。等下一户接过模子，它才会被换掉。':'第八批材料已经送到，木台要搭三天。第四天，'+name+'就能开门。'};
  return {caption:'跟着'+dot(trip.courier)+'送件',title:trip.gap?'停了 '+trip.gap+' 天，来新单了':trip.into?name+'借模':'第八批材料',
   note:pet(trip.a)+'托'+dot(trip.courier)+'把'+(trip.into?name+'的模子':Y.goods[Y.jobAt(w,trip.slot).prop])+'送到'+who+'家。'+
    (trip.gap?'明早，'+what+'会装上'+A.names[trip.work]+'。':trip.into?'这次请'+what+'帮忙。':'明早就能搭起'+name+'。')}
 }
 if(plain)return {caption:'同一天　/　收起旧街',title:'只看今天的岛面',note:'保留今天的地形、地标和小 dot，暂时收起旧铺、夜车、新桥栏和借来的徽章。试着切换另一段经历。'};
 if(d>A.year){
  const car=v.parade.at(-1),caption='第'+(d<=730?'二':'三')+'年　/　'+tag;
  if(A.thanks(car))return {caption,title:pet(car.a)+'回请'+pet(car.b),note:'第 '+car.old.day+' 天，'+pet(car.b)+'从'+Q.labels[car.old.work]+'给'+pet(car.old.b)+'送材料。旧单满了 '+Math.floor((car.fresh.day-car.old.day)/365)+' 年，'+pet(car.a)+'把供货的老街坊请上了夜车。'};
  if(car?.returnWard!=null){
   const verb=car.old.paper?(car.old.side===0?'送出':'收到')+(car.old.paper==='birth'?'开工材料':'第三批材料'):'借过模子';
   return {caption,title:pet(car.b)+'又回来了',note:'第 '+car.old.day+' 天，'+pet(car.b)+'在'+Q.labels[car.old.work]+verb+'。那条街已经消失，'+pet(car.a)+'循着旧单，在'+Q.labels[car.returnWard]+'找到了它。'}
  }
  return {caption,title:'旧街的日常',note:car?'这张周表已用了 '+age+' 天。选「夜车」翻看新旧两张单子，金色标记指向双旗夜车出发的日子。':'这张周表已用了 '+age+' 天。没有旧铺的新单，就让大家自在地过日子。'}
 }
 const title='崖下的旧街',piers=v.piers;
 const newOne=piers.find(p=>p.rescue?.day===d-1),born=piers.find(p=>p.birth.day===d-1);
 if(newOne)return {caption,title:A.name(newOne.key)+'重开了',note:'两家老搭档没能凑齐。'+Q.labels[newOne.rescue.work]+'赶来帮忙，给它装上'+A.names[newOne.rescue.work]+'。'};
 if(born)return {caption,title:'崖下新添一间铺',note:A.route(born.key)+'。第八批材料送到，'+A.name(born.key)+'开始搭架。'};
 let note;
 if(P.family==='同归'&&d>A.turn)note='白天写代码，晚上打游戏，已经 '+age+' 天了。试着换个先后顺序，看崖下谁接手了老铺。';
 else if(P.family==='同归')note='这段时间过着「'+tag+'」的日子。每段 56 天，到第 169 天，六座岛都会改成昼写夜游。';
 else if(P.family==='后起')note='先让书港长满三间铺，第 120 天换七周习惯。第 169 天起，所有人都改成昼写夜游。';
 else if(P.family==='插曲')note='平常白天写代码、晚上打游戏。只在第 166 至 168 天换作息，看看一时兴起能留下什么。';
 else if(P.family==='三周')note=d<=168?'每三周换一次作息。这段过的是「'+tag+'」，第 169 天起固定为昼写夜游。':'每三周换一次作息，八段走完后固定为昼写夜游。很快散去的街坊，也可能留下开工单。';
 else if(P.family==='自定')note='现在是「'+tag+'」的第 '+age+' 天。试养只用模拟日程，不改变常住岛。';
 else note=phase===7?'这一年留给苔林。没有邻街来往时，门前依然有小 dot 的日常，崖下不凭空造铺。':Q.cases.find(c=>c.id===phase)?.note||'同一张周表，反复过一年。';
 return {caption,title,note}
}
function book(id=0,start=365,sun=0,plain=0,slot=0,back=0){
 const P=selectable.find(c=>c.id===id)||selectable[0];
 let d=clamp(R(start)||1,1,3*A.year);
 const run=track(P,volume(d));
 let w=run.frame(d),sec=0,memo=null,time=0;
 const v=A.read(w);
 const match=e=>e.day===d&&e.slot===slot;
 let trip=slot===A.H?v.loan:slot===A.C?v.invite:run.arrivals.find(match)||run.starts.find(match);
 let pinned=!trip,after=false,done=false;
 if(!trip)back=0;
 function load(x){
  if(w.day!==x){T.release(w);d=x;w=run.frame(d)}
  time=0;memo=null
 }
 function jump(n){
  trip=null;after=false;back=0;done=false;load((volume(d)-1)*A.year+clamp(R(n)+1,1,A.year))
 }
 function begin(){pinned=false;if(d%A.year===0||done)jump(0);else if(after){trip=null;after=false;back=0}memo=null}
 function scene(){
  if(memo&&(!trip||after))return memo;
  const v=A.read(w);
  sec=trip&&!after?(trip.slot+.025+.915*clamp(time/12))*Y.period:after&&!trip?.old?9*3600+127:sun&&!after?15*3600+35*60+1:21*3600+122;
  return memo={annual:true,basin:true,overview:true,w,id:P.id,P,sec,sun,plain,k:(d-1)%A.year,total:A.year,volume:volume(d),
   trip,after,back,done,pinned,run,kind:['year',P.id,sun,plain,trip?.slot].join('-'),...note(P,w,v,trip,after,plain)}
 }
 function tick(dt){
  if(pinned||done)return;
  time+=dt;
  if(trip&&!after){
   if(time>=12){if(d<3*A.year){after=true;load(d+1)}pinned=true;memo=null}return
  }
  if(time<(run.changes.has(d)?2.3:1.16))return;
  const end=volume(d)*A.year;
  if(d===end){done=true;memo=null;return}
  let to=d+1;while(to<Math.min(end,d+7)&&!run.changes.has(to))to++;
  load(to)
 }
 return {scene,tick,jump,begin,seek(f){if(Number.isFinite(f)){jump(clamp(f)*364);pinned=true;memo=null}}}
}
function entry(hash){
 const m=/^#year(?:\/(\d+))?(?:\/(\d+))?(?:\/([01]))?$/.exec(hash);
 return 'year/'+[m?.[1]??0,m?.[2]??365,m?.[3]??0].join('/')
}
const ledger=Q.ledger;
Q.ledger=(w,f)=>{
 const q=ledger(w,f),v=A.read(w);if(!v||!q)return q;
 const log=[];
 const push=(e,label)=>{if(!e)return;const ref=A.ref(e);
  if(!log.some(m=>m.id===ref.id))log.push({...ref,label:'第 '+e.day+' 天 · '+label+' · '+pet(e.a)+' → '+pet(e.b)})
 };
 const latest=v.loan&&f.sec>=(A.H+.73)*Y.period?v.loan:v.letters.at(-1);
 const wagon=v.invite&&f.sec>=(A.C+.73)*Y.period?v.invite:v.parade.at(-1);
 if(wagon)push(wagon,A.cars[wagon.b]+(A.thanks(wagon)?' · 周年回请':wagon.returnWard!=null?' · 老街坊重逢':'邀约'));
 if(latest)push(latest,A.name(latest.key)+'借模');
 if(v.green&&f.sec>=(A.F+.73)*Y.period)push(v.green,'苔林捎苗');
 for(const p of v.piers){
  const name=A.name(p.key);push(p.birth,name+'开工');push(p.rescue,name+'重开');push(p.first,name+'初借');
  for(const e of p.guild)if(e)push(e,name+' · '+Q.labels[e.work]+'初访')
 }
 for(const e of v.letters.slice().reverse())push(e,A.name(e.key)+'借模');
 for(const e of v.parade.slice().reverse()){
  push(e,A.cars[e.b]+(A.thanks(e)?' · 周年回请':e.returnWard!=null?' · 老街坊重逢':'邀约'));
  if(e.returnWard!=null){push(e.old,A.name(e.key)+' · '+A.slip(e.old));push(e.fresh,A.name(e.key)+'新单')}
 }
 if(v.piers.length)q.body='崖下有 '+v.piers.length+' 间旧铺。'+(latest?'第 '+latest.day+' 天，'+pet(latest.b)+'借走了'+A.name(latest.key)+'的模子。':'')+q.body;
 q.list=log.concat(q.list.filter(o=>!log.some(e=>e.id===o.id)));return q
};
const hit=(x,y,f)=>{
 const car=f?.wagon;
 if(car&&Math.abs(x-car.x)<30&&Math.abs(y-car.y-24)<22)return {name:A.cars[car.car.b],note:pet(car.car.a)+'给'+pet(car.car.b)+'送'+A.jobs[car.car.a]+' · 点开回看',event:{...A.ref(car.car),archiveWard:true}};
 const arch=Y.geo?.arcades?.find(a=>Math.abs(x-a.x)<a.w&&y<a.y-7&&y>a.y-34);
 if(arch)return {name:A.titles[arch.e.work],note:'第 '+(arch.e.day+1)+' 天随'+A.name(arch.e.key)+'落成 · 点开回看',event:{...A.ref(arch.e),archiveWard:true}};
 const site=Y.geo?.piers?.find(s=>Math.abs(x-s.x)<42&&y>s.y-59&&y<s.y+21);
 if(!site)return;
 const p=site.p,ref=p.rescue||p.tales.at(-1)||p.birth;
 return {name:A.name(p.key),note:(p.rescue?Q.labels[p.rescue.work]+'重开':p.tales.length?'上次借模':'第一天')+' · 点开回看',
  event:{...A.ref(ref),archiveWard:true}}
};
Object.assign(A,{selectable,custom,track,book,entry,agenda,hit,volume});
})();
