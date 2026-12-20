/* 观察册和周表只在双击版出现。放大镜从同一帧取景，色边按实际岸线和院落绘制。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,Q=Y.quarters,T=Y.terrain,{R,clamp}=S;
const $=id=>document.getElementById(id);
function study(api,play,hooks,readPlan){
 const body=document.body,select=$('wardCase'),range=$('wardSlider'),ledger=$('wardNames'),ink=$('wardTint');
 const canvas=$('island'),sky=$('sky'),g=$('wardLens').getContext('2d'),tint=ink.getContext('2d');
 const dialog=$('weekDialog'),grid=$('weekGrid'),edit=[],reel=$('paneReel');
 const weekNames='一二三四五六日',slots=['清晨','午后','傍晚','夜里'];
 const stops=Array.from(document.querySelectorAll('[data-at]')),clocks=Array.from(document.querySelectorAll('[data-clock]'));
 let id=12,day=18,clock=0,focus=null,pin=null,previous='',outlined=null,active=null,wasPlaying=false,orders=[];
 let weeks=[],original=[],part=0,split=false;
 const txt=(node,v)=>{if(node.textContent!==v)node.textContent=v};
 const reset=()=>{pin=null;outlined=null;previous=''};
 const seek=d=>api.seek((d-1)/(Q.length-1));
 function show(n,d,c,hold=false){
  if(n!==id||c===3)reset();
  play('wards/'+[n,d,c].join('/'));
  if(hold)seek(d)
 }
 function custom(week,calendar=null,start=1){
  if(!S.validWeek(week))return;
  Q.customWeek=S.copy(week);Q.customWeeks=calendar&&S.copy(calendar);reset();active=null;
  if(!select.querySelector('[value="'+Q.custom+'"]'))select.add(new Option('自定周表',Q.custom));
  show(Q.custom,start,0)
 }
 for(const q of Q.presets)select.add(new Option(q.name,q.id));
 hooks.wards=()=>show(id,day===Q.length?1:day,clock);
 hooks.probeWeek=()=>custom(readPlan());
 hooks.delivery=()=>{
  const from=focus?.chase&&clock===3?day+1:day;
  show(id,orders.find(d=>d>=from)||orders[0]||1,3)
 };
 range.oninput=()=>seek(+range.value);
 select.onchange=()=>{show(+select.value,day,clock===3?0:clock,api.stopped());select.blur()};
 for(const bt of stops)bt.onclick=()=>{seek(+bt.dataset.at);bt.blur()};
 for(const bt of clocks)bt.onclick=()=>{show(id,day,+bt.dataset.clock,api.stopped());bt.blur()};
 // 周表弹窗只编辑副本。按 Esc 放回未改动的片段，试养和应用使用两个入口。
 const label=name=>{const el=document.createElement('span');el.textContent=name;grid.append(el)};
 const short=['建模','画图','剪辑','IDE','脚本','网编','写作','网写','校对','编辑','表格','查阅','网页','配乐','冒险','建造','竞技','静置'];
 label('');slots.forEach(label);
 for(let i=0;i<7;i++){
  label(weekNames[i]);edit.push([]);
  for(let j=0;j<4;j++){
   const n=document.createElement('select');n.setAttribute('aria-label','周'+weekNames[i]+' '+slots[j]);
   for(const plus of ['','+'])Object.keys(S.tools).forEach((k,index)=>{
    if(!S.isTool(k+plus))return;
    const v=new Option(short[index]+(plus?'♪':''),k+plus);v.title=S.tools[k][0]+(plus?' · 配乐':'');n.add(v)
   });
   grid.append(n);edit[i].push(n)
  }
 }
 const models=row=>row.some(t=>t==='bl'||t==='bl+');
 const index=$('weekIndex'),stamp=$('weekDates'),tabs=[];
 function choose(n){
  part=n;
  edit.forEach((row,i)=>row.forEach((v,j)=>v.value=weeks[part][i][j]));
  index.hidden=stamp.hidden=!split;$('weekExpand').hidden=split;
  txt($('weekTry'),split?'试养这十二周　↗':'试养我的一周　↗');
  txt($('weekReset'),split?'恢复本周':'恢复原表');
  txt($('weekTip'),(split?'改动仅用于选中的那一周。':'这张周表会重复十二次。')+'♪ 表示同时听音乐。试养不改变常住岛。');
  if(!split)return;
  for(const [i,bt] of tabs.entries()){
   bt.setAttribute('aria-pressed',part===i);markWeek(i)
  }
  txt(stamp,'第 '+(part+1)+' 周　·　第 '+(1+part*7)+' 至 '+(7+part*7)+' 天　·　青点是建模日')
 }
 function markWeek(i){
  const row=tabs[i].lastElementChild;
  weeks[i].forEach((a,j)=>row.children[j].classList.toggle('model',models(a)))
 }
 for(let i=0;i<Q.length/7;i++){
  const bt=document.createElement('button'),bar=document.createElement('span');
  bt.textContent=i+1;bt.setAttribute('aria-label','第 '+(i+1)+' 周');
  bt.onclick=()=>choose(i);for(let j=0;j<7;j++)bar.append(document.createElement('i'));
  bt.append(bar);index.append(bt);tabs.push(bt)
 }
 edit.forEach((row,i)=>row.forEach((n,j)=>n.onchange=()=>{
  weeks[part][i][j]=n.value;if(split)markWeek(part)
 }));
 hooks.wardEdit=()=>{
  const preset=Q.presets.find(t=>t.id===id);
  const frames=Q.series(id);
  original=tabs.map((_,i)=>frames.slice(i*7,i*7+7).map(w=>w.today.slice()));
  split=original.some(w=>JSON.stringify(w)!==JSON.stringify(original[0]))||id===Q.custom&&!!Q.customWeeks;
  weeks=S.copy(original);wasPlaying=!api.stopped();
  if(wasPlaying)api.pause();
  txt($('weekTitle'),preset?.name||'自定周表');
  txt($('weekNote'),preset?.note||'每格记一种用途。可以把建模放在少数几个傍晚。');
  choose(Math.floor((day-1)/7));dialog.showModal()
 };
 hooks.weekExpand=()=>{
  weeks=weeks.map(()=>S.copy(weeks[part]));split=true;choose(part);tabs[part].focus()
 };
 hooks.weekReset=()=>{weeks[part]=S.copy(original[part]);choose(part)};
 hooks.weekTry=()=>{
  wasPlaying=false;dialog.close();
  if(split)custom(weeks[0],weeks,part*7+1);else custom(weeks[part])
 };
 hooks.weekClose=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(wasPlaying&&focus&&api.stopped())api.pause();wasPlaying=false});
 dialog.addEventListener('keydown',ev=>ev.stopPropagation());
 // 切换表格或缩放时焦点可能落在 body。此时 Esc 仍只关闭周表，不能同时退出试养。
 document.addEventListener('keydown',ev=>{if(dialog.open&&!dialog.contains(ev.target))ev.stopImmediatePropagation()},true);
 dialog.addEventListener('click',ev=>ev.stopPropagation());
 $('wardInfo').addEventListener('click',ev=>ev.stopPropagation());
 function pick(k){pin=pin===k?null:k;outlined=null;previous='';api.refresh()}
 document.addEventListener('click',ev=>{
  if(!focus||dialog.open||body.classList.contains('bare')||ev.target.closest('button,.tools,#drawer,#wardInfo'))return;
  const r=canvas.getBoundingClientRect(),x=R(640*(ev.clientX-r.x)/r.width),y=R(480*(ev.clientY-r.y)/r.height),z=T.map(focus.w);
  const site=z.wonders.find(s=>Math.abs(s.x-x)<s.rx&&y>=s.y-s.h&&y<=s.y);
  const home=z.buildings.find(a=>Math.abs(a.x-x)<a.w*.34&&y<=a.y&&y>a.y-.74*a.w);
  if(!site&&!home&&!z.on(x,y))return;
  ev.stopImmediatePropagation();pick(site?.k??home?.ward??z.district(x,y))
 },true);
 function outline(z){
  ink.hidden=pin==null;if(ink.hidden)return;
  for(const key of ['left','top','width','height'])ink.style[key]=canvas.style[key];
  if(outlined===z)return;
  outlined=z;tint.clearRect(0,0,640,480);
  const inside=(x,y)=>z.dry(x,y)&&z.district(x,y)===pin;
  tint.fillStyle=Q.colors[pin];
  for(let x=8;x<=632;x+=2)for(let y=z.n[x];y<=z.s[x];y+=2){
   if(!inside(x,y))continue;
   tint.globalAlpha=inside(x-2,y)&&inside(x+2,y)&&inside(x,y-2)&&inside(x,y+2)?.087:.82;
   tint.fillRect(x,y,2,2)
  }
 }
 function lens(t,z,{f,L}){
  if($('lensBox').offsetWidth===0)return;
  const a=pin??t.focus,k=z.areas.find(v=>v.k===a)?.k??z.areas[0].k;
  const site=z.wonders.find(s=>s.k===k),group=z.areas.find(a=>a.k===k);
  const house=z.buildings[group.members.find(i=>i<13)??13];
  let x=site?.x??house.x,y=site?site.y-R(site.h*.42):house.y-22;
  let name=site?.name??(k===7?'最初的会馆':'街坊的院落'),where=k===7?'云汀岛':Q.labels[k]+' · '+Q.position(group);
  if(!reel.hidden)where='点彩窗看送片 · '+z.windows.length+'/8';
  if(t.chase&&pin==null){
   const {a:from,b:to,courier}=f.e;
   const dot=f.guests.find(m=>m.actor===courier),near=f.part<.42?from:to;
   const pos=dot&&dot.fade>.25?dot:z.buildings[near];
   x=pos.x;y=pos.y-16;
   name=neighborhood.scene.dots[courier].name+' · '+(t.coop?Y.goods[f.e.prop]:'第 '+(t.q.panes+1)+' 片');
   where=t.coop?(f.part<.25?'去取材料':f.part<.675?'送往'+Q.labels[z.buildings[to].ward]:'明早开工'):f.part<.25?'去取棱镜':f.part<.675?'送往夜市':'明早上窗'
  }
  const u=clamp(R(x-72),0,496),v=clamp(R(y-42),0,396);
  g.imageSmoothingEnabled=false;
  Y.paintSky(g,sky,(L.x+u)/L.w*L.bw,(L.y+v)/L.h*L.bh,144/L.w*L.bw,84/L.h*L.bh,0,0,288,168);
  g.drawImage(canvas,u*2,v*2,288,168,0,0,288,168);
  txt($('landmark'),name);txt($('lensPlace'),where)
 }
 function ledgerFor(z){
  ledger.replaceChildren();
  reel.hidden=pin!==5||z.fairWork<2||!z.windows?.length;
  reel.replaceChildren();
  if(!reel.hidden)for(let j=0;j<8;j++){
   const w=z.windows[j],b=document.createElement('button'),g=S.make(18,18);
   Q.cabin(S.painter(g),9,8,w,j);
   b.append(g.canvas);b.disabled=!w;
   b.title=w?w.name+' · 第 '+w.source.join('、')+' 天的'+(w.source.length===3?'晶砂':'晶片')+' · 第 '+w.day+' 天送达':'铜窗';
   b.setAttribute('aria-label','第 '+(j+1)+' 扇 · '+b.title);
   if(w)b.onclick=()=>show(id,w.day,3);reel.append(b)
  }
  ledger.classList.toggle('busy',z.areas.length>3);
  for(const a of z.areas){
   const row=document.createElement('button'),kind=a.k;
   const title=document.createElement('b'),period=document.createElement('span'),n=document.createElement('small');
   row.dataset.district=kind;row.style.setProperty('--tag',Q.colors[kind]);row.setAttribute('aria-pressed',pin===kind);
   title.textContent=a.label;period.textContent=kind===7?'待分化':Q.uses[kind]+' · '+slots[a.slot];
   row.title=period.textContent;
   n.append(a.members.length+' ');const tail=document.createElement('i');tail.style.fontStyle='normal';tail.textContent='门牌';n.append(tail);
   row.append(title,period,n);row.onclick=()=>pick(kind);ledger.append(row)
  }
  const a=z.areas.find(g=>g.k===pin);
  txt($('wardHelp'),a&&pin!==7?'累计 '+a.seen+' 天有'+Q.uses[pin]+'　·　再点一次收起标记':z.windows?.length&&z.fairWork>=2?'点灯彩市，挑一扇窗看看它的来历':'点街区名或岛上的房子，看看它的位置')
 }
 return function refresh(t,last,force){
  if(!t?.wards){
   if(focus){
    body.classList.remove('wardMode');if(!t?.basin)body.classList.remove('basinMode');
    $('wardInfo').hidden=$('wardControls').hidden=ink.hidden=true;reset();focus=null
   }
   return
  }
  if(!focus||t.id!==id)reset();
  focus=t;id=t.id;day=t.w.day;clock=t.clock;
  const z=T.map(t.w);
  if(pin!=null&&!z.areas.some(a=>a.k===pin))reset();
  const key=[id,day,clock,pin].join('/');
  if(force||previous!==key){
   body.classList.add('wardMode','basinMode');$('wardInfo').hidden=$('wardControls').hidden=false;
   previous=key;range.value=day;range.style.setProperty('--at',(day-1)*100/(Q.length-1)+'%');select.value=id;
   if(id!==active){
    active=id;orders=Q.series(id).filter(w=>T.read(w).blocks.works.delivery).map(w=>w.day);
    const ticks=$('wardTicks'),modelDays=Q.series(id).filter(w=>models(w.today));
    ticks.replaceChildren();
    $('wardTrack').title=modelDays.length?'下方青点标记这一轮的 '+modelDays.length+' 个建模日':'拖动日期暂停试养';
    for(const w of modelDays){
     const dot=document.createElement('i');dot.style.left=(w.day-1)*100/(Q.length-1)+'%';ticks.append(dot)
    }
    const points=id===Q.scatter||id===Q.burst?[1,19,22,53,84]:[1,8,18,43,84];
    stops.forEach((bt,i)=>{bt.dataset.at=points[i];txt(bt,i?(i===1?'第 ':'')+points[i]+' 天':'初生')});
    const glass=orders.length>0;
    if(!glass)orders=Q.series(id).filter(w=>T.read(w).blocks.works.night).map(w=>w.day);
    txt($('delivery'),glass?'看送片 ↗':'看合作 ↗');
    $('delivery').title=glass?'跟着公共小dot送一片棱镜':'跟着公共小dot捎材料到另一条街'
   }
   $('delivery').hidden=!orders.length;$('delivery').setAttribute('aria-pressed',t.chase);
   for(const bt of stops)bt.classList.toggle('hit',+bt.dataset.at===day);
   for(const bt of clocks)bt.setAttribute('aria-pressed',+bt.dataset.clock===(clock===3&&!t.chase?1:clock));
   ledgerFor(z);outline(z)
  }
  if(!body.classList.contains('bare'))lens(t,z,last)
 }
}
Q.study=study
})();
