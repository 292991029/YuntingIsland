/* 午后那张野餐毯铺在哪里，由当天的河道、坡脚、房屋和各家门口决定。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,F=Y.friends,T=Y.terrain;
const {hash,clamp}=S,hyp=Math.hypot;
const seats={
 2:[[-21,0],[21,0],[-14,21],[14,21]],
 3:[[0,-12],[-37,7],[37,7],[-16,18],[16,18]],
 4:[[-17,-11],[17,-11],[-37,15],[37,15],[-16,20],[16,20]]
};
const cache=new WeakMap();
const point=(x,y)=>({x,y}),xy=p=>[p.x,p.y],as=([x,y])=>point(x,y);
function dryLine(z,a,b,pad=0){
 const n=Math.ceil(hyp(b[0]-a[0],b[1]-a[1]))+1;
 for(let j=0;j<=n;j++){
  const k=j/n;
  if(!z.dry(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,pad))return false
 }
 return true
}
// 预先缓存一排可用的草地。同一地形多次回放不再做搜索，不另存一份地形。
function yard(z,i,size,bag){
 const id=i*10+size;if(bag.has(id))return bag.get(id);
 const b=z.buildings[i],small=size===2,ideal=[b.x,b.y+(small?14:27)];
 const points=seats[size],crowd=z.buildings;
 let answer=null,best=1e8;
 const radius=small?55:78;
 for(const k of [1,.87,.73,.6]){
  for(let dx=0;dx<=radius;dx+=6)for(const sign of (dx?[1,-1]:[1])){
   const x=ideal[0]+dx*sign;
   for(const dy of [0,-6,6,-12,12,-18,18,-24,24,-30,30,-38,38,-46,46,54,62]){
    const y=ideal[1]+dy,away=hyp(dx,dy),excess=away*(small?.94:.38)+(1-k)*172;
    if(excess>=best||y<49||!z.dry(x,y,3)||small&&dy < -7&&dx<45)continue;
    let loss=excess,ok=true;
    for(const s of z.wonders||[]){
     const dx=Math.abs(x-s.x),dy=y-s.y;
     if(dx<s.rx+(small?29:45)&&dy<16&&dy>-s.h-10)loss+=84
    }
    for(const [tag,[u,v]] of Object.entries(z.spots||{})){
     if(Math.abs(x-u)<(small?27:38)&&Math.abs(y-v+9)<(tag==='garden'?24:18))loss+=22
    }
    if(loss>=best)continue;
    const positions=points.map(([u,v])=>[x+Math.round(k*u),y+Math.round(k*v)]);
    for(let j=0;j<positions.length&&ok;j++){
     const [u,v]=positions[j],mini=j>=size;
     if(!z.dry(u,v,3)){ok=false;break}
     for(const h of crowd){
      const rx=(h.w*.4+(mini?9:13)),over=rx-Math.abs(u-h.x),front=v-h.y;
      if(!small&&front>=-3&&front<(mini?20:33))loss+=Math.max(0,(mini?13:21)-Math.abs(u-h.x))*(mini?1.1:2.25);
      if(over>0&&front<0&&front>-(h.w*.78+(mini?17:25))){
       loss+=Math.min(48,over*3)+18;
      }else if(over>0&&front>=0&&front<(mini?15:34)&&h.i!==i)loss+=.3*over;
      if(h.i!==i&&h.i<13){
       const gap=hyp(u-h.x+h.sign*18,v-h.y-13);
       if(gap<(mini?18:26))loss+=30-gap
      }
      if(loss>=best){ok=false;break}
     }
    }
    if(!ok||!positions.every(end=>dryLine(z,b.porch,end,1)))continue;
    best=loss;answer={i,x,y,k,positions,loss}
   }
  }
  if(answer&&best<130*(1-k)+17)break
 }
 bag.set(id,answer);return answer
}
function court(z,q,bag){
 const m=q.who.length,small=m===2;
 let place=yard(z,q.who[0],m,bag);
 if(!place||!small){
  let best=1e8;
  for(const i of [...q.who,...(place?[]:z.buildings.slice(0,13).map(b=>b.i))]){
   const pick=yard(z,i,m,bag);
   if(!pick)continue;
   const score=pick.loss+q.who.reduce((v,j)=>v+z.route(j,i).length,0)*.021+hash(z.seed,z.day,q.slot,i)%18;
   if(score<best){place=pick;best=score}
  }
 }
 if(!place)return null;
 const {x,y,i,k,positions}=place;
 const members=q.who.map((who,j)=>{
  const street=z.route(who,i),b=z.buildings[who];
  // 所有人从自己的门槛开始。最后一段在院内散开，放慢脚步给后面的小家伙让路。
  function turn(end){
   // 沿着街走到院边就分别入座，不必先在同一扇门上排队。
   const list=street.list;let cut=list.length-1;
   for(let k=cut-1;k>0;k--){
    const [u,v]=list[k];
    if(hyp(u-x,v-y)>57||hyp(u-end[0],v-end[1])>58)break;
    if(dryLine(z,list[k],end,2))cut=k
   }
   return [...list.slice(0,cut+1),end]
  }
  const walk=T.travel([[b.x,b.y],...turn(positions[j])]);
  const pet=j<2?T.travel(turn(positions[m+j])):null;
  return {who,j,b,walk,pet,street,seat:as(positions[j]),cushion:pet&&as(positions[m+j]),dist:street.length}
 });
 rendezvous(members,i);
 return {members,x,y,k,venue:i,positions,inner:q.who.length>2?.84:.93}
}
function rendezvous(members,venue){
 // 远路优先选时间。东道主先到，其他人错开街口和到达时间。只在初次看到这个场次时算一次。
 const order=members.slice().sort((u,v)=>v.walk.length-u.walk.length),placed=[];
 for(const [j,m] of order.entries()){
  const length=m.walk.length,house=m.who===venue;
  const preferred=house?.153:.281+.026*j;
  const trace=(start,arrive)=>{
   const pts=[];
   for(let k=0;k<=76;k++){
    const t=k*.005;
    pts.push(t<start?null:m.walk.sample(T.pace(clamp((t-start)/(arrive-start)))))
   }
   return pts
  };
  let best=Infinity,picked;
  for(const offset of [0,.030,-.032,.055,-.054,.085,-.083,.12,-.11,.151,.18]){
   const arrive=preferred+offset;if(arrive<.11||arrive>.379)continue;
   for(const late of [0,.031,-.031,.062,-.062,.10]){
    const start=Math.max(.018,arrive-Math.min(.275,.051+length/1200)+late);
    if(arrive-start<.044||arrive-start<Math.min(.205,length/2430))continue;
    let score=Math.abs(offset)*8+Math.abs(late)*5+Math.max(0,length/(arrive-start)-1700)*.002;
    if(score>=best)continue;
    const pts=trace(start,arrive);
    for(const other of placed){
     for(let k=0;k<pts.length;k++){
      const a=pts[k],b=other[k];
      if(!a||!b)continue;
      const dx=a.x-b.x,dy=a.y-b.y;
      if(Math.abs(dx)>31||Math.abs(dy)>32)continue;
      const square=dx*dx+dy*dy*.91;
      if(square<784)score+=(784-square)*.001;
      if(square<324)score+=8;
      if(square<160)score+=42;
      if(score>=best)break
     }
     if(score>=best)break
    }
    if(score<best){best=score;picked=pts;m.start=start;m.arrive=arrive}
   }
   if(best===0)break
  }
  if(!picked){m.start=.025;m.arrive=.35;picked=trace(m.start,m.arrive)}
  placed.push(picked)
 }
}
// 两个人相隔 38 格，前后两只小 dot 各隔 26 格。沿路每两格检查一次，
// 只共走一段四人实际站得开的路。巷子打弯、桥头折返时不能只比较里程。
function together(path){
 const n=path.length,step=Math.min(2,n/64),unit=Math.min(1,n/157);
 const edge=45*unit+2;
 let best,start;
 const at=d=>path.sample(d/n);
 for(let d=edge;d<=n-edge+step;d+=step){
  let safe=d<=n-edge;
  if(safe){
   const a=at(d-19*unit),b=at(d+19*unit),u=at(d-45*unit),v=at(d+45*unit);
   const gap=(a,b,min)=>hyp(a.x-b.x,a.y-b.y)<min;
   if(gap(a,b,23)||gap(a,u,15)||gap(b,v,15)||gap(u,v,16)||gap(a,v,18)||gap(b,u,18))safe=false
  }
  if(safe){start??=d;continue}
  if(start!=null){
   const end=d-step,score=end-start-.16*Math.abs(start+end-n);
   if(end-start>5&&(!best||score>best.score))best={lo:start/n,hi:end/n,unit,score};
   start=undefined
  }
 }
 return best
}
function walk(z,q){
 const [a,b]=q.who,duo=b!=null,base=z.buildings[a];
 let path,dest=b,joint;
 if(duo){
  path=z.route(a,b);
  joint=together(path);
  if(!joint||joint.score<58){
   let best=joint?.score??-1e8;
   for(let i=0;i<13;i++){
    if(i===a||i===b)continue;
    const s=z.route(a,i),t=z.route(i,b);
    const length=s.length+t.length;
    if(length<172||best>=0&&length>530)continue;
    const trial=T.travel([...s.list,...t.list]),span=together(trial);
    if(!span)continue;
    const score=Math.min(170,span.score)-.36*Math.abs(length-270)-Math.abs(s.length-t.length)*.15;
    if(score>best){path=trial;joint=span;best=score}
   }
  }
 }else{
  const options=z.buildings.slice(0,13).filter(h=>h.bank!==base.bank);
  const to=options.length?options:z.buildings.slice(0,13).filter(h=>h.i!==a);
  dest=to[hash(z.day,z.seed,a,q.slot)%to.length].i;
  path=z.route(a,dest)
 }
 const len=path.length;
 // 一只小dot先探路，另一只在队尾。两位屋主沿同一条路汇合，看完景再各自回家。
 let lo=.23,hi=.79;
 if(duo){
  lo=joint?.lo??.37;hi=joint?.hi??.63
 }else hi=Math.min(.9,Math.max(.67,310/len));
 const members=q.who.map((who,j)=>({who,j,b:z.buildings[who],pet:true}));
 return {path,members,duo,lo,hi,len,dest,unit:joint?.unit??Math.min(1,len/157),k:1,inner:.86,venue:a}
}
function routes(z,q){
 let bag=cache.get(z);if(!bag)cache.set(z,bag=new Map());
 const id=q.slot+'-'+q.kind+'-'+q.who.join();
 if(!bag.has(id))bag.set(id,q.kind==='walk'||q.kind==='duet'?walk(z,q):court(z,q,bag));
 return bag.get(id)
}
Object.assign(F,{routes,yard,dryLine});
})();
