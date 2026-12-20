/* 主壁纸和近景共用的照明，独立于门前工序。固定投影、染色图和光池按档缓存。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,{R,F,clamp,make,painter}=S;
const bulbs=[...Y.lamps].sort(([x,y],[u,v])=>Math.hypot(x-287,y-185)-Math.hypot(u-287,v-185));
function lighting(w,f,l,prefs){
 const h=f.hour;
 const step=prefs.light?(prefs.light===2?bulbs.length:0):h>=12?(f.sec-66240)/.3:(22320-f.sec)/.3;
 l.on=Math.min(bulbs.length,Math.max(0,Math.ceil(step)));
 l.power=l.on?R((.43+.57*l.night)*8)/8:0;
 l.house=Y.buildings.map(({i})=>{
  if(i===13)return l.on?.98:0;
  if(!l.on)return 0;
  if(!prefs.light&&(h<5||h>=22)&&i<13&&i%4!==w.watch%4){
   const off=(h<12?h+24:h)-22-(i*5%17)*.09;
   if(off>=0&&h<4.5+i%4*.1&&!f.homes[i]?.work&&i!==w.watch)return .06;
   if(off>=0&&h>=22&&!f.homes[i]?.work&&i!==w.watch)return .06
  }
  return i<=l.on?l.power:0
 });
 l.fog=w.weather==='薄雾';return l
}
function pool(p,x,y,gain){
 const {g,oval,box}=p;
 for(const [rx,ry,a] of [[12,4,.09],[8,3,.15],[5,2,.29]]){
  g.globalAlpha=a*gain;oval(x,y+1,rx,ry,'#ffc274')
 }
 g.globalAlpha=gain*.82;box(x-1,y+1,3,2,'#f9bb71')
}
function lightingPlate(l){
 const g=make(640,480),p=painter(g);
 for(const {x,y,w} of Y.buildings){
  const a=R(w*.32),j=R(w*.25);
  g.globalAlpha=.23+.12*l.night;
  p.poly([x-j,y-8,x+j,y-7,x+j-a,y+8,x-j-a,y+8],'#0b0e2a')
 }
 g.globalAlpha=.46;
 for(const [x,y,r] of Y.bridges)p.box(x-r*.68,y+6,r*1.31,5,'#0c1a36');
 for(let i=0;i<l.on&&i<bulbs.length;i++){
  const [x,y]=bulbs[i];
  pool(p,x,y,l.power);g.globalAlpha=l.power;
  p.halo(x,y-13,l.fog?20:13,'#ffb363',l.fog?.77:.68);
  p.box(x-1,y-14,3,3,'#ffcb78');p.box(x,y-14,1,3,'#fff8cc');
 }
 for(const b of Y.buildings){
  const {x,y,i}=b,light=l.house[i];
  if(!light)continue;
  const c=i%3===0?'#ffbe75':i%3===1?'#ffc991':'#ffb587';
  for(let [d,a] of [[14,.109],[11,.18],[7,.25]]){
   g.globalAlpha=light*a;
   p.poly([x-4,y-2,x+5,y-2,x+d*.83,y+d,x-d*1.08,y+d],c)
  }
  g.globalAlpha=light*.68;p.box(x-4,y+2,9,1,'#ffda91')
 }
 return g.canvas
}
let old='',plate;
function ground(p,w,f,l,t,env){
 const {g,box,oval}=p;
 const key=[Y.geo?.id,l.power,l.on,l.fog,R(l.night*5),l.house.join()].join('/');
 if(key!==old){plate=lightingPlate(l);old=key}
 g.drawImage(plate,0,0);
 for(let a of f.acts||[]){
  g.globalAlpha=.27*a.stance.door;
  oval(a.b.x,a.b.y+6,9,4,'#ffca7c')
 }
 if(f.lamps.count){
  const b=Y.buildings[f.lamps.today.type];pool(p,b.x+b.sign*27,b.y,l.night)
 }
 for(const [i,v] of f.lamps.hanging.entries())if(v){
  const [x,y]=Y.lampPlaces[i];pool(p,x,y, .39+l.night*.4)
 }
 g.globalAlpha=1;
 if(l.night<.3)return;
 // 不让倒影跨到岸上或桥面。
 function mirror(y,side,hue,strength,offset,n=5){
  for(let j=0;j<n;j++){
   const v=y+2*j;if(Y.bridges.some(([,b])=>Math.abs(v-b)<10))continue;
   const [mid,r]=Y.riverAt(v),phase=Y.sin(t,4,offset+j*.14);
   const u=mid+R((r-5)*side+phase*1.4);
   g.globalAlpha=clamp(strength*(phase>0?.87:.61)*(1-j*.115));
   box(u-1,v,2+j%3,1,hue)
  }
 }
 for(let j=0;j<3;j++){
  const [,y]=Y.bridges[j];
  mirror(y+11,j%2?-.38:.38,'#ffc16d',l.power*(f.lamps.hanging[j]?.99:.66),j*.31);
 }
 for(let i=0;i<l.on&&i<bulbs.length;i++){
  const [x,y]=bulbs[i],[mid,r]=Y.riverAt(y);
  if(Math.abs(x-mid)-r<21)mirror(y-7,Math.sign(x-mid),'#ffbe72',.72*l.power,i*.25,4)
 }
 mirror(91,.26,w.style===0?'#ffd6b2':'#e0e8ff',l.night*(w.weather==='澄明'?.83:.62),.12,6);
 mirror(249,.1,'#b3ddff',l.night*.44,.6,5);
 g.globalAlpha=1
}
const lights=new Map(),facades=new Map();
function lit(id,l,x,y,blink=false){
 let gain=0;
 for(let i=0;i<l.on&&i<bulbs.length;i++){
  const [u,v]=bulbs[i],d=(x-u)**2+(y-v)**2*1.68;
  if(d<445)gain=Math.max(gain,1-d/445)
 }
 for(let b of Y.buildings){
  const d=(x-b.x)**2+(y-b.y-5)**2;
  if(d<420)gain=Math.max(gain,.85*l.house[b.i]*(1-d/420))
 }
 const dark=R(l.night*4),warm=R(gain*l.night*4),key=id+'/'+dark+'/'+warm+'/'+blink;
 if(lights.has(key))return lights.get(key);
 const im=Y.plates[id],w=im.width,g=make(w,w);
 // 用不透明轮廓作一格深色外缘。
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])g.drawImage(im,dx,dy);
 g.globalCompositeOperation='source-in';g.fillStyle='#191733';g.fillRect(0,0,w,w);
 g.globalCompositeOperation='source-over';g.drawImage(im,0,0);
 g.globalCompositeOperation='source-atop';
 if(blink){
  const guest=w===24;
  for(let d of [-1,1]){
   const x=w/2+(guest?3:4)*d;
   g.fillStyle='#fff3db';g.fillRect(x-2,guest?12:21,guest?4:5,guest?4:6);
   g.fillStyle='#302036';g.fillRect(x-2,guest?15:24,4,1)
  }
 }
 g.globalAlpha=.015+dark*.039-warm*.022;g.fillStyle='#182649';g.fillRect(0,0,w,w);
 if(warm){g.fillStyle='#ffcb72';g.globalAlpha=warm*.045;g.fillRect(0,0,w,w)}
 lights.set(key,g.canvas);return g.canvas
}
// 以开灯图片的窗格为参照，统一檐下暖色，北坡稍冷。保留各户招牌色。
function facade(id,b,lit,stage){
 const key=[id,stage,Y.geo?R(b.y/12):0].join(':');if(facades.has(key))return facades.get(key);
 const im=Y.plates[id],w=im.width,g=make(w,w);g.drawImage(im,0,0);
 if(b.i!==13){
  const data=g.getImageData(0,0,w,w),a=data.data;
  const mist=.115*clamp((311-(Y.geo?R(b.y/12)*12:b.y))/205),blue=stage*.048;
  for(let j=0;j<a.length;j+=4){
   if(!a[j+3])continue;
   const y=F(j/(w*4))/w,u=(j/4%w)/w,r=a[j],v=a[j+1],m=a[j+2];
   const pane=y>.6&&y<.835&&lit&&r>216&&v>119&&m<174;
   if(pane){a[j]=255;a[j+1]=v>188?219:166;a[j+2]=v>188?140:88;continue}
   const accent=y<.59&&u>.24&&u<.76&&Math.max(r,v,m)>128;
   const z=accent?mist*.64:mist+blue;
   a[j]=r*(1-z)+58*z;a[j+1]=v*(1-z)+83*z;a[j+2]=m*(1-z)+145*z
  }
  g.putImageData(data,0,0)
 }
 facades.set(key,g.canvas);return g.canvas
}
Object.assign(Y,{lighting,ground,lit,facade,bulbs})
})();
