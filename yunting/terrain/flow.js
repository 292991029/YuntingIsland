/* 主河床、退水的阶地、悬桥和落进云层的水流共享同一套逐行断面。 */
(()=>{
'use strict';
const Y=Yunting,T=Y.terrain,S=Silicon,{R,F,clamp,hash,color,TAU}=S,{phase,sin}=Y;
const ink='#24203f',timber='#74434b',ivory='#ffebbd',gold='#e8a75b';
function sandbar(p,z){
 const {box,oval,poly,path,line}=p,{n,s,cy,rx,ry,rows}=z.islet;
 for(let y=n;y<=s;y++){
  const [x,r]=rows[y-n];
  box(x-r-2,y,2*r+5,1,z.colors[8]);box(x-r-1,y,2*r+3,1,z.colors[10]);
  box(x-r,y,r*2+1,1,'#723451');
  if(r>1)box(x-r+1,y,r*2-1,1,'#db9555');
  if(r>2&&y<s-5)box(x-r+2,y,r*2-3,1,y%7?'#e7bc70':'#efcf86');
  if(r>5&&y%4===0)box(x-r+3,y,2,1,'#ffd591')
 }
 const [x]=rows[ry],y=cy+4;
 if(rx<5)return;
 if(rx<9){oval(x,y-4,3,2,'#487651');box(x,y-8,1,4,'#386033');return}
 line(x,y-16,x,y-4,ink,2);poly([x+1,y-16,x+10,y-14,x+1,y-11],'#e54c4e');
 if(rx<14)return;
 // 搭好尖顶。待岸堤再涨一圈才挂起门帘。
 const top=y-19;
 oval(x,y-1,12,4,'#883843');box(x-10,y-8,21,8,ink);
 for(let j=-9;j<=9;j++)box(x+j,y-8,1,7,F((j+9)/4)%2===1?'#ab3f51':'#f3b866');
 poly([x-13,y-8,x,top,x+13,y-8],ink);poly([x-11,y-8,x,top+1,x+11,y-8],'#ca4353');
 for(const t of [-8,1,9])poly([x+t-2,y-8,x,top,x+t+2,y-8],'#fff1b0');
 box(x-12,y-8,25,2,ink);box(x-11,y-8,23,1,gold);line(x,top-8,x,top,ink);
 poly([x+1,top-8,x+10,top-6,x+1,top-3],'#f85b46');box(x,top-8,2,2,ivory);
 if(rx>=18){
  poly([x-5,y-1,x,y-8,x+5,y-1],ink);box(x-4,y-1,9,1,gold);
  for(let d of [-1,1]){box(x+d*10,y-7,1,7,'#f6c778');box(x+d*9,y-7,2,1,ivory)}
 }
}
function river(p,z){
 const {g,box,line,oval,poly,ri,pick}=p;
 const [basalt,rock,grey,edge,low,meadow,high,sand,deep,blue,foam]=z.colors;
 const lip=color(blue,foam,.48),water=color(blue,deep,.62),edge1=color(sand,meadow,.36);
 const stone=color(basalt,grey,.67),ice=color(foam,'#ffffe0',.27);
 for(let y=z.source;y<=z.mouth;y++){
  const [x,r]=z.channel[y],k=z.district(x,y),w=r*2+1;
  const local=z.field?.slice(x,y);
  const mech=local?.[1]??z.memory.water[1],dock=local?.[3]??z.memory.water[3];
  const rim=(t,n,c)=>{box(x-r+t,y,n,1,c);box(x+r-t-n+1,y,n,1,c)};
  if(y>z.source+3&&y<z.mouth-2){
   const bound=y%7===0;
   rim(-5,5,low);rim(-4,4,mech>.52?stone:edge1);
   if(dock>.46){
    rim(-5,5,bound?'#664555':y%7===1?'#f5c185':'#bd8256');rim(-5,1,timber)
   }
   if(mech>.52)rim(-4,3,y%11===0?ink:y%11===1?'#f4bc75':grey)
   if(z.field)Y.quarters.banks(p,z,x,y,r);
  }
  box(x-r,y,w,1,blue);rim(-1,2,basalt);rim(1,3,deep);rim(4,1,water);
  if(y%9<6)rim(1,1,lip);
  const ledge=z.ridges.find(a=>y>=a[x][0]&&y<a[x][0]+a[x][1]-1);
  if(ledge){
   const [start,h]=ledge[x];
   box(x-r+1,y,w-2,1,y-start<=1?ice:blue);
   if(y>start+1)for(let j=0;j<2*r-6;j+=5)box(x-r+3+j,y,j%3?1:2,1,(j+y)%9?lip:foam);
   if(y>=start+h-3){rim(0,6,foam);box(x-r+2,y,w-4,1,y%2?lip:ice)}
  }else if(y%3===0){
   const u=x+ri(-r+4,r-5),run=Math.min(x+r-u-2,ri(2,7));
   box(u,y,run,1,y%12===0?foam:lip);
   if(y%9===0)box(u+1,y+1,2,1,water)
  }
  if(y%13===0&&y>z.source+8&&y<z.mouth-8){
   const d=y%4<2?1:-1,bank=x+d*(r+2);
   if(mech>.52||dock>.5){
    box(bank-2,y-3,5,6,basalt);box(bank-2,y-4,5,3,sand);box(bank-1,y-3,3,1,rock)
   }else{
    oval(bank,y,4,2,basalt);oval(bank+1,y-1,3,2,stone);box(bank,y-3,2,1,high);
    line(bank+d*2,y-1,bank+d*4,y-5,low);box(bank+d*4,y-6,1,2,y%3?high:ivory)
   }
  }
 }
 if(z.islet)sandbar(p,z);
 const [x,y,r,len]=z.falls;
 // 宽河口从一片水幕分成几股，小溪只留一道水帘。
 const ribbons=z.ribbons=[];
 const multiple=clamp(R((r+1)/14),1,4);
 for(let i=0;i<multiple;i++){
  const u=R(x+((i+.5)/multiple-.5)*2*r),rw=R(r/multiple*(multiple===1?1:.72));
  const h=len-(i%2?9:0);ribbons.push([u,y,rw,h]);
  for(let j=-rw;j<=rw;j++){
   const xx=j+u,t=R(h*(.79+ri(0,17)*.01)),glint=j%4===0;
   const height=R(t*(1-.08*Math.abs(j)/rw));
   g.globalAlpha=.92;box(xx,y,1,height,j%3===0?deep:water);
   box(xx,y,1,R(height*(glint?.83:.75)),j%5===0?lip:blue);
   box(xx,y,1,3+ri(0,6),glint?ice:lip);
   g.globalAlpha=glint?.54:.26;box(xx,y+height,1,h-height+ri(0,4),lip);
   if(j%3===1)box(xx,y+height+7,1,4,foam)
  }
  g.globalAlpha=.26;
  box(u-rw-5,y+h-2,rw*2+10,5,blue);box(u-rw,y+h-4,rw*2,4,foam);g.globalAlpha=1;
 }
 for(let u=x-r;u<x+r;u+=4)box(u,y-ri(0,2),4,2,u%3?foam:lip);
}
function suspension(p,z){
 const {g,box,line,poly,oval,path}=p;
 const colors=[
  ['#234063','#5099a8','#bddecb'],['#543142','#ab6847','#e4a75e'],['#692940','#ca4c4c','#f5b16b'],
  ['#41284b','#ae674e','#f5b973'],['#382655','#735da0','#eca9ca'],['#702c47','#cc5449','#ffbe66'],
  ['#493447','#946046','#c5a569'],['#4c3146','#a76a52','#ecb971']
 ];
 for(const [j,[x,y,w]] of z.bridges.entries()){
  const [a,b]=z.bridgeKinds?.[j]||[T.top(z.memory.town),T.top(z.memory.town)];
  const style=a===3||b===3?3:a===2||b===2?2:a;
  const [base,flat,top]=colors[style];
  const bright=color(top,'#fff1bb',.37);
  const left=x-w,right=x+w;
  for(let i=-w;i<=w;i++){
   const t=i/w,arc=1-t*t,xx=x+i;
   const end=R(arc*(style===2?6:style===1?0:3));
   box(xx,y-6,1,16+R(4*t*t),'#1c2037');box(xx,y-6,1,14,base);
   box(xx,y+6,1,2,flat);
   if(i%6!==0){box(xx,y-6,1,11,top);box(xx,y+3,1,2,flat)}
   if(i%6===1)box(xx,y-6,1,10,bright);
   if(i%6===3)box(xx,y-i%3,1,2,flat);
   box(xx,y-9-end,1,3,base);box(xx,y-10-end,1,2,flat);box(xx,y-10-end,1,1,bright);
   if((i+w)%9===1)box(xx-1,y-8-end,2,4+end,base);
   if(style===1){
    box(xx,y+2,1,1,base);box(xx,y-3,1,1,base)
   }
  }
  const piers=2+2*F(w/35);
  for(let i=0;i<=piers;i++){
   const xx=R(left+3+i*(w*2-6)/piers);
   for(const yy of [y-5,y+7]){
    box(xx-2,yy-5,5,10,ink);box(xx-1,yy-5,3,9,flat);box(xx,yy-5,1,8,top);
    box(xx-2,yy-5,5,2,bright)
   }
  }
  if(style===3&&w>36){
   for(const v of [-1,1]){
    const xx=x+v*R(w*.62);
    box(xx-2,y-34,5,29,base);box(xx,y-34,2,29,top);box(xx-3,y-34,7,2,ivory);
    line(xx,y-33,x+v*(w-1),y-11,ink);line(xx+v,y-32,x+v*w,y-11,top);
    for(let k=1;k<=5;k++)line(xx,y-33,x+R(v*w*.1*k),y-12,k%2?bright:flat);
    poly([xx,y-41,xx+11,y-38,xx,y-35],'#ff705b');line(xx,y-41,xx,y-33,ink)
   }
  }
 }
}
function boat(p,x,y,n,s=1){
 const {g,box,line,poly,oval}=p;g.save();g.translate(R(x),R(y));g.scale(s,1);
 oval(0,1,10,2,'#1c395b');box(-12,2,7,1,'#9fd5dd');
 poly([-9,-3,10,-3,5,1,-6,1],'#714049');box(-8,-3,17,1,'#f8ac67');
 line(0,0,0,-21,ink);poly([1,-18,1,-5,8,-5],n?'#fce6ad':'#e6955b');
 poly([-1,-16,-7,-5,-1,-5],'#ffeed1');box(0,-21,6,2,n?'#eb6c5a':'#ffe58c');g.restore()
}
function carousel(p,z,t,dark){
 const [x,y]=z.spots.plaza,{g,box,oval,line}=p;
 // 街心旧棚子成了旋转木马。四匹木马随同一根主轴转过棚柱的前后。
 const horses=[0,1,2,3].map(i=>[t*TAU/24+i*TAU/4,i]);
 horses.sort(([a],[b])=>Math.sin(a)-Math.sin(b));
 for(const [theta,i] of horses){
  const near=Math.sin(theta)>0,d=near?-1:1;
  const cx=x+R(12*Math.cos(theta)),cy=y-10+R(2*Math.sin(theta)+1.3*Math.cos(2*theta));
  g.globalAlpha=dark*(near?1:.66);
  line(cx,y-18,cx,cy+1,gold);box(cx-4,cy-1,8,3,ink);
  const c=i%2?'#f7e8af':'#7ac5bf';
  box(cx-3,cy-2,6,3,c);box(cx+2*d-1,cy-4,3,4,c);box(cx+4*d-1,cy-4,2,2,c);
  box(cx-1,cy-2,3,1,'#db4d3d');box(cx-2,cy+1,1,2,c);box(cx+2,cy+1,1,2,c)
 }
 g.globalAlpha=dark;
 for(let i=-3;i<=3;i++)box(x+i*5,y-19,2,1,i%2?ivory:gold)
}
function waterFX(p,a){
 const z=Y.geo,{g,box,line,ring,oval}=p,{t,w,run,season}=a;
 const ice=z.colors[10],under=y=>z.bridges.some(([,v])=>Math.abs(y-v)<12);
 const reach=z.mouth-z.source,dark=a.night?.58:1;
 if((z.plazaKind??w.style)===5)carousel(p,z,t,dark);
 if(run){
  for(let j=0;j<a.size(27)&&a.take();j++){
   const y=R(z.source+4+phase(t,48,j*.241)*(reach-8)),[x,r]=z.channel[y];
   if(under(y))continue;
   const u=x-r+3+(j*79)%(2*r-6);if(z.bar(u,y,4))continue;g.globalAlpha=.63*dark;
   box(u,y,2+j%3,1,ice);if(a.wind)box(u+3,y+1,2,1,ice);
   if(a.sun&&a.day&&phase(t,6,j*.63)<.05)box(u,y-1,1,1,'#fffced')
  }
  g.globalAlpha=dark;
  for(let j=0;j<a.size(4)&&a.take();j++){
   const y=R(z.source+3+phase(t,48,j/4)*(reach-6)),[x]=z.channel[y];
   if(under(y))continue;
   const u=x+R(sin(t,6,j*.37)*3);if(z.bar(u,y,5))continue;
   if(!j&&(w.day%3===0||z.design===2)){
    line(u-4,y,u+4,y,'#ecd8a4');line(u,y,u,y-5,'#fff4d2');box(u+1,y-4,2,2,'#ffe3b4')
   }else box(u,y,2,1,season===0?'#f5bacc':season===2?'#ef9559':'#cbdd94')
  }
  const hop=(t-10-a.start(119))/1.4;
  if(!z.islet&&hop>0&&hop<1&&a.take()){
   const y=R((z.bridges[1][1]+z.bridges[2][1])*.5),[m]=z.channel[y],x=m+R((hop-.5)*9);
   if(hop<.58){
    const v=y-7*Math.sin(Math.PI*hop/.58);box(x,v,3,2,'#62abb5');box(x+2,v,1,1,ivory);box(x-1,v+1,1,1,ice)
   }else ring(m+1,y,hop<.76?3:6,2,ice)
  }
 }
 g.globalAlpha=dark;
 if(z.memory.water[3]>.48||z.field&&z.field.slice(320,257)[3]>.46){
  const hi=z.bridges[1][1],lo=z.bridges[2][1],y=R((hi+lo)*.5+5+sin(t,24)*4),[x,r]=z.channel[y];
  for(const u of [-1,1])if(r>24&&(!run||a.take()))boat(p,x+u*(r*.43+sin(t,16,.25*u)*2),y+u*5+(sin(t,8,.17*u)>.2?1:0),u===-1,u)
 }
 for(const [x,y,r,h] of z.ribbons){
  if(run)for(let i=0;i<a.size(16/z.ribbons.length)&&a.take();i++){
   const u=phase(t,3,i*.412),xx=x-r+2+(i*7)%(2*r-3);
   g.globalAlpha=(u>.77?.23:u>.35?.45:.73)*dark;box(xx,y+u*(h-7),1,5+i%6,ice)
  }
  // 四簇台阶水雾依次升起，静止模式和低特效模式也保留收尾轮廓。
  for(let j=0;j<4;j++){
   const wave=run?sin(t,6,j*.293):0;
   const wide=Math.max(5,R(Math.min(12,r*.55)+wave+(a.wet?2:0)));
   const m=x+R((j-1.5)*r*.88+wave*1.6),v=y+h+[1,-3,-1,3][j]-R(1.5*wave);
   const gain=(j===1||j===2?.71:.5)*(a.night?.68:1);
   g.globalAlpha=gain;
   box(m-wide-2,v-1,2*wide+4,5,'#5c799e');box(m-wide+1,v+4,wide+4,2,'#435d8d');
   box(m-wide,v-4,2*wide,5,'#8eb5cb');box(m-wide+3,v-6,2*wide-6,3,'#aacfd8');
   box(m-3,v-8,5,2,'#badde5');box(m+2,v-5,wide-2,1,'#d0efe9');
   if(wave>.14)box(m-4,v-10,2,1,ice);
  }
  g.globalAlpha=.78*dark;for(let j=-r+1;j<r-1;j+=4)box(x+j,y-1+R(sin(t,2,j*.231)),3,1,ice);
 }
 if(a.hr>=6&&a.hr<12&&!a.night&&(a.wet||a.sun&&hash(w.day,w.seed,32)%3===0)){
  const [x,y,r,h]=z.ribbons[0],v=t-6;
  if(v>0&&v<30){
   g.globalAlpha=R(Math.sin(Math.PI*v/30)*4)*.049;
   for(let j=0;j<4;j++)ring(x,y+h,22+j,16+j,['#80ceff','#7dffc3','#ffdd82','#fc947b'][j],0,Math.PI,TAU)
  }
 }
 g.globalAlpha=1
}
Object.assign(T,{river,suspension});Y.waterFX=waterFX;
})();
