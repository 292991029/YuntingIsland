// 在 Node 中复用岛屿的像素画笔和瓦片色板，不加载宿主或世界存档。
global.Silicon??={clamp:x=>Math.max(0,Math.min(1,x))};
require('../../src/pixel.js');require('../../src/sprites.js');
const S=Silicon, {dep}=require('../../test/browser.cjs'), sharp=dep('sharp');
const ink='#29253d',white='#fff5da',sun='#ffdb73',red='#d24849',wood='#8b4936';
const shades={};
function grid(w=40,h=40,cx=w>>1,cy=0){
 const buf=Buffer.alloc(w*h*4);let flip=false;
 const g={fillStyle:ink,getTransform:()=>({a:1,d:1}),fillRect(x,y,a,b){
  let s=this.fillStyle,c=shades[s]??=parseInt(s.slice(1)+(s.length===7?'ff':''),16);
  for(let v=y+cy;v<y+cy+b;v++)for(let u=x;u<x+a;u++){let j=cx+(flip?-u:u);if(j>=0&&j<w&&v>=0&&v<h)buf.writeUInt32BE(c,(v*w+j)*4)}
 }};
 let q=S.painter(g,217),{box:b,line:l,oval:o,poly:p,path:t}=q;
 function tile(x,y,w,h,c){b(x-1,y-1,w+2,h+2,ink);b(x,y,w,h,c)}
 function disk(x,y,w,h,c){o(x,y,w+1,h+1,ink);o(x,y,w,h,c)}
 function shape(pts,c){p(pts,c);t([...pts,...pts.slice(0,2)],ink)}
 function rose(x,y,c=red){o(x,y,3,3,ink);for(let j of [-1,1]){o(x+j*2,y,1,1,c);o(x,y+j*2,1,1,c)}o(x,y,1,1,sun);b(x,y,1,1,white)}
 function mirror(f=true){flip=f}
 function raw(){return sharp(buf,{raw:{width:w,height:h,channels:4}})}
 function edge(){let a=Buffer.from(buf);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=(y*w+x)*4;if(!a[i+3]&&[4,-4,w*4,-w*4].some(d=>a[i+3+d]))buf.writeUInt32BE(0x29253dff,i)}}
 return{q,b,l,o,p,t,tile,disk,shape,rose,raw,mirror,edge,w,h,buf}
}
module.exports={grid,ink,white,sun,red,wood,S,sharp,dep};
