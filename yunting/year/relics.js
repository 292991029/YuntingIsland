/* 为旧铺单独刻的半空工艺。轮廓取决于开铺的两家，左右翼取决于谁在断供后重开它。
   画笔共用岛屿逻辑像素；不会从别的应用、图片服务或字体图标中取材。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,Q=Y.quarters,A=Y.year,{TAU,R,color}=S;
const ink='#201e37',dusk='#493148',mah='#874044',timber='#814634',brass='#cc7d43',gold='#ffbf68',cream='#ffecbe',milk='#fff9d8',
 teal='#297e94',ice='#a5ffed',blue='#418ed2',surf='#5ed6d1',scarlet='#e34e52',coral='#ff9981',
 violet='#a780e8',iris='#514393',rose='#f18fb2',leaf='#6ca65b',moss='#316a54',lime='#c5df77';
const hues=[surf,gold,rose,'#85caff','#d9a1ff',coral,lime];
const shift=(p,x,y,fn)=>{p.g.save();p.g.translate(R(x),R(y));fn();p.g.restore()};
const gear=(p,x,y,r,t,c=gold)=>shift(p,x,y,()=>Q.wheel(p,r,t,8,c));
const stud=(p,x,y,c=cream)=>{p.oval(x,y,2,2,ink);p.box(x-1,y-1,3,3,c);p.box(x-1,y-1,1,1,milk)};
function rod(p,x,y,u,v,c=gold){
 p.line(x-1,y-1,u-1,v-1,ink,3);p.line(x,y,u,v,c)
}
function star(p,x,y,n,c=ice){
 const {poly,box}=p;
 poly([x,y-n-2,x+n-1,y,x,y+n+2,x-n+1,y],ink);
 poly([x,y-n,x+n-3,y,x,y+n,x-n+3,y],c);box(x,y-2,1,3,milk)
}
function lantern(p,x,y,night,col=scarlet){
 const {box,oval,line,halo}=p;
 box(x-2,y-7,5,15,ink);box(x-1,y-6,3,13,gold);
 oval(x,y,5,5,ink);oval(x,y,4,4,col);line(x-2,y-2,x-2,y+2,cream);
 box(x-3,y+4,7,1,brass);box(x,y+7,1,3,col);if(night){halo(x,y,12,col,.44*night);box(x,y-2,2,4,cream)}
}
function chime(p,x,y,h,c,t){
 const {box,line,oval}=p;
 box(x-3,y-h-2,7,h+4,ink);box(x-2,y-h,5,h,c);box(x-1,y-h+1,1,h-3,cream);box(x+2,y-h,1,h,mah);
 box(x-2,y-h,5,2,milk);box(x-2,y-h+4,5,3,dusk);box(x-3,y-4,7,2,ink);box(x-2,y-4,5,1,gold);
 if(t>0){line(x,y-h-3,x,y-h-5,cream);oval(x+1,y-h-7,1,1,c)}
}
function crystal(p,x,y,r,h,c=surf,shadow=iris){
 const {poly,line}=p,w=r,h1=y-h,h2=y-R(h*.6);
 poly([x-w-1,y-4,x-w-1,h2,x,h1-2,x+w+1,h2,x+w+1,y-4,x,y+1],ink);
 poly([x-w,y-5,x-w,h2,x,h1,x+w,h2,x+w,y-5,x,y],shadow);
 poly([x-w,h2,x,h1,x+w,h2,x,y-1],c);
 poly([x-w,h2,x,h1,x,h2+3],milk);poly([x,h2+3,x+w,h2,x,y-1],color(c,shadow,.4));
 line(x-w,h2,x-w,y-6,c);line(x+w-1,h2,x+w-1,y-6,c)
}
function shell(p,x,y,r){
 const {oval,poly,line,ring}=p;
 oval(x,y,r+1,r+1,ink);oval(x,y,r,r,coral);oval(x-1,y-2,r-2,r-2,cream);
 for(let j=0;j<10;j++){
  const a=j*.48-.6,dx=Math.sin(a),dy=Math.cos(a);
  line(x+(r-5)*dx,y+(r-5)*dy,x+(r-.1)*dx,y+(r-.1)*dy,'#dd7155')
 }
 oval(x,y,r-4,r-4,'#aa494a');oval(x,y,r-6,r-6,coral);
 let u=x,v=y;
 for(let i=0;i<=35;i++){
  const a=i*.31,b=(r-4)*i/35,xx=x+R(b*Math.cos(a)),yy=y+R(b*Math.sin(a));
  line(u,v,xx,yy,cream,2);u=xx;v=yy
 }
 poly([x-4,y+r,x-17,y+r-2,x-19,y+r-8,x-6,y+r-5],ink);
 poly([x-4,y+r-1,x-16,y+r-3,x-17,y+r-7,x-6,y+r-4],coral);
 line(x-16,y+r-6,x-9,y+r-4,cream)
}
function keys(p,x,y,n){
 p.box(x-2,y-2,n*4+3,11,ink);
 for(let i=0;i<n;i++){
  p.box(x+i*4,y,3,7,cream);p.box(x+i*4,y+6,3,1,coral);
  if(i%3&&i<n-1)p.box(x+i*4+2,y-1,3,5,ink)
 }
}
function organ(p,a){
 const {box,line,poly,oval}=p;
 poly([-20,-3,-20,-25,-7,-39,18,-34,21,-5],ink);
 for(let j=0;j<5;j++)chime(p,19-j*7,-13,[25,35,42,37,29][j],j%2?gold:brass,Math.sin(a.t*4+j)-.92);
 rod(p,-24,-20,21,-20);box(-23,-18,43,13,dusk);
 shell(p,-10,-24,15);
 box(-18,-12,38,11,ink);box(-17,-11,36,2,brass);keys(p,-15,-9,9);
 for(const d of [-1,1]){box(d*21-2,-16,5,17,ink);box(d*21-1,-15,3,15,teal);stud(p,d*21,-14,ice)}
}
function harp(p,a){
 const {box,line,poly,path,oval}=p;
 const arc=[-19,-42,-12,-36,-7,-37,4,-48,15,-49,19,-42];
 for(const s of [-1,1]){
  rod(p,s*17,-5,s*17,-40,ice);rod(p,s*19,-4,s*19,-37,surf);
  crystal(p,s*18,-22,5,26,s===-1?violet:surf)
 }
 for(let i=0;i<7;i++){
  const x=-12+i*4,y=[-36,-36,-39,-44,-48,-48,-48][i],b=i%2?ice:gold;
  (p.lit||p).line(x,y,x,-8,b);box(x-1,R(-20+7*Math.sin(a.t*2+i)) ,3,2,i%2?milk:violet)
 }
 path(arc.map(x=>x-2),ink,5);path(arc.map(x=>x-1),iris,3);path(arc,cream);
 crystal(p,2,-42,5,18,ice);stud(p,-18,-43,cream);
 poly([-23,-2,-24,-13,-9,-9,0,-13,10,-9,24,-14,22,-2,0,1],ink);
 poly([-21,-4,-22,-11,-9,-7,0,-11,10,-7,22,-11,20,-4,0,-1],teal);
 line(-17,-5,18,-5,gold);star(p,0,-8,6,violet);p.halo(0,-20,21,surf,.14+.1*a.n)
}
function mill(p,a){
 const {line,box,poly,oval}=p;
 poly([-17,-1,-13,-34,14,-34,18,-1],ink);
 poly([-15,-2,-11,-33,12,-33,16,-2],cream);
 for(let j=0;j<3;j++){
  const u=-10-j,y=-28+j*9;
  box(u,y,-u*2+1,2,j===1?mah:brass);line(u,y,-u,y+10,brass);line(-u,y,u,y+10,brass)
 }
 box(-6,-12,13,11,ink);box(-4,-11,9,10,mah);box(-2,-10,4,6,gold);
 poly([-17,-31,-16,-37,-7,-47,0,-51,9,-46,17,-37,18,-31],ink);
 poly([-15,-33,-14,-37,-6,-46,0,-49,8,-45,16,-37,16,-33],scarlet);
 line(-13,-37,-4,-46,coral);
 shift(p,0,-34,()=>{
  for(let i=0;i<4;i++){
   const t=a.t*.5+TAU*i/4+.21,dx=Math.cos(t),dy=Math.sin(t),pt=(u,v)=>[R(dx*u-dy*v),R(dx*v+dy*u)];
   const wing=(l,r,w,h,c)=>poly([...pt(l,1),...pt(l,w),...pt(r,h),...pt(r,1)],c);
   line(-1,-1,...pt(27,0),ink,3);line(0,0,...pt(27,0),brass);
   wing(6,26,6,9,ink);wing(7,25,5,8,cream);
   for(let j of [12,18,23])line(...pt(j,1),...pt(j,j<16?4:6),j===23?scarlet:brass)
  }
  oval(0,0,5,5,ink);oval(0,0,4,4,brass);stud(p,0,0)
 })
}
Object.assign(A,{art:{ink,dusk,mah,timber,brass,gold,cream,milk,teal,ice,blue,surf,scarlet,coral,violet,iris,rose,leaf,moss,lime,hues,shift,gear,stud,rod,star,lantern,chime,crystal,shell,keys,organ,harp,mill}});
})();
