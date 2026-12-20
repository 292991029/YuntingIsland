/* 旧铺与街面互相借模。绳缆落在真实的南岸；侧翼是第一次重开时搭的，檐下彩窗按来过的街坊点亮。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,Q=Y.quarters,A=Y.year,{TAU,R,color}=S;
const {ink,dusk,mah,timber,brass,gold,cream,milk,teal,ice,blue,surf,scarlet,coral,violet,iris,rose,leaf,moss,lime,hues,
 shift,gear,stud,rod,star,lantern,chime,crystal,shop}=A.art;
const made=new Map(),old=S.present;
S.present=id=>{
 if(typeof id!=='string'||!id.startsWith('mould'))return old(id);
 if(made.has(id))return made.get(id);
 const key=id.slice(-2),g=S.make(32,32),p=S.painter(g);
 // 交给小 dot 的模子是旧铺本身的微缩版，和灯轮上的徽章用同一张小样。
 const large=S.make(64,64),pen=S.painter(large);large.translate(32,61);shop(pen,{key,t:1,n:.65});
 g.drawImage(large.canvas,0,0,32,32);p.box(2,29,28,3,ink);p.box(3,29,26,1,gold);
 made.set(id,g.canvas);return g.canvas
};
const names=['冰晶双翼','铜轮侧机','纸扇飞檐','双桅风帆','高低副管','绢灯挑檐','藤花侧廊'];
// 给悬崖阴面单独配色，不在全屏叠灰。保留弦上的亮点、灯芯和街面上的同款小样。
const pigment=new Map([[milk,milk],[ink,ink]]);
function shade(c){
 if(typeof c!=='string'||c.length!==7)return c;
 if(!pigment.has(c))pigment.set(c,color(c,'#10234b',.174));
 return pigment.get(c)
}
function underCliff(p){
 const {box,line,poly,path,oval,ring}=p;
 return {...p,lit:p,box:(x,y,w,h,c)=>box(x,y,w,h,shade(c)),
  line:(x,y,u,v,c,r)=>line(x,y,u,v,shade(c),r),
  poly:(a,c)=>poly(a,shade(c)),path:(a,c,w)=>path(a,shade(c),w),
  oval:(x,y,w,h,c)=>oval(x,y,w,h,shade(c)),
  ring:(x,y,w,h,c,...args)=>ring(x,y,w,h,shade(c),...args)}
}
function received(p,a){
 const {line,poly,box,oval}=p,{wing:k,t,n}=a;
 if(k==null)return;
 for(const d of [-1,1]){
  const x=d*29;
  if(k===0){
   crystal(p,d*32,-3,5,25,ice,blue);crystal(p,d*25,-1,6,40,violet);star(p,x,-41,4,ice)
  }else if(k===1){
   rod(p,d*19,-5,d*32,-33);gear(p,d*28,-15,10,d*t,gold);gear(p,d*25,-31,6,-d*t*2,coral)
  }else if(k===2){
   poly([d*19,-2,d*17,-37,d*28,-32,d*37,-25,d*41,-13],ink);
   poly([d*20,-5,d*19,-34,d*28,-30,d*36,-23,d*39,-15],cream);
   for(let j=0;j<4;j++)line(d*20,-5,d*[20,26,34,38][j],[-34,-31,-26,-16][j],j%2?mah:rose);
   line(d*19,-33,d*27,-30,scarlet,2);line(d*27,-30,d*37,-22,scarlet,2);
   line(d*37,-22,d*39,-14,scarlet,2);stud(p,d*20,-5,rose)
  }else if(k===3){
   const r=R(Math.sin(t*2));rod(p,d*23,-3,d*23,-45,cream);
   poly([d*23,-42,d*38,-18,d*40,-11,d*23,-11],ink);
   poly([d*24,-38,d*(37+r),-18,d*38,-12,d*24,-13],blue);
   poly([d*24,-34,d*33,-19,d*24,-20],ice);line(d*25,-16,d*36,-15,cream);
   poly([d*24,-45,d*37,-42+r,d*24,-38],coral);rod(p,d*22,-6,d*32,-10)
  }else if(k===4){
   for(let j=0;j<3;j++)chime(p,(23+6*j)*d,-6,37-j*10+(d>0?3:0),j%2?violet:gold,Math.sin(t*4+j)-.89);
   rod(p,d*22,-9,d*37,-9)
  }else if(k===5){
   rod(p,x,-5,x,-31);rod(p,d*19,-19,d*37,-40);
   line(d*20,-37,d*37,-40,ink,4);line(d*21,-36,d*38,-39,scarlet,2);
   line(d*27,-36,d*27,-22,brass);line(d*36,-37,d*36,-30,brass);
   lantern(p.lit||p,27*d,-18+R(Math.sin(t)),n);lantern(p.lit||p,36*d,-27+R(Math.sin(t+1)),n,brass)
  }else{
   rod(p,x,-6,x,-33,moss);rod(p,d*18,-37,d*36,-29,moss);
   for(let j=0;j<8;j++){
    const xx=d*(29+R(5*Math.sin(j*1.6))),y=-36+j*4;
    oval(xx,y,5,4,moss);oval(xx-1,y-1,4,3,leaf);box(xx-2,y-3,4,1,lime);
    if(j%3===1)stud(p,xx,y,rose)
   }
  }
 }
}
function fasten(p,s,k){
 const {box,line,poly,oval}=p;
 for(const [i,d] of [-1,1].entries()){
  const u=d*30,h=s.edges[i]-s.y,anchor=Math.min(-14,h+12),joint=Math.min(-8,anchor+13);
  // 锚点压入南岸，斜梁接山墙。高处露出半段带环节的承重链，低处由屋檐接力。
  rod(p,u,h+1,u,anchor,mah);
  rod(p,u,anchor,d*19,joint,brass);rod(p,u,anchor,d*37,joint,timber);
  rod(p,d*19,joint,d*37,joint,brass);gear(p,u,anchor,6,0,'#bc7d4c');
  const len=Math.max(1,-3-joint);
  for(let j=0;j<len;j+=5){
   const x=d*R(36-14*j/len),v=joint+j;
   rod(p,x,v,d*R(36-14*Math.min(1,(j+5)/len)),Math.min(v+5,-3),'#ac785d');
   if(j%10===0){box(x-1,v,3,4,ink);box(x,v+1,1,2,'#d7966a')}
  }
  stud(p,d*36,joint,brass);rod(p,d*24,-15,d*33,-3,'#a06052');
  rod(p,d*34,-2,d*24,12,timber);
  line(d*27,5,d*27,16,dusk,2);box(d*27-1,14,3,3,brass)
 }
 oval(0,0,37,6,ink);oval(0,-1,34,4,timber);
 box(-34,0,69,6,ink);box(-33,0,67,4,brass);box(-34,0,69,1,gold);
 for(let i=-31;i<=31;i+=4)box(i,1,1,3,timber);
 poly([-27,4,28,4,21,14,11,14,0,22,-10,14,-20,14],ink);
 poly([-23,5,24,5,19,12,8,12,0,19,-8,12,-19,12],dusk);
 box(-23,5,47,1,hues[k]);rod(p,-22,12,-6,15,brass);rod(p,22,12,6,15,brass)
}
function glass(p,s,a){
 const {box,oval,line}=p,q=s.p;
 for(let i=0;i<7;i++){
  const x=(i-3)*6,c=q.guild[i]?hues[i]:'#4a3853';
  box(x-2,6,5,7,ink);box(x-1,7,3,5,c);if(q.guild[i]){
   box(x-1,7,2,1,milk);if(a.n>.2)p.halo(x,9,6,c,a.n*.34)
  }
 }
 if(q.first)star(p,0,17,5,hues[q.first.work]);
 else stud(p,0,15,hues[+q.key[0]]);
 const last=q.tales.at(-1);
 if(last){
  const x=-27+R(Math.sin(a.t*2))*1,c=hues[last.work];
  line(-27,10,x,16,brass);oval(x,16,3,4,ink);oval(x,16,2,3,c);box(x,14,1,3,milk);
  // 接手的住户把真实的职业小物挂在另一侧，下一次交接时才更换。
  line(27,10,27,17,brass);Y.renderGift(p.g,Y.jobs[last.b][0],27,17,12)
 }
}
function suspended(p,s,f,t,l){
 const q=s.p,n=l.night,waiting=q.quiet>0&&!q.rescue;
 const a={key:q.key,wing:q.rescue?.work,n:waiting?n*.22:n,t:(waiting?0:t)*TAU/24+Number(q.key)*.37};
 const {g,box,line,poly}=p;
 g.save();g.translate(s.x,s.y);
 fasten(p,s,+q.key[1]);
 const look=q.rescue?.work??+q.key[0];
 if(!waiting)p.halo(0,-19,46,hues[look],.055+n*.075);
 g.save();g.globalAlpha=waiting?.62:1-n*.09;
 if(s.age<4){
  // 前三天在木台上支架、试装。第四天才拉起整个屋体。
  for(let d of [-1,1]){
   rod(p,d*21,-1,d*21,-13-s.age*9);rod(p,d*20,-20,d*28,-2,brass)
  }
  rod(p,-21,-11-s.age*9,21,-11-s.age*9);
  Y.renderGift(g,A.item(q.key),0,-12,22);
  box(-20,-7,10,7,ink);box(-19,-6,8,5,timber);line(-19,-6,-12,-2,brass)
 }else{received(p,a);shop(p,a)}
 g.restore();glass(p.lit||p,s,a);
 if(waiting){rod(p,-10,-5,10,-5);box(-7,-8,15,7,dusk);box(-5,-6,11,2,brass)}
 if(f.e.heir&&f.e.key===q.key&&f.part>.21&&f.part<.76){
  const a=Math.sin(Math.PI*(f.part-.21)/.55);
  p.halo(0,-20,42,cream,.19*a);p.spark(21,-41+R(a*3),2,cream)
 }
 g.restore()
}
function mix(p,z,v,t,l){
 // 每条现存街区会把最近借到的小样安在地标上。灯轮和绞车直接让它当轴心。
 for(const s of z.wonders){
  const e=v.post[s.k];if(!e||s.step<2)continue;
  const wheel=s.k===5&&!z.joints.some(o=>o.id==='51'),engine=s.k===1;
  const x=s.x+R((wheel?0:engine?-6:(s.x<320?-19:19))*s.scale);
  const y=s.y-R((wheel?36:engine?29:14)*s.scale),size=R(15*s.scale);
  if(!wheel&&!engine)rod(p,x,y,x,s.y-3);
  p.oval(x,y,R(size*.57)+1,R(size*.57)+1,ink);p.ring(x,y,R(size*.57),R(size*.57),gold);
  Y.renderGift(p.g,A.item(e.key),x,y,size)
 }
}
function harbor(p,w,f,t,l,prefs){
 const z=Y.geo,v=z.field?.b.year;
 if(!v||prefs.heritage===0)return;
 for(const a of z.arcades||[])A.arch(p,a,f,t,l);
 if(z.piers?.length){
  const shade=underCliff(p);
  for(const s of z.piers)suspended(shade,s,f,t,l)
 }
 A.tram(p,z,f,t,l);
 mix(p,z,v,t,l);
}
function tray(p,b,f,t,l){
 const e=f.borrow,u=e.x,v=e.y+2;
 const {box,line,g}=p;
 g.save();
 box(u-10,v+5,21,4,ink);box(u-9,v+5,19,2,gold);
 line(u-8,v+9,u-8,v+13,dusk,2);line(u+6,v+9,u+6,v+13,dusk,2);
 p.halo(u,v-1,14,hues[e.work],.2+.14*l.night);Y.renderGift(g,A.item(e.key),u,v-2,16);g.restore()
}
Object.assign(A,{names,harbor,tray});
})();
