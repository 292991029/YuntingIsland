(() => {
'use strict';
const S=Silicon,{R,F,painter,TAU}=S;
const tones=[
 ['#09182e','#10355e','#2c7897','#54b8c1','#a5e4eb','#ffceaa','#6669bb','#24345d'],
 ['#0f1526','#382746','#80434d','#c45f40','#f59643','#ffc656','#954345','#332441'],
 ['#13162d','#31345f','#68628b','#c18397','#edaa99','#ffce9b','#9b667d','#353852'],
 ['#0a203d','#123f69','#1b719c','#35acbb','#94e1cd','#fedb9a','#498da5','#173050'],
 ['#110e2a','#281c55','#482a76','#6e48ae','#ad79cb','#fd99c4','#7553a0','#232351'],
 ['#150f2c','#422159','#8d346c','#d05474','#ed865c','#ffbf68','#95455f','#332646'],
 ['#091e34','#15455c','#25696c','#54a494','#97c9a6','#ffdf9d','#5a918d','#173050']
];
function skyMark(p,x,y,r,k,night){
  const {g,box,line,rd,ri,oval,halo,ring,spark,poly}=p,a=S.landscapes[k];
  if(k===-1)return false;
  halo(x,y,r*2.55,a.light,.19);
  if(k===0){
    for(let j=0;j<3;j++)for(let u=-r*5;u<r*5;u++){
      let v=y+Math.sin(u/r+j*.6)*r*.54+j*11,sz=r*.63*(.8+Math.cos(u/r)*.3);
      g.globalAlpha=.078*Math.sin((u/r+5)*.314);
      box(x+u,v-sz,1,sz,'#4feedd');
    }
    g.globalAlpha=1;
    return false;
  }
  if(k===1){
    const c=night?'#cf9e83':'#ffd68e';
    for(let i=0;i<3;i++)ring(x,y,r*(1.35+i*.1),r*(1.35+i*.1),c+'66');
    halo(x,y,r*1.8,'#fdb34e',.32);oval(x,y,r,r,night?'#9d6563':'#fe9445');
    oval(x-1,y-2,r-2,r-2,night?'#c98961':'#ffcf61');oval(x-3,y-3,r-6,r-6,'#ffeda4');
    for(let j=0;j<48;j++){
      let t=TAU*j/48,u=Math.cos(t),v=Math.sin(t),m=j%4?1.3:1.1;
      line(x+r*m*u,y+r*m*v,x+r*1.48*u,y+r*1.48*v,c);
      if(j%4===0)box(x+r*1.47*u-1,y+r*1.47*v-1,3,3,c);
    }
    line(x,y,x-r*.29,y-r*.69,'#ba5738',2);line(x,y,x+r*.61,y-r*.22,'#ba5738',2);
    oval(x,y,3,3,c);return true;
  }
  if(k===2){
    const tint=night?'#fff0d7':'#ff887a';
    halo(x,y,r*1.87,tint,.46);oval(x,y,r,r,tint);oval(x,y-r*.1,r*.9,r*.86,night?'#ffeed4':'#ff967e');
    for(let i=0;i<5;i++){
      let x0=x+(i%2?-1:1)*(r+ri(0,28)),y0=y+r*.46+i*4;
      box(x0-32,y0,69,1,'#fff0c792');box(x0-19,y0-1,42,3,'#ffe7bd8f');
    }
    for(let j=0;j<5;j++){
      const x0=x-r*2+j*r*.37,y0=y-r*.17+Math.sin(j*.88)*r*.43;
      p.path([x0-5,y0-4,x0,y0,x0+6,y0-2],'#322446');box(x0-2,y0-1,4,1,'#442741');
    }return true;
  }
  if(k===3){
    halo(x,y,r*1.55,'#ffefa8',.63);oval(x,y,r*.76,r*.76,'#fff3bd');
    ring(x,y,r*1.04,r*1.04,'#fffbdba6');ring(x,y,r*1.2,r*1.2,'#fff0b48d');
    for(let j=0;j<8;j++){
      let t=TAU*j/8,u=Math.cos(t),v=Math.sin(t);
      poly([x+r*u-3*v,y+r*v+3*u,x+r*u*1.47,y+r*v*1.47,x+r*u+3*v,y+r*v-3*u],'#ffe191');
    }
    return true;
  }
  if(k===4){
    halo(x,y,r*2.4,'#b5a4fc',.48);
    for(let i=-r;i<=r;i++){
      const len=R(Math.sqrt(r*r-i*i));
      const d=R(Math.sqrt(Math.max(0,(r*.92)**2-(i+r*.27)**2)));
      const left=-len,right=Math.min(len,R(r*.38)-d);
      if(right>left)box(x+left,y+i,right-left,1,'#ffe3c8');
    }
    spark(x+r*.57,y-4,4,'#fffed7');spark(x+r*.93,y-r*.4,2,'#ffeaff');
    for(let i=0;i<4;i++)ring(x,y+r*.58,r*1.6+i*3,r*.21,'#ffdbf974',-.15,.2,2.85);
    return true;
  }
  if(k===5){
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*r*1.05,v=y+r*.45*Math.sin(j*3.95),c=['#ffc284','#ff96a9','#ffe492','#ffcb86'][j];
      halo(u,v,r*.85,c,.36);
      for(let l=0;l<19;l++){
        let t=l*TAU/19,rx=r*(.33+rd()*.45),dx=Math.cos(t)*rx,dy=Math.sin(t)*rx;
        line(u+dx*.36,v+dy*.36,u+dx*.92,v+dy*.92,c+'b8');
        box(u+dx,v+dy,2,2,c);
      }
    }return true;
  }
  if(k===6){
    halo(x,y,r*2,'#ffef86',.46);oval(x,y,r,r,'#fff8b4');
    for(let i=0;i<12;i++)oval(x+ri(-r,r),y+ri(0,r),ri(2,7),2,'#fae58175');
    for(let j=0;j<6;j++)spark(x+ri(-r*2,r*2),y+ri(-r,r),1,'#fffdd9');
    return true;
  }
}
Object.assign(S,{tones,skyMark});
})();
