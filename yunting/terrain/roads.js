/* 按实际河岸重建陆路网。先在两岸分别修路，再用三条水平桥面合并。
   小dot 的最短路直接取自铺出的路段，不允许跨水抄近道。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,T=Y.terrain,{clamp,R,F}=S;
const W=160,H=102,N=W*H,U=j=>j%W*4,V=j=>F(j/W)*4,hyp=Math.hypot;
const edgeKey=(a,b)=>a<b?a*1e5+b:b*1e5+a;
// 二叉最小堆，用于地形寻路和街道寻路。
function queue(){
 const ids=[],costs=[];
 return {add(i,c){
  let n=ids.length;
  while(n>0){let j=(n-1)>>1;if(costs[j]<=c)break;ids[n]=ids[j];costs[n]=costs[j];n=j}
  ids[n]=i;costs[n]=c
 },get length(){return ids.length},take(){
  let i=ids[0],k=ids.pop(),v=costs.pop(),n=ids.length;
  if(n){
   let p=0;
   while(2*p+1<n){
    let j=p*2+1;
    if(j+1<n&&costs[j+1]<costs[j])j++;
    if(costs[j]>=v)break;
    ids[p]=ids[j];costs[p]=costs[j];p=j
   }
   ids[p]=k;costs[p]=v
  }
  return i
 }}
}
function costField(z,narrow){
 const cost=new Float32Array(N),{n,s,buildings,channel}=z;
 for(let i=W*7;i<N-W;i++){
  const x=U(i),y=V(i),[m,r]=channel[y];
  const gap=Math.min(y-n[x],s[x]-y,x-8,632-x,Math.abs(x-m)-r);
  if(gap<(narrow?2:5))continue;
  // 路网步长是四格。小湾可能刚好凹在两点之间，路肩也要留在实地。
  if(z.field){
   const pad=narrow?1:3;
   if(n[x-2]+pad>y||n[x-1]+pad>y||n[x+1]+pad>y||n[x+2]+pad>y||
    s[x-2]-pad<y||s[x-1]-pad<y||s[x+1]-pad<y||s[x+2]-pad<y)continue;
   const sign=x<m?-1:1;
   if([y-2,y-1,y+1,y+2].some(v=>(x-channel[v][0])*sign-channel[v][1]<pad))continue
  }
  let a=1+Math.max(0,12-gap)*.12+(gap<5?26:0);
  for(const ridge of z.ridges)if(Math.abs(y-ridge[x][0])<ridge[x][1]*.5)a+=.35;
  cost[i]=a
 }
 for(const b of buildings){
  let pad=b.w*.38;
  for(let u=F((b.x-pad-13)/4);u<=(b.x+pad+13)/4;u++)
  for(let row=F((b.y-b.w*.86)/4);row<=(b.y+20)/4;row++){
   const j=u+row*W;
   if(!cost[j])continue;
   const dx=Math.abs(b.x-U(j)),dy=V(j)-b.y;
   if(dx<pad+2&&dy>-b.w*.68&&dy<6){
    if(narrow&&(dy<-b.w*.48||dx>pad-2))cost[j]+=24;else cost[j]=0
   }
   else if(dx<pad+9&&dy<9)cost[j]+=6;
   else if(dy<16)cost[j]+=1.2
  }
 }
 for(const [name,[cx,cy]] of Object.entries(z.spots)){
  const r=name==='tower'?18:name==='depot'?9:14;
  for(let i=F((cx-r)/4);i<=(cx+r)/4;i++)for(let j=F((cy-r-4)/4);j<=(cy+5)/4;j++){
   const k=i+j*W;
   if(cost[k]&&Math.hypot(U(k)-cx,V(k)-cy+6)<r)cost[k]+=4.2
  }
 }
 for(const {x,y,rx} of z.wonders||[]){
  for(let u=F((x-rx)/4);u<=(x+rx)/4;u++)for(let v=F((y-18)/4);v<=(y+3)/4;v++){
   const index=v*W+u;
   if(cost[index]&&Math.abs(U(index)-x)<rx*.72)cost[index]+=4.8
  }
 }
 return cost
}
function planner(z,cost){
 const seen=new Uint32Array(N),dist=new Float32Array(N),parent=new Int32Array(N);
 const dirs=[-1,1,-W,W,-W-1,-W+1,W-1,W+1];
 const baseCopper=z.memory.town[1],baseCrystal=z.memory.town[0];
 const bySite=z.field?new Int8Array(N).fill(-1):null;
 let epoch=0;
 function near([x,y]){
  let best,score=Infinity;
  for(let r=0;r<=5;r++){
   for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
    const i=R(x/4)+dx+(R(y/4)+dy)*W;
    if(!cost[i])continue;
    const d=hyp(x-U(i),y-V(i))+Math.min(1,cost[i])*.34;
    if(d<score&&z.dist((x+U(i))/2,(y+V(i))/2)>3){best=i;score=d}
   }
   if(best!=null)return best
  }
  throw new NoPassage('没有门前道路 '+x+'/'+y)
 }
 function path(start,end){
  if(start===end)return [end];
  const heap=queue(),ex=U(end),ey=V(end);
  const startBank=Math.sign(U(start)-z.channel[V(start)][0]);
  epoch++;
  parent[start]=-1;seen[start]=epoch;dist[start]=0;heap.add(start,0);
  while(heap.length){
   const i=heap.take();if(i===end)break;
   const from=parent[i],dv=i-from,d=dist[i];
   for(let k=0;k<8;k++){
    const delta=dirs[k],j=i+delta;
    if(!cost[j])continue;
    if(k>=4&&(!cost[i+(k%2?1:-1)]||!cost[i+(k<6?-W:W)]))continue;
    const x=U(j),y=V(j);
    if((x-z.channel[y][0])*startBank<0)continue;
    if(bySite&&bySite[j]<0)bySite[j]=z.district(x,y);
    const copper=bySite?Number(bySite[j]===1):baseCopper,crystal=bySite?Number(bySite[j]===0):baseCrystal;
    const turn=dv!==delta&&from!==-1?.45+.85*copper+.45*crystal:0;
    const value=d+cost[j]*(k<4?1:1.415+copper*1.38)+turn;
    if(seen[j]===epoch&&dist[j]<=value+.00002)continue;
    dist[j]=value;parent[j]=i;seen[j]=epoch;
    heap.add(j,value+(.56/4)*hyp(ex-x,ey-y))
   }
  }
  if(seen[end]!==epoch)return null;
  const list=[];
  for(let i=end;i>=0;i=parent[i]){list.push(i);cost[i]=Math.min(cost[i],.57)}
  return list.reverse()
 }
 return {near,path}
}
function travel(coords){
 const list=[coords[0]],pieces=[];let length=0;
 for(let j=1;j<coords.length;j++){
  const [x,y]=list.at(-1),dx=coords[j][0]-x,dy=coords[j][1]-y,d=hyp(dx,dy);
  if(d<.001)continue;
  pieces.push({x,y,dx,dy,d,start:length});length+=d;list.push(coords[j])
 }
 function sample(t){
  if(!pieces.length)return {x:list[0][0],y:list[0][1],dir:1};
  const at=length*clamp(t);let a=0,b=pieces.length-1;
  while(a<b){const j=(a+b)>>1,q=pieces[j];if(at>q.start+q.d)a=j+1;else b=j}
  const q=pieces[a],u=(at-q.start)/q.d;
  return {x:q.x+u*q.dx,y:q.y+u*q.dy,dir:q.dx<0?-1:1}
 }
 return {list,pieces,length,sample}
}
class NoPassage extends Error {}
function connect(z){
 // 潮水可能从桥台后面切出窄湾。正常路网走不通时给桥台背后填一条陆堤，
 // 再向实地寻路。即使是窄路，脚底也始终留在陆地或真正的桥面。
 try{return wire(z,false)}catch(e){if(!(e instanceof NoPassage))throw e}
 z.causeways=true;
 for(const [x,y,r] of z.bridges)for(const d of [-1,1])z.shorePad(x+d*(r+12),y-20,y+14,14,10);
 try{return wire(z,false)}catch(e){if(!(e instanceof NoPassage))throw e}
 z.narrow=true;
 return wire(z,true)
}
function wire(z,narrow){
 const {buildings:homes,bridges}=z,targets=homes.map(b=>({p:b.porch,side:b.bank}));
 for(const [x,y,r] of bridges)for(let d of [-1,1])targets.push({p:[x+d*r,y],side:d});
 const cost=costField(z,narrow),nav=planner(z,cost);
 const roads=z.roads=[],graph=new Map(),point=new Map(),links=new Map();
 const tie=(a,b,rank,deck=false)=>{
  if(a===b)return;
  const key=edgeKey(a,b);
  if(links.has(key)){const old=links.get(key);old.rank=Math.max(old.rank,rank);return}
  const u=point.get(a),v=point.get(b),d=hyp(u[0]-v[0],u[1]-v[1]);
  if(!graph.has(a))graph.set(a,new Map());
  if(!graph.has(b))graph.set(b,new Map());
  graph.get(a).set(b,d);graph.get(b).set(a,d);
  const entry={path:[u,v],rank,deck};
  if(d>.05)roads.push(entry);
  links.set(key,entry)
 };
 for(const [i,t] of targets.entries()){
  point.set(N+i,t.p);
  const a=t.at=nav.near(t.p);
  point.set(a,[U(a),V(a)]);
  tie(N+i,a,i>=16||i===13?2:1)
 }
 for(let i=0;i<3;i++)tie(N+16+i*2,N+17+i*2,2,true);
 const parent=targets.map((v,i)=>i),degree=targets.map(()=>0);
 const find=i=>parent[i]===i?i:(parent[i]=find(parent[i]));
 const choices=[];
 for(let i=0;i<targets.length;i++)for(let j=i+1;j<targets.length;j++){
  const a=targets[i],b=targets[j];
  if(a.side!==b.side)continue;
  const dx=Math.abs(a.p[0]-b.p[0]),dy=Math.abs(a.p[1]-b.p[1]);
  const strength=z.field?Number(z.district(...a.p)===1&&z.district(...b.p)===1):z.memory.town[1];
  const bias=strength*(dx+dy-hyp(dx,dy))*.76;
  const d=(hyp(dx,dy)+bias)*(i===13||j===13?.85:1)*(i>=16?1.1:1);
  choices.push({i,j,d})
 }
 choices.sort((a,b)=>a.d-b.d);
 const build=({i,j},rank)=>{
  const path=nav.path(targets[i].at,targets[j].at);
  if(!path)return false;
  for(let n=0;n<path.length;n++){
   const a=path[n];
   if(!point.has(a))point.set(a,[U(a),V(a)]);
   if(n)tie(path[n-1],a,rank)
  }
  parent[find(j)]=find(i);degree[i]++;degree[j]++;return true
 };
 const extra=[];
 for(const pair of choices){
  const {i,j}=pair;
  if(find(i)===find(j)){extra.push(pair);continue}
  build(pair,i===13||j>=16||j===13?2:1)
 }
 for(let i=0;i<22;i++)if(find(i)!==find(targets[i].side<0?16:17))throw new NoPassage('未连通门牌 '+i+' / '+z.id);
 let spare=10;
 for(const pair of extra){
  const {i,j,d}=pair;
  if(!spare||d>188||degree[i]>=4||degree[j]>=4||degree[i]>1&&degree[j]>1)continue;
  if(build(pair,i===13||j===13?2:j>=16?1:0))spare--
 }
 const junctions=z.junctions=[];
 for(const [i,linksAt] of graph){
  if(linksAt.size<3)continue;
  const p=point.get(i);
  if(junctions.some(o=>hyp(o.point[0]-p[0],o.point[1]-p[1])<12))continue;
  junctions.push({point:p,main:[...linksAt.keys()].some(n=>links.get(edgeKey(i,n)).rank===2)})
 }
 const paths=new Map();
 function route(a,b){
  const key=a*16+b;
  if(paths.has(key))return paths.get(key);
  const start=N+a,end=N+b,queueing=queue(),dist=new Map([[start,0]]),prev=new Map();
  queueing.add(start,0);
  while(queueing.length){
   const i=queueing.take();if(i===end)break;
   for(const [next,d] of graph.get(i)){
    const len=dist.get(i)+d;
    if(dist.has(next)&&len>=dist.get(next))continue;
    dist.set(next,len);prev.set(next,i);queueing.add(next,len)
   }
  }
  if(!dist.has(end))throw Error('无法送达 '+a+'/'+b);
  const seq=[];
  for(let j=end;j!=null;j=prev.get(j))seq.push(point.get(j));
  seq.reverse();
  if(a>=13)seq.unshift(homes[a].entry);
  if(b>=13)seq.push(homes[b].entry);
  const path=travel(seq);
  paths.set(key,path);paths.set(b*16+a,travel(seq.slice().reverse()));return path
 }
 z.route=route;z.length=roads.reduce((n,{path:[a,b]})=>n+hyp(b[0]-a[0],b[1]-a[1]),0);
}
// 两头各留一小段减速，途中匀速。桥灯回放使用相同曲线的逆函数。
const lead=.18,soft=.86,scale=1-soft*lead;
function pace(t,inverse=false){
 const a=t>.5,u=clamp(a?1-t:t),v=inverse?u*scale:u;
 let d;
 if(inverse){
  const base=1-soft;
  d=v>=lead*(1-soft*.5)?v+lead*soft*.5:2*v/(base+Math.sqrt(base**2+2*soft*v/lead))
 }else d=(v>=lead?v-lead*soft*.5:(1-soft)*v+soft*v*v/(2*lead))/scale;
 return a?1-d:d
}
Object.assign(T,{connect,travel,pace});
})();
