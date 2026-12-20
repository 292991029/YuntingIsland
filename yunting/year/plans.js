/* 同一座初始岛。所有周表只描述合成用途，日号从一开始。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,Q=Y.quarters,A=Y.year??={};
const year=365,turn=168;
const phases={12:'下班去夜市',13:'早场游戏',14:'昼写夜游',15:'书页与晚潮',16:'配乐的画室',17:'周末码头',18:'周六建模',7:'林间长假'};
const short={12:'夜市',13:'早场',14:'代码与游戏',15:'书港',16:'画室',17:'码头',18:'周六建模',7:'休息'};
const orders=[[15,16,17],[16,15,17],[17,16,15],[15,17,16],[16,17,15],[17,15,16]];
const cases=[];
function add(id,title,route,family){
 const plan=route.map(([from,profile])=>({from,profile}));
 cases.push({id,title,plan,family});
}
for(const [i,t] of orders.entries())add(i,t.map(k=>short[k]).join(' → '),[[1,t[0]],[57,t[1]],[113,t[2]],[169,14]],'同归');
for(const k of [12,13,14,15,16,17,18,7])add(k,phases[k],[[1,k]],'常住');
const preset=id=>cases.find(c=>c.id===id)||cases[0];
function change(w,plan){
 const entry=plan.find(a=>a.from===w.day+1);
 if(entry&&w.day)Y.plan(w,entry.profile);
 Y.advance(w);
 return w
}
function cultivate(plan,seed=217,days=year,each){
 const w=Y.create(seed,plan[0].profile);
 while(w.day<days){change(w,plan);if(each)each(w)}
 return w
}
Object.assign(A,{year,turn,phases,short,orders,cases,preset,change,cultivate});
})();
