'use strict';
const fs=require('node:fs'),path=require('node:path');
require('../verify.cjs');
for(const id of ['memory','strata','atlas','roads'])require('./'+id+'.js');
const S=Silicon,Y=Yunting,T=Y.terrain;
if(fs.existsSync(path.join(__dirname,'places.js')))require('./places.js');
else T.decorate=()=>{};
if(require.main===module){
 const days=Number(process.argv[2]||32);
 console.time('试养');
 for(const profile of T.sources){
  const w=Y.world({day:days,profile});
  const m=T.map(w);
  console.log([profile,w.style,m.design,S.landscapes[w.style].name,m.memory.land.map(u=>Math.round(u*100)).join(' '),'上游',m.source,'下游',m.mouth,'桥位',m.bridges.map(a=>a.join('/')).join(' '),'路长',Math.round(m.length)].join('  '));
 }
 console.timeEnd('试养')
}
module.exports={S,Y,T};
