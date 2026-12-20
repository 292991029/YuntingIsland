'use strict';
const {load,layers:people}=require('../outing/art.cjs');
const {source}=require('../build.cjs');
const layers=[...people,...['memory','strata','atlas','roads','places','rock','flow','woods','surface'].map(s=>'terrain/'+s)];
async function sandbox(page){
 const code=source(true,{noHost:true,layers,assets:await load()});
 await page.setContent('<!doctype html><meta charset="utf-8"><script>'+code+'</script>');
 await page.evaluate(()=>Yunting.decode())
}
module.exports={sandbox,load,layers};
