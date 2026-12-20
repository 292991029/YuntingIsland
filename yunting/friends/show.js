/* 桌面上的“先看小聚”和浏览器手帐复用今天的真实预约；不创建额外副本或重复结算。 */
(()=>{
'use strict';
const Y=Yunting,F=Y.friends,{call,pet}=F;
const order=['circle','visit','duet','walk'];
function selection(w,kind){
 const list=w.social.appointments.filter(q=>q.kind===kind);
 const score=q=>{
  const h=q.slot/20;
  if(kind==='circle')return (q.who.length===4?6:0)+(q.theme===3?7:0)+(h<20?2:0)-Math.abs(h-19)*.035;
  if(kind==='visit')return (q.promise?9:0)+(q.letter?2:0)+(q.bond||0)*.4+(q.who.includes(0)?1:0)-Math.abs(h-13)*.06;
  return (h>8&&h<19?5:0)+(q.bond||0)*.7-((Math.abs(h-16)+w.day)%4)*.32
 };
 return list.sort((a,b)=>score(b)-score(a))
}
function summary(f){
 const s=f.social,{q,say}=s,[a,b]=q.who,p=f.part;
 const title=s.heading||F.labels[q.kind],show=say.wait>.11,name=call(say.speaker);
 const label=q.kind==='walk'?call(a)+' 和'+pet(a):q.who.map(call).join('、');
 let line=show?name+'　「'+say.text+'」':p<.5?label+'从家里出发。':label+'沿着来时的路回家了。';
 if(!show&&p>=.5&&q.special&&!q.promise)line=call(b)+'记下了今天的礼物，打算过几天回请。';
 return {title,note:line,caption:F.labels[q.kind],a,b,owner:a,prop:q.token}
}
function show(w,anim,prefs){
 const mode=prefs.showcase;
 const kinds=mode===1?order:mode===2?['circle']:mode===3?['visit']:['duet','walk'];
 const n=Math.floor((anim+16)/41),kind=kinds[n%kinds.length],group=selection(w,kind),pick=group[Math.floor(n/kinds.length)%group.length];
 if(!pick)return {w,sec:12*3600};
 const u=(anim+16)%41/41;
 return {w,sec:(pick.slot+u)*Y.period,friends:true}
}
Object.assign(F,{selection,summary,order,show});
})();
