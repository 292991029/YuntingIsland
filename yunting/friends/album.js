/* 双击版才带的近景和朋友册。在同一天的预约之间跳转，不动常住岛的钟。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,F=Y.friends,N=neighborhood,{clamp,R}=S,$=id=>document.getElementById(id);
const {call,pet}=F;
const fit=()=>innerWidth/innerHeight>1.23?Math.min(100,Math.max(55,(innerWidth-Math.max(265,innerWidth*.229)-innerWidth*.061)*54000/(innerHeight*686))):Math.max(55,Math.min(100,(innerHeight-343)*100/(Math.min(innerWidth/662,innerHeight/540)*480)));
function playlist(w){
 const lists=F.order.map(k=>F.selection(w,k)),result=[];
 for(let i=0;i<Math.max(...lists.map(v=>v.length));i++)for(const list of lists)if(list[i])result.push(list[i]);
 return result
}
const name=(q)=>q.kind==='circle'?F.gatherings[q.theme][0]:q.kind==='visit'?q.promise?'这次换我请你':call(q.who[0])+' 家的客人':q.kind==='duet'?'一起走一程':pet(q.who[0])+' 在前面带路';
const stamp=(day,slot)=>'friends/'+day+'/'+slot;
function book(sim,id){
 const [,source,to]=id.split('/');
 const day=Math.max(1,Math.min(+source||sim.w.day,sim.w.day));
 const w=day===sim.w.day?sim.w:sim.rewind(day),list=playlist(w);
 let k=Math.max(0,list.findIndex(q=>q.slot===+to)),u=.405;
 const index=j=>(j%list.length+list.length)%list.length;
 function scene(){
  const q=list[k],sec=(q.slot+u)*Y.period;
  return {friends:true,w,sec,k,q,list,id:stamp(day,q.slot),total:list.length,memory:day<sim.w.day,progress:u,kind:q.kind,overview:true,title:name(q),note:''}
 }
 function tick(dt){
  const q=list[k],walking=q.kind==='duet'||q.kind==='walk';
  const slow=u>.38&&u<.62&&!walking;
  u+=dt/(slow?72:walking?30:25);
  if(u>=1){u=0;k=index(k+1)}
 }
 return {scene,tick,jump(j){k=index(j);u=.403},seek(v){u=clamp(v,0,.99997)}}
}
function interfaceFor(api,play,hooks){
 const sim=api.sim,body=document.body;
 const glass=$('friendLens'),ctx=glass.getContext('2d'),panel=$('friendsPanel'),tabs=[...$('friendTabs').children];
 const dialog=$('ledger'),album=$('friendFaces'),choices=$('friendSelect'),seek=$('friendRange');
 let live=null,prev='',frame=null,selected=0,back='',eventKey='';
 const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value};
 const time=q=>Y.hhmm(q.slot*Y.period);
 function show(q,w=live?.w||sim.w){
  if(dialog.open)dialog.close();
  if(q)play(stamp(w.day,q.slot))
 }
 function btn(title,go){
  const b=document.createElement('button');b.textContent=title;b.onclick=go;return b
 }
 function img(i){const el=document.createElement('img');el.src=Y.outing.pic(i);el.alt=call(i);return el}
 function drawEntry(i){
  const w=live.w,s=w.social,trait=F.traits[i];
  selected=i;
  const friends=F.traits.filter(v=>v.i!==i).map(t=>({j:t.i,e:F.pair(s,i,t.i)})).filter(a=>a.e).sort((a,b)=>b.e.heat-a.e.heat);
  for(const [j,b] of [...album.children].entries())b.setAttribute('aria-pressed',j===i);
  text('friendName',call(i)+' ＆ '+pet(i));text('friendNature',trait.nature+'。'+trait.hour+' 点前后尤其爱出门。');
  text('friendWhen','第 '+w.day+' 天的朋友册');
  const rows=$('friendEdges');rows.replaceChildren();
  for(const {j,e} of friends.slice(0,3)){
   const b=btn('',()=>drawEntry(j)),span=document.createElement('span'),detail=document.createElement('small');
   span.textContent=call(j)+'  ·  '+F.names[F.rank(e)];detail.textContent='第 '+e.first+' 天初见，已在 '+e.days+' 天里碰过面';
   span.append(detail);b.append(img(j),span);rows.append(b)
  }
  if(!rows.children.length)rows.textContent='第一天，还没有记下往事。';
  const next=$('friendNext');next.replaceChildren();
  const pending=s.promises.find(p=>p.a===i||p.b===i);
  if(pending)next.append(btn('第 '+pending.day+' 天的约定　'+call(pending.a)+' 想回请 '+call(pending.b)+'  ↗',()=>playPast(pending)));
  const meetings=s.appointments.filter(q=>q.who.includes(i));
  const priority=q=>q.promise?0:q.kind==='circle'?1:q.kind==='duet'?2:3;
  for(const q of meetings.sort((a,b)=>priority(a)-priority(b)).slice(0,4).sort((a,b)=>a.slot-b.slot)){
   const cast=q.who.filter(j=>j!==i).map(call).join('、')||pet(i);
   next.append(btn(time(q)+'　'+F.labels[q.kind]+'  ·  '+cast+'  ↗',()=>show(q,w)))
  }
 }
 function ledger(){
  if(!live)return;
  if(!album.children.length)for(let i=0;i<13;i++){
   const b=btn('',()=>drawEntry(i));b.title=call(i);b.append(img(i));album.append(b)
  }
  drawEntry(live.q.who.includes(selected)?selected:live.q.who[0]);dialog.showModal()
 }
 function playPast(ref){
  back=live.id;
  if(dialog.open)dialog.close();
  play(stamp(ref.day,ref.slot))
 }
 hooks.friends=()=>{back='';play('friends/start')};
 $('friendBook').onclick=ledger;
 $('friendReturn').onclick=()=>{
  if(live.memory){const to=back||'friends/start';back='';play(to)}
  else if(live.q.promise)playPast(live.q.promise);
  else {
   const q=live.list.find(item=>item.promise);if(q)show(q)
  }
 };
 $('ledgerClose').onclick=()=>dialog.close();
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 for(const b of tabs)b.onclick=()=>{
  const list=F.selection(live.w,b.dataset.friend),j=list.indexOf(live.q);
  show(list[(j+1)%list.length])
 };
 choices.onchange=()=>show(live.list[+choices.value]);
 seek.oninput=()=>api.seek(+seek.value/1000);
 $('friendBlank').onclick=hooks.hide;
 function aim(e){
  if(!live||!frame||!sim.prefs.touch)return;
  const r=glass.getBoundingClientRect(),x=frame.x+(e.clientX-r.left)*frame.w/r.width,y=frame.y+(e.clientY-r.top)*frame.h/r.height;
  return F.pick(api.scene.f,x,y)
 }
 let held=null;
 glass.addEventListener('mousedown',e=>{held={x:e.clientX,y:e.clientY,hit:aim(e),time:performance.now()}});
 glass.addEventListener('mousemove',e=>{glass.style.cursor=aim(e)?'pointer':'default'});
 glass.addEventListener('click',e=>{
  const h=aim(e),v=held;held=null;
  if(v&&(performance.now()-v.time>850||Math.hypot(e.clientX-v.x,e.clientY-v.y)>6||v.hit?.key!==h?.key))return;
  if(h&&F.react(api.scene.f,h))api.refresh()
 });
 function lens(last){
  if(body.classList.contains('bare'))return;
  const {f,L}=last,s=f.social;
  if(!s)return;
  const g=Math.min(f.part,1-f.part),reach=s.roam?Y.porch.go(g,.21,.26):Y.porch.go(g,.255,.368);
  let at=Y.between(s.team[0],s.at,reach);
  const r=glass.width/glass.height;
  let h=92;
  if(s.roam){
   const folks=[...s.team,...s.pals],xs=folks.map(v=>v.x),ys=folks.map(v=>v.y);
   const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
   at=Y.between(at,{x:(left+right)*.5,y:(top+bottom)*.5},reach);
   const wanted=Math.min(165,Math.max(h,(right-left+55)/r,bottom-top+73));
   h+=R((wanted-h)*reach)
  }
  const w=R(r*h);
  const x=clamp(R(at.x-w*.5),0,640-w),y=clamp(R(at.y-h*.5-(s.roam?24:20)),0,480-h);
  frame={x,y,w,h};
  ctx.imageSmoothingEnabled=false;
  Y.paintSky(ctx,$('sky'),(L.x+x)/L.w*L.bw,(L.y+y)/L.h*L.bh,w/L.w*L.bw,h/L.h*L.bh,0,0,glass.width,glass.height);
  ctx.drawImage($('island'),x*2,y*2,w*2,h*2,0,0,glass.width,glass.height)
 }
 return function update(t,last,force){
  if(!t?.friends){
   if(live){
    live=null;prev='';eventKey='';frame=null;body.classList.remove('friendMode');
    $('friendControls').hidden=panel.hidden=true;if(dialog.open)dialog.close()
   }
   return
  }
  const {w,q,list}=t,f=last.f,s=f.social;
  if(!live||prev!==t.id){
   prev=t.id;body.classList.add('friendMode');$('friendControls').hidden=panel.hidden=false;
   for(const b of tabs)b.setAttribute('aria-pressed',b.dataset.friend===q.kind);
   choices.replaceChildren(...list.map((e,i)=>new Option(time(e)+'  ·  '+(e.promise?'回请':F.labels[e.kind])+'　'+e.who.map(call).join('、'),i)));
   choices.value=t.k;
   text('friendCast',q.who.map(call).join('  ·  '));
   const peer=q.who[1],edge=F.pair(w.social,q.who[0],peer);
   const link=q.promise?'第 '+q.promise.day+' 天收下'+Y.goods[q.token]+'，今天回赠'+Y.goods[q.reply]+'。':q.who.length===1?
    F.traits[q.who[0]].nature+'。':edge?'第 '+edge.first+' 天初见。'+call(q.who[0])+' 和 '+call(peer)+' 已是'+F.names[F.rank(edge)]+'。':'今天是第一次见面。';
   text('friendRelation',link);text('friendReturn',t.memory?'回到今天':q.promise?'那天的礼物 ↗':'看一次回请 ↗');
   $('friendReturn').hidden=!t.memory&&!list.some(v=>v.promise)
  }
  live=t;
  const key=t.id+'-'+s?.say.round+'-'+Math.floor(f.part*100)+'-'+(f.sparkle?.kind||f.responses?.[0]?.key||'')+'-'+sim.prefs.touch;
  if(force||eventKey!==key){
   eventKey=key;text('headline',name(q));
   const response=f.responses?.find(x=>!x.reply);
   const tip=f.sparkle?.kind==='pass'?'小礼物飞出去，飞回来一颗心。':f.sparkle?'大家把这一拍接住了。':response?response.label+' · '+response.action:sim.prefs.touch?innerWidth/innerHeight>1.23?'点点岛上或近景里的她们，看谁回应。':'点点岛上的她们，看谁回应。':'点按已关闭，可在岛志的试养页打开。';
   text('friendTip',tip);
   if(s?.say.wait>.1)text('detail',F.call(s.say.speaker)+'　「'+s.say.text+'」');
   else text('detail',f.part<.5?(q.kind==='walk'?call(q.who[0])+' 带着'+pet(q.who[0])+'出门了。':call(q.who[0])+' 在路上，大家正从家里出发。'):'说好下次见，沿着来时的路回家。');
  }
  if(+(seek.value)!==R(t.progress*1000))seek.value=R(t.progress*1000);
  lens(last)
 }
}
Object.assign(F,{interfaceFor,book,fit,playlist});
})();
