/* 外界变化有不同的时间尺度。天象先变，然后是表土、植被和聚落。 */
(() => {
'use strict';
const S=Silicon;
const landscapes=[
 ['琉璃台地','极光','冰晶','#77e4f1','#d5fbfb','#438fae','#4263a3','#f3d796'],
 ['赤铜矿城','炉星','铜管','#ffbc66','#ffda87','#ab6740','#714855','#f8b85c'],
 ['墨樱书乡','飞花','绯樱','#ffbcbb','#f6daab','#b98c7d','#a25767','#ffdaa7'],
 ['浮帆港湾','信风','白帆','#91dafa','#ffeba8','#3aa69d','#367595','#ffdb91'],
 ['夜曲幽谷','流音','铃兰','#efafff','#efbfed','#7858b5','#48378a','#e8adb7'],
 ['焰火游园','彩带','游艺亭','#ff9081','#ffdd86','#cc6358','#842d69','#eebd6a'],
 ['苔森群落','飞絮','古树','#a7e786','#d3f297','#4e9c56','#205860','#f6dc85']
].map(([name,sky,special,light,foam,mid,dark,road])=>({name,sky,special,light,foam,mid,dark,road}));
function biome(w){
  const t=w.terrainState??={air:6,age:0,soil:S.vec(()=>6,11),begun:0,formerly:6,levels:S.vec(i=>i===6?1:0)};
  const amplify=[1.04,1,.99,1.38,1,1,.75];
  const fav=v=>S.norm(v.map((x,i)=>x*amplify[i]));
  const atmosphere=fav(S.mix(w.recent,w.raw,.23));
  const b=S.best(atmosphere);
  if(atmosphere[b]>atmosphere[t.air]+.064&&b!==t.air){
    t.formerly=t.air;t.air=b;t.begun=w.day;
  }
  const values=fav(S.vec(i=>w.base[i]*.32+w.recent[i]*.44+w.culture[i]*.24));
  t.levels=S.mix(t.levels,values,w.day<=3 ? 0.49:.30);
  for(let j=0;j<t.soil.length;j++){
    const f=t.soil[j],a=S.hash(w.seed,620,j)%7;
    const ranked=S.vec(i=>t.levels[i]+(a===i ? 0.056:0)+(w.core?.a===i ? 0.036:0)+(i===f ? 0.035:0));
    const next=S.best(ranked);
    if(f!==next&&(w.day+j*2)%Math.max(2,Math.floor(3+j/2))===0)t.soil[j]=next;
  }
  t.ground=S.best(S.vec(i=>t.soil.filter(v=>v===i).length+t.levels[i]));
  t.age=w.day-t.begun;
}
const bio=w=>w.terrainState||{ground:6,air:6,soil:Array(11).fill(6),levels:[0,0,0,0,0,0,1],age:0};
Object.assign(S,{landscapes,biome,bio});
})();
