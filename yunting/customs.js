/* 接力发明、庭院的季候和一扇向外的窗。只使用已交接的礼物和模拟周表。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,{hash,clamp,best}=S;
const stages=['商量','动手','出岔子','换个办法','开张'];
const patterns=[
 [[.5,.5]],[[.24,.65],[.76,.35]],[[.13,.68],[.49,.23],[.9,.61]],
 [[.21,.21],[.82,.17],[.73,.86],[.13,.8]],
 [[.50,.05],[.73,.87],[.06,.34],[.94,.34],[.27,.87]],
 [[.5,.08],[.87,.31],[.87,.68],[.5,.92],[.13,.68],[.13,.31]]
];
const sampleAt=(w,h)=>{
 const t=h<5||h>=21?3:h<11?0:h<16?1:2,s=S.signal(w.today[t]);
 return {...s,k:best(s.value),time:t};
};
function startIdea(w){
 // 挑一件最近没做过的小物。最新的信物、手艺之间的搭配和自己的好奇心都有机会成为起因。
 const previous=w.inventions||[],recent=w.archive.find(x=>x.returning)||w.archive[0]||null;
 const candidates=S.ideas.filter(it=>!previous.slice(0,6).some(a=>a.id===it.id));
 let score=-1,chosen;
 for(const it of candidates){
  const k=it.craft,weight=.25+w.culture[k]*2+w.recent[k]*.63+(recent&&it.prop===recent.prop?1.23:0)+(w.workType===k?.21:0);
  const s=(hash(w.seed,w.day,it.id,398)/4294967296)**(1/weight);
  if(s>score){score=s;chosen=it}
 }
 const origin=recent?.b??(w.seed%13),c=chosen.craft;
 const helper=Y.jobs.map((j,i)=>({i,s:i===origin?-1:
   (j[1]===c?.56:0)+w.link[c][j[1]]+Math.min(w.friend[i][origin],5)*.05+hash(w.seed,w.day,i,c)/4294967296
 })).sort((a,b)=>b.s-a.s)[0].i;
 return {id:chosen.id,since:w.day,origin,helper,by:recent?.id||null,prop:recent?.prop||'sprout',step:0}
}
function newCustoms(w){
 w.inventions??=[];w.signal??={stage:0,last:0,dots:[],returns:0};
 let q=w.quest;
 if(!q||w.day-q.since>=5){
  if(q){w.inventions.unshift({...q,done:w.day-1});w.inventions.length=Math.min(9,w.inventions.length)}
  q=w.quest=startIdea(w)
 }
 q.step=w.day-q.since;
 const g=w.style,adj=S.rank(w.link[g]).find(k=>k!==g);
 // 两种工艺连续出现，才为它们架设合用的装置。否则采用长期第二手艺。
 const secondary=w.link[g][adj]>.018?adj:S.rank(w.culture).find(k=>k!==g);
 w.fusion={primary:g,secondary,...S.blends[g][secondary]};
 const e=w.signal,age=w.day-e.last,mail=w.archive,steadiness=1-S.sum(w.raw.map((x,i)=>Math.abs(x-w.base[i])))*.5;
 const step=()=>{e.stage++;e.last=w.day};
 if(e.stage===0&&w.day>=4&&new Set(mail.map(x=>Y.gateOf[x.courier])).size===3){step();e.first=mail[0].b;e.sign=w.style}
 else if(e.stage===1&&age>=3&&w.stats.returned>=3&&new Set(mail.map(x=>x.b)).size>=5){step();e.stable=steadiness>.75}
 else if(e.stage===2&&age>=4&&w.inventions.length>=2&&w.garden.length>=5){step();e.builder=w.inventions[0].origin}
 else if(e.stage===3&&age>=4&&w.inventions.length>=3&&w.garden.length>=10){step();e.beacon=w.fusion.title}
 else if(e.stage===5&&age>=2){step();e.rite=S.rites[e.dots.length-1]}
 else if(e.stage===6&&age>=12){e.returns++;e.last=w.day}
}
function reply(w,dots){
 if(typeof dots==='number')dots=patterns[dots-1];
 if(w.signal.stage!==4||!S.validDots(dots))return false;
 Object.assign(w.signal,{stage:5,dots:dots.map(a=>a.map(x=>Math.round(x*1000)/1000)),last:w.day,received:w.day});return true
}
function projectEvent(w,s){
 const q=w.quest;if(!q)return null;
 const back=s===16*20+12,reuse=s===20*20+2&&w.inventions.length;
 if(!back&&!reuse&&s!==10*20+6)return null;
 const entry=reuse?w.inventions[hash(w.seed,w.day,47)%w.inventions.length]:q;
 const {origin,helper,step}=entry,idea=S.ideas[entry.id];
 const prop=reuse||back||step>=3?idea.prop:step===0?q.prop:Y.jobs[helper][0];
 return {id:'Q'+w.day+'.'+s,day:w.day,slot:s,visit:true,returning:false,
  project:entry.id,step:reuse?5:step,a:back?helper:origin,b:back?origin:helper,
  style:idea.craft,courier:hash(w.seed,w.day,s,711)%7,prop}
}
function projectText(e,people,visitors,phase){
 const it=S.ideas[e.project],A=people[e.a].pet.name,B=people[e.b].pet.name,V=visitors[e.courier].name;
 const what=[it.wish,it.make,it.problem,it.fix,it.result,it.reuse][e.step];
 const end=phase==='after';
 return {title:it.name+' · '+(stages[e.step]||'又派上用场'),
  note:(end?B+'接过了'+A+'捎来的东西。':A+'托'+V+'去找'+B+'。')+what+'。'}
}
function skyNote(w){
 const e=w.signal;
 return [
  null,['三张相同的航单','三处门厅记下的天象，竟然有同一个时刻表。'],
  ['盖住一盏灯',e.stable?'小dot 熄了一盏灯。天上的光依旧准时亮起。':'窗户暗了下来。云后面还有一点光。'],
  ['向外的窗','图纸背面有一句小字。“万一那边也看得见呢？”'],
  ['他们在向外看','三处门厅把灯排成问候，等天空也画几个点。'],
  ['另一种笔迹','小dot 正在临摹那 '+e.dots.length+' 颗星。'],
  [e.rite||'灯会',e.last===w.day?'又到约好的日子。三座桥都挂起了同一幅星图。':'一张回信变成了岛上的节日。']
 ][e.stage]
}
Object.assign(Y,{sampleAt,newCustoms,projectEvent,projectText,stages,patterns,reply,skyNote});
})();
