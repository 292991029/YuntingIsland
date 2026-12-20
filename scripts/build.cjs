'use strict';
const fs=require('node:fs'),path=require('node:path');
const full=require('../yunting/friends/build.cjs'),dots=require('../yunting/dots/build.cjs');
async function main(){
 const demo=path.join(full.root,'demo');fs.mkdirSync(demo,{recursive:true});
 for(const [id,b] of [['full',full],['dots',dots]]){
  await b.build();
  fs.copyFileSync(b.preview,path.join(demo,id+'.html'))
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
