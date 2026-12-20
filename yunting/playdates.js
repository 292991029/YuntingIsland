/* 小dot 也会主动串门。遇到熟人，就把最近借到的手艺带到另一家的院子。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting,{hash,clamp}=S;
const pairings=[
 [0,1,'post','给书信夹一朵花','把折好的信放在书页里压平，书里多了一张有翅膀的书签。'],
 [2,3,'boat','替纸船指路','星光落在水槽里，纸船照着小光点拐了一个弯。'],
 [4,5,'drum','等慢半拍的鼓点','一个敲两下，一个只在第二下回音。月牙跟着节拍摇。'],
 [5,12,'chime','用算珠试一个音','把算珠放进音管，试试第几颗掉下来时声音最好听。'],
 [6,12,'print','给书签编号码','一只压住书签，另一只拨算盘。第十张单独留作纪念。'],
 [7,10,'kite','给风筝系穗子','一头牵着线团，一头举着风筝。风筝终于不用追着风跑。'],
 [8,11,'theatre','给海风拍张照','听完海螺里的风声，再合上场记板。晚了一拍，正好拍到笑脸。'],
 [9,10,'oven','把麦穗压在面包上','把第一粒面包屑留在门边。等下一位来客经过。'],
 [0,10,'sprout','把花盆包得暖一点','棉线绕着盆沿转了一圈，尾巴压上蜡印。花盆也能寄信了。'],
 [1,6,'book','给故事续一页','把掉出来的书签贴回去，又给同一个故事多留了一页结尾。'],
 [2,8,'scope','给月亮拍一张照片','镜筒校好焦，场记板合上。月亮旁多了一粒很小的光。'],
 [3,11,'boat','听一听船的回声','小船靠近海螺时，风声里真的多了一声水响。'],
 [7,9,'kite','试试扇子能不能吹凉面包','风一大，第一粒面包屑就飞进了扇子的褶里。']
];
function callOn(w,s){
 const appointment=Y.lanternVisit(w,s);if(appointment)return appointment;
 const h=Math.floor(s/20),sub=s%20;
 if(h<6||h>21||!(sub===8||sub===17||sub===0&&h%2===1))return null;
 const n=hash(w.seed,w.day,s,726),eligible=i=>!Y.restAt(i,h);
 const active=pairings.filter(([a,b])=>eligible(a)&&eligible(b));
 if(!active.length)return null;
 const memories=w.archive.filter(e=>e.returning&&eligible(e.a)&&eligible(e.b));
 let pair,a,b,prop,together,note,met;
 if(sub===17&&memories.length){
  const e=memories[(((h+Math.floor(h/2))+w.day+Math.floor(n/65536))%Math.min(memories.length,9))];
  a=e.b;b=e.a;met=e.day;prop=e.prop;
  together='带上回礼去串门';note='第 '+e.day+' 日收到的'+Y.goods[e.prop]+'，今天带回来给送礼的朋友看。'
 }else{
  const options=active.map((q,i)=>({q,score:hash(n,i,120)/4294967296+w.friend[q[0]][q[1]]*.018}));
  pair=options.sort((a,b)=>b.score-a.score)[0].q;
  [a,b,prop,together,note]=pair;
  if(n%2)[a,b]=[b,a]
 }
 return {id:'P'+w.day+'.'+s,slot:s,day:w.day,a,b,prop,met,together,note,style:Y.jobs[a][1],visit:true,personal:true,local:true,returning:false}
}
function travel(e,f,homes){
 const {smooth,between,ramp}=Y,A=homes[e.a],B=homes[e.b],p=Y.route(e.a,e.b),src=Y.buildings[e.a],dest=Y.buildings[e.b];
 const together=smooth(ramp(f,.32,.39))*(1-smooth(ramp(f,.61,.68)));
 const travel=ramp(f,.081,.393)-ramp(f,.607,.919),where=p.sample(travel);
 const leaving=smooth(ramp(f,.017,.081))*(1-smooth(ramp(f,.919,.983)));
 const origin=between(A,{x:src.porch[0],y:src.porch[1]},leaving);
 const pose=f<.081||f>.919?origin:where;
 const home={x:dest.x-dest.sign*11,y:dest.y+16};
 Object.assign(B,between(B,home,together),{join:together,doing:together>.78,stepping:false,task:together>.8?e.together:'在等朋友'});
 Object.assign(A,pose,{join:leaving,doing:false,nap:false,rest:false,stepping:f<.393||f>.607,
  street:p,abroad:true,task:f<.39?'在串门的路上':f>.61?'回自己家':e.together});
 let lift=smooth(ramp(f,.381,.458))*(1-smooth(ramp(f,.542,.617)));
 let x=A.x+(dest.x+dest.sign*4-A.x)*lift,y=A.y-24+14*lift;
 if(f>.386&&f<.62)y-=3*Math.sin((f-.386)/.234*Math.PI*2);
 const result={gift:{x,y,alpha:smooth(ramp(f,.045,.088))*(1-smooth(ramp(f,.91,.955))),prop:e.prop},
  phase:f<.081?'prepare':f<.393?'out':f<.607?'play':'home'};
 return e.lamp?Y.lampTrip(e,f,homes,result):result
}
function friendshipText(e,people,phase){
 const A=people[e.a].pet.name,B=people[e.b].pet.name;
 if(phase==='prepare'||phase==='out')return {title:A+'去找'+B, note:e.met?e.note:'它们约好了，今天一起'+e.together+'。'};
 if(phase==='home')return {title:A+'沿着原路回家',note:e.note};
 return {title:A+'和'+B+'碰面了',note:e.note}
}
Object.assign(Y,{pairings,callOn,travel,friendshipText});
})();
