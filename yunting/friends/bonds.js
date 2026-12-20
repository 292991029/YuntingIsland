/* 每天只在换日结算一次交情。当天的预约是纯数据，回看与点按不会让故事抢跑。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,Q=Y.quarters,{hash,clamp}=S;
const F=Y.friends={};
Q.folder='YuntingFriends';Q.title='云汀岛·一起去串门';
// 常去的时刻，社交主动性，偏爱的街坊手艺，性格，赴约时带的小物。
const traits=[
 [9, .88,2,'爱替别人捎话','post','信纸还有半面空着。','留给下一位写吧！','折一只信封鸟'],
 [16,.43,6,'慢热，喜欢旧书和干花','book','你听，这页有风声。','原来夹着一朵春天。','翻开夹花的那页'],
 [22,.64,0,'越到夜里越精神','scope','昨夜多了颗星。','给它起个小名吧。','朝你眨眨眼'],
 [6, .66,3,'先去水边探路','boat','小船跑在我们前面了。','桥下等它！','放出一只纸船'],
 [18,.98,5,'很会起哄，常抢一拍','drum','谁敢再快一拍？','我来敲最后一下！','敲两下小鼓'],
 [21,.39,4,'愿意等到最后一个尾音','organ','先别动，听。','风也会唱这一句。','弹一小节月光'],
 [11,.47,2,'会把每次见面记好','print','差一个印就集齐了。','这次用我的！','盖一枚小印'],
 [7, .81,3,'看见风就想出门','kite','今天的风够两个人用。','放线，我接着。','扬起扇面'],
 [19,.91,5,'喜欢拍下朋友的怪表情','theatre','这回谁都别眨眼。','咔嚓！又慢了一拍。','按下快门'],
 [5, .84,6,'习惯多烤一份早餐','oven','还热着，掰一半？','最脆的边留给你。','分一块小面包'],
 [14,.46,6,'喜欢坐在熟人身边','sprout','线头藏到哪儿了？','缠在耳朵上啦。','抖开粉色线团'],
 [17,.93,3,'总能带回港口的新消息','honey','海边来了一位新客人。','快讲，我带了蜜。','举起海螺听潮'],
 [12,.55,1,'爱数脚步和回声','chime','桥上一共几步？','再走一遍就知道了。','晃响算珠风铃']
].map(([hour,bold,like,nature,prop,ask,answer,tap],i)=>({i,hour,bold,like,nature,prop,ask,answer,tap}));
const ids=traits.map(x=>x.i),types=['walk','visit','circle','duet'];
const gatherings=[
 ['野餐垫上的最后一块','oven','谁拿走了最后一块？','看那一圈面包屑！','就在小家伙脚边。','再分成四份吧。'],
 ['一颗星的名字','scope','这颗星还没有名字。','叫它小汤圆？','它自己在点头！','星图上盖个印。'],
 ['一人唱一小句','organ','我来起个头。','轮到你啦。','少了一拍？','小家伙给补上了。'],
 ['围炉讲故事','sun','从前有一座小岛……','岛上还有座小岛？','最小的那座呢？','藏进了灯里。'],
 ['风把信吹开了','post','这封信写给谁？','收件人写着「今天」。','那我们都能拆吧。','一人读一行！'],
 ['合照倒数三秒','theatre','往中间靠一靠。','一，二……','等一下，还差一只！','好，这回都在了。'],
 ['花盆里藏着什么','sprout','花盆里动了一下。','新芽？','像两只耳朵。','原来躲在这里！']
];
const key=(i,j)=>Math.min(i,j)*13+Math.max(i,j);
const pair=(s,i,j)=>s?.edges?.[key(i,j)];
const rank=e=>!e?.days?0:e.days<3||e.heat<.79?1:e.heat<2.2?2:e.heat<4.6||e.days<10?3:4;
const names=['初见','点头之交','旧识','常来常往','老搭档'];
const dice=(n,a,b)=>hash(n,a,b)/4294967296;
function choose(pool,weight,n){
 let total=0;const acc=pool.map(i=>total+=weight(i)),p=dice(n,478,91)*total;
 return pool[acc.findIndex(v=>v>p)]??pool.at(-1)
}
function empty(){return {version:1,day:0,edges:{},appointments:[],promises:[],album:[],hosted:Array(13).fill(0)}}
function settle(s,day){
 for(const e of Object.values(s.edges))e.heat*=.885;
 for(const a of s.appointments){
  const {who,slot,kind,token,theme}=a;
  const lead=who[0];s.hosted[lead]++;
  for(let j=0;j<who.length;j++)for(let k=j+1;k<who.length;k++){
   const x=who[j],y=who[k];
   const e=s.edges[key(x,y)]??={first:day,days:0,times:0,heat:0};
   const distinct=e.last!==day;
   if(distinct)e.days++;
   e.last=day;e.times++;
   const weight=kind==='circle'?(j===0?.20:.04):kind==='duet'?.43:.96;
   e.heat=Math.min(13,e.heat+(distinct?1:.35)*weight+(a.promise&&j===0&&k===1?1.6:0));
   if(j===0){e.host=x;e.token=token;e.kind=kind;e.slot=slot}
  }
  if(a.promise||kind==='circle'&&who.length===4||a.special&&who.length>1){
   s.album.push({day,slot,who,kind,token,theme,from:a.promise?.day||0});
  }
  // 答应回请的那位下次当东道主，带上第一次见面时的小物。错开几天，不当天来回刷交情。
  if(a.special&&who.length>1&&!a.promise&&s.promises.length<9){
   const peer=who[1],due=day+2+hash(day,lead,peer)%5;
   if(!s.promises.some(o=>key(o.a,o.b)===key(lead,peer)))s.promises.push({a:peer,b:lead,day,due,slot,token})
  }
 }
 s.album=s.album.slice(-28);
}
const labels={walk:'带小 dot 散步',visit:'去朋友家串门',circle:'围坐小聚',duet:'相约走一程'};
function dawn(w){
 const s=w.social??=empty(),d=w.day;
 if(s.day===d)return;
 if(s.day)settle(s,s.day);
 s.day=d;s.appointments=[];
 const seen=new Set(),count=ids.map(()=>0),hosts=ids.map(()=>0),n=hash(w.seed,d,415);
 const direct=(a,b)=>w.archive.slice(0,12).find(e=>key(e.a,e.b)===key(a,b));
 const cells=Y.terrain.read(w).blocks.cells,home=i=>cells[Q.cellOf(i)].kind;
 // 五个路过时刻。旧约、回礼、街区订单、桥灯优先，绝不改写它们的收发人。
 const slots=[1,5,9,12,16];
 for(let hour=0;hour<24;hour++){
  if(hour>=2&&hour<5)continue;
  const busy=hour>=7&&hour<22;
  const offset=hash(n,hour,111)%5;
  for(let j=0;j<slots.length;j++){
   const z=hash(n,hour,j,118),type=(j+offset)%5;
   if(!busy&&type!==1&&type!==3)continue;
   const slot=hour*20+slots[j];
   if(slot===313||slot===387)continue;
   const job=Y.jobAt(w,slot);
   if(!job.id.startsWith('V')||job.personal||job.project!=null||job.districtJob)continue;
   let pool=ids.filter(i=>i!==job.a&&i!==job.b&&!Y.restAt(i,hour));
   if(!pool.length)continue;
   let kind=['visit','walk','circle','duet','walk'][type];
   const special=type===0&&(hour===10||hour===17);
   const wait=pool.length>=2&&type===0&&hour>=7?s.promises.find(p=>p.due<=d&&pool.includes(p.a)&&pool.includes(p.b)):null;
   if(wait)s.promises.splice(s.promises.indexOf(wait),1);
   let size=type===2?(hour===16||hour===19||z%3===0?4:3):kind==='walk'?1:2;
   if(pool.length<size){kind=pool.length===1?'walk':'visit';size=Math.min(2,pool.length)}
   const energy=i=>{
    const t=traits[i],delta=Math.abs(t.hour-hour);
    return (.8+t.bold)*(1+Math.max(0,4-Math.min(delta,24-delta))*.55)/(1+.54*count[i])
   };
   const a=wait?.a??choose(pool,i=>energy(i)*(home(i)===traits[i].like?1.3:1)/(1+hosts[i]*.78),z);
   const who=[a];hosts[a]++;
   while(who.length<size){
    const candidates=pool.filter(i=>!who.includes(i));
    const i=wait&&who.length===1?wait.b:choose(candidates,i=>{
     const t=traits[i],link=pair(s,a,i),same=home(a)===home(i);
     const bond=Math.pow(Math.min(6.5,link?.heat||0),1.75)*(1.08-.77*traits[a].bold)*(kind==='circle'?.35:1);
     const rarity=!link||d-link.last>5?1.45:.6;
     const recent=w.friend[a][i]*.022+(link?.host===i?.26:0);
     const affinity=(t.like===traits[a].like?.85:0)+(same?.32:0)+
       (t.like===home(a)||traits[a].like===home(i)?.60:0)+(w.link[traits[a].like]?.[t.like]||0)*5;
     const avoid=who.some(b=>seen.has(key(b,i)))?(kind==='circle'?.20:.46):1;
     return energy(i)*avoid*(rarity+bond+recent+affinity)
    },hash(z,who.length,87));
    who.push(i)
   }
   for(const i of who){count[i]++;for(const j of who)if(i!==j)seen.add(key(i,j))}
   const e=pair(s,a,who[1]),letter=who.length>1&&direct(a,who[1]);
   const theme=kind==='circle'?(hour>=19||hour<6?[1,2,3][z%3]:[0,4,5,6,2,0,1][(home(a)+d+z%3)%7]):-1;
   const token=wait?.token||gatherings[theme]?.[1]||letter?.prop||traits[a].prop;
   const level=type===0||type===2?1:type===4?3:2;
   const q={slot,kind,who,token,theme,level};
   if(special)q.special=true;
   if(wait){
    q.promise=wait;
    q.reply=traits[a].prop===wait.token?'sprout':traits[a].prop;
    if(q.reply===wait.token)q.reply='post'
   }
   else if(letter)q.letter={day:letter.day,prop:letter.prop};
   if(e){q.old=e.last;q.bond=rank(e)}
   s.appointments.push(q)
  }
 }
}
function valid(s,day){
 if(!s||s.version!==1||s.day!==day||!s.edges||!Array.isArray(s.hosted)||s.hosted.length!==13||
    !Array.isArray(s.album)||!Array.isArray(s.promises)||!Array.isArray(s.appointments))return false;
 const people=a=>Array.isArray(a)&&a.length>=1&&a.length<=4&&a.every(i=>ids.includes(i))&&a.length===new Set(a).size;
 return s.appointments.length<=120&&s.appointments.every((a,k)=>types.includes(a.kind)&&people(a.who)&&Number.isInteger(a.slot)&&a.slot<480&&a.slot>(s.appointments[k-1]?.slot??-1))&&
 s.promises.every(t=>ids.includes(t.a)&&ids.includes(t.b)&&t.a!==t.b)&&s.album.length<=28&&s.album.every(q=>people(q.who))&&
 Object.values(s.edges).every(e=>e&&Number.isFinite(e.heat)&&Number.isSafeInteger(e.days)&&e.days>=1&&e.last<=day&&e.first<=e.last)
}
function today(w,slot){return w.social?.appointments.find(m=>m.slot===slot)}
const call=i=>globalThis.neighborhood?.households?.[i].name||String(i);
const pet=i=>globalThis.neighborhood?.households?.[i].pet.name||String(i);
function lines(q){
 const [a,b]=q.who,u=traits[a],v=traits[b];
 if(q.kind==='walk')return ['跟紧啦，'+pet(a)+'。','等等，你看见什么了？','好吧，再玩一下。','该回家了。'];
 if(q.kind==='circle')return gatherings[q.theme].slice(2);
 if(q.promise)return ['上回你带的，还在这儿。','你一直留着呀。','这份是我做的，给你。','下回再一起走。'];
 if(q.special)return ['给你带了'+Y.goods[q.token]+'。','我可得收好。','下回去你那儿？','说好了，换我请你。'];
 if(q.letter)return ['还记得那份礼物吗？','当然，在这儿呢。','原来你还留着。','这回一起用吧。'];
 if(q.kind==='duet')return [q.bond>=3?'还是走老路？':'从哪边走？','跟着小家伙走。','慢点，它在等你。','下次换我带路。'];
 const replies=['我替你拿着信封。','再给我读一遍。','就叫它星糖吧。','这就跟上！','我来，别抢拍。','我也听见了。','我的印借你。','我帮你拉住线。','等我笑一下。','一人一半。','在小家伙耳朵上！','是那只白鸥吗？','走回去数一遍。'];
 return [u.ask,replies[a],u.answer,q.bond>=3?'老地方，明天见。':'下次换我做东。']
}
Object.assign(F,{traits,labels,gatherings,rank,names,dawn,valid,pair,key,today,call,pet,lines});
})();
