/* 四格都是虚构的用途。试养、桌面和无头模拟读取相同的周表。*/
(()=>{
'use strict';
const Y=Yunting,S=Silicon,T=Y.terrain;
const main=['txtc txtc off game','txtc txtc off game','txtc txtc bl game','txtc txtc off rpg','txtc txtc off game','off bl off rpg','off txtc off rpg'].map(line=>line.split(' '));
const replace=(week,fn)=>week.map((row,i)=>row.map((a,j)=>fn(a,i,j)));
const none=replace(main,a=>a==='bl'?'off':a);
const cases=[
 ['下班去夜市','白天写代码，晚上玩游戏，周三傍晚和周六午后做建模。',main],
 ['把昼夜对调','把每天的四格倒过来。游戏挪到早晨，代码留在傍晚和夜里。',main.map(r=>r.slice().reverse())],
 ['没开 Blender','保持编程、游戏的时间不变，两段建模都留空。',none],
 ['书页与晚潮','早晨写作，午后查资料，晚上听歌。周末有人带着曲谱出海。',
  ['txt web web song','txt webw web song','md web off song','txt web web song','txt webw web song','web web off song','txt off off song']],
 ['配乐的画室','建模时常伴着音乐，晚上剪片。周末两天留给森林。',
  ['bl+ bl+ film off','bl bl+ film+ off','bl+ paint+ song off','bl bl+ film+ off','paint+ bl film song','off off off off','off off off off']],
 ['周末码头','工作日写脚本、翻资料，周末在码头边玩两天游戏。',
  ['web txtc txtc off','web ide txtc off','web txtc web off','web webc txtc off','web web txtc off','web rpg rpg game','web game rpg game']],
 ['只在周六建模','白天的代码和晚上的游戏保持不变。每周只在周六午后碰一次 Blender。',replace(main,(v,i)=>v==='bl'&&i===2?'off':v)]
].map(([name,note,week],i)=>({name,note,week:week.map(row=>Array.isArray(row)?row:row.split(' ')),id:i+12}));
for(const c of cases){
 if(!S.validWeek(c.week))throw Error('无效的街区周表');
 S.profiles[c.id]=c
}
const Q=Y.quarters={cases,main,none,first:12,weekly:18,folder:'YuntingQuarters',title:'云汀岛·隔河的夜市',
 labels:['晶棱坡','铜轮街','樱纸巷','风帆埠','弦月台','灯彩市','苔林庭','初生地'],
 uses:['建模','编程','写作','查阅','音乐','游戏','静置','待定'],
 colors:['#7ce4e8','#f2aa60','#ffb3c6','#72bcff','#c7a4ff','#ff7279','#a9d274','#a2b2ae'],
 hours:['晨','午','暮','夜']};
if(typeof module!=='undefined')module.exports=Q
})();
