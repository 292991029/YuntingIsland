/* 码头、书阁、夜市、苔林的二次工艺；少见的自定义周表按收货地选屋体、按发货地配标记。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,A=Y.year,Q=Y.quarters,{TAU,R}=S;
const {ink,dusk,mah,timber,brass,gold,cream,milk,teal,ice,blue,surf,scarlet,coral,violet,iris,rose,leaf,moss,lime,hues,
 shift,gear,stud,rod,star,lantern,chime,crystal,keys,organ,harp,mill}=A.art;
function sailboat(p,a){
 const {poly,line,box,oval}=p;
 const clock=a.key==='13',show=a.key==='35',h=R(1.3*Math.sin(2*a.t));
 shift(p,0,h-2,()=>{
  rod(p,-3,-10,-3,-54);poly([-2,-54,14,-51,-2,-47],scarlet);
  rod(p,-24,-37,20,-37,brass);
  if(show){
   Q.tent(p,0,-38,21);
   for(let d of [-1,1]){
    poly([d*20,-37,d*4,-37,d*16,-23,d*8,-13,d*20,-13],scarlet);
    line(d*16,-34,d*19,-14,coral);box(d*15-3,-24,7,2,gold)
   }
   lantern(p,0,-21,a.n)
  }else{
   for(let d of [-1,1]){
    const x=d*22,top=d<0?-40:-47;
    poly([-3,top,x,-14,-3,-14],ink);poly([-3+d,top+3,x-2*d,-15,-3+d,-15],d>0?cream:surf);
    for(let i=0;i<3;i++)line(d,-18-i*4,x*(.62-i*.13),-18-i*4,d>0?brass:teal)
   }
   line(1,-34,6,-16,scarlet,2)
  }
  poly([-28,-17,0,-11,28,-17,21,-5,7,0,-15,-2],ink);
  poly([-24,-15,0,-9,25,-15,19,-6,-2,-2,-14,-4],show?mah:teal);
  for(let i=-14;i<=14;i+=7)stud(p,i,i===0?-6:-8,i?gold:surf);
  if(clock)gear(p,7,-12,10,-a.t)
 });
 for(let j=-25;j<24;j++){
  const u=R(1.4*Math.sin(a.t*3+j*.43));box(j,-u-3,1,4,teal);box(j,-u-4,1,2,j%8?surf:milk)
 }
}
function carousel(p,a){
 const {line,oval,box,poly}=p;
 oval(0,-6,22,6,ink);oval(0,-7,20,4,brass);
 rod(p,0,-5,0,-47);
 oval(0,-32,24,6,ink);oval(0,-33,22,4,brass);
 for(const i of [0,1,2]){
  const m=a.t+TAU*i/3,x=R(18*Math.cos(m)),y=-19+R(4*Math.sin(m));
  line(x,-34,x,y,ink,2);line(x,-34,x,y,gold);lantern(p,x,y,a.n,i===2?surf:scarlet)
 }
 Q.tent(p,0,-34,23);gear(p,0,-37,7,-a.t)
}
function tower(p,a){
 const {box,line,poly,oval}=p,k=a.key;
 if(k==='05'){
  poly([-15,-1,-9,-37,10,-37,16,-1],ink);
  poly([-13,-3,-7,-37,8,-37,14,-3],teal);
  for(let j=0;j<3;j++)poly([-8-j,-32+j*9,9+j,-36+j*9,10+j,-31+j*9,-8-j,-27+j*9],cream);
  oval(0,-35,14,4,ink);oval(0,-36,12,3,brass);
  crystal(p,0,-35,10,24);
  for(let d of [-1,1]){rod(p,d*10,-31,d*10,-49);star(p,d*15,-43,5,d<0?coral:ice)}
  p.halo(0,-45,26,surf,.18+.23*a.n)
 }else{
  box(-17,-28,35,28,ink);box(-15,-28,31,26,iris);
  for(let j of [-1,0,1]){
   box(j*10-3,-20,7,14,ink);box(j*10-2,-19,5,12,a.n>.45?gold:teal);
   box(j*10-2,-15,5,2,ink)
  }
  oval(0,-30,19,13,ink);oval(0,-30,17,11,k==='50'?scarlet:teal);
  box(-21,-30,43,5,ink);box(-20,-29,41,2,gold);
  if(k==='10'){
   gear(p,-9,-34,12,a.t);
   line(-3,-40,21,-53,ink,9);line(-2,-39,22,-52,brass,7);line(0,-38,22,-50,cream,2);
   oval(22,-49,5,8,ink);oval(22,-49,4,6,surf);box(22,-53,2,4,milk)
  }else if(k==='50'){
   for(let d of [-1,1])lantern(p,18*d,-36+R(Math.sin(a.t)*d*3),a.n);
   rod(p,0,-43,0,-52);star(p,0,-53,7,gold)
  }else{
   for(const j of [0,1,2])p.ring(0,-41,17,9, j===0?gold:ice,(j-1)*.52);
   oval(0,-41,6,6,ink);oval(0,-41,5,5,violet);
   star(p,16*Math.cos(a.t),-41+9*Math.sin(a.t),5,gold)
  }
 }
}
function clock(p,a){
 const {box,line,poly,oval}=p;
 box(-18,-36,37,36,ink);box(-16,-34,33,32,mah);box(-12,-30,25,18,dusk);
 poly([-23,-31,0,-56,24,-31],ink);poly([-20,-32,0,-53,21,-32],teal);
 for(const d of [-1,1]){rod(p,d*21,-33,0,-54);rod(p,16*d,-4,16*d,-32)}
 oval(0,-34,13,13,ink);oval(0,-34,11,11,gold);oval(0,-34,9,9,cream);
 line(0,-34,7*Math.sin(a.t*2),-34-7*Math.cos(a.t*2),ink,2);line(0,-34,-3,-39,scarlet,2);stud(p,0,-34);
 for(const i of [-1,1]){
  const x=i*8,y=-10+R(2*Math.sin(2*a.t+i*2));
  box(x-5,y-5,10,12,ink);oval(x,y-3,5,4,i>0?rose:ice);line(x-3,y-5,x+2,y-5,milk);
  box(x-2,y-3,1,2,ink);box(x+2,y-3,1,2,ink);box(x-4,y+1,9,4,i>0?scarlet:blue)
 }
 box(-15,-4,31,3,brass)
}
function book(p,a){
 const {box,line,poly,oval}=p;
 for(const d of [-1,1]){
  rod(p,d*10,-4,d*13,-38);chime(p,18*d,-9,28+4*d,d<0?rose:violet,0);
  const h=d*R(3*Y.sin(a.t,TAU));
  poly([0,-42,15*d,-51+h,21*d,-50+h,18*d,-18,0,-13],ink);
  poly([0,-40,14*d,-49+h,19*d,-48+h,17*d,-21,0,-15],cream);
  for(let i=0;i<4;i++)line(d*4,-37+i*5,d*14,-41+h+i*5,i?brass:scarlet)
 }
 rod(p,0,-12,0,-42);line(4,-34,6,-10,scarlet,2);
 keys(p,-19,-11,10);stud(p,0,-15,rose)
}
function glasshouse(p,a){
 const {box,line,oval,poly,ring}=p;
 oval(0,-24,23,22,ink);oval(0,-24,21,20,teal);
 box(-23,-22,47,21,ink);box(-21,-22,43,19,teal);
 for(let n of [-1,0,1]){const x=n*13;rod(p,0,-43,x,-22,ice);rod(p,x,-22,x,-4,ice)}
 rod(p,-23,-22,23,-22);rod(p,-22,-5,22,-5);
 if(a.key==='64')for(let j=-2;j<=2;j++)chime(p,7*j,-15,9+(j+2)*2,gold,0);
 for(let j=-2;j<=2;j++){
  const x=j*9,y=j%2?-10:-13;
  oval(x,y,6,6,moss);oval(x-1,y-2,4,4,leaf);box(x-2,y-4,4,2,lime);
  if(j%2)stud(p,x+3,y+2,rose)
 }
 if(a.key==='60')crystal(p,0,-34,7,22,surf);
 else{rod(p,0,-44,0,-52);oval(-3,-51,5,3,leaf);oval(4,-55,4,3,lime)}
}
const map={'34':organ,'04':harp,'31':mill,'23':sailboat,'13':sailboat,'35':sailboat,'24':book,'15':carousel,'51':clock,'01':tower,'10':tower,'50':tower,'05':tower,'60':glasshouse,'64':glasshouse};
const generic=[tower,mill,book,sailboat,organ,carousel,glasshouse];
function shop(p,a){
 const draw=map[a.key]||generic[+a.key[1]];draw(p,a);
 if(!map[a.key]){p.oval(0,-7,6,6,ink);star(p,0,-7,5,hues[+a.key[0]])}
}
A.art.shop=shop;
})();
