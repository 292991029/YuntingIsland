/* 职业小 dot 的同一帧用于画面和点按检测。脚步、手势、视线由当前行程驱动。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,O=Y.outing,N=neighborhood,{make,painter,R,TAU,clamp}=S;
const file=i=>'round/'+i+'.png',pic=i=>N.art[file(i)];
const tile=make(52,48),pen=painter(tile),ink='#24223b',face='#fff5da';
function pose(h,t,l){
 const i=h.i,c=tile,img=Y.plates[file(i)],{box,oval}=pen;
 const step=h.walking?Math.sin(h.stride==null?TAU*2.5*(h.come+h.leave):h.stride*Math.PI/8):0;
 const walk=R(Math.abs(step)*2),d=h.face||-h.d||1;
 const bob=l.moving&&Math.abs(step)<.03&&Y.sin(t,4,i*.321)>.72?1:0;
 const lean=R(1.5*d*h.reach+step*.6),v=R(h.nod*2+h.reach)-walk-bob;
 c.clearRect(0,0,52,48);
 c.save();c.translate(6,5);
 for(const side of [-1,1]){
  const x=side>0?20:0;
  c.drawImage(img,x,33,20,7,x+R(step*side*2),33+R(Math.min(0,side*step)*3),20,7)
 }
 c.translate(lean,v);
 c.drawImage(img,0,0,40,35,0,0,40,35);
 const blink=(l.moving&&(t+.371*i)%4<.15)||h.nod>.93;
 const look=h.look?clamp(R((h.look.x-h.x)/16),-1,1):d;
 for(const side of [-1,1]){
  const x=20+side*4;
  if(i!==12){box(x-2,21,5,5,face);
   if(blink||h.wink&&side===1){box(x-2,24,4,1,ink);if(h.wink)box(x+1,23,1,1,ink)}
   else{box(x-1+look,21,3,5,ink);box(x+look,21,1,1,'#fff')}
  }
  const reaching=side===d,energy=reaching?Math.max(h.wave||0,h.reach||0):0;
  const u=20+side*(13+R(energy*5)),y=26+R(step*side*2-8*(h.wave||0)*(reaching?1:.25)-energy*3);
  if(energy>.15){pen.line(20+side*12,26,u,y,ink,3);pen.line(20+side*12,26,u,y,'#edb773')}
  oval(u,y,3,3,ink);oval(u,y,2,2,'#f4bd80');box(u-1,y-1,3,2,face)
 }
 if(l.night>.18){c.globalCompositeOperation='source-atop';c.globalAlpha=.12*l.night;box(-6,-5,52,48,'#223268')}
 c.restore();return c.canvas
}
function draw(p,f,h,t,l){
 const {g}=p;
 if(h.appear<.004)return;
 const reveal=Y.porch.go(h.appear,0,.98),k=R((10+14*reveal)*(h.scale||1))/24;
 const x=R(h.x),y=R(h.y),foot=y-R(h.jump||0),sit=h.role==='friend'?R(3*h.sit):0;
 const left=R(x-26*k),top=R(foot-42*k+sit),w=R(52*k),height=R(48*k);
 g.save();
 if(reveal<1){
  g.globalAlpha=Y.porch.go(h.appear,.005,.36);
  const r=7+22*reveal,u=14+31*reveal;
  g.beginPath();g.rect(x-r,foot-u,r*2,u+5);g.clip()
 }
 p.oval(x,y,Math.max(4,R(11*k)),2,'#0b153487');
 if(sit){g.beginPath();g.rect(x-28,foot-50,56,51);g.clip()}
 const img=pose(h,t,l);
 g.drawImage(img,left,top,w,height);
 if(h.fire)Y.friends.firelight(g,h.fire,img,left,top,w,height,t);
 if(f.targets&&h.appear>.48)Y.friends.mark(f,'owner',h,()=>pose(h,t,l),left,top,w,height,foot+1,reveal);
 g.restore()
}
function compose(list,p,w,f,t,l){
 for(const h of f.hosts){
  const z=h.role==='friend'?h.y+.2:Math.max(h.b.y+.6,h.y);
  list.push([z,()=>draw(p,f,h,t,l)]);
  if(h.appear>.75)list.push([Math.max(h.b.y+16,z+.3),()=>O.accents?.(p,f,h,t,l)])
 }
}
Object.assign(O,{compose,file,pic});
})();
