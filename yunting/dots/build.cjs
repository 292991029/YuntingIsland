// 原创小圆邻居和十三户使用同一组地貌、日历、灯光和社交算法，人物、房屋和动画分别编译。
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const base=require('../friends/build.cjs'),{root,catalog,txt,source}=require('../build.cjs'),{A}=require('../friends/trial.cjs');
const {layers:regular}=require('../friends/pack.cjs'),{rows,assets}=require('./cast.cjs');
const folder='YuntingDots',title='云汀岛·小圆邻居',we=path.join(root,'WallpaperEngine',folder);
const archive=path.join(root,title+'-WallpaperEngine.zip'),preview=path.join(root,title+'.html');
const layers=regular.map(a=>a==='outing/actors'?'dots/actors':a);
const forbidden=/ChatGPT|DeepSeek|Claude|Gemini|Grok|Qwen|Kimi|\bGLM\b|Seedance|Mistral|Llama|MiniMax|Hunyuan|ZipZipPipe|上善无形|AI\s*娘|鲸尾|猫耳星台|斧斧|折翼邮局|女仆|families\/|owners\//i;
const friendly=s=>s.replaceAll('ChatGPT','青邮').replaceAll('Llama','绒球').replaceAll('斧斧','咚咚').replaceAll('折翼邮局','风信邮局').replaceAll('她们','它们').replaceAll('耳朵尖','帽檐上').replaceAll('耳朵上','帽檐上').replaceAll('一起去串门','小圆邻居').replaceAll('YuntingFriends',folder);
const project=structuredClone(base.project);
project.title='小dot · 云汀岛 · 小圆邻居 | Yunting Island';
project.description='云海上的十三户职业小 dot，带着小伙伴和七位信使过日子。白天散步、送信，晚上围着火堆讲故事。左键点点它们，或在属性里选「见面试映」。岛形、河流和街区按模拟习惯逐渐演化。离线运行，跟随本地时钟，无声，不读取真实进程。';
for(const [i,r] of rows.entries()){
 project.general.properties.twins.options[i+3].label='只看'+r[1]+' · '+r[0];
 project.general.properties.workshop.options[i].label=r[2]+' · '+r[0]
}
project.general.properties.twins.value='0';
const guide=txt(path.join(__dirname,'使用说明.md'));
const credit='# 云汀岛 · 小圆邻居\n\n小dot / 292991029 创作，使用 AI 辅助编程与美术设计。岛上的职业小 dot、伙伴、住宅、公共建筑和信使均由本项目的像素绘制程序生成。场景、天气、纸船和灯光实时绘制。无外部图片、音频或网络服务。\n\n## 岛民录\n\n'+rows.map(([n,p,t,r])=>'- '+t+'的'+n+'和'+p+'，'+r).join('\n')+'\n';
async function build(){
 const pack=await assets(catalog.scene);
 const plan=A.preset(0).plan,w=A.cultivate(plan),initial=base.seed(true,w,plan);
 initial.id='round-365';initial.prefs.twins=0;
 const safe=v=>JSON.stringify(v).replaceAll('<','\\u003c');
 const shell=txt(path.join(root,'yunting/shell.html')).replace('云汀岛十三户','云汀岛 · 小圆邻居').replace('/*STYLE*/',()=>txt(path.join(root,'yunting/wall.css')))
  .replace(/<div id="ui" hidden>[\s\S]*?(?=<div id="toast")/,'')
  .replace('/*MODE*/','true').replace('/*OPTIONS*/','{}');
 const script=source(true,{...pack,layers}).split('\n').map(line=>line.startsWith('globalThis.neighborhood=')?line:friendly(line)).join('\n');
 const text=shell.replace('/*START*/',()=>safe(initial)).replace('/*SOURCE*/',()=>script);
 const plain=(text+JSON.stringify(project)+guide+credit).replace(/data:image\/png;base64,[a-zA-Z0-9+/=]*/g,'');
 const match=plain.match(forbidden);assert.ok(!match,'请核查素材来源或文字 '+match?.[0]);
 assert.equal((text.match(/data:image\/png;base64,/g)||[]).length,90);
 fs.mkdirSync(we,{recursive:true});
 for(const [n,s] of Object.entries({'index.html':text,'project.json':JSON.stringify(project,null,2),'使用说明.md':guide,'署名与来源.md':credit}))fs.writeFileSync(path.join(we,n),s);
 // 独立试看页只换开场为小聚，正式壁纸始终按本地时间。两者的读档作用域由文件路径隔开。
 const tour=structuredClone(initial);tour.id='round-demo';tour.prefs.showcase=1;
 fs.writeFileSync(preview,text.replace(safe(initial),()=>safe(tour)));
 console.log('原创版 · 90 张透明图 · '+(Buffer.byteLength(text)/1024).toFixed(1)+' KiB')
}
module.exports={project,build,title,folder,archive,we,preview,root,guide,credit,layers,forbidden};
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1});
