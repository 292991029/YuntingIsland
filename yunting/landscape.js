/* 640×470 的岛体。街道对应走路的节点，河面只有三条桥可通行。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,{R,F,TAU,make,painter,color,clamp}=S,{shore,riverAt,bridges,buildings,streets}=Y;
const hues=[
 ['#397678','#478e8e','#56a39b','#94d3bc','#719b97','#a2c5ac','#c9dbc0'],
 ['#775353','#965d4d','#ac7450','#d1a273','#7e5141','#b5794f','#e4b45e'],
 ['#597965','#739265','#9da870','#b6bd78','#927065','#c69e80','#e5bf96'],
 ['#2e7264','#448e78','#66ad88','#99ccb0','#a0855f','#c59967','#ecd099'],
 ['#424c77','#535889','#6c72a0','#9b89b3','#574c76','#94799e','#c0a4ba'],
 ['#8a4952','#984c57','#b56655','#c69565','#804a4e','#bf785d','#ffc270'],
 ['#37654e','#497d52','#709751','#98b25e','#896748','#b68b57','#ddb877']
];
const foot=(x)=>{
 let ys=[];
 for(let i=0,j=shore.length-2;i<shore.length;j=i,i+=2){
  if((shore[i]<=x&&x<shore[j])||(shore[j]<=x&&x<shore[i]))ys.push(R(shore[i+1]+(shore[j+1]-shore[i+1])*(x-shore[i])/(shore[j]-shore[i])));
 }
 return Math.max(...ys)
};
const veins=[[141,14],[239,20],[550,16]];
const lith=['#24213e','#363250','#4a4966','#71637f','#a492a7'];
function gem(p,x,y,h,pal=0){
 const {poly,line,path,box}=p,w=Math.max(2,R(h*.24));
 const [low,high,shine]=[['#28638d','#51c7ca','#baffeb'],['#584596','#878cf4','#cdf7ff'],['#924e92','#e486cb','#ffdcf6']][pal%3];
 const pts=[x-w,y-3,x-w,y-R(.63*h),x+1,y-h,x+w,y-R(.69*h),x+w,y-3,x,y,x-w,y-3];
 poly(pts,low);poly([x+1,y-h,x+w,y-R(.69*h),x+w,y-3,x,y,x-1,y-R(.59*h)],high);
 path(pts,'#16203b');if(h>9){line(x+w-1,y-R(.63*h),x+w-1,y-R(.38*h),shine);box(x+1,y-h+2,1,2,shine)}
}
function cliffs(p,k){
 const {g,ri,rd,box,poly,line,oval}=p;
 const stone=lith.map(c=>color(c,S.landscapes[k].dark,.16));
 // 横向岩层延续过柱面；层间有断块，尖底下留一段天空。
 for(let x=12;x<630;){
  const len=ri(14,31),fold=ri(5,len-3),offset=ri(-8,6);
  for(let i=0;i<len&&x+i<630;i++){
   const u=x+i,y=foot(u),z=1-Math.abs((u-317)/319);
   const h=R(12+92*z**1.36+offset+7*Math.sin(u*.094)-Math.abs(i-fold)*.55);
   const a=i<fold?0:1,lit=a+(u>388?1:0)+(u<188?0:1);
   const base=R(5*Math.sin(u*.039)+2*Math.sin(u*.14)+i*.11);
   const step=(f,l,j)=>{let bottom=Math.min(h,l);if(bottom>f)box(u,y+f,1,bottom-f,stone[Math.max(0,Math.min(4,j))])};
   step(-9,h,lit-1);step(-6,27+base,lit);
   step(22+base,26+base,lit-2);step(28+base,35+base,lit-1);
   step(46+base,49+base,lit-2);step(49+base,53+base,lit);step(70+base,h,lit-2);
   if(i===fold||i===len-1)step(3,ri(14,43),i===fold?lit+1:0);
   if(rd()<.36){const t=ri(9,42);step(t,t+ri(2,6),lit-1)}
   step(h-3,h,0);
   box(u,y-3,1,ri(10,14),'#674253');box(u,y-3,1,ri(7,11),'#96624e');
   box(u,y-3,1,ri(5,8),'#234554')
  }
  x+=len
 }
 for(const [x,y,s] of [[196,418,5],[344,457,7],[357,447,3],[506,395,4]]){
  poly([x-s,y,x+s,y-2,x+2,y+s+1],stone[2]);line(x,y-1,x+s,y-2,stone[4])
 }
 for(let j=0;j<35;j++){
  const u=ri(24,611);if(Math.abs(u-265)<23)continue;
  let y=foot(u);
  for(let q=0;q<ri(3,6);q++){
   const x=u+q*2,h=ri(6,30),dx=ri(-2,2);
   line(x,y-1,x+dx,y+h,'#1a4746');
   for(let r=0;r<h;r+=r<10?2:4){
    box(x+dx*r/h+(r%4?0:-1),y+r,ri(1,3),2,r<7?'#7caf60':r<15?'#41825b':'#235052')
   }
   if(rd()<.16)box(x+dx,y+h+2,1,2,'#ebb256')
  }
 }
 for(const [x,h] of veins){
  const y=foot(x)+14;
  g.save();g.translate(x,y);g.scale(1,-1);
  oval(0,-h*.45,16,12,'#789cff15');oval(0,-h*.45,10,9,'#97bbff21');
  gem(p,-9,1,h*.45,1);gem(p,0,-1,h);gem(p,8,0,h*.62,1);gem(p,13,1,h*.32);g.restore()
 }
}
function geology(w){
 const season=F((w.day-1)/6)%8,pal=hues[w.style];
 const winter=season>=6;
 let grass=pal.slice(0,4).map((c,i)=>color(color(c,season>=4?'#d68642':'#356553',season>=4&&!winter?.25:.06),'#dceff7',winter?.5:.06));
 grass[0]=color(grass[0],'#143341',.26);grass[1]=color(grass[1],'#1c3047',.21);
 grass[2]=color(grass[1],grass[2],.46);
 const sand=color(pal[5],pal[6],.26);
 return [...grass,color(grass[0],pal[4],.56),color(sand,'#f9e3bf',winter?.48:.16),color(pal[6],'#ffffed',winter?.62:.36)]
}
function meadow(p,w){
 const {dotty,poly,box,oval,ri,pick,rd,line}=p,pal=geology(w),season=F((w.day-1)/6)%8;
 poly(shore,pal[1]);
 // 大片草色与花岸。房前和林下预留阴影。
 for(let j=0;j<82;j++){
  const x=ri(32,602),y=ri(84,343),r=ri(9,28);
  if(!dotty(shore,x-r,y-11)||!dotty(shore,x+r,y+11))continue;
  const c=j%6===1?pal[4]:j%3===2?pal[0]:pal[2];
  for(let z=0;z<4;z++)oval(x+ri(-7,7),y+ri(-4,4),r*.66,ri(4,8),c+'7a');
  for(let z=0;z<(j%3?8:30);z++){
   const a=x+ri(-r,r),b=y+ri(-6,6);
   box(a,b,ri(1,3),1,pick([pal[3],pal[0],pal[2]])+'9a');
   if(z%5===0){box(a,b-2,1,2,pal[0]);box(a+2,b-1,1,1,pal[3])}
  }
 }
 for(let h of buildings)oval(h.x-1,h.y-h.w*.15,h.w*.38,8,pal[0]);
 for(let x=12;x<629;x++){
  const y=foot(x);
  box(x,y-2,1,ri(2,5),pal[0]);box(x,y-1,1,ri(1,3),pick(pal.slice(1,4)));
  if(rd()<.13){line(x,y-1,x+1,y+4,pal[1]);box(x+2,y+4,1,2,pal[2]);if(rd()<.4)line(x+1,y+3,x-1,y+7,'#754e45')}
 }
 const steps=Y.roads.map(({path,rank})=>{
  const dots=[];
  for(let j=1;j<path.length;j++){
   const [x,y]=path[j-1],dx=path[j][0]-x,dy=path[j][1]-y,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)));
   for(let v=0;v<n;v++)dots.push([R(x+dx*v/n),R(y+dy*v/n)])
  }
  return {rank,dots}
 });
 for(const {dots,rank} of steps)if(!rank){
  for(let [x,y] of dots)if(rd()>.27)box(x-1,y,ri(1,3),ri(1,2),pal[5]+'86')
 }
 for(const level of [1,2]){
  const primary=level===2;
  for(let pass=0;pass<2;pass++){
   const rad=(primary?4:2)+1-pass;
   for(const {dots,rank} of steps)if(rank===level){
    for(let [x,y] of dots)oval(x,y,rad,primary?rad-1:rad,pass?pal[primary?6:5]:pal[4])
   }
   for(const {point:[x,y],main} of Y.junctions)if(main===primary){
    oval(x-1,y,rad+5,rad+2,pal[pass?(main?6:5):4]);oval(x+4,y+1,rad+1,rad,pal[pass?(main?6:5):4])
   }
  }
  for(const {dots,rank} of steps)if(rank===level){
   for(let j=1;j<dots.length;j+=ri(4,7)){
    const [x,y]=dots[j];
    if(primary){
     const [x1,y1]=dots[Math.min(dots.length-1,j+2)],dx=y1-y,dy=x-x1;
     line(x-dx,y-dy,x,y,pal[4]+'91');
     box(x+dx-1,y+dy,3,1,pal[5]+'da');box(x+1,y-1,2,1,'#fff5cd')
    }else box(x+ri(-2,1),y+ri(-1,1),ri(1,3),1,pick([pal[4]+'52',pal[6]]))
   }
  }
 }
 for(const h of buildings){
  const [u,v]=h.porch,dx=u-h.x,dy=v-h.y;
  oval(h.x,h.y+2,h.w*.34,4,pal[4]);oval(h.x,h.y+1,h.w*.32,4,pal[5]);
  for(let i=0;i<=dy;i++)oval(h.x+dx*(1-Math.cos(i/dy*Math.PI))*.5,h.y+i,3,2,pal[5]);
  oval(u,v,5,3,pal[5]);
  for(let j=0;j<4;j++){
   const x=h.x+dx*j*.17,y=h.y+2+j*3;
   box(x-4,y,9,3,pal[4]);box(x-4,y,9,2,pal[6]);box(x+2,y,1,2,pal[5])
  }
 }
 for(const [x,y] of Y.blooms){
  const tint=season>5?'#f3f9ff':season>=4?'#ff995f':pick(['#ffd26e','#ff99a5','#ffefd7','#c7b3ff']);
  for(let j=0;j<ri(4,7);j++){
   const u=x+ri(-7,7),v=y+ri(-2,3);
   box(u,v,2,2,pal[0]);box(u-1,v-1,3,1,tint);box(u,v-2,1,2,j%2?tint:'#ffe4b7')
  }
 }
}
function river(p,k){
 const {ri,rd,pick,line,oval,box}=p;
 let water=[['#184759','#256282','#4098ad','#9bd3c9'],['#234765','#315d76','#527e95','#bbcebb'],['#1e4a65','#30738d','#479aa8','#9dd9cc'],['#134568','#306e90','#449eb2','#80cdb7'],['#293763','#524f94','#8178ae','#c4a9df'],['#253b68','#4e6890','#7593b0','#c3d0ed'],['#1f4959','#2c6772','#389aa0','#9cd4b3']][k];
 for(let y=74;y<=348;y++){
  let [x,r]=riverAt(y);let f=ri(-1,1);
  box(x-r-4+f,y,2*r+8,1,'#3f5652');box(x-r-3,y,2*r+6,1,water[0]);box(x-r-1,y,2*r+2,1,water[1]);box(x-r+3,y,2*r-6,1,water[2]);
  if(rd()<.6)box(x+ri(4-r,r-4),y,ri(2,4),1,pick([water[3],water[1]+'88']));
  if(rd()<.44)box(x+(rd()<.5?r:-r),y,ri(1,3),1,water[3]);
  if(rd()<.19){let u=x+(rd()<.5?-r-3:r+3);oval(u,y,2,1,'#516169');box(u-1,y-1,2,1,'#91a08c')}
 }
 for(let y=95;y<337;y+=ri(9,19)){
  if(bridges.some(b=>Math.abs(b[1]-y)<13))continue;
  const [x,r]=riverAt(y),d=rd()<.5?1:-1,u=x+d*(r+3);
  for(let j=0;j<3;j++)line(u+j,y,u+j+ri(-2,1),y-ri(3,6),j===1?'#abbc69':'#42745a')
 }
 for(let [x,y,r] of bridges){
  for(let j=-r;j<=r;j++){
   let a=R(y-3*Math.cos(j/r*Math.PI/2));
   box(x+j,a-6,1,17,'#4d3743');box(x+j,a-5,1,13,j%4===0?'#754535':'#ae653f');box(x+j,a-4,1,9,j%4===0?'#794235':'#d99954');
   if(j%4===1)box(x+j,a-4,1,9,'#f6bc73');
   for(let c of [-1,1]){
    box(x+j,a+6*c,1,2,'#683941');box(x+j,a+6*c-1,1,1,'#ce7c4a');
    if(j%8===0){box(x+j-1,a+6*c-5,3,9,'#493344');box(x+j,a+6*c-4,1,6,'#aa603b');box(x+j-1,a+6*c-5,3,1,'#ffda78')}
   }
  }
 }
}
function waterfall(p){
 const {box,ri}=p;
 const tint=['#245e88','#4189b1','#75cbdc','#caf7ff'];
 const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 for(let i=-14;i<=14;i++){
  const x=265+i,gap=i===0||i===1,h=gap?ri(4,11):ri(82,103),k=(i+16)%6;
  const tone=tint[gap?0:[0,1,2,2,1,1][k]];
  for(let t=0;t<h;t++){
   const split=t>10&&Math.abs(i)<2+t*.025;
   if(split||bayer[(x&3)*4+(t&3)]<(t-h+39)*.41)continue;
   box(x+(t>35?Math.sign(i):0),346+t,1,1,t<4||k===2&&t<15?tint[3]:tone)
  }
  box(x,344+ri(0,3),1,ri(1,4),tint[3])
 }
}
function edge(p){
 const {g}=p;
 g.globalAlpha=.64;p.path(shore.slice(14,46),'#b4d1f5');g.globalAlpha=1
}
function brush(w){
 const g=make(640,480),p=painter(g,w.seed+578);cliffs(p,w.style);meadow(p,w);edge(p);river(p,w.style);waterfall(p);
 return g.canvas
}
const blooms=[[103,199],[164,202],[208,129],[346,150],[183,309],[424,246],[490,191],[339,306],[242,238],[188,273],[419,180],[85,263],[476,279],[522,222]];
Object.assign(Y,{brush,hues,geology,gem,veins,foot,blooms});
})();
