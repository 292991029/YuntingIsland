/* 合作的实物留在收货街区。前三件试装，八件展开，十六件完工。
   所有变化从过夜的发货记录取数，画面只读这些数。 */
(()=>{
'use strict';
const S=Silicon,Q=Yunting.quarters,{TAU,R}=S;
const deep='#24203b',red='#e75052',cream='#fff4bd',flax='#e4af6a',peach='#ffb2a2';
const jade='#94fae9',aqua='#4dbeca',blue='#38658d',violet='#bc8ee5',paper='#fff7dc',ink='#705468';
const oldPresent=S.present,mail=new Map();
S.present=id=>{
 if(!['gear','conch','sail'].includes(id))return oldPresent(id);
 if(mail.has(id))return mail.get(id);
 const g=S.make(24,24),p=S.painter(g),{oval,line,box,poly}=p;
 if(id==='gear'){
  for(let n=0;n<8;n++){
   const a=n*TAU/8,x=10+R(9*Math.cos(a)),y=10+R(9*Math.sin(a));
   box(x-1,y-1,6,6,deep);box(x,y,4,4,flax)
  }
  oval(12,12,9,9,deep);oval(12,12,8,8,'#d5743d');oval(12,11,7,7,flax);
  oval(12,12,5,5,deep);oval(12,12,3,3,aqua);oval(12,12,2,2,deep);box(6,7,4,1,paper)
 }else if(id==='sail'){
  line(6,2,6,22,deep,3);line(6,3,6,21,flax);poly([7,1,22,18,7,18],deep);
  poly([7,4,20,17,7,17],paper);poly([7,8,18,16,7,14],jade);box(7,11,4,2,red);
  box(3,18,18,4,deep);box(4,19,16,2,aqua)
 }else{
  poly([1,15,11,3,20,4,22,13,18,20,4,21],deep);
  poly([2,15,12,4,19,5,21,12,17,19,5,20],peach);oval(14,11,7,7,deep);
  oval(14,11,6,6,cream);oval(14,11,4,4,'#bb6057');oval(13,11,3,3,peach);
  oval(14,11,2,2,paper);line(5,17,13,17,paper);line(8,18,18,19,flax)
 }
 mail.set(id,g.canvas);return g.canvas
};
function wind(p,a){
 const {poly,line,oval}=p,n=a.craft.wind;
 if(n===0)return;
 // 绞车的桨叶卡在铜炉的大轴上。
 for(let i=0;i<4;i++){
  const m=a.phase+TAU*i/4,dx=Math.cos(m),dy=Math.sin(m);
  const pt=(u,v)=>[R(dx*u-dy*v),R(dx*v+dy*u)];
  const sides=(l,v,r,h,c)=>poly([...pt(l,1),...pt(l,v),...pt(r,h),...pt(r,1)],c);
  const radius=12+n*2;
  line(0,0,...pt(radius,0),deep,2);line(0,0,...pt(radius,0),flax);
  sides(5,4,radius,8,deep);sides(6,3,radius-1,7,i%2===0?cream:jade);
  if(n>1)sides(radius-5,4,radius-3,6,i%2===0?red:aqua);
  if(n>2)line(...pt(6,2),...pt(radius-2,6),paper)
 }
 oval(0,0,4,4,deep);oval(0,0,3,3,flax);oval(0,-1,1,1,cream)
}
function paperBoat(p,a){
 const {poly,line,box}=p,m=a.craft.paper;
 if(m===0)return;
 // 纸帆上能读到书阁寄出的墨线、书签和红印。
 poly([-1,-47,19,-42,23,-23,0,-22],deep);
 poly([0,-45,18,-41,21,-24,0,-24],paper);
 poly([2,-26,14,-32,21,-24],flax);
 for(let i=0;i<3;i++)line(3,-41+3*i,13-i,-39+3*i,ink);
 box(15,-35,4,4,red);box(16,-34,2,2,cream);
 if(m>1){
  poly([-4,-43,-15,-48,-22,-25,-4,-23],deep);
  poly([-5,-41,-14,-46,-20,-26,-5,-25],cream);
  line(-7,-40,-15,-39,peach);line(-7,-36,-16,-35,ink);line(-7,-32,-14,-31,ink);
  box(-10,-45,3,18,red);
  poly([-10,-27,-10,-22,-7,-27],red)
 }
 if(m>2){
  poly([-25,-21,-1,-16,23,-21,10,-12,-11,-12],paper);
  poly([-25,-21,-10,-13,-4,-16],peach);poly([-3,-16,23,-21,10,-12],flax);
  line(-11,-12,9,-12,red);
  Q.pin(p,-3,-18,2,red,a.open)
 }
}
function crystals(p,a){
 const {poly,line,box,oval}=p,n=a.craft.glass;
 if(n===0)return;
 for(let i=-n;i<=n;i++){
  const x=i*5,y=-[30,36,44,39][Math.abs(i)]+(i>0?3:0);
  poly([x-3,y,x,y-7,x+3,y,x+2,-16,x-2,-16],deep);
  poly([x-2,y+1,x,y-5,x+2,y+1,x+1,-17,x-1,-17],i%2?aqua:jade);
  line(x,y-5,x-1,y+2,paper);line(x+1,y+1,x+1,-18,i%2?blue:violet);
  box(x-2,-19,4,2,cream)
 }
 if(n===3){
  for(let i=0;i<3;i++){
   const x=-10+10*i,y=R(-41-5*Math.sin(a.phase+TAU*i/3));
   p.halo(x,y,6,jade,.39);p.spark(x,y,2,cream)
  }
  Q.pin(p,0,-52,4,aqua,true)
 }
}
function coastalOrgan(p,a){
 const {poly,line,box}=p,m=a.craft.chime;
 if(!m)return;
 const count=m===1?1:2;
 for(const sign of [-1,1])for(let i=0;i<count;i++){
  const x=(19-i*6)*sign,y=-42+7*i;
  line(x,y+4,x,-14,deep,3);line(x,y+4,x,-15,jade,1);
  poly([x-4,y-6,x+4,y-6,x+2,y+5,x-2,y+5],deep);
  poly([x-3,y-5,x+3,y-5,x+1,y+4,x-1,y+4],i?jade:cream);
  box(x-3,y-6,7,2,aqua);box(x-2,y-4,4,2,blue)
 }
 if(m===3){
  line(-14,-15,-14,-4,blue);line(14,-15,14,-4,blue);
  for(let j=-17;j<=17;j++){
   const y=-13+R(1.4*Math.sin(a.phase*2+j*.5));
   box(j,y,1,5,blue);box(j,y,1,2,jade);box(j,y+2,1,1,paper)
  }
  for(const i of [-1,1]){
   const x=i*12,y=R(-49+3*Math.sin(a.phase+i));
   line(x,y,x,y-4,blue);p.oval(x-1,y,2,1,jade)
  }
 }
}
function sails(p,a){
 const n=a.craft.sail;
 if(!n||a.fair>=2||a.morning)return;
 const {poly,box,line,g}=p;
 for(let i=0;i<4;i++){
  const t=a.phase+i*TAU/4,x=R(Math.cos(t)*21),y=-36+R(Math.sin(t)*21);
  if(i>=n&&n!==3)continue;
  line(x,y+4,x,y-11,deep,2);line(x,y+4,x,y-11,cream);
  poly([x+1,y-9,x+7,y-1,x+1,y-1],deep);
  poly([x+1,y-8,x+6,y-2,x+1,y-2],i%2?jade:cream);
  if(n===3)poly([x-1,y-7,x-6,y-1,x-1,y-1],peach);
  poly([x-7,y+1,x+8,y+1,x+4,y+6,x-4,y+6],deep);
  box(x-5,y+2,11,2,aqua);box(x-3,y+4,7,1,jade)
 }
 Q.pin(p,0,-36,4,aqua,a.open)
}
Object.assign(Q,{wind,paperBoat,crystals,coastalOrgan,sails});
})();
