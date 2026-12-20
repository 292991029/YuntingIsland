/* 旧铺复工时，两家也为当时选中的桥装一次新桥栏。
   柱头和背拱用接手街区的建法，正中的小样来自原来的旧铺。路面、水道都保持净空。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,Q=Y.quarters,A=Y.year,{R,TAU,color,clamp}=S;
const {ink,dusk,mah,timber,brass,gold,cream,milk,teal,ice,blue,surf,scarlet,coral,violet,iris,rose,leaf,moss,lime,hues,
 shift,gear,stud,rod,star,lantern,chime,crystal}=A.art;
const titles=['折光桥','铜闸桥','书扇桥','双桅桥','琴弦桥','灯市桥','藤花桥'];
function arch(p,a,f,t,l){
 const {x,y,w,e}=a;
 const k=e.work,c=hues[k],n=l.night;
 const {g,box,poly,line,oval}=p;
 const width=Math.max(10,w-6);
 // 红灯笼投影追随弯道，在河岸与沙洲前断开。相位与 48 秒循环对齐。
 if(k===5&&n>.21){
  g.save();
  for(const d of [-1,1])for(let j=0;j<7;j++){
   const v=y+12+j*2;
   if(v>Y.geo.mouth||Y.bridges.some(([,b])=>Math.abs(v-b)<11))continue;
   const [u,r]=Y.riverAt(v),pulse=Y.sin(t,6,.23*j+.16*d);
   const m=u+R(d*Math.min(width-3,r*.56)+1.55*pulse);
   if(r<6||Y.geo.bar(m,v,3))continue;
   const half=R(Math.min(3,r-2-Math.abs(m-u),1.8+pulse));
   if(half<0)continue;
   g.globalAlpha=clamp((n-.18)*1.22)*(.94-.091*j);
   box(m-half,v,half*2+1,1,j%3?'#f16b57':'#ffac6c');
   if(j%3===0&&half)box(m,v,1,1,'#ffde9c')
  }
  g.restore()
 }
 const near=f.guests.filter(m=>m.fade>.28&&Math.abs(m.x-x)<w+6&&Math.abs(m.y-y)<9);
 const guest=near[0],shine=guest?(1-Math.abs(guest.x-x)/(w+6)):.03;
 // 桥背上的小立柱从北侧栏板起，桥面上保留信使脚下的路。
 g.save();g.translate(x,y);g.globalAlpha=.96-.19*n;
 const points=[];
 for(let i=-width;i<=width;i++){
  const b=i/width,bend=1-b*b;
  const h=R([-14-bend*10,-15-6*(Math.abs(b)<.52),-12-15*(1-Math.abs(b)),-26+12*bend,-12-14*bend,-19-6*(1-Math.abs(b)),-20+6*Math.cos(2*Math.PI*b)][k]);
  points.push(h);
  box(i,h-1,1,4,ink);box(i,h,1,2,color(c,mah,.27));box(i,h,1,1,c);
  if((i+width)%6===0){
   box(i,h+2,2,-9-h,dusk);box(i,h+2,1,-10-h,brass);
   if(k===0||k===4||k===2)box(i,h+2,1,-11-h,c)
  }
  if(k===5&&((i+width)%8)<4)box(i,h-2,1,2,scarlet);
  if(k===2&&i%4)box(i,h+2,1,4,cream)
 }
 for(const d of [-1,1]){
  const u=d*width;
  rod(p,u,-9,u,-24,c);box(u-3,-11,7,3,ink);box(u-2,-11,5,1,gold);
  if(k===0){
   crystal(p,u,-12,5,20,ice);crystal(p,u-7*d,-11,3,13,violet)
  }else if(k===1){
   box(u-3,-26,7,15,timber);gear(p,u,-20,6,t*TAU/24*d,gold)
  }else if(k===2){
   poly([u,-13,u-d*6,-27,u+d*4,-24,u+d*6,-20],cream);
   line(u-d*6,-27,u+d*5,-23,scarlet,2);line(u,-23,u,-14,rose);stud(p,u,-15,rose)
  }else if(k===3){
   rod(p,u,-8,u,-36,cream);const j=u-d*Math.min(13,width-3);
   poly([u,-36,j,-19,u,-15],ink);poly([u-d,-32,j+d,-20,u-d,-17],ice);
   poly([u-d,-27,j+d,-20,u-d,-21],blue);
   poly([u,-37,u+9,-35+R(Y.sin(t,12)),u,-32],coral)
  }else if(k===4){
   for(let j=0;j<3;j++){
    const v=u-d*j*5,h=[22,17,12][j];
    box(v-2,-11-h,5,h+1,ink);box(v-1,-10-h,3,h-1,j%2?violet:gold);box(v,-9-h,1,h-4,cream);
    box(v-1,-8-h,3,2,mah)
   }
  }else if(k===5){
   rod(p,u-d*6,-24,u+d*5,-29,scarlet);lantern(p,u,-20,n*.75,scarlet);
   if(width>19)lantern(p,u-d*10,-16,n*.64,brass)
  }else{
   for(let j=0;j<5;j++){
    const v=u-d*R(4*Math.sin(j)),h=-13-j*3;oval(v,h,5,4,moss);oval(v-1,h-1,3,3,leaf);
    if(j%2===1)box(v-2,h-3,3,3,rose)
   }
  }
 }
 const pivot=points[width]-1;
 oval(0,pivot,8,8,ink);p.ring(0,pivot,7,7,brass);Y.renderGift(g,A.item(e.key),0,pivot,13);
 rod(p,-width,-9,width,-9,brass);box(-width,-8,width*2+1,1,dusk);
 for(let i=-width+4;i<width;i+=6){
  const bright=guest?clamp(1-Math.abs(i+x-guest.x)/11):0;
  box(i-1,-10,3,3,ink);box(i,-10,2,2,bright>.2?milk:c);
  if(bright)p.halo(i,-10,8,c,.69*bright)
 }
 p.halo(0,pivot,16,c,(.1+.16*n+.3*shine));g.restore()
}
Object.assign(A,{arch,titles})
})();
