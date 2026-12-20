/* 崖下的两扇彩窗是一幅留在墙上的画，跟随已经交接的真信。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,{make,painter,color}=S;
const bay={x:425,y:397,w:136,h:54};
function posted(w,f,mode=1){
 const mail=f.memory.archive;
 if(!mode||!mail.length)return null;
 if(mode>=3){
  const id=mode-3;
  return mail.find(e=>e.a===id||e.b===id)||f.memory.yards[id]||null
 }
 if(mode===2)return mail[0];
 return mail.find(e=>e.source?.prop==='theatre'&&w.day-e.day<=2)||mail.find(e=>e.returning)||mail[0]
}
const ink='#1c1c33',shadow='#14172a',brass='#aa6848',gold='#edb771',white='#f6d895';
const trim=['#9dd6e0','#eb8d54','#ba8ef2','#69beed','#e86a50','#afa3ef','#b795c7','#7790dc','#78c3b4','#ee8861','#e8c7a5','#da7d8d','#ef957f'];
function cameo(p,i,x,y,others){
 const {box,line,oval,ring,poly,g,halo}=p,c=trim[i];
 halo(x,y-2,30,c,.14);
 for(let [r,v] of [[20,ink],[18,brass],[17,'#392c42'],[15,'#152037'],[14,color('#192440',c,.26)]]){
  oval(x,y-2,r,r-1,v);box(x-r,y-3,r*2+1,16,v)
 }
 ring(x,y-2,18,17,gold,0,3.65,5.8);
 for(let d of [-1,1]){
  box(x+d*17-1,y-1,3,15,ink);box(x+d*17,y,1,12,brass);
  box(x+d*17-2,y-1,5,2,gold);box(x+d*17-2,y+11,5,2,brass);
  box(x+d*13,y-3,1,14,color(c,ink,.41));box(x+d*12,y-4,1,2,c);
  for(let j of [1,2,3]){
   let u=x+d*(4*j);line(u,y-2,u-d*j,y-14+j*2,color(c,ink,.42))
  }
 }
 box(x-20,y+13,41,3,ink);box(x-19,y+13,39,1,gold);
 box(x-15,y+16,31,2,brass);box(x-12,y+18,25,1,ink);
 const dot=neighborhood.households[i].pet;
 oval(x,y+10,12,2,'#151934b3');
 if(others?.length>1){
  for(let [j,v] of others.slice(0,2).entries())Y.tile(g,Y.plates[neighborhood.households[v.a].pet.art],x-17+j*14,y-12+j*3,20)
 }else Y.tile(g,Y.plates[dot.art],x-15,y-18,30);
 // 每户一颗与屋顶同色的小琉璃嵌在拱顶。
 poly([x,y-24,x+5,y-20,x,y-16,x-5,y-20],ink);
 poly([x,y-23,x+3,y-20,x,y-17,x-3,y-20],c);
 box(x-1,y-21,1,2,white)
}
function lane(p,y,from,prop,side,blue=false){
 const {box,poly,line,g}=p,c=blue?'#89ccdc':gold;
 const x=0,d=side;
 for(let j=0;j<3;j++){
  box(d*(-20+j*4),y,2,1,c);box(d*(9+j*3),y,2,1,c)
 }
 const dest=d*21;
 poly([dest,y,dest-5*d,y-4,dest-5*d,y+5],c);
 box(dest-4*d,y,2,1,white);box(-9*d,y,1,1,trim[from]);
 if(prop)Y.renderGift(g,prop,0,y,17)
 else for(let i=-1;i<=1;i++)box(i*4,y-1,2,2,'#b39980')
}
function etching(e,progress,others){
 const g=make(296,136);g.setTransform(2,0,0,2,148,68);
 const p=painter(g),{box,line,path,oval,poly,ring}=p;
 const first=e.source||e;
 // 一条铜栈道，两片拱顶。中间壁龛的上层向右，下层向左。
 box(-51,-19,103,38,ink);box(-49,-17,99,34,'#613537');box(-48,-19,96,3,'#bb7241');
 box(-45,-17,90,1,'#f6b86b');
 for(let y of [-13,-8,-3,2,7,12])for(let i=-3;i<=3;i++){
  const u=i*11+(y%2?3:-3);box(u,y,10,4,(i+y)%3?'#673838':'#754636')
 }
 box(-46,-16,93,5,'#261c369f');box(-46,-18,93,1,brass);box(-48,15,97,2,brass);
 for(let a of [-1,1]){
  const x=a*45;
  cameo(p,a<0?first.a:first.b,x,0,a>0?others:null);
  const u=a*65;line(u,-1,u,13,ink,2);
  box(u-2,-2,5,8,ink);box(u-1,-1,3,5,brass);box(u,0,1,3,white);
  for(let j of [0,1,2]){
   box(a*(25+j*10)-3,18,6,2,ink);box(a*(25+j*10)-2,18,4,1,brass)
  }
 }
 const reply=!!e.source;
 if(reply){
  lane(p,-8,first.a,first.prop,1);
  lane(p,8,e.a,progress===0?null:e.prop,-1,true);
  for(let j=0;j<(first.stamps?.length||0);j++)box(11+j*3,5,1,2,'#76d4ef')
 }else{
  lane(p,0,first.a,progress===0?null:first.prop,1);
  for(let x of [-8,-4,0,4,8])box(x,11,1,1,brass)
 }
 box(-60,20,121,3,ink);box(-60,20,121,1,brass);box(-53,23,107,2,shadow);
 for(let d of [-1,1]){
  line(d*55,24,d*47,30,ink,2);line(d*54,24,d*48,29,brass);
  line(d*46,24,d*46,31,ink,2);box(d*46,25,1,3,brass)
 }
 return g.canvas
}
let art=null,stamp='';
function windows(p,w,f,l,mode,display,t=0){
 // 已送达的信和正在路上的信分开。新件取走时显形，交给收件人后才会更新岛志。
 f.posted=posted(w,f,mode);
 const active=!f.e.visit&&(mode<3||[f.e.a,f.e.b].includes(mode-3));
 const reunion=f.e.mail&&(mode<3||[f.e.a,f.e.b].includes(mode-3));
 const e=f.windowItem=display||(active?f.e:reunion?f.e.mail:f.posted);
 if(!e)return;
 const mount=Y.bay,{g,box,line,halo}=p,x=mount.x+S.R(Y.sin(t,12)),y=mount.y,original=e.source||e;
 const progress=active&&f.part<.675?(f.part<.23?0:1):2;
 const others=Y.collective(f,e);
 const key=[original.a,original.b,original.prop,e.prop,e.returning,e.source?.stamps?.length,progress,others?.map(x=>x.a).join(',')].join('.');
 if(!art||key!==stamp){art=etching(e,progress,others);stamp=key}
 g.save();
 for(let d of [-1,1]){
  const u=mount.x+d*28,v=Y.geo?Y.foot(u):d<0?349:340;
  line(u,v+2,x+d*28,y-17,ink,2);line(u,v+1,x+d*28,y-17,'#90644e');
  box(u-2,v+2,6,3,ink);box(u,v+2,2,2,gold);
  for(let j=v+8;j<y-16;j+=6)box(u,j,1,2,'#d29864');
  line(u,y-26,x+d*37,y-16,ink,2);line(u,y-26,x+d*37,y-16,'#b47650');
  halo(x+d*45,y,37,trim[d<0?original.a:original.b],.07+.12*l.night)
 }
 g.globalAlpha=.93-l.night*.07;
 g.drawImage(art,x-74,y-34,148,68);
 if(progress<2){
  const dir=e.returning?-1:1,u=x+dir*(42*Y.ramp(f.part,.25,.675)-21),v=y+(e.returning?15:7);
  halo(u,v,6,'#f8bb5f',.6);box(u-1,v-1,3,2,white)
 }
 g.restore()
}
Object.assign(Y,{posted,windows,bay});
})();
