/* 只在试映页显示。取景框直接复制同一帧的岛面与天空，回看不会发货。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,T=Y.terrain,A=Y.year,Q=Y.quarters,{R,clamp}=S;
const $=id=>document.getElementById(id),say=(id,str)=>{if($(id).textContent!==str)$(id).textContent=str};
function study(api,play,hooks,readPlan){
 const body=document.body,select=$('yearCase'),bar=$('yearRange'),panel=$('yearInfo'),more=$('yearControls'),dialog=$('yearDialog');
 const canvas=$('island'),sky=$('sky'),g=$('yearLens').getContext('2d'),shops=$('yearShops'),buttons=[...$('yearMarks').children];
 let current=null,wanted=null,index=0,lastKey='',prevRun=null,lastVolume=0,entry=A.entry(''),year=null,oldHeld=false;
 function present(id,d,sun=0,plain=0,slot=0,back=0){
  if(!slot)entry='year/'+[id,d,sun,plain].join('/');
  play('year/'+[id,d,sun,plain,slot,back].join('/'))
 }
 const date=()=>current.back||current.w.day;
 const keep=(id=current.id,d=date(),sun=current.sun,plain=current.plain)=>present(id,d,sun,plain);
 const replay=e=>{if(e)present(current.id,e.day,current.sun,0,e.slot,date())};
 for(const [family,label] of [['同归','前三段换顺序，之后 197 天相同'],['常住','固定一张周表'],['三周','每三周换一次作息'],['后起','先把三间旧铺建满'],['插曲','只换三天作息']]){
  const opt=document.createElement('optgroup');opt.label=label;
  for(const p of A.selectable.filter(o=>o.family===family))opt.append(new Option(p.title,p.id));
  select.append(opt)
 }
 hooks.year=()=>play(entry);
 hooks.yearSwitch=()=>{
  const P=current.P,group=A.selectable.filter(o=>o.family===P.family),i=group.indexOf(P);
  keep(group.length===1?0:group[(i+1)%group.length].id)
 };
 hooks.yearSun=()=>keep(current.id,date(),1-current.sun);
 hooks.yearPlain=()=>keep(current.id,date(),current.sun,1-current.plain);
 hooks.yearBack=()=>keep(current.id,date(),current.sun,0);
 hooks.yearBirth=()=>replay(year?.old||year?.birth);hooks.yearRescue=()=>replay(year?.fresh||year?.rescue);
 hooks.yearRecent=()=>replay(year?.old?year:year?.tales.at(-1));
 for(const b of buttons)b.onclick=()=>{
  const dir=b.dataset.ride;
  if(dir){
   const rides=current.run.trips(current.volume).filter(r=>dir!=='old'||r.returnWard!=null);
   const d=current.w.day;
   const e=dir==='prev'?rides.filter(q=>q.day+1<d).at(-1)||rides.at(-1):rides.find(q=>q.day+1>d)||rides[0];
   if(e){wanted='car';present(current.id,e.day+1,0,0)}
  }else keep(current.id,+b.dataset.yearDay);
  b.blur()
 };
 $('yearVolume').onchange=()=>{
  const n=+$('yearVolume').value;
  const reunion=n>1&&A.track(current.P,n).trips(n).find(e=>e.returnWard!=null);
  if(n>1)wanted='car';
  present(current.id,reunion?reunion.day+1:n*A.year,0,0);$('yearVolume').blur()
 };
 select.onchange=()=>keep(+select.value);
 bar.oninput=()=>{api.seek((+bar.value-1)/364)};
 const phases=[1,57,113,169].map((d,i)=>{
  const row=document.createElement('label'),field=document.createElement('select');
  row.append('第 '+d+' 天起',field);$('yearPhases').append(row);
  for(const k of [15,16,17,14,12,13,18,7])field.add(new Option(A.phases[k],String(k)));
  field.add(new Option('我的周表','week'));field.value=[15,16,17,14][i];return field
 });
 hooks.yearEdit=()=>{
  if(!current)return;
  oldHeld=!api.stopped()&&!current.pinned;
  if(oldHeld)api.pause();
  for(const [i,d] of [1,57,113,169].entries()){
   const value=current.P.plan.filter(k=>k.from<=d).at(-1).profile;
   phases[i].value=Array.isArray(value)?'week':String(value)
  }
  dialog.returnValue='';dialog.showModal()
 };
 dialog.onclose=()=>{
  if(dialog.returnValue!=='ok'){if(oldHeld&&api.stopped())api.pause();return}
  const plan=phases.map((b,i)=>({from:[1,57,113,169][i],profile:b.value==='week'?readPlan():+b.value}));
  A.custom(plan);if(!select.querySelector('[value="99"]'))select.add(new Option('我的四季',99));
  wanted=null;index=0;present(99,365,current.sun)
 };
 function pick(s){
  index=s.i;wanted=s.ride?'car':s.p.key;lastKey='';
  if(current.trip||current.plain)hooks.yearBack();else api.refresh()
 }
 document.addEventListener('click',e=>{
  if(!current||body.classList.contains('bare')||e.target.closest('button,#drawer,.tools,#yearDialog'))return;
  if(e.target.closest('#story')){e.stopPropagation();return}
  if(current.plain)return;
  const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*640/rect.width,y=(e.clientY-rect.top)*480/rect.height;
  const c=api.scene.f.wagon;
  const arch=Y.geo?.arcades?.find(a=>Math.abs(x-a.x)<a.w&&y<a.y-7&&y>a.y-36);
  const s=c&&Math.abs(x-c.x)<30&&Math.abs(y-c.y-24)<22?{i:0,ride:c.car}:arch?.s||Y.geo?.piers.find(o=>Math.abs(x-o.x)<42&&y>o.y-62&&y<o.y+23);
  if(s){e.stopPropagation();pick(s)}
 },true);
 dialog.onkeydown=e=>e.stopPropagation();
 const pet=i=>neighborhood.households[i].pet.name;
 function lens(t,z,{f,L},s){
  if(!$('yearWindow').offsetWidth)return;
  let x,y;
  if(t.trip&&!t.after){
   const from=z.buildings[f.e.a],to=z.buildings[f.e.b],dot=f.courier;
   const follow=dot&&dot.fade>.28&&f.part<.713?dot:f.part<.46?from:to;
   x=follow.x;y=follow.y-14;
   say('yearTag',f.part<.29?'在'+pet(f.e.a)+'家取件':f.part<.65?'送往'+pet(f.e.b)+'家':t.trip.paper==='start'?'明早立约':t.trip.old?'明早上索':t.trip.into?'明早交接':'明早动工')
  }else if(s?.ride&&f.wagon&&!t.plain){
   x=f.wagon.x;y=f.wagon.y+16;
   say('yearTag',A.cars[s.ride.b]+' · '+(A.thanks(s.ride)?'周年回请':s.ride.returnWard!=null?'老街坊重逢':f.wagon.open?'夜航':'候车'))
  }else if(s&&!t.plain){
   x=s.x;y=s.y-20;
   say('yearTag',s.age<4?'搭架第 '+s.age+' 天':s.p.quiet&&!s.p.rescue?'暂时歇业':s.p.rescue?A.names[s.p.rescue.work]:A.route(s.p.key))
  }else{
   const q=z.wonders.find(s=>s.k===5)||z.wonders[0],home=z.buildings[13];
   x=q?.x??home.x;y=q?q.y-q.h*.47:home.y-22;say('yearTag',q?.name||'会馆')
  }
  const u=clamp(R(x-80),0,480),v=clamp(R(y-46),0,388);
  g.imageSmoothingEnabled=false;
  Y.paintSky(g,sky,(L.x+u)/L.w*L.bw,(L.y+v)/L.h*L.bh,160/L.w*L.bw,92/L.h*L.bh,0,0,320,184);
  g.drawImage(canvas,u*2,v*2,320,184,0,0,320,184)
 }
 function explain(t,z,s){
  const v=A.read(t.w),current=A.agenda(t.P,t.w.day);
  if(t.trip?.old)return t.after?'傍晚六点开车，清晨六点靠岸。两枚吊坠记着新旧两张单子。':pet(t.trip.a)+'托信使把'+A.jobs[t.trip.a]+'送给'+pet(t.trip.b)+'。明晚就能见到新车。';
  if(t.trip)return t.after?'改动从今天开始生效。点下方按钮回到刚才的日期。':A.route(t.trip.key)+'。'+(t.trip.into?'这次的订单来自'+A.route(t.trip.into)+'。':'小 dot 把材料带回家过夜。');
  if(t.plain)return z.areas.map(a=>a.label+' '+a.members.length).join('　')+'。当前作息为「'+current.tag+'」。';
  if(!s){
   const best=Object.entries(v.routes).map(([k,r])=>[k,r.hits.filter(x=>t.w.day-x<=56).length]).sort((a,b)=>b[1]-a[1])[0];
   return best?A.route(best[0])+'。近八周已收到 '+best[1]+' 批，攒到八批就能搭起'+A.name(best[0])+'。':'这一段是「'+current.tag+'」。两条街有了常来常往的住户，崖下才会开工。'
  }
  if(s.ride){
   const {old,fresh,a,b}=s.ride;
   if(s.ride.returnWard!=null)return '第 '+fresh.day+' 天，'+pet(a)+(old.paper?'借了':'也借了')+A.name(old.key)+'的模子。隔天送去'+A.jobs[a]+'，请'+pet(b)+'造了这辆'+A.cars[b]+'。';
   return '第 '+old.day+' 天借模的'+pet(b)+'，和第 '+fresh.day+' 天接单的'+pet(a)+'一起造了'+A.cars[b]+'。车上载着'+A.jobs[a]+'。'
  }
  const p=s.p,e=p.rescue,latest=p.tales.at(-1);
  const origin='第 '+(p.birth.day+1)+' 天，'+Q.labels[+p.key[0]]+'和'+Q.labels[+p.key[1]]+'合建。';
  if(e)return origin+'第 '+e.day+' 天，'+Q.labels[e.work]+'接手。隔天，'+A.arches[e.arch]+'也换成了'+A.titles[e.work]+'。';
  if(p.quiet)return origin+'老搭档已经 '+p.quiet+' 天没有聚齐，正等别的街坊来接手。';
  if(latest)return origin+'第 '+latest.day+' 天，'+pet(latest.b)+'借走模子，留下一件'+A.jobs[latest.b]+'。';
  return origin+A.source(p.key)+'。'
 }
 function detail(t,z,s){
  const r=t.trip,ar=z.piers;
  shops.replaceChildren();
  if(ar.length&&!t.plain&&!r){
   for(const v of ar){
    const btn=document.createElement('button');btn.textContent=A.name(v.p.key);btn.title=A.route(v.p.key);
    btn.setAttribute('aria-pressed',v===s);btn.onclick=()=>pick(v);shops.append(btn)
   }
   if(z.track){
    const btn=document.createElement('button');btn.id='yearCar';btn.textContent='夜车';btn.title=A.cars[z.track.car.b];
    btn.setAttribute('aria-pressed',!!s?.ride);btn.onclick=()=>pick({i:0,ride:z.track.car});shops.append(btn)
   }
  }else shops.textContent=r?r.old?A.cars[r.b]:A.name(r.key):t.plain?'今天的街坊':A.agenda(t.P,t.w.day).tag;
  say('yearLine',explain(t,z,s));
  const p=s?.p;year=s?.ride||p;
  say('yearBirth',s?.ride?'看旧单':'看开工');say('yearRescue',s?.ride?'看新单':'看重开');say('yearRecent',s?.ride?A.thanks(s.ride)?'回请老客':s.ride.returnWard!=null?'邀它回来':'一起造车':'最近借模');
  $('yearBirth').hidden=!p||!!r||!!t.plain;
  $('yearRescue').hidden=!p?.rescue||!!r||!!t.plain;
  $('yearRecent').hidden=!p?.total||!!r||!!t.plain;
  $('yearBack').hidden=!r&&!t.plain;
  $('yearRecall').hidden=!year&&!r&&!t.plain;
  if(s?.ride&&!r&&!t.plain){
   for(const [id,e] of [['yearBirth',year.old],['yearRescue',year.fresh],['yearRecent',year]]){
    $(id).hidden=false;$(id).title='第 '+e.day+' 天，'+pet(e.a)+' → '+pet(e.b)
   }
  }
  say('yearBack',t.plain?'放回旧街':date()===365?'回到年末':'回第 '+date()+' 天');
  if(p){
   $('yearBirth').title='第 '+p.birth.day+' 天送来第八批材料';
   $('yearRecent').title=p.total?'第 '+p.tales.at(-1).day+' 天，第 '+p.total+' 次借模':'';
   $('yearRescue').title=p.rescue?'第 '+p.rescue.day+' 天，'+Q.labels[p.rescue.work]+'接手':''
  }
 }
 function pins(t){
  const marks=$('yearPins');marks.replaceChildren();
  const offset=(t.volume-1)*A.year;
  const add=(d,flag)=>{if(d<=offset||d>offset+A.year)return;const b=document.createElement('i');b.style.left=(d-offset-1)*100/364+'%';b.className=flag;marks.append(b)};
  for(const e of t.run.arrivals)add(e.day+1,'born');
  for(const e of t.run.times)if(e.gap)add(e.day+1,'rescue');
  const trips=t.run.trips(t.volume),returns=trips.filter(e=>e.returnWard!=null);
  for(const e of returns)add(e.day+1,'returning');
  for(const [i,b] of buttons.entries()){
   const point=offset+(offset?[1,92,183,274,365]:t.P.family==='后起'?[1,57,120,169,365]:t.P.family==='插曲'?[1,165,166,169,365]:t.P.family==='三周'?[1,43,106,169,365]:[1,57,113,169,365])[i];
   const ride=offset&&trips.length?['','prev',returns.length?'old':'','next',''][i]:'';
   b.classList.toggle('returning',ride==='old');
   b.dataset.ride=ride;b.dataset.yearDay=ride?'':point;
   b.textContent=ride?{prev:'上一班',old:'下次双旗',next:'下一班'}[ride]:i===0?offset?'年初':'初生':i===4?'年末':point+' 天';
   b.title=ride==='old'?'今年有 '+returns.length+' 辆双旗夜车，循环查看':ride?'查看这一年造的夜车':'第 '+point+' 天'
  }
 }
 return function refresh(t,last,force){
  if(!t?.annual){
   if(current){
    body.classList.remove('yearMode','laterYear');if(!t?.basin)body.classList.remove('basinMode');
    panel.hidden=more.hidden=true;current=null;prevRun=null;lastKey='';
    $('play').title='暂停或继续回放'
   }
   return
  }
  current=t;
  const z=T.map(t.w),d=t.w.day,sites=z.piers;
  const target=t.trip?.old?'car':t.trip?.key??wanted;
  const s=target==='car'&&z.track?{ride:z.track.car}:sites.find(v=>v.p.key===target)||sites[Math.min(index,sites.length-1)];
  const key=[t.id,d,s?.p?.key,s?.ride?.day,t.plain,t.sun,t.trip?.day,t.after,t.pinned].join('.');
  if(force||key!==lastKey){
   lastKey=key;
   body.classList.add('yearMode','basinMode');panel.hidden=more.hidden=false;
   body.classList.toggle('laterYear',t.volume>1);
   if(prevRun!==t.run||lastVolume!==t.volume){pins(t);prevRun=t.run;lastVolume=t.volume}
   if(!t.trip)entry='year/'+[t.id,d,t.sun,t.plain].join('/');
   select.value=t.id;$('yearVolume').value=t.volume;bar.value=t.k+1;bar.setAttribute('aria-valuetext','第 '+d+' 天');bar.style.setProperty('--at',t.k*100/364+'%');
   for(const b of buttons)b.classList.toggle('spot',d===+b.dataset.yearDay);
   say('yearSun',t.after?'夜晚':t.sun?'夜晚':'白天');say('yearPlain',t.plain?'放回旧街':'收起旧街');
   $('yearPlain').setAttribute('aria-pressed',!!t.plain);
   $('play').title=t.pinned?'从这里播放，年末会从头开始':'暂停或继续回放';
   detail(t,z,s)
  }
  if(!body.classList.contains('bare'))lens(t,z,last,s)
 }
}
A.study=study
})();
