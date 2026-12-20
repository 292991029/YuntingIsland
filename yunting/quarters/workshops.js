/* 街区地标。全部按本地像素网格搭建，在各自的地脚上分三期生长。
   每种用地保留独立轮廓和作息，动力装置不会带动镜头。 */
(()=>{
'use strict';
const Y=Yunting,Q=Y.quarters,S=Silicon,{TAU,R,F,color,clamp}=S;
const ink='#1b1f38',shade='#482b45',wood='#935040',bronze='#cb7845',copper='#ed994e';
const ivory='#fff0bb',gold='#ffc365',red='#e14b56',teal='#42bbba',jade='#89efd4';
const pane=['#5ff6ee','#f6bb68','#ec82aa','#91caff','#c095f5','#ff795e','#a4dc79'];
function floor(p,w){
 const {oval,box,line}=p;
 oval(0,-1,w+2,6,'#13183699');oval(0,-3,w,5,ink);box(-w,-6,2*w,4,ink);oval(0,-6,w-1,4,bronze);
 box(-w+4,-3,2*w-7,2,wood);box(-w+5,-5,2*w-9,1,gold);
 for(let i=3-w;i<w-1;i+=6)box(i,-5,1,3,shade)
}
function beam(p,x,y,u,v,hi=gold,lo=wood){
 p.line(x-1,y-1,u-1,v-1,ink,4);p.line(x,y,u,v,lo,2);p.line(x,y,u,v,hi)
}
function pin(p,x,y,r,c,lit){
 p.oval(x,y,r+1,r+1,ink);p.oval(x,y,r,r,c);p.box(x,y-r,1,1,ivory);
 if(lit){p.halo(x,y,r*2.5+2,c,.46);p.box(x,y,1,1,'#fffcdd')}
}
function wheel(p,r,t,k=6,paint=gold){
 const {line,ring,oval}=p;
 for(let j=0;j<k;j++){
  const a=t+j*TAU/k,x=Math.cos(a),y=Math.sin(a);
  line(0,0,x*r,y*r,shade,2);line(0,0,x*r,y*r,paint);
  line(x*r-1,y*r-1,x*(r+2)-1,y*(r+2)-1,ink,3);
  line(x*r,y*r,x*(r+2),y*(r+2),paint,2)
 }
 for(const [d,c] of [[1,ink],[0,copper],[-1,paint],[-2,shade]])p.ring(0,0,r+d,r+d,c);
 oval(0,0,4,4,ink);oval(0,-1,3,3,bronze);oval(0,-1,1,1,ivory)
}
function boiler(p,a){
 const {box,line,poly,oval,g}=p;
 for(const [x,h] of [[-16,45],[9,54]]){
  box(x-3,-h,10,h-8,ink);box(x-2,-h,8,h-8,'#7a4041');box(x,-h,5,h-8,bronze);box(x+3,-h,1,h-8,gold);
  for(let j=h;j>16;j-=11){
   box(x-4,-j,12,4,ink);box(x-3,-j,10,2,'#994544');box(x-2,-j,6,1,copper)
  }
  box(x-5,-h-3,14,5,ink);box(x-4,-h-2,12,2,bronze);box(x+1,-h-2,6,1,gold);
  if(a.open&&a.step>2){
   for(let j=0;j<3;j++){
    const u=(a.t/8+j/3+(x+16)*.03)%1;
    g.globalAlpha=.33*(1-u);oval(x+1-u*7,-h-6-u*12,2+u*4,1+u*3,'#fff0ca')
   }
   g.globalAlpha=1
  }
 }
 for(let i of [-19,-11,4,14]){
  box(i,-24,6,18,ink);box(i+1,-23,4,17,'#7f4148');box(i+1,-22,2,15,bronze);
  box(i,-12,6,2,copper)
 }
 beam(p,-15,-34,11,-34);beam(p,-6,-33,-6,-22);
 if(a.step===2){S.cog(p,5,-16,9,0);return}
 box(-21,-24,43,17,ink);box(-20,-23,41,14,'#8e4138');
 for(let j=-19;j<21;j+=8){
  box(j,-20,5,10,ink);box(j+1,-18,3,6,a.open?'#f16f32':'#755259');
  if(a.open)box(j+1,-17,2,3,gold)
 }
 box(-21,-9,43,2,copper);
 g.save();g.translate(-6,-29);wheel(p,15,a.phase,9);Q.wind(p,a);g.restore();
 g.save();g.translate(12,-17);wheel(p,7,-a.phase*2,6,copper);g.restore();
 box(-20,-9,4,4,ink);box(18,-9,4,4,ink);pin(p,-20,-10,2,a.open?gold:bronze,a.open)
}
function lens(p,a){
 const {g,box,line,poly,ring,oval}=p;
 Y.gem(p,-14,-5,24,1);Y.gem(p,14,-5,35);Y.gem(p,8,-7,19,1);
 const v=a.step>2?-35:-28;
 for(const d of [-1,1]){
  beam(p,d*13,-8,d*5,v+1,jade,'#377d9b');
  box(d*14-3,-12,7,6,ink);box(d*14-2,-12,5,3,teal)
 }
 const c='#4883af',t=a.t*TAU/24;
 ring(0,v,22,9,'#233753',-.53,0,Math.PI*2);
 if(a.step===2){Y.gem(p,0,-7,39);return}
 const tip=v-26,bot=v+17;
 poly([-11,v-7,0,tip+1,12,v-8,8,v+7,0,bot,-9,v+9],ink);
 poly([-10,v-7,0,tip+3,10,v-8,7,v+7,0,bot-1,-8,v+8],c);
 poly([0,tip+3,10,v-8,0,v+2,-5,v-7],jade);
 poly([4,v-11,10,v-8,7,v+7,0,bot-1],'#6589ed');
 poly([-10,v-7,-5,v-7,0,bot-1,-8,v+8],'#645bb0');
 line(0,tip+3,-5,v-7,ivory);line(-5,v-7,0,bot-4,'#9dd5eb');
 ring(0,v,22,9,gold,-.53,0,Math.PI);ring(0,v,16,6,'#fdf7c0',.65,0,Math.PI);
 for(const d of [0,Math.PI]){
  const x=R(22*Math.cos(t+d)),y=R(v+9*Math.sin(t+d)-.53*x);pin(p,x,y,2,d?gold:jade,true)
 }
 p.halo(1,v-10,14,jade,a.night*.35);p.spark(-1,tip+2,3,jade);
 box(-9,-14,19,7,ink);box(-8,-13,17,4,c);box(-7,-13,15,1,jade);
 for(let j=-6;j<=6;j+=4)box(j,-11,2,2,gold)
}
function cabin(p,x,v,w,j,lit=true){
 const {box,line,poly}=p,c=w?.hue||(j%2?'#ffbb67':red);
 line(x,v-2,x,v+1,ink);box(x-4,v,9,7,ink);box(x-3,v,7,5,c);box(x-4,v,9,1,lit?ivory:gold);
 box(x-3,v+4,7,2,j%2?bronze:'#c84455');box(x-1,v+1,2,2,w?'#fffae1':shade);
 if(!w)return c;
 if(w.name==='三瓣晶花'){
  for(const [dx,dy] of [[-4,0],[4,0],[0,-4]]){
   const u=x+dx,y=v+dy;
   poly([u-3,y-1,u,y-4,u+3,y-1,u+2,y+2,u,y+4,u-2,y+2],ink);
   poly([u-2,y,u,y-3,u+2,y,u,y+3],dx?c:'#f8b7e0');box(u-1,y-1,1,2,ivory)
  }
  box(x-2,v,5,5,ink);box(x-1,v+1,3,3,gold);box(x-1,v+1,2,2,ivory)
 }else if(w.name==='菱花'){
  for(let i=0;i<5;i++){const h=4-Math.abs(i-2);box(x-h,v-3+i,h*2+1,1,ink);box(x-h+1,v-3+i,h*2-1,1,c)}
  box(x-1,v-2,3,3,ivory);box(x,v-1,1,1,'#697ac8')
 }else if(w.name==='双星'){
  box(x-3,v+1,7,3,shade);for(const d of [-2,2]){box(x+d-1,v+2,3,1,c);box(x+d,v+1,1,3,ivory)}
 }else if(w.name==='弦月'){
  box(x-2,v+1,5,3,'#554e9e');box(x-2,v+1,1,2,ivory);box(x-1,v+3,3,1,ivory);box(x+2,v+2,1,1,ivory);
  box(x,v+6,1,2,ink);box(x-1,v+8,3,1,c)
 }else if(w.name==='长尾星'){
  box(x-2,v+2,5,1,ivory);box(x,v-2,1,7,ivory);
  for(const d of [-2,2]){box(x+d,v+6,1,3,ink);box(x+d,v+7,1,2,c)}
 }
 return c
}
function carnival(p,a){
 const {line,box,g,ring,oval,poly}=p;
 const gear=a.fair>=2,glass=a.fair===3,lit=a.open||a.night>.5;
 const y=-36,r=22,n=8,t=a.phase;
 beam(p,-14,-8,0,y,ivory,red);beam(p,14,-8,0,y,ivory,red);
 if(a.step===2){
  ring(0,y,r,r,ink);ring(0,y,r-1,r-1,copper);
  for(const d of [-1,1])line(0,y,d*16,y-15,wood,2);
  box(-20,-12,40,7,ink);box(-18,-12,36,4,red);return
 }
 if(a.morning&&!gear){
  // 反过来的接力会先把彩棚架在车轮上。
  box(-21,-31,42,21,ink);box(-19,-28,38,15,red);
  for(let i=-16;i<17;i+=8){box(i,-26,6,10,ink);box(i+1,-25,4,7,a.open?gold:'#615477')}
  tent(p,0,-30,24);for(let d of [-1,1]){g.save();g.translate(d*12,-10);wheel(p,7,t*2,6);g.restore()}
  return
 }
 for(let i=0;i<n;i++){
  const m=t+i*TAU/n,dx=R(Math.cos(m)*r),dy=R(Math.sin(m)*r);
  line(0,y,dx,y+dy,ink,2);line(0,y,dx,y+dy,i%2?gold:'#e07b55');
  const u=R(Math.cos(m+TAU/n)*r),v=R(Math.sin(m+TAU/n)*r);
  line(dx,y+dy,u,y+v,ink,2);line(dx,y+dy,u,y+v,'#e3755a')
 }
 ring(0,y,r+1,r+1,shade);ring(0,y,r,r,gold);ring(0,y,r-5,r-5,glass?jade:red);
 if(gear){
  g.save();g.translate(0,y);wheel(p,9,-2*t,8,glass?jade:gold);g.restore()
 }else pin(p,0,y,4,'#ff7473');
 for(let j=0;j<8;j++){
  const m=t+j*TAU/n,x=R(Math.cos(m)*r),v=y+R(Math.sin(m)*r);
  const c=cabin(p,x,v,gear&&a.windows.find(w=>w.slot===j),j,lit);
  if(lit)p.halo(x,v+2,9,c,glass?.67:.44)
 }
 Q.sails(p,a);
 if(glass){
  for(let j=-1;j<=1;j++)Y.gem(p,j*7,-7,j?9:14,j?1:0);
  pin(p,0,y,3,jade,lit)
 }
 box(-18,-10,37,6,ink);box(-16,-9,33,3,red);
 for(let j=-15;j<=15;j+=6)box(j,-9,2,2,ivory)
}
function tent(p,x,y,r){
 const {box,poly,line}=p;
 line(x,y-r,x,y,ink,2);poly([x+1,y-r,x+r*.45,y-r+2,x+1,y-r+5],red);
 poly([x-r-1,y+2,x,y-r*.83,x+r+2,y+2],ink);
 for(let j=-4;j<4;j++)poly([x+j*r/4,y,x,y-r*.75,x+(j+1)*r/4,y],j%2?ivory:red);
 box(x-r,y,r*2+1,2,shade);box(x-r+2,y,r*2-4,1,gold)
}
// 灯轮的木台上有两个匣位。松散晶砂直接搁在浅盘里，三份封在一只带铜扣的青匣中。
function casesOnDeck(p,sand,canShowLoose,night){
 if(!sand)return;
 const {box,line,poly,halo}=p;
 for(let i=0;i<2;i++){
  const x=i?11:-11,n=sand.boxes[i]?3:canShowLoose&&i===sand.boxes.length?sand.loose.length:0;
  if(!n)continue;
  box(x-9,-7,19,7,ink);box(x-8,-6,17,5,wood);box(x-7,-5,15,3,bronze);
  for(let j=0;j<n;j++){
   const u=x+(j-1)*5;
   poly([u-3,-6,u-3,-10,u,-14,u+3,-10,u+3,-6],ink);
   poly([u-2,-6,u-2,-10,u,-12,u+2,-10,u+2,-6],jade);
   box(u-1,-10,1,3,ivory);box(u+1,-8,1,2,'#2d7895')
  }
  if(n===3){
   halo(x,-9,12,jade,.21+.15*night);
   box(x-9,-12,19,4,ink);box(x-8,-11,17,2,jade);box(x-7,-11,11,1,ivory);
   for(const u of [-6,5]){box(x+u,-10,2,9,ink);box(x+u,-10,1,8,gold)}
   box(x-2,-7,5,5,ink);box(x-1,-6,3,3,gold);box(x,-6,1,2,ivory)
  }
 }
}
function library(p,a){
 const {box,line,oval,poly}=p;
 for(let j=0;j<3;j++){
  const y=-13-7*j,u=-17+(j===1?4:0);
  box(u-2,y-1,35,9,ink);box(u,y,32,7,['#e85650','#49a196','#c34b69'][j]);
  box(u+1,y+1,27,4,ivory);box(u+2,y+2,21,1,'#af7753');box(u+22,y+1,3,9,j===2?red:gold)
 }
 if(a.step===2)return;
 for(const d of [-1,1]){
  poly([0,-43,d*9,-48,d*23,-46,d*21,-29,d*9,-31,0,-25],shade);
  poly([0,-42,d*9,-46,d*21,-44,d*19,-30,d*8,-32,0,-27],ivory);
  for(let j=0;j<3;j++)line(d*4,-39+j*4,d*16,-41+j*4,j===0?red:'#b67954');
  line(d*19,-33,d*19,-23,shade);pin(p,d*19,-21,3,red,a.night>.53)
 }
 box(-1,-42,2,16,bronze);box(9,-46,3,12,red);
 if(a.open){const x=R(15*Math.cos(a.phase));poly([0,-42,x,-49,x,-35,0,-28],'#fffadb');line(0,-42,x,-49,'#eab488')}
}
function harbor(p,a){
 const {box,line,poly,oval}=p;
 box(-20,-16,41,9,ink);box(-18,-15,37,6,wood);box(-16,-14,33,2,copper);
 for(let i of [-18,14]){box(i,-23,5,17,shade);box(i+1,-21,2,14,bronze);box(i-1,-23,7,3,gold)}
 line(-3,-51,-3,-12,ink,3);line(-2,-51,-2,-12,ivory);
 poly([-1,-51,10,-48,-1,-45],red);
 if(a.step===2){box(-10,-23,17,4,ivory);return}
 poly([-4,-46,-22,-23,-4,-23],ink);poly([-5,-43,-20,-24,-5,-24],ivory);
 poly([0,-45,16,-37,21,-22,0,-22],ink);poly([0,-43,14,-36,19,-23,0,-23],'#98e4ec');
 poly([1,-43,13,-36,17,-29,1,-32],'#4f97c0');line(1,-31,17,-28,ivory);
 poly([-23,-22,23,-22,14,-14,-12,-14],shade);box(-20,-21,40,2,gold);
 for(let j=-10;j<15;j+=6)box(j,-18,2,2,ivory);
 pin(p,17,-25,2,gold,a.night>.48);Q.paperBoat(p,a)
}
function lyre(p,a){
 const {box,line,poly,oval,ring}=p;
 for(let i=-4;i<=4;i++){
  const k=Math.abs(i),y=-[28,33,40,44,38][k]+(i>0?4:0);
  box(i*4-2,y,5,-y-8,ink);box(i*4-1,y+1,3,-y-11,i%2?'#805ca8':'#b98bd4');box(i*4+1,y+2,1,-y-13,'#ffd3eb');
  box(i*4-2,y,5,2,gold);box(i*4-1,-15-k*.5,3,5,shade)
 }
 if(a.step===2)return;
 ring(0,-31,22,22,shade,0,-1.61,3.11);ring(0,-31,21,21,ivory,0,-1.62,3.11);
 for(let j=0;j<4;j++){
  const x=-8+j*5,v=-39-j%2*4+(a.open?R(Math.sin(a.phase*2+j)*2):0);
  box(x,v-5,1,6,ivory);oval(x-1,v,2,1,j===3?jade:ivory)
 }
 pin(p,1,-52,3,'#efaff5',a.open);p.halo(2,-39,16,'#e791ee',.24*a.night);
 Q.crystals(p,a);Q.coastalOrgan(p,a)
}
function orchard(p,a){
 const {g,box,line,poly,oval}=p;
 S.trunk(p,-6,-6,a.step===2?25:42,0);S.trunk(p,9,-7,33,4);
 if(a.step===2)return;
 for(const [x,y] of [[-12,-31],[-4,-39],[2,-33],[15,-34],[-12,-26]])pin(p,x,y,2,gold,a.night>.58);
 box(-21,-19,40,10,ink);box(-19,-17,37,8,'#3f9597');
 for(let i=-16;i<=16;i+=6)box(i,-15,3,1,'#a1ddc3');
 g.save();g.translate(4,-18);wheel(p,12,a.phase,7,'#efa359');g.restore()
}
const painters=[lens,boiler,library,harbor,lyre,carnival,orchard];
function skyline(p,w,f,t,l){
 const z=Y.geo,{g,oval,line,box}=p;
 for(const s of z.wonders){
  const {x,y,k,scale,step}=s,clock=Y.sampleAt(w,f.hour).time;
  const open=s.hour===clock||z.field.b.hours[k][clock]>.33;
  const period=open?24:48;
  const a={step,t,night:l.night,open,craft:z.craft,fair:z.fairWork,windows:z.windows,morning:z.joints.some(v=>v.id==='51'),phase:t*TAU/period};
  g.save();g.translate(x,y);g.scale(scale,scale);
  g.globalAlpha=1-.13*l.night;
  if(s.pier){
   for(let j=-28;j<=28;j+=4){
    const level=j%8===0?-13:-11;
    box(j,level,4,20,ink);box(j+1,level+1,3,16,wood);box(j+1,level+2,2,10,bronze)
   }
   box(-32,0,65,8,ink);box(-31,1,63,5,wood);box(-31,2,63,1,gold);
   for(let j=-30;j<=30;j+=10){box(j,2,2,10,shade);pin(p,j,3,1,j%20===0?ivory:red,l.night>.5)}
   for(const j of [-1,1]){beam(p,j*29,-5,j*29,-23);pin(p,29*j,-24,3,gold,l.night>.5)}
  }
  if(step<2){
   floor(p,12);
   Y.badge(p,0,-6,k,3);line(-8,-5,-8,-16,wood);line(8,-5,8,-16,wood);line(-8,-11,8,-11,copper)
  }else{
   floor(p,[20,23,21,23,19,23,20][k]);painters[k](p,a)
  }
  if(k===5)casesOnDeck(p,z.field.b.works.sand,!z.areas.some(a=>a.k===0),l.night);
  if(k===0&&z.field.b.works.sand?.grind){
   box(-12,-6,25,6,ink);box(-11,-5,23,3,bronze);
   for(const dx of [-7,0,7])Y.gem(p,dx,-4,dx?10:14,dx?1:0);
   p.halo(0,-11,17,jade,.33+.24*l.night)
  }
  g.restore()
 }
 Q.trafficLights(p,w,f,t,l)
}
Object.assign(Q,{skyline,tent,pin,wheel,cabin});
})();
