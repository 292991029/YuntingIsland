/* 回应发生在手和来客之间。按原行程的相位作画，静帧和回拨各自可复现。 */
(()=>{
'use strict';
const Y=Yunting,O=Y.outing,{go,pulse,span}=Y.porch;
const jam='#ff8d9d',ink='#382740',milk='#fff3d6',sun='#ffd276',ice='#a0e2f5',leaf='#92c988';
function heart(p,x,y){
 const {box}=p;
 box(x-3,y-2,3,1,ink);box(x+1,y-2,3,1,ink);
 box(x-4,y-1,9,3,ink);box(x-3,y+2,7,1,ink);box(x-2,y+3,5,1,ink);box(x-1,y+4,3,1,ink);
 box(x-3,y-1,3,2,jam);box(x+1,y-1,3,2,jam);box(x-3,y,7,2,jam);
 box(x-2,y+2,5,1,jam);box(x-1,y+3,3,1,jam);box(x-2,y-1,1,1,milk)
}
function reply(p,f,h,u){
 const v=f.courier;
 if(!v)return;
 const {g,box,oval,ring,line,spark,halo}=p,d=h.d;
 // 松手以后只演一遍，不和信使平时在路上玩的那一件重复。
 const x=v.x+11*d,y=v.y-3,t=go(u,.06,.9),beat=pulse(u,.18,.49)+pulse(u,.5,.88);
 g.save();g.globalAlpha=span(u,0,1,.175);
 switch(h.cue.id){
  case 'light':{
   const j=y-2-4*t;
   line(x-2*d,j-5,x,j-8,ink);line(x,j-8,x+2*d,j-5,ink);
   box(x-3,j-5,7,8,ink);box(x-2,j-4,5,6,'#dc7c42');box(x-1,j-4,3,5,sun);
   halo(x,j-2,8+beat*4,sun,.38);box(x,j-3,1,3,milk);
   line(x-4*d,j-10,x+(3+5*t)*d,j-11,ice);break
  }
  case 'grain':
   for(let i=0;i<3;i++){
    const q=go(u,i*.17,i*.17+.32),a=x+d*(i*3-6+4*q),b=y-4+9*q-4*Math.sin(q*Math.PI);
    oval(a,b,2,1,ink);box(a-1,b-1,3,1,sun);box(a,b,1,1,milk)
   }break;
  case 'water':case 'moss':{
   const rain=h.cue.id==='water';
   oval(x,y+4,6,2,'#35585a');oval(x,y+3,4,2,'#529969');
   line(x,y+3,x,y-1-5*t,leaf,1);
   oval(x+2,y+1-t*4,3,1,leaf);oval(x-2,y-t*4,2,1,'#bcd978');
   if(rain&&u<.53){box(x-1,y-12+u*20,2,3,ice);box(x,y-12+u*20,1,1,milk)}
   if(t>.6)spark(x+3,y-6,1,milk);break
  }
  case 'boat':
   ring(x+6*d*t,y+4,7,1,'#8dd9ec');Y.renderGift(g,'boat',x+d*(10*t-4),y-1-beat,11);break;
  case 'bubble':{
   for(const lag of [0,.21]){
    if(u<=lag)continue;
    const a=(u-lag)/(1-lag),b=lag?2:3;
    const X=x-d*(10*a+3*Math.sin(a*5)),V=y-6-32*a;
    if(a<.83){ring(X,V,b,b,ice);box(X-1,V-b+1,2,1,milk)}
    else for(const k of [-1,1])spark(X+k*(3+10*(a-.84)),V+k*2,1,milk)
   }break
  }
  case 'acorn':{
   const rest=y+2-5*pulse(u,.08,.7);
   oval(x,y+4,5,1,'#59443c');oval(x,rest,3,4,ink);oval(x,rest,2,3,'#d68542');
   box(x-3,rest-3,7,2,'#74503a');box(x-1,rest,1,2,sun);line(x,rest-4,x+2,rest-6,leaf);break
  }
 }
 g.restore()
}
function remember(p,f,h){
 const e=f.e,u=Y.ramp(f.part,.407,.6),v=f.homes[e.a];
 if(!v||!u||u===1||e.lamp)return;
 const {g,box,oval,spark,line,ring}=p,b=h.b,d=b.sign;
 const x=b.x-2*d,y=b.y-20-9*u;
 g.save();g.globalAlpha=span(u,0,1,.19);
 if(e.met)heart(p,x,y);
 else if(e.prop==='chime'||e.prop==='drum'||e.prop==='organ'){
  for(let k=0;k<2;k++){
   const X=x-8*d*k,V=y+3*Math.sin((u*2+k)*Math.PI);
   line(X,V,X,V-6,milk);box(X,V-6,4,2,sun);oval(X-1,V,2,1,sun)
  }
 }else if(e.prop==='sprout'||e.prop==='post'||e.prop==='book'){
  for(const k of [-1,1]){oval(x+3*k,y,2,1,jam);oval(x,y+2*k,1,2,milk)}oval(x,y,2,2,sun)
 }else if(e.prop==='kite'){
  const X=x+Math.sin(u*6)*4;
  line(X,y,X+d*5,y+6,ice);line(X+d*5,y+6,X,y+11,ice);box(X-1,y,3,2,jam);box(X+d*5-1,y+5,3,2,sun)
 }else if(e.prop==='boat'){
  ring(x,y,3,3,ice);box(x-1,y-2,2,1,milk);spark(x-7*d,y+3,1,milk)
 }else{
  spark(x,y,2,sun);spark(x-d*6,y-5,1,milk)
 }
 g.restore()
}
O.sill=(p,h)=>{
 const {alpha,item}=h.reminder;
 if(alpha<.02)return;
 const {g,box}=p,x=h.b.x-19*h.d,y=h.b.y-17;
 g.save();g.globalAlpha=alpha;
 box(x-7,y,15,3,ink);box(x-6,y,13,1,'#d5965d');box(x-5,y+1,1,1,sun);box(x+5,y+1,1,1,sun);
 Y.renderGift(g,item.prop,x,y-4-alpha*2,13);
 g.restore()
};
O.accents=(p,f,h)=>{
 if(h.role==='visit')remember(p,f,h);
 else if(h.courtesy!=null)reply(p,f,h,h.courtesy)
};
})();
