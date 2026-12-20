/* 轻量像素绘图工具。所有世界素材均在本地生成。*/
(() => {
'use strict';
const S=Silicon;
const R=Math.round, F=Math.floor, TAU=Math.PI*2;
function random(s){
  return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};
}
function make(w,h){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;return g;
}
function color(a,b,u){
  const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16),t=S.clamp(u);
  const c=k=>R(((x>>k)&255)*(1-t)+((y>>k)&255)*t);
  return '#'+(16777216+(c(16)<<16)+(c(8)<<8)+c(0)).toString(16).slice(1);
}
function painter(g,seed=511){
  const tr=g.getTransform(),sx=tr.a,sy=tr.d,hd=sx>1.01&&sy>1.01;
  const rd=random(seed),ri=(x,y)=>F(rd()*(y-x+1))+x,pick=a=>a[ri(0,a.length-1)];
  function box(x,y,w,h,c){
    if(!c)return; if(g.fillStyle!==c)g.fillStyle=c;
    x=R(x);y=R(y);w=R(w);h=R(h);
    if(hd){
      const a=R(x*sx),b=R(y*sy);
      g.fillRect(a/sx,b/sy,(R((x+w)*sx)-a)/sx,(R((y+h)*sy)-b)/sy);
    }else g.fillRect(x,y,w,h);
  }
  function line(x0,y0,x1,y1,c,w=1){
    x0=R(x0);y0=R(y0);x1=R(x1);y1=R(y1);
    const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;
    let err=dx+dy;
    if(g.fillStyle!==c)g.fillStyle=c;
    while(true){
      g.fillRect(x0,y0,w,w);
      if(x0===x1&&y0===y1)break;
      const e2=err*2;
      if(e2>=dy){err+=dy;x0+=sx}
      if(e2<=dx){err+=dx;y0+=sy}
    }
  }
  function path(pts,c,w=1){
    for(let i=2;i<pts.length;i+=2)line(pts[i-2],pts[i-1],pts[i],pts[i+1],c,w);
  }
  function poly(p,c){
    let max=-1e5,min=1e5;
    for(let i=1;i<p.length;i+=2){max=Math.max(p[i],max);min=Math.min(p[i],min)}
    for(let y=Math.ceil(min);y<max;y++){
      let cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        const a=p[i+1],b=p[j+1];
        if((a<=y&&y<b)||(b<=y&&y<a))cuts.push(R(p[i]+(y-a)/(b-a)*(p[j]-p[i])));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length-1;i+=2)box(cuts[i],y,Math.max(1,cuts[i+1]-cuts[i]),1,c);
    }
  }
  function oval(x,y,rx,ry,c){
    x=R(x);y=R(y);ry=R(Math.max(0,ry));
    for(let i=-ry;i<=ry;i++){
      let xx=F(rx*Math.sqrt(1-i*i/((ry+.28)*(ry+.28))));
      box(x-xx,y+i,xx*2+1,1,c);
    }
  }
  function ring(x,y,rx,ry,c,tilt=0,s=0,e=TAU){
    const n=Math.ceil((e-s)*Math.max(rx,ry)*1.2);
    for(let i=0;i<=n;i++){
      const a=s+(e-s)*i/n,dx=Math.cos(a)*rx;
      box(x+dx,y+ry*Math.sin(a)+tilt*dx,1,1,c);
    }
  }
  function halo(x,y,r,c,alpha=.48){
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c);grad.addColorStop(.26,c+'9a');grad.addColorStop(1,c+'00');
    const a=g.globalAlpha;g.globalAlpha=a*alpha;box(x-r,y-r,r*2,r*2,grad);g.globalAlpha=a;
  }
  function spark(x,y,r,c){
    box(x-r,y,r*2+1,1,c);box(x,y-r,1,r*2+1,c);if(r>=3)oval(x,y,1,1,c);
  }
  function vgrad(y,h,colors){
    const grad=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col));return grad;
  }
  function dotty(pts,x,y){
    let hit=false;
    for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
      const a=pts[i+1],b=pts[j+1];
      if((a>y)!==(b>y)&&x<(pts[j]-pts[i])*(y-a)/(b-a)+pts[i])hit=!hit;
    }
    return hit;
  }
  return {g,rd,ri,pick,box,line,poly,path,oval,ring,halo,spark,vgrad,dotty};
}
Object.assign(S,{painter,make,color,random,R,F,TAU});
})();
