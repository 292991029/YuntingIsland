/* 北坡的轮廓由第 2 片街区决定。临崖四段各自跟随本街区的手艺。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,{R,make,painter,TAU}=S;
const ink='#22263e',peach='#b36951',gold='#f7ab56',honey='#ffdb94';
const positions=[[106,321,0],[210,352,4],[359,364,7],[492,340,10]];
const towers=new Map();
function towerAt(w,k){
 if(towers.has(k))return towers.get(k);
 let result;
 // 复用原浮岛的像素工艺，保留这座岛的门牌与通道。
 S.extensions({...w,day:20},(canvas,x,y,ax,ay,e)=>{
  if(x===394)result={canvas,fx:e.fx}
 });
 towers.set(k,result);return result
}
function north(p,w,f,t,l){
 if(w.day<4)return;
 const {line,oval,halo,g,ring,box,spark}=p,[x,y]=Y.geo?.spots.tower||[265,89],type=S.bio(w).soil[1];
 const k=type===0?null:towerAt(w,type);
 const baseAlpha=.9-l.night*.24;
 g.globalAlpha=baseAlpha;
 oval(x,y,22,5,'#14273c81');oval(x,y-1,17,4,'#3a354c');oval(x,y-3,17,3,'#9a6859');
 if(k)g.drawImage(k.canvas,x-48,y-97);
 if(k?.fx)k.fx(p,t*(type===1?TAU/24/.37:TAU/24/.24),x,y-1);
 if(type===3){
  halo(x,y-56,16,'#ffcf77',.22+l.night*.32);
  box(x-4,y-59,9,8,'#ffe29e');box(x-1,y-59,2,8,'#fdf6db');
  S.coastBoat(p,x-23,y-2,3)
 }
 if(type===2){
  S.trunk(p,x-16,y-4,39,3);S.trunk(p,x+12,y-3,25,3);
  for(let j of [-20,20]){line(x+j,y-20,x+j,y-7,ink);oval(x+j,y-9,3,5,'#dd6361');box(x+j-1,y-12,2,4,honey)}
 }
 if(type===4){
  for(let j of [-1,1]){
   const u=x+20*j;
   line(u,y-1,u,y-29,ink,3);box(u-1,y-31,5,2,honey);
   ring(u+1,y-32,5,6,'#de8bf9');halo(u+1,y-32,8,'#e8a4ff',.35)
  }
 }
 if(type===5){
  S.balloon(p,x-30,y-27+Y.sin(t,16)*2,5);
  for(let j of [-1,1])S.banner(p,x+j*23,y-6,5,j)
 }
 if(type===0){
  for(let j of [-14,-7,12,17])Y.gem(p,x+j,y-2,15+Math.abs(j),j<0?0:1);
  Y.gem(p,x,y-2,61);Y.gem(p,x+9,y,23,1);
  for(let j=0;j<26;j++){
   const a=j*Math.PI/26,u=R(27*Math.cos(a));
   box(x+u,y-39+6*Math.sin(a)-u*.39,1,1,j%4?'#94dbd8':'#fbd591')
  }
  const a=t*TAU/16;let xx=26*Math.cos(a);
  spark(x+xx,y-40-xx*.4+6*Math.sin(a),2,honey)
 }
 if(type===6){
  for(let j of [-1,1]){S.trunk(p,x+19*j,y-5,28,j<0?0:4);oval(x+j*17,y-30,2,2,honey)}
 }
 g.globalAlpha=1
}
// 岩壁上的旧手艺比小院更早改变。左右两岸可以暂时使用不同的结构。
function apron(p,w,t,l){
 if(w.day<8)return;
 const {g,line,box,oval,ring,poly,halo}=p;
 for(let [x,y,i] of Y.geo?.trims||positions){
  const k=Y.geo?.field?Y.geo.district(x):S.bio(w).soil[i],factor=.74-.24*l.night;
  g.globalAlpha=factor;
  if(k===0){
   if(i!==7)continue;
   g.save();g.translate(x,y+2);g.scale(1,-1);
   for(let [dx,h,c] of [[-12,19,1],[-5,26,0],[4,13,0],[12,18,1]])Y.gem(p,dx,0,h,c);
   g.restore()
  }else if(k===1){
   line(x-26,y-4,x+23,y-2,ink,5);line(x-26,y-4,x+23,y-2,peach,2);
   line(x-8,y-2,x-8,y+16,'#704049',3);S.cog(p,x-8,y+11,12,t*TAU/48);S.cog(p,x+12,y+8,7,-t*TAU/24)
  }else if(k===2){
   for(let j of [-1,0,1]){
    const u=x+j*11,v=y+(j===0?19:10);
    line(u,y-6,u,v-2,'#b57453');oval(u,v,5,7,ink);oval(u,v,4,6,'#c85655');
    box(u-1,v-4,3,8,'#f68b4f');box(u-2,v-6,5,1,honey);box(u,v+6,1,5,gold);
    if(l.night>.55)halo(u,v,9,'#f99762',.53)
   }
  }else if(k===3){
   for(let j of [-1,1]){
    line(x+j*12,y-3,x+j*15,y+18,ink,3);
    box(x+j*12-1,y,4,4,gold)
   }
   line(x-26,y+17,x+24,y+17,ink,4);line(x-25,y+17,x+26,y+17,'#ad7855',2);
   if(i===0||i===7)S.coastBoat(p,x,y+18+Y.sin(t,16,i)*1.6,3);
   else{S.sail(p,x+7,y+15,12,3);S.sail(p,x-8,y+16,8,4)}
  }else if(k===4){
   for(let j=-3;j<=3;j++){
    const u=x+j*6,h=12+R(7*Math.cos(i+j*1.4))+((j+7)%3)*5;
    line(u,y,u,y+h,ink,4);line(u+1,y,u+1,y+h,'#ab86c7',2);
    box(u-1,y+h,6,2,'#f5afec');box(u+1,y+h+3,2,4,'#975cc8');
    if((i+j)%3===0)halo(u,y+h,8,'#cc9efc',.37+.20*Y.sin(t,8,j*.3))
   }
  }else if(k===5){
   for(let j=-3;j<=3;j++){
    const u=x+j*9,v=y+10-R(.9*j*j);
    line(u-5,v-1,u+5,v+1,'#dc935d',2);
    poly([u-4,v,u,v+12,u+4,v],[gold,'#fb6b74','#87c2db','#f9e8be'][Math.abs(j)]);
    oval(u,v,1,1,honey)
   }
  }else{
   for(let j=0;j<9;j++){
    const u=x+j*5-20,h=6+S.hash(i,j,49)%25;
    line(u,y-5,u,y+h,'#1e5749',2);
    for(let a=0;a<h;a+=a<8?2:5)oval(u+(a%4?-1:1),y+a,a<8?2:1,1,a<8?'#67af62':a<15?'#35826c':'#174751');
    const shift=R(Y.sin(t,4,-u/420));
    box(u+shift,y+h+1,1,2,j%3?'#39745c':'#ffad6a')
   }
  }
 }
 g.globalAlpha=1
}
Y.horizon=(p,w,f,t,l)=>{
 if(Y.geo?.field)Y.quarters.skyline(p,w,f,t,l);
 else north(p,w,f,t,l);
 apron(p,w,t,l)
};
})();
