/* 独立试养册。单日快照来自顺序日历，换周表不会动常住岛。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,Q=Y.quarters,T=Y.terrain,{R,F,clamp}=S;
const length=84,retire=19,custom=20,scatter=21,burst=22;
// 两份实际按周更替的日历。总量、星期分布、首尾日期、每天的其他活动全部相同。
const weeksFor=visits=>Array.from({length:length/7},(_,i)=>Q.none.map((row,j)=>{
 const a=row.slice();if(visits.includes(i*7+j+1))a[2]='bl';return a
}));
const irregular=[
 [scatter,'想起来就建模','从第 13 天到第 53 天，不定期拿出十二个傍晚建模。',[13,15,16,21,24,27,32,36,42,45,51,53]],
 [burst,'两次赶项目','第 13 到 18 天、第 48 到 53 天，各拿出六个傍晚建模。',[13,14,15,16,17,18,48,49,50,51,52,53]]
].map(([id,name,note,visits])=>{
 const weeks=weeksFor(visits);
 return {id,name,note,visits,weeks,week:weeks[0]}
});
const presets=Q.cases.concat([{id:retire,name:'后来收起了 Blender',note:'第 44 天起停止建模。编程和游戏仍在原来的时段。',week:Q.main}],irregular);
function track(id,seed=217,until=length,week=null,weeks=null){
 const calendar=id===custom?weeks:irregular.find(c=>c.id===id)?.weeks;
 if(calendar&&(!Array.isArray(calendar)||calendar.length!==length/7||!calendar.every(w=>S.validWeek(w))))throw Error('试养需要十二周完整的日历');
 const profile=calendar?calendar[0]:id===retire?12:id===custom?week:id;
 const w=Y.create(seed,profile),frames=[];
 for(let day=1;day<=until;day++){
  if(day===44&&id===retire)Y.plan(w,14);
  if(calendar&&day>1&&day%7===1)Y.plan(w,calendar[F((day-1)/7)]||Q.none);
  Y.advance(w);
  const frame=S.copy(w);frame.weather='晴';frames.push(frame)
 }
 return frames
}
const saved=new Map();
function series(id){
 const key=id===custom?JSON.stringify(Q.customWeeks||Q.customWeek):id;
 if(!saved.has(key)){
  const frames=track(id,217,length,Q.customWeek,Q.customWeeks);
  if(saved.size>=2)saved.delete(saved.keys().next().value);
  saved.set(key,frames)
 }
 return saved.get(key)
}
function brief(w){
 const z=T.map(w),b=z.field.b,m=b.works,groups=z.areas.filter(a=>a.k!==7),row=Q.count(b);
 return {day:w.day,groups,row,gear:m.gear,panes:m.panes.length,order:m.delivery,
  title:z.link?.title||'',crafts:z.wonders.map(o=>[o.k,o.name,o.x,o.y,o.step]),job:z.fairWork,bridge:z.bridgeKinds}
}
function position(group){
 if(!group)return '';
 const {x,y}=group;
 const a=x<1?'西':x>2?'东':'',b=y<.8?'北':y>2.05?'南':'';
 return a+b||(x<1.5?'西岸':'东岸')
}
function note(id,w,sec){
 const z=T.map(w),b=z.field.b,m=b.works,q=brief(w);
 const d=w.day,caption=presets.find(x=>x.id===id)?.name||'自定周表';
 const stamp=k=>q.groups.find(a=>a.k===k),title=k=>z.wonders.find(m=>m.k===k)?.name||Q.labels[k];
 const people=globalThis.neighborhood?.households;
 const ret={caption,title:'同一块浮岩',note:'一条河、三座桥和十六个门牌。今天的四段习惯，正开始影响附近的土地。',focus:7,q};
 function say(focus,headline,text){return {...ret,title:headline,note:text,focus}}
 if(!q.groups.length)return ret;
 if(id===scatter||id===burst){
  const sand=m.sand,left=q.row[0],how=id===scatter?'散在 41 天里。':'分成两次，各连续六天。';
  if(q.order){
   const [,date,a,k]=q.order;
   const box=sand.shipments.find(r=>r[3]===date);
   const sender=people?.[a].pet.name||'磨坊',to=people?.[k].pet.name||'夜市';
   const origin=box?'第 '+box.slice(0,3).join('、')+' 天存的晶砂，昨天才磨好。':'昨天赶在夜市开张前磨好了这片棱镜。';
   return say(5,'第 '+(q.panes+1)+' 片棱镜',origin+(sec>=(313+.73)*Y.period?to+'已经收好，明早装窗。':sender+'托人捎给'+to+'。'))
  }
  if(!left&&d>53)return say(5,'还亮着 '+q.panes+' 扇彩窗','山上的门牌已全部转行。十二个建模的傍晚，'+how+'夜市里还留着 '+q.panes+' 扇彩窗。');
  if(sand.grind)return say(0,'磨坊开匣了','第 '+sand.grind.join('、')+' 天留下的晶砂，今天终于有地方磨了。明天再请信使送下山。');
  if(!left&&sand.boxes.length)return say(5,'夜市代存了 '+sand.boxes.length+' 匣','山上还没开磨坊。七天里攒够三份晶砂，摊主就封一匣，留在灯轮底下等两周。');
  if(!left&&sand.loose.length)return say(5,'灯轮下的晶砂','集市上攒下的晶砂还剩 '+sand.loose.length+' 份。七天里凑齐三份就能封匣，等磨坊开张。');
  if(d<13)return say(5,'同样的十二个傍晚','白天写代码，晚上逛夜市。第 13 天才开始建模，十二次'+how);
  if(!left)return say(5,q.panes?'又开始赶工了':'今晚开始建模',q.panes?'上一拨磨坊刚散去，第二趟活儿就来了。上次留下的 '+q.panes+' 扇彩窗还在。':'山坡还没形成。摊主们商量着，先用灯轮底下的空地寄存晶砂。');
  if(d>53)return say(0,'山上还剩 '+left+' 个门牌','上次建模在第 53 天，已经过了 '+(d-53)+' 天。现在还有 '+left+' 个门牌保留着磨坊的手艺。');
  return say(q.panes===8?5:0,'磨坊与夜市','十二个建模的傍晚，'+how+'山坡有 '+left+' 个门牌，灯轮装好了 '+q.panes+' 扇彩窗。')
 }
 if(id===retire&&d>43){
  if(q.row[0])return say(0,q.row[0]===1?'最后一家磨坊':'山坡停工了','第 44 天起，建模时段改成休息。晶棱坡还剩 '+q.row[0]+' 个门牌，已经过去 '+(d-43)+' 天。');
  return say(5,'八扇窗都还在','晶棱坡已经散了。看看灯轮上的八扇彩窗，最后一扇是第 '+(m.panes.at(-1)?.[1]+1)+' 天装上去的。')
 }
 if(id===Q.weekly){
  if(!q.row[0])return say(5,'每周只留一个午后','只有周六午后做建模。山坡还没分到门牌，铜轮街和夜市先忙起来了。');
  if(!q.panes&&!q.order)return say(0,'一户人的晶棱坡','第四周，东北角终于有了一家磨坊。周六磨完的晶片，周日才送到市集。');
  if(q.panes===8)return say(5,'慢了五周的灯轮','只有一户磨坊，一周只送一片。第 '+(m.panes[7][1]+1)+' 天，八扇彩窗终于都装好了。');
  if(!q.order)return say(5,'还差 '+(8-q.panes)+' 扇窗','每周只磨一片棱镜。屋主把装好彩窗的吊舱留在灯轮上，下周还会等到一片。')
 }
 if(id===12||id===retire||id===14||id===Q.weekly){
  if(d<8||(!q.row[0]&&id!==14))return say(5,'工坊旁的小摊','早午写脚本，晚上玩游戏。工坊铺出铜轨，另一边的摊主开始搭起转轮木架。');
  if(id===14&&q.job>=2)return say(5,'只有铜轮和暖灯','用同样的时间写代码和打游戏，把两段建模留空。对岸依然有灯轮，八只吊舱都用铜窗。');
  if(!q.gear&&id===14)return say(5,'空出来的山坡','这一组没有建模。北边空出的地块，留给了铜轮街和灯彩市。');
  if(!q.gear)return say(0,'第一处晶棱坡','每周三傍晚、周六午后各做一回建模。第 '+d+' 天，北坡已有 '+q.row[0]+' 个门牌开始磨晶片。');
  if(q.order){
   const [,day,from,to]=q.order;
   const a=people?.[from].pet.name||'山上的小dot',c=people?.[to].pet.name||'夜市的小dot';
   const lead=q.panes===0&&id!==Q.weekly?'昨天写完代码，做了会儿建模，晚上又去玩游戏。':'昨天建模后又玩了游戏。';
   return say(5,'第 '+(q.panes+1)+' 片棱镜',lead+(sec>=(313+.675)*Y.period?c+'收到了'+a+'的晶片，明早装上吊舱。':a+'托信使把晶片捎给夜市的'+c+'。'))
  }
  if(q.panes===8)return say(5,'夜市有了折光灯轮','灯彩市搭的轮子、铜轮街做的齿轮，加上山坡一片片送来的八扇彩窗。夜里，三条街的手艺一起亮起来。');
  if(!q.panes)return say(5,'第一圈发条','铜轮街送来齿轮，灯彩市的木架转了起来。山上的小dot正在琢磨，怎样让吊舱透出彩光。');
  return say(q.panes%2===0?5:0,'装好 '+q.panes+' 扇彩窗','白天写代码，晚上打游戏。每逢先做建模再去夜市，隔天就有信使上山取一片棱镜。')
 }
 if(id===13){
  if(d<16)return say(5,'把夜市搬到清晨','每天四个时段完全倒过来，使用总量不变。早起玩游戏的人把摊位挪到了西边。');
  return say(5,'西岸的早班花车','游戏在前，编程在后。戏班先扎好彩棚，再请工坊装上车轮。对岸的晶棱坡依旧在。')
 }
 if(id===15){
  if(d<16)return say(2,'从书桌出发','清早写作、午后查阅、夜里听歌。樱纸巷先有了粉红的树梢。');
  if(z.craft.paper<3)return say(3,'用书页裁帆','书阁已经往港口寄了 '+m.stock[2][3]+' 趟书。船长舍不得摘下书签，索性让它留在帆上。');
  return say(d%10<5?3:4,'海风来翻书','书阁把纸页折成小帆，捎去港口。水手又给弦月台送来海螺，琴管下多了一排起伏的小浪。')
 }
 if(id===16){
  if(d<14)return say(0,'音乐陪着建模','塑形、配乐和剪辑在工作日反复相遇。晶石留在北侧，音管沿山脚排开。');
  if(z.craft.glass<3)return say(6,'双休日长出了苔林','周末整天休息。第十四天，西南角有了第一片苔林，水车还在搭架子。');
  return say(d%12<6?4:6,'琴声下的苔林','山上的晶石被磨成七根琴管。南边的水车转了一圈，水晶琴正好奏到下一节。')
 }
 if(id===17){
  if(d<16)return say(3,'资料随船靠岸','工作日来往于脚本和网页之间，工坊和港埠先站住了脚。');
  if(!z.craft.sail)return say(1,'周末才开的市集','工作日码头把帆布捎给工坊，绞车有了风叶。两天的游戏也攒出了一小片彩棚。');
  return say(5,z.craft.sail===3?'小船也能上天':'码头送来一面帆','只有周末，水手才往灯彩市送帆。'+(z.craft.sail===3?'第 71 天，四只吊舱都改成了小帆船。':'第 '+m.stock[3][5]+' 批帆装好了，看看转轮上多了几只小船。'))
 }
 if(q.order){
  const [,date,a,k]=q.order,box=m.sand.shipments.find(r=>r[3]===date);
  const source=box?'第 '+box.slice(0,3).join('、')+' 天的晶砂，昨天磨成了一片。':'昨天磨好的晶片，明早就能装上窗。';
  return say(5,'第 '+(q.panes+1)+' 片棱镜',source+(people?.[a].pet.name||'磨坊')+'托人捎给'+(people?.[k].pet.name||'夜市')+'。')
 }
 if(m.sand.grind)return say(0,'磨坊开匣了','今天磨的是第 '+m.sand.grind.join('、')+' 天寄存的晶砂。');
 if(m.sand.boxes.length&&q.row[5])return say(5,'灯轮下的小匣子','摊主代存了 '+m.sand.boxes.length+' 匣晶砂，等山坡上有人手再开工。');
 if(q.panes&&!q.row[0]&&q.row[5]&&z.fairWork>=2)return say(5,'磨坊留下的彩窗','晶棱坡已经散了，灯轮上依旧有 '+q.panes+' 扇彩窗。');
 const lead=q.groups[0];
 if(z.link)return say(z.link.k,z.link.title,z.link.story);
 return say(lead.k,title(lead.k),position(lead)+'的'+lead.label+'已经有 '+lead.members.length+' 个门牌。这一周里最常见的时段是'+['清晨','午后','傍晚','夜里'][lead.slot]+'。')
}
function book(id=12,start=18,clock=0){
 if(!presets.some(a=>a.id===id)&&!(id===custom&&S.validWeek(Q.customWeek)))id=12;
 const frames=series(id);let k=clamp(R(start||1)-1,0,length-1),t=0,done=false,memo=null;
 if(![0,1,2,3].includes(clock))clock=0;
 function jump(n){
  const target=clamp(R(n),0,length-1);
  if(target!==k)T.release(frames[k]);
  k=target;done=false;t=0;memo=null
 }
 const glassRun=clock===3&&frames.some(w=>T.read(w).blocks.works.delivery);
 function tempo(){
  const b=T.read(frames[k]).blocks,m=b.works;
  const coop=clock===3&&!glassRun&&!!m.night;
  const chase=coop||!!m.delivery&&(clock===3||!clock&&(m.panes.length===0||m.panes.length===7));
  const night=clock===2||!clock&&((m.panes.length===8&&k%12>=5)||k===42||k>=80||k===20||k===27);
  const span=chase?11:k===0?2:k===42||k===66||k===83?3.8:k%7===6?1.42:.84;
  const sec=chase?((coop?387:313)+.02+.93*clamp(t/span))*Y.period:night?21*3600+78:15*3600+34*60+26;
  return {span,sec,chase,coop}
 }
 function scene(){
  const {sec,chase,coop}=tempo();
  if(memo&&!chase)return memo;
  const w=frames[k];
  const text=note(id,w,sec);
  if(coop){
   const e=Y.jobAt(w,387),[a,b]=T.read(w).blocks.works.night;
   const count=T.read(w).blocks.works.stock[a][b];
   text.title=e.districtJob;text.note=Q.labels[a]+'给'+Q.labels[b]+'送第 '+(count+1)+' 批材料。今晚送的是'+Y.goods[e.prop]+'，天亮才动工。'
  }
  return memo={wards:true,basin:true,overview:true,w,k,sec,total:length,done,clock,chase,coop,id,kind:'wards-'+id+'-'+clock,...text}
 }
 return {scene,jump,tick(dt){
  if(done)return;
  t+=dt;const {span,chase}=tempo();if(t<span)return;
  if(k===length-1){done=true;memo=null}else jump(k+1)
 },seek(f){if(Number.isFinite(f))jump(clamp(f)*(length-1))}}
}
function entry(hash){
 const m=/^#wards\/(\d+)\/(\d+)(?:\/(\d+))?$/.exec(hash);
 return m?'wards/'+[m[1],m[2],m[3]||0].join('/'):'wards/12/18/0'
}
// 常住岛只列已经送到的东西。回放从常住岛自己的周表和岛历恢复那天的桥与门牌。
function ledger(w,f){
 const z=T.map(w),b=z.field?.b,m=b?.works;
 if(!m)return null;
 const pet=i=>neighborhood.households[i].pet.name;
 const recent=m.delivery&&f.sec>=(313+.73)*Y.period?m.delivery:null;
 const panes=recent?[...m.panes,recent]:m.panes;
 const latest=panes.at(-1),list=[];
 const nightDone=m.night&&f.sec>=(387+.73)*Y.period;
 const trip=nightDone?m.night:m.yesterday;
 const status=z.areas.map(a=>a.label+' '+a.members.length).join('　');
 const news=[];
 const changed=b.cells.filter(c=>c.kind!==7&&c.age<=3);
 if(changed.length){
  const c=changed[0],who=petOfPlot(b.cells.indexOf(c));
  news.push(who+'的门牌'+(c.was===7?'归到':'从'+Q.labels[c.was]+'换到')+Q.labels[c.kind]+'，已经第 '+c.age+' 天。')
 }
 function petOfPlot(i){
  const n=T.order[i];return n<13?pet(n):neighborhood.scene.entrances[n-13].title
 }
 if(m.sand?.grind)news.push('磨坊正在加工第 '+m.sand.grind.join('、')+' 天攒下的晶砂。');
 if(m.sand?.boxes.length)news.push('灯轮下还寄存着 '+m.sand.boxes.length+' 匣晶砂。');
 if(latest){
  const [,d,a,k]=latest;
  if(recent)news.push(pet(a)+'送来的晶片在'+pet(k)+'家门口过夜。');
  else news.push('第 '+(d+1)+' 天装上第 '+panes.length+' 扇彩窗，棱镜来自'+pet(a)+'。');
  if(!Q.count(b)[0]&&z.fairWork===3)news.push('晶棱坡已散，灯轮还在。')
 }else if(m.gear&&z.fairWork>=2)news.push('第 '+m.gear+' 天，夜市装上了铜轮街做的齿轮。');
 if(trip){
  const [a,k,i,j]=trip,day=nightDone?w.day:w.day-1;
  news.push((nightDone?'今晚':'昨晚')+'，'+pet(i)+'把'+Q.labels[a]+'的材料捎给了'+Q.labels[k]+'的'+pet(j)+'。');
  list.push({label:'第 '+day+' 天 · '+Q.labels[a]+' → '+Q.labels[k],day,slot:387,id:'N'+day})
 }
 for(let j=panes.length-1;j>=0;j--){
  const [,d,a,k]=panes[j];
  const box=m.sand?.shipments.some(r=>r[3]===d);
  list.push({label:'第 '+d+' 天 · 第 '+(j+1)+' 片 · '+pet(a)+' → '+pet(k)+(box?' · 寄砂':''),day:d,slot:313,id:'G'+d})
 }
 return {status,body:news.join('')||'十六个门牌的手艺会慢慢变化。附近的山坡、桥灯和小径也会跟着变。',list}
}
function recall(sim,ref){
 const w=sim.rewind(ref.day),e=Y.jobAt(w,ref.slot);
 if(!e.districtJob||e.id!==ref.id)throw Error('街区来往记录与岛历不一致');
 const pet=i=>neighborhood.households[i].pet.name,dot=neighborhood.scene.dots[e.courier].name;
 const raw=ref.slot===313&&T.read(w).blocks.works.sand?.shipments.find(r=>r[3]===w.day);
 const note='第 '+w.day+' 天，'+pet(e.a)+'请'+dot+'把'+Y.goods[e.prop]+'送到'+pet(e.b)+'家。'+(raw?'它来自第 '+raw.slice(0,3).join('、')+' 天寄存的晶砂。':'');
 return {w,e,title:e.districtJob,note,from:.041,to:.908,duration:13}
}
Object.assign(Q,{length,presets,custom,retire,scatter,burst,weeksFor,irregular,series,position,track,brief,note,book,entry,ledger,recall});
})();
