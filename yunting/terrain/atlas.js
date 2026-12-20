/* 同一张实地街图供地貌、桥、房屋、访客、门廊和命中检测使用。
   640 × 480 为逻辑画幅，岸线按列，水流按行，所有关键交点保持整数。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,T=Y.terrain,{R,F,clamp,hash}=S,{sum,mix,top,layers:L,stations:rows,order}=T;
const original=Y.buildings,cache=new WeakMap();
const lerp=(a,b,u)=>a+(b-a)*u;
function interp(a,x,step=0){
 const i=F(x),f=x-i;
 const t=lerp(f,clamp((f-.46)*12.5),step);
 return lerp(a[i],a[Math.min(i+1,a.length-1)],t)
}
 function stream(q,seed,weights,old=false,local=null){
  const phase=(hash(seed,701)%177)/27;
  const vec=(key,wt)=>L[0][key].map((_,index)=>sum(wt,t=>L[t][key][index]));
  const tide=(old?q.oldTide:q.tide)||0,pulse=(old?q.oldPulse:q.pulse)||0;
  const ctrl=vec('x',weights),width=vec('r',weights),a=[];
  if(local)for(const [j,[x,r]] of local.channel.entries()){ctrl[j]=x;width[j]=r}
  const meander=1-weights[1],bend=hash(seed,483)%9-4;
  for(let i=1,y=0;y<480;y++){
   while(i<rows.length-1&&y>rows[i])i++;
   let t=clamp((y-rows[i-1])/(rows[i]-rows[i-1]));
   const k=t*t*(3-2*t),u=t*.42+k*.58;
   const drift=meander*(1.9*Math.sin(.059*y+phase)+bend + 20*tide*Math.cos((y-61)*.011) + 8*pulse*Math.sin((y-71)*.044+phase));
   const x=lerp(ctrl[i-1],ctrl[i],u)+drift;
   const r=lerp(width[i-1],width[i],u);
   a.push([R(x),R(r)])
  }
  return a
 }
function shape(z,quick=false){
 const {memory:q,seed}=z,phase=(hash(seed,701)%177)/27;
 const field=z.field=Y.quarters?.field(z);
 const vec=(key,wt=q.land)=>L[0][key].map((_,index)=>sum(wt,t=>L[t][key][index]));
 const value=key=>sum(q.land,t=>L[t][key]);
 const step=value('step'),rough=value('rough'),north=vec('n'),south=vec('s');
 const n=z.n=new Int16Array(640),s=z.s=new Int16Array(640);
 // 各段裸露的崖壁保有自己的材质。用固定抽签次序，逐段让位给新手艺。
 const bands=Array.from({length:20},(_,i)=>{
  const k=((i*13+hash(seed,765)%20)%20+.5)/20;
  let mass=0;for(let j=0;j<8;j++)if((mass+=q.land[j])>k)return j;return 7
 });
 z.district=x=>bands[clamp(F(x/32),0,19)];
 z.drop=value('drop');z.rise=vec('rise');z.step=step;z.rough=rough;
 for(let x=0;x<640;x++){
  const d=clamp((x-8)/26,0,24);
  const curve=t=>R((rough+(q.pulse||0)*.71)*(1.8*Math.sin(x*.127+t)+1.25*Math.sin(x*.23-t)+.63*Math.cos(x*.53+t)));
  const lift=(1-step)*(q.tide||0)*14*Math.sin(x*.012-1.4);
  if(field){
   const [hi,c]=field.shore(d,0),[lo,k]=field.shore(d,1);
   n[x]=Math.max(19,R(hi+lift+c*Math.sin(phase+.24*x))+curve(phase));
   s[x]=Math.max(n[x]+2,R(lo+.8*lift+k*Math.sin(.34*x))+curve(phase+3))
  }else{
   n[x]=R(interp(north,d,step)+lift)+curve(phase);
   s[x]=Math.max(n[x]+2,R(interp(south,d,step)+.8*lift)+curve(phase+3))
  }
  // 西岬在最后 44 格逐级收束。修改真实岸线，让树、台阶、老铺和寻路共用同一组边界。
  if(x<52){
   const u=clamp((52-x)/44),span=s[x]-n[x]-2;
   const t=u*u*(2-u),a=t*(.39+.065*Math.sin(phase)),b=t*(.59-.065*Math.sin(phase));
   const ledge=s=>Math.max(0,Math.min(F(s),4*R(s/4)));
   n[x]+=ledge(span*a);
   s[x]-=ledge(span*b)
  }
 }
 // 上游位置和河床宽度有自己的记忆。新旧河床分开保留，给旧河滩留生长时间。
 const channel=z.channel=stream(q,seed,q.water,false,field);
 if(!quick)z.ancient=stream(q,seed,q.old,true);
 z.riverAt=y=>channel[clamp(R(y),0,479)];
 // 两个切口从侵蚀量推导，避免沿着锯齿形海岸搜交点时一跳十几格。
 const [northPier,,southPier]=piers(z);
 const first=Math.min(northPier[1]-13,R(field?.lips[0]??T.effect(q.land,[88,73,121,55,179,42,87,83])));
 const last=Math.max(southPier[1]+14,R(field?.lips[1]??T.effect(q.land,[324,333,295,287,369,375,328,346])));
 z.source=first;z.mouth=last;
 z.on=(x,y,pad=0)=>x>=8+pad&&x<=632-pad&&n[R(x)]+pad<=y&&y<=s[R(x)]-pad;
 z.dist=(x,y)=>{const [u,r]=z.riverAt(y);return Math.abs(x-u)-r};
 z.dry=(x,y,pad=0)=>z.on(x,y,pad)&&z.dist(x,y)>pad;
 z.shorePad=(cx,y0,y1,w,m=12)=>{
  for(let x=Math.max(8,F(cx-w-m));x<=Math.min(632,cx+w+m);x++){
   const t=clamp((Math.abs(cx-x)-w)/m),v=t*t*(3-2*t);
   if(y0<n[x])n[x]=R(lerp(y0,n[x],v));
   if(y1>s[x])s[x]=R(lerp(y1,s[x],v))
  }
 };
 z.target=vec('br',q.water);
 const [mx,mr]=channel[last];
 for(let y=first;y<=last;y++){
  const [x,r]=channel[y];
  z.shorePad(x,y-1,y+1,r+2,6)
 }
 for(const [y,coast] of [[first,n],[last,s]]){
  const [u,r]=channel[y];
  for(let i=-r-12;i<=r+12;i++){
   const a=u+i;coast[a]=R(lerp(y,coast[a],clamp((Math.abs(i)-r-2)/10)))
  }
 }
 z.falls=[mx,last,mr,Math.min(456-last,Math.max(52,R(z.drop*(.94+q.water[0]*.14))))];
 if(quick)return;
 // 河湾滩头、林中水道和上游可走的台阶共用三条等高线。
 z.ridges=z.rise.map((h,j)=>Array.from({length:640},(_,x)=>{
  const west=x<z.riverAt(149+j*74)[0],u=x/640,o=west?1:-1;
  const m=q.land;
  const swing=12*Math.sin(3.9*u+j*2+phase)+5*Math.sin(11*u+j);
  const y=[143,216,287][j]+(1-step)*(swing+8*o*Math.cos(8*u+j))* .5
    +m[0]*((x%152)*.112-9)+m[4]*(29*Math.sin(Math.PI*u)-9)
    +m[5]*(17*Math.cos(u*6.28)+3)+m[6]*13*Math.sin(17*u+j*4);
  const height=h*(1+.22*Math.sin(x*.044+j)+.13*Math.sin(x*.083));
  return field?field.shelf(x,j,y,height):[R(y),Math.max(2,R(height))]
 }));
}
function lots(z,grow=false){
 const {memory:q,seed}=z;
 const homes=z.buildings=original.map(b=>({...b}));
 for(const [i,id] of order.entries()){
  const b=homes[id],town=z.field?.plots[i]||q.town,jitter=(1-town[1])*(1.8+q.grain);
  b.bank=i%4<2?-1:1;
  b.x=sum(town,k=>L[k].plots[i][0])+jitter*((hash(seed,id,10)%15-7)/7);
  b.y=sum(town,k=>L[k].plots[i][1])+jitter*((hash(seed,id,11)%15-7)/7)+(1-town[1])*(q.tide||0)*9*Math.sin(b.x*.012-1.4)
 }
 // 岸线有先行权。沿坡滑动院落，在房前留够接人、递件和出门所需的整块干地。
 function constrain(b){
  const d=b.bank;
  b.y=clamp(b.y,b.i===13?136:83,335);
  let inside=-Infinity;
  const start=R(b.y)-15,end=R(b.y)+(b.i<13?28:16);
  for(let j=start;j<=end;j++){
   const [x,r]=z.channel[j];inside=Math.max(inside,x*d+r+(b.i===13?49:b.i<13?39:32))
  }
  for(const [m,h,width] of z.bridges){
   const rim=Math.max(b.y-b.w*.72-h,h-b.y-9,0);
   inside=Math.max(inside,m*d+width+b.w*.39+3-rim*.94)
  }
  b.x=clamp(d*Math.max(d*b.x,inside),53,587)
 }
 const prior=q.footings;
 if(!grow&&prior)for(const b of homes){b.x=prior[b.i][0];b.y=prior[b.i][1]}
 else for(let iter=0;iter<(prior?21:17);iter++){
  if(prior&&iter===17){
   // 水退之后不能一夜占满新河滩。优先在现有的街坊内逐日调整。
   for(const b of homes){
    const [x,y]=prior[b.i],dx=b.x-x,dy=b.y-y;
    const speed=Math.min(.34,4.65/Math.max(.001,Math.hypot(dx,dy)));
    b.x=x+speed*dx;b.y=y+speed*dy
   }
  }
  for(const a of homes)constrain(a);
  for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){
   const a=homes[i],b=homes[j];if(a.bank!==b.bank)continue;
   const dx=a.x-b.x,dy=a.y-b.y,wide=(a.i===13||b.i===13)?96:84;
   const lower=dy>0?a:b,high=lower.i===13?93:lower.i>=13?60:68;
   const ux=dx/wide,uy=dy/high,d2=ux**4+uy**4;
   if(d2>=1)continue;
   const dist=Math.max(.01,Math.sqrt(Math.sqrt(d2))),delta=(1-dist)*.605;
   const mx=dx*delta/dist,my=dy*delta/dist;
   a.x+=mx;a.y+=my;b.x-=mx;b.y-=my
  }
 }
 if(grow){
  for(const b of homes){
   if(prior){
    const [x,y]=prior[b.i],dx=b.x-x,dy=b.y-y;
    const k=Math.min(1,5.25/Math.max(.001,Math.hypot(dx,dy)));
    b.x=x+dx*k;b.y=y+dy*k
   }
   constrain(b);
  }
  // 限制步幅后，近水一侧可能无处可退。围绕屋顶留一圈退让地，
  // 允许先顺坡错开再换前后排，不能因两座屋同时赶路而穿过门厅。
  for(let run=0;run<10;run++){
   let bumped=false;
   for(let i=0;i<homes.length;i++)for(let j=i+1;j<homes.length;j++){
    const a=homes[i],b=homes[j];if(a.bank!==b.bank)continue;
    const dx=a.x-b.x,dy=a.y-b.y;
    const width=.52*(a.w+b.w),height=1.05*(dy>0?a:b).w;
    const d4=(dx/width)**4+(dy/height)**4;
    if(d4>=.9999)continue;
    bumped=true;
    const delta=(1/Math.max(.01,Math.sqrt(Math.sqrt(d4)))-1)*.61;
    const moveX=clamp(delta*dx,-2.2,2.2),moveY=clamp(delta*dy,-1.45,1.45);
    a.x+=moveX;b.x-=moveX;a.y+=moveY;b.y-=moveY;
    constrain(a);constrain(b)
   }
   if(!bumped)break
  }
  q.footings=homes.map(b=>[R(b.x*64)/64,R(b.y*64)/64]);
 }
 for(const b of homes){
  constrain(b);const gate=b.i>=13,x=b.x=R(b.x),y=b.y=R(b.y);
  b.entry=[x,y+1];b.porch=[x+(gate?0:b.sign*13),y+(gate?12:17)];
  z.shorePad(x,y-(b.i===13?32:16),y+(gate?20:28),gate?b.w*.44:34,17);
 }
}
function settle(w,q){
 const z={seed:w.seed,memory:q};
 shape(z,true);crossings(z);lots(z,true);
 q.civic=T.reserve(z,q.civic);
 if(z.field){
  z.spots=q.civic;
  for(const [name,[x,y]] of Object.entries(z.spots))z.shorePad(x,y-4,y+5,name==='tower'?17:11,12);
  Y.quarters.streets(z);Y.quarters.foundations(z)
  Y.year?.dedicate?.(z)
 }
}
// 先在河上放桥，河工再把两处桥台的净空交给宅地求解，不能让屋檐遮住桥。
function piers(z){
 return [0,1,2].map(k=>{
  const y=R(sum(z.memory.water,j=>L[j].br[k])),[x,r]=z.channel[y];
  return [x,y,r+R(10+r*.13)]
 })
}
function crossings(z){
 const br=z.bridges=piers(z);
 for(const result of br){
  z.shorePad(result[0],result[1]-10,result[1]+13,result[2]+6,9)
 }
 z.lampPlaces=br.map(([x,y,r],i)=>[x+(i===2?-1:1)*(r-2),y-7]);
 const u=clamp((z.memory.fair||0)*1.26)*clamp((z.memory.water[5]-.29)/.58);
 const ry=R(22*u),rx=R(20*u),cy=R((br[1][1]+br[2][1])*.5+4);
 if(ry>1&&rx>1){
  const body={cy,ry,rx,n:cy-ry,s:cy+ry,rows:[]};
  for(let y=body.n;y<=body.s;y++){
   const t=(y-cy)/(ry+.1),[x,r]=z.channel[y];
   const cx=x+clamp(R((z.channel[cy][0]-x)*.5),-6,6);
   body.rows.push([cx,Math.max(1,Math.min(r-7-Math.abs(cx-x),R(rx*Math.sqrt(1-t*t))))])
  }
  z.islet=body
 }
 z.bar=(x,y,margin=0)=>{
  if(!z.islet)return false;
  const row=z.islet.rows[R(y)-z.islet.n];
  return !!row&&Math.abs(x-row[0])<=row[1]+margin
 };
 z.wet=(x,y)=>!z.bar(x,y)&&z.dist(x,y)<=0&&!br.some(([u,v,r])=>Math.abs(y-v)<=6&&Math.abs(x-u)<=r+1);
}
function coast(z){
 const shore=[];
 for(let x=8;x<=632;x++)shore.push(x,z.n[x]);
 for(let x=632;x>=8;x--)shore.push(x,z.s[x]);
 z.shore=shore;z.foot=x=>z.s[clamp(R(x),8,632)];
 const [fx,fy,fr]=z.falls;
 // 双窗始终挂在同一侧岩壁，河口经过中央线时只会把它缓慢向外推。
 const bx=R(clamp(Math.max(435,fx+fr+99),118,535));
 const front=Math.max(z.foot(bx-28),z.foot(bx+28),z.foot(bx));
 z.bay={x:bx,y:clamp(front+52,375,432),w:136,h:54}
}
function map(w){
 const old=cache.get(w);
 if(old?.day===w.day&&w.terrainState?.relief===old.state)return old;
 const q=T.read(w);
 if(old?.day===w.day&&old.state===q)return old;
 const design=top(q.land),z={state:q,seed:w.seed,day:w.day,design,memory:{...q},
  id:[w.seed,w.day,...q.land.map(x=>R(x*10000)),...q.water.map(x=>R(x*10000)),...q.town.map(x=>R(x*10000)),R(q.grain*1000),R((q.tide||0)*1000),R((q.pulse||0)*1000),R((q.fair||0)*1000),...(q.footings||[]).flat().map(R)].join('.')};
 shape(z);crossings(z);lots(z);
 z.spots=q.civic||T.reserve(z,null);
 for(const [name,[x,y]] of Object.entries(z.spots))z.shorePad(x,y-4,y+5,name==='tower'?17:11,12);
 Y.quarters?.streets(z);Y.quarters?.plan(z);
 T.connect(z);coast(z);T.decorate(z);
 cache.set(w,z);return z
}
function activate(w){
 const z=map(w);
 if(Y.geo===z)return z;
 Y.geo=z;
 for(const key of ['buildings','shore','riverAt','bridges','lampPlaces','roads','junctions','route','lamps','forest','crowns','blooms','veins','foot','bay'])Y[key]=z[key];
 if(Y.bulbs)Y.bulbs.splice(0,Y.bulbs.length,...z.bulbs);
 return z
}
Object.assign(T,{map,activate,settle,release:w=>cache.delete(w)});
})();
