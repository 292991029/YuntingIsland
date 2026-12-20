/* 每家的窗内动作与院内动作成对；公共访客有各自的停留姿态。 */
(() => {
'use strict';
const Y=Yunting,S=Silicon,{R,TAU,clamp}=S;
const ink='#2d2942',white='#ffeece',gold='#f9bd63',ice='#85e3ee',leaf='#9cc46a',red='#e76864';
const duties=[
 ['点灯','举起一盏灯，比一比桥上哪一盏最暗。','sun'],
 ['分早餐','从口袋里掏出三粒麦子，等朋友来分。','oven'],
 ['浇水','把壶里的最后一滴水留给路边的小苗。','pond'],
 ['试船','托起纸船，听它到底漏不漏风。','boat'],
 ['捎信','每送完一封信，就把多余的气泡放上天。','post'],
 ['藏松果','把小松果藏在路边，又怕自己忘了地方。','honey'],
 ['补青苔','把脚边的一小片青苔按回泥里。','sprout']
];
function jobMotion(p,a,t,f){
 if(a.greeting||a.walking||a.door!=null||a.fade<.9||a===f.courier&&f.gift)return;
 const {box,line,oval,ring,halo,g}=p;
 let x=a.x+(a.dir||1)*10,y=a.y-5,freq=t/3+a.actor*.83,u=freq%1;
 if(a.actor===0){
  line(x-2,y-4,x+2,y-6,ink);box(x,y-7,5,7,ink);box(x+1,y-6,3,4,gold);halo(x+2,y-4,10,gold,.48);box(x+2,y-5,1,3,white)
 }else if(a.actor===1){
  for(let j=0;j<3;j++){oval(x+j*2,y+2+j%2,1,1,'#9f5d39');box(x+j*2,y+1+j%2,1,1,gold)}
 }else if(a.actor===2){
  oval(x,y+4,4,1,'#2f5352');oval(x-1,y+2,2,1,leaf);oval(x+1,y+1,2,1,'#65a977');box(x,y-6+6*u,1,2,ice)
 }else if(a.actor===3){
  Y.renderGift(g,'boat',x,y-2+Math.sin(TAU*u),11)
 }else if(a.actor===4){
  for(let j of [0,.45]){
   let a=(u+j)%1,b=x+Math.sin(a*5)*2;
   g.globalAlpha=1-a;ring(b,y-5-a*16,2,2,ice);box(b-1,y-6-a*16,1,1,white);g.globalAlpha=1
  }
 }else if(a.actor===5){
  oval(x+1,y+3,4,1,'#785041');oval(x,y+1,2,3,'#c88450');box(x-2,y-1,5,2,'#654442');box(x,y-2,1,1,leaf)
 }else{
  oval(x,y+4,5,1,'#33734f');oval(x,y+3,3,1,leaf);box(x-1,y+1,1,2,'#cbd883');box(x+1,y,1,2,leaf)
 }
}
function windowTask(p,b,a,t,f,l){
 const focus=a.work,active=a.doing&&!a.abroad;
 if(a.nap||a.rest||a.abroad||!(active||!f.e.local&&f.e.a===b.i&&f.part>.04&&f.part<.27))return;
 const d=a.sign,k=a.i,u=(t/(focus?.mode===2?4:6)+k*.293)%1;
 const {g,box,ring,oval,halo,line,poly,spark}=p,x=b.x,y=b.y-13;
 const glow=.22+l.night*.28;
 halo(x,y,16,gold,glow);
 const r=Y.smooth(Y.ramp(u,.13,.66)),lift=Math.sin(Math.PI*r);
 const X=R(x+(a.x+d*11-x)*r),V=R(y+(a.y-5-y)*r-7*lift),x0=x-d*11;
 if(focus){
  const u=x+d*17,v=b.y-30;
  box(u-4,v-2,9,5,ink);box(u-3,v-1,7,2,'#5d4861');
  for(let i=0;i<focus.count;i++)box(u-3+i*2,v-1,1,2,focus.mode===3?leaf:gold);
  halo(u,v,10,gold,.24)
 }
 // 先从房子递出一件半成品，再由小dot接手。发光只画在工具周边。
 if(k===0){
  if(r<1){
   box(X-4,V-2,8,5,ink);box(X-3,V-1,6,3,white);
   line(X-3,V-1,X,V+1,'#cb7255');line(X,V+1,X+2,V-1,'#cb7255')
  }
 }else if(k===1){
  if(r<1){oval(X,V,2,1,'#ffc8af');oval(X,V,1,2,'#ff8966');box(X,V,1,1,white)}
 }else if(k===2){
  const z=a.x+d*10+6*Math.sin((t/4+a.i*.261)*TAU),h=a.y-2;
  g.globalAlpha=.22;line(b.x+13,b.y-38,z,h,'#fff4b6');g.globalAlpha=1;
  spark(z,h,2,white)
 }else if(k===3){
  const j=x+16,h=b.y-9;
  oval(j,h,8,8,'#59394a');ring(j,h,7,7,'#d89047');
  for(let n=0;n<6;n++){let angle=TAU*(u+n/6);line(j,h,j+6*Math.sin(angle),h+6*Math.cos(angle),'#f3bf78')}
  oval(j,h,2,2,gold);
  if(r<1)box(X,V,1,3,ice)
 }else if(k===4){
  for(let n of [0,.47]){let z=(u+n)%1;if(z>.45)continue;
   g.globalAlpha=.72*(1-z/.45);ring(x-3,y-16,5+11*z,4+12*z,gold);g.globalAlpha=1
  }
 }else if(k===5){
  if(r<1){box(X,V-5,1,5,white);oval(X-1,V,2,1,gold);box(X,V-5,3,2,gold)}
 }else if(k===6){
  if(r<1){box(X-1,V-4,3,7,ink);box(X,V-4,1,5,white);box(X,V+1,1,2,red)}
 }else if(k===7){
  let xx=x0+Math.sin(u*TAU)*4;
  line(x0,y-10,xx,y+3,gold);box(xx-1,y+2,3,4,red);box(xx,y+3,1,5,white)
 }else if(k===8){
  if(u<.38){g.globalAlpha=.8*Math.sin(Math.PI*u/.38);spark(x,y-20,3,white);g.globalAlpha=1}
  if(r<1){box(X-4,V-3,9,6,ink);box(X-3,V-2,7,4,'#996d88');box(X-2,V-3,1,1,white);box(X+1,V-3,1,1,white)}
 }else if(k===9){
  halo(x,y-4,10,'#ff9c41',.5);if(r<1)oval(X,V,2,2,gold);
  g.globalAlpha=(1-u)*.5;oval(x+12+u*3,y-21-11*u,2+2*u,1+u*3,'#dec6c0');g.globalAlpha=1
 }else if(k===10){
  const q=b.y-10;
  line(x0,q,x0+4*d,q+4+3*Math.sin(u*TAU),'#f3b5bc');line(x0+4*d,q+4+3*Math.sin(u*TAU),a.x,a.y-7,'#c682a3');
  oval(x0,q,4,4,'#d17d9b');ring(x0,q,2,3,'#ffd2b3',.25)
 }else if(k===11){
  if(r<1){box(X-4,V-3,8,6,white);box(X-3,V-2,6,1,red);box(X-3,V,5,1,ink)}
 }else{
  for(let j=0;j<3;j++){
   box(x-6,y-8+j*2,13,1,ink);
   for(let z=-1;z<=1;z++)box(x+z*3+(j?1:R(Math.sin(u*TAU)*3)),y-9+j*2,2,2,gold)
  }
 }
}
Object.assign(Y,{windowTask,jobMotion,duties});
})();
