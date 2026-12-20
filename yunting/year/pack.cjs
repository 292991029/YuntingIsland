'use strict';
const {layers:parent,movies:old,load}=require('../quarters/pack.cjs');
const {source}=require('../build.cjs');
const layers=parent.concat(['legacy','moor','relics','shops','harbor','tram','bridges'].map(s=>'year/'+s));
const movies=[...old,'year/plans','year/book','year/study'];
async function lab(p){
 const code=source(true,{noHost:true,layers:[...layers,'year/plans','quarters/photo'],assets:await load()});
 await p.setContent('<!doctype html><meta charset="utf-8"><script>'+code+'</script>');
 await p.evaluate(async()=>{await Yunting.decode();globalThis.drawPhoto=Yunting.photo.camera()})
}
module.exports={layers,movies,load,lab};
