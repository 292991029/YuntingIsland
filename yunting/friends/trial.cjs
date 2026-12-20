'use strict';
const core=require('../year/trial.cjs');
for(const id of ['../porch/schedule','../outing/encounter','bonds','routes','meeting'])require('./'+id);
const {A,Y,T}=core,F=Y.friends;
module.exports={...core,F};
if(require.main===module){
 const w=A.cultivate(A.preset(0).plan),z=T.activate(w);
 console.time('today');
 for(const q of w.social.appointments){
  const p=F.routes(z,q);
  if(!p||q.who.length===4||q.promise)console.log(q.slot,q.kind,q.who,p&&[p.venue,p.x,p.y,p.k,Math.round(p.members.reduce((a,b)=>a+b.walk.length,0))])
 }
 console.timeEnd('today')
}
