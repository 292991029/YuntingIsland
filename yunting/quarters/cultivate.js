/* 一块宅地对应一个街坊，按北到南、由西到东排开。地块是竞争的采样点，
   不是矩形边界。时段、来过几天、临近地块的旧习惯共同参与分配。 */
(()=>{
'use strict';
const Y=Yunting,T=Y.terrain,S=Silicon,Q=Y.quarters;
const {vec,clamp,hash,rank,sum}=S;
const grid=(n,m,k=0)=>vec(()=>vec(()=>k,m),n);
const sandBox=()=>({gather:0,loose:[],boxes:[],grind:null,shipments:[]});
const blank=()=>({
 v:1,day:0,past:[],hours:grid(7,4),joins:grid(7,7),depth:vec(),hits:vec(),last:vec(),
 levels:vec(),works:{gear:0,cut:0,delivery:null,panes:[],stock:grid(7,7),night:null,sand:sandBox()},
 power:grid(16,7),cells:vec(()=>({kind:7,age:0,was:7,wait:0,bid:7}),16)
});
const unit=(n,m)=>v=>Array.isArray(v)&&v.length===n&&v.every(t=>Number.isFinite(t)&&t>=0&&t<=m);
const matrix=(n,k,m)=>v=>Array.isArray(v)&&v.length===n&&v.every(unit(k,m));
const index=k=>Number.isInteger(k)&&k>=0&&k<=7;
function valid(b,day){
 const record=a=>Array.isArray(a)&&a.length===5&&a.every(Number.isSafeInteger)&&a[0]>0&&a[1]===a[0]+1&&a[1]<=day&&a[2]>=0&&a[2]<13&&a[3]>=0&&a[3]<13&&a[2]!==a[3]&&a[4]>=0&&a[4]<7;
 const m=b?.works;
 const box=m?.sand;
 if(box!=null){
  const stamp=n=>Number.isSafeInteger(n)&&n>0&&n<=day;
  const dates=(r,n)=>Array.isArray(r)&&r.length===n&&r.every((v,i)=>stamp(v)&&(!i||v>r[i-1]));
  if((box.gather!==0&&!stamp(box.gather))||!Array.isArray(box.loose)||box.loose.length>2||!dates(box.loose,box.loose.length)
    ||!Array.isArray(box.boxes)||box.boxes.length>2||!box.boxes.every(r=>dates(r,3))||box.grind!=null&&!dates(box.grind,3)
    ||!Array.isArray(box.shipments)||box.shipments.length>8||!box.shipments.every(r=>dates(r,4)))return false
 }
 if(m?.stock&&!matrix(7,7,day)(m.stock))return false;
 for(const row of [m?.night,m?.yesterday])if(row&&(!Array.isArray(row)||row.length!==5||!row.every(Number.isSafeInteger)
   ||row.some((v,i)=>v<0||v>(i===2||i===3?12:6))||row[0]===row[1]||row[2]===row[3]))return false;
 if(!m||!Array.isArray(m.panes)||m.panes.length>8||!m.panes.every(record)||m.delivery!=null&&!record(m.delivery)
   ||![m.cut,m.gear].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=day)||!unit(7,3)(b.levels))return false;
 return b?.v===1&&b.day===day&&Array.isArray(b.past)&&b.past.length<=7&&b.past.every(matrix(7,4,1))
  &&unit(7,day)(b.last)&&unit(7,day)(b.hits)&&unit(7,64)(b.depth)&&matrix(7,7,64)(b.joins)
  &&matrix(7,4,8)(b.hours)&&matrix(16,7,1.001)(b.power)&&Array.isArray(b.cells)&&b.cells.length===16
  &&b.cells.every(c=>c&&index(c.kind)&&index(c.was)&&Number.isSafeInteger(c.age)&&c.age>=0&&c.age<=day&&Number.isSafeInteger(c.wait)&&c.wait>=0&&c.wait<=day)
  &&(b.sites==null||Array.isArray(b.sites)&&b.sites.length<=7)
}
const practices={model:0,draw:0,code:1,write:2,sheet:1,read:3,music:4,adventure:5,match:5,factory:5,rest:6};
// 未指明用途的编辑器不被推断为编程。伴奏可独立成街，不凭建模或竞技游戏的副属性虚造街区。
function sample(row){
 const a=grid(7,4),links=new Set();let last=-1;
 const link=(i,j)=>{if(i>=0&&j>=0&&i!==j)links.add(i*7+j)};
 const list=row.map(tool=>S.tools[tool.replace(/\+$/,'')][1]);
 const rests=list.filter(i=>i==='rest').length;
 for(let j=0;j<4;j++){
  const act=list[j],p=practices[act]??(act==='cut'?4:act==='surf'?3:-1);
  if(p===6){if(rests===4)a[6][j]=1;continue}
  const bg=row[j].endsWith('+');
  if(p<0){if(bg){a[4][j]=.62;link(last,4);last=4}continue}
  a[p][j]=act==='surf'?.30:act==='cut'?.68:bg?.84:1;
  if(act==='cut'){a[0][j]=.46;link(0,4)}
  if(bg&&p!==4){a[4][j]=.62;link(p,4)}
  link(last,p);last=p
 }
 if(!sum(a.map(sum)))a[6].fill(.4);
 return {a,links}
}
const anchor=[[.57,.02],[.22,.44],[.23,.32],[.46,.89],[.72,.29],[.63,.75],[.19,.86]];
const clock=[[.09,.31],[.4,.1],[.78,.38],[.91,.89]];
const near=vec(i=>[i%4>0?i-1:-1,i%4<3?i+1:-1,i-4,i+4].filter(j=>j>=0&&j<16),16);
function targets(seed,b){
 const aim=[],mass=[];
 for(let k=0;k<7;k++){
  const a=b.hours[k],vol=sum(a);
  let x=0,y=0;
  for(let j=0;j<4;j++){x+=clock[j][0]*a[j];y+=clock[j][1]*a[j]}
  const dx=k===0?.28:k===3?.43:.58,dy=k===0?.12:k===3?.29:.42;
  aim.push([anchor[k][0]*(1-dx)+dx*x/(vol||1)+(hash(seed,k,115)%23-11)/180,
   anchor[k][1]*(1-dy)+dy*y/(vol||1)+(hash(seed,k,261)%17-8)/160]);
  // 每周只出现一两次的熟客也能拥有一小片土地。偶然的一次只留下微小的痕迹。
  const repeat=clamp((b.depth[k]-.7)/2.15);
  mass.push(Math.pow(Math.max(0,vol-.047),.79)*(.09+.91*repeat)*(k===6?.72:1))
 }
 return {aim,mass:S.norm(mass)}
}
function fit(b,seed){
 const {aim,mass}=targets(seed,b);
 // 以平滑的空间竞争调节面积。每行代表一户，每列代表一种用途。
 // 限制总量同时保留局部优势，避免全岛十六户都只选第一名。
 const score=vec(i=>{
  const x=(i%4+.5)/4,y=(Math.floor(i/4)+.5)/4;
  return vec(k=>{
   if(!mass[k])return 0;
   const [u,v]=aim[k],dist=(x-u)**2+.92*(y-v)**2;
   const adj=sum(near[i].map(j=>b.power[j][k]))/near[i].length;
   const trade=T.order[i],native=Y.jobs[trade]?.[1]===k?.38:0;
   const noisy=(hash(seed,i,k,923)%91-45)*.004;
   return Math.exp(-15.4*dist+.68*b.power[i][k]+1.23*adj+native+noisy)*mass[k]
  })
 },16);
 for(let n=0;n<22;n++){
  const have=vec();
  for(let i=0;i<16;i++){
   const row=score[i],s=sum(row)||1;
   for(let k=0;k<7;k++)have[k]+=(row[k]/=s)
  }
  if(n===21)break;
  for(let k=0;k<7;k++)if(have[k]){
   const alpha=16*mass[k]/have[k];
   for(let i=0;i<16;i++)score[i][k]*=alpha
  }
 }
 return score
}
function evolve(w,q){
 const d=w.day,b=valid(q.blocks,d-1)?q.blocks:blank();
 const {a,links}=sample(w.today);
 b.past.push(a);if(b.past.length>7)b.past.shift();
 for(let k=0;k<7;k++){
  for(let j=0;j<4;j++){
   let n=0;for(const v of b.past)n+=v[k][j];
   b.hours[k][j]+=(n-b.hours[k][j])*.142
  }
  const n=sum(a[k]);
  if(n){b.hits[k]++;b.last[k]=d}
  b.depth[k]=b.depth[k]*.974+Math.min(1,n);
  const target=b.depth[k]<1.38?0:b.depth[k]<3.45?1:b.depth[k]<6.85?2:3;
  if(target>b.levels[k]||d-b.last[k]>17)b.levels[k]=target;
  for(let i=0;i<7;i++)b.joins[k][i]=b.joins[k][i]*.967+Number(links.has(k*7+i))
 }
 const voice=fit(b,w.seed),old=b.power;
 // 先安顿手艺，随后才改院子。连着几天出现更强的邻里，才会更换门前的设施。
 for(let i=0;i<16;i++){
  const c=b.cells[i],row=b.power[i]=T.mix(old[i],voice[i],d<=1?0:.127);
  const k=T.top(row),cur=c.kind;
  const warm=d-b.last[k]<16&&b.depth[k]>1.38&&row[k]>.205;
  if(k!==cur&&warm&&(cur===7||row[k]>row[cur]+.082||d-b.last[cur]>19)){
   c.wait=c.bid===k?c.wait+1:1;c.bid=k;
   if(c.wait>=(cur===7?2:4)){
    c.was=c.kind;c.kind=k;c.age=c.wait=0
   }
  }else c.wait=0;
  c.age++
 }
 const work=b.works;
 if(work.delivery&&work.panes.length<8)work.panes.push(work.delivery);
 work.delivery=null;
 const ready=k=>b.cells.filter(c=>c.kind===k&&c.age>=12).length>0&&b.levels[k]===3;
 const local=k=>b.cells.flatMap((c,i)=>c.kind===k&&T.order[i]<13?[T.order[i]]:[]);
 // 昨晚的 19:21 班次已经完成，今早才把货用于本地设施。保留各街收货总数和今、昨两次班次。
 const stock=work.stock??=grid(7,7);
 if(work.night){const [a,k]=work.night;stock[a][k]++}
 work.yesterday=work.night??null;work.night=null;
 const routes=[];
 for(const id of links){
  const a=Math.floor(id/7),k=id%7;
  if(b.joins[a][k]<2.5||!local(a).length||!local(k).length||a===0&&k===5)continue;
  const score=Math.log1p(b.joins[a][k])/(stock[a][k]+2);
  routes.push({a,k,score})
 }
 if(routes.length){
  const {a,k}=routes.sort((u,v)=>v.score-u.score)[0],from=local(a),to=local(k),n=stock[a][k];
  work.night=[a,k,from[n%from.length],to[n%to.length],hash(w.seed,d,387,25)%7]
 }
 if(ready(5)&&local(5).length&&local(1).length&&b.joins[1][5]>=5&&stock[1][5]>=5&&!work.gear)work.gear=d;
 // 前一晚建模后去夜市，山上还没有磨坊时，摊主会把晶砂留下。七天内攒够三份封一匣，
 // 最多暂存两匣，每匣再等十四天。只在山坡有了住宅、夜市有了齿轮之后才有可能磨成片。
 const sand=work.sand??=sandBox(),from=local(0),to=local(5),j=work.panes.length;
 const able=!!(from.length&&to.length&&work.gear);
 sand.loose=sand.loose.filter(t=>d-t<=7);sand.boxes=sand.boxes.filter(r=>d-r[2]<=14);
 if(sand.gather&&sand.gather===d-1){
  sand.loose.push(d-1);
  if(sand.loose.length===3){
   if(sand.boxes.length===2)sand.boxes.shift();
   sand.boxes.push(sand.loose);sand.loose=[]
  }
 }
 sand.gather=0;
 // 不论用的是新料还是寄存的晶砂，磨片、送片、上窗分三天。一次只开一班。
 if(work.cut&&work.cut===d-1&&j<8){
  if(able){
   work.delivery=[d-1,d,from[j%from.length],to[j%to.length],hash(w.seed,d,313,78)%7];
   if(sand.grind)sand.shipments.push([...sand.grind,d])
  }else if(sand.grind&&d-sand.grind[2]<=14&&sand.boxes.length<2)sand.boxes.unshift(sand.grind)
 }
 sand.grind=null;
 if(j+Number(!!work.delivery)<8){
  if(links.has(5)&&!from.length&&to.length)sand.gather=d;
  if(able&&links.has(5))work.cut=d;
  else if(able&&sand.boxes.length){sand.grind=sand.boxes.shift();work.cut=d}
 }else{sand.loose=[];sand.boxes=[]}
 b.day=d;q.blocks=b
}
const stage=(b,k)=>k===7?0:b.levels[k];
const count=b=>vec(k=>b.cells.filter(c=>c.kind===k).length,8);
const cellOf=id=>T.order.indexOf(id);
function report(b){
 return rank(count(b)).flatMap(k=>{
  const members=b.cells.flatMap((c,i)=>c.kind===k?[T.order[i]]:[]);
  if(!members.length)return [];
  return [{k,label:Q.labels[k],members,stage:stage(b,k),seen:b.hits[k]||0,ago:b.day-(b.last[k]||0),
   slot:k===7?0:T.top(b.hours[k]),x:sum(members.map(i=>cellOf(i)%4))/members.length,y:sum(members.map(i=>Math.floor(cellOf(i)/4)))/members.length}]
 })
}
Object.assign(Q,{valid,blank,sample,targets,evolve,report,stage,cellOf,count});
})();
