/* 天幕底色按尺寸、地貌和时刻缓存。叠层只有透明像素片与低频天象。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,{R,F,color,TAU,clamp,painter,make}=S,{phase,sin}=Y;
function saturn(p,x,y,r){
 const {box,oval,line}=p;
 const ring=front=>{
  let a;
  for(let j=0;j<=160;j++){
   const u=(j/160+(front?0:1))*Math.PI,dx=R(Math.cos(u)*r*1.79);
   const b=[x+dx,y+R(r*.37*Math.sin(u)-.34*dx)];
   if(a)line(...a,...b,front?'#e2bc91':'#826782',r>25?2:1);
   a=b
  }
 };
 ring(false);
 const ramp=['#634973','#925575','#c27177','#e7977d','#ffce94'];
 for(let j=-r;j<=r;j++){
  const n=F(Math.sqrt(r*r-j*j));
  for(let i=-n;i<=n;i++){
   const u=i/r,v=j/r,z=Math.sqrt(Math.max(0,1-u*u-v*v));
   const dot=.61*u-.64*v+.33*z,belt=R((v+.29*u+z*.12)*19);
   let c=clamp(.29+.57*dot+([2,3,-6,11].includes(belt)?.12:0));
   const q=(c*4),a=[0,2,3,1][(j&1)*2+(i&1)];
   const k=F(q)+Number((q%1)*4>a+.5);
   box(x+i,y+j,1,1,ramp[k])
  }
 }
 ring(true)
}
// 钟盘的圆弧由八分圆的整格采样拼成，不用描边抗锯齿。表针另画，每个岛上分钟走一格。
function dial(p,x,y,r,night){
 const {box,line,oval}=p;
 const rim=night?'#b29387':'#d99e79',edge=night?'#8a7381':'#bb7772';
 function rimAt(d,c){
  for(let u=0;u<=Math.ceil(d*.7072);u++){
   const v=R(Math.sqrt(Math.max(0,d*d-u*u)));
   for(const a of [-1,1])for(const b of [-1,1]){
    box(x+a*u,y+b*v,1,1,c);box(x+a*v,y+b*u,1,1,c)
   }
  }
 }
 const band=R(r*1.41);
 rimAt(band,edge);rimAt(band-3,rim);
 oval(x,y,r,r,edge);oval(x,y-1,r-1,r-1,night?'#b18482':'#e19372');
 oval(x,y-1,r-3,r-3,night?'#dac19c':'#ffd196');
 rimAt(r-5,night?'#d3ae90':'#f7c084');
 for(let j=0;j<48;j++){
  const a=TAU*j/48,u=Math.cos(a),v=Math.sin(a),mark=j%4===0;
  const lo=band-(mark?8:4),hi=band-1;
  if(!mark&&r<18)continue;
  line(x+R(lo*u),y+R(lo*v),x+R(hi*u),y+R(hi*v),mark?rim:edge);
  if(!(j%12))box(x+R(u*(band-2))-1,y+R(v*(band-2))-1,3,3,night?'#d3b295':'#efb482')
 }
}
function body(r,k,night){
 const x=r*3,y=r*2,g=make(6*r+1,4*r+1),p=painter(g,777+k),{box,oval,spark}=p;
 if(!k)saturn(p,x,y,r);
 else if(k===1)dial(p,x,y,r,night);
 else if(k===4){
  for(let j=-r;j<=r;j++){
   const d=F(Math.sqrt(r*r-j*j)),cut=R(.41*r-Math.sqrt(Math.max(0,(.9*r)**2-(j+.27*r)**2)));
   if(cut>-d)box(x-d,y+j,Math.min(2*d+1,cut+d),1,j>r*.48?'#e5bcca':'#ffe6ca')
  }
  spark(x+r*.49,y-2,r>19?2:1,'#ffeacd');spark(x+r*.9,y-r*.49,1,'#eed4ff');
  for(let i=1;i<18;i+=2)box(x+r*(.8-.085*i),y+r*(.52+.041*i),1,1,'#f8d9c6')
 }else if(k===2||k===6){
  const a=R(.76*r),cream=k===2?'#ffe4cd':'#ffedb5';
  oval(x,y,a,a,k===2?'#d4a1a2':'#e3b787');oval(x+1,y-1,a-1,a-1,cream);
  for(const [u,v,j] of [[-.47,.2,4],[-.23,.49,2],[.39,-.44,3]]){
   const size=Math.max(1,R(a*j/21));oval(x+u*a,y+v*a,size,.78*size,k===2?'#f4c9ba':'#f1d499')
  }
 }else S.skyMark(p,x,y,r,k,night);
 return g.canvas
}
function cloudBank(w,h,level,seed,night,depth){
 const g=make(w,depth),p=painter(g,seed),{ri,box,oval}=p;
 const pal=(night?[['#59628a','#394b71','#2c3d65','#24385a'],['#635a90','#454674','#313865','#212c54'],['#404773','#2a3357','#1a2448','#101937']]:
 [['#f7ced0','#d3aed4','#aa9acb','#807bae'],['#ffc6a3','#d391ac','#966f9a','#66588a'],['#947db6','#735f9d','#534b7d','#373561']])[level];
 // 周期高度场取云团上包络，填满下方，杜绝独立椭圆间的矩形缝。
 const tops=Array(w).fill(h*.56),r=R(h*.15);
 for(let x=0;x<w;x+=ri(12,33)){
  const y=R(h*(.45+.087*Math.sin(x/w*TAU*3)+.065*Math.cos(x/w*TAU*5)));
  for(let j=0;j<5;j++){
   const u=x+ri(-25,25),v=y+ri(-5,12),a=ri(11,18+r),b=ri(5,6+r);
   for(let i=-a;i<=a;i++){
    const q=(u+i+w)%w;
    tops[q]=Math.min(tops[q],v-b*Math.sqrt(1-(i/a)**2))
   }
  }
 }
 const fold=color(pal[3],pal[2],.29),shadow=color(pal[3],night?'#030c21':'#181536',.29);
 const unit=[1,2,3][level];
 const edge=x=>R(tops[F((x%w)/unit)*unit]/unit)*unit;
 for(let x=0;x<w;x++){
  const v=edge(x),d=edge(x+3)-v;
  const a=v+Math.max(0,1+d),b=a+R(3+2*Math.cos(x/w*TAU*9)),c=b+R(9+6*Math.sin(x/w*TAU*4));
  box(x,v,1,a-v,pal[0]);box(x,a,1,b-a,pal[1]);box(x,b,1,c-b,pal[2]);box(x,c,1,depth-c,pal[3]);
  // 较近的云墙下方保留一条色阶和两道低对比背光褶线。
  if(level===2){
   const f=R(h*(.584+.039*Math.cos(x/w*TAU*4)+.014*Math.sin(x/w*TAU*9)));
   const z=R(h*(.739+.082*Math.sin(x/w*TAU*3)+.032*Math.sin(x/w*TAU*6)));
   box(x,f,1,Math.max(0,4+R(5*Math.sin(x/w*TAU*4))),fold);
   box(x,z,1,depth-z,shadow)
  }
  if((x*31+seed)%53===0)box(x,c+6,ri(3,11),1,pal[2])
 }
 return g.canvas
}
function distant(night){
 const g=make(76,56),p=painter(g,286),{box,poly,oval,ri}=p;
 const dark=night?'#24294f':'#535484',light=night?'#394575':'#8c7ca3';
 for(let x=4;x<=72;x++){
  const h=R((1-Math.abs(x-38)/34)**.8*19)+ri(1,5);box(x,22,1,h,dark)
 }
 oval(38,22,34,3,light);
 for(let j of [17,23,51,57,61])poly([j-3,21,j,ri(7,16),j+4,21],dark);
 box(29,10,17,12,dark);poly([25,11,37,2,50,11],light);
 box(35,14,4,8,light);box(37,1,1,4,light);
 return g.canvas
}
function setup(L,w){
 const {bw:W,bh:H,px}=L,r=R(Math.min(H*.066,W*.053,41)),rng=S.random(w.seed+173);
 const y=Math.max(r+8,R(H*(W<H?.201:.164)));
 const starCount=Math.min(322,F(W*H/1280));
 const stars=[];
 for(let j=0;j<starCount;j++){
  const x=F(W*rng()),v=F(rng()**1.23*H*.58),s=rng();
  const star={x,y:v,s:s<.045?3:s<.135?2:1,tint:rng()<.18?'#ffe1aa':'#cfe8ff',a:.34+.47*rng(),id:j};
  stars.push(star)
 }
 const planets=[{x:px,y,k:w.style,r}];
 if(w.style===1){
  const size=R(r*.78),margin=R(size*1.46)+5;
  Object.assign(planets[0],{r:size,x:Math.min(W-margin,px+R(r*1.49)),y:Math.max(margin,R(y*.57))})
 }
 const air=S.bio(w).air;
 if(air!==w.style)planets.push({x:px-R(r*3.8),y:Math.max(20,y-R(1.31*r)),k:air,r:R(r*.45)});
 const banks=[0,1,2].map(i=>{
  const h=R(H*[.28,.37,.49][i]),y=R(H*[.405,.49,.568][i]),stride=Math.min(700,Math.max(370,R(W*.65)));
  return {y,w:stride,frames:[false,true].map(n=>cloudBank(stride,h,i,w.seed+71*i,n,H-y))}
 });
 const backgrounds=[false,true].map(n=>{
  const g=make(W,H),p=painter(g),pal=n?['#090f28','#15244c','#2a4168','#424c7c','#494578','#303658','#121b37','#091229']:S.tones[w.style];
  p.box(0,0,W,H,p.vgrad(0,H,pal));
  if(!n)p.box(0,0,W,H,p.vgrad(0,H*.64,['#4684ad47','#8bd3dc39','#ffedd12e','#f2ddb100']));
  for(let a of planets){
   const {x,y,r,k}=a;
   p.halo(x,y,r*1.6,k===4?'#bc95f6':'#ffc68a',k===1?.17:.34);
   g.drawImage(body(r,k,n),x-r*3,y-r*2)
  }
  return g.canvas
 });
 return {stars,banks,planets,backgrounds,far:[distant(false),distant(true)]}
}
function background(canvas){
 let sky=null,key='',grade='',refresh='';
 const fx=canvas.fx=canvas.isConnected?document.getElementById('skyFX'):document.createElement('canvas');
 const g=canvas.getContext('2d',{alpha:false}),q=fx.getContext('2d');
 return (w,L,l,prefs,t,count)=>{
  const {bw:W,bh:H,px}=L;
  const k=[W,H,px,w.seed,w.style,S.bio(w).air].join('/');
  if(k!==key){
   key=k;sky=setup(L,w);grade='';
   canvas.width=fx.width=W;canvas.height=fx.height=H;
   q.imageSmoothingEnabled=g.imageSmoothingEnabled=false;
   const p=painter(g),right=prefs.anchor===2;
   sky.wash=['#0d1739b2','#101b3a9d','#15233f74','#11193523','#13183100'];
   sky.air=p.vgrad(0,H*.87,['#26314e00','#667da957','#d2cdd9aa','#88668600']);
   sky.tints=[p.vgrad(H*.08,H*.68,['#86499b00','#d697be','#ffc39a','#ffe2ac00']),p.vgrad(H*.08,H*.75,['#82458900','#c3527a','#ff9050','#f1694500'])];
   sky.sides=[false,true].map(r=>{
    const v=g.createLinearGradient(r?W:0,0,r?0:W,0);
    sky.wash.forEach((a,i)=>v.addColorStop([0,.156,.24,.338,.445][i],a));return v
   })
  }
  const stamp=[l.night,l.dawn,l.dusk,w.weather,prefs.dim,prefs.anchor].join('/');
  if(grade!==stamp){
   grade=stamp;refresh='';
   const p=painter(g,71);
   g.globalAlpha=1;g.drawImage(sky.backgrounds[0],0,0);
   g.globalAlpha=l.night;g.drawImage(sky.backgrounds[1],0,0);
   if(l.dawn||l.dusk){g.globalAlpha=(l.dawn+l.dusk)*.72;p.box(0,0,W,H,sky.tints[l.dawn?0:1])}
   for(const a of sky.stars){
    if(a.id%7===0||a.a+l.night<.95||sky.planets.some(b=>Math.hypot(b.x-a.x,b.y-a.y)<b.r*(b.k===1?1.45:1)+2))continue;
    g.globalAlpha=R(a.a*4)*.25*l.night*(w.weather==='澄明'?1:w.weather==='薄雾'||w.weather==='云阴'?.48:.86);
    if(a.s===3)p.spark(a.x,a.y,1,a.tint);else p.box(a.x,a.y,a.s,a.s,a.tint)
   }
   if(w.weather==='薄雾'||w.weather==='微风'||w.weather==='云阴'){
    g.globalAlpha=w.weather==='薄雾'?.61:w.weather==='云阴'?.39:.16;p.box(0,0,W,H,sky.air)
   }
   g.globalAlpha=.085+(prefs.dim??8)*.005+(w.weather==='云阴'?.08:0);p.box(0,0,W,H,'#07112b');g.globalAlpha=1
  }
  const tick=[F(t*24),prefs.motion,prefs.drift,F((w.day-1)/6)%8,l.minute].join(':');
  if(refresh===tick){count.sky=sky.used;return}
  refresh=tick;
  q.clearRect(0,0,W,H);
  sky.used=count.sky=skyFX(painter(q),sky,W,H,w,l,t,prefs)
 }
}
function skyFX(p,data,W,H,w,l,t,prefs){
 const {box,oval,poly,line,g}=p,n=l.night,run=prefs.motion!==0,sparse=prefs.motion===2;
 const winter=F((w.day-1)/6)%8>=6,clear=w.weather==='澄明',cloud=w.weather==='云阴',strong=w.weather==='风起';
 let used=0;
 const seen=(x,y)=>data.planets.some(b=>Math.hypot(x-b.x,y-b.y)<b.r*(b.k===1?1.45:1)+2);
 for(const {x,y,k,r} of data.planets)if(k===1){
  const m=l.minute??0;
  g.globalAlpha=.82;
  for(const [period,u] of [[720,.48],[60,.72]]){
   const a=TAU*(m%period)/period;
   line(x,y,x+R(Math.sin(a)*u*r),y-R(Math.cos(a)*u*r),'#703f53',r>21?2:1)
  }
  box(x-1,y-1,3,3,'#be7456');box(x,y,1,1,'#ffe1a4')
 }
 if(n>.51){
  if(clear&&winter){
   for(let i=0;i<3;i++){
    const at=R(H*(.124+i*.028)),points=[];
    for(let j=0;j<=64;j++)points.push(R(W*j/64),at+R(H*(sin(t,24,j/43+i*.05)*.035+sin(t,48,j/22)*.021)));
    const tail=[];
    for(let j=points.length-2;j>=0;j-=2)tail.push(points[j],points[j+1]+R(5+11*(1+Math.sin(j*.09+i))));
    g.globalAlpha=[.12,.105,.08][i];poly([...points,...tail],['#64dfc2','#76bdff','#b492fa'][i]);used++
   }
  }
  for(const {x,y,id,tint,s} of data.stars){
   if(id%7||sparse&&id%5>2||seen(x,y))continue;
   const level=sin(t,[4,6,8][id%3],id*.6251);
   g.globalAlpha=(level>.74?.85:level<-.26?.31:.54)*(cloud?.48:.92);
   box(x,y,1,1,tint);if(level>.93&&s===3)p.spark(x,y,1,tint);used++
  }
  if(run&&n>.7&&(clear||w.weather==='晴')){
   const total=clear?4:1;
   for(let i=0;i<total;i++){
    const seed=S.hash(w.seed,i,781),u=(t%48-4-i*11-(seed%66)/10)/.65;
    if(u<=0||u>=1)continue;
    const x=R(W*(.18+(seed%45)/100)-u*35),y=R(H*(.044+((seed>>6)&15)*.007)+u*19);
    if(seen(x,y))continue;
    for(let j=9;j>=0;j--){
     g.globalAlpha=j>6?.14:j>2?.33:.69;
     box(x+j,y-R(j*.55),1,1,'#e3f8ff')
    }
    used++
   }
  }
  for(const {x,y,k,r} of data.planets){
   if(k===4){
    g.globalAlpha=sin(t,8)>.2?.047:.023;oval(x,y,1.29*r,1.29*r,'#eddfff')
   }else if(k===0){
    const a=TAU*phase(t,48,.61),u=R(r*1.91*Math.cos(a)),v=R(r*.57*Math.sin(a)-u*.34);
    if(Math.sin(a)>=0||u*u+v*v>r*r){
     g.globalAlpha=.75;box(x+u,y+v,2,2,'#e3d2b4');used++
    }
   }
   if(cloud){
    const dx=R(r*3.6*sin(t,48));
    for(let j=0;j<4;j++){
     g.globalAlpha=[.24,.4,.56,.35][j];oval(x+dx+(j-1)*r*.58,y+r*(.13-Math.sin(j*2)*.18),r*1.04,r*.44,'#272f53')
    }
    used++
   }
  }
 }
 const night=clamp((l.night-.15)/.73);
 function bank(i){
  const row=data.banks[i],speed=strong?2:cloud?1.4:1;
  const offset=prefs.drift?-R(t*[.24,.5,.91][i]*speed)%row.w:R(sin(t,48,i*.125)*[3,4,6][i]*speed);
  for(let x=offset-row.w;x<W;x+=row.w){
   if(x+row.w<=0)continue;
   for(let j=0;j<2;j++){
    const a=(j?night:1-night)*[.37,.68,.93][i];
    if(a<.03)continue;g.globalAlpha=a;g.drawImage(row.frames[j],x,row.y)
   }
  }
 }
 bank(0);
 const right=prefs.anchor===2;
 const islandX=R(W*(right?.87:.131)),islandY=R(H*(W<H?.318:.397))+R(sin(t,12,.14));
 g.globalAlpha=.67*(1-night);g.drawImage(data.far[0],islandX-38,islandY);
 g.globalAlpha=.67*night;g.drawImage(data.far[1],islandX-38,islandY);
 bank(1);bank(2);
 if(run&&(l.dawn>.28||l.dusk>.28)){
  const u=(t%48-4)/39;
  if(u>0&&u<1)for(let i=0;i<(sparse?4:7);i++){
   const step=Math.ceil(i/2);
   const x=R((W+176)*(l.dawn?u:1-u)-74-step*11),y=R(H*(.25+.07*sin(t,48))+(i%2?-1:1)*step*4+sin(t,4,i*.17));
   g.globalAlpha=.84;const h=sin(t,2,i*.285)>0?1:-1;
   box(x,y,1,1,'#181c35');box(x-2,y+h,2,1,'#181c35');box(x+1,y+h,2,1,'#181c35');used++
  }
 }
 // 把图标留白置于所有云层和星光之上。翻转构图时跟随图标区。
 if(prefs.anchor!==1){
  g.globalAlpha=.98;box(0,0,W,H,data.sides[+right])
 }
 // 远处只有两扇小窗，不受图标区遮罩吞没，也不会随云闪烁。
 if(n>.32){
  g.globalAlpha=.64*clamp((n-.32)*2);
  box(islandX-7,islandY+14,1,2,'#ffc584');box(islandX+4,islandY+14,1,1,'#ffad65')
 }
 g.globalAlpha=1;
 return used
}
Object.assign(Y,{background,skyFX})
})();
