/* 从已有的岛历取出三种门前片段。回看只切换快照，不改桌面的时间线。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,O=Y.outing,N=neighborhood,A=N.households;
const pet=i=>A[i].pet.name;
const length=[29,18,16],bounds=[[0,.937],[.214,.79],[.051,.853]];
let library;
function samples(){
 if(library)return library;
 const trips=Y.porch.samples(),visits=Array(13),shops=Array(13);
 for(const {w} of trips){
  for(let s=0;s<480;s++){
   const e=Y.jobAt(w,s);
   if(!e.local||e.lamp||e.mock)continue;
   const list=e.personal?visits:shops,i=e.personal?e.b:e.a;
   const distance=Math.abs(s-(e.personal?307:203));
   const score=distance+(e.met?-180:0)+(w===trips[i].w?-16:0);
   if(!list[i]||score<list[i].score)list[i]={w,e,b:Y.buildings[i],score}
  }
 }
 // 让邮局的串门片段延续那一封回信。来客和手里的物件都要能对上。
 const reply=trips[0].e,w=S.copy(trips[0].w);Y.advance(w);
 const e=Y.jobAt(w,197);
 if(e.personal&&e.b===reply.a&&e.a===reply.b&&e.met===reply.day&&e.prop===reply.prop)visits[0]={w,e,b:Y.buildings[e.b]};
 library=[trips,visits,shops];
 for(const list of library)for(const row of list)if(!row)throw Error('未找到这一户的日程');
 return library
}
function tour(i,mode=0){
 const all=samples();
 let k=S.clamp(Math.floor(Number(i)||0),0,12),kind=S.clamp(Math.floor(Number(mode)||0),0,2),elapsed=0;
 function scene(){
  const {w,e,b}=all[kind][k],[start,end]=bounds[kind],progress=elapsed/length[kind];
  return {outing:true,kind,k,total:13,w,sec:(e.slot+start+(end-start)*progress)*Y.period,
   progress,elapsed,done:false,focus:kind?b:null,title:O.roles[k][0],note:e.together||''}
 }
 return {scene,jump(index,type=kind){kind=S.clamp(type,0,2);k=(index+13)%13;elapsed=0},
  seek(value){if(Number.isFinite(value))elapsed=S.clamp(value)*length[kind]},
  tick(dt){elapsed+=dt;while(elapsed>=length[kind]){elapsed-=length[kind];k=(k+1)%13}}
 }
}
// 动作与文字指向同一只小dot。送出、路上、收到三段各自换一次主角。
function letter(){
 const parts=[[10,0,20],[0,0,20],[0,1,12]];
 let k=0,t=0,done=false;
 const films=parts.map(([i,type])=>tour(i,type));
 function scene(){
  const a=films[k];a.seek(t/parts[k][2]);const q=a.scene();
  return {...q,k,elapsed:t,letter:true,total:parts.length,done}
 }
 function jump(j){k=S.clamp(j,0,2);t=0;done=false}
 return {scene,jump,seek(value){if(Number.isFinite(value)){t=S.clamp(value)*parts[k][2];done=false}},tick(dt){
  if(done)return;
  t+=dt;
  if(t>=parts[k][2]){
   if(k===2){done=true;t=parts[k][2]}else{t-=parts[k][2];k++}
  }
 }}
}
const scenes=[
 [['棉团选了一盆花','Llama 推开织屋的门，棉团已经钻进了线篮。'],
  ['线头藏在耳朵上','Llama 帮它解开毛线，一起给花盆系上粉色的结。'],
  ['请浮沫捎过去','一只泡泡，算是答应了。'],
  ['送到折翼邮局','谁会先看见这盆花呢？'],
  ['花有了新住处','ChatGPT 和卷卷接过花盆，把它安放在门边。']],
 [['花还在门边','六天过去了，ChatGPT 想给织屋写封回信。'],
  ['落下一枚蜡印','她把信封扶好，卷卷用尾巴轻轻一按。'],
  ['又是浮沫','这回要沿着来时的路，把信送回去。'],
  ['寄给绒云织屋','花盆留在邮局，红印跟着信走了。'],
  ['棉团收到了回信','Llama 弯下腰，和棉团一起看信。']],
 [['门外是谁？','这次来的客人，自己带着昨天的回信。'],
  ['棉团亲自来了','它把那枚红印举给 ChatGPT 和卷卷看。'],
  ['原来你还记得','她把那盆花搬上了窗台。棉团还留着这封信。'],
  ['下次再见','棉团带着信，沿原路回家。']]
];
function describe(f,tale){
 const q=action(f,tale);
 if(!tale?.letter)return q;
 const u=f.part,k=tale.k,j=k===2?(u<.393?0:u<.49?1:u<.62?2:3):(u<.111?0:u<.236?1:u<.375?2:u<.56?3:4);
 const [title,note]=scenes[k][j];
 return {...q,title,note,caption:['一盆花','六天后','第二天'][k]}
}
function action(f,tale){
 const h=f.hosts?.[0],{e,part:u}=f;
 if(!h&&!tale?.outing)return;
 const role=h?.role||(e.personal?'visit':e.local?'home':u<.427?'give':'receive');
 const i=h?.i??(role==='give'||role==='home'?e.a:e.b),a=A[i],pal=pet(i);
 const courier=N.scene.dots[e.courier],g=Y.goods[e.prop]||'小礼物';
 const q={caption:a.home.title,title:a.name+' 和'+pal,note:'',a:i,b:i,owner:i,prop:h?.material||e.prop};
 const phase=h?.phase,back=phase==='back'||phase==='closed';
 if(!e.local&&u>.38&&u<.515){
  return {caption:e.returning?'回礼在路上':'在路上',title:courier.name+'出发了',note:'从'+A[e.a].home.title+'出发，送到'+A[e.b].home.title+'。',a:e.a,b:e.b,prop:e.prop}
 }
 if(role==='visit'){
  q.b=e.a;q.title=a.name+' 家的客人';
  q.note=u<.395?pet(e.a)+'来串门，'+pal+'到门口来接。':u<.6?(h?.cue.action||e.together)+'。':e.note||pal+'送客人到门外。';
 }else if(role==='receive'){
  q.note=u<.605?courier.name+'送来了'+pet(e.a)+'的礼物。':back?pal+'守着门边的'+g+'。':
   u<.73?'接过'+g+'，给'+pal+'看看。':h?.cue.courier!=null&&h.cue.id!=='receive'?h.cue.action+'。':'把礼物收在门前，留作纪念。';
 }else if(role==='give'&&u>.234){
  q.note=back?courier.name+'带着'+g+'走了。':u<.3?'从'+pal+'手里接过'+g+'，递给'+courier.name+'。':
   h?.cue.courier!=null&&h.cue.id!=='give'?h.cue.action+'。':courier.name+'要去'+A[e.b].home.title+'。'
 }else if(!h||phase==='door'||phase==='out'){
  q.note=pal+'在门外等，'+a.name+'推开了门。'
 }else if(back){
  q.note='收好工具，和'+pal+'道声再见。'
 }else{
  q.note=h.cue.action+'。';
  if(e.returning&&h.cue.id==='work'&&e.source)q.caption='相隔 '+(e.day-e.source.day)+' 天的回礼'
 }
 return q
}
Object.assign(O,{tour,samples,describe,letter});
})();
