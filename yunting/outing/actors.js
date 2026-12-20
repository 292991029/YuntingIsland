/* 96 格立绘的关节图。锚点按每张图单独取，所有坐标从画幅左上计。
   每组依次是双眼、下颌、两脚范围、填补袖口的颜色、前景件。
   配件在腕部或肘部绕轴转动，面部和鞋底各走自己的帧，不镜像不对称的饰物。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,N=neighborhood,O=Y.outing,P=Y.porch;
const {clamp,make,TAU,R}=S,{go,span,pulse}=P;
const rig=[
 [[41,41,54,41],50,[83,42,49,56],'#e0c8f6',
  [[48,54,0, [40,53,45,55,49,58,56,53,58,58,53,64,47,66,41,63,38,59]]]],
 [[41,39,54,39],48,[84,41,48,56],'#e9ac70',
  [[49,55,1,[34,50,48,47,51,53,59,55,60,61,54,64,40,64,33,61]]]],
 [[42,40,54,39],49,[79,36,49,60],'#633799',
  [[58,57,-1,[56,57,60,54,69,65,66,72,60,68,57,63]]]],
 [[42,40,54,39],50,[83,39,48,58],'#394787',
  [[40,58,1,[29,48,34,46,40,49,41,55,39,60,34,61,29,56]],
   [57,58,-1,[56,49,62,46,67,47,67,55,62,61,57,60,54,55]]]],
 [[42,41,55,40],51,[78,34,47,59],'#ad673b',
  [[26,56,1,[7,31,17,18,25,19,31,15,35,21,32,36,29,44,30,59,30,89,24,90,24,69,21,55,21,44,11,45]]]],
 [[41,40,54,39],49,[82,38,48,58],'#b79ee0',
  [[35,59,1,[33,49,40,48,42,54,38,60,32,63,29,59]]]],
 [[41,38,54,37],47,[82,38,48,58],'#4c4564',
  [[48,54,0,[36,49,51,50,57,55,57,62,52,66,39,65,34,60]]]],
 [[43,37,56,36],47,[84,40,49,60],'#6b5db7',
  [[32,59,1,[15,46,20,42,31,40,41,45,47,54,39,55,36,60,29,62,27,56]]]],
 [[42,39,54,37],48,[81,39,48,57],'#6f5aa6',
  [[45,59,1,[22,51,28,45,38,45,44,50,45,56,53,56,54,61,40,67,25,64,21,58]]]],
 [[42,39,55,39],49,[83,38,48,58],'#b84238',
  [[62,61,-1,[59,55,65,49,76,28,82,29,83,36,75,51,73,56,66,60,65,64,59,63]]]],
 [[42,39,55,38],49,[80,33,48,64],'#e2bec0',
  [[36,55,1,[21,54,24,45,34,38,40,38,42,44,37,51,36,59,30,62,24,60]]]],
 [[43,37,55,36],47,[79,37,49,60],'#d78176',
  [[39,51,1,[18,44,23,42,33,46,40,47,43,52,36,58,25,55,20,51]],
   [62,57,-1,[58,55,63,43,75,34,78,39,76,49,69,56,64,61,60,60]]]],
 [[42,38,54,38],48,[85,40,48,57],'#b4c0e4',
  [[48,60,0,[41,58,54,58,60,62,59,67,51,66,43,66,39,64]]]],
 [[41,41,55,39],49,[78,38,48,59],'#7c42c1',[]]
];
const sheets=new Map(),stage=make(132,126),scale=2;
const file=i=>'owners/'+(i===13?'Gemini-wink':N.households[i].name)+'.png';
const pic=i=>N.art[file(i)];
function stencil(c,points){
 c.beginPath();c.moveTo(points[0],points[1]);
 for(let k=2;k<points.length;k+=2)c.lineTo(points[k],points[k+1]);
 c.closePath()
}
function separate(i){
 if(sheets.has(i))return sheets.get(i);
 const [eyes,neck,feet,lining,joints]=rig[i],im=Y.plates[file(i)];
 const back=make(96,96);back.drawImage(im,0,0,96,96);
 const arms=joints.map(([x,y,side,polygon])=>{
  const c=make(96,96);c.save();stencil(c,polygon);c.clip();
  c.drawImage(im,0,0,96,96);c.restore();
  back.save();stencil(back,polygon);back.clip();
  // 小道具离开身体时，外侧透出背景，身体一侧保留衣料或后发。
  back.globalCompositeOperation='source-atop';back.fillStyle=lining;back.fillRect(0,0,96,96);
  if(i===4||i===9||i===11||i===7){
   const edge=i===4?22:i===7?29:i===9?64:30;
   if(i===9||i===11&&side<0)back.clearRect(edge,0,96-edge,i===9?55:58);
   else back.clearRect(0,0,edge,96);
   if(i===4)back.clearRect(15,76,18,20)
  }
  back.restore();
  return {x,y,side,part:c.canvas}
 });
 const [top,left,mid,right]=feet;
 const shoes=make(96,96);shoes.drawImage(back.canvas,0,0);
 back.clearRect(left,top,right-left,96-top);
 const head=make(96,96);head.drawImage(back.canvas,0,0,96,neck,0,0,96,neck);
 back.clearRect(0,0,96,neck-2);
 const result={eyes,neck,feet,head:head.canvas,body:back.canvas,arms,shoes:shoes.canvas};
 sheets.set(i,result);return result
}
function eyelids(c,face,i,half){
 const ink='#2b1c40',skin=i===10?'#ffded0':'#ffe2d6';
 for(let k of [0,2]){
  if(i===10&&k===0)continue;
  const x=face.eyes[k],y=face.eyes[k+1],dir=k===0?1:-1;
  c.save();c.translate(x,y);c.scale(dir,1);
  c.fillStyle=skin;c.fillRect(-4,-2,8,half?3:6);c.fillRect(-3,-3,6,1);
  if(!half){c.fillRect(-3,4,6,1);c.fillRect(-5,-2,1,4)}
  c.fillStyle=ink;
  if(half)c.fillRect(-4,-1,8,2);
  else {c.fillRect(-4,0,2,2);c.fillRect(-2,1,5,2);c.fillRect(3,0,1,2);c.fillRect(-5,-1,2,2)}
  c.restore()
 }
}
function gesture(h,j,i,q,stride){
 const d=h.d,side=j.side,near=!side||side===d,active=near?1:.36;
 const u=q?.u??-1,signal=h.wave,draw=h.reach*(1-.6*signal);
 let x=-d*active*(2.4*draw+1.6*signal),y=active*(2.2*draw-4.1*signal),angle=side*.15*signal;
 if(h.walking){y-=Math.abs(stride)*1.4;x+=stride*side*1.2}
 if(h.offer){x-=d*2*h.offer;y+=h.offer*2}
 if(!q)return [x,y,angle];
 const beat=(s,e)=>pulse(u,s,e);
 switch(i){
  case 0:y+=beat(.4,.65)*3;x-=beat(.28,.73)*2;break;
  case 1:y-=3.5*beat(.2,.63);angle=-.14*beat(.25,.48);break;
  case 2:angle+=.32*side*beat(.23,.66);break;
  case 3:angle+=side*(.32*beat(.33,.5)+.32*beat(.52,.69));y+=3*q.beat;break;
  case 4:angle=.14*beat(.18,.35)-.115*beat(.36,.51)+.09*beat(.7,.82);y-=3*beat(.2,.4);break;
  case 5:y+=1.6*q.tip;angle=-.1*h.tip;break;
  case 6:y+=beat(.6,.77)*3.4;angle=.12*beat(.37,.6);break;
  case 7:angle=.34*h.tip-.1*draw;y-=4*q.working;break;
  case 8:y-=4*beat(.24,.53);angle=.16*beat(.425,.77);break;
  case 9:angle=.19*beat(.36,.61)-.16*beat(.66,.81);y+=2*beat(.46,.67);break;
  case 10:x=beat(.32,.72)*1.8;y=-1.4*beat(.31,.45)+1.7*beat(.54,.65);angle=0;break;
  case 11:if(side<0){angle=-.29*beat(.25,.71);y-=5*beat(.25,.7)}break;
  case 12:x+=h.tip*2.6;break
 }
 return [x,y,angle]
}
function pose(h,a,t,l){
 const q=a.porch,u=q?.u??0,d=h.d;
 const wink=h.i===2&&h.appear>.98&&(h.wink||q&&u>.49&&u<.73||h.role==='visit'&&h.nod>.7||h.role==='receive'&&h.nod>.8);
 const i=wink?13:h.i,r=separate(i),c=stage;
 const step=h.walking?Math.sin(h.stride==null?TAU*2.5*(h.come+h.leave):h.stride*Math.PI/8):0;
 const bob=R(Math.abs(step)*2),bend=R(2*h.nod+2*h.reach)-bob;
 const soft=l.moving&&h.walk>.97?Math.round(Math.sin(t*TAU/4+i)):0;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,132,126);c.save();c.translate(18,15);
 // 两个鞋尖交替抬离地面，长裙随支撑脚侧移一格。
 const [top,left,mid,right]=r.feet;
 for(const foot of [0,1]){
  const x=foot?mid:left,w=(foot?right:mid)-x;
  const swing=step*(foot?1:-1),dy=R(Math.min(0,swing)*4);
  // 额外留三排裙摆压住鞋口，支撑脚始终着地。
  c.drawImage(r.shoes,x,top-3,w,99-top,x-R(d*swing*2),top+dy-3,w,99-top)
 }
 const lean=-d*R((h.reach+h.nod)*1.5)+R(step),bodyY=Math.min(0,bend);
 c.drawImage(r.body,R(lean*.5),bodyY);
 const headX=lean+R(clamp((h.look.x-h.x)/22,-1,1)*h.walk);
 const headY=R(bend+soft*.75+Math.abs(h.tip)*.85);
 c.save();c.translate(headX,headY);c.drawImage(r.head,0,0);
 const blink=(t+.372*i)%4;
 if(!wink&&l.moving&&(blink<.18||h.nod>.93))eyelids(c,r,i,blink>.13&&h.nod<=.93);
 c.restore();
 for(const j of r.arms){
  let [dx,dy,angle]=gesture(h,j,i,q,step);
  c.save();c.translate(j.x+R(dx+lean*.5),j.y+R(dy+bodyY+Math.max(0,bend)*.48));
  c.rotate(Math.round(angle*20)/20);c.drawImage(j.part,-j.x,-j.y);c.restore()
 }
 if(l.night>.19){
  c.globalCompositeOperation='source-atop';c.globalAlpha=.13*l.night;
  c.fillStyle='#242a62';c.fillRect(-18,-15,132,126)
 }
 c.restore();return c.canvas
}
function paint(p,f,h,t,l){
 const {g}=p,{x,y,b}=h;
 if(h.appear<.004)return;
 const a=f.homes[h.i],tile=pose(h,a,t,l);
 // 跨过门槛时先在门框里露出脸。离开门框后才投下完整的脚底阴影。
 const reveal=go(h.appear,0,.98);
 const k=Math.round((10+14*reveal)*(h.scale||1))/24;
 const cx=R(x*scale)/scale,base=R(y*scale)/scale,cy=base-(h.jump||0);
 g.save();
 if(reveal<1){
  g.globalAlpha=go(h.appear,.005,.36);
  const rad=7+26*reveal,up=15+38*reveal;
  g.beginPath();g.rect(cx-rad,cy-up,rad*2,up+7);g.clip()
 }
 p.oval(cx,base+.5,Math.max(3,R((11.3+Math.min(h.walk,1))*k)),2,'#10132c94');
 const sit=h.role==='friend'?Math.round(4*h.sit):0;
 if(sit){g.beginPath();g.rect(cx-34,cy-58,68,59);g.clip()}
 g.drawImage(tile,cx-33*k,cy-52.5*k+sit,66*k,63*k);
 if(h.fire)Y.friends.firelight(g,h.fire,tile,cx-33*k,cy-52.5*k+sit,66*k,63*k,t);
 if(f.targets&&h.appear>.48)Y.friends.mark(f,'owner',h,()=>pose(h,a,t,l),cx-33*k,cy-52.5*k+sit,66*k,63*k,cy+1,reveal);
 g.restore()
}
function compose(list,p,w,f,t,l,prefs){
 for(const h of f.hosts){
  const z=h.role==='friend'?h.y+.2:Math.max(h.b.y+.6,h.y);
  list.push([z,()=>paint(p,f,h,t,l)]);
  if(h.appear>.75)list.push([Math.max(h.b.y+16,z+.3),()=>O.accents?.(p,f,h,t,l)])
 }
}
Object.assign(O,{compose,rig,file,pic});
})();
