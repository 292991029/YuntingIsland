// 离线打包器。墙纸只内嵌自有的房屋、场景和小dot素材。
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'小dot-十三户'),
  we=path.join(root,'WallpaperEngine','Yunting13'),preview=path.join(root,'云汀岛·十三户.html');
const txt=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
const catalog=JSON.parse(txt(path.join(dir,'catalog.json')));
function source(wall=false,{layers=[],noHost=false,assets={},cast=catalog}={}){
 const art={...assets};
 const png=p=>{const a=art[p]??='data:image/png;base64,'+fs.readFileSync(path.join(dir,p)).toString('base64');return p};
 const households=cast.households.map(({owner,home,pet,routine})=>{
  for(const p of [home.day,home.night,pet.art,pet.asleep])png(p);
  return {name:owner.id,home,pet,routine}
 });
 const scene=cast.scene;
 for(const entry of scene.entrances)for(const k of ['open','closed','mask','lip','openNight','closedNight'])png(entry[k]);
 for(const dot of scene.dots)png(dot.art);
 const engine=['atlas','biome','engine','daylight','pixel','skytypes','sky','land','sprites','local','presents','ideas','toolbox','extra-art','trinkets'];
 const island=['streets','ink','life','customs','bridgework','playdates','visits','landscape','scenery','lights','skyfx','porch/light','ambient','residents','chores','keepsakes','horizon','windows','lantern','paint','calendar','story','ui','host'];
 const scripts=engine.map(f=>txt(path.join(root,'src',f+'.js')));
 scripts.push('globalThis.neighborhood='+JSON.stringify({art,households,scene})+';');
 for(const f of island){
  if(noHost&&f==='host')continue;
  if(f==='paint')for(const layer of layers)scripts.push(txt(path.join(__dirname,layer+'.js')));
  if(f==='ui'){
   if(wall)continue;
   scripts.push(txt(path.join(root,'wallpaper','portable.js')),txt(path.join(__dirname,'export.js')))
  }
  scripts.push(txt(path.join(__dirname,f+'.js')))
 }
 return scripts.join('\n;\n')
}
function build(){
 fs.mkdirSync(we,{recursive:true});
 const project=require('./project.cjs');
 const guide=txt(path.join(__dirname,'使用说明.md'));
 const origins=txt(path.join(dir,'署名与来源.md'));
 const credit='# 云汀岛 · 署名与来源\n\n本 Web 项目展示独立设计的住宅、家养小dot、公共访客和程序绘制的岛屿。高清人物见独立的静态插画和合影。住宅和小dot 的配色、饰物与屋主对应，参考了 ZipZipPipe 的角色设计。DeepSeek 相关改编按下列许可标明来源并保留相同许可。壁纸仅供本地非商业试用。[基础角色素材的逐项说明](https://github.com/292991029/xiaodot-ai-girls-pixel-art/blob/main/LICENSE.md)另列。\n\n'+origins.slice(origins.indexOf('## 署名与参考'));
 const safe=v=>JSON.stringify(v).replaceAll('<','\\u003c');
 const shell=txt(path.join(__dirname,'shell.html')).replace('/*STYLE*/',()=>txt(path.join(__dirname,'wall.css')));
 const template=shell.replace(/<div id="ui" hidden>[\s\S]*?(?=<div id="toast")/,'')
  .replace('/*MODE*/','true').replace('/*START*/','__SAVE__').replace('/*OPTIONS*/','{}').replace('/*SOURCE*/',()=>source(true));
 const page=shell.replace('/*MODE*/','false').replace('/*START*/','null')
  .replace('/*OPTIONS*/',()=>safe(project.general.properties))
  .replace('/*SOURCE*/',()=>'globalThis.islandKit='+safe({template,project,credit,guide})+';\n'+source());
 fs.writeFileSync(preview,page);
 fs.writeFileSync(path.join(we,'index.html'),template.replace('__SAVE__','null'));
 fs.writeFileSync(path.join(we,'使用说明.md'),guide);
 fs.writeFileSync(path.join(we,'署名与来源.md'),credit);
 fs.writeFileSync(path.join(we,'project.json'),JSON.stringify(project,null,2));
 console.log('已打包离线试映与 Web 壁纸，页面 '+(Buffer.byteLength(page)/1024).toFixed(1)+' KiB');
}
module.exports={root,dir,we,preview,txt,catalog,build,source};
if(require.main===module)build();
