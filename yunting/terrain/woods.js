/* 在同一个林位长出的本地物种。树干和冠幅服从实际净空，换季只换梢头。 */
(()=>{
'use strict';
const Y=Yunting,T=Y.terrain,S=Silicon,{R,F,color,hash,TAU}=S;
const ink='#1c223e',gold='#ffbe68',pale='#ffedbb';
function plant(p,w,a){
 const {x,y,h,kind,i}=a;
 let k=Y.geo.district(x,y);
 if(Y.geo.field){
  const home=Y.geo.buildings[Y.geo.owner(x,y)],cell=Y.geo.field.b.cells[Y.quarters.cellOf(home.i)];
  if(cell.age<=hash(Y.geo.seed,i,723)%10)k=cell.was
 }
 const winter=F((w.day-1)/12)%4===3,summer=F((w.day-1)/12)%4===1;
 if(x<35&&Y.geo.district(14)===1){a.native=true;return true}
 if(k===7||i%9===5&&k!==6&&k!==2){a.native=false;return false}
 a.native=true;
 const {oval,poly,line,box,path,ring,g}=p,r=R(h*.38),t=y-h,u=R(h*.22);
 const dark='#25314b',bark='#774346';
 const trunk=(tone='#784749')=>{
  line(x-2,y-2,x-1,t+6,ink,4);line(x,y-1,x+1,t+6,tone,2)
 };
 const cloud=(m,v,rx,ry,colors)=>{
  const [a,b,c,d]=colors;
  oval(m-1,v+1,rx+1,ry+1,ink);oval(m,v,rx,ry,a);
  oval(m+1,v-1,rx-1,ry-1,b);oval(m+1,v-ry*.36,rx*.79,ry*.51,c);
  box(m+1,v-ry+1,rx*.41,1,d);
  if(rx>=6){box(m-rx*.58,v-1,2,2,c);box(m+rx*.46,v-ry*.36,2,1,d)}
 };
 oval(x-2,y,r+3,3,'#1325408d');
 if(k===0){
  const c=i%4===0?1:0;
  if(i%3===0||h>23){
   Y.gem(p,x-4,y-1,h*.59,1-c);Y.gem(p,x+4,y,h*.73,c);
   Y.gem(p,x,y-2,h,c);
   if(h>26){line(x+1,t+1,x+1,t+5,'#defcf5');box(x,t+1,4,1,pale)}
  }else{
   poly([x-r,y-2,x-u,y-h*.7,x+2,t,x+r,y-5,x+1,y+1],dark);
   poly([x-r+2,y-3,x-u+1,y-h*.7,x+2,t+2,x,y-1],'#427497');
   poly([x+1,y-2,x+2,t+2,x+r-1,y-6],'#77baab');box(x+2,t+4,1,3,'#bef0c8')
  }
 }else if(k===1){
  // 排气塔、铜锅与蒸汽阀。烟囱顶不使用树梢风动。
  const fir=['#123449','#116061','#28977d','#91c994'];
  cloud(x-3,y-3,Math.max(4,r-1),4,fir);cloud(x+r-1,y-3,4,3,fir);
  if(i%4===0&&h>14){
   for(let j=0;j<3;j++){
    const u=R(r*(1-.2*j)),v=y-3-j*R(h*.2);
    poly([x-u,v,x-1,v-h*.52,x+u,v],ink);
    poly([x-u+2,v-1,x-1,v-h*.52+2,x+u-1,v-1],fir[1]);
    poly([x-1,v-h*.52+2,x+u-1,v-1,x+1,v-2],fir[2]);
    box(x-1,v-R(h*.52)+2,2,2,fir[3])
   }
   return true
  }
  if(h>17){
   for(const d of [-1,1]){
    const m=x+d*3,base=d===1?t:t+u;
    box(m-3,base,7,y-base,ink);box(m-2,base,5,y-base-1,'#85464a');
    box(m+1,base,1,y-base-1,'#d88c54');
    for(let v=base;v<y-3;v+=8){
     box(m-4,v,9,3,dark);box(m-3,v,7,2,'#b06547');box(m+2,v,1,1,gold)
    }
   }
   box(x-8,y-4,17,5,ink);box(x-7,y-4,15,2,'#d68d4f');box(x-2,y-3,4,3,'#5e3943')
  }else{
   cloud(x,y-h*.41,u+1,u+2,i%3?fir:['#623544','#a94d33','#dd8846','#ffe38a']);
   box(x-2,t+1,5,3,ink);box(x-1,t,3,2,gold)
  }
 }else if(k===2){
  trunk();
  const shade=i%3?['#95385b','#d75975','#f59896','#ffe6bb']:['#86476a','#be627c','#f4adba','#ffdebe'];
  for(const d of [-1,1]){
   const m=x+d*u,v=R(y-h*(d===-1?.51:.62));
   line(x-1,y-h*.26,m,v,bark,2);cloud(m,v,u,u*.79,shade);
   if(h>23&&d===1){line(m,v+u,m,v+u+7,ink);box(m-1,v+u+4,3,4,'#e65243');box(m,v+u+5,1,2,pale)}
  }
  cloud(x+1,t+u,u*1.27,u,shade);
  if(winter)box(x-3,t+1,6,2,'#ffefd5');
  box(x-r,y-1,2,1,'#ffc2af');box(x+r-1,y-3,2,1,'#ffc2af')
 }else if(k===3){
  const xm=x+(i%2?1:-1)*u*.6,v=t+u*.66;
  line(x-1,y-1,xm-1,v,'#343043',3);line(x+1,y-1,xm+1,v,'#be7447');
  for(const d of [-1,1]){
   for(const j of [0,1]){
    const dx=d*(r-j*2+2),dy=(j?1.8:.68)*u;
    const verts=[xm,v+2,xm+dx*.4,v-u*.79+j*5,xm+dx*.91,v-u*.3+j*5,xm+dx,v+dy,xm+dx*.61,v+j*5+1,xm,v+2];
    poly(verts,(j+i)%2?'#328278':'#49ad73');path(verts,'#225455');
    line(xm,v+1,xm+dx*.64,v+j*4-1,j?'#82c270':'#a8dc76')
   }
  }
  box(xm-2,v+2,4,3,bark);box(xm,v+2,2,1,gold)
 }else if(k===4){
  // 折扇状的银杏叶和琴弦。
  const a0=i%3?'#845498':'#435798',a1=i%3?'#d787cb':'#879dda';
  line(x-1,y,x-1,t+2,ink,3);line(x,y-1,x,t+2,'#edb384');
  for(const d of [-1,1])for(let j=0;j<3;j++){
   let xm=x+d*(j+1)*r/3,ym=t+j*.19*h;
   poly([x,y-3,xm-2,ym+3,xm,ym,xm+2,ym+3],a0);line(x,y-4,xm,ym+1,a1);box(xm-1,ym,3,2,iv(i+j))
  }
  function iv(j){return j%2?gold:'#ffe9ce'}
  oval(x,y-3,3,2,ink);box(x,y-4,2,2,gold)
 }else if(k===5){
  const juniper=['#13344a','#205267','#307b70','#85b685'];
  cloud(x+2,y-3,r,4,juniper);
  if(h>=23&&i%3!==0){
   line(x-1,y,x-1,t,ink,3);line(x+1,y,x+1,t,gold);
   const c=i%2?'#e6584e':'#4f98ad';
   poly([x+2,t+1,x+r,t+3,x+r-4,t+7,x+r,t+10,x+2,t+10],c);
   line(x+2,t+1,x+r,t+3,gold);box(x+4,t+5,3,2,pale);box(x-1,t-1,3,3,gold);
   cloud(x-2,y-5,5,4,juniper)
  }else{
   const red=i%3?['#9a3e53','#d05257','#f08a64','#ffcf7d']:['#76345b','#ad4763','#d96c79','#ffba99'];
   trunk();cloud(x,y-h*.64,r,r,i%2?red:juniper);
   box(x-3,y-h*.58,2,2,gold);box(x+2,y-h*.72,2,2,pale)
  }
 }else{
  const moss=['#22504a','#39764d','#77a74f','#ccdf77'],fir=['#15404b','#246559','#428962','#91c67e'];
  if(i%3===1){
   trunk('#725047');
   for(let j=2;j>=0;j--){
    const base=t+(2+j)*h*.22,tip=t+j*h*.14,s=r*(.58+.22*j);
    poly([x-s,base,x,tip-2,x+s,base,x,base+3],ink);poly([x-s+2,base-1,x,tip,x+s-1,base-1,x,base+1],fir[1]);
    poly([x,tip,x+s-2,base-1,x,base-2],fir[2]);line(x,tip,x+2,tip+3,winter?'#c7eae6':fir[3])
   }
  }else{
   trunk('#855143');
   for(const d of [-1,1])cloud(x+d*u,y-h*.49,u,u*.85,i%2?moss:fir);
   cloud(x,t+h*.27,h*.31,h*.27,i%2?fir:moss);
   if(i%5===0){box(x-1,y-4,3,4,'#f6c384');oval(x,y-5,3,2,'#da7342');box(x,y-6,1,1,pale)}
  }
 }
 return true
}
T.plant=plant;
})();
