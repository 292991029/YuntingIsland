// 保留前两套入口。新河谷独立打包，试养册不会进入壁纸宿主。
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {root,txt,source}=require('../build.cjs'),old=require('../outing/build.cjs'),{layers,load}=require('./pack.cjs');
const folder='YuntingBasins',we=path.join(root,'WallpaperEngine',folder);
const title='云汀岛·生长的河谷',preview=path.join(root,title+'.html'),archive=path.join(root,title+'-WallpaperEngine.zip');
const read=n=>txt(path.join(__dirname,n));
const project=structuredClone(old.project);
project.title='小dot · 云汀岛 · 生长的河谷';
project.description='一段习惯慢慢长出一道河谷。十三户屋主和小dot 在移动的港湾、街坊与林丘间来往。'+old.project.description;
const opts=project.general.properties;
const credit=old.credit.replace('# 云汀岛 · 屋主出门','# 云汀岛 · 生长的河谷');
const guide=old.guide.replaceAll('YuntingOutings',folder).replaceAll('云汀岛 · 屋主出门','云汀岛 · 生长的河谷').replaceAll('云汀岛·屋主出门.html',title+'.html').replace('## 屋主日常',read('帮助.md')+'\n\n## 屋主日常');
function shell(){
 return old.shell().replace('云汀岛 · 屋主出门','云汀岛 · 生长的河谷')
  .replace('</style>',()=>'\n'+read('survey.css')+'\n</style>')
  .replace('<button id="outing"',()=>'<button id="basin" title="挑两种用途，在 63 天里看地貌变迁"><svg aria-hidden="true" viewBox="0 0 20 18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 13L7 3l4 7 3-5 5 8M1 16h18M5 7l2 1 2-1"/></svg>养岛</button>\n  <button id="outing"')
  .replace('<small id="step"></small>',()=>'<small id="step"></small>\n'+read('panel.html'))
  .replace('<p id="detail"></p>',()=>'<p id="detail"></p>\n'+read('chart.html'))
  .replace('<div id="sim"></div>','<div id="sim"></div><p>新用途从明天起影响水流、岸坡和聚落。住宅会保留门牌。想比较七种走势，可从左下角「养岛」进入独立试养。</p>')
  .replace('屋主出门-署名与来源.md','生长的河谷-署名与来源.md').replace(encodeURIComponent(old.credit),()=>encodeURIComponent(credit))
}
async function build(){
 const assets=await load(),safe=v=>JSON.stringify(v).replaceAll('<','\\u003c');
 const html=shell();
 const template=old.shell().replace('云汀岛 · 屋主出门','云汀岛 · 生长的河谷').replace(/<div id="ui" hidden>[\s\S]*?(?=<div id="toast")/,'')
  .replace('/*MODE*/','true').replace('/*START*/','__SAVE__').replace('/*OPTIONS*/','{}').replace('/*SOURCE*/',()=>source(true,{layers,assets}));
 const page=html.replace('/*MODE*/','false').replace('/*START*/','null')
  .replace('/*OPTIONS*/',()=>safe(opts))
  .replace('/*SOURCE*/',()=>'globalThis.islandKit='+safe({template,project,guide,credit})+';\n'+source(false,{layers:[...layers,'terrain/chronicle','terrain/survey'],assets}));
 fs.mkdirSync(we,{recursive:true});fs.writeFileSync(preview,page);
 for(const [file,body] of Object.entries({'index.html':template.replace('__SAVE__','null'),'project.json':JSON.stringify(project,null,2),'署名与来源.md':credit,'使用说明.md':guide}))
  fs.writeFileSync(path.join(we,file),body);
 console.log('独立试映 '+(Buffer.byteLength(page)/1024).toFixed(1)+' KiB · 壁纸 '+(Buffer.byteLength(template)/1024).toFixed(1)+' KiB')
}
module.exports={we,folder,preview,archive,title,project,credit,guide,build,root,shell};
if(require.main===module)build();
