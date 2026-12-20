/* 各街坊只占用一处公共空地。选址和常规住宅一样逐日在岛历里保存，
   无需墙纸一直开着。两种工艺的次序决定装置和跑腿方向。 */
(()=>{
'use strict';
const Y=Yunting,T=Y.terrain,Q=Y.quarters,S=Silicon,{clamp,F,R,hash}=S;
const dims=[[25,66],[25,62],[27,50],[26,56],[25,54],[30,62],[24,55]];
const names=['星砂磨坊','双缸铜炉','风翻书阁','白帆栈桥','半月管琴','旋灯轮','苔叶水车'];
function foundations(z){
 if(!z.field)return;
 const b=z.field.b,old=b.sites||[],h=z.buildings,seen=[];
 const used=h.map(m=>[m.x,m.y-m.w*.33,m.i===13?42:27,m.w*.4]);
 for(const [x,y,r] of z.bridges)used.push([x,y-5,r+4,13]);
 for(const [key,[x,y]] of Object.entries(z.spots)){
  if(key!=='tower')used.push([x,y-12,17,18])
 }
 function reserve(k,x,y,scale,tower=false){
  const [w,h]=dims[k];
  used.push([x,y-h*scale*.48,w*scale,.5*h*scale]);
  seen.push({k,x,y,scale,tower})
 }
 const [tx,ty]=z.spots.tower,top=z.district(tx,ty);
 if(top<7)reserve(top,tx,ty,1,true);
 else used.push([tx,ty-20,18,24]);
 for(const area of z.areas){
  const {k,members}=area;
  if(k===7||k===top||area.stage===0)continue;
  const [rx,height]=dims[k],prior=Array.isArray(old)&&old.find(m=>m?.k===k&&Number.isSafeInteger(m.x)&&Number.isSafeInteger(m.y)&&m.x>=22&&m.x<=618&&m.y>=35&&m.y<=388);
  const cx=S.sum(members.map(i=>h[i].x))/members.length,cy=S.sum(members.map(i=>h[i].y))/members.length;
  // 夜市贴着当地南缘搭木台，逐日向云外伸展，给房前留下整条路。
  if(k===5){
   let room=Infinity,pt;
   const age=Math.max(...b.cells.map(c=>c.kind===5?c.age:0));
   const cart=b.joins[5][1]>b.joins[1][5]&&b.joins[5][1]>1;
   const size=age<4?.49:age<8?.64:age<12?.81:1;
   for(let x=46;x<=594;x+=2){
    const s=z.s[x],edge=s+R(32*clamp(age/16))-4;
    let y=edge;
    if(cart)for(const house of h)if(Math.abs(x-house.x)<rx*size+30)y=Math.max(y,house.y+R(51*size)+13);
    if(y>s+30)continue;
    y=Math.min(383,y);
    if(Math.abs(z.falls[0]-x)<z.falls[2]+52||z.district(x,y)!==k||z.district(x,s-8)!==k||z.dist(x,y)<32||y<260)continue;
    const tail=cx>340?569:cx<285?cart?161:74:cx;
    let loss=(prior?.pier?Math.abs(x-prior.x)*1.12+.55*Math.abs(y-prior.y):0)+Math.abs(x-cx)*.072+Math.abs(x-tail)*.26;
    loss+=Math.max(0,s-z.s[x-28]-24,s-z.s[x+28]-24)*.4;
    const r=rx*size,hh=(cart?51:height)*size;
    for(const [a,v,u,h] of used){
     const dx=r+u+4-Math.abs(x-a),dy=h+hh*.52+8-Math.abs(y-hh*.48-v);
     if(dx>0&&dy>0)loss+=Math.min(dx,dy)**2*1.7
    }
    if(loss<room){room=loss;pt=[x,y,size]}
   }
   if(pt&&room<125){reserve(k,...pt);seen.at(-1).pier=true;continue}
  }
  let best=Infinity,choice;
  const at=(x,y)=>{
   if(x<30||x>610||y<43||y>382||!z.dry(x,y,4)||z.district(x,y)!==k)return;
   const edge=Math.min(y-z.n[x],z.s[x]-y);
   const aim=k===0?z.n[x]+9:k===3?z.s[x]-8:k===5?cy-24:cy;
   const distance=prior?Math.hypot(x-prior.x,y-prior.y):0;
   const rest=distance*1.1+.038*Math.abs(x-cx)+.052*Math.abs(y-aim)+Math.min(38,edge)*.16;
   if(rest>=best)return;
   for(const scale of [1,.81,.64,.49]){
    const r=rx*scale,t=height*scale;
    if(y-t<4||x-r<3||x+r>636)continue;
    let loss=rest+95*(1-scale);
    if(loss>=best)break;
    const v=y-t*.46;
    for(const [a,b,u,h] of used){
     const dx=(r+u)-Math.abs(x-a),dy=h+t*.48-Math.abs(v-b);
     if(dx>0&&dy>0)loss+=Math.min(dx,dy)**2*1.6;
     if(loss>=best)break
    }
    if(loss<best){best=loss;choice=[x,y,scale]}
   }
  };
  if(prior){
   at(prior.x,prior.y);
   for(let d=2;d<=12;d+=2)for(let step=-d;step<d;step+=3){
    at(prior.x-d,prior.y+step);at(prior.x+d,prior.y-step);at(prior.x-step,prior.y-d);at(prior.x+step,prior.y+d)
   }
  }
  if(!choice||best>105){
   for(let x=31;x<=609;x+=8){
    const n=z.n[x],s=z.s[x];
    at(x,n+6);at(x,s-6);
    for(let y=n+14;y<s-10;y+=9)at(x,y)
   }
  }
  if(choice&&best<152)reserve(k,...choice)
 }
 b.sites=seen
}
const notes={
 '15':['发条灯轮','铜轮街做好一副齿轮，灯彩市把它装在转轮的背后。'],
 '51':['早班花车','灯彩市先开张，铜轮街接手，把小车排上了早班。'],
 '23':['折页航船','樱纸巷把纸页折成小帆，捎给风帆埠的水手。'],
 '34':['潮音风琴','码头的白帆给弦月台捎来一阵风，吹响长短不一的管子。'],
 '04':['水晶琴','晶棱坡磨出棱片，弦月台用它们调好琴弦的音高。'],
 '31':['海风绞车','风帆埠送来的帆布带动街角的齿轮。'],
 '35':['巡游帆车','码头送来三面风帆，扎上彩旗就是小小的巡游花车。'],
 '10':['机巧磨镜台','工坊送来一个铜架，晶棱坡用它打磨更薄的镜片。'],
 '05':['万花转盘','把晶片带到灯彩市，给转轮的吊舱镶上几扇彩窗。']
};
// 纹样只取决于磨料的日期和来源。磨坊收掉以后，重建灯轮仍能认出每一舱。
function windowsOf(m){
 let balanced=false;
 return m.panes.map(([cut,day],j)=>{
  const source=m.sand?.shipments.find(r=>r[3]===day)?.slice(0,3)||[cut];
  if(!j)balanced=source.length===3;
  const slot=balanced?[0,4,2,6,1,5,3,7][j]:j;
  const gap=j?cut-m.panes[j-1][0]:0;
  const base=['#86f9ff','#fdacd8','#b69afe','#fff3a2'][j%4];
  const [name,hue]=source.length>1?(source[2]-source[0]===2?['三瓣晶花','#6ff5de']:['菱花','#90e3ff']):
   !j?['初光',base]:gap<=2?['双星','#f6a5ca']:gap<=4?['流光',base]:gap<=7?['弦月','#babaff']:['长尾星','#f5cf7e'];
  return {j,day,source,slot,gap,name,hue}
 })
}
function plan(z){
 if(!z.field)return;
 const b=z.field.b,used=new Set();
 z.wonders=[];
 for(const s of Array.isArray(b.sites)?b.sites:[]){
  if(!s||!Number.isInteger(s.k)||s.k<0||s.k>6||used.has(s.k)||!Number.isSafeInteger(s.x)||!Number.isSafeInteger(s.y)||s.x<21||s.x>619||s.y<34||s.y>389||![1,.81,.64,.49].includes(s.scale)||z.district(s.x,s.y)!==s.k)continue;
  if(s.k===5&&s.pier===true&&s.y-z.s[s.x]<=30&&z.dist(s.x,s.y)>31){
   z.shorePad(s.x,s.y-9,s.y+9,R(32*s.scale),24)
  }
  if(!z.dry(s.x,s.y,3))continue;
  used.add(s.k);
  const n=Q.stage(b,s.k),age=Math.max(...b.cells.map(c=>c.kind===s.k?c.age:0));
  const step=Math.min(n,age<4?1:age<12?2:3);
  const [rx,h]=dims[s.k];
  z.wonders.push({...s,step,rx:R(rx*s.scale),h:R(h*s.scale),name:names[s.k],hour:T.top(b.hours[s.k])})
 }
 const local=k=>z.areas.find(a=>a.k===k)?.members.filter(id=>id<13)||[];
 const joints=z.joints=[];
 // 两边都要有人会做，且真正反复衔接过。保留方向，午后做游戏去上工与下班去玩不同。
 for(let a=0;a<7;a++)for(let k=0;k<7;k++){
  const n=b.joins[a][k];if(n<2.5||!local(a).length||!local(k).length)continue;
  const id=''+a+k,old=S.blends[a][k],detail=notes[id]||[old.title,old.story];
  joints.push({a,k,n,id,title:detail[0],story:detail[1],from:local(a),to:local(k)})
 }
 joints.sort((a,b)=>b.n-a.n||a.k-b.k);
 z.link=joints[0]||null;
 const stock=(a,k)=>b.works.stock?.[a]?.[k]||0;
 const stage=(a,k)=>Math.min(3,Number(stock(a,k)>=3)+Number(stock(a,k)>=8)+Number(stock(a,k)>=16));
 const craft=z.craft={paper:stage(2,3),chime:stage(3,4),glass:stage(0,4),wind:stage(3,1),sail:stage(3,5)};
 for(const m of z.wonders)if(m.step===3){
  if(m.k===1&&craft.wind)m.name='海风绞车';
  if(m.k===3&&craft.paper)m.name='折页航船';
  if(m.k===4&&craft.chime)m.name='潮音风琴';
  if(m.k===4&&craft.glass)m.name='水晶琴'
 }
 const wheel=z.wonders.find(m=>m.k===5);
 z.windows=windowsOf(b.works);
 const geared=!!wheel&&wheel.step===3&&b.works.gear>0&&b.joins[1][5]>=b.joins[5][1];
 const glass=geared&&b.works.panes.length===8;
 z.fairWork=glass?3:geared?2:wheel?1:0;
 if(wheel)wheel.name=glass?'折光灯轮':geared?'发条灯轮':joints.some(o=>o.id==='51')?'早班花车':craft.sail?'风帆转轮':'旋灯轮';
 if(geared&&z.windows.length>=2&&z.windows.every(c=>c.name==='三瓣晶花'))wheel.name='晶花灯轮';
 if(!geared&&z.link?.id==='15'){
  z.link.title='灯轮的骨架';z.link.story='灯彩市在搭木架，铜轮街试着做一套能带动大轮子的齿轮。'
 }
 if(geared&&!glass&&z.link?.id==='15'&&(b.works.panes.length||b.works.delivery)){
  z.link.story='吊舱已经装好 '+b.works.panes.length+' 扇彩窗。'+(b.works.delivery?'下午，信使会去晶棱坡领下一片棱镜。':'工坊给剩下的吊舱也留好了窗框。')
 }
 if(glass&&z.link?.id==='15'){
  z.link.title='折光灯轮';z.link.story='铜轮街的齿轮带动夜市的转轮。山坡送来的晶片嵌进吊舱，入夜就亮起彩窗。'
 }
}
const props=['prism','gear','book','sail','organ','balloon','sprout'];
Object.assign(Y.goods,{gear:'一只铜齿轮',sail:'一面帆',conch:'一枚海螺'});
const product=(a,k)=>a===3&&k===4?'conch':props[a];
function errand(w,slot){
 // 预约和来往优先，只占用普通跑腿中的两班。用实际日历重建，回看不会多发一次。
 if(slot!==15*20+13&&slot!==19*20+7)return null;
 const z=T.map(w),work=z.field?.b.works;
 if(slot===313&&work?.delivery){
  const [made,day,a,b,courier]=work.delivery;
  const raw=work.sand?.shipments.find(d=>d[3]===day);
  return {id:'G'+day,a,b,day,slot,courier,prop:'prism',style:0,visit:true,local:false,returning:false,
   districtJob:'第 '+(work.panes.length+1)+' 扇彩窗',panel:work.panes.length+1,
   shift:raw?'第 '+raw.slice(0,3).join('、')+' 天寄存的晶砂，明早就能装上夜市的吊舱':'晶棱坡在第 '+made+' 天磨好的晶片，明早就能装上夜市的吊舱'}
 }
 if(slot===387&&work?.night){
  const [a,k,from,to,courier]=work.night;
  const name=notes[''+a+k]?.[0]||S.blends[a][k].title;
  const prop=product(a,k);
  return {id:'N'+w.day,a:from,b:to,day:w.day,slot,visit:true,courier,prop,local:false,
   returning:false,style:a,shift:Q.labels[a]+'捎来的'+Y.goods[prop]+'，明天就能用在'+Q.labels[k]+'的'+name+'上',districtJob:name}
 }
 if(!z.link)return null;
 const late=slot>360;
 const a=late?null:z.joints.slice(1).find(o=>o.id!=='05');if(!a)return null;
 const stamp=hash(w.seed,w.day,slot);
 const from=a.from[stamp%a.from.length],to=a.to[(stamp>>>5)%a.to.length];
 const prop=product(a.a,a.k);
 return {id:'Q'+w.day+'.'+slot,a:from,b:to,day:w.day,slot,visit:true,courier:stamp%7,prop,
  local:false,returning:false,style:a.a,shift:Q.labels[a.a]+'托人送来'+Y.goods[prop]+'，交给'+Q.labels[a.k],districtJob:a.title}
}
const cradle=b=>({x:b.x+b.sign*24,y:b.y-17});
function parcel(w,sec){
 const delivery=Y.geo?.field?.b?.works?.delivery;
 if(!delivery||delivery[1]!==w.day||sec<(313+.66)*Y.period)return null;
 const home=delivery[3],step=sec/Y.period-313;
 return {home,...cradle(Y.buildings[home]),alpha:Y.smooth((step-.66)/.067),ready:step>=.73}
}
Object.assign(Q,{foundations,plan,errand,names,cradle,parcel,windowsOf});
})();
