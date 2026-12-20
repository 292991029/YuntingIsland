/* 小建筑、树林和灯都依附现有陆地。每一个候选地块先测岸距、房间距和路面净空。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,T=Y.terrain,{R,F,hash,clamp}=S;
// 公共物件在昨日用地附近寻找下一个落脚点。道路绕着新用地修，
// 画面是否真的绘制过不影响下一天的坐标。
const sizes={tower:[21,52],plaza:[16,32],garden:[16,34],desk:[14,23],depot:[11,18]};
function reserve(z,prior){
 const {seed,memory:q,buildings:b,bridges,n,s,channel}=z;
 const targets={
  tower:[T.effect(q.land,[214,169,145,288,118,235,272,216]),82,-1],
  plaza:[b[13].x+12,b[13].y+68,-1],
  garden:[b[8].x+58,b[8].y+45,1],
  desk:[(b[1].x+b[0].x)*.5,b[1].y+37,-1],
  depot:[b[4].x-42,b[4].y+25,1]
 };
 const used=b.map(h=>[h.x,h.y-h.w*.22,h.i===13?44:29,h.w*.5]);
 for(const [x,y,r] of bridges)used.push([x,y-4,r+6,11]);
 const result={};
 for(const [name,[hx,hy,d]] of Object.entries(targets)){
  const [rx,h]=sizes[name],mark=prior?.[name],wall=name==='tower';
  const [px,py]=mark||[R(hx),R(hy)];
  let best=null,score=1e9;
  const test=(x,y)=>{
   if(x<35||x>605||y<(wall?79:86)||y>(wall?181:346))return;
   const [u,r]=channel[y],gap=(x-u)*d-r;
   if(gap<6)return;
   const coast=Math.max(0,n[x]+4-y,y-s[x]+4);
   if(coast>(wall?28:15))return;
   let loss=(mark?.156:0)*((x-px)**2+(y-py)**2)+.016*((x-hx)**2+(y-hy)**2*(wall?4:1));
   if(loss>score)return;
   loss+=Math.max(0,rx+4-gap)**2*.8+coast*coast*.73;
   if(wall)loss+=Math.max(0,y-n[x]-10)*.78;
   for(let j=0;j<used.length;j++){
    const [m,v,w,k]=used[j],ox=w+rx-Math.abs(x-m);
    if(ox<=0)continue;
    const oy=k+h*.42-Math.abs(y-h*.39-v);
    if(oy>0)loss+=Math.min(ox,oy)**2*.92;
    if(loss>=score)return
   }
   if(loss<score){score=loss;best=[x,y]}
  };
  if(mark){
   test(px,py);
   for(let r=1;r<=8;r+=r===1?1:2)for(let j=-r;j<r;j+=r<=2?1:2){
    test(px-r,py+j);test(px+r,py-j);test(px-j,py-r);test(px+j,py+r)
   }
  }
  // 本地的八格都被潮水淹过时，先找最近一圈干地。
  if(!best&&mark)for(let r=9;r<=32&&!best;r++)for(let j=-r;j<r;j++){
   test(px-r,py+j);test(px+r,py-j);test(px-j,py-r);test(px+j,py+r)
  }
  if(!best)for(let x=38;x<=603;x+=6)for(let y=wall?79:95;y<=(wall?177:343);y+=5)test(x,y);
  if(!best)throw Error('找不到公共用地 '+name);
  result[name]=best;used.push([best[0],best[1]-h*.39,rx,h*.43])
 }
 return result
}
T.reserve=reserve;
function decorate(z){
 const {seed,buildings:homes,bridges,n,s,dry}=z;
 const gaps=new Uint8Array(640*400);gaps.fill(64);
 for(const {path,deck} of z.roads){
  if(deck)continue;
  const [a,b]=path,cx=R((a[0]+b[0])*.5),cy=R((a[1]+b[1])*.5);
  for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){
   const k=(cy+j)*640+cx+i;
   if(gaps[k]>i*i+j*j)gaps[k]=i*i+j*j
  }
 }
 const road=z.roadGap=(x,y)=>gaps[R(y)*640+R(x)]||0;
 const occupied=homes.map(b=>[b.x,b.y-7,b.i===13?44:31,b.i===13?44:28]);
 const overlaps=(x,y,rx,ry)=>{
  let total=0;
  for(let i=0;i<occupied.length;i++){
   const [u,v,a,b]=occupied[i],dx=a+rx-Math.abs(u-x),dy=b+ry-Math.abs(v-y);
   if(dx>0&&dy>0)total+=Math.min(dx,dy)
  }
  return total
 };
 for(const [name,[x,y]] of Object.entries(z.spots)){
  const [rx,h]=sizes[name];occupied.push([x,y-h*.39,rx,h*.43])
 }
 for(const {x,y,rx,h} of z.wonders||[])occupied.push([x,y-h*.44,rx,h*.45]);
 const lamps=z.lamps=[],bulbs=z.bulbs=[];
 for(const [x,y,w] of bridges)for(const side of [-1,1])lamps.push([x+side*(w-2),y-7]);
 for(let j=0;j<2&&lamps.length<15;j++)for(let k=0;k<z.roads.length&&lamps.length<15;k++){
  const a=z.roads[(k+hash(seed,646))%z.roads.length];
  if(a.deck)continue;
  const [u,v]=a.path[0];
  for(const d of [-1,1]){
   const x=u+d*6,y=v-2;
   if(!dry(x,y,6)||overlaps(x,y-5,2,8)>9||road(x,y)<14||lamps.some(([a,b])=>(a-x)**2+(b-y)**2<(j?1120:2800)))continue;
   lamps.push([x,y]);break
  }
 }
 while(lamps.length<15){const b=homes[lamps.length-6];lamps.push([b.x-26*b.sign,b.y+14])}
 const hall=homes[13],fromHall=([x,y])=>(x-hall.x)**2+(y-hall.y)**2;
 bulbs.push(...lamps.slice().sort((a,b)=>fromHall(a)-fromHall(b)));
 const forest=z.forest=[],blooms=z.blooms=[],grass=z.grass=[];
 const natural=z.memory.land[6],mech=z.memory.land[1];
 const total=z.field?R(60+28*natural-10*mech):R(60+42*natural-31*mech);
 for(let i=0;i<760;i++){
  const x=20+hash(seed,i,65)%600,k=hash(seed,130,i);
  const y=R(i<170?i%3?n[x]+5+k%17:s[x]-4-k%12:n[x]+5+(k%1001)/1000*(s[x]-n[x]-8));
  if(!dry(x,y,4))continue;
  const gap=road(x,y);
  if(gap<22)continue;
  const t=hash(seed,i,646);
  const edge=Math.min(s[x]-y,y-n[x]),shore=n[x]+22>=y;
  if(forest.length<total&&gap>=32){
   const k=z.field?z.district(x,y):null;
   const density=z.field?(k===0?1.21:k===1?.81:k===6?1.27:1):1+natural*.27-mech*.21;
   const h=Math.min(y-9,R((shore?25+t%22:edge<22?13+t%13:11+t%12)*density));
   const kind=z.dist(x,y)<26?2:shore?1:h<15?3:0;
   const rx=R(h*(kind===1?.31:.42));
   if(!overlaps(x,y-h*.42,rx-3,h*.31)&&forest.every(a=>(a.x-x)**2+(a.y-y)**2>((rx+a.rx)*.83)**2)){
    forest.push({x,y,h,kind,i,rx});continue
   }
  }
  if(overlaps(x,y,2,3)>6)continue;
  if(blooms.length<18&&blooms.every(([u,v])=>(x-u)**2+(y-v)**2>700))blooms.push([x,y]);
  else if(grass.length<54)grass.push([x,y]);
  if(grass.length>=54&&blooms.length>=18&&forest.length>=total)break
 }
 forest.sort((a,b)=>a.y-b.y);
 z.crowns=forest.filter(a=>a.i%3===0||a.kind===2).slice(0,28);
 while(blooms.length<14){const b=homes[blooms.length%13];blooms.push([b.x-b.sign*25,b.y+2])}
 z.veins=[112,226,401,527].filter(x=>Math.abs(x-z.falls[0])>z.falls[2]+16).map((x,i)=>[x,12+i%2*6]);
 z.trims=[89,194,361,539].map((x,i)=>{
  const [m,_,r]=z.falls;
  if(Math.abs(x-m)<r+33)x=m+Math.sign(x-m||1)*(r+39);
  return [x,s[x]+5,[0,4,7,10][i]]
 });
}
T.decorate=decorate;
})();
