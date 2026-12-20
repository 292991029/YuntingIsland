/* 背景、岛体与灯是彼此独立的缓存。夜色叠在地表，保留窗灯颜色。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,{clamp,make,R,F,painter,color,TAU}=S;
function lightAt(w,h,prefs){
 const l=S.sunlight(h),cloud=['薄雾','云阴'].includes(w.weather)?.055:0;
 let night=clamp(.12+.86*l.night+.38*l.dusk+cloud);
 if(prefs.light===1)night=.16;if(prefs.light===2)night=.97;
 const dusk=prefs.light?0:l.dusk,dawn=prefs.light?0:l.dawn;
 return {night:R(night*96)/96,dawn:R(dawn*48)/48,dusk:R(dusk*48)/48};
}
function layout(width,height,prefs={}){
 const ratio=width/height,cap=clamp((prefs.size||100)/100,.55,1.12);
 const scale=Math.min(width/662,height/540)*cap;
 let W=R(width/scale),H=R(height/scale),position=(prefs.anchor||0);
 const mid=R((W-640)/2),pad=Math.max(0,Math.min(mid,46));
 const x=clamp(R([W-640-pad,mid,pad][position]+W*(prefs.offset||0)/100),Math.min(0,mid),Math.max(mid,W-640));
 const y=R(H*(prefs.study?.47:ratio<1?.56:.485)-227);
 // 天幕超宽或竖屏时限制生成负担，保证地平线在岛的背后。
 const factor=Math.max(1,W/1984,H/1116);
 const bw=R(W/factor),bh=R(H/factor);
 const px=clamp(x+531,Math.min(W*.72,W-115),W-88);
 return {width,height,w:W,h:H,scale,W:640,H:480,x,y,bw,bh,px:R(px/factor)};
}
function garden(p,G,day){
 const {g,oval,box,line,ri,pick}=p,[x,y]=Y.geo?.spots.garden||[478,241],n=G.length;
 oval(x-1,y,20,5,'#2c36484c');
 if(n<1){S.trunk(p,x,y,9,1);return}
 const h=14+Math.min(17,n);
 S.trunk(p,x,y,h,n<6?1:3);
 for(let [i,e] of G.entries()){
  let a=i*2.4,u=x+Math.sin(a)*Math.sqrt(i+1)*3.4,v=y-h*.56+Math.cos(a)*Math.sqrt(i+1)*2;
  if(i===n-1){u=x-1;v=y-h+.5}
  const c=Y.paint[e.style];oval(u,v,2,2,'#4b3050');oval(u,v-1,2,1,c);oval(u,v-1,1,2,c);box(u,v-1,1,1,'#fff0b0')
 }
 if(n>6){
  line(x-12,y-1,x-9,y-7,'#bf8542',2);line(x+12,y-1,x+10,y-7,'#bf8542',2);
  line(x-11,y-4,x-6,y-4,'#f7c171');line(x+5,y-4,x+11,y-4,'#f7c171')
 }
}
function scenery(){
 let key='',base,grade='',back,baseGeo;
 return (w,frame,l)=>{
  const gkey=[Y.geo?.id,w.style,w.seed,F((w.day-1)/6)%8,S.bio(w).soil.join(''),w.handwork.map(j=>j.level+7*j.art).join('.')].join('/');
  if(key!==gkey||baseGeo!==Y.geo){key=gkey;base=Y.land(w);baseGeo=Y.geo;grade=''}
  const last=frame.memory.garden.at(-1)?.id||'-';
  const key2=[l.night,l.dawn,l.dusk,last].join('/');
  if(key2!==grade){
   grade=key2;
   const g=make(640,480),p=painter(g,1245);
   g.drawImage(base,0,0);
   garden(p,frame.memory.garden,w.day);
   g.globalCompositeOperation='source-atop';
   // 从东北向西南的五档月色。色带在同一张遮罩内相接，边界没有双重叠色。
   const tones=['#41588d','#304675','#21355d','#192850','#101836'];
   for(let i=0;i<5;i++){
    const a=750-250*i,b=a-250;
    g.globalAlpha=.11+(.37+i*.051)*l.night;
    p.poly([a,0,b,0,b+480,480,a+480,480],tones[i])
   }
   g.globalAlpha=.11*l.dusk+.08*l.dawn;p.box(0,0,640,480,'#ec8463');
   g.globalAlpha=1;g.globalCompositeOperation='source-over';

   g.globalAlpha=1;
   back=g.canvas
  }
  return back
 }
}
Object.assign(Y,{lightAt,layout,scenery});
})();
