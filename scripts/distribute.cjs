'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),Zip=require('jszip'),assert=require('node:assert/strict');
const full=require('../yunting/friends/build.cjs'),dots=require('../yunting/dots/build.cjs');
async function main(){
 const output=path.join(full.root,'packages'),demo=path.join(full.root,'demo');
 for(const dir of [demo,output])fs.mkdirSync(dir,{recursive:true});
 const hashes=[];
 for(const [id,b] of [['full',full],['dots',dots]]){
  const bytes=fs.readFileSync(b.archive),name=b.folder+'.zip';
  const zip=await Zip.loadAsync(bytes,{checkCRC32:true});
  const cfg=JSON.parse(fs.readFileSync(path.join(b.we,'project.json'),'utf8'));
  assert.ok(!cfg.workshopid&&cfg.file==='index.html');
  const keys=['index.html','project.json','preview.jpg','使用说明.md','署名与来源.md'];
  assert.deepEqual(Object.keys(zip.files).sort(),keys.map(a=>b.folder+'/'+a).sort());
  for(const n of keys)assert.ok((await zip.file(b.folder+'/'+n).async('nodebuffer')).equals(fs.readFileSync(path.join(b.we,n))));
  fs.writeFileSync(path.join(output,name),bytes);
  fs.copyFileSync(b.preview,path.join(demo,id+'.html'));
  hashes.push(crypto.createHash('sha256').update(bytes).digest('hex')+'  '+name)
 }
 fs.writeFileSync(path.join(output,'SHA256SUMS'),hashes.join('\n')+'\n');console.log(hashes.join('\n'))
}
main().catch(e=>{console.error(e);process.exitCode=1})
