(() => {
'use strict';
const S=Silicon, {R,F,TAU,make,painter,color}=S;
function planet(p,x,y,r,night){
  const {g,box,ring,halo,rd,ri}=p;
  halo(x,y,r*2.4,'#fba97e',.17);halo(x,y,r*1.34,'#ffdec0',.21);
  for(let j=0;j<6;j++)ring(x,y,r*(1.62+j*.045),r*.33+j*.4,'#ffc395'+['70','50','a0','84','55','23'][j],-.35,Math.PI,TAU);
  const sun=night?'#ffe3ba':'#fff1b9',peach=night?'#f89891':'#ffad81',shade=night?'#5d4776':'#ae5f87';
  const stops=Array.from({length:65},(_,i)=>i>29?color(peach,shade,(i-29)/35):color(sun,peach,i/29));
  for(let j=-r;j<=r;j++){
    const len=F(Math.sqrt(r*r-j*j));
    for(let i=-len;i<=len;i++){
      const u=i/r,v=j/r,z=Math.sqrt(Math.max(0,1-u*u-v*v));
      let t=.44+.32*v+.25*u-.13*z+.035*rd();
      const a=R(j+i*.31+z*r*.1);
      if([3,4,9,17,18,24,28].includes((a+64)%32))t+=.052;
      if(u*.86+v*.33-z*.27>.30)t+=.24;
      if(z<.22)t*=.4;
      box(x+i,y+j,1,1,stops[R(S.clamp(t)*64)]);
    }
  }
  for(let j=0;j<7;j++)ring(x,y,r*(1.62+j*.045),r*.33+j*.4,'#ffe4b7'+['90','6a','e3','aa','39','22','99'][j],-.35,0,Math.PI);
  ring(x,y,r*2.06,r*.455,'#ffe6b941',-.35);
  for(let i=0;i<17;i++){
    let a=rd()*TAU,dx=1.96*r*Math.cos(a);
    box(x+dx,y+r*.43*Math.sin(a)-dx*.35,ri(1,2),1,'#fff9d7ae');
  }
}
function cloud(p,x,y,size,colors,alpha=1){
  const {g,box,oval,ri,rd}=p;
  const base=R(y),rx=R(size*1.75);
  let hill=[];
  for(let n=0;n<17;n++){
    let k=rd()*2-1,s=(1-Math.abs(k));
    hill.push([R(x+rx*k*.89),R(y-s*size*rd()*.53),R(size*(.19+rd()*.45)),R(size*(.1+.38*rd())*(.3+s))]);
  }
  const a=g.globalAlpha;g.globalAlpha=a*alpha;
  for(let u=0;u<colors.length;u++){
    for(const [hx,hy,rad,h] of hill){
      const x0=hx+R(size*.037)*u,h0=R(hy+size*.115*u);
      for(let j=-h;j<=h && h0+j<=base;j++){
        let d=R(rad*Math.sqrt(1-j*j/((h+.4)**2)));
        box(x0-d,h0+j,d*2+1,1,colors[u]);
      }
    }
    box(x-rx,base-3+u,rx*2,1,colors[u]);
  }
  for(let n=0;n<21;n++){
    let k=ri(-rx,rx);
    box(x+k,y+ri(-4,4),ri(2,Math.max(2,size*.65)),1,colors[ri(0,3)]);
  }
  g.globalAlpha=a;
}
function farIsland(p,x,y,r,c){
  const {g,poly,line,box,ri,rd,oval}=p;
  for(let i=-r;i<r;i+=2){
    let t=1-Math.abs(i/r);
    const h=r*(t*.66+rd()*.19);
    box(x+i,y-1,2,h,c);
    if(rd()<.28){
      const hh=ri(2,r*.48);
      poly([x+i-2,y,x+i,y-hh,x+i+3,y],c);
    }
    if(rd()<.06)box(x+i,y+R(h)+3,1,ri(1,3),c);
  }
  oval(x,y-1,r,r*.115,c);
  box(x+r*.4,y,1,r*1.46,'#8fd5ff66');
}
function sky(width,height,stage,night=false,k=-1,air=k,horizon=''){
  const g=make(width,height),p=painter(g,7473),{box,vgrad,halo,rd,ri,spark,oval}=p;
  const w=width,h=height;
  const col=night?['#090f27','#122049','#233766','#305078','#655182','#3e436e','#1a2b51','#0b162e']:['#0c152d','#182e56','#30518b','#507eba','#aaa1ce','#ffa98f','#69679e','#203760'];
  const warm=horizon==='dusk',cool=horizon==='dawn';
  const colors=warm?['#1d1d4d','#653c78','#db6471','#ff9355','#ffe4a5','#ffc584','#905995','#45285f']:
    cool?['#11264b','#465e91','#a99ed2','#fba3ac','#ffdeb3','#ffe9ae','#6c83ae','#304575']:!night&&k>=0?S.tones[k]:col;
  box(0,0,w,h,vgrad(0,h,colors));
  halo(w*.21,h*.31,h*.48,night?'#444aa5':'#6875ca',.36);
  halo(w*.6,h*.32,h*.28,night?'#184599':'#51bded',.22);
  const region=Math.min(stage,w);
  const r=R(Math.min(h*.063,region*.053));
  for(let i=0;i<w*h/555;i++){
    let x=ri(0,w),y=F(Math.pow(rd(),1.4)*h*.65);
    const c=rd()<.8?'#bde5ff':'#ffe4af';
    g.globalAlpha=.25+.73*rd();
    if(rd()<.048){spark(x,y,ri(1,2),c);halo(x,y,6,c,.3)}
    else box(x,y,1,1,c);
  }
  g.globalAlpha=1;
  const px=R(region*(warm?.905:cool?.795:.856)),py=R(h*(warm?.294:cool?.258:.226));
  if(horizon){
    halo(px,py,h*.41,warm?'#ff9139':'#ffd0ad',.7);
    for(let j=0;j<17;j++){
      const x=ri(-30,w),y=ri(.14*h,.46*h);
      box(x,y,ri(24,114),ri(1,2),warm?'#ffc98167':'#ffeee07c');
      box(x+20,y+3,ri(9,41),1,'#fff4ca6a');
    }
  }
  if(!S.skyMark(p,px,py,r,k,night))planet(p,px,py,r,night);
  // 季候已经变化而地貌还没跟上时，新的星体会先成为旧天体的小伴星。
  if(air!==k&&air>=0){
    const x=R(region*.695),y=R(h*.15),s=Math.max(5,R(r*.43));
    const satellites=painter(g,9251+air);
    if(!S.skyMark(satellites,x,y,s,air,night))planet(satellites,x,y,s,night);
    for(let j=0;j<6;j++)satellites.box(x+s*2.1+j*3,y+R(j*.49),1,1,'#fdf3d588');
  }
  const distant=night?['#8178ad','#665e96','#5b568d','#45477d']:['#f5c9d9','#caaed6','#b59bcd','#998ac4'];
  const bright=night?['#9d86b3','#78649a','#605688','#454577']:['#ffe3b7','#ffd2b8','#f3abc0','#e28fae'];
  const mid=night?['#56487b','#3c3967','#343460','#2b3059']:['#fbb8ae','#de91ab','#a77ead','#796ca1'];
  const dark=night?['#303967','#222750','#182342','#131e38']:['#a68abb','#756aa2','#5e5e91','#425181'];
  for(let k=0;k<10;k++)cloud(p,ri(0,w),ri(h*.39,h*.585),ri(7,h*.058),distant,.55);
  for(let x=-20;x<w+h*.1;x+=h*.18)cloud(p,x,h*(.62+rd()*.046),h*(.082+rd()*.092),distant);
  for(let x=-10;x<w+h*.1;x+=h*.15)cloud(p,x,h*(.704+rd()*.03),h*(.12+rd()*.08),bright);
  farIsland(p,region*.035,h*.586,R(h*.049),night?'#373860':'#8175a8');
  farIsland(p,region*.91,h*.522,R(h*.066),night?'#393e67':'#8171a0');
  farIsland(p,region*.865,h*.552,R(h*.019),night?'#393e67':'#8171a0');
  for(let x=-60;x<w+h*.3;x+=h*.215)cloud(p,x,h*(.825+rd()*.025),h*(.18+rd()*.08),mid);
  box(0,h*.8,w,h*.2,vgrad(h*.80,h*.20,night?['#362e5900','#202e53','#1b2141']:['#84699d00','#605f97','#364374']));
  for(let x=-10;x<w+h*.2;x+=h*.27)cloud(p,x,h*(1+rd()*.09),h*(.235+rd()*.19),dark);
  box(0,h*.7,w,h*.3,vgrad(h*.7,h*.30,['#0b142800','#0b142832','#0b1428df']));
  if(horizon){
    g.globalAlpha=.39;box(0,h*.3,w,h*.7,vgrad(h*.3,h*.7,warm?['#ff7e3300','#ff9255','#f26958','#3f2858']:['#ffcb9500','#ffecbb','#b3dfee','#4961b6']));g.globalAlpha=1;
  }
  if(k>=0&&!night&&!horizon){
    g.globalCompositeOperation='source-atop';g.globalAlpha=.32;
    box(0,h*.37,w,h*.63,vgrad(h*.37,h*.63,['#10183600',S.tones[k][3],S.tones[k][6],S.tones[k][7]]));g.globalAlpha=1;
  }
  return g.canvas;
}
function skybox(){
  let layers={},last='',lastMix='';
  return {draw(g,w,h,stage,world,light,force=false){
    const {ground,air}=S.bio(world);
    const key=[w,h,stage,ground,air].join('/');
    if(last!==key){last=key;layers={};lastMix=''}
    const {night,dawn=0,dusk=0}=light;
    const m=[R(night*36),R(dawn*24),R(dusk*24)].join('.');
    if(!force&&lastMix===m)return;
    lastMix=m;
    const layer=(name,alpha)=>{
      if(alpha<=0)return;
      layers[name]??=sky(w,h,stage,name==='night',ground,air,name==='dawn'||name==='dusk'?name:'');
      g.globalAlpha=S.clamp(alpha);
      g.drawImage(layers[name],0,0,g.canvas.width,g.canvas.height);
    };
    if(night>=.999)layer('night',1);
    else{
      layer('day',1);
      if(dawn||dusk){
        const a=dawn+dusk;
        layer(dawn?'dawn':'dusk',a);
        layer('night',Math.max(0,night-a*(dawn?.20:.16)));
      }else layer('night',night);
    }
    g.globalAlpha=1;
  },reset(){last='';lastMix='';layers={}}};
}
Object.assign(S,{sky,skybox});
})();
