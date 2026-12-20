'use strict';
const {S,Y,T}=require('../terrain/trial.cjs');
const Q=require('./weeks.js'),fs=require('node:fs'),path=require('node:path');
for(const name of ['cultivate','basins','crossings'])if(fs.existsSync(path.join(__dirname,name+'.js')))require('./'+name+'.js');
const pattern=b=>b.cells.map((a,i)=>(i!==0&&i%4===0?'/':'')+'晶铜书帆弦市林·'[a.kind]).join('');
const check=(profile,days=[1,4,7,10,14,21,28,42,56,84],seed=217)=>{
 const w=Y.create(seed,profile);
 console.log(S.profiles[profile]?.name||'周表');
 for(const d of days){
  Y.advance(w,d-w.day);
  const q=T.read(w),b=q.blocks;
  console.log(String(d).padStart(2),pattern(b),Q.report(b).map(s=>s.label+' '+s.members.length+'×'+s.stage).join(' '),q.land.map(n=>Math.round(n*100)).join(','))
 }
}
module.exports={S,Y,T,Q,pattern};
if(require.main===module){
 for(const a of process.argv.length>2?process.argv.slice(2).map(Number):Q.cases.map(c=>c.id))check(a)
}
