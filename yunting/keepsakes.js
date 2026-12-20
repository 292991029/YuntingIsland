/* 长时间的事情都有一个留在岛上的形状。 */
(() => {
'use strict';
const Y=Yunting,S=Silicon,{TAU,clamp,F,R,make,painter}=S;
const ink='#2a243e',wheat='#feb964',lit='#ffe4a8';
function cardsAt(w,f){
 const cards=w.pending.filter(e=>e.prop==='theatre').map(e=>({...e,stamps:[...e.stamps||[]],water:[...e.water||[]]}));
 for(let e of w.events){
  if((e.slot+.675)*Y.period<=f.sec){
   for(const c of cards)Y.tend(c,e);
   if(!e.returning&&e.prop==='theatre')cards.push({...e,stamps:[],water:[]});
  }else if(e.source?.prop==='theatre')cards.push({...e.source,stamps:[...e.source.stamps||[]],water:[...e.source.water||[]]})
 }
 return cards
}
function watering(w,f){
 if(f.e.visit)return null;
 return f.cards.find(c=>c.b===f.e.b&&c.day<w.day)
}
function potAt(b){return [b.x-b.sign*30,b.y+6]}
function pot(p,w,f,c,i){
 const b=Y.buildings[c.b],at=potAt(b),[x,y]=[at[0]-b.sign*i*6,at[1]-3*i];
 const {box,line,oval}=p,h=w.day-c.day,cut=c.id===f.e.source?.id&&f.part>.17;
 if(cut)return;
 oval(x,y,5,2,'#1523387f');box(x-4,y-5,9,5,ink);box(x-3,y-4,7,4,'#a25441');box(x-5,y-6,11,2,'#e68a53');box(x-3,y-3,2,2,'#fcb25d');
 if(h<7){
  box(x-3,y-10,6,5,'#ffcb89');box(x-2,y-9,4,2,'#ad4a51')
 }else{
  let top=y-8-Math.min(F(h/6)+c.stamps.length,10);
  line(x,y-6,x,top,'#80c658');oval(x-2,y-9,2,1,'#87bd66');
  if(h>=18)oval(x+2,top+3,2,1,'#b9e174');
  if(h>=36)oval(x,top,2,3,'#ff998c');
  if(h>=48&&c.stamps.length>=2){
   for(let j=0;j<5;j++)oval(x+Math.cos(j*TAU/5)*3,top+Math.sin(j*TAU/5)*3,2,2,'#fff2ab');
   oval(x,top,2,2,'#e98a37')
  }
 }
 for(let j=0;j<Math.min(3,c.stamps.length);j++)box(x+2-j*2,y-3,1,2,'#a6f4fa')
}
function dew(p,w,f){
 const c=watering(w,f);
 if(!c||f.part<.33||f.part>.798)return;
 const {oval,box,line}=p,b=Y.buildings[f.e.b],t=Y.smooth(Y.ramp(f.part,.65,.756)),[u,v]=potAt(b);
 const ax=f.courier.x+7,ay=f.courier.y-14,x=ax+(u-ax)*t,y=ay+(v-9-ay)*t-14*Math.sin(Math.PI*t);
 if(f.part<.752){
  oval(x,y,3,3,ink);oval(x,y,2,2,'#6acbe5');box(x,y-3,1,3,'#8af2eb');box(x-1,y-1,1,1,lit)
 }else{
  let k=(f.part-.752)/.046;p.g.globalAlpha=1-k;
  for(let j of [-1,1])box(u+7*k*j,v-6-7*Math.sin(k*Math.PI),1,2,'#aafafa');
  p.g.globalAlpha=1
 }
}
function projectTable(p,w,f,t,l){
 const {box,oval,line,g,halo}=p,[x,y]=Y.geo?.spots.desk||[148,254],q=w.quest,d=S.ideas[q.id],a=w.fusion.secondary;
 oval(x,y,16,4,'#14183169');box(x-12,y-5,3,6,ink);box(x+9,y-5,3,6,ink);
 box(x-14,y-7,28,4,ink);box(x-13,y-7,26,2,'#bb7651');box(x-13,y-7,18,1,lit);
 if(q.step<2){
  line(x-8,y-6,x-8,y-19,ink,2);box(x-9,y-20,17,11,'#fcdb9f');box(x-6,y-18,11,1,'#a57564');box(x-6,y-16,9,1,'#b87253');box(x-6,y-13,6,1,'#a57564');
  if(q.step===1)Y.renderGift(g,d.prop,x+7,y-9,11)
 }else{
  if(q.step===4)halo(x,y-14,23,Y.paint[d.craft],.4*l.night);
  const img=S.itemArt(d.prop,q.step===4?t/3:0);
  Y.tile(g,img,x-15,y-32,30);
  if(q.step===2){line(x+6,y-19,x+14,y-12,'#903949',3);line(x+7,y-18,x+14,y-11,'#ffac89')}
  if(q.step===3)Y.badge(p,x+11,y-5,a,2)
 }
 for(let j=0;j<=q.step;j++)box(x-9+j*4,y-4,2,1,Y.paint[d.craft]);
 // 成品留在旧桌上等轮值，夜晚还能被借走。
 const old=w.inventions[0];
 if(old){
  const [u,v]=Y.geo?.spots.depot||[503,228],busy=f.e.step===5&&f.e.project===old.id&&f.gift;
  oval(u,v,10,3,'#1a2a397e');box(u-8,v-3,17,3,ink);box(u-7,v-3,15,1,wheat);
  if(!busy)Y.tile(g,S.itemArt(S.ideas[old.id].prop,0),u-10,v-20,20)
 }
}
function lanterns(p,w,f,t,l){
 const {g,line,box,halo,oval,spark}=p,e=w.signal;
 if(e.stage<2)return;
 let evening=clamp((l.night-.2)*1.7);
 if(e.stage===2&&evening<.5)return;
 const marks=e.stage===2?[[.46,.43]]:e.dots.length?e.dots:Y.patterns[2];
 const festival=e.stage===6&&e.last===w.day;
 let strength=evening*(e.stage>=4&&e.stage<6||festival?.92:.55);
 const badge=(i,h,r,v)=>[Y.buildings[i].x,Y.buildings[i].y-h,r,v];
 const coords=[badge(13,94,47,26)];
 if(festival||e.stage===4)coords.push(badge(14,55,18,11),badge(15,51,18,11));
 if(festival)for(let [x,y] of Y.bridges)coords.push([x,y-17,26,9]);
 for(let [x,y,W,H] of coords){
  let prev;
  const bright=e.stage===4?.88+.11*Y.sin(t,16):.92;
  for(let [a,b] of marks){
   let u=R(x+(a-.5)*W),v=R(y+(b-.5)*H);
   g.globalAlpha=strength*bright;
   if(prev)line(...prev,u,v,'#ffedbe7a');halo(u,v,9,'#fcac54',.65);spark(u,v,e.stage===4?2:1,'#fff4be');prev=[u,v]
  }
 }
 g.globalAlpha=1
}
function fusion(p,w,f,t,l){
 const {box,ring,line,oval,poly,halo,g}=p,[x,y]=Y.geo?.spots.plaza||[273,270],k=w.fusion.secondary;
 if(!w.inventions.length)return;
 g.globalAlpha=.77;
 if(k===0){
  for(let u of [-14,14]){S.crystal(p,x+u,y-5,12);halo(x+u,y-11,9,'#7fddd7',l.night*.35)}
 }else if(k===1){S.cog(p,x+10,y-7,6,t*TAU/24)}
 else if(k===2){Y.badge(p,x-15,y-5,k,3);Y.badge(p,x+13,y-6,k,2)}
 else if(k===3){line(x+13,y-7,x+13,y-28,ink,2);poly([x+14,y-27,x+23,y-23,x+14,y-16],'#e59c64')}
 else if(k===4){
  for(let dx of [-14,-10,10,14]){
   let b=dx<0?19:23;
   box(x+dx,y-b,2,b-5,'#553a5c');box(x+dx,y-b,1,b-5,'#d7aaed');box(x+dx-1,y-b,4,1,lit)
  }
  for(let j=0;j<2;j++){
   let u=(t/4+j*.45)%1;
   g.globalAlpha=.74*Math.sin(Math.PI*u);
   const X=x+(j?-14:14),Yc=y-21-14*u;box(X,Yc,1,5,lit);oval(X-1,Yc+5,2,1,lit)
  }
 }else if(k===5){
  for(let j=-1;j<=1;j++){line(x+j*8,y-12,x+j*11,y-18,ink);oval(x+j*11,y-20,3,4,j?wheat:'#f68885')}
 }else for(let dx of [-12,12])Y.badge(p,x+dx,y-4,k,3);
 g.globalAlpha=1
}
Object.assign(Y,{cardsAt,watering,pot,dew,projectTable,lanterns,fusion,potAt});
})();
