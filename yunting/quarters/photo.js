/* 离线图册和短片的取景器。使用和桌面相同的绘制入口，只有灯光和日期可选。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,T=Y.terrain,Q=Y.quarters,{R,clamp}=S;
const colors={ink:'#0e182e',dark:'#091329',gold:'#f6c783',pearl:'#fff0d4',ice:'#bbcee2',aqua:'#8ee0d3'};
function studio(g){
 g.imageSmoothingEnabled=false;
 const label=(text,x,y,size,color=colors.pearl,title=false,align='left')=>{
  g.fillStyle=color;g.textAlign=align;
  g.font=(title?'600 ':'400 ')+size+'px '+(title?'"Noto Serif SC","SimSun",serif':'"Microsoft YaHei UI","Microsoft YaHei",sans-serif');
  g.fillText(text,x,y);g.textAlign='left'
 };
 const rule=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function badge(x,y,s=4){
  for(const [u,v,col] of [[1,0,'#ffeac9'],[0,1,'#ffbf62'],[2,1,'#e78159'],[1,2,'#fcce80']]){
   const m=x+u*2*s,k=y+v*2*s;
   g.beginPath();g.moveTo(m,k-s*1.6);g.lineTo(m+s*1.6,k);g.lineTo(m,k+s*1.6);g.lineTo(m-s*1.6,k);g.closePath();g.fillStyle=col;g.fill()
  }
 }
 function fade(x0,y0,x1,y1,c0,c1){
  const shade=g.createLinearGradient(x0,y0,x1,y1);
  shade.addColorStop(0,c0);shade.addColorStop(1,c1);return shade
 }
 function credit(w,h,px=20){
  label('小dot  /  云汀岛     ·     合成周表，种子 217',48,h-30,px,colors.ice);
  label('角色参考 ZipZipPipe     ·     DeepSeek 原设上善无形，造型 ZipZipPipe     ·     CC BY-NC-SA 4.0',w-48,h-30,px,colors.ice,false,'right')
 }
 function lens(q,cx,cy,x,y,width,height,zoom=2){
  const sw=width/zoom,sh=height/zoom;
  const u=clamp(R(cx*2-sw/2),0,1280-sw),v=clamp(R(cy*2-sh/2),0,960-sh);
  g.drawImage(q.frame,u,v,sw,sh,x,y,width,height);
  g.strokeStyle='#d2ddf041';g.lineWidth=2;g.strokeRect(x-1,y-1,width+2,height+2)
 }
 function site(q,k,x,y,width,height,zoom=1.5){
  const o=q.z.wonders.find(v=>v.k===k),b=q.z.buildings.find(b=>b.ward===k)||q.z.buildings[13];
  const cx=o?.x??b.x,cy=o?o.y-o.h*.42:b.y-22;
  lens(q,cx,cy,x,y,width,height,zoom)
 }
 function dots(q,x,y,unit=15){
  const z=q.z;
  for(let j=0;j<16;j++){
   const k=z.field.b.cells[j].kind;
   rule(x+(j%4)*unit,y+Math.floor(j/4)*unit,unit-3,unit-3,Q.colors[k])
  }
 }
 return {rule,label,badge,fade,credit,lens,site,dots}
}
function camera(options={}){
 const sky=document.createElement('canvas'),land=document.createElement('canvas'),view=Y.painterFor(sky,land);
 const frame=S.make(1280,960),stage=S.make(1920,1080);
 const prefs={...Y.defaultPrefs(true),anchor:0,twins:0,dim:3,motion:1,light:0,outings:2,...options};
 function draw(world,sec=56066,time=6){
  const {L,f}=view.draw(world,sec,time,prefs,1920,1080);
  Y.paintSky(stage,sky,0,0,1920,1080);
  stage.drawImage(land,L.x*2,L.y*2);
  frame.drawImage(stage.canvas,L.x*2,L.y*2,1280,960,0,0,1280,960);
  const z=T.map(world);
  return {w:world,z,f,L,frame:frame.canvas,stage:stage.canvas}
 }
 return draw
}
Y.photo={studio,camera,colors};
})();
