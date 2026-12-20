/* 只有一张地表。等高线同时驱动背阴、岩面、河中小跌水和街道的台阶。 */
(()=>{
'use strict';
const Y=Yunting,T=Y.terrain,S=Silicon,{R,F,clamp,hash,color,make,painter}=S;
function mesas(p,z){
 const {g,box,oval,line,poly}=p;
 const [deep,mid,vein,edge,low,meadow,high,sand]=z.colors;
 const hues=[high,color(high,meadow,.61),meadow,color(meadow,low,.61)];
 const pal=[color(low,deep,.55),color(low,mid,.66),color(vein,low,.49),color(vein,high,.46),color(high,sand,.32),color(edge,sand,.37)];
 const rock=color(low,deep,.27),turf=color(high,sand,.18);
 for(let x=8;x<=632;x++){
  const a=z.n[x],b=z.s[x],kind=z.district(x);
  const draw=(u,v,c)=>{let t=Math.max(u,a),h=Math.min(v,b)-t;if(h>0)box(x,t,1,h,c)};
  draw(a,b,hues[0]);
  for(const [j,ridge] of z.ridges.entries()){
   const [y,h]=ridge[x];
   if(y>=b)continue;
   draw(y,b,hues[j+1]);
   const grain=(x*7+(x>>3)*11)%17;
   const bank=F((Math.cos(x*(kind===0?.20:.081)+j*5)+1)*1.35);
   draw(y-1,y+h+3,color(hues[j+1],low,.58));
   draw(y-2,y+h+1,rock);
   draw(y,y+h-1,pal[bank]);
   draw(y,y+R(.54*h),pal[bank+1]);
   if(kind===1){
    draw(y,y+2,pal[3]);draw(y+h-3,y+h-1,pal[0]);
    if(x%21<3)draw(y,y+h,x%21===1?edge:mid);
    if(x%42===32)draw(y+1,y+3,'#ffb965')
   }else if(kind===2){
    draw(y,y+1,'#e0ba8a');draw(y+2,y+3,'#875350')
   }else if(kind===3){
    draw(y,y+1,'#b79468');if(x%19<2)draw(y-1,y+h+1,'#69485a')
   }else if(kind===0){
    const v=R(h*((x+j*11)%17)/18);
    draw(y,y+v,pal[3]);if(grain===1)draw(y,y+h,edge)
   }else if(kind===4){
    draw(y+2,y+3,pal[3]);if(x%8===1)draw(y+1,y+h-2,pal[3])
   }else if(kind===5){
    draw(y,y+1,'#eb9265');draw(y+3,y+4,'#8f435e')
   }else if(grain<5){
    draw(y-2,y+grain*.25+2,low);if(kind===6)draw(y,y+grain+1,meadow)
   }
   draw(y-2,y,grain>12?pal[5]:pal[4])
  }
  draw(a,a+2,pal[0]);draw(a+2,a+3,edge);draw(a+3,a+5,turf);
  draw(b-6,b-3,low);draw(b-4,b-2,(x%13<3)?pal[4]:edge);
 }
 // 短草、碎石或砖块。以坐标取样，岸线移动时不重抽整个地表。
 const highlit=color(high,sand,.16),plain=color(low,mid,.3);
 for(let i=0;i<2150;i++){
  const x=hash(z.seed,i,91)%620+10,y=hash(z.seed,i,81)%315+49;
  if(!z.dry(x,y,4))continue;
  const k=z.district(x),v=hash(i,z.seed,112),a=v%4,b=(v>>2)&3;
  const c=i%3?low:highlit;
  g.globalAlpha=.17+a*.075;
  if(k===1){
   const u=F(x/12)*12+(F(y/5)%2)*6,d=F(y/5)*5;
   if(z.dry(u,d,5)&&z.dry(u+10,d,4))box(u,d,10,3,i%2?high:low)
  }else if(k===0&&a===0){
   if(z.dry(x+10,y,5)&&z.dry(x-2,y-4,5))poly([x-3,y,x+1,y-5,x+12,y,x+4,y+2],c)
  }else if(k===4&&b<2){
   line(x-3,y,x+3,y-1,c)
  }else{
   box(x-2,y,2+a,1+b%2,c);if(a===1)box(x+1,y-2,2,1,highlit)
  }
  if(v%29===0){
   g.globalAlpha=.62;box(x-2,y,4,2,plain);box(x-1,y-1,3,2,pal[3]);box(x,y-2,2,1,pal[5])
  }
 }
 g.globalAlpha=1;
}
function relics(p,z){
 // 仅在新旧河床分开时，旧河心局部露出沙石和小水洼。
 const {box,oval,line,g}=p,C=z.colors;
 const silt=color(C[7],C[5],.32),wet=color(C[4],C[9],.56);
 for(let y=67;y<362;y++){
  const [x,r]=z.ancient[y],d=z.dist(x,y);
  const t=clamp((d-4)/16)*clamp(T.distance(z.memory.old,z.memory.water)*3);
  if(t<=0||!z.dry(x,y,5))continue;
  const width=Math.min(11,R(2+r*.37)),u=R(width*(.74+.22*Math.sin(y*.29)));
  g.globalAlpha=.43*t;
  if(z.dry(x-u,y,2)&&z.dry(x+u,y,2))box(x-u,y,2*u,1,silt);
  g.globalAlpha=.73*t;
  if(y%4===0){box(x+y%7-3,y,3,1,C[2]);box(x-3,y+1,2,1,C[7])}
  if(y%41===0&&z.dry(x,y,7)){
   oval(x,y,6,3,C[4]);oval(x,y-1,5,2,wet);line(x-2,y-2,x+1,y-2,C[10]);box(x-4,y-3,1,3,C[6])
  }
 }
 g.globalAlpha=1
}
function streets(p,z){
 const {g,oval,box,line}=p,C=z.colors,K=z.memory.town;
 const side=color(C[4],C[1],.54),pave=C[7],inlay=color(pave,'#ffecc0',.35),dark=color(C[5],C[1],.5);
 const roads=z.roads.filter(a=>!a.deck);
 const stroke=(a,b,r,c)=>line(a[0]-r,a[1]-r,b[0]-r,b[1]-r,c,2*r+1);
 const porches=z.buildings.map(b=>({path:[b.entry,b.porch],rank:b.i===13?2:1}));
 for(const {path:[a,b],rank} of roads.concat(porches))stroke(a,b,rank===2?5:4,side);
 for(const {path:[a,b],rank} of roads.concat(porches))stroke(a,b,rank===2?4:3,rank===2?pave:color(pave,C[5],rank?.16:.29));
 for(const {path:[a,b],rank} of roads){
  const x=R((a[0]+b[0])/2),y=R((a[1]+b[1])/2),v=hash(x,y,663);
  const grade=z.ridges.some(r=>y>=r[x][0]-2&&y<=r[x][0]+r[x][1]+2);
  if(grade&&Math.abs(a[1]-b[1])>1){
   for(let j=-2;j<2;j+=3){
    box(x-3,y+j,7,1,dark);box(x-3,y+j+1,7,1,inlay)
   }
  }else if(K[1]>.51&&rank===2){
   const h=Math.abs(a[0]-b[0])>Math.abs(a[1]-b[1]);
   for(const v of [-1,1])line(a[0]+(h?0:v*3),a[1]+(h?v*3:0),b[0]+(h?0:v*3),b[1]+(h?v*3:0),side);
   box(x-(h?0:2),y-(h?2:0),h?1:5,h?5:1,'#bb754a')
  }else if(v%4!==0){
   const u=x+v%3-1,t=y+v%5-2;
   box(u-1,t,1+v%3,1,v%2?inlay:color(C[4],pave,.6))
  }
 }
 for(const {point:[x,y],main} of z.junctions){
  if(!main||!z.dry(x,y,6))continue;
  oval(x,y,4,3,side);oval(x,y,3,2,inlay);box(x-1,y,3,1,C[2])
 }
 for(const b of z.buildings){
  const [x,y]=b.porch;
  oval(x,y,6,3,side);oval(x,y,5,2,pave);
  box(b.x-7,b.y+2,15,3,side);box(b.x-7,b.y+1,15,2,inlay)
 }
}
// 西端一座悬挑风标台。岸线收束处较窄，支梁落在实际的岩面上。
function lookout(p,z){
 if(!z.field||z.district(14)!==1||z.s[27]-z.n[27]<24)return;
 const {box,line,oval,poly}=p,x=13,y=R((z.n[14]+z.s[14])/2);
 const ink='#20223c',wood='#7d5052',copper='#bb754c',sun='#f5b46c';
 for(const [u,v] of [[3,0],[15,0],[24,0]]){
  const d=Math.min(18,z.s[29]-y+6);
  line(u,y+4,27,y+d,ink,4);line(u+1,y+5,28,y+d+1,copper);
  box(u,y-5,2,9,ink);box(u,y-5,1,2,sun)
 }
 box(2,y+1,29,5,ink);box(3,y+2,27,2,wood);box(2,y+1,29,1,copper);
 line(3,y-3,24,y-3,wood);line(3,y-4,24,y-4,copper);
 S.cog(p,x+6,y+9,5,.2);
 box(x-1,y-24,3,25,ink);box(x,y-22,1,20,sun);box(x-1,y-24,3,2,sun);
 poly([x-1,y-22,2,y-20,5,y-17,2,y-14,x-1,y-15],'#329c95');
 line(3,y-20,x-2,y-21,'#84d4b1');box(8,y-18,3,2,'#ffdb86');
 box(3,y-13,11,2,ink);box(4,y-13,9,1,copper);box(5,y-12,1,3,ink);
 oval(5,y-8,3,3,ink);oval(5,y-8,2,2,'#ef7d46');box(5,y-9,1,3,'#ffdf95')
}
function land(w){
 const z=T.activate(w),g=make(640,480),pen=i=>painter(g,w.seed+i);
 z.colors=T.palette(z);
 T.cliff(pen(615),z);
 if(z.field)Y.quarters.beds(pen(621),z);else mesas(pen(621),z);
 relics(pen(772),z);T.river(pen(898),z);
 if(z.field)Y.quarters.lanes(pen(491),z);else streets(pen(491),z);
 T.suspension(pen(978),z);
 lookout(pen(868),z);
 Y.grove(pen(951),w);Y.landmark(pen(352),w,...z.spots.plaza,z.plazaKind??w.style);
 if(z.field)Y.quarters.extras(pen(612),z);
 for(const b of z.buildings.slice(0,13)){
  const j=w.handwork[b.i];
  Y.badge(pen(775+b.i),b.x-b.sign*25,b.y-4,j.art,j.level)
 }
 return g.canvas
}
Object.assign(T,{mesas,relics,streets});Y.land=land;
})();
