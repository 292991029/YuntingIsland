/* 岛缘树群、七种公共手艺、留痕树、桥灯与星空。只在地貌或光线变化时重新合成。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,{make,R,F,color,clamp,painter,TAU}=S;
const gold='#ffd891',lit='#fff4c6',wood='#975744',ink='#31253f',green='#63ab76';
const paint=['#77e2dc','#ffa457','#ffded1','#80cfee','#daa4fa','#ff8978','#b6db6d'];
const lamps=[[175,157],[134,226],[257,213],[310,208],[357,132],[405,132],[328,203],[373,203],[252,295],[296,295],[496,216],[396,262],[438,323],[49,240],[572,245]];
const copses=[
 [248,83,17],[266,85,18],[288,83,15],[309,77,16],[184,91,37],[168,106,45],[148,112,27],
 [357,87,25],[368,98,37],[409,89,28],[469,105,34],[486,109,42],[498,116,23],[517,124,29],
 [90,159,32],[82,172,18],[66,178,27],[47,207,34],[35,217,19],[38,261,28],[50,278,15],
 [563,168,24],[577,188,39],[587,202,24],[603,227,31],[617,229,16],[597,247,19],[581,270,34],
 [567,288,21],[548,303,20],[519,309,14],[495,322,21],[478,330,17],[395,343,20],[376,346,14],
 [326,349,13],[307,347,21],[288,343,13],[242,340,20],[218,337,22],[198,342,15],[139,324,19],
 [116,313,12],[98,309,18],[81,305,13]
];
const groves=[[153,202,13],[123,213,20],[181,251,15],[242,165,13],[264,252,14],[238,310,12],[311,259,18],[343,232,11],[386,180,15],[404,177,21],[466,160,14],[480,207,11],[552,229,12],[409,294,17],[205,315,17],[329,187,17],[51,227,13],[103,247,12],[213,152,15],[505,179,22]];
const forest=[...copses,...groves].sort((a,b)=>a[1]-b[1]).map(([x,y,h],i)=>{
 const bank=Math.abs(x-Y.riverAt(y)[0])<54;
 const kind=bank&&h>=14?2:(y<150||h>=30)?1:(h<15||i%5===2)?3:0;
 return {x,y,h,kind,i}
});
const crowns=forest.filter(a=>a.i%3===0||a.kind===2).slice(0,28);
function leaves(w,a){
 const s=F((w.day-1)/6)%8,warm=(a.i+w.style)%2;
 let leaf=s>=6?'#537891':s>=4?(warm?'#ba5643':'#d67c3d'):
   [warm?'#448462':'#307578','#a15c39','#b66170','#278278','#62558a','#b94554','#508d4a'][w.style];
 // 盛春的阔叶树开花，常绿松和垂柳保留各自轮廓。
 const blossom=s<2&&(a.kind===0||a.kind===3)&&a.i%3!==1;
 if(blossom)leaf=color(leaf,'#de839b',.79);
 const pale=blossom?'#ffdad1':s>=6?'#eefaff':warm?'#d6df8b':'#9cd6c2';
 return ['#17283e',color(leaf,'#132839',.46),leaf,color(leaf,pale,.46),pale]
}
function grove(p,w){
 const {ri,oval,poly,line,box,pick}=p;
 const winter=F((w.day-1)/6)%8>=6;
 for(const a of Y.forest){
  const {i,x,y,h,kind}=a,u=y-h,k=leaves(w,a);
  if(Y.geo&&Y.terrain.plant?.(p,w,a,k))continue;
  const tall=kind===1,r=R(h*(kind===2?.39:tall?.307:.43));
  oval(x-h*.17,y+1,r+4,4,'#1928378f');
  line(x-1,y-1,x+1,u+h*.29,k[0],3);box(x+1,y-h*.5,1,h*.49,'#804e44');
  const crown=(X,V,a,b)=>{
   oval(X-1,V+1,a+1,b+1,k[0]);oval(X-1,V,a,b,k[1]);
   oval(X,V-1,a-1,b-1,k[2]);oval(X+2,V-b*.44,a*.6,b*.51,k[3]);
   box(X+2,V-b,R(a*.52),1,k[4]);if(winter)oval(X,V-b+1,a*.72,2,k[4])
  };
  if(tall){
   for(let j=2;j>=0;j--){
    const base=u+h*(.37+.226*j),tip=u+j*h*.16,W=R(r*(.56+.23*j));
    poly([x-W-1,base,x,tip-1,x+W+1,base,x+1,base+3],k[0]);
    poly([x-W,base-1,x,tip,x+W,base,x,base+1],k[1]);
    poly([x,tip,x+W-1,base-2,x-2,base-2],k[2]);
    line(x,tip+1,x+W-1,base-3,k[3]);
    line(x+1,tip+1,x+W*.45,tip+h*.15,k[4]);
    if(winter)poly([x-W*.7,tip+h*.24,x,tip,x+W*.77,tip+h*.21,x,tip+h*.28],k[4])
   }
  }else if(kind===2){
   crown(x,u+r*.73,r,r*.76);
   for(let j=-r;j<=r;j+=2){
    const depth=ri(2,R(r*1.18)),t=u+r+depth;
    line(x+j,u+r*.84,x+j-1,t,j%4?k[2]:k[1]);box(x+j,t-2,1,2,k[3])
   }
  }else if(kind===3){
   crown(x-4,y-4,5,3);crown(x+4,y-5,5,4);crown(x,y-8,4,4)
  }else{
   crown(x-r*.54,y-h*.48,r*.72,r*.59);
   crown(x+r*.5,y-h*.5,r*.65,r*.62);
   crown(x,u+r*.72,r*.8,r*.72)
  }
  if(k[4]==='#ffdad1'){
   for(let j=0;j<5;j++){
    const X=x+R(Math.cos(i+j*1.85)*r*.64),V=y-R(h*(.47+Math.sin(i-j*2)*.22));
    box(X-1,V,3,1,'#f4a2b2');box(X,V-1,1,1,j%2?'#ffeadb':'#ffd698')
   }
  }
  if(x===329||x===409&&y===294){
   for(let j=0;j<9;j++){
    const X=x+ri(-5,5),V=y-ri(6,14);
    oval(X,V,2,1,paint[w.style]);box(X,V-1,1,1,lit)
   }
  }
  const near=lamps.find(([j,k])=>Math.hypot(j-x,k-y)<24);
  if(near)line(x+Math.sign(near[0]-x)*r,y-h*.48,x+Math.sign(near[0]-x)*(r-2),y-h*.68,'#f8bd76');
  if(y<148){p.g.globalAlpha=.095;oval(x,u+h*.48,r,h*.42,'#86b1cf');p.g.globalAlpha=1}
 }
 for(let [x,y] of Y.lamps){
  oval(x+1,y,4,1,'#1a2a3861');box(x-1,y-13,3,13,ink);box(x,y-12,1,11,'#ae7142');
  box(x-2,y-16,5,6,ink);box(x-3,y-16,7,2,ink);box(x-1,y-17,3,1,wood);box(x-1,y-14,3,3,gold);
  box(x-2,y-10,5,1,'#c57c4b');box(x-2,y-1,5,2,wood)
 }
}
function badge(p,x,y,k,n){
 const {line,box,poly,oval,ring}=p;
 if(!n)return;
 const l=6+n*2;
 oval(x,y,6,2,'#19324a69');
 if(k===0){
  Y.gem(p,x,y,l);if(n>1)Y.gem(p,x+4,y,6,1)
 }else if(k===1){
  box(x-2,y-l,5,l,ink);box(x-1,y-l,2,l,'#cc7143');box(x-3,y-l,7,2,gold);
  S.cog(p,x-2,y-4,n+1,.2)
 }else if(k===2){
  box(x-4,y-l,9,l,wood);box(x-3,y-l,7,l-2,lit);
  for(let i=0;i<n;i++)box(x-2,y-4-i*2,4,1,'#a45148');box(x+1,y-3,1,4,'#fa6551')
 }else if(k===3){
  line(x,y,x,y-l,ink,2);poly([x-1,y-l+1,x-6,y-3,x-1,y-3],lit);poly([x+2,y-l,x+6,y-5,x+2,y-4],'#457fc1');
  box(x-5,y-2,11,2,wood)
 }else if(k===4){
  for(let j=-1;j<=1;j++){let h=l-2*Math.abs(j);box(x+j*3-1,y-h,3,h,ink);box(x+j*3,y-h,1,h,paint[k]);box(x+j*3,y-h,2,1,lit)}
 }else if(k===5){
  line(x,y,x,y-l,ink);poly([x+1,y-l,x+7,y-l+2,x+1,y-l+6],'#f45755');box(x,y-l-1,2,2,gold)
 }else{
  for(let j=0;j<n;j++){let u=x-3+j*3;box(u,y-j-6,1,j+6,green);oval(u,y-j-6,2,2,j===1?lit:'#ffa07f');box(u,y-j-6,1,1,gold)}
  box(x-5,y-3,11,4,wood);box(x-5,y-3,11,1,'#da9559')
 }
}
function landmark(p,w,x,y,k){
 const {line,box,poly,ring,oval,spark}=p;
 oval(x,y,24,7,'#14224058');oval(x,y-2,19,5,ink);oval(x,y-3,18,4,wood);oval(x,y-4,17,3,'#cf8f60');
 if(k===0){
  Y.gem(p,x-8,y-5,20);Y.gem(p,x+7,y-5,24,1);Y.gem(p,x,y-4,35);
  for(let i=0;i<15;i++){let t=i*.21;box(x+19*Math.cos(t),y-20+4*Math.sin(t)-4*Math.cos(t),1,1,'#affce8')}
 }else if(k===1){
  for(let [a,h] of [[-8,20],[1,35],[8,27]]){
   box(x+a-3,y-h,7,h-4,ink);box(x+a-2,y-h,4,h-4,'#bb6f44');box(x+a-2,y-h,2,h-4,'#f1ac58');box(x+a-4,y-h,9,2,ink)
  }
  S.cog(p,x-6,y-11,9,.5);S.cog(p,x+7,y-10,5,.8)
 }else if(k===2){
  for(let i=0;i<4;i++){const z=y-10-i*6,u=x-11+(i%2?2:-2);box(u-1,z-1,25,7,ink);box(u,z,23,5,i%2?'#ca5153':'#47888a');box(u+2,z+1,21,3,lit);box(u+17,z,3,7,'#a02c44')}
  S.trunk(p,x-12,y-7,28,3)
 }else if(k===3){
  box(x,y-39,2,33,ink);poly([x-1,y-36,x-16,y-12,x-1,y-13],lit);poly([x+2,y-32,x+13,y-13,x+2,y-13],'#7cc9e6');
  poly([x-18,y-12,x+18,y-12,x+9,y-4,x-9,y-4],wood);box(x-18,y-12,36,2,gold);poly([x,y-40,x+11,y-38,x+1,y-34],'#ee6453')
 }else if(k===4){
  for(let i=-3;i<=3;i++){
   let h=[19,25,21,33,26,21,15][i+3];box(x+i*4-2,y-h,5,h-4,ink);box(x+i*4-1,y-h,3,h-5,'#9f7aba');box(x+i*4-1,y-h,1,h-6,lit);
   box(x+i*4-2,y-h,5,2,gold)
  }
 }else if(k===5){
  for(let i of [-13,13])box(x+i,y-24,2,20,wood);
  for(let i=-4;i<=4;i++)poly([x,y-36,x+i*4-2,y-19,x+i*4+2,y-19],i%2?lit:'#da4d55');
  box(x-17,y-20,35,2,ink);box(x,y-40,1,5,wood);box(x,y-40,7,3,gold)
 }else{
  S.trunk(p,x,y-4,32,1);S.trunk(p,x+9,y-3,21,2);S.trunk(p,x-11,y-2,15,4)
 }
}
function land(w){
 const g=make(640,480),p=painter(g,w.seed+951);
 g.drawImage(Y.brush(w),0,0);grove(p,w);
 landmark(p,w,273,270,w.style);
 for(const b of Y.buildings.slice(0,13)){
  const j=w.handwork[b.i];
  badge(p,b.x-b.sign*25,b.y-4,j.art,j.level)
 }
 return g.canvas
}
Object.assign(Y,{lamps,paint,badge,land,forest,crowns,leaves,grove,landmark});
})();
