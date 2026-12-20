/* 云台上的小发明。48×48 原创像素道具，图鉴、作息表与岛上的动画同源。 */
(() => {
'use strict';
const S=globalThis.Silicon,{R,F,make,painter,TAU}=S,cache=new Map();
function itemArt(id,time=0){
  const frame=F(time*6)%12,key=id+'/'+frame;
  if(cache.has(key))return cache.get(key);
  const g=make(48,48),p=painter(g),a=frame*TAU/12,b=R(Math.sin(a)*2);
  const {box,oval,line,poly,ring,spark,path,halo}=p;
  const ink='#202039',rim='#63314a',wood='#a55039',gold='#fcb745',high='#ffed9f',white='#fff9d9',
    red='#ef4a49',blue='#266ca3',ice='#5be5e5',green='#399557',lime='#b7ed64',pink='#fa88b9',indigo='#7249ac';
  g.translate(24,41);
  const rect=(x,y,w,h,c)=>{box(x-1,y-1,w+2,h+2,ink);box(x,y,w,h,c)};
  const ball=(x,y,r,c)=>{oval(x,y,r+1,r+1,ink);oval(x,y,r,r,c)};
  const log=(x,y,u,v,c=gold)=>{line(x-1,y-1,u-1,v-1,ink,3);line(x,y,u,v,c)};
  const table=()=>{for(const x of [-11,9])rect(x,-7,3,7,wood);rect(-15,-9,31,3,gold);box(-15,-8,31,2,wood)};
  const wheel=(x,y,r)=>{ball(x,y,r,rim);ring(x,y,r-1,r-1,gold);line(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,high);box(x-1,y-1,3,3,white)};
  const steam=(x,y)=>{for(let j=0;j<4;j++){let v=(frame+j*3)%12;oval(x+Math.sin(v+j)*1.6,y-v,1+v*.16,1+v*.14,white+(v<7?'dc':'69'))}};
  const flower=(x,y,c)=>{for(let j=0;j<5;j++)oval(x+Math.sin(TAU*j/5)*3,y+Math.cos(TAU*j/5)*3,2,2,c);oval(x,y,2,2,high)};
  const pot=(x,y)=>{rect(x-5,y-7,11,7,wood);rect(x-6,y-8,13,2,red);box(x-4,y-5,2,4,gold)};
  if(S.extras[id]){
    S.extraArt(id,{p,rect,ball,log,table,wheel,steam,flower,pot,a,b,frame});
  }else if(id==='sun'){
    // 两道不同高度的温室斜顶，右侧向外伸出集光叶片。
    rect(-17,-24,18,22,blue);rect(1,-13,15,11,ice);
    poly([-20,-23,-9,-38,4,-23],ink);poly([-17,-24,-9,-35,1,-24],ice);
    poly([-9,-35,-1,-24,-9,-24],white);
    poly([-1,-13,5,-21,19,-13],ink);poly([2,-14,6,-19,15,-14],white);
    for(let x of [-15,-9,-3])box(x,-23,1,18,ice);
    for(let x of [-12,-5,8]){line(x,-3,x,-10,green,2);flower(x,-11+R(Math.sin(a+x)),x<0?red:pink)}
    rect(-19,-3,38,3,wood);rect(-19,-24,22,2,gold);
    log(6,-18,11,-28,green);oval(14,-29,6,3,lime);oval(9,-26,4,2,green);
    spark(-8,-33,3+b,white);
  }else if(id==='prism'){
    halo(0,-18,23,ice,.8);poly([-15,-9,0,-33,17,-9,1,-3],ink);
    poly([-12,-10,0,-30,13,-10,0,-5],ice);poly([0,-30,14,-10,1,-5,3,-14],blue);
    path([-12,-10,2,-14,14,-10,0,-30,-12,-10],white);
    line(-21,-20,-5,-16,white,2);
    for(let j=0;j<4;j++)line(4,-16+j,22,-25+j*4+b,[red,gold,lime,pink][j],2);
    rect(-12,-3,25,3,indigo);spark(0,-31,3,white);
  }else if(id==='theatre'){
    for(const x of [-14,12])rect(x,-25,3,28,rim);
    rect(-12,-23,25,19,white);
    poly([-21,-33,-12,-30,-3,-35,0,-40,3,-35,13,-30,22,-33,16,-24,-16,-24],ink);
    poly([-18,-31,-11,-29,0,-36,10,-29,19,-31,14,-26,-13,-26],red);
    for(const s of [-1,1]){
      line(0,-35,s*10,-28,gold);line(s*10,-28,s*18,-30,high);
      box(s*14-2,-26,4,16,red);box(s*14-2,-13,4,2,gold);
      line(20*s,-29,20*s,-14+s*4,ink);ball(20*s,-14+s*4+b*s,2,gold);
    }
    box(-15,-26,31,2,gold);
    oval(-2+b,-12,5,5,ink);oval(-4+b,-17,2,4,ink);oval(1+b,-19,1,4,ink);
    box(b,-13,1,1,white);oval(5+b,-10,2,2,ink);rect(-19,-5,39,3,rim);box(-19,-5,39,1,gold);
  }else if(id==='cart'||id==='race'){
    for(let j=0;j<(id==='race'?2:1);j++){
      g.save();
      if(id==='race'){g.translate(j?3-b:-7+b,j?-1:-13);g.scale(.77,.77)}
      rect(-14,-14,28,10,j?blue:red);box(-14,-14,28,2,high);rect(-16,-7,33,3,wood);
      wheel(-9,-3,4);wheel(9,-3,4);
      if(id==='cart'){
        for(let i=0;i<3;i++){
          ball(-8+i*8,-16,4,gold);box(-9+i*8,-18,1,3,white);
        }
        rect(-14,-25,2,12,wood);rect(-12,-24,7,4,ice);steam(3,-22);
      }else{rect(4,-21,9,8,ice);box(6,-20,2,4,white);box(0,-11,4,2,white)}
      g.restore();
    }
  }else if(id==='oven'){
    rect(6,-29,6,16,rim);rect(5,-30,8,2,wood);steam(9,-31);
    ball(0,-13,14,wood);rect(-15,-12,31,12,wood);oval(0,-10,10,10,ink);box(-11,-10,23,9,ink);
    oval(0,-7,8,6,red);oval(-1,-6,5,5+b,gold);oval(2,-5,3,4,white);rect(-17,-3,35,3,rim);
    for(let i=-2;i<=2;i++)box(i*5-1,-23+Math.abs(i)*2,4,3,gold);
  }else if(id==='crane'){
    log(-11,-2,-11,-29);log(-7,-2,-7,-29);log(-12,-14,7,-29);rect(-16,-31,33,3,gold);
    wheel(-10,-29,5);wheel(12,-29,3);line(12,-27,12,-13+b,ink,2);
    log(12,-14+b,4,-9+b);log(12,-14+b,19,-9+b);rect(1,-9+b,21,5,wood);box(1,-9+b,21,1,high);
    rect(-17,-4,16,4,rim);for(let j=0;j<4;j++)line(-11,-6-j*4,-7,-10-j*4,wood);
  }else if(id==='book'){
    rect(-2,-17,5,16,wood);rect(-10,-3,21,3,wood);box(-9,-3,19,1,gold);
    for(const s of [-1,1]){
      poly([0,-27,s*9,-31,s*19,-32,s*18,-13,s*9,-14,0,-9],ink);
      poly([0,-24,s*17,-30,s*16,-14,s*10,-15,0,-10],red);
      poly([0,-25,s*6,-29,s*16,-30,s*16,-16,s*7,-17,0,-13],white);
      for(let j=0;j<3;j++)line(s*4,-24+j*3,s*12,-26+j*3,j===1?red:'#826168');
    }
    log(0,-25,0,-12,gold);
    poly([6,-20,9+b,-34,14+b,-39,17+b,-39,15+b,-27],blue);
    poly([7,-22,10+b,-33,16+b,-38,14+b,-28],ice);
    line(4,-17,15+b,-36,blue);box(-10,-16,3,7,red);
  }else if(id==='post'){
    rect(-2,-20,5,20,wood);rect(-7,-2,15,2,rim);ball(0,-22,10,red);rect(-10,-22,21,10,red);
    box(-7,-21,15,3,ink);rect(9,-30,2,13,white);rect(11,-30,7,4,gold);
    rect(-8,-17+b,16,10,white);path([-8,-17+b,0,-11+b,7,-17+b],rim);box(-1,-13+b,3,3,red);
  }else if(id==='print'){
    table();for(let u of [-12,11])rect(u,-27,3,18,wood);
    rect(-15,-29,32,4,red);rect(-2,-37,5,18+b,wood);rect(-9,-36,19,3,gold);rect(-8,-19+b,17,4,rim);
    rect(-9,-13,19,8,white);box(-6,-12,8,2,indigo);box(-6,-9,12,1,blue);box(5,-12,3,3,red);
  }else if(id==='boat'){
    const y=b-2;log(0,-8+y,0,-31+y);poly([-17,-12+y,-2,-29+y,-2,-11+y],white);
    poly([3,-25+y,16,-13+y,3,-12+y],ice);
    for(let j=0;j<3;j++)line(-5,-24+y+j*5,-3-j*4,-22+y+j*5,red,2);
    poly([-21,-11+y,20,-11+y,12,-2+y,-9,-2+y],ink);poly([-17,-10+y,17,-10+y,10,-4+y,-8,-4+y],wood);
    box(-16,-10+y,32,2,gold);poly([0,-34+y,12,-31+y,0,-29+y],red);
    for(let i=0;i<6;i++)box(R(Math.sin(i+a)*4)-20+i*6,0,7,1,ice);
  }else if(id==='kite'){
    let x=b*2;
    path([0,-1,7,-8,x,-17],ink);path([x,-17,x+9,-10,x+13,-16,19,-13],gold);
    poly([x-13,-27,x,-39,x+14,-27,x,-13],ink);poly([x-11,-27,x,-37,x+12,-27,x,-15],red);
    poly([x-11,-27,x,-37,x,-27],high);poly([x,-27,x+12,-27,x,-15],ice);path([x,-37,x,-15],white);
    box(x+6,-9,6,3,red);ball(0,-3,3,gold);
  }else if(id==='scope'){
    log(-10,0,0,-17);log(10,0,0,-17);log(0,0,0,-17);
    g.save();g.translate(0,-18);g.rotate(-.5+.08*b);
    rect(-17,-2,11,5,wood);rect(-10,-4,17,9,gold);rect(4,-6,13,13,blue);rect(15,-7,4,15,high);
    box(5,-5,10,2,ice);box(-8,-3,10,2,high);box(19,-4,1,10,ice);g.restore();
    ball(0,-15,3,gold);spark(16,-33,2+b,white);
  }else if(id==='organ'){
    for(const x of [-13,10])rect(x,-10,4,10,rim);
    for(let i=0;i<5;i++){
      const x=i*8-16,h=R([28,38,23,31,18][i]+Math.sin(a+i)*2);
      rect(x-2,-h,5,h-10,indigo);box(x-1,-h,2,h-11,pink);
      rect(x-3,-h-1,7,3,gold);box(x,-h+2,1,h-12,white);
      box(x-1,-h+4,3,3,ink);
    }
    rect(-19,-14,39,9,wood);rect(-16,-12,33,6,white);
    for(let x=-12;x<=12;x+=4)box(x,-12,2,4,ink);box(b*3,-12,2,5,gold);
  }else if(id==='drum'){
    rect(-13,-18,27,14,red);oval(0,-5,14,5,rim);oval(0,-6,12,4,gold);
    for(let j=0;j<4;j++)path([-13+j*7,-16,-10+j*7,-5,-6+j*7,-16],high);
    oval(0,-18,15,6,ink);oval(0,-18,14,5,gold);oval(0,-18,12,4,white);
    for(let i of [-1,1]){log(i*16,-31,i*4,-24+b*i*2);ball(i*4,-24+b*i*2,3,red)}
  }else if(id==='chime'){
    rect(-16,-34,33,3,wood);box(-16,-34,32,1,high);
    for(let i=-2;i<=2;i++){
      const x=7*i,y=-16+Math.abs(i)*2,v=R(2*Math.sin(a+i));
      line(x,-31,x+v,y,ink);rect(x+v-2,y-7,4,11-2*i,i%2?ice:gold);box(x+v-1,y-6,1,7,white);
      oval(x+v,y+6-2*i,1,2,pink);
    }
  }else if(id==='balloon'){
    for(const i of [-1,1,0]){
      let x=11*i+b,y=-31+Math.abs(i)*7+R(Math.sin(a+i)*2);
      line(0,-5,x,y,ink);line(1,-5,x+1,y,high);
      oval(x,y,9,11,ink);oval(x,y,8,10,i===0?red:i<0?ice:gold);
      oval(x-3,y-4,2,3,white);box(x-2,y+10,4,2,red);
    }
    rect(-6,-8,12,7,wood);box(-6,-8,12,2,gold);box(-4,-4,2,2,high);
  }else if(id==='puppet'){
    for(const i of [-1,1]){
      const x=i*10,y=-20+b*i+i*6;
      log(-2*i,-4,x,y);
      poly([x-7,y,x-10,y-13,x,y-7,x+10,y-13,x+7,y],ink);
      ball(x,y,8,i<0?pink:ice);oval(x,y+2,6,5,white);
      for(const j of [-1,1]){
        if(i<0)oval(x+j*3,y,1,2,ink);
        else path([x+j*3-2,y+1,x+j*3,y-1,x+j*3+2,y+1],ink);
      }
      box(x-1,y+3,3,1,red);box(x-2,y-6,5,2,high);
      path([x+7*i,y,x+11*i,y+4,x+10*i,y+9],i<0?red:blue,2);
    }
    rect(-7,-4,15,4,rim);box(-6,-4,13,1,gold);
  }else if(id==='sprout'){
    for(const i of [0,-1,1]){
      let x=i*11,y=i===0?-6:0,v=x+i*4+b,h=y-19-(i===0?7:0);
      log(x,y-7,v,h,green);oval(v+2,h+6,5,2,green);oval(v-3,h+4,4,2,lime);
      flower(v,h,i<0?pink:i>0?white:gold);pot(x,y);
    }
  }else if(id==='honey'){
    table();ball(0,-18,10,gold);rect(-5,-30,11,5,wood);box(-5,-25,12,2,high);
    rect(-7,-22,15,8,white);oval(0,-18,3,3,gold);
    log(10,-13,15,-25);ball(16,-26,3,wood);box(15,-23,2,5+b,gold);
    const d=-12+b;oval(d,-30,4,2,ink);box(d-2,-32,2,4,gold);oval(d,-34,3,2,white);
  }else if(id==='pond'){
    rect(-13,-16,27,11,blue);oval(0,-5,14,4,ink);oval(0,-6,13,4,blue);
    for(let x=-12;x<=12;x+=4)box(x,-15,1,9,ice);
    oval(0,-16,16,6,ink);oval(0,-16,15,5,white);oval(0,-16,13,4,ice);
    ring(-1,-16,7+b,2,white);oval(-2,-29+frame,2,3,blue);box(-2,-30+frame,1,2,white);
    log(15,-3,15,-34,green);rect(-5,-37,22,5,green);box(-4,-37,20,1,lime);
  }else{
    rect(-10,-28,21,24,indigo);rect(-8,-26,17,20,white);box(-5,-22,11,2,blue);
    box(-5,-17,8,2,gold);box(-5,-12,11,2,blue);
  }
  cache.set(key,g.canvas);return g.canvas;
}
S.itemArt=itemArt;
})();
