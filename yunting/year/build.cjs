// 继承上一版的离线资源与署名。年度观察册、预设和回放只进入双击版。
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {root,txt,source}=require('../build.cjs'),old=require('../outing/build.cjs'),base=require('../quarters/build.cjs');
const {layers,movies,load}=require('./pack.cjs'),{Q}=require('./trial.cjs');
const folder=Q.folder,we=path.join(root,'WallpaperEngine',folder),title=Q.title;
const preview=path.join(root,title+'.html'),archive=path.join(root,title+'-WallpaperEngine.zip');
const read=n=>txt(path.join(__dirname,n));
const project=structuredClone(base.project);
project.title='小dot · 云汀岛 · 崖下的旧街';
project.description='崖下的旧铺记得前几季的来往。当原来的手艺断了货，另一条街可以借走模子，让它带着新侧翼重新开张。'+base.project.description;
const opts=project.general.properties;
const credit=base.credit.replaceAll('隔河的夜市','崖下的旧街').replaceAll('YuntingQuarters',folder);
const guide=base.guide.replaceAll('YuntingQuarters',folder).replace('## 隔河的夜市','## 十二周的街区试养').replaceAll('隔河的夜市','崖下的旧街')
 .replace('双击「云汀岛·崖下的旧街.html」第一次会从','回到常住岛再点「街区」，可以从')
 .replace(/\n## /,()=>'\n'+read('帮助.md')+'\n\n## ');
function shell(){
 return base.shell().replace('云汀岛 · 隔河的夜市','云汀岛 · 崖下的旧街')
  .replace('</style>',()=>'\n'+read('study.css')+'\n</style>')
  .replace('<button id="wards"',()=>'<button id="year" title="试养一年，看看旧街留下了什么"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 7h16M6 2v5m8-5v5M3 4h14v13H3zM6 10h3v3H6zm6 0h2m-2 3h2"/></svg>一年</button>\n  <button id="wards"')
  .replace('<small id="step"></small>',()=>'<small id="step"></small>\n'+read('controls.html'))
  .replace('<p id="detail"></p>',()=>'<p id="detail"></p>\n'+read('info.html'))
  .replace('<div id="ui" hidden>',()=>read('dialog.html')+'\n<div id="ui" hidden>')
  .replace('隔河的夜市-署名与来源.md','崖下的旧街-署名与来源.md').replace(encodeURIComponent(base.credit),()=>encodeURIComponent(credit))
}
async function build(){
 const assets=await load(),safe=v=>JSON.stringify(v).replaceAll('<','\\u003c');
 const html=shell();
 const template=old.shell().replace('云汀岛 · 屋主出门','云汀岛 · 崖下的旧街').replace(/<div id="ui" hidden>[\s\S]*?(?=<div id="toast")/,'')
  .replace('/*MODE*/','true').replace('/*START*/','__SAVE__').replace('/*OPTIONS*/','{}').replace('/*SOURCE*/',()=>source(true,{layers,assets}));
 const page=html.replace('/*MODE*/','false').replace('/*START*/','null')
  .replace('/*OPTIONS*/',()=>safe(opts))
  .replace('/*SOURCE*/',()=>'globalThis.islandKit='+safe({template,project,guide,credit})+';\n'+source(false,{layers:[...layers,...movies],assets}));
 fs.mkdirSync(we,{recursive:true});fs.writeFileSync(preview,page);
 for(const [file,body] of Object.entries({'index.html':template.replace('__SAVE__','null'),'project.json':JSON.stringify(project,null,2),'署名与来源.md':credit,'使用说明.md':guide}))
  fs.writeFileSync(path.join(we,file),body);
 console.log('独立试映 '+(Buffer.byteLength(page)/1024).toFixed(1)+' KiB · 壁纸 '+(Buffer.byteLength(template)/1024).toFixed(1)+' KiB')
}
module.exports={we,folder,preview,archive,title,project,credit,guide,build,root,shell};
if(require.main===module)build();
