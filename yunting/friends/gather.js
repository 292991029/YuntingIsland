/* 像素道具沿用原有的两倍画布。文字气泡可关，壁纸默认只留没有文字的小符号。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,F=Y.friends,{R,clamp}=S,{go,pulse,span}=Y.porch;
const ink='#251e38',cream='#ffedc5',gold='#ffc471',rose='#ef8386',mint='#82dbca',wood='#b56a46',shade='#734150';
// 从当前姿势剪出朝火堆的一侧，受光只占一格。缓存画布，夜色贴图仍由原来的灯光层共享。
const litEdge=S.make(136,130);
function firelight(g,fire,img,x,y,w,h,t){
 const c=litEdge,n=img.width,m=img.height,shift=Math.max(1,R(n/w));
 c.clearRect(0,0,136,130);
 c.drawImage(img,0,0);
 c.globalCompositeOperation='source-in';c.fillStyle='#ffad58';c.fillRect(0,0,n,m);
 c.globalCompositeOperation='destination-out';
 c.drawImage(img,-fire.dir*shift,(fire.low?1:-1)*Math.max(1,R(shift*.6)));
 c.globalCompositeOperation='source-over';
 g.save();g.globalAlpha*=Math.min(1,fire.gain*1.34)*(.89+.06*Math.sin(t*Math.PI*2));
 g.drawImage(c.canvas,0,0,n,m,x,y,w,h);g.restore()
}
const tableColors=[['#ab4857','#ea8959'],['#365b87','#7297c7'],['#694a8b','#a47cc1'],['#985042','#d98248'],['#357577','#76b19d'],['#7b497b','#d77990'],['#507653','#9bb363']];
function heart(p,x,y,c=rose){
 const {box}=p;
 box(x-4,y-2,9,4,ink);box(x-3,y-3,3,1,ink);box(x+1,y-3,3,1,ink);box(x-3,y+2,7,1,ink);box(x-2,y+3,5,1,ink);box(x-1,y+4,3,1,ink);
 box(x-3,y-1,7,3,c);box(x-2,y+2,5,1,c);box(x-1,y+3,3,1,c);box(x-3,y-2,3,1,c);box(x+1,y-2,3,1,c);box(x-2,y-1,1,1,cream)
}
function note(p,x,y,c=gold){
 const {box,oval}=p;
 oval(x-1,y+2,3,2,ink);box(x,y-4,2,7,ink);box(x+2,y-4,3,3,ink);
 oval(x-1,y+2,2,1,c);box(x,y-3,1,6,c);box(x+1,y-3,3,1,c)
}
function picnic(p,s,l){
 const {g,box,oval,line,ring}=p,{x,y,k}=s.lot;
 const strength=span(s.p,.278,.724,.089);
 if(strength<=0)return;
 g.save();g.globalAlpha=strength;
 const [base,light]=tableColors[s.q.theme]||['#89634d','#c58e66'];
 const r=R((s.chairs?36:22)*k),h=R(11*k);
 oval(x,y+8,r+3,h+3,'#1717327f');
 if(s.chairs){
  if(s.q.theme===3)for(const a of [...s.team,...s.pals]){
   if(!a.fire)continue;
   const u=a.x-a.fire.dir*3;
   oval(u,a.y+1,a.role?13:9,3,'#161029a8');oval(u-a.fire.dir*2,a.y+1,a.role?8:6,2,'#0d1123b0')
  }
  // 斜角桌布与流苏。两侧小凳留给最晚到的人。
  for(let i=-h;i<=h;i++){
   const w=r-R(Math.abs(i)*.95);
   box(x-w-1,y+i+5,2*w+3,1,ink);box(x-w,y+i+5,2*w+1,1,Math.abs(i)>=h-1?gold:base);
   if(Math.abs(i)<h-2){
    for(let u=-w+3;u<w-5;u+=6)box(x+u,y+i+5,3,1,light)
   }
   if((i+h)%5===0)for(let d of [-1,1])line(x+d*w,y+i+5,x+d*(w+3),y+i+7,cream)
  }
  for(let a of s.team){
   if(a.sit<.75)continue;
   oval(a.x,a.y+1,10,3,ink);oval(a.x,a.y,9,3,shade);oval(a.x,a.y-1,8,2,light)
  }
 }else{
  oval(x,y+7,16,5,ink);oval(x,y+6,15,5,shade);ring(x,y+5,14,4,wood)
 }
 g.restore()
}
function prop(p,s,l,t){
 const {g,box,oval,line,ring,spark}=p,{x,y}=s.lot,kind=s.q.theme;
 const strength=span(s.p,.336,.664,.052);
 if(strength<=0)return;
 g.save();g.globalAlpha=strength;
 const u=s.say.t,raise=Math.sin(u*Math.PI),at=y+2;
 if(s.home){
  const [a,b]=s.team,swap=go(u,.23,.46),pass=go(u,.57,.88),k=go(u,.02,.20);
  const hand=(h,d)=>({x:h.x+14*d,y:h.y-10});
  const friend=Y.between(hand(a,1),hand(b,-1),swap),mat={x,y:at-3};
  const item=Y.between(mat,friend,k-pass);
  const lift=6*pulse(u,.235,.465)+3*pulse(u,.555,.886);
  oval(x,at+1,10,3,'#442639');oval(x,at,10,3,wood);oval(x,at-1,9,2,'#dfa267');
  if(s.q.promise){
   const show=go(u,.355,.46),take=go(u,.525,.739);
   const here=Y.between(hand(a,1),hand(b,-1),take);
   Y.renderGift(g,s.q.token,x,at-6-3*pulse(u,.05,.245),16-4*show);
   if(show>0){
    g.save();g.globalAlpha*=show;
    Y.renderGift(g,s.q.reply||F.traits[a.i].prop,here.x,here.y-2-4*pulse(u,.526,.74),15);g.restore()
   }
  }else Y.renderGift(g,s.q.token,item.x,item.y-lift,15);
  if(k>.98&&swap>.84&&pass<.51)spark(item.x+7,item.y-9,1,cream);
  g.restore();return
 }
 if(kind===3){
  p.halo(x,at-5,23,'#ffad4d',.8);
  oval(x,at+2,11,4,ink);oval(x,at+1,10,4,shade);
  for(let d of [-1,1]){
   line(x+8*d,at-2,x-8*d,at+2,ink,3);line(x+7*d,at-2,x-7*d,at+1,wood,2);
   oval(x+7*d,at+2,2,1,'#e8ae67')
  }
  const a=R(2*Math.sin(t*Math.PI)),flame=(u,v,r,c)=>p.poly([x-u,at+r,x-u+1,at-6+r,x-3,at-4+r,x+v,at-13+r,x+3,at-5+r,x+5,at-7+r,x+u,at+r],c);
  flame(6,a,0,'#b34131');flame(5,-a,-1,'#ff942f');flame(3,0,2,'#ffe783');
  for(let j=0;j<2;j++){const v=(t/4+j*.51)%1;box(x+R(4*Math.cos(9*v)),at-9-11*v,1,1,j?cream:gold)}
 }else{
  oval(x,at+1,12,3,ink);oval(x,at,11,3,shade);oval(x,at-1,11,3,'#db9461');oval(x,at-1,9,2,'#efbd7e');
  Y.renderGift(g,s.q.token,x,at-7-raise*1.5,18);
  if(kind===1){p.halo(x+2,at-10,17,'#82cbff',.42);spark(x+9,at-13,1,cream)}
  if(kind===2)note(p,x+8,at-9-raise*3,mint);
  if(kind===5&&u>.78)spark(x+6,at-12,2,cream);
  if(kind===0||kind===4){
   for(let d of [-1,1]){box(x+d*12-2,at-4,5,5,ink);box(x+d*12-1,at-4,3,4,d===1?mint:cream);box(x+d*12-1,at-4,3,1,shade)}
  }
 }
 g.restore()
}
function compose(list,p,w,f,t,l){
 const s=f.social;s.p=f.part;
 if(!s.roam){
  list.push([s.lot.y-15,()=>picnic(p,s,l)],[s.lot.y+4,()=>prop(p,s,l,t)])
 }
}
function bubble(p,x,y,color=cream){
 const {box}=p;
 box(x-7,y-7,15,15,ink);box(x-9,y-5,19,11,ink);box(x-2,y+7,5,3,ink);box(x-2,y+10,2,1,ink);
 box(x-6,y-6,13,13,color);box(x-8,y-4,17,9,color);box(x-1,y+6,3,2,color);box(x-1,y+8,1,1,color)
}
function speech(p,f,prefs){
 const s=f.social,{say,team,q}=s,{g,box}=p;
 if(!prefs.speech||say.active<.01||f.sparkle||f.responses?.some(r=>r.alpha>.15))return;
 const a=team[say.lead];
 if(!a||a.appear<.86)return;
 g.save();g.globalAlpha=say.active;
 const x=R(a.x),y=Math.max(11,R(a.y-46*a.scale-10+4*(a.sit||0)));
 if(prefs.speech===2){
  const line=say.text;
  g.font='600 9px "Microsoft YaHei UI","Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';
  const half=Math.ceil(g.measureText(line).width*.5)+5,u=clamp(x,half+1,639-half);
  box(u-half,y-8,2*half,16,ink);box(u-half-2,y-6,2*half+4,12,ink);box(x-2,y+7,5,2,ink);box(x-2,y+9,2,2,ink);
  box(u-half+1,y-7,2*half-2,14,'#ffefd2');box(u-half-1,y-5,2*half+2,10,'#ffefd2');box(x-1,y+6,3,2,cream);
  g.fillStyle=ink;g.fillText(line,u,y+.5)
 }else{
  bubble(p,x,y);
  if(say.round===0)Y.renderGift(g,q.token,x,y,13);
  else if(say.round===3)heart(p,x,y-1);
  else if(q.theme===2||a.i===5)note(p,x,y,'#6ba7bb');
  else if(say.round===2){box(x-1,y-4,3,5,'#ae4b47');box(x,y+2,2,2,'#ae4b47')}
  else for(let j=-1;j<=1;j++)box(x+j*4-1,y-(Math.floor(say.u*3)===j+1?2:0),2,2,ink)
 }
 g.restore()
}
function reaction(p,f,r){
 const {g,box,oval,ring,spark}=p,{who:a,type,u,alpha,i,prop}=r;
 if(alpha<.02)return;
 const target=f.targets?.find(o=>o.key===r.key);
 if(!target)return;
 const human=type==='owner',guest=type==='guest',x=R(a.x),high=human?44*(a.scale||1):guest?21:24;
 const y=Math.max(10,R(a.y-high-7-7*go(u,.02,.62)-(a.jump||0)));
 g.save();g.globalAlpha=alpha;
 if(a.nap){
  ring(x+5,y+4,2,2,'#f9e6ca');ring(x+10,y,3,3,'#bddeff');spark(x+11,y-1,1,cream)
 }else if(r.heart){
  heart(p,x,y,r.reply?gold:rose);if(!r.reply)spark(x+7,y-3,1,cream)
 }else{
  const k=R(2*Math.sin(2*Math.PI*u));
  if(human){
   if([4,5,12].includes(i)){note(p,x-3,y-1,i===4?rose:mint);note(p,x+5,y-4+k,gold)}
   else if(i===10){oval(x,y,6,6,ink);oval(x,y,5,5,'#ed97bc');p.path([x-4,y+1,x+1,y-4,x+3,y-3,x-2,y+2,x+1,y+3,x+7,y+2],cream)}
   else if(i===2||i===8){spark(x,y,3,cream);spark(x+7,y-5+k,1,mint);spark(x-8,y+2-k,1,gold)}
   else Y.renderGift(g,prop,x+k,y,19);
  }else if(guest&&i===4){
   ring(x+2,y,5,5,mint);box(x+3,y-3,2,2,cream);ring(x-6,y-5+k,3,3,'#e8ffc1')
  }else if(guest&&i===5){
   oval(x,y+1,4,5,ink);oval(x,y+1,3,4,wood);box(x-4,y-3,9,3,shade);box(x,y-5,2,2,gold)
  }else Y.renderGift(g,prop,x+k,y,15);
  for(const d of [-1,1])if(!r.reply)spark(x+d*(9+3*go(u,.05,.52)),y+2*d+4-6*u,1,d===1?cream:gold);
  if(r.seq===2)heart(p,x-11,y-7,mint)
 }
 g.restore()
}
function flourish(p,m){
 const {g,spark,ring,box}=p,{t,h,a,at}=m;
 g.save();g.globalAlpha=span(t,0,1,.11);
 if(m.kind==='pass'){
  const start={x:h.x,y:h.y-18},end={x:a.x,y:a.y-19};
  const k=go(t,.025,.518)-go(t,.518,.94),v=Y.between(start,end,m.first==='owner'?k:1-k);
  const arc=24*(pulse(t,.025,.518)+pulse(t,.518,.94));
  if(t<.52)Y.renderGift(g,F.traits[m.i].prop,v.x,v.y-arc,17);
  else heart(p,v.x,v.y-arc);
  if(arc>5)for(const d of [-1,1])spark(v.x+d*9,v.y-arc+d*3+3,1,gold)
 }else{
  for(const [j,b] of m.group.entries()){
   const d=t-j*.116;
   if(d>0&&d<.4){
    const x=b.x,y=b.y-40-7*go(d,.01,.28);
    g.save();g.globalAlpha*=span(d,0,.4,.057);
    note(p,x,y,[rose,mint,gold,cream][j]);g.restore()
   }
  }
  const r=go(t,.42,.9);
  if(r>0){
   const u=at.x,v=at.y-17-42*r;
   g.globalAlpha*=go(r,0,.15);heart(p,u,v,rose);
   for(const side of [-1,1]){
    spark(u+side*(6+8*r),v+5*r,1,gold);
    spark(u+side*8,v+9*r,1,cream)
   }
  }
 }
 g.restore()
}
function after(p,w,f,t,l,prefs){
 if(f.social)speech(p,f,prefs);
 if(f.sparkle)flourish(p,f.sparkle);
 for(const r of f.responses||[])reaction(p,f,r)
}
Object.assign(F,{compose,after,firelight});
})();
