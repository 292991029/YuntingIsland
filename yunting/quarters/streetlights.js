/* 每晚只开一批小摊。街灯跟着常用时段轮班，过桥的公共小dot 可把本地手艺捎往邻街。 */
(()=>{
'use strict';
const Y=Yunting,Q=Y.quarters,T=Y.terrain,S=Silicon,{color,R,F,TAU,hash}=S;
const dim='#232039',brown='#7c4545',gold='#ffbe67',ivory='#ffefbf',red='#ec5b53',mint='#6ee3cd';
const hues=['#8eeade','#ffac59','#ffbbbd','#8adaec','#d4b4fa','#ffa068','#c8e682','#ffd185'];
function extras(p,z){
 const {g,line,box,oval,poly,path}=p;
 const t=z.field.b;
 for(const {x,y,ward:k,sign,i,turn,w} of z.buildings){
  if(k===7||turn<3)continue;
  const u=x+(i<13?-sign:1)*(i===13?43:26),v=y-6;
  const s=Math.min(1,(turn+3)/20);
  g.save();g.translate(u,v);g.scale(i<13?-sign:1,1);
  if(k===1){
   const h=R(10+13*s);
   box(-4,-h,10,h+2,dim);box(-3,-h+1,8,h,brown);box(-2,-h+1,2,h,'#c76a3c');
   for(let j=1;j<h;j+=8){box(-4,-j,10,3,dim);box(-3,-j,8,1,gold)}
   box(-6,-h-2,14,4,dim);box(-5,-h-1,12,2,'#cc7447');
   if(turn>12&&i%2)S.cog(p,5,-6,4,0)
  }else if(k===0){
   Y.gem(p,3,0,13+12*s);Y.gem(p,8,1,7+5*s,1)
  }else if(k===5){
   box(-6,-12,16,14,dim);box(-5,-10,14,8,brown);box(-5,-5,14,3,'#d37949');
   for(let j=0;j<3;j++){box(-4+j*5,-9,3,4,j===1?mint:gold);box(-4+j*5,-9,1,1,ivory)}
   Q.tent(p,2,-13,11)
  }else if(k===2){
   box(-4,-19,10,21,dim);box(-3,-18,8,19,'#bd615a');box(-2,-17,6,15,ivory);
   for(let j=0;j<3;j++)box(-1,-15+3*j,4,1,brown);
   box(-5,-20,12,3,'#743149');box(4,-6,2,9,red)
  }else if(k===3){
   line(-1,0,1,-25,dim,2);poly([1,-23,10,-18,9,-7,0,-7],ivory);box(-5,-4,16,3,brown);box(-5,-4,16,1,gold)
  }else if(k===4){
   for(let j=-1;j<=2;j++){const h=R((j===0?26:j===1?19:14)*s+3);box(j*4-1,-h,5,h,dim);box(j*4,-h,2,h-1,'#a479c4');box(j*4-1,-h-1,5,2,gold)}
  }else{
   for(let j=0;j<3;j++){oval(j*5,-5-j%2*3,5,6,dim);oval(j*5,-6-j%2*3,4,5,'#69a64c');box(j*5,-6-j%2*3,2,3,gold)}
  }
  g.restore()
 }
 for(let i=0;i<z.bridges.length;i++){
  const [x,y,r]=z.bridges[i],[a,b]=z.bridgeKinds[i];
  if(a===b||a===7||b===7)continue;
  for(const [d,k] of [[-1,a],[1,b]]){
   const u=x+d*(r-7);
   box(u-2,y-21,5,14,dim);box(u-1,y-21,3,12,brown);
   if(k===0)Y.gem(p,u,y-15,17);else if(k===1)S.cog(p,u,y-20,6,0);
   else{box(u-3,y-23,7,7,dim);box(u-2,y-22,5,5,hues[k]);box(u-1,y-21,1,3,ivory)}
  }
  for(let q=-r+7;q<=r-7;q++){
   const h=1-(q/(r-7))**2,yy=y-18+R(h*4);
   box(x+q,yy,1,1,brown);
   if((q+r-7)%6===2)box(x+q-1,yy+1,3,2,q<0?hues[a]:hues[b])
  }
 }
 // 周边空地种成小片的本地花草。不会把水面的空隙当作道路。
 for(const [i,[x,y]] of z.blooms.entries()){
  const k=z.district(x,y);if(k===7)continue;
  for(let j=-2;j<=2;j++){
   const u=x+4*j,v=y+(j*j+i)%4;
   if(!z.dry(u,v,3))continue;
   if(k===1)box(u,v,3,1,'#d69650');
   else{box(u,v-1,2,3,brown);box(u-1,v-2,3,2,hues[k]);box(u,v-2,1,1,ivory)}
  }
 }
}
function trafficLights(p,w,f,t,l){
 const z=Y.geo,{g,box,line,oval,poly,ring}=p;
 if(!z.areas?.length)return;
 const clock=Y.sampleAt(w,f.hour).time;
 for(const b of z.buildings){
  const k=b.ward;if(k===7||b.turn<4)continue;
  const u=b.x+(b.i<13?-b.sign:1)*(b.i===13?43:26),v=b.y-6;
  const active=z.field.b.hours[k][clock]>.40;
  if(active&&l.night>.39){
   const c=hues[k];
   p.halo(u,v-9,17,c,.42*l.night);
   box(u-2,v-9,4,2,c);box(u-2,v-9,2,1,ivory)
  }
  if(k===5&&b.turn>=7){
   const r=b.i<13?b.sign:-1;
   const ny=R(v-b.w*.65);
   let y0=ny+7;
   const live=active||l.night>.42;
   for(let j=0;j<=7;j++){
    const xx=R(u-7*r+j*r*6),yy=ny+R(7*Math.sin(j*Math.PI/7));
    if(j)line(xx-6*r,y0,xx,yy,dim);
    const c=z.fairWork===3?[mint,'#ffa1c0',gold,'#bfb0fe'][j%4]:j%2?red:gold;
    if(j%2){
     poly([xx-2,yy+1,xx+3,yy+1,xx,yy+5],c)
    }else{
     oval(xx,yy+2,2,2,dim);box(xx-1,yy+1,3,3,live?c:'#e49562');
     if(live){p.halo(xx,yy+2,7,c,.47);box(xx,yy+1,1,2,ivory)}
    }
    y0=yy
   }
  }
  if(k===0&&b.turn>10&&active){
   const h=R(Y.sin(t,16,b.i/13)*2);p.spark(u-b.sign*3,v-25+h,2,'#d4ffff')
  }
 }
 for(const [j,[x,y,r]] of z.bridges.entries()){
  const [a,b]=z.bridgeKinds[j];if(a===b||a===7||b===7)continue;
  const ok=z.joints.some(v=>v.a===a&&v.k===b||v.a===b&&v.k===a);
  const lit=ok&&l.night>.5;
  if(lit){
   for(let i=-r+9;i<=r-7;i+=6){
    const v=y-17+R(4*(1-(i/(r-7))**2)),c=i>0?hues[b]:hues[a];
    p.halo(x+i,v,7,c,.41);box(x+i-1,v,2,2,c);box(x+i,v,1,1,ivory)
   }
  }
 }
 // 岸边没有碍航的装置。来往的船只跟着宽河段寻找停泊地。
 if(!z.islet&&z.areas.some(a=>a.k===3)&&z.memory.water[3]<=.48&&z.field.slice(320,257)[3]<=.46){
  const y=R(z.mouth-17);
  if(z.bridges.every(b=>Math.abs(y-b[1])>11)){
   const [x,r]=z.channel[y];
   if(r>18){const u=R(x+Y.sin(t,24)*Math.min(r-13,9));S.coastBoat(p,u,y+R(Y.sin(t,8)),3)}
  }
 }
}
// 收到的晶片一直放到次日黎明结算。下层照常保留旧信和回礼。
function stand(p,f,l,t){
 const {x,y,ready,alpha}=f.parcel,{g,box,line}=p;
 g.save();g.globalAlpha=alpha;
 for(const d of [-1,1]){
  line(x+6*d,y+7,x+7*d,y+20,dim,2);
  line(x+6*d,y+7,x+7*d,y+18,brown);
  box(x+d*6,y+5,2,3,gold)
 }
 box(x-8,y+6,17,4,dim);box(x-7,y+7,15,2,brown);box(x-6,y+7,13,1,gold);
 if(ready){
  p.halo(x,y,16,mint,.39+.3*l.night);
  Y.renderGift(g,'prism',x,y,16);
  if(Y.sin(t,6)>.86)p.spark(x+5,y-5,2,ivory)
 }
 g.restore()
}
Object.assign(Q,{extras,trafficLights,stand});
})();
