/* 先按风化的采样点求局部地层，再解河、桥、房。最后按实地院落、
   两岸的阻隔和弯曲的畦埂确定一格地面属于哪一户。 */
(()=>{
'use strict';
const Y=Yunting,T=Y.terrain,Q=Y.quarters,S=Silicon,{clamp,sum,F,R,hash}=S;
const L=T.layers,smooth=t=>(t=clamp(t),t*t*(3-2*t));
const pair=(a,b,t)=>a+(b-a)*t;
const iw=(q,key,j)=>T.sum(q,i=>L[i][key][j]);
const add=(a,b,t)=>a.map((x,i)=>pair(x,b[i],t));
function field(z){
 const q=z.memory,b=q.blocks;
 if(!b||!Q.valid(b,b.day)||b.day<q.day||b.day>q.day+1)return null;
 const deck=b.power.map((weights,i)=>{
  const c=b.cells[i],mass=sum(weights);
  const mix=weights.map((v,k)=>v**1.45*clamp((b.depth[k]-.62)/1.8));
  const strength=clamp((mass-.22)/.78)*smooth((b.day-1)/16);
  if(!sum(mix))return T.proto();
  return S.norm(mix).map(x=>x*strength).concat(1-strength)
 });
 const xAt=x=>clamp((x-95)/150,0,3),yAt=y=>clamp((y-97)/75,0,3);
 const slice=(x,y)=>{
  const i=xAt(x),j=yAt(y),u=Math.min(F(i),2),v=Math.min(F(j),2),k=u+v*4;
  const a=smooth(i-u),t=smooth(j-v);
  return add(add(deck[k],deck[k+1],a),add(deck[k+4],deck[k+5],a),t)
 };
 const channel=T.stations.map((y,i)=>{
  const wt=add(q.water,slice(320,y),.75);
  const left=slice(230,y),right=slice(410,y);
  // 高处的晶坡把水推向对岸，港埠则在自己的河段加深河床。
  const bias=15*(left[0]-right[0])+9*(right[3]-left[3])+8*(left[5]-right[5]);
  return [iw(wt,'x',i)+bias,Math.max(8,iw(wt,'r',i)+6*Math.abs(left[5]-right[5]))]
 });
 const plots=deck.map(p=>add(q.town,p,.67));
 const poles=[slice(320,75),slice(320,336)];
 const lips=[T.effect(add(q.land,poles[0],.7),[88,73,121,55,179,42,87,83]),
  T.effect(add(q.land,poles[1],.7),[324,333,295,287,369,375,328,346])];
 const coasts=[0,1].map(side=>Array.from({length:25},(_,j)=>{
  const x=8+j*26,m=add(q.land,slice(x,side?335:72),.85);
  const peak=side?0:(3+((j*7+z.seed)%4)*7)*Math.sin(Math.PI*j/24)*m[0];
  return [iw(m,side?'s':'n',j)-peak,m[1],T.sum(m,i=>L[i].rough)]
 }));
 function shore(d,side){
  const a=coasts[side],i=F(d),j=Math.min(24,i+1),f=d-i;
  const step=pair(a[i][1],a[j][1],f),u=pair(f,clamp((f-.46)*12.5),step);
  return [pair(a[i][0],a[j][0],u),pair(a[i][2],a[j][2],f)]
 }
 function shelf(x,j,y,h){
  const m=slice(x,143+72*j),fold=(x*(j===0?.72:1)+j*23)%67;
  const r=m[0]*(fold*.23-10)+m[4]*8*Math.sin(x*.023+j)+m[5]*11*Math.sin((x-15)*.028+j*1.7)
   +m[6]*6*Math.sin(x*.057+j)+m[2]*4*Math.cos(x*.014);
  const fixed=pair(y,[146,215,285][j],m[1]),level=iw(m,'rise',j);
  return [R(clamp(fixed+r,115+70*j,181+70*j)),Math.max(2,R(pair(h,level,.74)+m[0]*(4+5*Math.sin(.059*x))+m[6]*3))]
 }
 return {b,deck,slice,channel,plots,lips,shore,shelf}
}
function streets(z){
 if(!z.field)return;
 const b=z.field.b;
 const houses=z.buildings;
 z.areas=Q.report(b);
 if(z.id)z.id+='.'+b.cells.map(c=>c.kind).join('')+'.'+b.depth.map(v=>R(v*100)).join(',');
 for(const house of houses){
  const i=Q.cellOf(house.i),c=b.cells[i];
  house.ward=c.kind;house.turn=c.age;house.craft=Q.stage(b,c.kind)
 }
 // 河对岸的院落隔着水。边界在读图时计算，墙角、山坡、林地和小径共用。
 const mX=Array.from({length:640},(_,x)=>10*Math.sin(x*.031)+5*Math.sin(x*.116));
 const mY=Array.from({length:480},(_,y)=>9*Math.sin(y*.044)+4*Math.sin(y*.104));
 const costs=houses.map(a=>[a.x,a.y-6,a.bank]);
 const owner=z.owner=(x,y)=>{
  const iy=clamp(R(y),0,479),ix=clamp(R(x),0,639);
  const px=x+mY[iy],py=y+mX[ix]*.59,bank=x-z.channel[iy][0]<0?-1:1;
  let closest=0,best=1e9;
  for(let i=0;i<16;i++){
   const a=costs[i],dx=a[0]-px,dy=a[1]-py;
   const d=dx*dx+1.89*dy*dy+(a[2]===bank?0:14000);
   if(d<best){best=d;closest=i}
  }
  return closest
 };
 z.district=(x,y=z.s[clamp(R(x),8,632)]-4)=>houses[owner(x,y)].ward;
 z.plazaKind=z.district(...z.spots.plaza);
 z.bridgeKinds=z.bridges.map(([x,y,r])=>[z.district(x-r-4,y),z.district(x+r+4,y)]);
 z.beds=z.bridges.map(([x,y,r])=>[x-r-13,y+9,x+r+13,y+9]);
}
Object.assign(Q,{field,streets});
})();
