'use strict';
const core=require('../quarters/trial.cjs');
for(const id of ['plans','legacy','moor'])require('./'+id+'.js');
const {Y,T,Q,pattern}=core,A=Y.year;
module.exports={...core,A};
if(require.main===module){
 const cases=process.argv.length===2?A.cases:process.argv.slice(2).map(id=>A.preset(+id));
 const print=(...a)=>console.log(...a);
 for(const P of cases){
  let green=0,loans=0;
  const w=A.cultivate(P.plan,217,365,w=>{
   const v=A.read(w);if(!A.valid(v,w.day))throw Error('异常 '+P.id+' '+w.day);
   for(const e of [v.green,v.loan])if(e){
    const job=Y.jobAt(w,e.slot);
    if(job.id!==A.ref(e).id)throw Error('冲突 '+w.day+' '+job.id);
    if(e.into)loans++;else green++
   }
  });
  const v=A.read(w);print(P.id,pattern(T.read(w).blocks),loans,green,v.piers.map(p=>[A.name(p.key),p.birth.day+1,p.first?.into,p.first?.work,p.total,p.keeper].join('.')).join(' '),v.letters.slice(-4).map(e=>e.day+' '+e.key+'→'+e.into+' '+e.a+'-'+e.b).join(' / '));
 }
}
