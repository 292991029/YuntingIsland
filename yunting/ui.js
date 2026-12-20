/* 试映的手帐。桌面宿主只单独加载可选的角色点按。 */
(() => {
'use strict';
const Y=Yunting,S=Silicon,N=neighborhood,people=N.households,dots=N.scene.dots,$=id=>document.getElementById(id);
const localName=i=>people[i].pet.name;
const hKey=k=>N.art[people[k].pet.art];
const labels={habit:'模拟用途',workshop:'对应住宅',work:'忙碌信号',pace:'时间',length:'每一天秒数',anchor:'摆放',size:'小岛大小',dim:'压暗',caption:'桌面来信',motion:'环境动作',offset:'水平偏移',light:'光照',offline:'离线补算',rate:'帧率上限'};
labels.twins='崖下双窗';labels.outings='屋主出门';
Object.assign(labels,{friends:'街坊见面',touch:'点按回应',speech:'聊天气泡'});
function elt(tag,txt,css){
 const v=document.createElement(tag);if(txt!=null)v.textContent=txt;if(css)v.className=css;return v
}
function picture(path,cls){let i=elt('img',null,cls);i.src=path;i.alt='';return i}
function txt(id,value){if($(id).textContent!==value)$(id).textContent=value}
function article(id,top,title,note){
 const e=$(id);e.replaceChildren();
 if(top)e.append(elt('small',top,'accent'));
 if(title)e.append(elt('h3',title));if(note)e.append(elt('p',note))
}
function person(art,title,note,other,fun){
 const row=elt(fun?'button':'div',null,'person'),span=elt('span');
 span.append(elt('strong',title),elt('small',note));row.append(picture(art),span);
 if(other)row.append(picture(other,'mini'));if(fun)row.onclick=fun;return row
}
function interfaceFor(api){
 const {sim}=api,p=sim.prefs,refs={},names=preferenceList;
 let site='today',selected=0,awake=null,star=[],toastId=0,weekSlots=[],drawerKey='',key='',feed=null,wardKey='';
 const drawer=$('drawer'),body=document.body;
 $('ui').hidden=false;
 function message(s){
  clearTimeout(toastId);txt('toast',s);$('toast').hidden=false;
  toastId=setTimeout(()=>{$('toast').hidden=true},2600)
 }
 function wake(){
  if(!body.classList.contains('bare')){
   body.classList.remove('quiet');clearTimeout(awake);awake=setTimeout(()=>{
    if(drawer.hidden&&!$('toolbar').matches(':hover')&&!$('toolbar').contains(document.activeElement))
     body.classList.add('quiet')
   },8500)
  }
 }
 function hidden(h){
  drawer.hidden=true;$('hint').hidden=true;
  body.classList.toggle('bare',h);body.classList.remove('reading');
  if(!h)wake()
 }
 function selectTab(id){
  site=id;drawerKey='';
  for(const btn of document.querySelectorAll('nav button'))btn.classList.toggle('active',btn.dataset.tab===id);
  for(const page of document.querySelectorAll('.page'))page.hidden=page.id!==id;
  $('pages').scrollTop=0;api.refresh()
 }
 function open(id=site){
  if(api.showing)api.watch(null);
  body.classList.remove('bare');drawer.hidden=false;body.classList.add('reading');$('hint').hidden=true;selectTab(id)
 }
 function close(){hidden(false)}
 function play(id){close();api.watch(id)}
 function row(k,parent){
  const def=names[k],label=elt('label',null,'row'),v=elt(def.type==='combo'?'select':'input'),title=elt('span',labels[k]);
  v.id='choice-'+k;v.setAttribute('aria-label',labels[k]);label.append(title,v);
  let out=null;
  if(def.type==='combo')for(const opt of def.options)v.add(new Option(opt.label,opt.value));
  else if(def.type==='bool')v.type='checkbox';
  else{
   v.type='range';v.min=def.min;v.max=def.max;v.step='1';
   out=elt('output',p[k]);out.setAttribute('for',v.id);label.append(out)
  }
  refs[k]=()=>{
   if(def.type==='bool')v.checked=!!p[k];else if(k==='habit'&&Array.isArray(sim.w.profile)){
    if(!v.querySelector('[value="-2"]'))v.add(new Option('自定周表','-2'));v.value='-2'
   }else v.value=p[k];
   if(out)out.textContent=p[k];
   if(k==='length')label.hidden=p.pace!==4;
   if(k==='offline')label.hidden=p.pace!==0
  };
  v.addEventListener(def.type==='slider'?'input':'change',()=>{
   if(k==='habit'&&v.value==='-2'){refs[k]();return}
   api.configure({[k]:def.type==='bool'?v.checked:+v.value});
   if(k==='habit')renderWeek();
  });
  refs[k]();$(parent).append(label)
 }
 for(const k of ['habit','pace','length','offline'])row(k,'sim');
 if(names.outings)row('outings','worksettings');
 for(const k of ['friends','touch','speech'])if(names[k])row(k,'worksettings');
 for(const k of ['workshop','work'])row(k,'worksettings');
 for(const k of ['caption','twins','anchor','size','offset','dim','light','motion','rate'])row(k,'visual');
 function renderWeek(){
  const week=Y.profileOf(sim.w.profile,sim.w.day+1);
  const node=$('weekplan');node.replaceChildren();weekSlots=[];
  const short=['建模','画图','剪辑','IDE','脚本','网编','写作','网写','校对','编辑','表格','查阅','网页','配乐','冒险','建造','竞技','静置'];
  for(let i=0;i<7;i++){
   node.append(elt('span','一二三四五六日'[i]));weekSlots[i]=[];
   for(let j=0;j<4;j++){
    let n=elt('select');n.setAttribute('aria-label','周'+'一二三四五六日'[i]+' · '+'晨午暮夜'[j]);
    for(let plus of ['','+'])Object.keys(S.tools).forEach((k,index)=>{
     if(S.isTool(k+plus)){
      let o=new Option(short[index]+(plus?'♪':''),k+plus);
      o.title=S.tools[k][0]+(plus?' · 配乐':'');n.add(o)
     }
    });
    n.value=week[i][j];node.append(n);weekSlots[i].push(n)
   }
  }
 }
 renderWeek();
 function today(w,f){
  const sample=Y.sampleAt(w,f.hour),d=w.quest,it=S.ideas[d.id],q=w.fusion;
  article('weather',S.climate(w.day).name+' · '+w.weather+' · '+S.landscapes[w.style].name,q.title,
   q.story+'  这一段模拟的是'+sample.name+(sample.bg?'和配乐':'')+'。');
  if($('wardDiary')){
   const diary=Y.quarters.ledger(w,f),last=$('wardReplay')?.value;
   const stamp=JSON.stringify(diary);
   if(diary&&wardKey!==stamp){
    wardKey=stamp;
    article('wardDiary','街坊来往 · 十六个门牌',diary.status,diary.body);
    if(diary.list.length){
     const select=elt('select');select.id='wardReplay';select.setAttribute('aria-label','选一件街坊间送过的东西');
     for(const item of diary.list)select.add(new Option(item.label,item.id));
     if(diary.list.some(v=>v.id===last))select.value=last;
     const btn=elt('button','回看');btn.id='wardWatch';
     btn.onclick=()=>play({...diary.list.find(v=>v.id===select.value),archiveWard:true});
     const tools=elt('div',null,'wardPair');tools.append(select,btn);$('wardDiary').append(tools)
    }
   }
  }
  article('idea','西街工作台 · 第 '+(d.step+1)+' 天',it.name+' · '+Y.stages[d.step],localName(d.origin)+'找来'+localName(d.helper)+'。'+[it.wish,it.make,it.problem,it.fix,it.result][d.step]+'。');
  const c=f.cards.slice().sort((a,b)=>b.stamps.length-a.stamps.length||a.day-b.day)[0];
  if(c)article('flowerpot','窗下的旧票',people[c.b].home.title+'的花盆','第 '+c.day+' 日，'+localName(c.a)+'送来影戏票。'+(c.stamps.length?c.stamps.map(g=>N.scene.entrances[g-13].title).join('、')+'已经捎来过水。':'花籽还躲在票根下面。')+'等过八个节气，就能盼着下一场露天影戏。');
  else $('flowerpot').replaceChildren();
  const {hanging,today:pending,count}=f.lamps;
  const lit=hanging.filter(Boolean);
  if(pending||lit.length){
   let title=lit.map(v=>Y.bridgeNames[v.bridge]+'的'+v.name).join('、');
   let note=pending?(count===pending.group.length?people[pending.type].home.title+'做好了'+pending.name+'，明天挂在'+Y.bridgeNames[pending.bridge]+'。':'下午，'+localName(pending.base.a)+'约了'+localName(pending.base.b)+'一起装'+pending.name+'。'):'路过的脚步会把灯打开。';
   article('lamps','桥头的手艺',title||'第一盏灯还在门边',note)
  }else $('lamps').replaceChildren();
  const sn=Y.skyNote(w);
  if(sn)article('signal','会馆的灯',sn[0],sn[1]);else $('signal').replaceChildren();
  $('reply').hidden=w.signal.stage!==4;
  let on=f.homes.find(h=>h.work);
  article('mini',on?people[on.i].home.title+' · 模拟工坊':'十二时辰',on?on.task:Y.shifts[Math.floor(f.hour)],on?localName(on.i)+'正在帮忙。'+Y.jobs[on.i][3]+'。':'换个钟点看看，会改为六倍走时。');
 }
 function family(w,f){
  const i=selected,h=people[i],a=f.homes[i],e=f.memory.yards[i],j=w.handwork[i];
  let note=h.routine+(e?' 门边放着'+localName(e.a)+'送来的'+Y.goods[e.prop]+'。':'');
  if(j.level)note+=' 最近添了'+Y.signNames[j.art]+'。';
  const top=$('visit');top.replaceChildren(picture(N.art[h.home.day]),elt('h3',h.name+' · '+h.home.title),elt('p',note),elt('small',h.pet.name+'　'+a.task,'accent'));
  if(Y.outing?.pic){
   const scenes=elt('div',null,'group');
   ['送礼','串门','搭档'].forEach((label,j)=>{
    const button=elt('button',label);button.id='outingKind'+j;
    button.onclick=()=>play('outing/'+i+'/'+j);scenes.append(button)
   });
   top.append(scenes)
  }
  const watching=p.twins===i+3;
  const pin=elt('button',watching?'改回全岛来信':'双窗留意'+h.pet.name);
  pin.id='pin';pin.onclick=()=>{api.configure({twins:watching?1:i+3});close();message(watching?'崖下双窗记着全岛最近的回礼。':'崖下双窗会记着'+h.pet.name+'的来往。')};
  const story=elt('button','看'+h.pet.name+'的'+Y.lookupLamp(i).name);
  story.id='lampTale';story.onclick=()=>play('lamp/'+i);
  const block=elt('div',null,'group');block.append(story,pin);top.append(block);
  top.append(elt('small','灯谱回看使用另一座静置岛，不改变这里的来往。'));
  const list=$('homelist');
  if(!list.childElementCount)people.forEach((h,k)=>{
   const choose=()=>{selected=k;drawerKey='';$('pages').scrollTop=0;api.refresh()};
   const r=person(Y.outing?.pic?Y.outing.pic(k):hKey(k),h.pet.name+'　·　'+h.name,h.home.title,Y.outing?.pic?hKey(k):N.art[h.home.day],choose);list.append(r)
  });
  Array.from(list.children).forEach((r,k)=>r.classList.toggle('active',i===k));
  if(!$('gates').childElementCount){
   $('gates').append(elt('h3','公共入口'));
   for(let b of N.scene.entrances){$('gates').append(elt('h3',b.title));dots.forEach((d,i)=>{if(b.dots.includes(d.id))$('gates').append(person(N.art[d.art],d.name+' · '+Y.duties[i][0],Y.duties[i][1]))})}
  }
 }
 function letters(w,f){
  let total=f.memory.returned,n=sim.offlineNotice?.count;
  txt('ledgerhint',(n?'离开的 '+n+' 天已补算。':'')+'共 '+f.memory.sent+' 次送出，'+total+' 次回礼。点回礼看最初的礼物，也能追到后来的桥灯。');
  const list=$('lettersList');let mark=f.memory.archive[0]?.id;
  if(feed===mark&&list.childElementCount)return;feed=mark;list.replaceChildren();
  for(let e of f.memory.archive){
   const n=e.returning?'回赠 · 相隔 '+(e.day-e.source.day)+' 天':'送出';
   const trace=e.source?.water?.length;
   list.append(person(hKey(e.a),localName(e.a)+'给'+localName(e.b)+Y.goods[e.prop],'第 '+e.day+' 日　'+n+(trace?' · '+trace+' 处水印':''),hKey(e.b),()=>play(e)))
  }
  if(!list.childElementCount)list.append(elt('p','下一份礼物正在路上。'))
 }
 function settings(w){
  for(let cb of Object.values(refs))cb();
  const custom=Array.isArray(w.profile),pending=JSON.stringify(w.profile)!==JSON.stringify(w.applied);
  let desc=custom?'自定周表':names.habit.options.find(o=>+o.value===w.profile)?.label;
  txt('plan',(pending?'从明天开始模拟':'当前模拟')+'「'+desc+'」。'+(p.pace===4?'每一天看同一时刻。':'')+'屋顶和名字会保留，先变天象，再变街区。'+(!sim.stored?' 本次无法使用本地存档。':''))
 }
 function refresh(last,tale,force){
  const {w,f}=last;
  basins?.(tale?.wards||tale?.annual?null:tale);
  wards?.(tale,last,force);
  annual?.(tale,last,force);
  friends?.(tale,last,force);
  if($('scrub')){
   $('scrub').hidden=!tale?.outing||tale.letter;$('review').classList.toggle('tour',!!tale?.outing&&!tale.letter);
   if(tale?.outing&&!tale.letter){
    const pos=String(Math.round(tale.progress*1000));
    if($('progress').value!==pos)$('progress').value=pos;
    $('cast').value=tale.k;$('kind').value=tale.kind
   }
  }
  if(force||key!==[tale?.k,!!tale,tale?.done,api.stopped(),Y.hhmm(f.sec),w.day].join('/')){
   key=[tale?.k,!!tale,tale?.done,api.stopped(),Y.hhmm(f.sec),w.day].join('/');
   $('toolbar').hidden=!!tale;$('review').hidden=!tale;
   txt('local',tale?tale.annual?['','一年试养','第二年','第三年'][tale.volume||1]:tale.wards?'街区试养':tale.basin?tale.gallery?'七岛图鉴':'河谷试养':tale.letter?'一封回信':tale.outing?'屋主出门':'往事重看':((p.caption===2?S.climate(w.day).name+'　'+w.weather:'第 '+w.day+' 日　'+Y.hhmm(f.sec))+(api.stopped()?'　暂停':'')));
   txt('pause',api.stopped()?'▶':'Ⅱ');
   if(tale){
    txt('play',tale.pinned?'▶':tale.done?'重播':api.stopped()?'▶':'Ⅱ');txt('step',(tale.k+1)+' / '+tale.total);
    $('prev').disabled=!tale.friends&&(!tale.outing||tale.letter)&&!tale.k;$('next').disabled=!tale.friends&&(!tale.outing||tale.letter)&&tale.k+1===tale.total;
    if(tale.friends)txt('local',tale.memory?'旧日回请':'街坊小聚')
   }
  }
  if(drawer.hidden)return;
  const token=[site,w.day,selected,f.slot,f.phase,f.memory.archive[0]?.id,Math.floor(f.sec/15)].join('/');
  if(!force&&token===drawerKey)return;drawerKey=token;
  txt('moment','第 '+w.day+' 日　'+Y.hhmm(f.sec)+'　'+(api.stopped()?'暂停中':S.climate(w.day).name));
  ({today,family,letters,settings})[site](w,f)
 }

 function bare(){hidden(!body.classList.contains('bare'))}
 const hooks={menu:()=>open(),close,hide:bare,pause:api.pause,play:api.pause,
  compare:()=>play('compare'),change:()=>play('change'),
  first:()=>play('letter'),short:()=>play('letter'),second:()=>play('seed'),long:()=>play('seed'),
  exit:()=>api.watch(null),next:()=>api.chapter(1),prev:()=>api.chapter(-1),
  export:()=>{
   try{Y.exportIsland(api);message('已打包。解压后打开 '+(Y.quarters?.folder||(Y.terrain?'YuntingBasins':Y.outing?.compose?'YuntingOutings':'Yunting13'))+' 里的 index.html。')}
   catch(e){console.error(e);message('这次没能导出壁纸包，岛还在原地。')}
  },
  reset:()=>api.configure({size:100,offset:0,anchor:0,light:0,dim:8}),
  png:()=>{
   const a=elt('a');a.download='云汀岛-第'+sim.w.day+'日.png';a.href=api.image().toDataURL();a.click()
  },
  schedule:()=>{
   const plan=weekSlots.map(r=>r.map(c=>c.value));
   if(sim.schedule(plan)){message('新周表明天开始。');api.refresh()}
  },
  clearStars:()=>{star=[];$('starboard').replaceChildren()},
  sendStars:()=>{
   if(!star.length){message('先在小片夜空里点一到六颗星。');return}
   if(sim.reply(star)){message('会馆的灯也排成了你画的样子。');api.refresh()}
  }
 };
 const basins=$('basin')?Y.terrain.previewUI(api,play,hooks):null;
 const wards=$('wards')?Y.quarters.study(api,play,hooks,()=>weekSlots.map(row=>row.map(v=>v.value))):null;
 const annual=$('year')?Y.year.study(api,play,hooks,()=>weekSlots.map(row=>row.map(v=>v.value))):null;
 const friends=$('friends')?Y.friends.interfaceFor(api,play,hooks):null;
 if($('outing')){
  hooks.first=()=>play('outing-letter');hooks.second=()=>play('change');
  hooks.outing=()=>play('outing/'+selected);
  for(const [i,h] of people.entries())$('cast').add(new Option(h.name,i));
  const choose=()=>{selected=+$('cast').value;play('outing/'+selected+'/'+$('kind').value)};
  $('kind').onchange=$('cast').onchange=choose;
  $('progress').oninput=()=>api.seek(+$('progress').value/1000)
 }
 for(const [id,n] of Object.entries({plus:1,week:7,month:28}))hooks[id]=()=>{
  sim.skip(n);api.refresh();message('第 '+sim.w.day+' 日 · '+S.landscapes[sim.w.style].name)
 };
 for(const [id,h] of Object.entries({dawn:6.25,noon:13.4,dusk:18.52,night:1.05}))hooks[id]=()=>{sim.change(h);api.refresh();close()};
 for(const [k,cb] of Object.entries(hooks))$(k).onclick=()=>{cb();if($(k).closest('.tools'))$(k).blur()};
 for(const el of document.querySelectorAll('nav button'))el.onclick=()=>selectTab(el.dataset.tab);
 $('starboard').onclick=e=>{
  if(star.length===6){message('一封信里最多放六颗星。');return}
  const r=$('starboard').getBoundingClientRect(),x=S.clamp((e.clientX-r.left)/r.width,.03,.97),y=S.clamp((e.clientY-r.top)/r.height,.05,.95);
  let i=elt('i');i.style.left=(x*100)+'%';i.style.top=(y*100)+'%';$('starboard').append(i);star.push([x,y])
 };
 function hit(ev){
  if(!api.scene||ev.target.closest('#drawer,button,.tools')||api.showing||!drawer.hidden||body.classList.contains('bare'))return null;
  const rect=$('island').getBoundingClientRect(),x=640*(ev.clientX-rect.x)/rect.width,y=480*(ev.clientY-rect.y)/rect.height;
  const f=api.scene.f;
  const trace=Y.year?.hit?.(x,y,f);if(trace)return trace;
  const actor=f.hosts?.find(a=>a.appear>.5&&Math.abs(a.x-x)<16&&y<a.y+2&&y>a.y-42);
  if(actor)return {name:people[actor.i].name,note:actor.cue.action,who:actor.i,tab:'family'};
  const preview=(e,title)=>({name:title,note:localName(e.a)+' → '+localName(e.b)+'　'+Y.goods[e.prop]+' · 点开回看',event:e});
  for(let [i,lamp] of f.lamps.hanging.entries())if(lamp){
   const [u,v]=Y.lampPlaces[i];
   if(Math.hypot(x-u,y-v+12)<12)return {name:Y.bridgeNames[i]+' · '+lamp.name,note:lamp.group.map(e=>localName(e.a)).join('、')+'和'+localName(lamp.type)+'做的。点开看它的来历。',event:lamp.base}
  }
  if(f.lamps.count){
   const lamp=f.lamps.today,b=Y.buildings[lamp.type];
   if(Math.hypot(x-b.x-b.sign*27,y-b.y+18)<11)return preview(lamp.base,'明天上桥的'+lamp.name)
  }
  if(f.windowItem&&Math.abs(x-Y.bay.x)<Y.bay.w/2&&Math.abs(y-Y.bay.y)<Y.bay.h/2)
   return preview(f.windowItem,f.windowItem.returning?'双窗 · 相隔 '+(f.windowItem.day-f.windowItem.source.day)+' 天':'双窗 · 新礼物');
  const pots=Array(13).fill(0);
  for(const c of f.cards){
   const b=Y.buildings[c.b],at=Y.potAt(b),i=pots[c.b]++;
   if(Math.abs(x-at[0]+b.sign*i*6)<6&&y<at[1]-3*i+1&&y>at[1]-3*i-22)return preview(c,'花盆 · '+c.stamps.length+' 处水印')
  }
  for(const e of f.memory.yards)if(e){
   const b=Y.buildings[e.b];
   if(Math.hypot(x-b.x-b.sign*24,y-b.y+1)<8)return preview(e,'第 '+e.day+' 日')
  }
  for(const a of f.guests)if(a.fade>.6&&Math.hypot(x-a.x,y-a.y+9)<12)return {name:dots[a.actor].name,note:N.scene.entrances[a.homeGate-13].title+' · '+(a.actor===f.e.courier&&!f.e.local?Y.describe(f.e,people,dots,f.phase).title:Y.duties[a.actor][1]),tab:'letters'};
  for(const a of f.homes)if(!a.rest&&Math.hypot(x-a.x,y-a.y+11)<14)return {name:localName(a.i),note:people[a.i].home.title+' · '+a.task,who:a.i,tab:'family'};
  for(const b of Y.buildings){
   if(Math.abs(x-b.x)>b.w*.42||y>b.y+8||y<b.y-b.w*.84)continue;
   if(b.i<13){const h=people[b.i];return {name:h.home.title,note:h.name+' 和 '+h.pet.name,who:b.i,tab:'family'}}
   const gate=N.scene.entrances[b.i-13],sn=Y.skyNote(api.scene.w);
   return {name:gate.title,note:b.i===13&&sn?sn[0]:dots.filter(d=>gate.dots.includes(d.id)).map(d=>d.name).join('、'),tab:'today'}
  }
  const where=(key,x,y,h)=>Y.geo?[Y.geo.spots[key][0],Y.geo.spots[key][1]-h]:[x,y];
  for(const [u,v,title,note,tab] of [[...where('garden',478,226,15),'回礼树','枝头记着最近的 '+f.memory.garden.length+' 次回礼。','letters'],[...where('desk',148,244,10),'西街工作台',S.ideas[api.scene.w.quest.id].name,'today'],[...where('plaza',273,254,16),api.scene.w.fusion.title,api.scene.w.fusion.story,'today']])if(Math.hypot(x-u,y-v)<21)return {name:title,note,tab};
  return null
 }
 document.addEventListener('pointermove',ev=>{
  wake();const where=hit(ev);$('hint').hidden=!where;body.style.cursor=where?'pointer':'';
  if(where)$('hint').replaceChildren(elt('b',where.name+'　'),document.createTextNode(where.note))
 });
 document.addEventListener('pointerleave',()=>{$('hint').hidden=true});
 document.addEventListener('click',ev=>{
  if(ev.target.closest('#drawer,button,.tools,#friendsPanel,#ledger'))return;
  if(!drawer.hidden){close();return}
  if(body.classList.contains('bare')){hidden(false);return}
  const where=hit(ev);if(where?.event){play(where.event);return}
  if(where){if(where.who!=null)selected=where.who;open(where.tab)}else bare()
 });
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'){if(!drawer.hidden)close();else if(api.showing)api.watch(null);hidden(false);return}
  if(e.target.matches('input,select,textarea')||e.code==='Space'&&e.target.matches('button'))return;
  const actions={KeyH:bare,KeyM:()=>drawer.hidden?open():close(),Space:api.pause,
   ArrowRight:()=>api.showing&&api.chapter(1),ArrowLeft:()=>api.showing&&api.chapter(-1)};
  if(actions[e.code]){e.preventDefault();if(!e.repeat)actions[e.code]()}
 });
 wake();
 return {refresh}
}
Y.interfaceFor=interfaceFor;
})();
