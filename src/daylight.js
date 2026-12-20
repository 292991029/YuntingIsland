/* 只把宿主传入的时间投影成当地日期与钟点。演算核心不主动读系统时间。 */
(() => {
'use strict';
const S=globalThis.Silicon;
function localDay(stamp){
  const now=new Date(stamp);
  return {date:Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000),
    part:(now.getHours()*3600+now.getMinutes()*60+now.getSeconds()+now.getMilliseconds()/1000)/86400};
}
function sunlight(hour){
  const h=((hour%24)+24)%24;
  if(h<4.5||h>=20.5)return {night:1,dawn:0,dusk:0};
  if(h<6.2){const u=(h-4.5)/1.7;return {night:1-.8*u,dawn:u,dusk:0}}
  if(h<8.5){const u=(8.5-h)/2.3;return {night:.2*u,dawn:u,dusk:0}}
  if(h<16)return {night:0,dawn:0,dusk:0};
  if(h<18.4){const u=(h-16)/2.4;return {night:.16*u,dawn:0,dusk:u}}
  const u=(20.5-h)/2.1;
  return {night:1-.84*u,dawn:0,dusk:u};
}
function dayHH(part){return Math.floor(part*24)%24}
function timeText(part){
  const m=Math.floor(Math.max(0,part*1440))%1440;
  return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
}
function clockStep(prev,stamp,follow=true){
  const next=localDay(stamp),delta=Number.isInteger(prev)?next.date-prev:0;
  return {date:next.date,part:next.part,days:follow?Math.max(0,Math.min(14,delta)):0};
}
Object.assign(S,{sunlight,localDay,dayHH,timeText,clockStep});
})();
