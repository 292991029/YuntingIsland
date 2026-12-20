/* 引擎不读时钟、不读 DOM、不识别实际程序。相同输入可逐日复演。 */
(() => {
'use strict';
const S=globalThis.Silicon;
const {areas:A,crafts:C,profiles:P,tools,acts,seasons,works,blends,material,quirks}=S;
function hash(seed,...v){
  let x=seed|0;
  for (const n of v) {
    x=Math.imul(x^(n|0),0x45d9f3b);
    x=Math.imul(x^(x>>>16),0x27d4eb2d);
    x^=x>>>15;
  }
  return x>>>0;
}
const noise=(w,...a)=>hash(w.seed,...a)/4294967296;
const vec=(fn=()=>0,n=7)=>Array.from({length:n},(_,i)=>fn(i));
const sum=a=>a.reduce((s,v)=>s+v,0);
const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
const norm=a=>{let total=sum(a);return a.map(x=>total?x/total:0)};
const rank=a=>a.map((_,i)=>i).sort((i,j)=>a[j]-a[i]||i-j);
const best=a=>a.indexOf(Math.max(...a));
const mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
const copy=x=>JSON.parse(JSON.stringify(x));
const isTool=x=>typeof x==='string'&&Object.hasOwn(tools,x.replace(/\+$/,''))&&!['off+','song+'].includes(x);
const validWeek=a=>Array.isArray(a)&&a.length===7&&a.every(r=>Array.isArray(r)&&r.length===4&&r.every(isTool));
function signal(token){
  const bg=token.endsWith('+'), key=token.replace(/\+$/,'');
  const [name,act]=tools[key], [what,why,art]=acts[act];
  let value=art.map(x=>x/100);
  if(bg)value=mix(value,acts.music[2].map(x=>x/100),.36);
  return {key,bg,what,name,why,act,value};
}
function readDay(row){
  const samples=row.map(signal);
  let raw=vec(i=>sum(samples.map(s=>s.value[i]))/4);
  // 未说明的活动不强行推断。余量交给岛内的物候。
  raw[6]+=Math.max(0,1-sum(raw));
  const link=vec(i=>vec(j=>{
    if(i===j)return 0;
    let density=0;
    for(let t=0;t<4;t++){
      const curr=samples[t].value, next=samples[t+1]?.value;
      density+=curr[i]*curr[j]*1.8+(next?curr[i]*next[j]:0);
    }
    return density/4;
  }));
  return {raw:norm(raw),link};
}
const currentWeek=w=>w.plans[w.plans.length-1].week;
const currentProfile=w=>P.findIndex(p=>JSON.stringify(p.week)===JSON.stringify(currentWeek(w)));
const climate=d=>seasons[Math.floor(Math.max(0,d-1)/6)%8];
const turn=d=>(Math.max(0,d-1))%7;
const amount=w=>w.people.length;
const pair=w=>w.core&&blends[w.core.a][w.core.b];
const city=w=>pair(w)?.city || (w.day<2?'河畔聚落':C[best(w.culture)].short+'村落');
function add(w,title,text,kind='life',extra={}){
  const ev={id:++w.serial,day:w.day,title,text,kind,...extra};
  w.log.unshift(ev);
  if(w.log.length>150)w.log.pop();
  if(extra.mark||kind==='contact'||kind==='wonder'){
    w.memory.unshift(ev);
    if(w.memory.length>40)w.memory.pop();
  }
  return ev;
}
function resident(w,skill,mentor){
  const id=w.next++;
  const p={id,name:"小dot·"+String(id).padStart(2,"0"),skill:skill??hash(w.seed,7,id)%7,home:hash(w.seed,51,id)%11,
    since:w.day,life:37+hash(w.seed,581,id)%25+(w.day?0:-(hash(w.seed,87,id)%20)),
    quirk:hash(w.seed,39,id)%quirks.length,mentor:mentor?.name||'',work:0,last:null};
  S.hatch(w,p,mentor);w.people.push(p);
  return p;
}
function create({name='云汀岛',seed=217,week=P[0].week,lifeFrom=0}={}){
  if(!validWeek(week))throw Error('不是有效的七日习惯。');
  const w={
    seed:seed>>>0,name,revisionAt:1,lifeFrom,day:0,plans:[{from:1,week:copy(week)}],commands:[],
    raw:vec(),base:vec(),recent:vec(),habit:vec(),culture:vec(()=>1/7),link:vec(()=>vec()),change:vec(),
    history:[],debt:vec(i=>3+hash(seed,902,i)%3,5),people:[],next:1,retired:0,
    lots:vec(()=>null,5),project:null,core:null,animal:null,flora:[],echo:{stage:0,clock:0,last:0},
    log:[],memory:[],serial:0,lastWeather:-1,counts:vec(),rebuilt:0,total:0,solved:vec(()=>0,5)
  };
  for(let i=0;i<9;i++)resident(w,i<7?i:undefined);
  add(w,'漂流到这里的九只小dot','他们沿一条河搭起了营地。夜里，大家把唯一一盏灯留在高地上，给后来的小dot指路。','origin',{mark:true,c:3,site:5});
  if(lifeFrom===0)S.openDay(w);
  return w;
}
function plan(w,week){
  if(!validWeek(week))throw Error('无效习惯');
  if(JSON.stringify(week)===JSON.stringify(currentWeek(w)))return;
  if(w.plans.at(-1).from===w.day+1)w.plans.pop();
  w.plans.push({from:w.day+1,week:copy(week)});
}
// 对 0..1 的份额计算 1-exp(-4x)。不同宿主的 Math.exp 有末位差异，
// 先在 [-1/4,0] 用 12 阶展开求 exp(-x/4)，再做四次平方，固定运算次序。
function saturated(x){
  let v=1;
  for(let i=12;i>0;i--)v=1-v*(x*.25)/i;
  v*=v;v*=v;v*=v;v*=v;
  return 1-v;
}
function sense(w){
  const {raw,link}=readDay(currentWeek(w)[turn(w.day)]);
  w.raw=raw;
  // 近几日气候、慢变的惯常基底、偏离基底的新鲜感分别演算。
  const confidence=clamp((w.day-1)/6);
  w.change=raw.map((x,i)=>clamp((x-w.base[i])/(.24+w.base[i]))*confidence);
  w.base=mix(w.base,raw,1/Math.min(10,w.day));
  w.recent=mix(w.recent,raw,1/Math.min(3.2,w.day));
  w.habit=mix(w.habit,raw.map(saturated),1/Math.min(7,w.day));
  w.link=w.link.map((a,i)=>mix(a,link[i],1/Math.min(6,w.day)));
  w.history.push({d:w.day,v:raw,novel:best(w.change)});
  if(w.history.length>42)w.history.shift();
  // 本地传承与师傅让没有对应工具的手艺仍然可用。
  const legacy=norm(vec(i=>.4+w.people.filter(p=>p.skill===i).length*.12+
    w.lots.reduce((s,l)=>s+(l?.c===i ? 0.36:0)+(l?.old===i ? 0.15:0),0)));
  const drive=norm(vec(i=>.32*Math.sqrt(w.base[i])+.29*w.recent[i]+.17*w.habit[i]+.105*w.change[i]+.64*legacy[i]));
  w.culture=norm(mix(w.culture,drive,w.day<3 ? 0.63:.32));
}
const fit=[
 [3,3,1,2,2,1,5],[3,4,1,5,3,2,1],[5,5,3,2,2,2,3],[3,2,5,3,4,2,2],[2,1,3,3,5,5,2]
];
function pressure(w){
  const sea=climate(w.day), newSeason=!(turnSeason(w.day));
  let relief=vec(()=>0,5);
  w.lots.forEach((l,i)=>{
    if(!l)return;
    const a=works[i][l.c].help;
    relief[i]+=.30+l.level*.095;
    relief[a]+=.24;
    if(l.old!=null)relief[works[i][l.old].help]+=.09;
  });
  if(w.core){
    const {a,b}=w.core;
    for(let i=0;i<5;i++)relief[i]+=(fit[i][a]+fit[i][b])*.012;
  }
  w.debt=w.debt.map((x,i)=>{
    const delta=.76+amount(w)/75+noise(w,26,w.day,i)*.4+(sea.need===i?(newSeason?1.75:.25):0)-relief[i];
    const next=clamp(x+delta,.1,15);
    if(relief[i]>.4)w.solved[i]+=relief[i];
    return next;
  });
}
const turnSeason=d=>Math.max(0,d-1)%6;
function startProject(w){
  const site=best(w.debt.map((x,i)=>x+(!w.lots[i]?8:0)+(w.lots[i]?Math.min(4,(w.day-w.lots[i].d)*.15):0)+noise(w,101,w.day,i)*1.25));
  const prev=w.lots[site];
  const need=climate(w.day).need===site?climate(w.day).issue:A[site].problem;
  const score=vec(i=>{
    const help=works[site][i].help;
    let contrast=(w.counts[i]===0 ? 0.32:0)-(prev?.c===i?(prev.level>=3?2.45:.10):0);
    // 同行忙于照料旧设施。第四处工程开始，学徒和邻里有机会提出替代方案。
    const busy=w.lots.filter((l,j)=>j!==site&&l?.c===i).length;
    const fee=busy*.22+Math.max(0,busy-1)**2*.64;
    return Math.sqrt(w.culture[i])*9.5 - fee + fit[site][i]*.47 + w.change[i]*.62 + w.debt[help]*.095 +
      contrast + noise(w,8,w.day,site,i)*.92;
  });
  const c=best(score);
  const worker=w.people[best(w.people.map(p=>(p.skill===c?1.7:0)+noise(w,68,p.id,w.day)-.105*p.work))];
  w.project={start:w.day,end:w.day+1+(prev?(hash(w.seed,95,w.day)%3)+1:0),
    site,c,agent:worker.id,need,help:works[site][c].help,trigger:w.change[c]>.24?'新近常见的'+C[c].sign:
      w.base[c]>.16?'常见的'+C[c].sign:w.people.some(p=>p.skill===c)?C[c].job+'的经验':'邻里口传的技艺'};
}
function finish(w){
  const {site,c,agent,need,trigger,help}=w.project;
  const p=w.people.find(p=>p.id===agent)||w.people[0], prev=w.lots[site], work=works[site][c];
  const {title,verb}=work, upgrade=prev?.c===c, lv=upgrade?Math.min(3,prev.level+1):1;
  const old=upgrade?prev.old:prev?.c??null;
  const earlier=prev&&works[site][prev.c].title;
  let header=title+'落成', text=p.name+'带着邻居'+verb+'。', kind='build';
  if(prev&&!upgrade){
    header=earlier+'的新用途';
    text=p.name+'把它改成了'+title+'。大家'+material[prev.c][2]+'。';
    w.rebuilt++;kind='reuse';
  } else if(upgrade){
    const friend=w.people.find(x=>x.id!==p.id&&x.work<=p.work)||w.people.find(x=>x.id!==p.id);
    if(lv===2){header=title+'多了一层';text=p.name+'把手艺传给了'+friend.name+'。'+A[site].success+'。';}
    else {header=title+'开了夜班';text=p.name+'给夜里当值的人留了一盏灯。'+A[help].success+'。';}
    if(friend.work===0){friend.mentor=p.name;friend.skill=c;}
    kind='master';
  }
  const lot={c,d:w.day,level:lv,old,found:prev?.found||w.day,agent:p.name,first:prev?.first||title,
    times:(prev?.times||0)+1,prior:prev?[{c:prev.c,d:prev.d,agent:prev.agent,level:prev.level},...prev.prior].slice(0,7):[]};
  w.lots[site]=lot;
  p.work++;p.last={site,day:w.day,title};if(!p.mentor||p.work>1)p.skill=c;
  w.debt[site]=.25;w.debt[help]=Math.max(.1,w.debt[help]-1.9);
  w.counts[c]++;w.total++;
  const why=need+'。'+trigger+'让他们想到，可以'+verb+'。这也帮到了'+A[help].name+'的'+A[help].lot+'。';
  add(w,header,text,kind,{agent:p.id,site,c,why,mark:!!prev&&!upgrade&&w.rebuilt===1});
  w.project=null;
}
function adoptCore(w){
  if(!w.core&&w.total<3)return;
  if(w.core&&w.day-w.core.d<11)return;
  const founder=w.core?.first??w.lots.filter(Boolean).sort((l,r)=>l.found-r.found)[0].c;
  const early=norm(vec(i=>sum(w.history.slice(0,Math.min(w.day,7)).map(h=>h.v[i]))));
  const a=best(vec(i=>w.culture[i]*8+Math.min(2,w.lots.filter(l=>l?.c===i).length)*.13+(i===founder ? 0.68:0)+
    (w.core?.a===i ? 0.13:0)+noise(w,104,i)*.095));
  const b=best(vec(i=>i===a?-1:w.culture[i]*7+w.link[a][i]*2.5+w.link[i][a]*1.2+Math.sqrt(w.base[i])*.80+early[i]*.53+
    Math.min(2,w.lots.filter(l=>l?.c===i).length)*.13+noise(w,76,i)*.24+(w.core?.b===i ? 0.18:0)));
  let old=w.core;
  if(old&&a===old.a&&b===old.b)return;
  const mix=blends[a][b],former=pair(w);
  const through=w.lots.find(l=>l?.c===a);
  const why=(through?A[w.lots.indexOf(through)].name+'从第 '+through.d+' 日起就在用这门手艺。':'')+
    '先有'+C[a].name+'的传统，后来借来'+C[b].job+'的办法，'+C[b].use+'。'+
    (former?'旧日的'+former.title+'留下了'+C[old.a].part+'。':'于是营地高处有了第一座全岛合建的地标。');
  w.core={a,b,d:w.day,first:old?.first??a,previous:old?[{a:old.a,b:old.b,d:old.d},...old.previous].slice(0,6):[]};
  add(w,old?former.title+'变成了'+mix.title:mix.title+'亮相',mix.story,'wonder',{c:a,site:5,why});
}
function ecology(w){
  if(w.day<4 || (w.day-4)%9!==0)return;
  const c=best(vec(i=>w.culture[i]*7+.27*w.habit[i]+.22*w.change[i]+noise(w,58,i,w.day)*.21));
  const spec=C[c];
  if(w.animal?.c===c){
    w.animal.gen++;
    const i=hash(w.seed,104,w.day)%5;
    w.debt[i]=Math.max(.1,w.debt[i]-.85);
    const sites=['田垄','码头','工棚','学舍','长桌'];
    add(w,spec.animal+'又有了幼崽','第 '+w.animal.gen+' 代学会了'+spec.animalVerb+'。小家伙们把窝挪到了'+sites[i]+'边。','nature',{c,site:i,why:'岛上长期有'+spec.sign+'。幼崽跟着成年的同伴学习，定居后减少了这里的劳作。'});
    return;
  }
  const prev=w.animal;
  w.animal={c,d:w.day,gen:1};
  if(!w.flora.includes(c))w.flora.push(c);
  add(w,spec.animal+'在河滩安家','它会'+spec.animalVerb+'。'+(prev?'原来的'+C[prev.c].animal+'搬去了高处。':'没人知道它是从哪儿来的。'),'nature',{c,why:'最近常见的'+spec.sign+'改变了滩地。留下来的这群小动物恰好擅长利用它。'});
}
function generation(w){
  const eldest=w.people.find(p=>w.day-p.since>=p.life&&p.id!==w.project?.agent);
  const capacity=Math.min(23,9+w.lots.filter(Boolean).length+Math.floor(w.total/3)+Math.floor(sum(w.solved)/50));
  if(!eldest&&(amount(w)>=capacity||w.day%3))return;
  const master=eldest||w.people[best(w.people.map(p=>p.work*.35+noise(w,501,p.id,w.day)))];
  const skill=noise(w,542,w.day)<.52?master.skill:best(vec(i=>w.culture[i]+noise(w,402,w.day,i)*.34));
  if(eldest){w.people.splice(w.people.indexOf(eldest),1);w.retired++;}
  const next=resident(w,skill,master);
  if(eldest){
    if(w.day-w.lastRetire<7)return;
    w.lastRetire=w.day;
    const token=C[master.skill].part;
    add(w,'轮到'+next.name+'保管'+token,master.name+'退休去云海那头旅行了。临行前，留给徒弟一枚用旧的'+token+'。','life',{c:skill,agent:next.id,why:'师徒两代的技艺来自岛上的实际营造。接班人也会挑选自己想学的手艺。'});
  }else if(amount(w)===10||amount(w)===16||amount(w)===23){
    add(w,next.name+'搬来了','新邻居想跟着'+master.name+'学手艺。'+quirks[next.quirk],'life',{c:skill,agent:next.id});
  }
}
// 星问。每段都要等前一段知识传播、建筑或观测条件满足。
const rites=['一星守夜','双灯过桥','三点航标','四角天窗','五星合唱','六芒灯会'];
function sky(w){
  const e=w.echo, day=w.day, wait=day-e.last, core=w.core;
  if(!core)return;
  const [a,b]=[core.a,core.b], main=C[a];
  const witness=w.people.find(p=>p.skill===a)||w.people[0];
  const known=w.lots.filter(Boolean).length, ways=new Set(w.lots.filter(Boolean).map(l=>l.c)).size;
  const stable=1-sum(w.raw.map((x,i)=>Math.abs(x-w.base[i])))/2;
  e.clock+=.58+stable*.27+ways*.045+(w.lots[3]?.level||0)*.092+Math.max(...w.change)*.11;
  const step=(title,text,why)=>{
    e.stage++;e.clock=0;e.last=day;
    add(w,title,text,'contact',{site:5,c:a,why});
  };
  if(e.stage===0 && w.lots[3] && e.clock>=2){
    e.person=witness.name;e.source=a;e.sourceName=pair(w).title;
    step('第一处异样',e.person+'拿'+main.part+'做了记号。'+main.sign+'的出现，似乎有自己的时刻表。','有了学舍，小dot能把今天的记录和昨天的放在一起。观测点设在'+e.sourceName+'。');
  }else if(e.stage===1 && known===5 && wait>=3 && e.clock>=4+noise(w,606)*1.5){
    e.quiet=w.base[6]>.76;e.clockwork=stable>.8;
    step('藏起一盏灯',e.person+'把所有的灯都盖住了。'+(e.quiet?'没有一盏灯亮着，露珠仍准时反出星光。':'天上的变化依然如约而至。')+'小dot第一次把目光转向岛外。','五处人家轮流记下试验结果，一起排除了岛上灯火的影响。');
  }else if(e.stage===2 && w.rebuilt+w.lots.filter(l=>l?.level>1).length>=1 && wait>=4 && e.clock>=5+noise(w,607)*1.5){
    e.builder=witness.name;
    step('一张朝外的图纸',e.builder+'画了一扇向天空敞开的窗。图纸背面只有一行小字：“万一那边也看得见呢？”','他们在改建时学会重复利用旧零件。现在，'+pair(w).title+'能用'+C[b].part+'把微光送到云层之上。');
  }else if(e.stage===3 && wait>=4 && e.clock>=5.7+noise(w,608)*2.7 && w.total>=8){
    e.beacon=pair(w).title;e.at=day;
    step('灯火排成了字','这一次，全岛的人都走出了屋子。他们把灯举过头顶，安静地等着。',e.person+'最初在'+e.sourceName+'留下的记号，今天被拼成了一句问候。');
  }else if(e.stage===4&&wait===12){
    add(w,'留一盏就好','大家回去过日子了。每晚仍有人来擦亮高处的灯，守着那扇窗。','contact',{site:5,c:a});
  }else if(e.stage===5&&wait>=2){
    const n=e.dots.length;
    e.rite=rites[n-1];
    e.gift=[3,1,1,2,4,4][n-1];
    const act=['轮流守着唯一的光点，把听来的故事交给下一班','在两岸各挂起一盏灯。每夜，两盏灯都要互道晚安','把那三个点印在船头，当成第一张岛外的航图','照着星点在屋顶开了四扇小窗','给每颗星分了一个声部，最后一声要朝天唱','用六根灯柱围出一小片空地，专供大家抬头发呆'][n-1];
    step('他们记住了你的星图',witness.name+'提议，大家'+act+'。','你的 '+n+' 个光点被逐一描下来。岛上有了一个自己的节日，叫“'+e.rite+'”。');
  }else if(e.stage===6&&wait>=12){
    e.last=day;e.fest=(e.fest||0)+1;
    w.debt[e.gift]=Math.max(.1,w.debt[e.gift]-3);
    const remarks=['新来的孩子按照旧图，把灯挂回了和那一夜一模一样的位置。','全岛熄灯一刻，再依照远方留下的星图重新点亮。','有人问，天上的朋友会不会也在等岛上的回信？','一张手绘星图传了好几代。描得最深的，还是你点下的第一颗星。'];
    add(w,'第 '+e.fest+' 届'+e.rite,remarks[(e.fest-1)%remarks.length],'festival',{site:5,c:a,why:'回信已成为民俗。这次轮到'+A[e.gift].name+'受益，节日的相互帮忙减轻了当地的压力。'});
  }
}
function validDots(dots){
  return Array.isArray(dots)&&dots.length>=1&&dots.length<=6&&dots.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>Number.isFinite(x)&&x>=0&&x<=1));
}
function respond(w,dots){
  if(w.echo.stage!==4||!validDots(dots))return false;
  const saved=dots.map(p=>p.map(x=>Math.round(x*10000)/10000));
  w.commands.push({day:w.day,dots:saved});
  Object.assign(w.echo,{stage:5,dots:saved,reply:w.day,last:w.day,clock:0});
  add(w,'天空回信了','灯灭了一瞬，又一盏接一盏地亮了起来。'+w.echo.person+'的手记末尾，终于有人补上了第二种笔迹。','contact',{site:5,c:w.core.a,why:'第 '+w.day+' 日，你在他们的天空画下了 '+dots.length+' 个光点。'});
  return true;
}
function tick(w){
  if(w.town)S.closeDay(w);
  w.day++;
  sense(w);
  pressure(w);
  if(w.project&&w.day>=w.project.end)finish(w);
  if(!w.project)startProject(w);
  adoptCore(w);
  ecology(w);
  generation(w);
  S.grow(w,add);
  S.biome(w);
  S.purpose(w,add);
  if(w.day%6===0){
    const season=climate(w.day),{need:i,issue}=season,l=w.lots[i];
    if(l){
      const craft=works[i][l.c],friend=w.lots.findIndex((lot,j)=>lot&&j!==i&&works[j][lot.c].help===i);
      add(w,season.name+'里的'+craft.title,issue+'。'+l.agent+'当初想的办法派上了用场，'+A[i].success+'。','season',{c:l.c,site:i,
        why:'大家'+craft.verb+'。'+(friend>=0?'这次还得到了'+works[friend][w.lots[friend].c].title+'的支援。':'这门手艺已经传了 '+(w.day-l.d+1)+' 天。')});
    }
  }
  sky(w);
  if(w.day>=w.lifeFrom)S.openDay(w,w.day===w.lifeFrom?null:add);
}
const MAX_DAYS=500000;
function advance(w,n,halt=true){
  let k=0;
  n=Math.min(n,MAX_DAYS-w.day);
  for(;k<Math.floor(n);){
    const stage=w.echo.stage;
    tick(w);k++;
    if(halt&&stage===3&&w.echo.stage===4)break;
  }
  return k;
}
function replay(w,target=w.day,from=null){
  const clone=from?copy(from):create({name:w.name,seed:w.seed,week:w.plans[0].week,lifeFrom:w.lifeFrom??w.day});
  clone.name=w.name;
  clone.revisionAt=w.revisionAt||w.day+1;
  let pi=clone.plans.length,ci=clone.commands.length;
  for(let d=clone.day;d<=target;d++){
    while(w.plans[pi]&&w.plans[pi].from===d+1)plan(clone,w.plans[pi++].week);
    while(w.commands[ci]&&w.commands[ci].day===d)respond(clone,w.commands[ci++].dots);
    if(d<target)tick(clone);
  }
  return clone;
}
function recipe(w){return {seed:w.seed,lifeFrom:w.lifeFrom,revisionAt:w.revisionAt,name:w.name,plans:w.plans,commands:w.commands,day:w.day};}
// 游戏、独立演算包和壁纸统一使用这份校验，检查完成前不替换当前世界。
function validRecipe(r){
  return !!r&&Number.isSafeInteger(r.day)&&r.day>=0&&r.day<=MAX_DAYS&&
    Number.isInteger(r.seed)&&r.seed>=0&&r.seed<=4294967295&&typeof r.name==='string'&&r.name.length<=36&&!!r.name.trim()&&
    (r.lifeFrom==null||Number.isSafeInteger(r.lifeFrom)&&r.lifeFrom>=0&&r.lifeFrom<=MAX_DAYS)&&
    (r.revisionAt==null||Number.isSafeInteger(r.revisionAt)&&r.revisionAt>0&&r.revisionAt<=MAX_DAYS+1)&&
    Array.isArray(r.plans)&&r.plans[0]?.from===1&&r.plans.every((p,i)=>Number.isInteger(p?.from)&&p.from<=r.day+1&&
      (!i||p.from>r.plans[i-1].from)&&validWeek(p.week))&&
    Array.isArray(r.commands)&&r.commands.length<=1&&r.commands.every(c=>Number.isInteger(c?.day)&&c.day>=0&&c.day<=r.day&&validDots(c.dots));
}
function loadRecipe(r){
  if(!validRecipe(r))throw Error('无效的单岛存档');
  const w=replay(r);
  if(w.commands.length!==r.commands.length)throw Error('存档中的回信日期不成立');
  return w;
}
Object.assign(S,{MAX_DAYS,rites,validDots,copy,hash,noise,vec,sum,norm,rank,best,clamp,mix,isTool,validWeek,signal,readDay,currentWeek,currentProfile,climate,turn,turnSeason,city,pair,create,plan,sense,advance,respond,replay,recipe,validRecipe,loadRecipe});
})();
