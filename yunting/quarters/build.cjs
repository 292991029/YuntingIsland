// 观察册留在双击版，动态壁纸仅包含逐日演算、演出和桌面接口。
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {root,txt,source}=require('../build.cjs'),old=require('../outing/build.cjs'),base=require('../terrain/build.cjs');
const {layers,movies,load}=require('./pack.cjs'),{Q}=require('./trial.cjs');
const folder=Q.folder,we=path.join(root,'WallpaperEngine',folder),title=Q.title;
const preview=path.join(root,title+'.html'),archive=path.join(root,title+'-WallpaperEngine.zip');
const read=n=>txt(path.join(__dirname,n));
const project=structuredClone(base.project);
project.title='小dot · 云汀岛 · 隔河的夜市';
project.description='分时段的习惯在两岸种出不同的街区。铜轮街送来齿轮，晶棱坡磨好八扇彩窗，夜市的灯轮才会亮起彩光。'+old.project.description;
const opts=project.general.properties;
opts.habit.value=String(Q.first);
opts.habit.options.unshift(...Q.cases.map(c=>({label:c.name,value:String(c.id)})));
const credit=base.credit.replace('生长的河谷','隔河的夜市');
const guide=base.guide.replaceAll('YuntingBasins',folder).replaceAll('云汀岛 · 生长的河谷','云汀岛 · 隔河的夜市').replaceAll('云汀岛·生长的河谷.html',title+'.html').replace(/## 生长的河谷[\s\S]*?(?=## 屋主日常)/,()=>read('帮助.md')+'\n\n');
function shell(){
 return base.shell().replace('云汀岛 · 生长的河谷','云汀岛 · 隔河的夜市')
  .replace('</style>',()=>'\n'+read('study.css')+'\n</style>')
  .replace('<button id="basin"',()=>'<button id="wards" title="在同一座岛上试养 84 天"><i aria-hidden="true"></i>街区</button>\n  <button id="basin"')
  .replace('</svg>养岛','</svg>河谷')
  .replace('想比较七种走势，可从左下角「养岛」进入独立试养。','点「街区」比较混合习惯，点「河谷」看两段习惯的交替。')
  .replace('<button id="schedule">','<button id="probeWeek">用这张周表独立试养 84 天</button> <button id="schedule">')
  .replace('<article id="weather"></article>','<article id="weather"></article><article id="wardDiary"></article>')
  .replace('<small id="step"></small>',()=>'<small id="step"></small>\n'+read('panel.html'))
  .replace('<p id="detail"></p>',()=>'<p id="detail"></p>\n'+read('detail.html'))
  .replace('<div id="ui" hidden>',()=>read('dialog.html')+'\n<div id="ui" hidden>')
  .replace('生长的河谷-署名与来源.md','隔河的夜市-署名与来源.md').replace(encodeURIComponent(base.credit),()=>encodeURIComponent(credit))
}
async function build(){
 const assets=await load(),safe=v=>JSON.stringify(v).replaceAll('<','\\u003c');
 const html=shell();
 const template=old.shell().replace('云汀岛 · 屋主出门','云汀岛 · 隔河的夜市').replace(/<div id="ui" hidden>[\s\S]*?(?=<div id="toast")/,'')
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
