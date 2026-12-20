'use strict';
const {test}=require('../../test/browser.cjs'),{title,preview,root}=require('./build.cjs');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
test(async p=>{
 p.setDefaultTimeout(20000);await p.goto(pathToFileURL(preview).href+'#home');await p.waitForFunction(()=>globalThis.ready);
 await p.addScriptTag({path:path.join(__dirname,'../quarters/photo.js')});
 const uri=await p.evaluate(()=>{
  const Y=Yunting,F=Y.friends,S=Silicon,A=CloudIsle.sim;
  CloudIsle.pause();
  const g=S.make(1416,552),P=Y.photo.studio(g),{label,rule,badge,lens,fade}=P,Q=Y.photo.camera({friends:3,speech:1});
  const {aqua,pearl,ice,gold}=Y.photo.colors;
  rule(0,0,1416,552,fade(0,0,1416,552,'#152441','#0a1126'));
  badge(49,41,4);
  label('云汀岛',91,56,28,gold,true);label('一起去串门',208,56,30,pearl,true);
  label('第 365 天    /    屋主和小 dot 的三个瞬间',1379,54,19,ice,false,'right');
  const cards=[
   [265,.478,'结伴过桥','弯弯在前面探路，泡泡在队尾跟着。',1.42],
   [169,.529,'三天后的回请','桌上留着木章，手里多了一封信。',1.42],
   [381,.497,'把这一拍传下去','轻点三位屋主，听她们无声的合奏。',1.39]
  ];
  for(const [j,[slot,t,cap,detail,zoom]] of cards.entries()){
   const x=36+j*454;F.clear();
   const w=A.w,sec=(slot+t)*180;
   let q=Q(w,sec,10.4);
   if(j===2){
    const f=q.f,tm=performance.now()/1000;
    for(const [k,id] of [0,3,5].entries())F.react(f,f.targets.find(t=>t.key==='owner-'+id),tm-1.68-.32*(2-k));
    q=Q(w,sec,10.4)
   }
   const at=q.f.social.at;
   lens(q,at.x,at.y-19,x,94,436,278,zoom);
   rule(x,393,4,24,j===1?gold:aqua);
   label(cap,x+16,414,26,pearl,true);label(detail,x,454,20,ice);
   label(Y.hhmm(sec),x+434,412,18,j===1?gold:aqua,false,'right')
  }
  rule(36,488,1344,1,'#bdcbe135');
  label('小dot    /    桌面互动试映',36,526,16,gold);
  label('角色参考 ZipZipPipe   ·   DeepSeek 原型上善无形，造型 ZipZipPipe   ·   CC BY-NC-SA 4.0',1380,526,16,ice,false,'right');
  return g.canvas.toDataURL()
 });
 fs.writeFileSync(path.join(root,title+'-预览.png'),Buffer.from(uri.split(',')[1],'base64'))
}).catch(e=>{console.error(e);process.exitCode=1})
