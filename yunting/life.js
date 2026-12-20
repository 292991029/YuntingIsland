/* 只读项目内的虚拟周表。每户的身份不随日程改变。
 * 日演算负责因果，日内查询无副作用，刷新、跳时或换帧率都不会多送一次礼物。
 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,{hash,clamp,best,vec,copy,profiles,rank}=S;
const goods={
 post:'一封信',book:'一本小书',scope:'一张星图',boat:'一艘纸船',drum:'一面手鼓',
 organ:'一架小琴',print:'一枚木章',kite:'一只风筝',theatre:'一张影戏票',oven:'一块面包',
 sprout:'一盆花',honey:'一罐蜂蜜',chime:'一只风铃',cart:'一辆木车',prism:'一片棱镜',
 sun:'一盏橘灯',balloon:'一颗气球',pond:'一瓢水',crane:'一架绞盘',race:'一只发条蜗牛',puppet:'一副面具'
};
const jobs=[
 ['post',2,'折信','用尾巴压平信封','把信角折成一双小翅膀','折纸机','封信'],
 ['book',2,'装帧','趴在摊开的那页书上','挑一朵干花夹进书脊','缝书架','校样'],
 ['scope',0,'校星','追着镜筒漏出的小光斑','把最亮的那颗星标在图上','绘星仪','对星图'],
 ['boat',3,'试船','用尾鳍把船推向对岸','给船系上不会湿的信袋','水车','修船'],
 ['drum',5,'试钟','跟着钟声拍两下翅膀','把钟楼今天的节拍编成鼓点','报时器','调钟'],
 ['organ',4,'试音','抱着月牙等最后一个音','把旋律刻进一支小音管','八音盒','抄谱'],
 ['print',2,'归档','把散落的书签压成一叠','把名字刻成一枚木章','小印床','归档'],
 ['kite',3,'晒扇','把被风卷起的穗子叼回来','用晾干的扇面扎一只风筝','绞线轴','描扇面'],
 ['theatre',5,'放映','听见开拍就把场记板合上','把这一幕印成小小的影戏票','放映机','洗照片'],
 ['oven',6,'烤麦','把第一粒面包屑留给访客','在新烤的面包上压一朵麦穗','面包炉','醒面'],
 ['sprout',6,'理线','钻进毛线篮只露出两只耳朵','用多出来的棉线裹住花盆','织机','绕线'],
 ['honey',3,'采风','把海螺里的风声带回家','在蜂蜜罐上贴一张海岸小报','印报机','收稿'],
 ['chime',1,'拨珠','听见一声算盘响就点一下头','拿一颗旧算珠当风铃的锤子','小算盘','核账']
];
const shifts=['替晚归的邻居留一盏灯','把梦写进小纸袋','收回桥边的风灯','听水车数到天亮','替早班捎口信','抖落窗沿的露水','给门前的小花浇水','交换第一炉早餐','送出今天的礼物','到隔壁学一门手艺','修补用旧的器具','把小样送去会馆','分一块刚烤好的面包','给午睡的邻居留一张便条','把零件带去桥头试装','约朋友来听一首短曲','把新发现送往报亭','给快收工的邻居带点心','把惦记了好久的回礼送出去','在广场换一张影戏票','帮晚班调一调灯','把借来的东西还回去','给夜班送一小罐蜜','把路上最后一封信送到'];
const weather=['晴','薄雾','风起','澄明','雨后','云阴','微风'];
const favorites=[['prism','sun','scope'],['cart','crane','race'],['book','post','print'],['boat','kite','scope'],['organ','drum','chime'],['theatre','balloon','puppet'],['sprout','honey','pond']];
const signNames=['晶片','机巧','书页','航标','风铃','彩旗','花圃'];
const shiftGoods=['sun','post','chime','boat','post','pond','sprout','oven',null,null,'crane',null,'oven','book','cart','organ','print','honey',null,'theatre','sun',null,'honey','post'];
const gateOf=[13,13,13,14,14,15,15];
const period=180,perHour=3600/period,daySeconds=86400;
const hhmm=sec=>[Math.floor(sec/3600)%24,Math.floor(sec/60)%60].map(n=>String(n).padStart(2,'0')).join(':');
function choose(seed,n,items,weight){
 let list=items.map((id,i)=>[id,Math.max(0,weight(id,i))]);let v=hash(seed,n,381)/4294967296*S.sum(list.map(q=>q[1]));
 for(let [id,w] of list)if((v-=w)<0)return id;
 return items[0];
}
const all=vec(i=>i,13);
function profileOf(id,day){
 if(id===-1)id=[0,1,3,4,6,5,7][Math.floor((day-1)/8)%7];
 if(Number.isInteger(id)&&profiles[id])return profiles[id].week;
 if(S.validWeek(id))return copy(id);
 throw new RangeError('请选择模拟习惯或一周四时段的活动表')
}
function create(seed=217,profile=0){
 profileOf(profile,1);
 return {version:1,seed:seed>>>0,day:0,profile:copy(profile),plans:[{week:profileOf(profile,1)}],
  raw:vec(),base:vec(),recent:vec(),habit:vec(),link:vec(()=>vec()),culture:vec(()=>1/7),history:[],
  people:jobs.map(j=>({skill:j[1]})),lots:[],friend:all.map(()=>all.map(()=>0)),pending:[],events:[],archive:[],
  yards:all.map(()=>null),paths:[],garden:[],handwork:all.map(i=>({art:jobs[i][1],level:0})),firsts:vec(),stats:{sent:0,returned:0},milestone:0};
}
function plan(w,id){profileOf(id,w.day+1);w.profile=copy(id)}
// 水印只认第一次到达花盆的门厅。记下日期和信件号，旧信滚出 60 封后仍能从周表复原。
function tend(item,e){
 if(!item||item.b!==e.b||e.day<=item.day||e.visit)return;
 const gate=gateOf[e.courier];item.stamps??=[];item.water??=[];
 if(item.stamps.includes(gate))return;
 item.stamps.push(gate);item.water.push({day:e.day,id:e.id,gate})
}
function finish(w){
 for(const e of w.events){
  const {a,b,returning}=e;
  w.friend[a][b]=w.friend[b][a]=Math.min(16,w.friend[a][b]+(returning?2:1));
  w.yards[b]=e;w.archive.unshift(e);
  if(returning){
   w.stats.returned++;
   w.garden.push({i:b,style:e.style,day:w.day,source:e.source.day,id:e.id});if(w.garden.length>18)w.garden.shift();
   if(w.stats.returned%7===0)w.milestone=w.day
  }else{w.pending.push({...e});w.stats.sent++}
 }
 w.archive.length=Math.min(60,w.archive.length);
 for(let i of all){const j=w.handwork[i];if(j.progress>=1){
  j.level=j.next===j.art?Math.min(3,j.level+1):1;j.art=j.next;j.progress=0
 }}
}
function oneDay(w){
 if(w.day)finish(w);
 const d=++w.day,seed=w.seed,salt=hash(seed,d);
 const week=profileOf(w.profile,d);w.plans[0].week=week;w.today=week[S.turn(d)].slice();w.applied=copy(w.profile);
 S.sense(w);S.biome(w);
 const [k,k2]=rank(w.culture),[u,v]=rank(w.link[k]);
 w.accent=w.link[k][u]>.029?u:k2;
 w.style=S.bio(w).ground;
 Y.terrain?.day(w);
 w.weather=weather[hash(seed,d,71,pickStyle(w))%weather.length];
 w.watch=[2,5,3,6,11,12,0][(d+seed)%7];
 const choices=rank(w.recent),aura=choices[0],newest=best(w.change);
 w.workType=w.change[newest]>.27?newest:(d%4?pickStyle(w):aura);
 w.firsts[w.workType]++;w.paths.push(w.workType);if(w.paths.length>13)w.paths.shift();
 for(const i of all){
  let j=w.handwork[i],art=Y.quarters?S.bio(w).relief.blocks.cells[Y.quarters.cellOf(i)].kind:S.bio(w).soil[i%11];
  if(art===7)continue;
  if(j.next!==art){j.next=art;j.progress=0}
  j.progress=Math.min(1,j.progress+.16+(hash(seed,i,d)%12)*.013+(jobs[i][1]===art?.14:0))
 }
 // 戏票夹着一颗花籽。长过八个节气，收过两处不同入口捎来的水，再等露天影戏。
 // 连续两个场次不宜露天演出，下一场便搬到室内。可以在没有任何活动输入时自然完成。
 const due=[],later=[];
 for(const item of w.pending){
  if(item.prop!=='theatre'){(item.due<=d?due:later).push(item);continue}
  let age=d-item.day;
  for(const e of w.events)tend(item,e);
  const show=d%12===3,clear=w.weather!=='薄雾'&&w.weather!=='云阴';
  if(show&&age>=48&&((item.stamps?.length||0)>=2||age>=72)&&(clear||age>=72))due.push(item);
  else later.push(item)
 }
 w.pending=later;
 let busy=new Set(due.flatMap(e=>[e.a,e.b]));
 // 13 天每家都轮到一次发起邀约。收件人的手艺、最近的习惯和前几次往来共同决定去向。
 let a=(d*5+Math.floor((d-1)/13)*3+seed%13)%13;
 const possible=all.filter(i=>i!==a);
 let dest=choose(salt,21,possible,i=>{
  const skill=jobs[i][1];
  const weight=1+3*w.culture[skill]+w.link[jobs[a][1]][skill]*10+(i===a?0:w.friend[a][i]*.15);
  const recent=w.archive.slice(0,7).some(e=>e.b===i);
  return weight*(recent?.15:1)*(busy.has(i)?.28:1)
 });
 let tag=jobs[a][0];
 const next=2+(hash(seed,d,a,dest)%8);
 let give={id:'S'+d,a,b:dest,day:d,style:w.workType,prop:tag,courier:hash(seed,d,99)%7,
  due:tag==='theatre'?null:d+next,slot:8*perHour+4,returning:false};
 w.events=[give];
 // 回信带着头一件东西的日期与寄件人。每个回合最多一件，避免冲突。
 due.sort((x,y)=>x.day-y.day);
 due.forEach((e,i)=>{
  let a=e.b,b=e.a,style=jobs[a][1],prop=jobs[a][0];
  if(e.prop==='theatre'){prop='sprout';style=6}
  w.events.push({id:'R'+e.day,a,b,style,day:d,prop,slot:18*perHour+10+i,courier:e.courier,returning:true,
   source:{day:e.day,id:e.id,prop:e.prop,style:e.style,a:e.a,b:e.b,stamps:e.stamps||[],...(e.water?.length?{water:e.water}:{})}})
 });
 w.feature=w.events[1]||give;
 Y.newCustoms(w);
 Y.friends?.dawn(w);
 return w;
}
function pickStyle(w){
 return choose(hash(w.seed,w.day),701,vec(i=>i),i=>.01+w.culture[i]*1.4+w.recent[i]*.8+w.change[i]*.7)
}
function advance(w,steps=1){if(!Number.isSafeInteger(steps)||steps<0||steps>500000)throw Error('超出演算日范围');for(let i=0;i<steps;i++)oneDay(w);return w}
function world({seed=217,day=14,profile=0}={}){return advance(create(seed,profile),Math.max(1,day))}
function eventsNow(w,sec){
 const yards=w.yards.slice(),garden=w.garden.slice(),archive=w.archive.slice();
 let returned=w.stats.returned,sent=w.stats.sent;
 for(const e of w.events)if(sec>=(e.slot+.675)*period){
  yards[e.b]=e;archive.unshift(e);
  if(e.returning){returned++;garden.push({i:e.b,style:e.style,day:w.day,source:e.source.day,id:e.id})}else sent++;
 }
 return {yards,garden:garden.slice(-18),archive:archive.slice(0,60),returned,sent}
}
function jobAt(w,s){
 const event=w.events.find(e=>e.slot===s);
 if(event)return event;
 const project=Y.projectEvent(w,s);if(project)return project;
 const personal=Y.callOn(w,s);if(personal)return personal;
 const parcel=Y.quarters?.errand(w,s);if(parcel)return parcel;
 const h=Math.floor(s/perHour),sub=s%perHour,z=hash(w.seed,w.day,s);
 const courier=z%7;
 const rare=h<5||h===23;
 const sample=Y.sampleAt(w,h),skills=jobs.map(j=>j[1]);
 const skill=sub%4===0&&sample.bg?4:sub%3===0?sample.k:(hash(z,2)%4?w.workType:w.accent);
 const weighted=all.filter(i=>skills[i]===skill);
 let a=weighted.length&&sub%3===0?weighted[z%weighted.length]:(s*5+w.day*3)%13;
 let b=(a+1+(hash(z,3)%12))%13;
 if(rare){a=w.watch;b=[2,5,3,6,11,12,0].filter(i=>i!==a)[z%6]}
 let prop;
 if(!rare&&sub%3===1)prop=jobs[a][0];
 else if(!rare&&sub%3===0)prop=favorites[skill][z%3];
 else prop=shiftGoods[h]||favorites[skill][z%3];
 const local=rare?(sub%5!==0):(sub%4===3);
 return {day:w.day,id:'V'+w.day+'.'+s,a,b,slot:s,courier,style:skill,prop,local,watch:rare&&local,returning:false,shift:shifts[h],visit:true}
}
function describe(e,people,visitors,phase='after'){
 if(e.personal)return Y.friendshipText(e,people,phase);
 const A=people[e.a].pet.name,B=people[e.b].pet.name,V=visitors[e.courier].name;
 const product=goods[e.prop],origin=e.returning?e.source:null;
 if(e.project!=null)return Y.projectText(e,people,visitors,phase);
 let note=origin?(e.day-origin.day)+' 天前，'+B+'送给'+A+goods[origin.prop]+'。':e.visit?e.shift+'。':jobs[e.a][4]+'。';
 if(origin?.prop==='theatre')note=(e.day-origin.day)+' 天前，'+B+'送去一张影戏票。夹在票里的花籽开了。';
 if(e.watch)return {title:A+'在值夜',note:e.shift+'。'};
 if(e.local)return {title:A+'在家门口'+jobs[e.a][2],note:jobs[e.a][3]+'。'};
 if(phase==='start')return {title:V+'出门，去找'+A,note};
 if(phase==='pickup')return {title:A+'把'+product+'交给'+V,note};
 if(phase==='giving')return {title:V+'把'+product+'递给'+B,note};
 if(phase==='road')return {title:V+'正给'+B+'送'+product,note};
 return {title:B+(e.returning?'收到'+A+'回赠的'+product:'收下'+A+'送来的'+product),note};
}
Object.assign(Y,{goods,jobs,hhmm,shifts,gateOf,period,perHour,daySeconds,favorites,signNames,world,create,plan,advance,jobAt,eventsNow,describe,profileOf,tend});
})();
