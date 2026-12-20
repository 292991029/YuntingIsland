'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {catalog,dir}=require('../yunting/build.cjs'),sharp=require('sharp');
const H=require('../tools/miniatures/homes.cjs'),V=require('../tools/miniatures/visitors.cjs'),C=require('../tools/miniatures/companions.cjs'),D=require('../tools/miniatures/doors.cjs');
const {assets}=require('../yunting/dots/cast.cjs');
async function main(){
 let count=0;
 async function same(sprite,p){
  const img=await sharp(path.join(dir,p)).ensureAlpha().raw().toBuffer();
  assert.ok(sprite.buf.equals(img),'像素不一致 '+p);count++
 }
 for(const [i,h] of catalog.households.entries()){
  for(const p of [h.owner.art,h.owner.alt].filter(Boolean)){
   const im=await sharp(path.join(dir,p)).metadata();
   assert.ok(im.width===512&&im.height===512&&im.hasAlpha)
  }
  await same(H.home(i),h.home.day);await same(H.home(i,true),h.home.night);
  await same(C.companion(i),h.pet.art);await same(C.companion(i,true),h.pet.asleep)
 }
 for(const [i,q] of catalog.scene.dots.entries())await same(V.visitor(i),q.art);
 for(const [i,g] of catalog.scene.entrances.entries()){
  for(const k of ['open','closed','mask','lip'])await same(D.door(i,k),g[k]);
  for(const k of ['open','closed'])await same(D.door(i,k,true),g[k+'Night'])
 }
 assert.equal(count,77);
 const d=await assets(catalog.scene);
 assert.equal(Object.keys(d.assets).length,65);
 assert.ok(!Object.keys(d.assets).some(a=>/families|owners/.test(a)));
 fs.mkdirSync(path.join(__dirname,'../checks'),{recursive:true});
 console.log('77 张像素图逐像素还原，14 张角色原图格式正确，另生成 65 张职业版素材。')
}
main().catch(e=>{console.error(e);process.exitCode=1})
