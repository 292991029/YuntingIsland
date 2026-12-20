/* 四种高度的地表从同一套街区地层取样。路面、台阶与水边都认本街的材料。 */
(()=>{
'use strict';
const Y=Yunting,T=Y.terrain,S=Silicon,Q=Y.quarters,{clamp,color,R,F,hash}=S;
const ink='#24243e',gold='#ffce7c',pine='#459473';
const ground=[
 ['#366b86','#4886a0','#5ca6b4','#8ccdd0'],
 ['#424663','#615b74','#796d83','#9b8790'],
 ['#728351','#8e995b','#aca161','#bbb97a'],
 ['#26786e','#39937b','#52af90','#73c4a2'],
 ['#493f7a','#63529b','#7963ae','#8978c9'],
 ['#66375c','#8c485f','#ac6371','#cf806f'],
 ['#356c51','#4c934f','#78ae55','#94be5a'],
 ['#426454','#608467','#799773','#94b27e']
];
const grades=ground.map((a,k)=>{
 const c=T.swatches[k];return [a[3],color(a[2],a[3],.30),color(a[1],a[2],.44),a[1],
 color(a[0],c[0],.22),color(c[0],c[1],.59),color(c[1],c[2],.44),c[2],c[3],color(c[7],a[3],.4),color(c[7],a[3],.72)]
});
function beds(p,z){
 const {g,box,line,poly,oval,ri}=p;
 // 初生的街区先换一部分土色。每个院落用八天从之前的地表过渡到新地表。
 const tiles=z.buildings.map(h=>{
  const b=z.field.b.cells[Q.cellOf(h.i)],u=clamp((b.age+1)/9);
  if(u>=1||b.kind===b.was)return grades[b.kind];
  return grades[b.kind].map((c,j)=>color(grades[b.was][j],c,u))
 });
 for(let x=8;x<=632;x++){
  const a=z.n[x],b=z.s[x],r=z.ridges,lim=[r[0][x][0],r[1][x][0],r[2][x][0]];
  const bar=(t,v,c)=>{const u=Math.max(a,t),h=Math.min(b,v)-u;if(h>0)box(x,u,1,h,c)};
  // 沿着同一色块成段落笔。地形交界保留草带和碎石，多数边界随山坡或河岸弯折。
  let lo=a,step=0,owner=z.owner(x,a),prev=z.buildings[owner].ward;
  for(let y=a+2;y<=b+2;y+=2){
   const next=y>=b?-1:z.owner(x,y),k=next<0?-1:z.buildings[next].ward,h=Number(y>=lim[0])+Number(y>=lim[1])+Number(y>=lim[2]);
   if(next===owner&&step===h)continue;
   bar(lo,y,tiles[owner][step]);
   if(k===-1)break;
   if(k!==prev){
    const t=hash(z.seed,x,prev,k)%3;
    const up=tiles[next],back=tiles[owner];
    bar(y-3-t,y-1,back[2]);bar(y-2,y+1,back[4]);
    bar(y,y+t,up[8]);if(t===1)bar(y-4,y-3,back[9])
   }
   lo=y+Number(k!==prev);step=h;prev=k;owner=next
  }
  for(const [i,row] of r.entries()){
   const [y,h]=row[x];if(y>=b||y+h<=a)continue;
   const k=z.district(x,y),m=tiles[z.owner(x,y)],q=x+17*i,step=F((1+Math.cos(.115*x+2*i))*1.35);
   bar(y-3,y+h+3,m[4]);bar(y,y+h,m[5+step]);
   bar(y,y+R(h*.47),m[6+step]);
   switch(k){
    case 0:{
     const hi=R(h*(q%22)/22);
     bar(y+hi,y+h,q%22>10?m[5]:m[6]);bar(y+hi-1,y+hi+1,'#82c8c5');
     if(q%22<2)bar(y,y+h,m[8]);break
    }
    case 1:
     bar(y,y+2,'#c47b44');bar(y+h-3,y+h-1,'#573043');
     if(q%21<4){bar(y-1,y+h,m[5]);bar(y,y+h-1,q%21===1?'#f5ac55':'#9d563b')}
     if(q%42===14)bar(y+2,y+4,gold);break;
    case 2:
     bar(y,y+2,'#d89872');bar(y+2,y+3,'#925165');break;
    case 3:
     bar(y,y+2,'#d19b67');if(q%15<2)bar(y-1,y+h+1,'#704854');break;
    case 4:
     bar(y+2,y+3,'#aa8adb');if(q%9<2)bar(y+1,y+h-2,'#b7a1ea');if(q%9===4)bar(y+h-3,y+h-1,'#ffc592');break;
    case 5:
     bar(y,y+2,q%16<8?'#fd9f5e':'#f4d290');bar(y+2,y+4,'#af464e');
     if(q%16<6)bar(y+4,y+8-Math.abs(q%16-3),'#da6b62');break;
    case 6:
     if(q%6<2)bar(y-2,y+q%13,m[1]);break
   }
   bar(y-2,y,q%8<4?m[9]:m[8])
  }
  const m=tiles[z.owner(x,a+3)],v=tiles[z.owner(x,b-2)];
  bar(a,a+2,m[5]);bar(a+2,a+4,m[8]);bar(a+4,a+5,m[9]);
  bar(b-6,b-2,v[4]);bar(b-4,b-2,v[8])
 }
 for(let i=0;i<2880;i++){
  const x=10+hash(z.seed,i,76)%620,y=42+hash(z.seed,i,140)%339;
  if(!z.dry(x,y,5))continue;
  const u=hash(i,z.seed,65),k=z.district(x,y),m=tiles[z.owner(x,y)],shade=m[4],sun=m[9];
  g.globalAlpha=.19+u%4*.057;
  switch(k){
   case 0:
    if(u%2){
     if(!z.dry(x+11,y,4))break;
     poly([x-2,y+2,x+3,y-5,x+11,y,x+2,y+2],u%3?m[5]:sun);
     line(x+4,y-4,x+9,y-1,sun);
    }else{box(x,y,2,1,sun);box(x+2,y-2,1,2,m[5])}break;
   case 1:{
    const v=F(y/6)*6,d=F(x/12)*12+(v%12===0?6:0);
    if(z.dry(d,v,4)&&z.dry(d+11,v,5)&&z.district(d,v)===1){
     box(d,v,11,5,u%3?m[2]:m[5]);box(d,v+4,11,1,shade);
     box(d+1,v+1,3,1,m[8]);if(u%7===0)box(d+9,v+1,1,1,sun)
    }
    break
   }
   case 2:
    box(x-2,y,3,1,u%3?m[3]:'#ffb9ac');box(x-2,y-2,1,1,sun);
    if(u%5===1){g.globalAlpha=.63;box(x+3,y-2,3,1,'#ffc1be');box(x+5,y+1,2,1,'#ffe4c3')}
    break;
   case 3:
    line(x-3,y,x+4,y-1,u%2?sun:shade);if(u%3===0)box(x,y+2,4,1,m[1]);break;
   case 4:
    line(x-3,y+1,x+4,y-1,m[5]);line(x-1,y+2,x+4,y+1,sun);
    if(!(u%6))box(x,y,2,2,'#ffc9d4');break;
   case 5:
    poly([x-4,y,x,y-2,x+5,y,x,y+2],u%3?m[2]:shade);box(x-1,y-1,3,1,u%5?m[9]:'#ffedc4');break;
   default:
    box(x-2,y,2+u%4,1,u%2?m[0]:sun);box(x+1,y-2,2,1,sun);
    if(u%5===1){line(x-2,y,x-4,y-4,m[2]);line(x-2,y,x,y-3,m[9])}
  }
  if(u%23===0){g.globalAlpha=.67;box(x,y,5,2,shade);box(x+1,y-2,3,2,m[7]);box(x+2,y-2,2,1,m[10])}
 }
 g.globalAlpha=1
}
function banks(p,z,x,y,r){
 for(const d of [-1,1]){
  const u=x+d*(r+3),k=z.district(u,y);
  const strip=(a,b,c)=>p.box(u+(d===1?a:1-a-b),y,b,1,c);
  if(k===1){
   strip(-2,5,y%12===0?ink:y%12===1?'#f7c37e':'#a16746');strip(1,1,'#e29658')
  }else if(k===0){
   strip(-1,3,'#458197');strip(0,1,'#9bd4d2')
  }else if(k===3){
   strip(-2,7,y%6===0?'#684456':y%6===1?'#f4bc84':'#bf8456');strip(2,1,'#976044')
  }else if(k===5){
   strip(-2,4,'#7a3a50');strip(-1,2,y%16<8?'#db6753':'#fad694')
  }else if(k===4){
   strip(-2,3,'#7053a1');strip(1,1,y%9===0?'#fbce70':'#bea4e6')
  }else if(k===2||k===6){
   strip(-1,4,k===6?'#427750':'#9c7554');strip(-1,2,k===6?'#82b95e':'#dfa875')
  }
 }
}
function lanes(p,z){
 const {line,box,oval}=p,roads=z.roads.filter(a=>!a.deck);
 const stroke=(a,b,r,c)=>line(a[0]-r,a[1]-r,b[0]-r,b[1]-r,c,2*r+1);
 const pal=[
 ['#344868','#b5deda','#edf3c9'],['#40374f','#d8ac87','#ffdcab'],['#82614e','#f1c991','#ffeece'],
 ['#484055','#d7a46a','#f3d793'],['#36305e','#b39ed9','#ffdcad'],['#562b49','#ebb079','#ffdf89'],
 ['#315347','#bdaf6a','#efe098'],['#4e5548','#d0bc91','#eed4ab']];
 const paths=roads.concat(z.buildings.map(b=>({path:[b.entry,b.porch],rank:b.i===13?2:1}))).map(({path:[a,b],rank})=>{
  const x=R((a[0]+b[0])/2),y=R((a[1]+b[1])/2);
  return {a,b,rank,x,y,k:z.district(x,y)}
 });
 for(const {a,b,rank,k} of paths)stroke(a,b,rank===2?5:4,pal[k][0]);
 const main=pal.map(([,m,h])=>color(m,h,.48));
 for(const {a,b,rank,k} of paths)stroke(a,b,rank===2?4:3,rank===2?main[k]:pal[k][1]);
 for(const {a,b,x,y,k,rank} of paths){
  const [dark,med,light]=pal[k],seed=hash(x,y,27);
  const edge=z.ridges.some(r=>y>=r[x][0]-2&&y<=r[x][0]+r[x][1]+2);
  const dx=a[0]-b[0],dy=a[1]-b[1],h=Math.abs(dx)>Math.abs(dy);
  if(edge&&!h&&Math.abs(dy)>1){
   for(let i of [-2,1]){box(x-3,y+i,7,1,dark);box(x-3,y+i+1,7,1,light)}
  }else if(k===1&&rank){
   for(const t of [-1,1])line(a[0]+(h?0:t*2),a[1]+(h?t*2:0),b[0]+(h?0:t*2),b[1]+(h?t*2:0),'#a5725c');
   box(x-(h?0:2),y-(h?2:0),h?1:5,h?5:1,'#bc8361');box(x,y,1,1,light)
  }else if(k===3){
   const v=h?1:0;
   line(x-3+v*3,y-3*v,x+3-v*3,y+3*v,'#9a5e4d');box(x,y,1,1,light)
  }else if(k===5){
   box(x-1,y-1,3,3,seed%4?'#da7552':'#ffda8e');box(x,y,1,1,light)
  }else if(seed%3){
   box(x-2,y,1+seed%3,1,seed%5?light:dark);if(k===4)box(x+1,y+1,1,1,dark)
  }
 }
 for(const {point:[x,y],main} of z.junctions){
  if(!main||!z.dry(x,y,6))continue;
  const [dark,med,light]=pal[z.district(x,y)];
  oval(x,y,5,3,dark);oval(x,y,4,2,light);box(x-1,y,3,1,med)
 }
 for(const {x,y,porch:[u,v],ward:k} of z.buildings){
  const [dark,med,light]=pal[k];
  oval(u,v,6,3,dark);oval(u,v,5,2,med);
  box(x-8,y+2,16,3,dark);box(x-7,y+1,15,2,light)
 }
}
Object.assign(Q,{beds,banks,lanes});
})();
