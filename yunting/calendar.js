/* 宿主只传时钟与选项。真实日历、试养和临时回看彼此分离。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,{copy,clamp}=S,{period,daySeconds}=Y;
const limits={habit:[-2,11],anchor:[0,2],motion:[0,2],light:[0,2],size:[55,107],offset:[-25,25],
 dim:[0,46],workshop:[0,12],work:[0,4],pace:[0,5],caption:[0,4],twins:[0,15],response:[0,6],rate:[4,30],length:[6,90],offline:[0,1]};
const hasOutings=!!Y.outing?.compose;
if(hasOutings)limits.outings=[0,2];
if(Y.friends)Object.assign(limits,{friends:[0,3],touch:[0,2],speech:[0,2],showcase:[0,4]});
const defaultPrefs=wall=>({habit:0,anchor:0,motion:1,light:0,size:100,offset:0,dim:8,workshop:0,work:0,pace:wall?0:1,caption:wall?0:2,twins:1,response:0,rate:18,length:12,offline:1,...(hasOutings?{outings:2,caption:wall?0:4,rate:wall?18:24}:{}),...(Y.friends?{friends:2,touch:2,speech:1,showcase:0,caption:wall?0:2}:{})});
function validate(props){
 const next={};
 for(const [k,[min,max]] of Object.entries(limits)){
  let v=props?.[k];if(v==null||v==='')continue;
  if(typeof v==='object')v=v.value;
  if(typeof v==='boolean'&&k!=='offline')continue;
  if(v==null||v==='')continue;
  const n=Number(v);if(Number.isFinite(n))next[k]=clamp(Math.round(n),min,k==='habit'&&Y.quarters?S.profiles.length-1:max)
 }
 return next
}
// 部分浏览器把本机不同目录下的 HTML 都交给同一份 localStorage。
// 只对当前入口地址生成一个短编号，不把文件名或目录写入存档与导出文件。
function localScope(path){
 let a=2166136261,b=5381;
 for(let i=0;i<path.length;i++){
  const ch=path.charCodeAt(i);
  a=Math.imul(a^ch,16777619);b=(Math.imul(b,33)^ch)>>>0
 }
 return (a>>>0).toString(36)+'-'+b.toString(36)
}
function calendar({wall=false,seed=217,now=Date.now(),storage=null,initial=null,scope='',key=(Y.friends?'yunting.friends.1.':Y.year?.evolve?'yunting.year.1.':Y.quarters?'yunting.wards.1.':Y.terrain?'yunting.basin.1.':hasOutings?'yunting.outings.1.':'yunting.13.1.')+(wall?'desk':'preview')}={}){
 let restored=false;
 const first=Y.quarters?.first??0;
 let w=Y.world({seed,profile:first}),sec=(w.feature.slot+.145)*period,paused=false,wasReal=false,fail=false;
 let local=S.localDay(now),cursor=local.date,prefs={...defaultPrefs(wall),habit:first},history=[{from:1,profile:first}],notice=null;
 function valid(st){
  if(!st||st.format!==1||!Number.isFinite(st.sec)||st.sec<0||st.sec>=daySeconds)return false;
  const v=st.w;
  if(!v||v.version!==1||!Number.isSafeInteger(v.day)||v.day<1||!Number.isInteger(v.seed)||!Array.isArray(st.history))return false;
  if(!v.quest||!v.fusion||!v.signal||v.events?.[0]?.day!==v.day||v.yards?.length!==13||v.handwork?.length!==13||!v.inventions)return false;
  if(!Array.isArray(v.archive)||!v.pending||!v.terrainState||!Array.isArray(v.garden))return false;
  if(Y.year?.evolve&&!Y.year.valid(Y.year.read(v),v.day))return false;
  if(Y.friends&&!Y.friends.valid(v.social,v.day))return false;
  if(st.history.length<1||st.history[0].from!==1||st.history.some((h,i)=>!Number.isSafeInteger(h.from)||h.from>v.day+1||(i&&h.from<=st.history[i-1].from)))return false;
  for(let p of st.history)Y.profileOf(p.profile,p.from);
  Y.profileOf(v.profile,v.day);Y.journey(v,st.sec);return true
 }
 function revive(st){
  if(!valid(st))return false;
  restored=true;w=st.w;sec=st.sec;prefs={...defaultPrefs(wall),...validate(st.prefs)};paused=!!st.paused&&!wall;
  history=st.history;notice=st.notice||null;cursor=Number.isSafeInteger(st.cursor)?st.cursor:local.date;wasReal=prefs.pace===0&&!paused;return true
 }
 const startingWeek=Array.isArray(initial?.w?.profile)?copy(initial.w.profile):null;
 if(initial&&initial.id&&revive(copy(initial))){key+='.'+initial.id;cursor=local.date;wasReal=false}
 const previous=key;
 if(scope)key+='.at.'+localScope(scope);
 try{
  if(storage){
   let data=storage.getItem(key);
   if(!data&&scope){
    const legacy=storage.getItem(previous),claimed=storage.getItem(previous+'.moved');
    if(legacy&&(!claimed||claimed===key)&&revive(JSON.parse(legacy))){
     storage.setItem(key,legacy);storage.setItem(previous+'.moved',key)
    }
   }else if(data)revive(JSON.parse(data))
  }
 }catch{fail=true}
 function serial(){
  return {format:1,w,sec,cursor,prefs,history,paused,notice}
 }
 function save(){
  if(!storage)return false;
  try{storage.setItem(key,JSON.stringify(serial()));fail=false;return true}catch{fail=true;return false}
 }
 function days(n=1){
  if(!Number.isSafeInteger(n)||n<1||n>5000)return;
  notice=null;
  if(prefs.response&&w.signal.stage<=4){
   for(let i=0;i<n;i++){Y.advance(w);Y.reply(w,prefs.response)}
  }else Y.advance(w,n);
 }
 function sync(stamp,catchup){
  const now=S.localDay(stamp);
  const jump=now.date-cursor;
  if(catchup&&jump>0){
   const from=w.day,count=Math.min(3660,jump);
   days(count);if(count>1)notice={from,count,day:w.day}
  }
  if(jump>0)cursor=now.date;
  sec=now.part*daySeconds;
  if(jump>0)save()
 }
 if(!paused&&prefs.pace===0)sync(now,wasReal&&prefs.offline);
 function setPlan(id){
  Y.plan(w,id);
  if(history.at(-1)?.from===w.day+1)history.pop();
  if(JSON.stringify(history.at(-1)?.profile)!==JSON.stringify(id))history.push({from:w.day+1,profile:copy(id)})
 }
 function apply(props,stamp=Date.now()){
  const next=validate(props),was=prefs.pace,tag=prefs.habit;
  if(next.habit===-2&&!startingWeek)delete next.habit;
  Object.assign(prefs,next);
  if(prefs.habit!==tag||('habit'in next&&prefs.habit!==-2&&Array.isArray(w.profile)))setPlan(prefs.habit===-2?startingWeek:prefs.habit);
  if(prefs.response)Y.reply(w,prefs.response);
  if(prefs.pace===0&&was!==0)sync(stamp,false);
  if(prefs.pace!==was&&(prefs.pace===4||prefs.pace===3))sec=F(sec/period)*period;
  save();return prefs
 }
 function change(hour){
  if(!Number.isFinite(hour))return;
  prefs.pace=1;sec=clamp(hour*3600,0,daySeconds-.01);save()
 }
 const F=Math.floor;
 // 逐小时试映每小时选一段完整行程；同刻试养固定时刻，每天完整走一次，不在一帧内换十几个信使。
 function tick(dt,stamp=Date.now()){
  if(paused)return;
  if(prefs.pace===0){sync(stamp,true);return}
  if(prefs.pace===5)return;
  if(prefs.pace===3||prefs.pace===4){
   const step=prefs.pace===3?8:prefs.length;
   let u=sec/period,advance=F(u%1+dt/step),newSec=((u%1+dt/step)%1)*period;
   let k=F(u);
   if(advance){
    if(prefs.pace===4)days(advance);
    else{
     const h=F(k/Y.perHour)+advance;
     if(h>=24)days(F(h/24));
     const hr=h%24,special=w.events.find(e=>F(e.slot/Y.perHour)===hr);
     const stroll=Y.friends&&prefs.friends&&prefs.outings&&!([10,16,20].includes(hr))?w.social.appointments.find(a=>Math.floor(a.slot/Y.perHour)===hr&&a.level<=prefs.friends&&(hr%3===1?a.kind==='visit':hr%3===2?a.kind==='circle':true)):null;
     k=special?.slot??stroll?.slot??(hr*Y.perHour+(hr===16?12:hr===10?6:hr===20?2:0))
    }
   }
   sec=k*period+newSec;
   if(advance)save();
  }else{
   sec+=dt*(prefs.pace===1?6:1);
   if(sec>=daySeconds){const n=F(sec/daySeconds);sec%=daySeconds;days(n);save()}
  }
 }
 function rewind(day){
  if(!Number.isSafeInteger(day)||day>w.day||day<1)throw Error('回看时间超出本岛记录');
  if(day===w.day)return copy(w);
  const result=Y.create(w.seed,history[0].profile);
  let j=1;
  for(let d=1;d<=day;d++){
   if(history[j]?.from===d)Y.plan(result,history[j++].profile);
   Y.advance(result);if(d===w.signal.received)Y.reply(result,w.signal.dots)
  }
  return result
 }
 function skip(n){days(n);save()}
 function pause(value,stamp=Date.now()){paused=!!value;if(!paused&&prefs.pace===0)sync(stamp,false);save()}
 return {restored,get w(){return w},get sec(){return sec},get prefs(){return prefs},get paused(){return paused},get offlineNotice(){return notice},get stored(){return !!storage&&!fail},
  tick,apply,skip,pause,save,change,rewind,sync,serialize:()=>copy(serial()),reply(stars){let ok=Y.reply(w,stars);save();return ok},
  schedule(table){if(!S.validWeek(table))return false;setPlan(table);save();return true}}
}
Object.assign(Y,{validate,calendar,defaultPrefs});
})();
