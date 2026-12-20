/* 13 个小院里各有一位常住成员。邮差和散步者只在公共门洞里裁切。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,N=neighborhood,{R,F,make,painter,clamp,TAU}=S;
const plates={};
async function decode(){
 await Promise.all(Object.entries(N.art).map(async([id,url])=>{
  let im=new Image();im.src=url;await im.decode();plates[id]=im
 }))
}
const tile=(g,img,x,y,w,h=w)=>g.drawImage(img,R(x*2)*.5,R(y*2)*.5,w,h);
const picture=(g,id,x,y,w)=>tile(g,plates[id],x-w/2,y-w*.9,w);
const renderGift=(g,id,x,y,w=14)=>tile(g,S.present(id),x-w*.5,y-w*.5,w);
function dayNight(g,d,n,x,y,size,l,b){
 const t=l.house[b.i],stage=R(l.night*4);
 if(t<1)tile(g,Y.facade(d,b,false,stage),x,y,size);
 if(t>0){g.globalAlpha=t;tile(g,Y.facade(n,b,true,stage),x,y,size);g.globalAlpha=1}
}
function buildHouse(p,b,f,l){
 const {g,oval,box,halo,line}=p,{x,y,w,i}=b;
 const u=x-w/2,gate=i>=13,im=gate?N.scene.entrances[i-13]:N.households[i].home;
 const v=y-w*(gate?im.threshold[1]/im.size:.9);
 oval(x+1,y+1,w*.455,5,'#17193487');oval(x+1,y+1,w*.34,3,'#1119329a');
 if(l.house[i]>.2)halo(x,y-9,w*.51,'#ffb356',l.house[i]*.26);
 if(!gate)dayNight(g,im.day,im.night,u,v,w,l,b);
 else{
  let open=f.guests.find(a=>a.homeGate===i&&a.open>.5);
  dayNight(g,open?im.open:im.closed,open?im.openNight:im.closedNight,u,v,w,l,b);
  if(i===13){
   let X=x+.5,Yc=R(v+36*w/80);
   oval(X,Yc,6,6,'#ffe9b0');
   for(let h=0;h<12;h+=3)box(X+Math.sin(TAU*h/12)*6,Yc-Math.cos(TAU*h/12)*6,1,1,'#b27248');
   for(let [a,r] of [[TAU*f.hour,6],[TAU*f.hour/12,4]])line(X,Yc,X+Math.sin(a)*r,Yc-Math.cos(a)*r,'#60354a');
   box(X,Yc,2,2,'#dc7642')
  }
 }
 if(!gate){
  const a=f.homes[i];
  if(a.rest&&l.house[i]>.2)halo(x,y-10,12,'#ffbd66',l.house[i]*.35);
  if(f.e.a===i&&f.part>.05&&f.part<.325&&!f.e.local||f.e.b===i&&f.part>.43&&f.part<.78&&!f.e.local){
   halo(x,y-10,19,'#ffdc86',.42);box(x-2,y-8,5,1,'#f6e78d')
  }
 }
}
function shelf(p,b,e,l){
 if(!e)return;
 const {g,box,oval,halo}=p,x=b.x+b.sign*24,y=b.y+4;
 oval(x,y+2,6,2,'#15203e83');box(x-5,y,11,3,'#503447');box(x-5,y,11,1,'#d59565');
 oval(x-1,y,6,1,'#1c1739b2');
 if(e.prop==='book'||e.prop==='post'){
  p.poly([x-7,y-2,x-4,y-9,x+8,y-9,x+5,y-1],'#241d3a');
  p.poly([x-6,y-3,x-4,y-8,x+7,y-8,x+5,y-2],'#ffe9b5');
  if(e.prop==='book'){p.line(x+1,y-8,x,y-3,'#95553c');box(x+3,y-5,1,3,'#dd5041')}
  else{p.path([x-4,y-8,x,y-5,x+6,y-8],'#ad6544');box(x-1,y-6,2,2,'#d94f49')}
 }else renderGift(g,e.prop,x,y-5,13);
 if(e.returning){
  box(x+4,y-3,2,5,'#cb4d54');box(x+3,y-3,4,2,'#fd9278');box(x+4,y-3,1,1,'#ffecaa')
 }
}
function habits(p,w,b,a,x,y,l,h){
 const {box,line,oval,poly}=p,art=w.handwork[a.i],k=art.art;
 if(!art.level||a.nap)return;
 const sign=b.sign,v=y-7,u=x-sign*9;
 if(k===0){poly([u,v-4,u+2,v-1,u,v+2,u-2,v-1],'#1d557d');box(u-1,v-3,2,3,'#85eeed')}
 if(k===1){oval(u,v,3,3,'#4d3950');oval(u,v,2,2,'#f2a846');box(u,v,1,1,'#63374c')}
 if(k===2){line(u-1,v,u-sign*4,v+2,'#9c4154',2);box(u-1,v-1,2,2,'#ffce88')}
 if(k===3){poly([u,v,u-sign*4,v-5,u-sign*4,v+1],'#418eca');box(u-sign*3,v-3,1,3,'#dcf4fa')}
 if(k===4){box(u-1,v-4,2,4,'#8c548b');oval(u,v,2,1,'#fac452');box(u,v,1,1,'#fff3b0')}
 if(k===5){line(u,v,u-sign*6,v-2,'#d53c53',2);box(u-1,v-1,3,2,'#ffd66a')}
 if(k===6){oval(u-1,v,2,2,'#41835b');oval(u+1,v-2,2,2,'#a4d56a')}
}
// 小道具只在动作发生时露面，主要部件有独立的位置和节奏。
function ritual(p,a,t,x,y){
 const {g,line,box,poly,ring,oval,spark}=p;
 const d=a.sign,u=x+10*d,v=y-4;
 const ink='#37263e',high='#fff2ac',red='#dc5760',gold='#e49b4c',aqua='#87e1da';
 const interval=a.work?.mode===2?3:4;
 const k=(t/interval+a.i*.261)%1,m=Math.sin(k*TAU),n=Math.cos(k*TAU),bounce=R(2*m);
 const note=(j,z)=>{box(j+1,z-5,1,6,ink);box(j+2,z-5,3,2,high);oval(j,z,2,1,high)};
 if(a.i===0){
  renderGift(g,'post',u,v-1,14);oval(u+2,v-5+Math.min(4,k*6),2,2,red);box(u+2,v-6+Math.min(4,k*6),1,1,high)
 }else if(a.i===1){
  renderGift(g,'book',u,v-1,15);spark(u+R(3*m),v-5+2*n,2,'#ff9c7b');box(u+R(3*m),v-5+2*n,1,1,high)
 }else if(a.i===2){
  const f=u+R(m*6),h=y-2-R(3*n);oval(f,h,4,2,'#ffecac50');spark(f,h,2,high);box(f,h,1,1,'#ffffff')
 }else if(a.i===3){
  oval(u,y,10,2,'#336487');box(u-7,y,12,1,aqua);renderGift(g,'boat',u+4*m,y-4,13)
 }else if(a.i===4){
  renderGift(g,'drum',u,v,14);let Yc=v-6-4*Math.abs(Math.sin(k*TAU*2));line(u-3,Yc-5,u,Yc,ink,2);oval(u,Yc,2,1,high)
 }else if(a.i===5){
  renderGift(g,'organ',u,v,13);note(u+4*m,v-6-10*k)
 }else if(a.i===6){
  for(let j=0;j<3;j++){box(u-5,y-j*2,10,2,ink);box(u-5,y-j*2,9,1,high)}
  box(u-2,y-9-Math.max(0,3*m),4,4,red)
 }else if(a.i===7){
  line(u,y,u+3*m,v-10,'#fad898');renderGift(g,'kite',u+3*m,v-11,14)
 }else if(a.i===8){
  box(u-5,v-4,11,8,ink);line(u-5,v-4,u+4,v-4-Math.max(0,4*m),'#ebdab4',2);box(u-3,v,7,1,'#fbe6c6')
 }else if(a.i===9){
  renderGift(g,'oven',u+1,v-2,14);for(let j=0;j<3;j++)box(u+d*(5+3*j*k),y-j,2,2,high)
 }else if(a.i===10){
  let f=x+d*3;oval(f,y-4,10,4,ink);oval(f,y-4,9,3,'#e18251');for(let i=-7;i<9;i+=3)box(f+i,y-5,1,4,gold);
  oval(f+7,y-6,4,4,'#ffaebf');ring(f+7,y-6,2,3,'#ffd5b9',.21)
 }else if(a.i===11){
  for(let i=0;i<2;i++)ring(u,y-7,4+3*i+bounce,4+3*i+bounce,'#b4e7f5a1',0,-1.3,1.3);oval(u,y-6,4,4,ink);oval(u,y-7,3,3,'#ffae80');ring(u,y-7,2,2,high,0,0,4.3)
 }else{
  box(u-7,v-6,15,10,ink);for(let j=-1;j<=1;j++){box(u-6,v-1+j*3,13,1,gold);for(let i=0;i<3;i++)box(u-5+2*i+(j===0?4+2*m:0),v-2+j*3,2,3,j?high:red)}
 }
 if(a.work){
  const f=x+d*18;box(f-2,y-3,5,4,ink);
  for(let z=0;z<a.work.count;z++)box(f-2,y-3-z*2,5,1,z%2?gold:high);
  if(a.work.mode===3)box(f,y-10,1,8,red)
 }
}
Object.assign(Y,{plates,decode,tile,renderGift,buildHouse,shelf,habits,ritual});
})();
