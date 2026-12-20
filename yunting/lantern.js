/* 桥头新做的灯。跨桥的脚步打开灯罩，天黑时照亮桥板；不使用循环闪烁。 */
(() => {
'use strict';
const Y=Yunting,S=Silicon,{TAU,R,clamp}=S;
const ink='#211e35',brass='#b16a43',gold='#f9b956',paper='#ffedbf',red='#c85052',leaf='#6bb163';
const tint=['#9ce7e2','#ff995d','#d49aef','#70cdf5','#e37157','#c2b8fc','#b49bca','#8bacee','#70c4b0','#f19c65','#ffb1bf','#ee8899','#fd876a'];
function lampIcon(p,x,y,lamp,count,open,night,t){
 const {box,oval,g,poly,line,path,spark,ring,halo}=p;
 const type=lamp.type,first=lamp.base,glow=clamp(.12+night*.46+open*.48);
 const accent=tint[first.a];
 g.save();g.translate(R(x),R(y));
 halo(0,0,12+open*8,'#ffb45a',glow*.61);
 box(-1,-1,3,13,ink);box(0,1,1,10,brass);box(-3,8,7,2,ink);box(-2,8,5,1,brass);
 const light=S.color('#dc9052','#fff6c1',glow),a=S.color(accent,paper,.23*open);
 function blossom(u,v,r,c){
  for(let k=0;k<5;k++){
   const m=k*TAU/5;
   oval(u+Math.sin(m)*r,v-Math.cos(m)*r,r*.71,r*.71,ink)
  }
  for(let k=0;k<5;k++){
   const m=k*TAU/5;
   oval(u+Math.sin(m)*r,v-Math.cos(m)*r,r*.46,r*.46,c)
  }
  oval(u,v,1,1,gold);box(u,v,1,1,paper)
 }
 function envelope(u,v){
  box(u-5,v-3,11,7,ink);box(u-4,v-2,9,5,paper);path([u-4,v-2,u,v+1,u+4,v-2],brass);box(u-1,v,2,2,red)
 }
 if(type===0){
  for(let d of [-1,1]){
   const yy=R(-3-open*4);
   poly([d*3,0,d*11,yy-1,d*9,2,d*4,4],ink);poly([d*4,0,d*10,yy+1,d*8,1,d*5,3],a)
  }
  envelope(0,0)
 }else if(type===1){
  for(let d of [-1,1]){
   const h=R(-4-3*open);
   poly([0,-2,d*8,h,d*8,4,0,6],ink);poly([0,-1,d*7,h+1,d*7,3,0,5],light);
   line(d*2,1,d*5,0,brass);line(d*2,3,d*5,2,brass)
  }
  box(-1,-1,2,7,red);box(2,3,1,5,a)
 }else if(type===2){
  oval(0,0,6,6,ink);oval(0,0,5,5,'#3d597d');ring(0,0,9,3,a,-.38);
  spark(0,0,2,light);spark(-6+12*open,4-8*open,1,paper)
 }else if(type===3){
  poly([-9,2,10,2,6,6,-5,6],ink);box(-6,3,13,2,brass);
  line(0,1,0,-8,ink,2);poly([-1,-7,-7,1,-1,1],light);
  poly([2,-6,3,1,7+2*open,1],a);box(-5,6,9,1,'#94dbdc')
 }else if(type===4){
  box(-6,-3,13,8,ink);box(-5,-3,11,7,red);oval(0,-3,6,2,ink);oval(0,-3,5,1,light);
  path([-5,0,-3,3,0,0,3,3,5,0],gold);
  for(let d of [-1,1]){line(d*8,-8,d*3,-5-4*open,brass,2);oval(d*3,-5-4*open,1,1,a)}
 }else if(type===5){
  for(let j=-2;j<=2;j++){
   let v=R(-7+Math.abs(j)*2-open*2);
   box(j*3-1,v,3,5-v,ink);box(j*3,v+1,1,3-v,a);box(j*3-1,v,3,1,light)
  }
  box(-7,3,15,2,brass);if(open>.3)spark(8,-5*open,1,light)
 }else if(type===6){
  box(-6,-7,13,12,ink);box(-5,-6,11,10,red);box(-3,-8,7,2,brass);
  path([-3,-4,-3,2,-1,2,-1,-3,3,-3,3,1,1,1],light);box(-5,5,10,1,a)
 }else if(type===7){
  const u=R(2*open);
  path([0,3,4+u,6,7,3,9+u,6],red);
  poly([0,-9,-7,-2,0,6,7,-2],ink);poly([0,-7,-6,-2,0,4,6,-2],a);
  line(0,-6,0,3,paper);line(-5,-2,5,-2,light);box(-1,-3,3,3,red)
 }else if(type===8){
  // 旧票根的两条齿边作灯框，捎回来的每朵花各有本来的颜色。
  const n=Math.min(3,count),r=n>1?2:3;
  box(-9,-5,19,11,ink);box(-8,-4,17,9,'#523354');box(-8,-5,17,1,brass);box(-8,5,17,1,gold);
  for(let d of [-1,1])for(let j=-3;j<=3;j+=3)box(d*8,j,1,2,gold);
  for(let j=0;j<n;j++){
   const u=R((j-(n-1)*.5)*(n===2?7+3*open:6+open));
   const c=tint[lamp.group[j].a],v=R(-2-open*(j%2?3:4));
   line(u,3,u,v,leaf);blossom(u,v,r+open*.65,S.color(c,paper,open*.27))
  }
  for(let i=3;i<count;i++)box(-6+(i-3)*2,3,1,1,tint[lamp.group[i].a])
 }else if(type===9){
  for(let d of [-1,0,1]){
   let u=R(d*(4+open*2));
   line(0,5,u,-4,brass);
   for(let j=0;j<3;j++)oval(u+((j%2)*2-1),-6+j*2,1,2,j===0?paper:light)
  }
  box(-3,2,7,2,red)
 }else if(type===10){
  blossom(0,-1,4+open*1.5,a);
  if(first.prop==='post')envelope(0,1)
 }else if(type===11){
  oval(0,0,6,6,ink);oval(0,0,5,5,brass);oval(0,1,4,4,light);
  box(-5,-6,11,3,ink);box(-4,-5,9,1,a);box(-2,-1,2,3,paper);
  if(open>.35)spark(7,-4,1,gold)
 }else{
  box(-7,-7,15,2,ink);box(-6,-7,13,1,gold);
  for(let j of [-1,0,1]){
   let u=R(j*5+Math.sin(t*TAU/4+j)*open*2),v=j?0:3;
   line(j*5,-5,u,v,brass);oval(u,v,3,3,ink);oval(u,v,2,2,j?a:light);box(u,v-1,1,1,paper)
  }
 }
 box(-1,7,3,2,ink);box(0,7,1,2,a);
 if(open>.28){
  g.globalAlpha=Y.smooth((open-.28)/.72)*.85;
  for(let d of [-1,1])spark(d*(8+2*open),-5-3*open+d*2,1,light)
 }
 g.restore()
}
function bridgeLights(p,w,f,l,t){
 f.lamps=Y.dayLamps(w,f);
 for(let [i,lamp] of f.lamps.hanging.entries())if(lamp){
  const [u,v]=Y.lampPlaces[i],{light}=Y.useAt(lamp,f),[x,y]=Y.bridges[i];
  if(light>0){
   const z=light*(.2+.8*l.night);p.halo(x,y,29,'#ffd980',.4*z);
   const second=x+(x-u)*.9;
   p.halo(second,v-12,12,'#ffca6a',.45*z)
  }
  lampIcon(p,u,v-12,lamp,lamp.group.length,light,l.night,t)
 }
}
function workshopLamp(p,b,lamps,l,t){
 const q=lamps.today;if(!q||q.type!==b.i||!lamps.count)return;
 const x=b.x+b.sign*27,y=b.y-18;
 p.line(x,b.y-8,x,b.y,ink,2);p.line(x,b.y-8,x,b.y,brass);
 lampIcon(p,x,y,q,lamps.count,.16,l.night,t)
}
function potGroup(p,b,e,f,l){
 const group=Y.collective(f,e);
 if(!group||group.length<2)return false;
 const x=b.x+b.sign*24,y=b.y+1;
 p.oval(x,y+4,11,2,'#14182c91');p.box(x-10,y+3,21,3,ink);p.box(x-10,y+3,20,1,brass);
 for(let [i,item] of group.slice(0,3).entries()){
  let u=x+(i-Math.min(group.length-1,2)*.5)*8;
  Y.renderGift(p.g,'sprout',u,y-2,12);
  p.oval(u,y-6,2,2,tint[item.a]);p.box(u,y-6,1,1,paper)
 }
 return true
}
Object.assign(Y,{lampIcon,bridgeLights,workshopLamp,potGroup});
})();
