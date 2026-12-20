/* 两个入口在相同岛历、光线、时钟下逐像素比较。只访问临时离线 Edge 标签页。 */
'use strict';
const {test,out}=require('../../test/browser.cjs');
const testingDots=process.argv.includes('dots');
const {we,preview}=require(testingDots?'../dots/build.cjs':'./build.cjs'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
test(async p=>{
 p.setDefaultTimeout(30000);
 const report=[];
 for(const file of [preview,path.join(we,'index.html')]){
  await p.goto(pathToFileURL(file).href);await p.waitForFunction(()=>globalThis.ready);
  const data=await p.evaluate(async()=>{
   const S=Silicon,Y=Yunting,F=Y.friends,w=CloudIsle.sim.w;
   if(globalThis.wallpaperPropertyListener)wallpaperPropertyListener.setPaused(true);else CloudIsle.seek(.42);
   const c=document.createElement('canvas'),sky=document.createElement('canvas'),p=Y.painterFor(sky,c);
   const options={...Y.defaultPrefs(true),friends:3,touch:2,twins:0,speech:1,motion:1,dim:4,anchor:0,size:100,offset:0,outings:2};
   const data=[];
   for(const [slot,u] of [[381,.426],[381,.582],[265,.49],[169,.535],[169,.161],[164,.452],[225,.38],[12,.54],[336,.49],[409,.54],[201,.72],[145,.53]]){
    F.clear();
    const {f}=p.draw(w,(slot+u)*180,11,options,1920,1080);
    const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels)),n=>n.toString(16).padStart(2,'0')).join('');
    data.push({slot,u,job:f.e.id,hash,actors:(f.hosts||[]).map(a=>a.i)})
   }
   return data
  });report.push(data)
 }
 assert.deepEqual(...report);console.log(report[0].length+' 个画面逐像素相同');
 fs.writeFileSync(path.join(out,testingDots?'yt-dots-parity.json':'yt-friends-parity.json'),JSON.stringify(report[0],null,2))
}).catch(e=>{console.error(e);process.exitCode=1})
