// 打包时只嵌入用户给出的透明单图，文件名与户籍对应，额外表情不计为新住户。
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {source,root,catalog}=require('../build.cjs'),{dep}=require('../../test/browser.cjs'),sharp=dep('sharp');
const artDir=path.join(root,'小dot-粗颗粒AI娘');
const layers=['porch/schedule','porch/workbench','outing/encounter','outing/actors','outing/reactions','outing/show'];
async function load(){
 const files=catalog.households.map(h=>h.owner.id).concat('Gemini-wink');
 const pairs=await Promise.all(files.map(async id=>{
  const filename=id+'.png',file=path.join(artDir,'512',filename);
  const {width,height,hasAlpha}=await sharp(file).metadata();
  assert.ok(width===512&&height===512&&hasAlpha,filename);
  const png=await sharp(file).resize(96,96,{kernel:'lanczos3'}).png({palette:true,colours:230,dither:0,effort:6}).toBuffer();
  return ['owners/'+filename,'data:image/png;base64,'+png.toString('base64')]
 }));
 const assets=Object.fromEntries(pairs);assert.equal(Object.keys(assets).length,14);return assets
}
async function sandbox(page){
 const code=source(true,{noHost:true,layers,assets:await load()});
 await page.setContent('<!doctype html><meta charset="utf-8"><script>'+code+'</script>');
 await page.evaluate(()=>Yunting.decode())
}
module.exports={load,layers,sandbox,artDir};
