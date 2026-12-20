(() => {
'use strict';
const S=Silicon,{R,F,TAU,make,painter,color}=S;
const ink='#382f42',wood='#864735',beam='#b7683f',gold='#eda547',lit='#ffdf87',cream='#fff1bd',coal='#243447',white='#ffffdd';
const roofs=[
 ['#173861','#195581','#1b849f','#2ababf','#60ece2','#b2fff3'],
 ['#432e3b','#883d30','#b75730','#ed8337','#ffc35a','#ffe789'],
 ['#512c40','#822e3e','#b83b36','#de523b','#ff8052','#ffbb6d'],
 ['#25395a','#285197','#3872bc','#5c9be3','#99d8fa','#ffeecf'],
 ['#3a2958','#633888','#8650b2','#b175d4','#dc97e4','#ffe3fb'],
 ['#562443','#942f4b','#c63853','#f26458','#ffa66a','#ffda8d'],
 ['#193f42','#215947','#38824c','#61a641','#9cc947','#e5ed77']
];
function windowAt(p,x,y,w,h,c=false){
  const {box}=p;
  box(x-1,y-h+1,w+2,h,ink);box(x,y-h,w,1,ink);
  box(x,y-h+1,w,h-1,c?'#2f5870':'#ffae39');box(x,y-h+1,w,2,c?'#51afbc':'#fff693');
  box(x-1,y,w+2,1,beam);
  if(w>=4){box(x+F(w/2),y-h+1,1,h-1,wood);box(x,y-h+F(h/2),w,1,wood);}
}
function cottage(p,x,y,k=1,b=0){
  const {box,line,oval,poly,path,ri,rd}=p,a=roofs[k];
  const t=R(8+b),h=10+R(b),w=16+R(b*1.5);
  oval(x+3,y,16+b,5,'#16364166');
  gable(x,y);
  function gable(x,y){
    const z=y-h;
    box(x-10,z,19+b,h+1,ink);box(x-9,z,18+b,h,'#985538');
    box(x-8,z,10,h,'#f2c079');box(x+3,z,5+b,h,'#b67751');
    box(x-8,y-2,10,2,beam);box(x+4,y-3,4+b,2,'#975038');
    for(let j=-9;j<=9;j+=5)box(x+j,z,1,h,wood);
    box(x-7,y-6,4,7,wood);box(x-6,y-5,2,5,'#593442');box(x-6,y-4,2,2,lit);
    windowAt(p,x-1,y-3,2,4);windowAt(p,x+5,y-3,2,4);
    box(x+5,z-t-2,4,8,ink);box(x+6,z-t-2,2,8,beam);
    box(x+4,z-t-2,6,2,wood);box(x+5,z-t-2,4,1,lit);
    const u=x-4,v=z-t-1;
    poly([x-13,z+1,u,v,x+6,z+1],ink);poly([x-10,z,u,v+2,x+4,z],cream);
    box(u-1,z-4,3,3,wood);box(u,z-4,1,2,coal);
    poly([u-1,v,u+11+b,v-1,x+13+b,z,x+4,z+2],a[0]);
    for(let j=0;j<=t;j++){
      const sx=u+R(j*.79),sy=v+j;
      box(sx,sy,11+b,1,a[j%3===0?1:2]);
      if(j%3)for(let i=0;i<3;i++)box(sx+ri(1,9+b),sy,ri(1,2),1,a[ri(2,3)]);
    }
    line(u-1,v,x-13,z,a[0],2);line(u-1,v-1,x-13,z-1,a[4],1);
    line(u,v,x+4,z,a[3],2);
    box(u,v-1,11+b,1,a[4]);box(x+4,z,10+b,1,a[1]);
    box(x-8,y,6,1,'#f8cc76');
  }
}
function column(p,x,y,w,h,k=0,door=false){
  const {box,line,poly,ri,rd,pick}=p,a=roofs[k],z=y-h;
  // 暖灰石灰墙，左侧反光，右侧为砖木阴影
  box(x-w,z,2*w+1,h+1,ink);box(x-w+1,z,2*w-1,h,'#b57955');
  box(x-w+2,z,w+2,h,'#f1cc8b');box(x-w+2,z,3,h,'#ffeaad');
  box(x+4,z,w-6,h,'#c08a67');box(x+w-3,z,2,h,'#94604f');
  for(let j=0;j<w*h/14;j++){
    const u=ri(-w+2,w-4),v=ri(1,h-1);
    box(x+u,z+v,ri(1,3),1,u>2?pick(['#96604d','#d09968']):pick(['#d89f64','#f9db9d']));
  }
  for(let i=-w+1;i<w;i+=6){
    box(x+i,z,1,h,wood);box(x+i+1,z,1,h,i<1?'#d88d44':'#975038');
    if(h>7)windowAt(p,x+i+2,z+Math.min(h-2,9),2,Math.min(h-4,6));
  }
  box(x-w,z,w*2+1,2,'#543445');box(x-w,y-2,w*2+1,2,'#8b483a');
  box(x-w+1,y-2,w+2,1,'#db9553');
  if(door){
    box(x-4,y-8,9,9,ink);box(x-3,y-10,7,3,ink);box(x-2,y-11,5,1,ink);
    box(x-3,y-7,7,7,'#724039');box(x-2,y-9,5,3,gold);
    box(x-1,y-9,2,2,lit);box(x,y-8,1,9,'#482e37');box(x-1,y-4,1,1,lit);
    box(x-6,y+1,13,2,'#91604b');box(x-6,y+1,12,1,'#ffdc8b');
  }
}
function course(p,x,y,w,k,rich=true){
  const {box,poly,line}=p,a=roofs[k];
  box(x-w,y-3,w*2+1,5,a[0]);box(x-w+1,y-2,w*2-1,2,a[2]);
  box(x-w,y-3,w*2+1,1,rich?gold:a[4]);
  box(x-w,y-3,w+1,1,rich?lit:a[5]);
  if(rich){
    for(let j=-w+2;j<w;j+=5)box(x+j,y-2,1,2,j>0?gold:lit);
    box(x-w,y,2,3,wood);box(x+w-1,y,2,3,wood);
  }
}
function spire(p,x,y,w,h,k,flat=1,style=0){
  const {box,line,ri,pick}=p,a=roofs[k];
  for(let j=0;j<h;j++){
    const f=1-j/h,rx=R(flat+(w-flat)*(style===1?f**1.7:style===2?Math.sqrt(1-(j/h)**2):f));
    const t=y-j,off=R(rx*.27);
    box(x-rx,t,rx*2+1,1,a[0]);box(x-rx+1,t,rx*2-1,1,a[1]);box(x-rx+1,t,rx+off,1,a[2]);
    box(x-rx+1,t,Math.max(1,rx-off),1,a[3]);box(x-rx+1,t,R(rx*.25),1,a[4]);
    if(j%4===0&&rx>5)box(x-rx+1,t,rx*2-1,1,a[1]);
    if(rx>3)box(x-off,t,1,1,a[4]);
    if(rx>7&&j%4)box(x+ri(-rx+1,rx-3),t,2,1,pick([a[3],a[4]]));
  }
  course(p,x,y,w+1,k);
  if(flat<3){
    box(x-1,y-h-2,3,4,gold);box(x,y-h-7,1,7,lit);box(x-1,y-h-5,3,1,'#fffbe2');
  }
}
function chute(p,x,y,h,wide=4){
  const {box}=p;box(x,y-h,wide+1,h,ink);box(x+1,y-h,wide-1,h,'#b95438');
  for(let j=0;j<h;j+=4)box(x+1,y-j,2,2,'#fa9153');
  box(x-1,y-h,wide+3,3,wood);box(x,y-h+1,wide+1,1,gold);
}
function sail(p,x,y,r,k=3){
  const {box,line,poly}=p;
  const a=roofs[k];
  box(x-1,y-r*2-4,2,r*2+4,wood);line(x,y-r*2-4,x,y,lit);
  poly([x-1,y-r*2-2,x+r*.75,y-r*2+1,x,y-r*2+4],'#f86845');
  poly([x+1,y-2*r,x+r,y-4,x+1,y-1],a[0]);
  poly([x+1,y-2*r+2,x+r-2,y-5,x+1,y-2],white);
  poly([x+2,y-1.5*r,x+r-5,y-10,x+1,y-8],a[3]);
  poly([x-2,y-2*r+5,x-3,y-3,x-r,y-4],a[1]);
  poly([x-2,y-2*r+5,x-3,y-5,x-r+1,y-5],cream);
  line(x-r,y-4,x+r,y-4,beam);
}
function cog(p,x,y,r,a){
  const {box,line,ring,oval}=p;
  for(let i=0;i<10;i++){
    let u=a+i*TAU/10;
    let X=x+Math.cos(u)*(r+1),Y=y+Math.sin(u)*(r+1);
    if(i%2===0)line(x,y,X,Y,wood,2);
    box(X-1,Y-1,4,4,wood);box(X-1,Y-1,3,3,gold);box(X-1,Y-1,2,1,lit);
  }
  for(let j=-2;j<2;j++)ring(x,y,r+j,[r-2,r-1,r,r+1][j+2],[wood,'#ca7639',lit,wood][j+2]);
  oval(x,y,4,4,wood);oval(x,y,3,3,gold);oval(x,y,1,1,coal);
}
function banner(p,x,y,k,side=1){
  const {line,box,poly}=p;
  box(x,y-16,1,16,ink);box(x-1,y-17,3,2,lit);
  poly([x+side,y-15,x+side*11,y-12,x+side,y-8],roofs[k][3]);
  line(x+side,y-15,x+side*10,y-12,roofs[k][5]);box(x+side*3,y-13,2,2,cream);
}
function pipes(p,x,y,r,n){
  const {box,ri}=p;
  for(let j=0;j<n;j++){
    const z=y-R(r*(.6+.46*Math.cos(j*1.41)));
    box(x+j*4,z,4,y-z,ink);box(x+j*4,z+1,3,y-z,gold);
    box(x+j*4,z+1,1,y-z,cream);box(x+j*4-1,z,5,2,lit);box(x+j*4,z,3,1,wood);
    box(x+j*4,z+4,4,1,beam);box(x+j*4,z+6,2,1,cream);
  }
}
function amphora(p,x,y,h,k){
  const {oval,poly,line,box}=p;
  oval(x,y,3,2,beam);box(x-2,y-h,5,h,wood);box(x-2,y-h,2,h,lit);
  oval(x,y-h,4,3,roofs[k][3]);box(x-3,y-h-1,2,1,white);
}
function awning(p,x,y,k){
  const {box,line}=p;
  box(x-8,y-9,1,10,wood);box(x+8,y-9,1,10,wood);
  box(x-9,y-3,19,4,beam);box(x-8,y-3,17,1,lit);
  for(let j=-10;j<10;j++){
    const b=F((j+10)/4)%2;
    box(x+j,y-11,1,5,b?cream:roofs[k][3]);
    box(x+j,y-7,1,2,b?'#cd9155':roofs[k][1]);
  }
  box(x-9,y-11,17,1,gold);
}
function remnant(p,x,y,k){
  const {line,oval,box}=p;
  if(k===0){S.crystal(p,x,y,11);S.crystal(p,x+4,y+1,6);}
  if(k===1)cog(p,x,y-5,5,.2);
  if(k===2){box(x-3,y-10,7,11,wood);box(x-2,y-9,5,8,cream);box(x,y-8,1,5,wood);box(x-2,y-6,4,1,wood);}
  if(k===3)awning(p,x,y,3);
  if(k===4)pipes(p,x-3,y,10,2);
  if(k===5){oval(x,y-6,4,5,'#fd724a');box(x-2,y-7,2,2,ink);box(x+2,y-7,2,2,ink);box(x-1,y-4,3,1,cream);}
  if(k===6)S.trunk(p,x,y,15,1);
}
function tower(p,x,y,k,z,major,accent,anim){
  const {g,ri,rd,pick,box,path,poly,oval,line,halo,ring,spark}=p;
  const scale=major?1.77:1;
  const u=R(scale*14),h=R(scale*13)+z*3+(major?7:0),t=y-h;
  if(k===0||k===4||k===1){
    for(let r of [-1,1]){
      const sx=x+r*(u+1);
      if(k===0){
        column(p,sx,y-2,6,h+6,k);spire(p,sx,t-6,7,major?23:14,k);
        S.crystal(p,sx+r*7,y,major?21:10);
      }else if(k===1){
        chute(p,sx-3,y-2,h+(r>0?15:9),6);
        if(r>0)anim.smoke.push([sx,t-17]);
      }else pipes(p,sx-5,y-2,h+14,3);
    }
  }
  if(k===6){
    S.trunk(p,x+u-2,y-3,major?49:32,1);
    S.trunk(p,x-u+1,y-1,major?44:29,4);
  }
  if(k===3){
    sail(p,x-u-3,y-4,major?19:13,3);
    if(major)sail(p,x+u+3,y-4,22,3);
  }
  if(k===5){
    for(let i of [-1,1]){
      const sx=x+i*(u+4);
      box(sx,y-h-12,1,h+10,wood);
      for(let j=0;j<3;j++){
        const cx=sx+ri(-6,6),cy=t-7-j*6;
        line(cx,cy,sx,y-10,wood);
        oval(cx,cy,4,5,['#d8464a','#39b1cc','#faa53d'][j]);box(cx-2,cy-2,2,2,cream);
      }
    }
  }
  column(p,x,y,u,h,k,true);
  if(major)S.frontage(p,x,y,u,k,accent);
  course(p,x,y-h+2,u+2,k);
  let base=t;
  if(major||z>=2){
    spire(p,x,t,u+1,7,k,u-7);
    column(p,x,t-7,u-5,10,k);
    if(major)for(let j of [-1,1])banner(p,x+j*(u-4),t+1,accent,j);
    course(p,x,t-15,u-3,k);
    base=t-17;
  }
  let v=major||z>=2?u-5:u;
  if(k===0){
    spire(p,x,base,v+1,12,k,v-6);
    column(p,x,base-11,v-6,11,k);
    for(let j=-(v-8);j<=v-8;j+=4){
      box(x+j,base-21,3,9,'#146593');box(x+j,base-20,2,8,'#58f7f4');
      box(x+j,base-19,1,5,white);
    }
    if(major){
      course(p,x,base-21,v-3,1);
      for(let dir of [-1,1]){
        const q=x+dir*(v-2);
        path([q,base-21,q+dir*4,base-30,q+dir*3,base-40,q,base-44],wood,2);
        path([q,base-21,q+dir*4,base-30,q+dir*3,base-40,q,base-44],lit);
        spark(q,base-44,2,white);
      }
      anim.gem=[x,base-24];
    }else{
      spire(p,x,base-21,v-4,19,k);
      S.crystal(p,x,base-36,10);
    }
  }else if(k===1){
    spire(p,x,base,v+1,10,k,v-5);
    const y0=base-19;
    column(p,x,base-10,v-4,18,k);
    spire(p,x,y0-8,v-1,10,k,2,2);
    oval(x,y0,v-4,v-4,coal);oval(x,y0,v-6,v-6,'#475675');
    anim.cog=[x,y0,v-5];
    banner(p,x,y0-16,2);
  }else if(k===2){
    let ht=base;
    for(let i=0;i<(major?3:2);i++){
      const a=v+3-i*3;
      spire(p,x,ht,a,9,k,a-9,1);
      for(let side of [-1,1]){
        const b=x+side*(a+1);
        line(b,ht-1,b+side*3,ht-5,ink,2);line(b,ht-2,b+side*3,ht-6,gold);
        oval(b,ht+4,2,3,'#f65233');box(b-1,ht+3,2,2,'#ffda6b');
      }
      if(i<(major?2:1))column(p,x,ht-8,a-8,7,k);
      ht-=15;
    }
    spire(p,x,ht+7,6,8,k);banner(p,x,ht-1,k);
  }else if(k===3){
    spire(p,x,base,v+1,9,3,7);
    column(p,x,base-9,7,12,k);
    course(p,x,base-17,10,k);
    sail(p,x,base-20,major?19:13,3);
    if(!major)banner(p,x+v,base+1,5);
  }else if(k===4){
    spire(p,x,base,v+1,18,k,1,2);
    for(let j=-2;j<=2;j++){
      let a=j*.42;
      for(let i=0;i<=15;i++)box(x+Math.sin(a)*v*Math.sqrt(1-i*i/320),base-4-i,1,1,i%3===0?lit:gold);
    }
    column(p,x,base-18,5,8,k);spire(p,x,base-25,7,9,k);
    ring(x,base-35,6,6,gold);
    spark(x,base-36,3,lit);if(major)anim.note=[x,base-39];
  }else if(k===5){
    const r=v+5,L=major?32:25;
    for(let j=0;j<L;j++){
      const q=R(2+(r-2)*(1-j/L)**1.54);
      for(let i=-q;i<=q;i++){
        let strip=F(i/q*4);
        box(x+i,base-j,1,1,strip%2===0?(i>0?'#ce463f':'#fc664a'):(i>0?'#edaf62':'#ffefb7'));
      }
    }
    banner(p,x,base-L+2,3);
    course(p,x,base,v+6,k);
  }else{
    spire(p,x,base,v+3,10,k,5,1);
    S.trunk(p,x,base-6,major?50:36,1);
    for(let j=0;j<18;j++) {
      let u=ri(-12,12),yy=ri(16,major?42:29);
      oval(x+u,base-yy,1,1,rd()<.5?'#ff8045':'#fff377');
    }
    box(x-4,base-19,9,10,wood);windowAt(p,x-2,base-11,4,7);
    spire(p,x,base-18,6,7,2);
  }
  if(major){
    remnant(p,x-u+2,y+2,accent);
    remnant(p,x+u-1,y,accent);
    if(k!==0)anim.orb=[x,base-(k===3?69:k===2?63:k===6?64:54)];
  }
}
function monument(w,i){
  const g=make(128,138),p=painter(g,273+i*997),{box,line,poly,oval,pick,rd,ri}=p,x=64,y=119;
  const major=i===5,m=major?w.core:w.lots[i],anim={smoke:[]};
  if(!m){
    oval(x,y,20,5,'#6e5a4880');
    if(major){
      for(let j=0;j<8;j++)box(x+ri(-14,14),y+ri(-3,2),4,3,'#584759');
      column(p,x,y-1,7,9,1,true);spire(p,x,y-10,9,10,1);
      banner(p,x+11,y,1);anim.orb=[x,y-24];
    }else{
      poly([x-13,y,x-2,y-13,x+12,y-14,x+20,y-2,x+7,y+1],wood);
      poly([x-12,y-1,x-2,y-12,x+10,y-12,x+18,y-3,x+7,y],cream);
      poly([x-7,y,x-2,y-9,x+3,y],wood);line(x-2,y-12,x+7,y,beam);
      banner(p,x-9,y-4,i+1);
    }
  }else{
    const k=major?m.a:m.c, z=major?1:m.level-1;
    oval(x+3,y+1,major?38:29,9,'#2347446c');
    oval(x+2,y,major?30:23,6,'#45384683');
    if(i===0){
      for(let j=0;j<7;j++){
        const xx=x-27+j*7,yy=y+3;
        box(xx,yy-5,6,9,'#986535');
        for(let b=0;b<13;b++){
          const a=xx+ri(0,5),v=yy+ri(-3,3);
          box(a,v-3,1,4,'#a7a338');box(a,v-4,1,2,pick(['#ffbd45','#fcea66','#fff4ae']));
        }
      }
    }
    if(i===1){
      for(let j=0;j<12;j++)box(x+13+j*3,y-5+j*.55,3,9,j%2?'#ac6540':'#da9659');
      for(let j of [0,6,11]){box(x+13+j*3,y+j*.55-6,3,10,wood);box(x+13+j*3,y+j*.55-6,3,2,cream);}
    }
    if(i===2){chute(p,x+13,y,36,7);anim.smoke.push([x+17,y-36]);}
    tower(p,x,y-(i===0?4:0),k,z,major,m.b,anim);
    if(i===0){
      const u=x-21;
      column(p,u,y-1,5,17,1,true);spire(p,u,y-18,7,8,2);
      anim.mill=[u,y-20];
    }
    if(i===1)sail(p,x+23,y+2,12,2);
    if(i===2){cog(p,x-15,y-5,6,.6);box(x+15,y-3,10,4,wood);box(x+14,y-4,12,2,lit);}
    if(i===3){banner(p,x-19,y,2,-1);banner(p,x+20,y,2);}
    if(i===4){awning(p,x-20,y+3,5);awning(p,x+20,y+3,3);}
    if(!major&&m.old!=null)remnant(p,x+(i===0||i===2?18:-18),y+4,m.old);
    if(z>=1){banner(p,x-8,y-9,1,-1);if(z>=2)banner(p,x+8,y-9,5,1);}
  }
  return {canvas:g.canvas,anim,anchor:[x,y]};
}
function motion(p,obj,X,Y,t,night,w,i){
  const {box,halo,oval,line,path,ring,spark,g}=p;
  const a=obj.anim,offX=X-64,offY=Y-119;
  g.save();g.translate(offX,offY);
  if(a.gem){
    const x=a.gem[0],y=R(a.gem[1]-4+Math.sin(t*1.6)*2);
    halo(x,y-11,32,'#60fdee',.42);
    ring(x,y-11,23,6,'#fdcf76',-.28,Math.PI,TAU);
    S.crystal(p,x,y,26);ring(x,y-11,23,6,'#ffe693',-.28,0,Math.PI);
    let dx=Math.cos(t)*23;spark(x+dx,y-11+Math.sin(t)*6-dx*.28,2,white);
  }
  if(a.orb){
    const x=a.orb[0],y=R(a.orb[1]+Math.sin(t*1.5)*1.6);
    halo(x,y,12,'#ffc561',.6);ring(x,y,6,6,'#f7c075');spark(x,y,3,white);
  }
  if(a.mill){
    let [x,y]=a.mill;
    for(let j=0;j<4;j++){
      const b=t*.68+j*TAU/4,c=Math.cos(b),s=Math.sin(b);
      line(x,y,x+c*16,y+s*16,wood,2);
      for(let q=5;q<16;q++)line(x+c*q-s,y+s*q+c,x+c*q-s*4,y+s*q+c*4,q%5?cream:gold);
    }
    oval(x,y,2,2,wood);box(x,y,1,1,lit);
  }
  if(a.cog)cog(p,...a.cog,t*.32);
  for(let [x,y] of a.smoke){
    for(let j=0;j<5;j++){
      const f=(t*.31+j*.2)%1;
      g.globalAlpha=.71*(1-f);
      oval(x+f*16+Math.sin(f*7)*3,y-2-f*33,1+f*4,1+f*3,'#ffefdc');
    }
    g.globalAlpha=1;
  }
  if(a.note){
    for(let j=0;j<3;j++){
      const f=(t*.32+j/3)%1;
      let x=a.note[0]+Math.sin(3*f+j)*12,y=a.note[1]-f*23;
      box(x,y,1,4,white);box(x,y,2,1,white);box(x-1,y+3,2,2,lit);
    }
  }
  if(night>.15)halo(64,114,14,'#ffac36',night*.83);
  g.restore();
}
Object.assign(S,{cottage,monument,motion,roofs,banner,awning,sail,cog,remnant});
})();
