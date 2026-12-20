'use strict';
const fs=require('node:fs'),path=require('node:path');
const {root,txt,source}=require('../build.cjs'),old=require('../outing/build.cjs'),base=require('../year/build.cjs');
const {layers,movies,load}=require('./pack.cjs'),{Q,A}=require('./trial.cjs');
const folder=Q.folder,title=Q.title,we=path.join(root,'WallpaperEngine',folder);
const preview=path.join(root,title+'.html'),archive=path.join(root,title+'-WallpaperEngine.zip');
const read=n=>txt(path.join(__dirname,n));
const project=structuredClone(base.project),props=project.general.properties;
project.title='小dot · 云汀岛 · 一起去串门';
project.description='十三位像素屋主和自家的小 dot 住在一座会变的岛上。带它散步，跟朋友逛街，或在星光下围炉聊天。用鼠标左键点点她们。跟随本地时钟，另有见面试映选项。无声，离线，只用模拟周表。角色设计参考 ZipZipPipe。DeepSeek 原型上善无形，女仆造型 ZipZipPipe，相关改编沿用 CC BY-NC-SA 4.0。逐项来源和改动说明见随包署名。';
for(const x of Object.values(props))if(x.order>0)x.order+=4;
function combo(text,order,value,opts){return {order,type:'combo',text,value:String(value),options:opts.map((label,v)=>({label,value:String(v)}))}}
Object.assign(props,{
 touch:combo('点按回应',1,2,['关闭','只回应被点到的角色','带上身边的伙伴']),
 friends:combo('街坊见面',2,2,['仅保留原来的门前活动','偶尔串门和小聚','日常来往','常带小 dot 出门']),
 speech:combo('聊天气泡',3,1,['关闭','小图案','中文短句']),
 showcase:combo('见面试映',4,0,['关闭 · 跟随岛上时间','轮换小聚、串门和散步','先看围坐小聚','先看串门','先看结伴和遛弯'])
});
props.habit.value='14';
props.habit.options.find(v=>v.value==='14').label='昼写夜游 · 无建模';
project.general.properties=Object.fromEntries(Object.entries(props).sort(([,a],[,b])=>a.order-b.order));
const credit=base.credit.replaceAll('崖下的旧街','一起去串门').replaceAll('YuntingYear',folder)
 .replace('和递接','、递接、围坐、结伴散步和点按回应');
const guide=read('使用说明.md');
function shell(){
 return base.shell().replace('云汀岛 · 崖下的旧街','云汀岛 · 一起去串门')
  .replace('</style>',()=>'\n'+read('album.css')+'\n</style>')
  .replace('<button id="year"',()=>'<button id="friends" title="围坐、串门和朋友册">串门</button>\n  <button id="year"')
  .replace('<small id="step"></small>',()=>'<small id="step"></small>\n'+read('controls.html'))
  .replace('<p id="detail"></p>',()=>'<p id="detail"></p>\n'+read('panel.html'))
  .replace('<div id="ui" hidden>',()=>read('ledger.html')+'\n<div id="ui" hidden>')
  .replace('崖下的旧街-署名与来源.md','一起去串门-署名与来源.md').replace(encodeURIComponent(base.credit),()=>encodeURIComponent(credit))
}
function seed(wall,w,plan){
 const prefs=Object.fromEntries(Object.entries(props).filter(([k])=>k!=='schemecolor').map(([k,p])=>[k,Number(p.value)]));
 if(!wall)Object.assign(prefs,{caption:2,pace:1,rate:24,twins:0});
 return {id:'lantern-365',format:1,sec:(381+.405)*180,prefs,w,history:plan,paused:false}
}
async function build(){
 const assets=await load(),safe=v=>JSON.stringify(v).replaceAll('<','\\u003c');
 const html=shell(),plan=A.preset(0).plan,w=A.cultivate(plan);
 const template=old.shell().replace('云汀岛 · 屋主出门','云汀岛 · 一起去串门').replace(/<div id="ui" hidden>[\s\S]*?(?=<div id="toast")/,'')
  .replace('/*MODE*/','true').replace('/*START*/','__SAVE__').replace('/*OPTIONS*/','{}').replace('/*SOURCE*/',()=>source(true,{layers,assets}));
 const page=html.replace('/*MODE*/','false').replace('/*START*/',()=>safe(seed(false,w,plan)))
  .replace('/*OPTIONS*/',()=>safe(props))
  .replace('/*SOURCE*/',()=>'globalThis.islandKit='+safe({template,project,guide,credit})+';\n'+source(false,{layers:[...layers,...movies],assets}));
 fs.mkdirSync(we,{recursive:true});fs.writeFileSync(preview,page);
 for(const [file,body] of Object.entries({'index.html':template.replace('__SAVE__',()=>safe(seed(true,w,plan))),'project.json':JSON.stringify(project,null,2),'署名与来源.md':credit,'使用说明.md':guide}))
  fs.writeFileSync(path.join(we,file),body);
 console.log('独立试映 '+(Buffer.byteLength(page)/1024).toFixed(1)+' KiB · 壁纸 '+(Buffer.byteLength(template)/1024).toFixed(1)+' KiB')
}
module.exports={we,folder,preview,archive,title,project,credit,guide,build,root,shell,seed};
if(require.main===module)build();
