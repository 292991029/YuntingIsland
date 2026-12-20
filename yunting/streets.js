// 同一份街图用于绘制、走路和门前交接。局部坐标以 640×470 为基准。
(() => {
'use strict';
const Y=globalThis.Yunting={}, {clamp}=Silicon;
const shore=[12,216,26,196,43,186,61,163,86,152,103,129,128,113,154,111,173,92,214,84,247,73,289,70,317,82,354,70,408,72,435,84,468,86,490,103,521,109,533,133,565,147,580,172,600,185,606,204,624,217,630,238,620,262,601,271,595,288,562,299,552,310,518,315,499,335,469,332,449,342,411,351,364,350,341,357,302,354,276,348,245,349,217,344,202,348,165,341,133,329,107,315,83,309,58,295,37,280,27,255,12,243];
const river=[[395,72,11],[383,108,12],[381,139,10],[378,158,11],[358,178,10],[351,209,12],[336,229,12],[327,253,14],[312,265,10],[282,283,11],[273,301,12],[266,323,16],[265,348,15]];
function riverAt(y){
 let j=1;while(j<river.length-1&&river[j][1]<y)j++;
 const [x1,y1,r1]=river[j-1],[x2,y2,r2]=river[j],f=clamp((y-y1)/(y2-y1));
 return [Math.round(x1*(1-f)+x2*f),Math.round(r1*(1-f)+r2*f)]
}
// 门牌 x, y, 住宅宽度, 院子朝向, 院前路口。最后三栋才是场景小dot入口。
const buildings=[
 [193,201,60,1,'f'],[88,217,60,-1,'k'],[331,104,58,-1,'d'],
 [444,127,60,-1,'o'],[534,175,56,1,'r'],[217,111,54,1,'b'],
 [231,261,56,-1,'i'],[533,269,60,-1,'v'],[427,204,58,1,'t'],
 [158,307,56,1,'m'],[129,154,58,1,'a'],[446,301,57,1,'x'],
 [354,317,59,-1,'z'],[287,185,94,1,'g'],[377,253,51,1,'u'],[78,277,50,-1,'l']
].map(([x,y,w,sign,node],i)=>({i,x,y,w,sign,node,entry:[x,y+1],porch:[x+(i<13?13*sign:0),y+(i<13?17:12)]}));
const nodes={a:[142,173],b:[231,131],c:[260,114],d:[317,122],e:[168,155],f:[206,223],g:[287,201],h:[260,215],i:[217,280],j:[133,230],k:[74,236],l:[78,290],m:[172,324],n:[256,301],o:[431,146],p:[356,139],q:[408,139],r:[548,194],s:[481,177],t:[440,222],u:[377,266],v:[520,287],w:[409,238],x:[459,319],y:[410,326],z:[341,334],
 aa:[302,301],ab:[325,210],ac:[383,210],ad:[467,252],ae:[139,265],af:[313,247],ag:[335,169],ah:[495,215],ai:[107,177],aj:[569,218],ak:[251,292],al:[106,295],am:[387,284],an:[111,236],ao:[489,137],ap:[212,155],aq:[481,300],ar:[111,256],as:[112,279],at:[568,271],au:[191,258],av:[409,259],aw:[145,190],ax:[150,222],ay:[137,213],az:[287,100],ba:[487,239],bb:[338,264],bc:[186,260],bd:[149,259],be:[129,313]};
const lines=['ai a e ap b c az d p q o ao s r','k an j ax f h g ab ac t ah r','k ar as l al ae j','al be m i ak n aa z y x aq v at aj r','i bc bd ae','i au f','h af ak','ab af','ac w t','w av u am y','u bb aa','ad u','ad ah aj','v ad','s t','d ag ab','ag p','a aw ay ax','ay j','aw e','ah ba ad'];
const graph={},streets=[];
for(let [i,b] of buildings.entries()){
 const tag='@'+i;nodes[tag]=b.porch;
 if(Math.hypot(nodes[b.node][0]-b.porch[0],nodes[b.node][1]-b.porch[1])<5)nodes[b.node]=b.porch;
 lines.push(tag+' '+b.node)
}
for(const chain of lines){
 const keys=chain.split(' ');for(let j=0;j<keys.length-1;j++){
  let a=keys[j],b=keys[j+1],p=nodes[a],q=nodes[b];
  const d=Math.hypot(p[0]-q[0],p[1]-q[1]);
  (graph[a]??={})[b]=d;(graph[b]??={})[a]=d;if(d>.5)streets.push([p,q]);
 }
}
// 绘制与取点共用的弧线表，双向走同一组插值点。桥面和门槛必须是直线。
const main=['p q o','p ag ab','f h g ab ac w av u','h af ak n aa bb u'];
const back=['ai a','aw e','ay j','j ae','al be','bd ae','ah ba ad','ah aj','v at aj','w t','d ag','i bc bd','ac t','i au','az d','s t','am y'];
const keyOf=(p,q)=>p.join(',')+'/'+q.join(',');
function segments(lines){
 const set=new Set();
 for(const line of lines){
  const a=line.split(' ');
  for(let j=1;j<a.length;j++)for(const [u,v] of [[a[j-1],a[j]],[a[j],a[j-1]]])set.add(keyOf(nodes[u],nodes[v]))
 }
 return set
}
const primary=segments(main),trail=segments(back),arcMap=new Map(),junctions=[];
const roads=streets.map(([p,q],j)=>{
 const [x,y]=p,dx=q[0]-x,dy=q[1]-y,d=Math.hypot(dx,dy),key=keyOf(p,q);
 const deck=!dy&&[139,210,301].includes(y),rank=primary.has(key)?2:trail.has(key)?0:1;
 const count=deck||d<13?1:Math.ceil(d/7),amp=Math.min(1.82,d*.042)*(j%2?-1:1),path=[p];
 for(let i=1;i<count;i++){
  const t=i/count,side=key===keyOf(nodes.d,nodes.ag)?-1.8*Math.sin(Math.PI*t):amp*Math.sin(Math.PI*t*(d>47?2:1));
  let u=x+t*dx-dy*side/d,v=y+t*dy+dx*side/d;
  const [bank,r]=riverAt(v);
  if(Math.abs(u-bank)<r+4){u=x+t*dx;v=y+t*dy}
  path.push([u,v])
 }
 path.push(q);arcMap.set(key,path);arcMap.set(keyOf(q,p),[...path].reverse());
 return {path,rank,deck}
});
for(const [key,edges] of Object.entries(graph)){
 const point=nodes[key],ways=Object.keys(edges).filter(k=>edges[k]>1&&!trail.has(keyOf(point,nodes[k])));
 if(ways.length>=3)junctions.push({point,main:ways.some(k=>primary.has(keyOf(point,nodes[k])))})
}
function pathCoords(coords){
 const chain=[coords[0]];
 for(let j=1;j<coords.length;j++){
  const road=arcMap.get(keyOf(coords[j-1],coords[j]));
  if(road)chain.push(...road.slice(1));else chain.push(coords[j])
 }
 coords=chain;
 const list=coords.filter((p,i,a)=>i===0||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.25);
 let L=0;const pieces=[];
 for(let i=1;i<list.length;i++){
  const [x,y]=list[i-1],[u,v]=list[i],d=Math.hypot(u-x,v-y);
  pieces.push({x,y,dx:u-x,dy:v-y,d,start:L});L+=d;
 }
 const sample=t=>{
  if(!pieces.length)return {...{x:list[0][0],y:list[0][1]},dir:1};
  let move=L*clamp(t),k=pieces.find(s=>move<=s.start+s.d)||pieces.at(-1);
  const r=(move-k.start)/k.d;
  return {x:k.x+k.dx*r,y:k.y+k.dy*r,dir:k.dx<0?-1:1};
 };
 return {length:L,list,pieces,sample}
}
const cache=new Map();
function route(a,b){
 const key=a+':'+b;if(cache.has(key))return cache.get(key);
 const start='@'+a,end='@'+b,prev={},dist={[start]:0},unseen=new Set(Object.keys(graph));
 while(unseen.size){
  let best=null;
  for(const k of unseen)if(Number.isFinite(dist[k])&&(best===null||dist[k]<dist[best]))best=k;
  if(best==null)throw Error('未连通 '+key);
  if(best===end)break;unseen.delete(best);
  for(const [k,len] of Object.entries(graph[best])){
   if(!unseen.has(k))continue;
   let d=dist[best]+len;
   if(d<(dist[k]??Infinity)){dist[k]=d;prev[k]=best}
  }
 }
 const points=[];for(let k=end;k!=null;k=prev[k])points.unshift(nodes[k]);
 if(a>=13)points.unshift(buildings[a].entry);
 if(b>=13)points.push(buildings[b].entry);
 const path=pathCoords(points);cache.set(key,path);return path;
}
const bridges=[[381,139,25],[351,210,26],[274,301,24]];
Object.assign(Y,{buildings,riverAt,river,bridges,shore,streets,roads,junctions,route,pathCoords});
})();
