/* 只在项目目录生成本地包。不会连接 Steam、启动实际客户端或写入其安装目录。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {test,dep,out}=require('../../test/browser.cjs');
const {we,folder,title,root,preview,archive,build,project,credit,guide}=require('./build.cjs');
const Zip=dep('jszip'),files=['index.html','project.json','preview.jpg','使用说明.md','署名与来源.md'];
const read=n=>fs.readFileSync(path.join(we,n));
const info={};
async function pack(){
 assert.deepEqual(fs.readdirSync(we).sort(),[...files].sort());
 const z=new Zip();
 for(const n of files)z.file(folder+'/'+n,read(n),{createFolders:false,date:new Date(Date.UTC(2026,11,20))});
 const bytes=await z.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:9},platform:'DOS'});
 const verify=await Zip.loadAsync(bytes,{checkCRC32:true});
 for(const n of files){
  const file=verify.file(folder+'/'+n);assert.ok(file&&!file.dir&&file.name===folder+'/'+n);
  assert.ok((await file.async('nodebuffer')).equals(read(n)))
 }
 const cfg=JSON.parse(read('project.json'));
 assert.ok(cfg.type==='web'&&cfg.file==='index.html'&&cfg.preview==='preview.jpg'&&!cfg.workshopid);
 assert.deepEqual(project,cfg);
 const keys=Object.entries(cfg.general.properties);info.keys=keys.length;
 assert.equal(new Set(keys.map(([,v])=>v.order)).size,keys.length);
 for(const [k,v] of keys){
  assert.ok(/^[a-z]+$/.test(k)&&v.text);
  if(v.type==='combo')assert.ok(v.options.some(x=>x.value===v.value),k);
  if(v.type==='slider')assert.ok(v.min<=v.value&&v.max>=v.value);
 }
 const text=read('index.html').toString();
 assert.ok(!text.includes('id="ui"')&&!text.includes('__SAVE__')&&!text.includes('id="friendsPanel"'));
 assert.ok(!/[A-Z]:\\|fetch\(|XMLHttpRequest|https?:\/\/[^<]+\.(?:jpg|png|wav)/i.test(text));
 assert.ok(credit.includes('CC BY-NC-SA 4.0')&&credit.includes('上善无形')&&credit.includes('ZipZipPipe')&&credit.includes('creativecommons.org')&&guide.includes('点按回应'));
 const jpg=read('preview.jpg');assert.ok(jpg.length<500000&&jpg[0]===255&&jpg[1]===216);
 info.hash=crypto.createHash('sha256').update(bytes).digest('hex');info.size=bytes.length;info.thumbnail=jpg.length;
 fs.writeFileSync(archive,bytes);console.log(archive,info)
}
async function main(){
 await build();
 await test(async(p)=>{
  p.setDefaultTimeout(30000);
  await p.setViewportSize({width:1920,height:1080});await p.goto(pathToFileURL(path.join(we,'index.html')).href);
  await p.waitForFunction(()=>globalThis.ready);
  const a=await p.evaluate(props=>{
   const h=wallpaperPropertyListener,A=CloudIsle,Y=Yunting;
   h.applyUserProperties(props);
   const enabled=Object.keys(props).filter(k=>k!=='schemecolor'&&A.sim.prefs[k]!==Number(props[k].value));
   const base=[A.sim.w.day,A.sim.prefs.habit,A.sim.prefs.pace,A.sim.prefs.showcase,A.sim.prefs.caption,A.sim.w.social.appointments.length];
   h.applyGeneralProperties({fps:18});
   h.applyUserProperties({showcase:{value:'2'},dim:{value:5},twins:{value:0},speech:{value:1}});
   const image=A.image(),s=A.scene.f.social,L=A.scene.L;
   if(s.q.who.length!==4)throw Error('缺少四人聚会');
   const cx=(L.x+s.at.x)*L.scale,cy=(L.y+s.at.y-18)*L.scale;
   const g=Silicon.make(512,512);
   g.imageSmoothingEnabled=false;
   g.drawImage(image,cx-151,cy-148,302,302,0,0,512,512);
   return {enabled,base,thumbnail:g.canvas.toDataURL('image/jpeg',.96).split(',')[1],full:image.toDataURL().split(',')[1]}
  },project.general.properties);
  assert.deepEqual(a.base,[365,14,0,0,0,86]);assert.deepEqual(a.enabled,[]);
  fs.writeFileSync(path.join(we,'preview.jpg'),Buffer.from(a.thumbnail,'base64'));
  fs.writeFileSync(path.join(out,'yt-friends-release.png'),Buffer.from(a.full,'base64'));
  await p.goto(pathToFileURL(preview).href);await p.waitForFunction(()=>globalThis.ready);
  const data=await p.evaluate(()=>{
   const title=document.title;CloudIsle.seek(.44);
   return {credit:decodeURIComponent(document.getElementById('credits').getAttribute('href').split(',')[1]),title,g:globalThis.islandKit.guide}
  });
  assert.equal(data.credit,credit);assert.equal(data.g,guide);assert.ok(data.title.includes('一起去串门'));
  info.default=a.base
 });
 await pack();fs.writeFileSync(path.join(out,'yt-friends-release.json'),JSON.stringify(info,null,2))
}
main().catch(e=>{console.error(e);process.exitCode=1})
