/* 岛历只保存几个归一化的八元向量。前七项是手艺，末项是最初的母岩。
   演算一天不铺路、不画图；看某一天时才从记录复原街图。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,T=Y.terrain={}, {clamp,hash}=S;
const names=['折光石脊','铜闸方城','双页书洲','潮汐双港','弦月峡谷','巡游花环','苔根群丘','初生岛'];
const sources=[0,3,1,4,6,5,7],habits=['建模与配乐','轻编辑器编程','纯文本写作','网页查阅','配乐与剪辑','游戏与冒险','静置'];
const hints=[
 ['三道折坡','北溪在棱面间折向东南，石屋逐级登高。'],
 ['闸口与街坊','河道收进石闸，工坊沿两岸排成直街。'],
 ['展开的书脊','两翼长出层层书页，红桥把内院连在一起。'],
 ['两岸的码头','下游涨成海湾，屋子往岸边靠，给帆船留出水道。'],
 ['一道弦月','北岸凹入，两翼抬高，崖下长出长短不一的音管。'],
 ['花瓣上的街市','河心淤出一座巡游小洲，水流绕过帐篷，在南桥前重新汇合。'],
 ['树根间的缓坡','山坡披上苔衣，溪水在林丘间绕出几个弯。'],
 ['最初的河谷','岛屿还小，河水会先记住最近几天的习惯。']
];
const proto=()=>[0,0,0,0,0,0,0,1],mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const top=a=>a.indexOf(Math.max(...a)),norm=a=>{const z=a.reduce((x,y)=>x+y,0)||1;return a.map(x=>x/z)};
const distance=(a,b)=>a.reduce((x,y,i)=>x+Math.abs(y-b[i]),0)*.5;
const follow=(a,b,rate,limit)=>mix(a,b,Math.min(rate,limit/(distance(a,b)||1e-9)));
const seed=()=>({v:1,day:0,water:proto(),land:proto(),town:proto(),old:proto(),influence:proto(),grain:0,tide:0,pulse:0,oldTide:0,oldPulse:0,footings:null,fair:0});
// 存档可能来自旧版或被截断。避免非数坐标进入逐像素画笔。
const validPair=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&v[0]>=32&&v[0]<=608&&v[1]>=65&&v[1]<=355;
function valid(q){
 if(q?.v!==1||!Number.isSafeInteger(q.day)||q.day<0)return false;
 const shape=['water','land','town','old'].every(k=>Array.isArray(q[k])&&q[k].length===8&&
  q[k].every(t=>Number.isFinite(t)&&t>=0&&t<=1.00001)&&Math.abs(q[k].reduce((a,b)=>a+b,0)-1)<.0001);
 if(!shape||!Number.isFinite(q.grain)||Math.abs(q.grain)>1.0001)return false;
 if(!['tide','pulse','oldTide','oldPulse','fair'].every(k=>q[k]==null||Number.isFinite(q[k])&&Math.abs(q[k])<=1.0001))return false;
 if(q.footings!=null&&(!Array.isArray(q.footings)||q.footings.length!==16||!q.footings.every(validPair)))return false;
 if(q.civic&&(!['plaza','tower','desk','depot','garden'].every(k=>validPair(q.civic[k])&&q.civic[k].every(Number.isInteger))||Object.keys(q.civic).length!==5))return false;
 return true
}
function day(w){
 const b=S.bio(w),d=w.day;
 const u=valid(b.relief)?b.relief:(b.relief=d>1?{...read(w),day:d-1}:seed());
 if(u.day===d)return;
 // 得分所用的是用途。IDE、轻编辑器和网页里明确标为编程的同一周使用同一向量。
 const levels=b.levels;
 const fav=[1.11,1,1,1.07,1,1,.91];
 const drive=norm(levels.map((z,i)=>Math.pow(Math.max(0,z*fav[i]),3.5)));
 const frontier=norm(levels.map((_,i)=>b.soil.filter(q=>i===q).length));
 const established=clamp((d-3)/8);
 const pressure=mix(drive,frontier,.53*established);
 // 前两天保留母岩，避免刚出生时由于所有地块都为草地而错误定型。
 const active=clamp((d-1)/4),target=pressure.map(x=>x*active).concat(1-active);
 u.influence=target;
 u.water=follow(u.water,target,.192,.068);
 u.land=follow(u.land,mix(target,u.water,.27),.165,.07);
 u.town=follow(u.town,mix(u.land,target,.33),.176,.055);
 u.old=follow(u.old,u.water,.041,.029);
 // 工坊同时配乐时，山脊上的切面会更密。只影响局部纹理和次级坡度。
 const chord=w.link?.[0]?.[4]||0;
 u.grain+=.13*(clamp(chord*7)-u.grain);
 // 一周用量相同也可能有不同的节奏。早晚的活动重心驱动冲刷方向，
 // 相邻时段切换用途让浅岸更破碎。静置四格时保持中性，绝不奖惩用量。
 const acts=w.today.map(t=>S.tools[t.replace(/\+$/,'')][1]);
 const span=acts.reduce((a,t,i)=>a+(t==='rest'?0:[-1,-.55,.55,1][i]),0)/1.55;
 const switches=acts.slice(1).reduce((a,t,i)=>a+(t!==acts[i]&&t!=='rest'&&acts[i]!=='rest'?1:0),0)/3;
 u.tide=(u.tide||0)*.915+.085*span;
 u.pulse=(u.pulse||0)*.913+.087*switches;
 if(d===1)u.tide=u.pulse=u.grain=0;
 u.oldTide=(u.oldTide||0)*.96+.04*u.tide;
 u.oldPulse=(u.oldPulse||0)*.96+.04*u.pulse;
 // 游园季要真正经历过连续的水涨，泥沙才会聚成可扎帐的小洲。
 u.fair=(u.fair||0)*.952+.048*clamp((u.water[5]-.32)/.61);
 Y.quarters?.evolve(w,u);
 T.settle?.(w,u);
 u.day=d
}
function read(w){
 const v=S.bio(w).relief;
 if(valid(v))return v;
 // 旧存档没有地貌历史时，以现有街区分布作起点，不回写存档。
 const item=seed(),base=norm(S.bio(w).soil.reduce((a,k)=>(a[k]++,a),Array(8).fill(0)));
 return {...item,day:w.day,water:base,land:base,town:base,old:base,influence:base}
}
function sum(a,fn){let z=0;for(let i=0;i<a.length;i++)if(a[i])z+=a[i]*fn(i);return z}
function effect(a,values){let z=0;for(let i=0;i<a.length;i++)z+=a[i]*values[i];return z}
Object.assign(T,{day,read,valid,names,sources,habits,hints,sum,effect,mix,top,norm,distance,proto});
})();
