/* 云汀岛的环境表演。只读本帧岛时，不改城镇数据。
 * 所有随机相位在固定序列中选取。一个移动簇记作一个粒子，含天空硬上限 250。
 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,{R,F,TAU,make,clamp,hash}=S,{sin,phase}=Y;
const ice='#b8e5ed',butter='#ffdc8a',ink='#192040';
function environment(w,f,l,t,prefs,count){
 const season=F((w.day-1)/12)%4,run=prefs.motion!==0,slow=prefs.motion===2;
 const mist=w.weather==='薄雾',wet=w.weather==='雨后',pale=w.weather==='云阴';
 const breeze=w.weather==='微风',wind=w.weather==='风起',still=w.weather==='澄明',sun=w.weather==='晴';
 const dawn=l.dawn>.25,dusk=l.dusk>.25,day=l.night<.43&&!dusk&&!dawn,night=l.night>.72;
 const a={t:t%48,sec:f.sec,hr:f.hour,run,slow,season,mist,wet,pale,breeze,wind,still,sun,dawn,dusk,day,night,l,w,count};
 a.scale=slow?.6:1;
 a.size=(n)=>R(n*a.scale);
 a.vel=still?0:wind?2:breeze?1:pale?.34:.55;
 a.start=k=>hash(w.seed,k,1207)%270/10;
 count.island=0;
 a.take=(n=1)=>{if(count.island+count.sky+n>250)return false;count.island+=n;return true};
 return a
}
const grass=Array.from({length:49},(_,i)=>{
 const b=Y.buildings[i%13],j=F(i/13);
 return [b.x+(j%2?1:-1)*(24+hash(i,23)%8),b.y+(j<2?6:-8)+i%7]
});
function wind(p,a){
 if(!a.run||!a.vel)return;
 const {box,line,g,poly}=p,{t,vel}=a;
 const sway=x=>{
  const sweep=phase(t,12)-x/940;
  return R(vel*.78*sin(t,a.wind?2:4,-x/470)+(a.wind&&Math.abs(sweep-.13)<.055?1:0))
 };
 for(let i=0;i<a.size(Y.crowns.length)&&a.take();i++){
  if(Y.crowns[i].native)continue;
  const {x,y,h,kind}=Y.crowns[i],d=sway(x),v=kind===3?y-11:y-h;
  const pink=!a.season&&(kind===0||kind===3)&&Y.crowns[i].i%3!==1;
  const tint=pink?'#ffd6cc':a.season===3?'#d9ebf7':a.season===2?'#f6b250':i%2?'#aacf93':'#83c2b7';
  g.globalAlpha=a.night?.54:.78;
  if(kind===1){
   poly([x-3,v+6,x+d,v-1,x+3,v+6],a.night?'#21425a':'#31695b');
   line(x+d,v,x+2,v+4,tint)
  }else{
   box(x-3+d,v+1,6,2,pink?'#cd7e9e':a.night?'#2e5362':'#52926e');
   box(x+d,v,3,1,tint);box(x+3+d,v+1,2,1,tint)
  }
 }
 g.globalAlpha=a.night?.4:.71;
 const patches=Y.geo?.grass||grass;
 for(let i=0;i<a.size(patches.length)&&a.take();i++){
  const [x,y]=patches[i],[cx,r]=Y.riverAt(y);
  if(Math.abs(cx-x)<r+3)continue;
  const d=sway(x);
  line(x,y,x+d,y-2,'#407455');box(x+2+d,y-2,1,2,a.season===3?'#d7edf9':'#9bba72')
 }
 if(a.wind){
  const x=phase(t,12)*940-130;
  if(x>20&&x<570)for(let j=0;j<a.size(6)&&a.take();j++){
   g.globalAlpha=.28;box(x+j*7,128+j*27+R(5*sin(t,3,j*.2)),3+j%4,1,'#ffffed')
  }
 }
 g.globalAlpha=1
}
function drift(p,a){
 const {g,box,oval,line}=p,{t,season,night}=a;
 if(!a.run)return;
 if((night&&season===1)||a.wet||night&&season!==3&&!a.pale){
  const n=a.size(season===1?21:8);
  for(let j=0;j<n&&a.take();j++){
   const y=R(112+j*83%205+4*sin(t,8,j*.347)),[mid,r]=Y.riverAt(y);
   const x=R((j%3?Y.forest[j*11%Y.forest.length].x:mid+(r+7)*(j%2?1:-1))+5*sin(t,6,j*.389));
   const v=sin(t,4,j*.267);if(v<-.4)continue;
   g.globalAlpha=v>.5?.83:.43;if(v>.5)p.halo(x,y,4,'#ffdd6c',.62);box(x,y,1,1,'#fff999')
  }
 }
 if(a.breeze&&a.day&&season<2){
  // 两颗带绒冠的蒲公英种子从河岸缓慢掠过屋脊。
  for(let j=0;j<a.size(2)&&a.take();j++){
   const u=phase(t,16,.39+.38*j),x=R((j?128:363)+140*u),y=R((j?164:71)+u*31+sin(t,8,j*.16)*6);
   g.globalAlpha=u<.06||u>.92?.23:u<.16||u>.83?.47:.83;
   line(x-1,y+3,x+1,y,'#f6e6ba');line(x-1,y-1,x+2,y-1,'#fff9e7');
   box(x+1,y-2,1,3,'#fdf5da');box(x-1,y+3,1,1,'#b99062')
  }
 }
 let n=[14,0,17,39][season]+(a.breeze?5:0);
 if(a.pale)n=R(n*.62);
 for(let j=0;j<a.size(n)&&a.take();j++){
  const near=j%3,period=[16,12,8][near]/(a.wind?2:1);
  const u=phase(t,period,hash(a.w.seed,j,317)%900/900),size=near===2?2:1;
  const x=R(49+(j*137)%514+(a.wind?73:17)*(u-.5)+6*sin(t,4,j*.09));
  const y=R(59+(j*149)%88+u*(season===3?247:174));
  g.globalAlpha=u<.09||u>.92?.18:near===0?.36:near===1?.58:.79;
  const color=season===2?'#ffad59':season===3?'#edfaff':a.breeze&&j%3===2||season===1?'#fff8d9':'#ffafc7';
  box(x,y,size,1,color);
  if(season===0||season===2||size===2)box(x+(sin(t,2,j*.51)>0?1:-1),y+1,1,1,color)
 }
 g.globalAlpha=1
}
function waterFX(p,a){
 const {g,box,oval,line,ring}=p,{t,w,run,season}=a;
 const blue=w.style===4?'#ccbaff':'#96e1ee';
 const under=y=>Y.bridges.some(([,v])=>Math.abs(y-v)<11);
 if(run){
  for(let j=0;j<a.size(24)&&a.take();j++){
   const y=R(82+phase(t,48,j*.241)*254),[x,r]=Y.riverAt(y);
   if(under(y))continue;
   const u=x-r+3+(j*79)%(2*r-6);
   g.globalAlpha=.42;box(u,y,2+j%3,1,blue);
   if(a.wind)box(u+3,y+1,2,1,blue);
   if(a.sun&&a.day&&phase(t,6,j*.63)<.05){g.globalAlpha=.91;box(u,y-1,1,1,'#fffced')}
  }
  g.globalAlpha=1;
  // 物件一直沿中线走，桥面占用的区间不画。
  for(let j=0;j<a.size(3)&&a.take();j++){
   const y=R(80+phase(t,48,j/3)*263),[x]=Y.riverAt(y);
   if(under(y))continue;
   const u=x+R(sin(t,6,j*.37)*3);
   if(!j&&hash(w.seed,w.day,889)%5===0){
    line(u-3,y,u+3,y,'#ecd8a4');line(u,y,u,y-3,'#ffffe5');box(u+1,y-2,1,2,'#ffe3b4')
   }else if(season===0||season===2)box(u,y,2,1,season===0?'#f5bacc':'#ef9559')
  }
  const hop=(t-10-a.start(119))/1.4;
  if(hop>0&&hop<1&&a.take()){
   const y=248,[mid]=Y.riverAt(y),z=mid+R((hop-.5)*9);
   if(hop<.58){
    const v=y-7*Math.sin(Math.PI*hop/.58);box(z,v,3,2,'#62abb5');box(z+2,v,1,1,butter);box(z-1,v+1,1,1,ice)
   }else{
    const radius=hop<.76?3:6;
    ring(mid+1,y,radius,2,'#ace0da');box(mid+4,y-2,1,1,ice)
   }
  }
  for(let i=0;i<a.size(16)&&a.take();i++){
   const u=phase(t,3,i*.412),x=(i%2?253:270)+(i*7)%9;
   g.globalAlpha=u>.77?.23:u>.35?.45:.73;box(x,349+u*85,1,5+i%6,blue)
  }
 }
 for(let j=0;j<5;j++){
  const u=F(phase(t,4,j*.435)*3),x=244+j*11,y=439+R(Math.sin(j*6.7)*5)+u*2;
  const wide=7+u*3+(a.wet?4:0);
  g.globalAlpha=[.29,.22,.14][u]*(a.wet?1.4:1);
  oval(x,y,wide,4+u,'#7e9cbd');oval(x+2,y-3,wide-3,3,'#c2dee9');
  g.globalAlpha=.25;box(x-3,y-6,7,1,'#d7f0ff');
  if(run)a.take()
 }
 if(run){
  for(let j=0;j<a.size(12)&&a.take();j++){
   const s=j%2?-1:1,u=phase(t,2,j*.41);
   g.globalAlpha=u<.5?.73:.34;
   box(265+s*(11+15*u),432+u*9-7*Math.sin(Math.PI*u)+j%3*3,1,1,blue)
  }
 }
 g.globalAlpha=.75;
 for(let j=0;j<8;j++)box(250+j*4,345+R(sin(t,2,j*.231)),3,1,ice);
 if(a.hr>=6&&a.hr<12&&!a.night&&(a.wet||a.sun&&hash(w.day,w.seed,32)%3===0)){
  const v=t-6;
  if(v>0&&v<30){
   g.globalAlpha=R(Math.sin(Math.PI*v/30)*4)*.049;
   for(let j=0;j<4;j++)ring(266,445,22+j,16+j,['#80ceff','#7dffc3','#ffdd82','#fc947b'][j],0,Math.PI,TAU)
  }
 }
 g.globalAlpha=1
}
function bird(p,x,y,t,c){
 const d=sin(t,2)>.12?-1:1;
 p.box(x,y,1,1,c);p.box(x-2,y+d,2,1,c);p.box(x+1,y+d,2,1,c)
}
function homeFX(p,b,a){
 if(!a.run)return;
 const {g,line,box,oval,ring,poly}=p,{x,y,i}=b,{t}=a;
 if(i===3){
  const u=x+18,v=y-9,s=F(phase(t,a.wind?4:8)*8);
  oval(u,v,7,7,'#382238');ring(u,v,6,6,'#a76441');
  for(let j=0;j<6;j++){
   const k=j*TAU/6+s*TAU/8;
   const X=u+R(Math.cos(k)*6),V=v+R(Math.sin(k)*6);
   line(u,v,X,V,'#d58440');box(X,V,2,1,'#ffbd6f')
  }
  oval(u,v,2,2,'#f3b953');box(u,v,1,1,ink)
 }
 if(i===14||i===8){
  const X=x-7,V=y-(i===14?35:43);
  const d=R(sin(t,a.wind?2:4)),colour=i===14?'#ef7666':'#58ead4';
  line(X,V+5,X,V-3,ink);poly([X+1,V-3,X+9,V-3+d,X+7,V+d+1,X+1,V+1],colour);box(X+2,V-2,2,1,butter)
 }
 if(i===13){
  const sec=a.sec%3600;
  if(sec<7){
   g.globalAlpha=sec<2?.51:sec<4?.29:.12;
   ring(x,y-55,10+sec*4,6+sec*1.75,butter);
   for(let j=0;j<3&&a.take();j++)bird(p,x-23+sec*(11-j*3),y-37-j*4-6*sec,t+j,'#f2d9a1');
   g.globalAlpha=1
  }
 }
 if(i===1){
  // 工坊屋脊上的小风向标，受同一股风影响。
  const d=sin(t,a.wind?4:12,i*.18)>.72&&a.wind?-1:1;
  line(x+16,y-31,x+16,y-45,ink);line(x+16-5*d,y-43,x+16+5*d,y-43,butter);
  box(x+15-4*d,y-44,2,3,'#e39349');box(x+16+4*d,y-44,1,3,'#ffc676')
 }
 if(i===9||i===4||i===11){
  const meal=a.hr>6&&a.hr<9||a.hr>17&&a.hr<20;
  for(let j=0;j<a.size(meal?4:2)&&a.take();j++){
   const u=phase(t,6,j/(meal?4:2)+.085*i);
   const U=x+(i===4?-10:9)+R((a.wind?18:6)*u+2*sin(t,3,.23*j));
   const V=y-33-24*u;
   g.globalAlpha=(u<.18?.13:u<.5?.36:u<.76?.21:.077)*(a.night?.7:1);
   oval(U,V,1+u*4,1+u*3,'#c1d0da');box(U,V-2,2+u,1,'#e4e1d8')
  }
  g.globalAlpha=1
 }
 if(a.wet&&i%3===0){
  const u=phase(t,4,hash(i,95)%19/19);
  if(u<.25&&a.take()){
   box(x-18,y-13+R(26*u),1,2,'#8cd9f3');if(u>.18)box(x-19,y-6,3,1,ice)
  }
 }
 if(a.day&&[1,5,11].includes(i)&&a.take()){
  const u=phase(t,24,i/7),z=u<.68?0:Math.sin((u-.68)/.32*Math.PI);
  const U=x+10+R(sin(t,4,i)*2+z*20),V=y-35-R(Math.max(0,sin(t,3,i*.13))*2+z*11);
  if(z>.04)bird(p,U,V,t,ink);
  else{oval(U,V,2,1,ink);box(U+1,V-1,1,1,butter)}
 }
}
function wildlife(p,a){
 const {g,box,oval,ring,spark}=p,{t}=a;
 if(a.sun&&a.day&&a.season<2){
  for(let i=0;i<a.size(4)&&a.take();i++){
   const [x,y]=Y.blooms[[9,12,6,3][i]],u=x+R(9*sin(t,8,i*.25)),v=y-8+R(4*sin(t,4,i*.17));
   const d=sin(t,2,i*.32)>0?1:2;
   box(u,v,1,2,'#8f543e');box(u-d,v-1,d,2,butter);box(u+1,v-1,d,2,'#ffc17c');
   box(u-1,v+1,1,1,'#f79972');box(u+1,v+1,1,1,'#f79972')
  }
 }
 if(a.night){
  if(a.l.night>.90){
   const x=Y.geo?Y.forest[0].x:169,y=Y.geo?Y.forest[0].y-11:84;
   oval(x,y,3,4,ink);box(x-2,y-4,1,2,ink);box(x+2,y-4,1,2,ink);
   if(phase(t,6)>.04){box(x-1,y-1,1,1,butter);box(x+1,y-1,1,1,butter)}
  }
  for(let j=0;j<a.size(5)&&a.take();j++){
   const [x,y]=Y.bulbs[[1,5,12,1,5][j]];
   g.globalAlpha=.71;box(x+5*sin(t,4,j*.437),y-12+4*sin(t,3,j*.33),1,1,'#fde3ae')
  }
  if(t>30&&t<30.25&&F((t-30)*16)%2===0){
   const [x,y]=Y.bulbs[hash(a.w.day,a.w.seed)%Y.bulbs.length];box(x-1,y-14,3,3,'#986b53')
  }
 }
 if(a.dusk)for(let j=0;j<a.size(3)&&a.take();j++){
  bird(p,79+41*sin(t,8,j*.3),290+17*sin(t,4,j*.7)+j*8,t+j*.375,ink)
 }
 for(const [x,h] of Y.veins){
  const u=phase(t,6,x*.39);
  if(u<.48){g.globalAlpha=u<.12?.38:.74;spark(x+1,Y.foot(x)+R(13+h*(1-2*u)),1,ice)}
  if(a.night)p.halo(x,Y.foot(x)+16,11,'#92cdf4',sin(t,8,x*.2)>0?.36:.22)
 }
 g.globalAlpha=1
}
function weather(p,a){
 const {g,box,line,poly,oval,ring}=p,{t}=a;
 if(a.day&&(a.sun||a.pale)){
  const u=phase(t,a.pale?24:48),x=R(u*1100-220),size=a.pale?145:90;
  if(x>-140&&x<800){
   g.save();g.globalCompositeOperation='source-atop';
   g.globalAlpha=.054;oval(x,196,size,55,'#151931');oval(x+31,183,size*.93,48,'#0f1633');g.restore()
  }
 }
 if(a.wet){
  for(const [i,{point:[x,y],main}] of Y.junctions.entries()){
   if(i%2&&!main)continue;
   g.globalAlpha=.28;oval(x+2,y,main?7:4,2,'#4e6d91');
   g.globalAlpha=sin(t,6,i*.024)>.69?.55:.25;box(x-2,y,main?5:3,1,'#b3e6f1')
  }
  for(const [i,[x,y]] of Y.lamps.entries()){
   const v=y+4;g.globalAlpha=.38;oval(x+4,v,6,2,'#6186aa');
   g.globalAlpha=sin(t,4,i*.18)>.58?.79:.28;box(x+3,v-1,3,1,a.night?butter:ice)
  }
 }
 if(a.pale&&a.night&&t>5&&t<22){
  for(let j=0;j<a.size(23)&&a.take();j++){
   const u=phase(t,2,.415*j),x=120+j*19-9*u;
   g.globalAlpha=.35;line(x,99+217*u,x-1,102+217*u,ice);
   if(j%7===0){const y=98+7*j;ring(Y.riverAt(y)[0],y,1+3*u,1,ice)}
  }
 }
 if(a.mist){
  for(let j=0;j<2;j++){
   const x=312+R(126*sin(t,j?48:24,j*.62)),y=149+j*124;
   g.globalAlpha=.12;oval(x,y,194,13,'#d2e0ed');box(x-96,y-6,232,4,'#bfd5de');
   if(a.dawn){g.globalAlpha=.069;poly([x+95,30,x+119,28,x-26,236,x-92,239],'#fff0cd')}
  }
 }
 if(a.night){
  const v=phase(t,8);
  if(v<.49){
   const x=Y.buildings[3].x-15,y=Y.buildings[3].y-36,dx=R(-Math.cos(v*TAU)*195),dy=R(Math.sin(v*TAU)*127);
   g.globalAlpha=.065;poly([x,y,x+dx-dy*.18,y+dy+dx*.11,x+dx+dy*.18,y+dy-dx*.11],'#fff6be');
   g.globalAlpha=.04;poly([x,y,x+dx-dy*.11,y+dy+dx*.07,x+dx+dy*.11,y+dy-dx*.07],'#fff3c6')
  }
  g.globalAlpha=.88;box(Y.buildings[3].x-18,Y.buildings[3].y-37,6,2,'#fff5be')
 }
 if(t>=11&&t<=42){
  const x=R((t-11)*27-99),y=419+R(sin(t,24)*13);
  if(x<-60||x>700){g.globalAlpha=1;return}
  // 云从崖下经过，不挡住双窗。
  g.globalAlpha=(a.night?.28:.42)*[.28,.6,.8,1][Math.min(3,Math.max(0,F((y-399)/7)))];
  const c=a.night?'#3c4b76':'#bda4d4';
  oval(x,y,59,5,c);oval(x+8,y-3,22,7,c);oval(x+25,y,12,6,c)
 }
 g.globalAlpha=1
}
function atmosphere(p,a){
 if(!a.run)return;
 drift(p,a);wildlife(p,a);weather(p,a)
}
Object.assign(Y,{environment,wind,waterFX,homeFX,atmosphere});
})();
