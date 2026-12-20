/* 河谷观察册只演算副本。每一个停靠点都来自逐日推进的岛历。 */
(()=>{
'use strict';
const Y=Yunting,T=Y.terrain,S=Silicon,{clamp,R}=S;
const sec=16*3600+10*60,days=63,split=21;
const label=profile=>T.habits[T.sources.indexOf(profile)]||S.profiles[profile]?.note||'自定周表';
function series(from,to,seed=217,end=days,turn=split){
 const w=Y.create(seed,from),frames=[];
 for(let day=1;day<=end;day++){
  if(day===turn+1)Y.plan(w,to);
  Y.advance(w);
  const frame=S.copy(w);
  // 只给对照试映固定天气，实际日历内的投递、节庆与发芽仍使用当天的天气。
  frame.weather='晴';frames.push(frame)
 }
 return frames
}
function survey(w){
 const z=T.map(w),[x,y,r]=z.falls;
 return {day:w.day,seed:w.seed,form:z.design,name:T.names[z.design],air:S.bio(w).air,
  upper:z.channel[z.source][0],mouth:x,lower:y,width:2*r+1,span:2*z.bridges[2][2],
  ridge:R(z.rise.reduce((s,a)=>s+a,0)),river:T.top(z.memory.water),town:T.top(z.memory.town),
  post:[z.buildings[0].x,z.buildings[0].y],hall:[z.buildings[13].x,z.buildings[13].y],
  bridges:z.bridges.map(row=>row.slice()),road:R(z.length),grove:z.forest.length}
}
function delta(q,ref){
 const len=q.span-ref.span,move=q.mouth-ref.mouth,dx=q.post[0]-ref.post[0],dy=q.post[1]-ref.post[1];
 const msg=[];
 if(Math.abs(len)>=6)msg.push('南桥'+(len>0?'加长':'缩短')+Math.abs(len)+' 格');
 if(Math.abs(move)>=10)msg.push('河口向'+(move>0?'东':'西')+'移了 '+Math.abs(move)+' 格');
 if(Math.abs(dy)>=8||Math.abs(dx)>=8)msg.push('邮局向'+(dy<-7?'北':dy>7?'南':'')+(dx<-7?'西':dx>7?'东':'')+'搬了 '+R(Math.hypot(dx,dy))+' 格');
 return msg
}
function caption(w,ref,from,to){
 const q=survey(w),d=w.day,swapped=from!==to&&d>split,eff=swapped?to:from;
 const k=T.sources.indexOf(eff),change=delta(q,survey(ref));
 let title=q.name,note=T.hints[q.form][1];
 if(d===1){title='同一片母岩';note='十六座屋舍和一道溪水。接下来的每一天，岛都会记住你安排的四个时段。'}
 else if(d<=split&&q.form===7){title='溪水先出发';note='岛岸还保留着最初的弧度。'+label(from)+'的节奏，正一点一点刻进河床。'}
 else if(d===split&&from!==to)note='明天起，'+label(from)+'换成'+label(to)+'。先记住南桥和邮局的位置。';
 else if(swapped){
  if(d<split+5){
   title='换了习惯的第 '+(d-split)+' 天';note=label(to)+'刚刚开始。昨天的街道还在，先看看河口会往哪边走。'
  }else if(q.form!==k){
   title=q.river===k?'水先到了，岸还没到':'旧岸在松动';
   note=change.length?change.slice(0,2).join('，')+'。旧河心退水后，留下了一些浅滩。':T.hints[k][1]
  }else if(q.town!==k){title='街坊还记得旧河';note='岸上已是'+q.name+'，十六栋房子还在跟着老街挪动。看看邮局和会馆。'}
  else if(d<days-4){title=q.name+'初成';note=change.length?change.slice(-2).join('，')+'。':T.hints[k][1]}
  else note=T.hints[k][1]
 }
 if(eff===5&&q.form===5&&d!==split&&d>1&&(!swapped||q.town===5)){
  const size=T.map(w).islet?.rx||0;
  note=size<2?'水流在中桥以下放慢。等泥沙聚起来，这里会出现一小片陆地。':
   size<5?'第一小片金色的河滩露出来了，水流开始从两旁绕行。':
   size<9?'沙洲上冒了一小簇草。南桥旁的巡游队正在准备彩旗。':
   size<14?'洲头已经竖起红旗，再宽一点就够搭一个小舞台。':
   size<18?'河心架起了条纹顶棚。等沙洲再长一圈，就能挂起门帘了。':
   '帐篷已经挂好门帘。街心的木马在转，两股水流在南桥前汇合。'
 }
 return {q,title,note,caption:label(eff)+'　·　'+(d<=split?'前三周':from===to?'继续生长':'换习惯后')}
}
function grow(from=4,to=0,day=split){
 if(!T.sources.includes(from))from=4;
 if(!T.sources.includes(to))to=0;
 const frames=series(from,to);let k=clamp(R(day||1),1,days)-1,elapsed=0,done=false,cache;
 function jump(j){k=clamp(R(j),0,days-1);elapsed=0;done=false;cache=null}
 function scene(){
  if(cache)return cache;
  const w=frames[k],ref=frames[k>=split&&from!==to?split-1:0];
  return cache={basin:true,overview:true,sec,k,total:days,w,ref,from,to,done,kind:'geo-'+from+'-'+to,...caption(w,ref,from,to)}
 }
 function tick(dt){
  elapsed+=dt;
  const span=k===split-1?3.7:k===0?2.4:k===days-1?2.5:1.04;
  if(elapsed<span)return;
  elapsed-=span;
  if(k===days-1)done=true;else k++;
  cache=null
 }
 return {scene,jump,tick,seek(t){if(Number.isFinite(t))jump(clamp(t)*(days-1))}}
}
function gallery(start=0){
 const items=T.sources.map((profile,i)=>{
  const w=Y.world({day:42,profile});w.weather='晴';
  return {basin:true,overview:true,gallery:true,kind:'gallery',sec,w,q:survey(w),title:T.names[i],
   note:T.hints[i][1],caption:label(profile),from:profile,to:profile,k:i,total:7}
 });
 let k=clamp(R(start),0,6),elapsed=0,done=false;
 function jump(i){k=clamp(i,0,6);elapsed=0;done=false}
 return {scene(){return {...items[k],done}},jump,
  tick(dt){elapsed+=dt;if(elapsed>=7){if(k>=6)done=true;else jump(k+1)}},
  seek(t){jump(R(clamp(t)*6))}}
}
Object.assign(T,{series,survey,delta,grow,gallery,label,split,days,sec});
})();
