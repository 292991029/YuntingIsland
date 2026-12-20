'use strict';
const {layers:parent,movies:old,load}=require('../year/pack.cjs');
const {source}=require('../build.cjs');
const layers=parent.concat(['bonds','routes','meeting','touch','gather','show'].map(s=>'friends/'+s));
const movies=old.concat('friends/album');
async function lab(p){
 const code=source(true,{noHost:true,layers:[...layers,'year/plans','quarters/photo'],assets:await load()});
 await p.setContent('<!doctype html><meta charset="utf-8"><script>'+code+'</script>');
 await p.evaluate(async()=>{await Yunting.decode();globalThis.drawPhoto=Yunting.photo.camera({friends:3})})
}
module.exports={layers,movies,load,lab};
