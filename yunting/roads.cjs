const {catalog,dir}=require('./build.cjs'),{dep}=require('../test/browser.cjs'),sharp=dep('sharp'),path=require('node:path');
for(let i of ['atlas','engine'])require('../src/'+i);
require('./streets');
const Y=Yunting;
async function trace(){
 const buildings=[];
 for(const b of Y.buildings){
  let home=b.i<13?catalog.households[b.i].home:catalog.scene.entrances[b.i-13];
  let data=await sharp(path.join(dir,home.day||home.closed)).ensureAlpha().resize(b.w,b.w,{kernel:'nearest'}).extractChannel(3).raw().toBuffer();
  buildings.push({...b,left:Math.round(b.x-b.w/2),top:Math.round(b.y-b.w*(b.i<13?.9:home.threshold[1]/home.size)),data})
 }
 const warnings=[];let max=0;
 for(let [a,b] of Y.streets){
  const route=Y.pathCoords([a,b]),observed={};
  for(let j=0;j<=Math.ceil(route.length);j++){
   const pt=route.sample(j/route.length),x=Math.round(pt.x),y=Math.round(pt.y);
   for(let place of buildings){
    if(y>=place.y||y<place.top||x<place.left-8||x>=place.left+place.w+8)continue;
    let overlap=0;
    for(let dx=-7;dx<=7;dx+=2)for(let dy=-15;dy<=-3;dy+=2){
     const k=x+dx-place.left,l=y+dy-place.top;
     if(k>=0&&k<place.w&&l>=0&&l<place.w&&place.data[l*place.w+k])overlap++;
    }
    if(overlap<1)continue;
    const fraction=Math.round(overlap*100/56);max=Math.max(max,fraction);
    if(!observed[place.i]||observed[place.i].fraction<fraction)observed[place.i]={fraction,x,y,place:place.i}
   }
  }
  for(let info of Object.values(observed))if(info.fraction>15)warnings.push([[...a],[...b],info])
 }
 console.log({worstOcclusion:max});console.log(warnings.sort((a,b)=>b[2].fraction-a[2].fraction));
 return max
}
if(require.main===module)trace();
module.exports={trace}
