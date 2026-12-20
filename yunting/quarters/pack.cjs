'use strict';
const {load,layers:parent}=require('../terrain/pack.cjs');
const {source}=require('../build.cjs');
const layers=parent.concat(['weeks','cultivate','basins','crossings','fields','workshops','crafts','streetlights'].map(name=>'quarters/'+name));
const movies=['terrain/chronicle','terrain/survey','quarters/book','quarters/study'];
async function lab(p){
 const code=source(true,{noHost:true,layers,assets:await load()});
 await p.setContent('<!doctype html><meta charset="utf-8"><script>'+code+'</script>');
 await p.evaluate(()=>Yunting.decode())
}
module.exports={load,layers,lab,movies};
