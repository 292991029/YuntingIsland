/* 三段旧街不占地面宅基地。先给瀑布和回礼双窗留地方，再沿真实南岸找吊点。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,A=Y.year,T=Y.terrain,{R,clamp}=S;
const center=[74,185,574];
function place(z){
 const v=z.field?.b.year,sites=z.piers=[];z.arcades=[];
 if(!v?.piers.length)return;
 const [fx,fy,fr]=z.falls,bx=z.bay.x;
 for(const [i,p] of v.piers.entries()){
  let best=null;
  // 顶端和托板都以整数像素对齐。水口过宽时，最后一间可以靠在西岸。
  for(let x=45;x<=595;x++){
   const water=Math.abs(fx-x)-fr-49,window=Math.abs(bx-x)-118;
   const peer=Math.min(240,...sites.map(s=>Math.abs(x-s.x)-91));
   const peak=Math.max(z.foot(x-31),z.foot(x-17),z.foot(x),z.foot(x+17),z.foot(x+31));
   const top=Math.max(peak,...z.wonders.filter(s=>Math.abs(s.x-x)<s.rx+35).map(s=>s.y+7));
   const edges=[z.foot(x-30),z.foot(x+30)];
   const score=Math.abs(x-center[i])+Math.max(0,Math.abs(edges[0]-edges[1])-36)*.19
     +Math.max(0,-water,-window,-peer)*200+Math.max(0,top-391)*1.8;
   if(!best||score<best.score)best={x,y:clamp(top+65,376,452),score,water,window,peer,top,edges}
  }
  const {x,y,water,window,peer,top,edges}=best;
  sites.push({x,y,water,window,peer,top,edges,p,i,age:z.day-p.birth.day})
 }
 const reserved=[];
 for(const s of sites.filter(s=>s.p.rescue).sort((a,b)=>a.p.rescue.day-b.p.rescue.day)){
  const e=s.p.rescue,j=e.arch!=null&&!reserved.includes(e.arch)?e.arch:A.berth(z,e,reserved);
  const [x,y,w]=z.bridges[j];
  z.arcades.push({x,y,w,j,s,e});reserved.push(j)
 }
 if(v.parade.length){
  const right=bx-84,left=Math.max(124,...sites.filter(s=>s.x<right).map(s=>s.x+45));
  const end=clamp(Math.max(z.foot(right),z.foot(left))+55,410,422);
  z.track={left,right,end,a:z.foot(left),b:z.foot(right),car:v.parade.at(-1)}
 }
}
function wagon(z,t,hour=21){
 const tr=z.track;if(!tr)return null;
 const {left,right,end}=tr,w=right-left;
 const open=hour>=18||hour<6;
 const u=open?.5-.5*Math.cos(t*2*Math.PI/48):0;
 const rx=Math.min(29,R(w*.48)),x=R(left+rx+(w-2*rx)*u);
 const height=v=>end+R(8*Math.sin((v-left)*Math.PI/w));
 return {...tr,x,y:height(x),height,open}
}
const earlier=T.decorate;
T.decorate=z=>{earlier(z);place(z)};
Object.assign(A,{place,wagon});
})();
