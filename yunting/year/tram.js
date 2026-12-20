/* 两户轮流接过同一条街的模子，做出一班小小的悬索夜车。
   邀请者的手作品装在中央，老朋友造车，左右的吊坠带着两次委托的旧铺。 */
(()=>{
'use strict';
const Y=Yunting,A=Y.year,S=Silicon,{R,TAU}=S;
const {ink,dusk,mah,timber,brass,gold,cream,milk,teal,ice,blue,surf,scarlet,coral,violet,iris,rose,leaf,moss,lime,hues,shift,gear,stud,rod,star,lantern,crystal}=A.art;
function cabin(p,i,t,n){
 const {oval,box,poly,line,ring}=p;
 // 车身轴心在中央，屋顶到负十四，挂穗到正十五。
 if(i===0||i===1){
  if(i===0){
   box(-15,-8,31,20,ink);box(-13,-6,27,16,cream);
   for(let d of [-1,1]){line(0,2,d*13,-6,mah);line(0,0,d*13,9,brass)}
   for(let d of [-1,1])poly([d*10,-5,d*21,-11,d*17,-1,d*11,2],ice)
  }else for(let d of [-1,1]){
   poly([0,-6,12*d,-11,16*d,-10,17*d,10,8*d,9,0,13],ink);
   poly([0,-4,12*d,-9,14*d,-8,15*d,8,8*d,7,0,11],cream);
   for(const h of [-3,1,5])line(d*6,h,d*13,h-2,brass);
   box(-1,7,3,8,scarlet)
  }
 }else if(i===2){
  oval(0,0,12,12,ink);oval(0,0,10,10,iris);ring(0,0,16,6,gold,.47);ring(0,0,16,6,ice,-.47);
  star(p,15*Math.cos(t),9*Math.sin(t),5,gold)
 }else if(i===3){
  rod(p,-5,-14,-5,8,cream);poly([-4,-14,10,2,-4,2],cream);poly([-6,-12,-15,2,-6,2],surf);
  poly([-19,0,0,4,20,0,12,11,-9,13],ink);poly([-16,2,0,6,17,2,11,9,-8,11],teal);
  for(let u of [-9,-4,1,6,11])box(u,6,2,2,gold)
 }else if(i===4||i===6){
  box(-12,-10,25,21,ink);box(-10,-8,21,17,scarlet);
  if(i===4){
   for(let h of [-8,7]){oval(0,h,13,4,ink);oval(0,h-1,11,3,h<0?cream:brass)}
   for(let d of [-1,1]){rod(p,d*6,4,d*16,-9,cream);stud(p,d*16,-9,gold)}
  }else{
   box(-14,6,29,6,ink);box(-12,7,25,3,brass);box(-3,-14,7,6,dusk);
   for(let d of [-1,1]){box(d*8-2,-5,4,9,cream);box(d*8,-4,2,6,mah)}
  }
 }else if(i===5||i===8){
  box(-14,-9,29,21,ink);box(-12,-7,25,17,i===5?iris:teal);
  if(i===5){
   box(-13,3,27,7,ink);
   for(let m=-12;m<13;m+=4){box(m,4,3,5,cream);if(m%3)box(m+1,3,3,3,ink)}
   for(let d of [-1,1]){line(10*d,-9,10*d,-1,cream);oval(10*d-1,-2,2,1,gold)}
  }else{
   for(let d of [-1,1])gear(p,7*d,-9,5,t,cream);
   poly([13,-1,21,-6,21,9,13,6],ink);poly([14,0,19,-3,19,6,14,5],gold);
   for(let x=-11;x<=11;x+=5)box(x,7,2,2,cream)
  }
 }else if(i===7){
  poly([-17,-2,0,-15,18,-2,0,14],ink);
  poly([-15,-2,0,-13,16,-2,0,12],coral);poly([-15,-2,0,-13,0,-2],cream);poly([15,-2,0,-2,0,12],scarlet);
  for(let d of [-1,1]){
   const x=d*(15+R(2*Math.cos(t)));line(d*13,-2,x,9,gold);
   poly([x-3,7,x+3,7,x,13],surf)
  }
 }else if(i===9){
  oval(0,1,16,12,ink);oval(0,1,14,10,brass);oval(0,-2,13,7,gold);
  for(let j=-7;j<=7;j+=7)line(j+1,-8,j-2,-4,cream,2);
  box(-9,8,19,2,timber)
 }else if(i===10){
  for(let j of [-1,0,1]){
   const x=j*10,y=j?-3:-9;
   oval(x,y,6,6,moss);oval(x,y-1,5,4,leaf);stud(p,x,y-3,j?rose:gold)
  }
  poly([-14,-1,14,-1,9,12,-10,12],ink);poly([-12,1,12,1,8,10,-8,10],brass);box(-12,2,24,2,gold)
 }else if(i===11){
  poly([-15,-1,-8,-12,8,-12,16,0,8,12,-8,12],ink);
  poly([-13,-1,-7,-10,7,-10,14,0,7,10,-7,10],gold);box(-11,-3,23,3,brass);box(-9,5,19,2,brass);
  for(let d of [-1,1]){oval(d*12,-8,5,3,ink);oval(d*12,-9,4,2,ice)}
 }else{
  oval(0,-2,12,11,ink);oval(0,-2,10,10,teal);
  poly([-10,-2,10,-2,15,7,-15,7],ink);poly([-9,-3,9,-3,12,5,-12,5],surf);
  box(-14,5,29,3,ink);box(-12,5,25,1,gold);stud(p,R(3*Math.sin(t)),9,gold);box(-1,10,3,5,coral)
 }
 if(n)p.halo(0,-1,17,cream,.13*n)
}
// 旧客拿出旧街的旗，新客带来自己的旗。只挂在这次合做的车上。
function pennant(p,u,y,d,k,t){
 const {poly,line,oval,box}=p,h=R(Math.sin(t*TAU/12+d)),c=hues[k];
 rod(p,u,y+7,u,y-8,cream);
 poly([u,y-7,u+6*d,y-7+h,u+13*d,y-6+h,u+10*d,y-2+h,u+13*d,y+3+h,u+6*d,y+2+h,u,y+3],ink);
 poly([u+d,y-6,u+6*d,y-6+h,u+11*d,y-5+h,u+8*d,y-2+h,u+11*d,y+1+h,u+6*d,y+1+h,u+d,y+2],c);
 const x=u+5*d,v=y-2+h;
 if(k===0)poly([x,v-3,x+2,v,x,v+3,x-2,v],iris);
 if(k===1){oval(x,v,3,3,mah);oval(x,v,1,1,gold)}
 if(k===2){box(x-2,v-2,5,5,cream);line(x,v-2,x,v+2,dusk)}
 if(k===3){poly([x-2,v+1,x+1,v-3,x+1,v+1],milk);line(x-2,v+2,x+2,v+2,teal)}
 if(k===4){line(x+1,v-3,x+1,v+1,iris);oval(x,v+1,2,1,iris)}
 if(k===5){box(x-1,v-3,3,7,mah);oval(x,v,2,2,scarlet);box(x-1,v-1,1,2,cream)}
 if(k===6){line(x-2,v+2,x+2,v-2,moss,2);box(x-2,v-2,2,2,leaf)}
 stud(p,u,y-8,gold)
}
function tram(p,z,f,t,l){
 const c=A.wagon(z,t,f.hour);if(!c)return;
 f.wagon=c;
 const {x,y,left,right,end,a,b,height,car}=c,{line,box,oval}=p;
 for(const [u,v,d] of [[left,a,1],[right,b,-1]]){
  rod(p,u,v+1,u,end+3,brass);rod(p,u+10*d,v+10,u,end-4,timber);
  box(u-4,v,9,4,ink);box(u-3,v+1,7,1,gold);
  stud(p,u,end+1,gold);line(u,end+3,u,end+13,brass);
  if(c.open)p.halo(u,end+13,10,gold,.45);star(p,u,end+14,4,gold)
 }
 for(let j=left;j<=right;j++){
  const h=height(j);box(j,h,1,3,ink);box(j,h+1,1,1,'#a87256');
  if((j-left)%12===0)box(j,h+1,2,1,gold)
 }
 const n=c.open?.96:.43,axis=R(1.2*Math.sin(t*TAU/12));
 shift(p,x,y,()=>{
  for(let d of [-1,1]){
   const u=d*6,at=height(x+u)-y;
   rod(p,u,at+1,d*10,18,gold);stud(p,u,at+1,gold)
  }
  rod(p,-20,14,20,14,brass);p.halo(0,26,26,hues[car.old.work],n*.2);
  if(car.returnWard!=null){
   pennant(p,-15,7,-1,car.old.work,t);pennant(p,15,7,1,car.fresh.work,t);
   star(p,0,7,5,hues[car.returnWard])
  }
  for(const d of [-1,1]){
   const u=d*19+axis;
   line(d*19,14,u,23,brass);oval(u,29,8,8,ink);p.ring(u,29,7,7,d===-1?gold:surf);
   Y.renderGift(p.g,A.item(d<0?car.old.key:car.fresh.key),u,29,13)
  }
  shift(p,0,26,()=>{
   cabin(p,car.b,t*TAU/12,n);
   oval(0,0,7,7,ink);Y.renderGift(p.g,Y.jobs[car.a][0],0,0,13)
  })
 })
}
A.tram=tram;
})();
