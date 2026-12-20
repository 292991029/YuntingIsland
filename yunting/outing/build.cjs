// 独立打包。保留十三户、小dot版和用户给出的透明图。
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {root,txt,source}=require('../build.cjs'),{load,layers,artDir}=require('./art.cjs');
const base=path.join(root,'yunting'),folder='YuntingOutings',we=path.join(root,'WallpaperEngine',folder);
const title='云汀岛·屋主出门',preview=path.join(root,title+'.html'),archive=path.join(root,title+'-WallpaperEngine.zip');
const read=file=>txt(path.join(base,file));
const project=structuredClone(require('../project.cjs'));
project.title='小dot · 云汀岛 · 屋主出门';
project.description='十三位粗颗粒像素屋主和各自的小dot 一起做手艺，招待串门的邻居，托七只信使送出礼物。无声，离线运行，只用模拟习惯。形象设计参考 ZipZipPipe，DeepSeek 原型为上善无形，女仆造型由 ZipZipPipe 设计。完整来源及许可见随包署名。';
const opts=project.general.properties;
for(const v of Object.values(opts))if(v.order>=5)v.order++;
opts.outings={order:5,type:'combo',text:'屋主出门',value:'2',options:['只看小dot','少出门','按作息出门'].map((label,i)=>({value:String(i),label}))};
const sourceCredit=txt(path.join(artDir,'署名与来源.md'));
const credit='# 云汀岛 · 屋主出门\n\n本作使用小dot 粗颗粒 AI 娘的 13 张单图和 Gemini 眨眼表情，另有十三户的住宅、家养小dot 和公共访客。对 PNG 作等比缩放，运行时以分层动画补上行走、眨眼、点头、道具动作和递接。DeepSeek 形象包括口袋小dot 与像素动画在内的改编沿用 CC BY-NC-SA 4.0。适用于壁纸、试映、导出画面与演示影片。\n\n'+sourceCredit.replace(/^# 小dot/,'## 小dot').replace('适用于本包的 512/DeepSeek.png 和两张预览图中的 DeepSeek 形象。','适用于原 512/DeepSeek.png 和该形象的后续演绎。').replaceAll('粗颗粒静态改编。','粗颗粒静态改编及小dot 门前动画。');
const guide=read('使用说明.md').replace('云汀岛十三户','云汀岛 · 屋主出门').replaceAll('Yunting13',folder)
 .replace('## 看哪里','## 屋主日常\n\n- 「屋主出门」默认按作息。可以降低频率，或选「只看小dot」。夜里会有空镜头，信使与小dot 仍然按原来的路走。\n- 一趟送礼先看发件屋，等信使过桥再看收件屋。邻居来串门时，来访的是邻家的小dot。主楼、渡口与驿舍只派出公共小dot。\n- 双击独立的「云汀岛·屋主出门.html」可点「屋主出门」切换 13 位角色和「送礼」「串门」「搭档」三组片段。拖动进度会暂停，空格继续，方向键换户，Esc 回到日常。按 H 收起文字和特写。回放使用独立的岛历样本。点「回信」看一盆花带来的三次相遇。点「变迁」看写作岛换成轻编辑器编程之后的六个阶段。\n\n## 看哪里')
 .replace('桌面动画使用小dot、房屋与场景，高清屋主合影是独立静态图。','粗颗粒屋主的动画使用本地透明图和分层关节。');
function shell(){
 return read('shell.html').replace('云汀岛十三户','云汀岛 · 屋主出门')
  .replace('/*STYLE*/',()=>read('wall.css')+'\n'+read('outing/tour.css'))
  .replace('<button id="menu"','<button id="outing" title="看十三户的送礼、串门和搭档片段"><i aria-hidden="true"></i>屋主出门</button>\n  <button id="menu"')
  .replace('<small id="step"></small>','<small id="step"></small>\n  <div id="scrub" hidden><select id="cast" aria-label="挑选屋主"></select><select id="kind" aria-label="挑选片段"><option value="0">送礼</option><option value="1">串门</option><option value="2">搭档</option></select><input id="progress" type="range" min="0" max="1000" value="0" aria-label="回看进度"></div>')
  .replace('这座岛的一件往事">六天后的回信','从一盆花到第三次敲门">回信')
  .replace('另一座静置岛的往事">影戏票的花','看写作岛慢慢变成机巧岛">变迁')
  .replace('详见随包署名。','<a style="color:var(--gold)" id="credits" download="屋主出门-署名与来源.md" href="data:text/markdown;charset=utf-8,'+encodeURIComponent(credit)+'">查看署名与改动记录</a>。')
}
async function build(){
 const assets=await load(),safe=v=>JSON.stringify(v).replaceAll('<','\\u003c');
 const html=shell();
 const template=html.replace(/<div id="ui" hidden>[\s\S]*?(?=<div id="toast")/,'')
  .replace('/*MODE*/','true').replace('/*START*/','__SAVE__').replace('/*OPTIONS*/','{}').replace('/*SOURCE*/',()=>source(true,{layers,assets}));
 const page=html.replace('/*MODE*/','false').replace('/*START*/','null')
  .replace('/*OPTIONS*/',()=>safe(opts))
  .replace('/*SOURCE*/',()=>'globalThis.islandKit='+safe({template,project,guide,credit})+';\n'+source(false,{layers,assets}));
 fs.mkdirSync(we,{recursive:true});fs.writeFileSync(preview,page);
 for(const [file,body] of Object.entries({'index.html':template.replace('__SAVE__','null'),'project.json':JSON.stringify(project,null,2),'署名与来源.md':credit,'使用说明.md':guide}))
  fs.writeFileSync(path.join(we,file),body);
 console.log('独立试映 '+(Buffer.byteLength(page)/1024).toFixed(1)+' KiB · 壁纸 '+(Buffer.byteLength(template)/1024).toFixed(1)+' KiB')
}
module.exports={shell,we,folder,preview,archive,title,project,credit,guide,build,root};
if(require.main===module)build();
