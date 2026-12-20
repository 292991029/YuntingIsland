/* 日常工具的独立轮廓。复用调色板和像素笔刷，无外部图片。 */
(() => {
'use strict';
const S=globalThis.Silicon;
function extraArt(id,o){
  const {p,rect,ball,log,table,wheel,steam,flower,pot,a,b,frame}=o;
  const {g,box,oval,line,path,poly,ring,spark,halo}=p;
  const ink='#202039',rim='#63314a',wood='#a55039',gold='#fcb745',high='#ffed9f',white='#fff9d9',
    red='#ef4a49',blue='#266ca3',ice='#5be5e5',green='#399557',lime='#b7ed64',pink='#fa88b9',indigo='#7249ac';
  const flame=(x,y)=>{halo(x,y,15,gold,.64);oval(x,y,4,6+b,red);oval(x,y+1,3,4,gold);oval(x,y+1,1,3,white)};
  const nut=(x,y)=>{box(x-1,y-1,3,3,ink);box(x,y-1,1,2,high)};
  if(id==='lantern'){
    rect(-16,-3,18,3,wood);log(-10,-2,-10,-37,wood);
    log(-10,-21,3,-34,wood);rect(-15,-36,29,3,rim);box(-14,-36,27,1,gold);
    ball(-10,-38,2,gold);
    const x=8+b;
    line(8,-33,x,-29,ink,2);
    oval(x,-19,10,12,ink);oval(x,-19,9,10,red);oval(x,-19,6,10,gold);
    halo(x,-18,13,gold,.84);oval(x,-19,3,9,high);oval(x,-18,1,6,white);
    rect(x-5,-29,11,3,wood);rect(x-5,-11,11,3,rim);
    for(let j=-2;j<=2;j+=2)line(x+j,-7,x+j-b,-3,red);
  }else if(id==='teapot'){
    ring(11,-18,9,9,ink);ring(11,-18,8,8,gold);ring(11,-18,7,7,wood);
    poly([-8,-17,-22,-25,-17,-11,-6,-4],ink);poly([-9,-16,-20,-22,-16,-12,-6,-7],gold);
    oval(0,-12,14,12,ink);oval(0,-12,13,11,red);
    rect(-9,-24,18,4,gold);ball(0,-27,3,gold);
    oval(-4,-13,5,4,white);box(-5,-15,2,5,red);
    rect(-12,-4,25,3,wood);steam(-17,-25);
    rect(9,-9,11,8,white);box(9,-8,11,2,wood);box(9,-3,11,1,blue);
  }else if(id==='map'){
    // 从一角卷起的海图，罗盘和散开的绳子垂在底边。
    poly([-20,-33,18,-24,12,-1,-21,-9],ink);
    poly([-19,-31,17,-23,12,-3,-19,-10],high);
    rect(-20,-34,6,28,wood);rect(-21,-35,8,5,gold);rect(-21,-10,8,5,gold);
    box(-19,-30,2,19,white);
    path([-12,-14,-10,-21,-4,-20,0,-23,6,-17,12,-16],blue,2);
    line(6,-16,11,-9,red,2);line(6,-10,11,-16,red,2);
    line(-11,-28,-13,-10,wood);line(1,-26,-1,-6,wood);
    box(-8,-17,4,2,green);box(-5,-15,3,3,lime);
    ball(14,-28,7,rim);ball(14,-28,5,white);
    line(12-b,-24,16+b,-32,red,2);box(14,-29,2,2,ink);spark(17,-34,2,white);
    path([-15,-7,-4,-1,10,-1,19,-6],gold);
  }else if(id==='starwheel'){
    rect(-3,-18,7,16,wood);rect(-14,-3,29,4,gold);
    ball(0,-21,16,gold);ball(0,-21,13,blue);
    for(let j=0;j<12;j++){
      let u=6.283*j/12;
      box(Math.cos(u)*11,-21+Math.sin(u)*11,1,2,white);
    }
    const x=Math.cos(a)*10,y=-21+Math.sin(a)*10;
    line(-x,-42-y,x,y,white,2);line(0,-21,x,y,red,2);ball(0,-21,2,gold);
    ring(0,-21,21,5,high,-.23);spark(x,y,2,white);
  }else if(id==='lily'){
    oval(0,-4,21,4,ink);oval(0,-5,20,3,green);
    line(-14,-5,-6,-4,lime);line(6,-6,16,-6,lime);
    log(0,-5,0,-18,green);oval(-6,-11,6,2,lime);oval(7,-9,5,2,green);
    halo(0,-24,16,pink,.79);
    for(const i of [0,-1,1,-2,2]){
      const x=i*9,y=-36+Math.abs(i)*5+b;
      poly([0,-14,x-6,y+6,x,y-4,x+6,y+6,2,-14],ink);
      poly([0,-15,x-4,y+6,x,y-2,x+4,y+6,1,-15],i%2?pink:white);
    }
    ball(0,-18,4,gold);spark(-13,-29+b,2,white);
  }else if(id==='moonboat'){
    for(let j=0;j<5;j++)box(-19+8*j,-1+Math.sin(a+j),6,1,ice);
    const y=-2+b*.6;
    rect(-2,-25+y,5,16,white);flame(0,-30+y);
    poly([-22,-17+y,-8,-12+y,0,-21+y,8,-13+y,22,-17+y,14,-2+y,-12,-2+y],ink);
    poly([-19,-15+y,-6,-10+y,0,-18+y,7,-11+y,19,-15+y,12,-4+y,-11,-4+y],white);
    poly([-19,-15+y,-2,-9+y,-11,-4+y],pink);poly([-9,-4+y,19,-15+y,12,-4+y],ice);
    line(0,-18+y,1,-10+y,wood);box(-7,-6+y,16,1,blue);
  }else if(id==='bread'){
    oval(-1,-5,22,5,ink);oval(-1,-6,21,4,white);
    const d=Math.abs(b);
    for(const k of [-1,1]){
      const x=k*(8+d*2),y=-15+k*2;
      oval(x,y,9,12,ink);oval(x,y,8,11,wood);oval(x,y-2,7,8,gold);
      oval(x-k*5,y,4,10,ink);oval(x-k*5,y,3,9,high);
      box(x-k*5,y-4,2,2,wood);box(x-k*6,y+3,2,2,gold);
      for(let j=-1;j<=1;j++)line(x+2*k,y-6+j*4,x+5*k,y-9+j*4,high,2);
    }
    steam(-13,-26);steam(8,-24);
  }else if(id==='egg'){
    // 切下一角的果派，露出红色夹馅。
    poly([-20,-13,13,-28,18,-22,18,-7,-20,0],ink);
    poly([-18,-11,16,-22,16,-8,-18,-2],gold);
    poly([-18,-8,16,-19,16,-10,-18,-3],red);
    for(let j=0;j<7;j++)box(-14+j*4,-7-j,2,2,j%2?high:pink);
    poly([-20,-13,10,-29,20,-21,18,-14,-18,-8],ink);
    poly([-17,-13,10,-27,18,-21,16,-15,-16,-10],gold);
    for(let i=0;i<3;i++)line(-7+i*7,-16-i*3,-3+i*7,-12-i*2,high,2);
    line(7,-26,13,-37,green,2);oval(16,-36,5,2,lime);ball(6,-27,5,red);box(4,-30,2,2,white);
    log(-14,-4,-20,-23,ice);for(let j=-2;j<=2;j+=2)line(-20+j,-23,-21+j,-29,white);
  }else if(id==='bell'||id==='handbell'){
    if(id==='bell'){
      for(const x of [-17,15])rect(x,-33,3,32,wood);rect(-20,-35,41,5,red);
      rect(-20,-4,41,4,wood);rect(-1,-31,3,12,gold);
    }else{
      rect(-2,-37,5,18,wood);ball(0,-37,3,gold);rect(-6,-25,13,4,red);
    }
    const x=b;
    ball(2*x,-7,4,rim);ball(x,-19,10,gold);
    poly([x-11,-21,x+11,-21,x+15,-7,x-15,-7],ink);
    poly([x-9,-22,x+9,-22,x+12,-8,x-12,-8],gold);
    rect(x-14,-11,29,4,gold);box(x-12,-11,23,1,high);box(x-6,-23,3,10,high);
    if(b)for(let s of [-1,1])path([s*14,-22,s*17,-20,s*18,-16],white);
  }else if(id==='owl'){
    path([0,0,-5,-7,3,-13,b,-18],red,2);rect(-3,-7,7,3,gold);
    for(const s of [-1,1]){
      poly([b,-30,s*22,-35+b,s*19,-20,b,-12],ink);
      poly([b,-28,s*20,-32+b,s*17,-21,b,-15],indigo);
      box(s*16,-26,2,6,pink);
    }
    ball(b,-25,12,rim);
    for(const s of [-1,1]){ball(b+s*6,-26,6,high);ball(b+s*6,-26,2,ink);box(b+s*6-1,-28,1,2,white)}
    poly([b-3,-21,b+4,-21,b,-16],gold);
  }else if(id==='mirror'){
    log(-14,-2,2,-19,wood);log(14,-2,1,-19,wood);log(0,-3,0,-19,wood);
    path([-15,-26,-13,-17,0,-13,13,-17,15,-26],gold,2);
    const x=b;
    oval(x,-26,9+Math.abs(b),13,ink);oval(x,-26,8+Math.abs(b),12,gold);oval(x,-26,6+Math.abs(b),10,ice);
    line(x-6,-23,x+1,-33,white,2);line(x-2,-18,x+6,-28,white);
    for(const i of [-1,1])ball(i*14,-24,3,gold);
    line(x+5,-30,18,-36+b,high);
    spark(18,-36+b,3,white);
  }else if(id==='market'){
    for(let x of [-16,15])rect(x,-28,2,21,wood);
    rect(-17,-10,35,5,wood);box(-16,-10,33,2,gold);
    log(14,-29,14,-40,gold);
    poly([14,-40,3,-37,14,-34],red);
    poly([-20,-30,-12,-35,3,-38,18,-32,20,-29],ink);
    poly([-17,-30,-10,-34,3,-36,16,-31,17,-30],gold);
    for(let j=0;j<7;j++){const x=j*5-17;rect(x,-30,5,8,j%2?white:red);oval(x+2,-22,2,2,j%2?white:red)}
    for(const x of [-9,-2,6,13])ball(x,-13,3,x%2?gold:lime);
    for(const x of [-12,12])wheel(x,-4,4);
  }else if(id==='letter'){
    const y=-20+b;
    poly([-22,y-13,-8,y-6,-2,y-18,6,y-3,15,y-10,23,y-7,16,y-2,9,y+4,-5,y+7,-18,y+3],ink);
    poly([-19,y-10,-7,y-3,-3,y-15,6,y-1,16,y-8,20,y-7,13,y-1,8,y+3,-4,y+5,-15,y+2],white);
    box(15,y-7,2,2,ink);poly([-16,y+11,0,y-1,11,y,-4,y+5],ice);
    rect(-5,y+4,17,11,red);path([-5,y+4,3,y+10,11,y+4],white);box(2,y+8,3,3,gold);
  }else if(id==='silkwheel'){
    const coil=(x,y,color,c)=>{
      rect(x-5,y-21,11,21,color);
      for(let j=0;j<4;j++)line(x-5,y-17+4*j,x+4,y-19+4*j,c);
      rect(x-7,y-21,15,3,wood);rect(x-7,y-3,15,3,gold);
    };
    coil(-12,-2,red,pink);
    g.save();g.translate(5,-11);g.rotate(.64);coil(0,0,blue,ice);g.restore();
    path([12,-21,18,-14,16,-9,7,-10,4,-4,-5,-4],lime,2);
    line(-12,-24,2,-32,gold);line(-12,-22,5,-30,pink);spark(18,-30+b,2,white);
  }else if(id==='beam'){
    for(let x=-17;x<=17;x+=17)rect(x-2,-17,5,17,wood);
    for(let j=-18;j<19;j+=9)log(j,-17,j===18?j:j+9,j%2?-28:-6);
    rect(-20,-20,41,4,gold);rect(-20,-9,41,4,gold);
    for(let x=-16;x<=17;x+=8)nut(x,-18);
    for(let x=-18;x<=18;x+=18)rect(x-1,-26,3,8,wood);
    path([-18,-27,-9,-24,0,-27,9,-24,18,-27],red,2);
  }else if(id==='seedbox'){
    // 斜开的盖子、高矮不一的豆苗，和已经滚到地上的种子。
    poly([-13,-9,-23,-30,-17,-34,-7,-12],ink);
    poly([-13,-11,-21,-29,-18,-32,-9,-11],wood);
    line(-13,-14,-20,-30,high,2);
    rect(-13,-15,28,14,wood);rect(-14,-16,30,4,gold);
    for(const i of [-1,0,1]){
      const x=8*i+2,y=[-21,-35,-25][i+1],tip=x+Math.round(Math.sin(i+a)*2);
      line(x,-16,tip,y,green,2);
      oval(tip-3,y+1,4,2,lime);oval(tip+3,y+4,4,2,green);
      if(!i)oval(tip+2,y,4,2,lime);
    }
    rect(-6,-9,14,6,white);box(-3,-7,7,2,green);
    ball(15,-4,3,wood);ball(20,-2,2,gold);ball(-17,-3,2,high);
  }else if(id==='stamp'){
    rect(-17,-10,23,10,white);box(-16,-2,21,2,pink);
    oval(-6,-5,4,2,red);for(let j=-1;j<=1;j++)oval(-6+j*4,-8+Math.abs(j),1,1,red);
    const x=b*2;
    log(-1+x,-15,8+x,-29,wood);ball(9+x,-31,7,red);oval(8+x,-34,3,2,pink);
    poly([-14+x,-20,-9+x,-25,10+x,-14,6+x,-8],ink);
    poly([-12+x,-20,-9+x,-23,8+x,-13,6+x,-10],gold);
    line(-12+x,-20,5+x,-11,red,2);
    rect(11,-7,10,6,rim);box(12,-7,8,2,red);
  }else if(id==='aquarium'){
    log(-8,-3,-13,1,wood);log(8,-3,13,1,wood);
    ball(0,-18,13,blue);oval(0,-17,12,11,ice);rect(-10,-32,21,5,white);oval(0,-30,9,2,blue);
    for(let j=0;j<3;j++)ring(4+j*4,-32-j*3+b,1+j%2,1+j%2,ice);
    oval(0,-8,9,2,gold);oval(-9,-20,2,4,white);line(8,-7,10,-16,green,2);
    poly([b-4,-15,b-12,-19,b-11,-10],red);oval(b,-15,6,4,red);oval(b+2,-15,3,4,gold);box(b+3,-16,2,2,ink);
    for(let j=0;j<3;j++)oval(4+j*2,-19-(frame+j*3)%9,1,1,white);
  }else if(id==='harp'){
    log(-14,-4,-14,-32,wood);log(14,-3,-16,-35,gold);log(-12,-30,12,-27,gold);log(13,-27,13,-3,wood);
    for(let j=0;j<6;j++){let x=-8+j*4;line(x,-29+j*.45,x+Math.sin(a+j),-24+j*4,j%2?high:ice)}
    rect(-17,-4,35,4,gold);ball(13,-28,4,gold);spark(13,-28,2,white);
  }else if(id==='dragon'){
    const y=-20+b;
    path([-2,-6,-13,-5,-20,-15,-18,-20],ink,4);path([-2,-6,-13,-5,-19,-15,-17,-20],lime,2);
    ball(-3,-10,9,green);oval(-2,-10,5,7,high);
    poly([-9,y,-13,y-16,0,y-8,6,y-16,10,y],ink);ball(2,y,10,lime);
    rect(5,y,13,8,lime);box(12,y+2,2,2,ink);ball(4,y-3,4,white);box(4,y-5,2,4,ink);box(9,y+7,2,3,white);
    rect(-9,-3,7,3,green);rect(1,-3,7,3,green);
    if(b>0)flame(20,y);
  }else if(id==='chequer'){
    for(let j of [-1,1])rect(j*16,-34,2,32,gold);
    rect(-18,-34,38,13,ink);
    for(let i=0;i<9;i++)for(let j=0;j<3;j++)if((i+j)%2===0)box(-17+i*4,-33+j*4,4,4,white);
    rect(-19,-8,40,3,wood);line(-15,-15,17,-15+b,red,2);
    for(const x of [-16,16])ball(x,-3,3,gold);
    spark(1,-36,3,high);
  }else if(id==='pot'){
    rect(-11,-15,23,14,wood);rect(-14,-18,29,5,red);
    box(-7,-12,3,10,gold);line(0,-17,b,-33,green,3);oval(-5,-27,6,3,lime);oval(6,-24,6,3,green);
    flower(b,-34,pink);oval(b,-34,4,4,gold);
  }else if(id==='ballooncar'){
    const y=-28+b;
    line(-10,y+4,-4,y+23,ink);line(10,y+4,4,y+23,ink);
    oval(0,y,14,14,ink);oval(0,y,13,13,red);oval(0,y,9,13,high);oval(0,y,4,13,gold);
    rect(-6,y+10,13,3,red);rect(-6,y+19,13,7,wood);box(-5,y+20,11,2,gold);
    box(-8,y-6,4,3,white);
  }else if(id==='easel'){
    log(-15,-1,-2,-37);log(12,-1,-2,-37);
    rect(-13,-34,23,23,wood);rect(-11,-32,19,19,white);box(-10,-31,17,14,ice);
    poly([-10,-17,-6,-24,0,-19,4,-22,7,-15,-10,-15],green);oval(3,-28,3,3,gold);
    rect(-16,-12,30,3,wood);box(-6,-37,10,4,wood);
    const dy=b*2;
    log(14,-4,19,-24+dy,red);ball(19,-26+dy,2,creamColor);
    oval(10,-5,9,4,ink);oval(10,-5,8,3,high);
    for(let j=0;j<3;j++)box(5+j*4,-6,2,2,[blue,red,green][j]);
  }else if(id==='lunch'){
    for(const k of [0,1]){
      const x=k?-8:7,y=-12-12*k;
      rect(x-12,y,25,10,k?red:wood);box(x-11,y+1,23,2,gold);
      box(x-9,y+4,19,5,white);box(x-7,y+5,8,3,lime);box(x+2,y+5,4,3,red);
      rect(x-14,y-3,28,4,rim);box(x-13,y-3,26,1,gold);
    }
    rect(-14,-32,13,5,gold);box(-12,-31,9,2,ink);
    box(-9,-27,4,14,red);ball(-7,-20,3,gold);
    log(10,-16,19,-37,wood);log(14,-15,21,-34,gold);steam(-18,-27);
  }else if(id==='drumline'){
    log(-16,-18,16,-19,wood);log(-16,-7,16,-7,wood);
    for(let j=-3;j<=3;j++){
      const x=j*5;rect(x-2,-22+j*1.5,4,18-j*2,[red,gold,lime,ice,pink,red,high][j+3]);box(x,-17,1,2,ink);
    }
    for(let s of [-1,1]){log(17*s,-34,6*s,-27+s*b*2);ball(6*s,-27+s*b*2,3,white)}
  }else if(id==='bottles'){
    for(const j of [-1,1,0]){
      const x=j*11,y=-4-Math.abs(j)*5;
      rect(x-3,y-23,7,10,ice);rect(x-6,y-16,13,17,tealColor);rect(x-5,y-14,11,12,ice);
      rect(x-4,y-27,9,5,wood);rect(x-3,y-12,7,8,white);box(x-1,y-9,4,2,red);box(x-3,y-21,2,4,white);
      if(j===1)spark(x+3,y-18,2+b,high);
    }
  }else throw Error('没有这个云台物件 '+id);
}
const tealColor='#2689ab',creamColor='#fffbe2';
S.extraArt=extraArt;
})();
