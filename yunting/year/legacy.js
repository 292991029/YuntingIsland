/* 崖下旧街。只在每日结算时写入。每件东西都能指回当时的实物班次和收件户。
   不看预设编号，不读取真实活动。老街主屋、借模和街面上的工艺分开保存。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,Q=Y.quarters,T=Y.terrain,A=Y.year??={};
const L=Q.labels,H=330,F=273,C=413,daysBetween=42,tradeGap=9;
const at=(b,i)=>b.cells[Q.cellOf(i)]?.kind??7;
const edges=['晶','铜','纸','帆','弦','灯','苔'];
const hulls=['星塔','风车','书楼','纸舟','管风琴','转灯','花房'];
const specs={
 '01':['星轨仪','把棱镜嵌进铜环，沿着一周的星轨转动'],
 '10':['探星长镜','给山坡上的长镜配上调焦齿轮'],
 '04':['水晶竖琴','顺着晶棱的长短绷上七根琴弦'],
 '05':['棱镜灯塔','把夜市没用完的边角料拼成一盏航灯'],
 '13':['发条渡船','用铜轮托着小船逆风回港'],
 '15':['发条走马灯','让三只小灯笼坐上钟表的分针'],
 '23':['书页飞舟','把书页折成船舷，书签留作系泊绳'],
 '24':['翻页琴','把乐谱裁成会随风翻动的琴键'],
 '31':['白帆风磨','把旧帆缝成四片风翼，给磨盘借力'],
 '34':['螺号风琴','把码头捎来的海螺接进高低不一的音管'],
 '35':['潮汐戏船','把风帆缝成开合的舞台帷幕'],
 '50':['星灯天文台','让夜市的灯笼替星星排练升起的顺序'],
 '51':['木偶钟台','把夜市的影偶安在报时钟上'],
 '60':['苔顶温室','用晶面接住从苔藓叶尖落下的水'],
 '64':['听雨花房','把花盆挂在音管下，让雨滴替它们试音']
};
const name=key=>specs[key]?.[0]||edges[+key[0]]+'纹'+hulls[+key[1]];
const source=key=>specs[key]?.[1]||L[+key[1]]+'把'+L[+key[0]]+'的手艺留在了屋檐上';
const route=k=>L[+k[0]]+' → '+L[+k[1]];
const pieces=['星片','擒纵轮','书签','风兜','音管','绢灯','苔盆'];
const repairs=['配一枚能分光的星片','加装一只慢转的擒纵轮','系一束垂到崖下的书签','补一面能兜住晚风的小帆','添一排短音管','挂一对迎晚客的绢灯','种一盆能接雨的苔藓'];
const jobs=['信封','小书','星图','纸舟','手鼓','小琴','木章','风筝','影戏票','面包','花盆','蜂蜜','风铃'];
const cars=['飞信车','翻页书车','观星舱','小帆船','太鼓车','八音匣','木印巡车','风筝车','放映亭','面包车','花篮车','蜂巢舱','报时风铃'];
const artisan=t=>t.side===0?t.a:t.b;
const slip=t=>t.paper==='start'?'初约单':t.paper==='birth'?'开工单':'借单';
const thanks=e=>e?.returnWard!=null&&e.returnWard===e.old.work;
function fresh(){return {v:2,routes:{},piers:[],green:null,loan:null,last:0,letters:[],post:[],trips:0,
 invite:null,parade:[],rides:0,ties:{}}}
const int=(n,hi,lo=0)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
const goodKey=k=>typeof k==='string'&&/^[0-6]{2}$/.test(k)&&k[0]!==k[1];
function valid(v,d){
 if(!v||v.v!==2||!v.routes||typeof v.routes!=='object'||!Array.isArray(v.piers)||v.piers.length>3||!int(v.trips,d)||!int(v.last,d))return false;
 const receipt=e=>e&&int(e.day,d,1)&&goodKey(e.key)&&int(e.a,12)&&int(e.b,12)&&e.a!==e.b&&int(e.courier,6);
 const entry=e=>receipt(e)&&[F,313,387].includes(e.slot);
 const loan=e=>receipt(e)&&e.slot===H&&!!v.routes[e.key]?.start&&goodKey(e.into)&&!!v.routes[e.into]?.start&&int(e.work,6)
   &&e.into.includes(String(e.work))&&e.request===e.day-1&&int(e.gap,e.day)&&(e.arch==null||int(e.arch,2));
 const every=(ar,n,f)=>Array.isArray(ar)&&ar.length<=n&&ar.every(f);
 const ride=e=>{
  if(!receipt(e)||e.slot!==C||!loan(e.fresh)||e.fresh.day!==e.day-1||e.a!==e.fresh.b||e.key!==e.fresh.key)return false;
  const old=e.old;
  if(!receipt(old)||old.day>=e.fresh.day||e.b!==artisan(old))return false;
  if(e.returnWard==null)return loan(old)&&old.work===e.fresh.work&&old.paper==null&&old.side==null;
  const p=v.piers.find(p=>p.key===e.key);
  if(!p||(!thanks(e)&&!p.rescue)||(thanks(e)&&(!old.paper||old.side!==0))||!int(e.returnWard,6)||e.returnWard===e.fresh.work||
    old.key!==e.key||old.work===e.fresh.work||e.fresh.day-old.day<365)return false;
  if(!old.paper)return old.side==null&&loan(old)&&p.guild[old.work]?.day===old.day&&p.guild[old.work].b===e.b;
  if(!entry(old)||!int(old.side,1)||old.work!==+old.key[old.side])return false;
  const source=old.paper==='start'?v.routes[e.key].start:old.paper==='birth'?p.birth:null;
  return !!source&&['day','slot','a','b','courier','key'].every(k=>old[k]===source[k])
 };
 return Object.entries(v.routes).every(([k,r])=>goodKey(k)&&entry(r?.last)&&r.last.key===k&&int(r.count,d,1)
  &&every(r.hits,8,(x,i)=>int(x,d,1)&&(!i||x>r.hits[i-1]))&&(!r.start||entry(r.start)&&r.start.key===k))
  &&v.piers.every(p=>entry(p?.birth)&&p.birth.key===p.key&&!!v.routes[p.key]?.start&&int(p.keeper,12)&&int(p.total,d)
   &&int(p.quiet,d)&&(!p.rescue||loan(p.rescue)&&p.rescue.key===p.key&&int(p.rescue.gap,p.rescue.day,14))
   &&every(p.guild,7,(e,j)=>e===null||loan(e)&&e.key===p.key&&e.work===j)
   &&(!p.first||loan(p.first)&&p.first.key===p.key)&&every(p.tales,4,e=>loan(e)&&e.key===p.key))
  &&(!v.green||entry(v.green)&&v.green.slot===F&&v.green.day===d)
  &&(!v.loan||loan(v.loan)&&v.loan.day===d)&&every(v.letters,16,loan)&&every(v.post,7,e=>e===null||loan(e))
  &&int(v.rides,v.trips)&&(!v.invite||ride(v.invite)&&v.invite.day===d)&&every(v.parade,6,ride)
  &&v.ties&&typeof v.ties==='object'&&Object.entries(v.ties).every(([k,n])=>int(+k,168)&&int(n,d,1))
}
const make=(day,slot,src,dst,a,b,courier)=>({day,slot,key:''+src+dst,a,b,courier});
function land(v,e,d){
 const r=v.routes[e.key]??={hits:[],count:0,last:null,start:null};
 r.count++;r.last=e;r.hits.push(e.day);if(r.hits.length>8)r.hits.shift();
 if(!r.start&&r.hits.length>=3&&d-r.hits.at(-3)<=28)r.start=e;
 // 一周一次也能在八周内开工。只在真的又有一船抵达时动工，不用过期的库存。
 if(v.piers.length<3&&(!v.piers.length||e.day-v.piers.at(-1).birth.day>=daysBetween)
    &&r.hits.length===8&&d-r.hits[0]<=56&&!v.piers.some(a=>a.key===e.key))
  v.piers.push({key:e.key,birth:e,keeper:e.b,total:0,first:null,quiet:0,rescue:null,tales:[],guild:Array(7).fill(null)});
}
// 旧单至少一年前开出，老客最近十六单没有再来接模，今天住在借方以外的街区。
function reunion(v,e,b){
 const p=v.piers.find(p=>p.key===e.key);
 if(!p||at(b,e.b)!==e.work)return [];
 if(!p.rescue){
  // 两条街还在营业。初约或开工货单每过一周年，只有铺子下一次借模时能回请当年的供货户。
  // 不预支订单，不追补错过的年份，不要求换习惯才能参加。
  if(p.quiet||+e.key[0]===e.work)return [];
  const since=(p.tales.at(-2)||p.birth).day;
  const offers=[];
  for(const [paper,t] of [['birth',p.birth],['start',v.routes[p.key].start]]){
   const n=Math.floor((e.day-t.day)/365);
   if(n<1||t.day+n*365<=since||at(b,t.a)!==+t.key[0]||v.letters.some(k=>k.b===t.a))continue;
   offers.push({...t,work:+t.key[0],side:0,paper})
  }
  return offers
 }
 // 重开过的铺子按四张借单装一册。整册都由同一街区包办，翻一翻已经消失的街坊留下的单子。
 if(p.total%4||p.tales.length!==4||!p.tales.every(t=>t.work===e.work))return [];
 const now=Q.count(b);
 const eligible=t=>{
  const i=artisan(t);
  return i!==e.b&&t.work!==e.work&&!now[t.work]&&e.day-t.day>=365&&at(b,i)<7&&at(b,i)!==e.work&&!v.letters.some(k=>k.b===i)
 };
 const borrowers=p.guild.filter(t=>t&&eligible(t));
 if(borrowers.length)return borrowers;
 // 短作息会在第一回借模前就消失。优先翻出开工那趟送货，再往前找签下合作的第三趟。
 // 旧单不对调寄收件人。side 仅标识这次要找回的是当时哪一户。
 for(const [paper,record] of [['birth',p.birth],['start',v.routes[p.key].start]]){
  const crew=[0,1].map(side=>({...record,paper,side,work:+record.key[side]})).filter(eligible);
  if(crew.length)return crew
 }
 return []
}
function invite(v,e,w,b){
 // 只从真实合作者里选。先翻近期的借单，也翻出每间旧铺替这条街保留的首盏灯。
 // 同一对搭档很久没合做、或者从未合做过，优先。招牌和手艺相同不会造出假朋友。
 const d=w.day;
 const former=A.reunion(v,e,b);
 const guests=former.length?former:[...v.letters,...v.piers.map(p=>p.guild[e.work])].filter(t=>t&&t.day<e.day&&t.work===e.work&&t.b!==e.b);
 if(!guests.length)return null;
 const bid=old=>{
  const who=artisan(old);
  const turns=v.ties[13*e.b+who]||0,reverse=v.ties[13*who+e.b]||0;
  const recent=v.parade.slice(-2).some(s=>s.b===who);
  return (turns?d-turns:2*d)+(old.key!==e.key?24:0)-(reverse&&d-reverse<45?21:0)-(recent?18:0)
 };
 const old=guests.sort((a,b)=>bid(b)-bid(a)||b.day-a.day)[0];
 return {key:e.key,day:d,slot:C,a:e.b,b:artisan(old),old,fresh:e,courier:S.hash(w.seed,d,C,old.day)%7,
  ...(former.length?{returnWard:at(b,artisan(old))}:{})}
}
function finish(v,w,b){
 if(v.invite){
  v.ties[13*v.invite.a+v.invite.b]=v.invite.day;
  v.parade.push(v.invite);if(v.parade.length>6)v.parade.shift();
  v.invite=null;v.rides++
 }
 const e=v.loan;if(!e)return;
 const p=v.piers.find(p=>p.key===e.key);if(!p)return;
 // 第一次跨行改造永久留在屋体。后来来修屋的人把自己的小样留在活动挂架上。
 if(e.key!==e.into&&!p.first)p.first=e;
 if(e.gap>=14&&!p.rescue)p.rescue=e;
 p.guild[e.work]??=e;
 p.keeper=e.b;p.total++;v.trips++;v.last=e.day;
 for(const [list,max] of [[p.tales,4],[v.letters,16]]){list.push(e);if(list.length>max)list.shift()}
 while(v.post.length<=e.work)v.post.push(null);
 // 后接单的家，带着自己的手作品去找过去的借模人或参与送料的老街坊。
 v.invite=invite(v,e,w,b);
 v.post[e.work]=e
}
function forest(w,b,v){
 // 苔林庭只在真正的休息日接上最近四天的工坊，独处、空白周表均不虚构收件人。
 const d=w.day;if(!w.today.every(x=>x==='off'))return null;
 const homes=k=>b.cells.flatMap((c,i)=>c.kind===k&&T.order[i]<13?[T.order[i]]:[]);
 const grove=homes(6);if(!grove.length)return null;
 const partners=[0,1,2,3,4,5].filter(k=>b.last[k]>0&&d-b.last[k]<=4&&homes(k).length)
   .sort((j,k)=>(v.routes['6'+j]?.count||0)-(v.routes['6'+k]?.count||0)||b.last[k]-b.last[j]||b.depth[k]-b.depth[j]);
 if(!partners.length)return null;
 const k=partners[0],to=homes(k),n=v.routes['6'+k]?.count||0;
 return make(d,F,6,k,grove[n%grove.length],to[n%to.length],S.hash(w.seed,d,F,8)%7)
}
function lend(w,b,v){
 const d=w.day;
 if(!v.piers.length||d-v.last<tradeGap)return null;
 const bids=[];
 for(const p of v.piers){
  const tail=p.tales.at(-1),age=d-1-(tail||p.birth).day;
  if(age<14)continue;
  for(const r of Object.values(v.routes)){
   const e=r.last,k=e.key;
   // 一次真实的相邻班次才会邀约。收货户已经换行了，就等下一船。
   if(!r.start||d-e.day!==1||at(b,e.b)!==+k[1]||at(b,e.a)!==+k[0])continue;
   const chain=p.key[1]===k[0],native=p.key===k;
   if(native&&age<30||p.quiet>0&&p.quiet<14&&!p.rescue)continue;
   const to=e.b!==p.keeper?e.b:e.a,work=at(b,to);
   if(work===7||to===p.keeper)continue;
   const fresh=!p.tales.some(t=>t.into===k),repeat=p.tales.some(t=>t.b===to);
   const rescue=p.quiet>=14&&!p.rescue;
   const score=Math.min(90,age)+Number(chain)*9+Number(fresh)*13-Number(native)*23-Number(repeat)*4+Number(rescue)*32+Number(!p.guild[work])*7;
   bids.push({p,to,work,e,score})
  }
 }
 if(!bids.length)return null;
 const {p,to,work,e}=bids.sort((a,b)=>b.score-a.score)[0];
 return {key:p.key,into:e.key,request:e.day,work,day:d,slot:H,a:p.keeper,b:to,courier:S.hash(w.seed,d,H,p.birth.day)%7,
  gap:!p.rescue&&p.quiet>=14?p.quiet:0}
}
function evolve(w,q){
 const b=q.blocks,d=w.day,m=b.works;
 const v=b.year=valid(b.year,d-1)?b.year:fresh();
 finish(v,w,b);v.loan=null;
 if(v.green)land(v,v.green,d);
 const pane=m.panes.at(-1);
 if(pane&&pane[1]===d-1)land(v,make(d-1,313,0,5,...pane.slice(2)),d);
 if(m.yesterday)land(v,make(d-1,387,...m.yesterday),d);
 // 只要原来一端的街坊在岛上整整缺席两周，新一代接单人就能重开旧铺。
 const row=Q.count(b);
 for(const p of v.piers)p.quiet=(!row[+p.key[0]]||!row[+p.key[1]])?p.quiet+1:0;
 v.green=forest(w,b,v);v.loan=lend(w,b,v)
}
const read=w=>T.read(w).blocks?.year;
// 当天的基址已经安顿好。两家把侧翼的手艺送到离两端门牌合计路程最近的空桥。
// 存桥的序号而非坐标，河日后改道，旧手艺会跟着这座桥走。
const arches=['北桥','中桥','南桥'];
function berth(z,e,reserved){
 const a=z.buildings[e.a],b=z.buildings[e.b];
 const score=([x,y])=>Math.hypot(x-a.x,y-a.y)+Math.hypot(x-b.x,y-b.y);
 return z.bridges.map((v,i)=>[i,score(v)]).filter(([i])=>!reserved.includes(i)).sort((p,q)=>p[1]-q[1])[0]?.[0]
}
function dedicate(z){
 const v=z.field?.b.year,e=v?.loan;if(!e?.gap)return;
 const reserved=v.piers.flatMap(p=>p.rescue?.arch==null?[]:[p.rescue.arch]);
 e.arch=berth(z,e,reserved)
}
function trayAt(b,works){
 const stacked=works?.delivery?.[3]===b.i;
 return {x:b.x+b.sign*24,y:b.y-(stacked?36:19)}
}
function borrowed(sec,z){
 const b=z?.field?.b,e=b?.year?.loan;
 if(e&&sec>=(H+.73)*Y.period)return {...e,...trayAt(z.buildings[e.b],b.works)}
 return null
}
const ref=e=>({id:({[F]:'M',[H]:'H',[C]:'L',313:'G',387:'N'})[e.slot]+e.day,day:e.day,slot:e.slot});
const item=k=>'mould'+k;
for(let i=0;i<7;i++)for(let j=0;j<7;j++)if(i!==j)Y.goods[item(''+i+j)]=name(''+i+j)+'的模子';
function delivery(w,s){
 if(s!==H&&s!==F&&s!==C)return null;
 const v=read(w),e=s===C?v?.invite:s===H?v?.loan:v?.green;
 if(!e)return null;
 if(s===C){
  const rare=e.returnWard!=null;
  return {...e,...ref(e),visit:true,local:false,returning:false,style:e.old.work,car:true,
   prop:Y.jobs[e.a][0],districtJob:thanks(e)?name(e.key)+'周年回请':rare?name(e.key)+'请回老街坊':cars[e.b]+'的邀约',
   shift:thanks(e)?name(e.key)+'翻到第 '+e.old.day+' 天的'+slip(e.old)+'，请'+L[e.old.work]+'当年的供货户一起造'+cars[e.b]:
   rare?L[e.fresh.work]+'翻出第 '+e.old.day+' 天的'+slip(e.old)+'，去'+L[e.returnWard]+'请回'+L[e.old.work]+'的老街坊，一起造'+cars[e.b]:
   '同在'+L[e.old.work]+'接过单的两家约好，用'+jobs[e.a]+'和'+jobs[e.b]+'合做一辆'+cars[e.b]}
 }
 const p=v.piers.find(p=>p.key===e.key),k=+e.key[1];
 return {...e,...ref(e),visit:true,local:false,returning:false,style:+e.key[0],
  prop:s===H?item(e.key):'sprout',heir:s===H,grove:s===F,
  districtJob:s===H?name(e.key)+'借模':name(e.key)+'的树苗',
  shift:s===H?'第 '+(p.birth.day+1)+' 天建好的'+name(e.key)+'借出模子，'+L[e.work]+'要给它'+repairs[e.work]:'休息日，苔林庭把一盆幼苗捎给'+L[k]+'，留着搭'+name(e.key)}
}
const previous=Q.evolve,errand=Q.errand;
Q.evolve=(w,q)=>{previous(w,q);evolve(w,q)};
Q.errand=(w,s)=>delivery(w,s)||errand(w,s);
Q.title='云汀岛·崖下的旧街';Q.folder='YuntingYear';
Object.assign(A,{name,source,route,pieces,repairs,jobs,cars,at,valid,read,ref,item,evolve,delivery,trayAt,borrowed,berth,dedicate,arches,F,H,C,daysBetween,tradeGap,reunion,artisan,slip,thanks});
})();
