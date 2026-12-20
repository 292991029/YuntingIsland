/* 独立绘制纸、蜡封、水槽、毛线、镜头、算珠等可操作部件。 */
(()=>{
'use strict';
const Y=Yunting,P=Y.porch,S=Silicon,{TAU,R,clamp}=S,{go,pulse,span}=P;
const ink='#201d36',brown='#6b3c3e',wood='#ae5d39',honey='#dc9254',gold='#ffbe66',
  butter='#ffe1a0',paper='#fff6d9',rose='#ffabbb',red='#cc3949',green='#74af64',
  frost='#c3edf1',water='#529bc0',sky='#79cadd',plum='#a685d4',lav='#d6c1f2';
// 邮件、信使、彩窗和收件架共用同一幅小图。
const present=S.present,parcelCache=new Map();
function parcel(id){
 if(!['post','drum','organ','kite','sprout'].includes(id))return present(id);
 if(parcelCache.has(id))return parcelCache.get(id);
 const g=S.make(24,24),{box,line,oval,path,poly}=S.painter(g);
 if(id==='drum'){
  box(2,6,20,12,ink);oval(12,17,10,4,ink);oval(12,17,8,2,gold);
  box(3,8,18,9,red);box(4,9,3,7,'#fe7553');box(17,10,3,7,'#972644');
  path([3,11,7,16,11,11,16,16,20,11],butter,2);
  oval(12,6,10,4,ink);oval(12,7,9,3,gold);oval(12,6,9,2,paper);box(5,6,3,1,butter)
 }else if(id==='organ'){
  box(1,4,22,16,ink);box(2,5,20,13,'#62456a');box(3,5,18,1,lav);
  for(let j=0;j<7;j++){
   box(2+j*3,12,2,6,paper);if(j!==2&&j!==6)box(3+j*3,11,2,4,ink);
  }
  box(10,7,4,2,gold);box(3,18,18,1,plum)
 }else if(id==='kite'){
  path([12,14,14,18,10,20,11,23],ink,2);path([12,14,14,18,10,20,11,23],butter);
  poly([12,0,22,7,12,19,2,7],ink);
  poly([12,2,20,7,12,17,4,7],frost);
  poly([13,3,20,7,13,7],rose);poly([4,8,11,8,11,16],water);
  path([5,7,19,7],brown);line(12,2,12,16,brown);
  box(7,18,4,3,red);box(12,19,4,2,rose)
 }else if(id==='sprout'){
  box(5,15,14,8,ink);box(6,16,12,6,wood);box(7,16,3,5,honey);
  box(3,13,18,5,ink);box(4,14,16,3,honey);box(4,14,16,1,gold);
  line(11,12,12,5,ink,3);line(12,12,13,6,green);
  oval(8,11,5,3,ink);oval(8,11,4,2,green);oval(16,11,4,2,ink);oval(16,11,3,1,'#9cd580');
  for(const n of [-1,1]){
   oval(12+3*n,5,2,2,rose);oval(12,5+3*n,2,2,paper);
  }
  oval(12,5,2,2,gold);box(11,4,2,1,paper);
  box(5,18,14,1,rose);box(14,17,2,3,'#e5759b');box(17,17,3,3,rose);box(16,18,1,3,paper)
 }else{
  box(1,4,22,16,ink);box(2,5,20,14,paper);box(2,17,20,2,butter);
  path([2,17,11,10,21,17],honey);poly([2,5,22,5,12,14],butter);
  path([2,5,12,13,21,5],wood);oval(12,13,3,3,'#922940');oval(12,12,2,2,red);
  box(11,11,2,1,rose);box(16,7,5,1,rose);box(18,5,1,5,paper);box(18,7,1,1,gold)
 }
 parcelCache.set(id,g.canvas);return g.canvas
}
S.present=parcel;
function door(p,q,l){
 const {box,oval,g,line,poly}=p,{u,d,b,stance}=q,x=b.x,y=b.y;
 const h=R(stance.door*6);if(!h)return;
 const light=l.night*.46+.35;
 box(x-h-1,y-16,(h+1)*2,17,ink);box(x-h,y-15,h*2,16,brown);
 box(x-h,y-15,h*2,11,'#a4573b');box(x-h,y-15,h*2,7,'#d18040');
 box(x-h,y-15,h*2,2,'#ffbe61');
 if(h>=4){
  box(x-h+1,y-13,h*2-2,1,'#6e3631');
  box(x-h+1,y-9,h*2-2,1,'#874330');
  for(let k=0;k<h-1;k++){
   const z=x-h+1+k*2;box(z,y-12+(k%2),1,3-(k%2),[butter,honey,'#ffde99'][k%3])
  }
  box(x-1,y-15,2,2,'#ffe8b5');box(x-2,y-14,4,1,gold)
 }
 for(let side of [-1,1]){
  const k=x+(h+1)*side;
  box(k-1,y-15,2,16,ink);box(k,y-14,1,14,honey);box(k-side,y-8,1,2,gold)
 }
 box(x-h-1,y,2*h+2,2,brown);box(x-h-1,y,2*h+2,1,butter);
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=light*.37;
 poly([x-h,y-1,x+h,y-1,x+11,y+12,x-12,y+12],'#e2a259');
 g.globalAlpha=light*.21;oval(x,y+5,11,4,'#e8a450');g.restore()
}
function beforePet(p,q,l){
 const {g,oval,box,line,poly}=p,{at,d,u,i,xx,yy}=q;
 const x=at.x,y=at.y;
 g.save();g.globalAlpha=q.strength;
 if(i===3){
  oval(x,y+1,14,3,'#13183184');box(x-14,y-5,28,8,ink);box(x-13,y-4,26,6,'#866049');
  box(x-12,y-4,24,4,'#297196');box(x-10,y-3,20,2,'#60bdd2');box(x-12,y,24,1,honey);
  for(let k=0;k<3;k++)box(x-10+k*8,y+1,3,1,brown)
 }else if(i===10){
  oval(xx,yy,11,4,ink);oval(xx,yy,10,3,brown);oval(xx,yy-2,10,3,honey);
  oval(xx,yy-4,9,3,'#603441')
 }else if(i!==2&&i!==7){
  oval(x-1,y+4,12,3,'#15233879');
  for(let dx of [-8,7]){box(x+dx,y-1,3,6,ink);box(x+dx+1,y,1,4,wood)}
  box(x-11,y-3,23,5,ink);box(x-10,y-2,21,3,brown);box(x-10,y-2,21,1,wood);
  box(x-10,y-4,21,2,honey);box(x-9,y-4,18,1,butter);box(x-6,y-1,2,1,gold)
 }
 g.restore()
}
function afterPet(p,q,l){
 const {g,box,oval,ring,path,poly,spark,line}=p,{i,d,u,at,xx,yy,hand,pad,tick}=q;
 const x=pad.x,y=pad.y-1,A=xx,B=yy+q.lean,k=q.t;
 const fade=go(u,.012,.081)*(1-go(u,.78,.873));
 const px=x+(hand.x-x)*(1-go(u,.055,.235)),py=y+(hand.y-y)*(1-go(u,.055,.235));
 const gift=(item,X,Yc,n)=>Y.renderGift(g,item,X,Yc,n);
 function bead(a,b,r,c){oval(a,b,r+1,r+1,ink);oval(a,b,r,r,c);box(a-1,b-1,1,1,paper)}
 function note(a,b,c){line(a,b,a,b-5,ink,2);box(a,b-5,3,2,c);box(a+1,b-4,3,1,c);oval(a-1,b,2,1,c)}
 function stamp(a,b){
  oval(a,b,3,2,'#742640');oval(a,b-1,2,2,red);box(a-1,b-2,2,1,'#ff9675')
 }
 function folded(a,b,f){
  box(a-8,b-4,17,10,ink);box(a-7,b-3,15,8,paper);box(a-7,b+4,15,1,butter);
  const peak=b-7+R(8*f);
  poly([a-7,b-3,a,peak,a+8,b-3],butter);
  path([a-7,b-3,a,peak,a+7,b-3],wood);box(a+4,b-2,2,2,'#70afa8')
 }
 g.save();g.globalAlpha=fade;
 if(i===0){
  folded(px,py,go(u,.22,.41));
  if(u>.345)stamp(px,py+1);
  // 一柄铜章跟着同一条尾巴走。印面从蜡上抬起，留下唯一一枚红印。
  const dip=span(u,.397,.71,.088),reach=span(u,.25,.842,.113);
  const ox=A+d*5,oy=B-3,tip=R(x-d*8*(1-reach)),base=R(y+1-6*(1-dip)+2*(1-reach)),v=base-6;
  const bend=R(ox+d*(5+3*reach));
  const pts=[[ox,oy],[ox+d*4,oy],[bend,oy-3],[bend,v+3],[tip-d*3,v-1],[tip,v]];
  const seg=(a,b,c,w)=>line(a[0]-w*.5,a[1]-w*.5,b[0]-w*.5,b[1]-w*.5,c,w);
  for(let j=0;j<pts.length-1;j++)seg(pts[j],pts[j+1],ink,4);
  for(let j=0;j<pts.length-1;j++)seg(pts[j],pts[j+1],j===1?plum:lav,2);
  box(tip-1,v-1,3,6,ink);box(tip,v+1,1,4,gold);
  oval(tip,base-1,4,2,ink);box(tip-3,base-2,7,2,honey);box(tip-2,base-2,4,1,butter);
  bead(tip,v-2,2,'#a95427');box(tip-2,v,6,2,ink);box(tip-2,v,5,1,lav);box(tip+1,v,1,1,paper);
  if(u>.675&&u<.755)spark(x+5,y-4,1,paper)
 }else if(i===1){
  const turn=go(u,.24,.48),z=px+R(7-14*turn);
  gift('book',px,py,21);
  poly([px,py-5,z,py-6-4*Math.sin(Math.PI*turn),z,py+3,px,py+5],paper);
  line(px,py-5,px,py+4,wood);
  const s=go(u,.36,.64),a=x+d*(5-4*s),b=y-14+13*s;
  if(u>.32){line(a,b,a-d*2,b+3,green);oval(a,b,3,1,rose);oval(a,b,1,2,'#e06c76');box(a,b,1,1,butter)}
  if(u>.48){bead(x-d*5,y+4,1,paper);bead(x-d*2,y+4,1,honey)}
 }else if(i===2){
  const a=x+d*R(7*Math.sin(k*TAU*1.5))*(1-go(u,.56,.8)),b=y+8-8*go(u,.48,.79);
  if(u>.21){gift('scope',x,y+3,17)}
  g.globalAlpha=.36*fade;line(q.b.x+11,q.b.y-33,a,b,butter);g.globalAlpha=fade;
  oval(a,b,5,2,'#ffe29854');spark(a,b,2,butter);box(a,b,1,1,paper)
 }else if(i===3){
  const s=go(u,.255,.41),sail=(go(u,.42,.55)+go(u,.58,.72))*.5;
  const U=px+d*(sail*14-7)*s,V=py+1+R(pulse(u,.42,.58)+pulse(u,.6,.74));
  gift('boat',U,V,15);
  for(let j=0;j<2;j++){
   const f=rng(u,j?.56:.384,j?.7:.54);
   if(f>0&&f<1){
    for(let z of [0,1])box(x+d*(-9+5*f+z*2),y+2-5*Math.sin(f*Math.PI)+z,1,2,frost)
   }
  }
  line(A+d*4,B-4,x-d*7,y+2-4*q.beat,ink,3);
  oval(x-d*7,y+2-4*q.beat,3,1,sky)
 }else if(i===4){
  box(px-6,py-5,13,9,ink);box(px-5,py-3,11,6,red);
  path([px-5,py-2,px-3,py+1,px,py-2,px+3,py+1,px+5,py-2],butter);
  oval(px,py-5,6,2,ink);oval(px,py-5,5,1,paper);box(px-5,py+2,11,1,gold);
  const drop=pulse(u,.21,.4);
  line(x+d*10,y-13,x+d*2,y-12+6*drop,ink,3);bead(x+d*2,y-12+6*drop,2,gold);
  for(let s of [-1,1]){
   const h=B-6-5*q.beat;
   if(q.beat>.08)poly([A+s*5,h,A+s*13,h-3,A+s*9,h+4],plum)
  }
  if(drop>.87||q.beat>.72){line(x-8,y-9,x-10,y-12,butter);line(x-5,y-10,x-6,y-14,gold)}
 }else if(i===5){
  box(px-9,py-9,19,13,ink);box(px-8,py-8,17,8,'#66466e');
  box(px-8,py-8,17,1,lav);
  for(let j=-3;j<=3;j++){
   const on=Math.abs(j-R(-2+4*k))<.1;
   box(px+j*2-1,py-3+(on?1:0),2,5,on?gold:paper);
   if(j!==-1&&j!==3)box(px+j*2,py-3,1,3,ink)
  }
  for(let j=0;j<3;j++){
   const z=rng(u,.22+j*.18,.45+j*.18);
   if(z>0&&z<1){g.globalAlpha=fade*Math.sin(z*Math.PI);note(x-5+j*5,y-7-z*11,j===2?gold:paper);g.globalAlpha=fade}
  }
  if(q.tip>.33){oval(A+8*d,B-14,3,4,butter);oval(A+9*d,B-15,2,3,'#55507c')}
 }else if(i===6){
  for(let j=0;j<3;j++){
   const a=go(u,.08+j*.14,.36+j*.14),X=x+(j-1)*7*(1-a),V=y-12+14*a-2*j;
   box(X-6,V-2,13,4,ink);box(X-5,V-1,11,2,paper);box(X+3,V-1,2,4,j===1?red:gold)
  }
  const b=go(u,.57,.7)-go(u,.7,.79);
  box(x-3,y-14+b*8,7,5,brown);box(x-2,y-14+b*8,5,3,red);
  if(u>.665)stamp(x,y-1)
 }else if(i===7){
  const open=go(u,.13,.34),wind=Math.sin(TAU*k*2)*3;
  let v=y-5-open*11,u2=x+wind*open+d*3,sx=A+d*6;
  path([sx,B-6,x+wind,y+1,u2,v],butter);
  if(u<.36){
   for(let j=-4;j<=4;j++){
    const theta=j*.23*open;line(u2,v+5,u2+10*Math.sin(theta),v+5-11*Math.cos(theta),j%2?sky:paper,2)
   }
  }else{gift('kite',u2,v,21);box(x+wind,y+1,3,4,red);box(x+wind+1,y+5,1,3,gold)}
  bead(sx,B-5,1,butter)
 }else if(i===8){
  const snap=go(u,.305,.39),close=go(u,.512,.6);
  box(px+1,py-4,10,8,ink);box(px+3,py-5,4,3,plum);
  oval(px+6,py,3,3,sky);oval(px+6,py,2,2,ink);box(px+5,py-1,1,1,paper);
  if(snap>0&&snap<1)spark(px+5,py-4,2,butter);
  let U=A+7*d,V=B-3;box(U-5,V-5,11,7,ink);box(U-4,V-2,8,1,paper);
  for(let j=0;j<=4;j++)box(U-5+2*j,V-7-(4-j)*(1-close),3,2,j%2?ink:paper);
  if(u>.6)gift('theatre',x,y-7*go(u,.6,.77),14)
 }else if(i===9){
  gift('oven',px,py-2,20);
  for(let j=0;j<2;j++){
   const crumb=go(u,.27+j*.15,.48+j*.15),out=j===0?go(u,.51,.768):0;
   const a=x+d*(-7*crumb+out*15),b=y-2+crumb*10-6*Math.sin(Math.PI*crumb)+out*3;
   oval(a,b,2,1,wood);box(a,b-1,2,2,gold);box(a,b-1,1,1,paper)
  }
 }else if(i===10){
  const unroll=go(u,.21,.67),u0=x-8*d+unroll*d*18;
  const v0=y-12+17*go(u,.03,.29)-2*pulse(u,.31,.56);
  const tying=go(u,.29,.65);
  gift('sprout',x,y-4,17);
  // 篮边的线是一根，从棉团耳朵一路接到花盆和线球。
  const earX=R(A+d*6),earY=R(B-18),spoolX=R(x-d*5);
  path([earX,earY,earX+d*5,earY+6,spoolX-d*4,y,spoolX,y+1,R(u0),R(v0)],'#973f65',2);
  path([earX,earY,earX+d*5,earY+6,spoolX-d*4,y,spoolX,y+1,R(u0),R(v0)],rose);
  ring(earX,earY,2,1,rose);box(earX,earY,1,1,paper);
  if(tying>0)line(x-d*5,y+2,x-5*d+10*d*tying,y+2,rose);
  const radius=R(4-2*tying);
  bead(u0,v0,radius,'#e386a3');
  ring(u0,v0,radius-.5,radius*.6,paper,.31);line(u0-1,v0-radius,u0+1,v0+radius-1,rose);
  box(A-10,B-5,21,7,ink);box(A-9,B-4,19,5,wood);
  for(let j=-8;j<=8;j+=3)box(A+j,B-4,2,5,honey);
  box(A-10,B-6,21,2,gold)
 }else if(i===11){
  const ar=span(u,.15,.75,.137),a=px+(A+d*8-px)*ar,b=py-6*ar;
  oval(a,b,5,4,ink);oval(a,b,4,3,'#f19b94');ring(a,b,3,2,butter,.18,0,Math.PI*1.5);
  for(let j of [0,1]){
   const v=rng(u,.25+j*.2,.49+j*.2);if(v>0&&v<1){
    g.globalAlpha=fade*Math.sin(Math.PI*v);ring(a,b,6+4*v,5+4*v,sky,0,-1.2,1.2);g.globalAlpha=fade
   }
  }
  if(u>.606){gift('honey',x+2,y-2,15);box(x+1,y-2,5,3,paper);box(x+2,y-1,4,1,red)}
 }else{
  const n=R(10*k);
  box(px-9,py-6,19,12,ink);box(px-8,py-5,17,10,brown);
  for(let row of [-1,1]){
   line(px-7,py+row*2,px+7,py+row*2,honey);
   for(let j=0;j<5;j++){
    const step=go(10*k,j+(row===1?5:0),j+1+(row===1?5:0));
    box(px-2+j*2-5*step,py+row*2-1,1,3,row===1?gold:paper)
   }
  }
  if(n===10){const s=go(u,.765,.845);box(A-6,B-6-6*s,12,3,red);box(A+4,B-6-6*s,2,5,'#eb5d67')}
 }
 // 工序末端把制作中的形状收束成同一件可交接道具。
 const seat=go(u,.774,.868);
 if(seat>0){
  const release=q.delivery?1-go(u,.954,.994):1-go(u,.896,1);
  g.globalAlpha=seat*release;gift(q.material,tick.x,tick.y,16)
 }
 g.restore()
}
function thanks(p,f,a,x,y){
 const {g,box,spark,line,oval}=p,dx=a.sign;
 const t=Y.ramp(f.part,.649,.806);
 const X=x-dx*9,V=y-18-t*9;
 g.save();g.globalAlpha=a.thanks;
 if(f.e.prop==='post'||f.e.prop==='sprout'){
  // 寄去花的那一天和回信到的那一天，认出同一朵小花。
  for(let k of [-1,1]){oval(X+k*2,V,2,1,rose);oval(X,V+k*2,1,2,paper)}
  oval(X,V,1,1,gold);
 }else if(['drum','organ','chime'].includes(f.e.prop)){
  line(X,V,X,V-5,butter);box(X,V-5,3,2,gold);oval(X-1,V,2,1,butter);
  if(t>.32){line(X+6,V+2,X+6,V-2,paper);oval(X+5,V+2,1,1,paper)}
 }else if(['boat','book','theatre'].includes(f.e.prop)){
  for(let j=0;j<3;j++){
   const u=X+7*Math.sin(TAU*t*.4+j*2.1),v=V+j*2-7*t;
   box(u,v,2,2,[frost,butter,rose][j])
  }
 }else{
  spark(X,V,2,gold);spark(X+4,V-4,1,paper)
 }
 g.restore()
}
const rng=Y.ramp;
Object.assign(P,{beforePet,afterPet,door,thanks});
})();
