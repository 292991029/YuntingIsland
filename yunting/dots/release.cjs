// 用真实壁纸入口生成工坊缩略图，并对压缩包的文件、户籍和透明像素做白名单检查。
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {test,dep,out}=require('../../test/browser.cjs'),{we,folder,archive,project,preview,build,forbidden}=require('./build.cjs');
const {assets,rows}=require('./cast.cjs'),{catalog,dir}=require('../build.cjs');
const Zip=dep('jszip'),sharp=dep('sharp'),keys=['index.html','project.json','preview.jpg','使用说明.md','署名与来源.md'];
const get=n=>fs.readFileSync(path.join(we,n)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function inspect(){
 const shop=get('index.html').toString('utf8'),match=shop.match(/globalThis\.neighborhood=(.*);\r?\n/);
 assert.ok(match,'找不到户籍表');const data=JSON.parse(match[1]);
 const {assets:own}=await assets(catalog.scene),approved={...own};
 for(const e of catalog.scene.entrances)for(const k of ['open','closed','mask','lip','openNight','closedNight'])approved[e[k]]=null;
 for(const d of catalog.scene.dots)approved[d.art]=null;
 assert.equal(Object.keys(approved).length,90);
 assert.deepEqual(Object.keys(approved).sort(),Object.keys(data.art).sort());
 for(const [name,uri] of Object.entries(data.art)){
  assert.ok(/^(scene|round|borough)\//.test(name));
  const bytes=Buffer.from(uri.split(',')[1],'base64');
  const ref=approved[name]?Buffer.from(approved[name].split(',')[1],'base64'):fs.readFileSync(path.join(dir,name));
  assert.ok(ref.equals(bytes),name);
  const {hasAlpha,format}=await sharp(bytes).metadata();assert.ok(hasAlpha&&format==='png')
 }
 assert.deepEqual(data.households.map(h=>h.name),rows.map(r=>r[0]));
 assert.deepEqual(data.households.map(h=>h.pet.name),rows.map(r=>r[1]));
 assert.ok(!/https?:\/\/|XMLHttpRequest|fetch\(|WebSocket\(|file:\/\/|[A-Z]:\\|id="ui"|__SAVE__/.test(shop));
 assert.ok(!forbidden.test(keys.filter(a=>a!=='preview.jpg').map(a=>get(a).toString()).join('').replace(/data:image\/png;base64,[a-zA-Z0-9+/=]*/g,'')));
 assert.deepEqual(fs.readdirSync(we).sort(),[...keys].sort());
 const thumbs=await sharp(get('preview.jpg')).metadata();assert.equal(thumbs.width,512);assert.equal(thumbs.height,512);
 assert.ok(get('preview.jpg').length<500000);
 const cfg=JSON.parse(get('project.json'));assert.deepEqual(cfg,project);
 assert.equal(cfg.type,'web');assert.equal(cfg.file,'index.html');assert.ok(!cfg.workshopid);
 const names=Object.entries(cfg.general.properties);assert.equal(names.length,22);
 for(const [key,v] of names)if(v.options)assert.ok(v.options.some(q=>String(q.value)===String(v.value)),key);
 const z=new Zip();for(const n of keys)z.file(folder+'/'+n,get(n),{createFolders:false,date:new Date(Date.UTC(2026,11,20))});
 const bytes=await z.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:9},platform:'DOS'});
 const copy=await Zip.loadAsync(bytes,{checkCRC32:true});
 for(const n of keys)assert.ok((await copy.file(folder+'/'+n).async('nodebuffer')).equals(get(n)));
 fs.writeFileSync(archive,bytes);
 const info={digest:sha(bytes),bytes:bytes.length,thumbnail:get('preview.jpg').length,images:Object.keys(data.art).length,files:Object.fromEntries(keys.map(n=>[n,sha(get(n))]))};
 fs.writeFileSync(path.join(out,'yt-dots-release.json'),JSON.stringify(info,null,2));console.log(info.digest,info.bytes,info.thumbnail,info.images)
}
async function main(){
 await build();
 await test(async p=>{
  p.setDefaultTimeout(40000);await p.setViewportSize({width:1920,height:1080});
  await p.goto(pathToFileURL(path.join(we,'index.html')).href);await p.waitForFunction(()=>globalThis.ready);
  await p.addScriptTag({path:path.join(__dirname,'../quarters/photo.js')});
  const r=await p.evaluate(props=>{
   const h=wallpaperPropertyListener,api=CloudIsle;
   h.applyUserProperties(props);
   for(const [key,v] of Object.entries(props))if(key!=='schemecolor'&&Number(v.value)!==Number(api.sim.prefs[key]))throw Error('选项未生效 '+key);
   if(api.sim.w.day!==365||api.sim.prefs.showcase!==0||api.sim.prefs.pace!==0)throw Error('开场错误');
   h.applyGeneralProperties({fps:18});
   h.applyUserProperties({showcase:{value:'2'},friends:{value:'3'},dim:{value:4}});
   if(api.scene.f.social?.q.who.length!==4)throw Error('没有看到围炉');
   h.setPaused(true);
   const Y=Yunting,shot=Y.photo.camera({friends:3,dim:4});
   const q=shot(api.sim.w,(381+.497)*180,10.4);
   if(!q.f.social||q.f.social.q.who.length!==4)throw Error('封面不是真实聚会');
   const g=Silicon.make(512,512);g.imageSmoothingEnabled=false;
   g.drawImage(q.frame,136,195,512,512,0,0,512,512);
   return {jpeg:g.canvas.toDataURL('image/jpeg',.97).split(',')[1],full:q.stage.toDataURL().split(',')[1]}
  },project.general.properties);
  fs.writeFileSync(path.join(we,'preview.jpg'),Buffer.from(r.jpeg,'base64'));
  fs.writeFileSync(path.join(out,'yt-dots-release.png'),Buffer.from(r.full,'base64'));
  await p.goto(pathToFileURL(preview).href);await p.waitForFunction(()=>globalThis.ready);
  assert.equal(await p.evaluate(()=>CloudIsle.sim.prefs.showcase),1)
 });
 await inspect()
}
main().catch(e=>{console.error(e);process.exitCode=1})
