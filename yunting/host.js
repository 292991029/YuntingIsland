/* 双击版与桌面版共用一个主循环。桌面宿主只接收壁纸选项、暂停与绘制上限。 */
(() => {
'use strict';
const Y=Yunting,S=Silicon,N=neighborhood,wall=isWallpaper,$=id=>document.getElementById(id);
const view=Y.painterFor($('sky'),$('island'));
let storage=null;try{storage=localStorage}catch{}
const scope=location.protocol==='file:'?location.pathname:'';
const sim=Y.calendar({storage,wall,scope,initial:globalThis.firstIsland}),prefs=sim.prefs;
let loaded=false,hostPause=false,film=null,hold=false,then=0,accum=0,since=0,anim=0,frames=0,lastStore=0,fps=60,raf=null,last=null,ui,storyKey='';
const current=()=>film?film.scene():wall&&prefs.showcase&&prefs.outings&&prefs.friends?Y.friends.show(sim.w,anim,prefs):{w:sim.w,sec:sim.sec};
const stopped=()=>film?hold||film.scene().done:sim.paused;
const enabled=()=>loaded&&!hostPause&&!document.hidden&&(!stopped()||Y.friends?.pending());
const stamp=()=>film?film.scene().k:-1;
function setText(id,v){if($(id).textContent!==v)$(id).textContent=v}
function detail(f,L){
 const show=film?!film.scene().overview:prefs.caption===4;
 const custom=Y.outing?.compose&&show;
 document.body.classList.toggle('near',!!custom);
 $('closeup').hidden=!show;if(!show||!custom&&(innerWidth/innerHeight<=1.5||innerHeight<=640))return;
 const tall=innerWidth/innerHeight<1.23;
 const zoom=custom?tall?2:Math.max(2,Math.floor(Math.min(innerWidth*(prefs.anchor===1?.165:.23),innerHeight*.413)/96)):
  Math.max(2,Math.floor(Math.min(innerWidth*(prefs.anchor===1?.144:.209),innerHeight*(innerHeight<860?.31:.365))/96));
 if(custom)document.body.style.setProperty('--lensH',zoom*80+'px');
 $('closeup').style.setProperty('--photo',zoom*96+'px');
 $('closeup').style.setProperty('--photoH',zoom*80+'px');
 const e=f.e,src=$('island'),sky=$('sky'),g=$('postcard').getContext('2d');
 g.imageSmoothingEnabled=false;
 // 交件前后用一次短叠化换到收件人家。局部取景，不跟着脚步摇镜头。
 function home(k){
  const b=typeof k==='object'?k:Y.buildings[k],u=b.x-48,v=b.y-(Y.outing?.compose?51:56);
  Y.paintSky(g,sky,(L.x+u)/L.w*L.bw,(L.y+v)/L.h*L.bh,96/L.w*L.bw,80/L.h*L.bh,0,0,192,160);
  g.drawImage(src,2*u,2*v,192,160,0,0,192,160)
 }
 const focus=film?.scene()?.focus;
 if(f.social?.visible.length){home(f.social.at);return}
 if(focus){home(Y.geo&&focus.i!=null?focus.i:focus);return}
 const blend=e.local&&!e.personal?0:e.personal&&Y.outing?.compose?Y.porch.span(f.part,.21,.847,.123):Y.smooth(Y.ramp(f.part,.392,.54));
 if(blend<1)home(e.a);
 if(blend>0){g.globalAlpha=blend;home(e.b);g.globalAlpha=1}
}
function fillStory(w,f,tale){
 const mode=tale?2:prefs.caption;
 $('story').hidden=!mode;
 if(!mode){storyKey='';return}
 const h=f.hosts?.[0];
 let key=[h?.phase,h?.cue.action,tale?.kind,h||tale?.outing?Math.floor(f.part*90):'',w.day,f.slot,f.phase,f.e.id,Math.floor(f.sec/60),mode,f.memory.archive[0]?.id,stamp(),tale?.title].join('-');
 if(key===storyKey)return;
 storyKey=key;
 const q=Y.heading(w,f,mode,sim.offlineNotice);
 if(tale&&!tale.outing){
  q.title=tale.title;q.note=tale.note;q.caption='回看　'+(tale.k+1)+' / '+tale.total;
  q.stamp='第 '+w.day+' 日　'+Y.hhmm(f.sec)
 }
 if(tale?.basin){q.caption=tale.caption;q.stamp='第 '+w.day+' 日　'+(tale.wards||tale.annual?Y.hhmm(f.sec):'晴');}
 if(Y.outing?.describe&&(tale?.outing||!tale&&(mode===4||mode===2)))Object.assign(q,Y.outing.describe(f,tale));
 if(f.social&&(!tale||tale.friends))Object.assign(q,Y.friends.summary(f));
 setText('envelope',q.caption);setText('when',q.stamp);setText('headline',q.title);setText('detail',q.note);
 for(const k of ['a','b'])if(q[k]!=null){
  const src=k==='a'&&q.owner!=null?Y.outing.pic(q.owner):N.art[N.households[q[k]].pet.art];
  if($(k).src!==src)$(k).src=src
 }
 $('postmarks').hidden=!!tale?.overview;$('postmarks').classList.toggle('single',q.b==null);
 const g=$('gift').getContext('2d');g.clearRect(0,0,24,24);g.drawImage(S.present(q.prop),0,0,24,24);
 if(tale?.bridge){
  const m=tale.bridge;
  $('a').src=N.art[N.households[m.type].pet.art];$('b').src=N.art[N.scene.dots[f.e.courier].art];
  g.clearRect(0,0,24,24);Y.lampIcon(S.painter(g),12,11,m,m.group.length,.85,.8,0)
 }
}
// 换日与试养对照时只叠化前后两幅完整构图。平常不分配这层，也不平移镜头。
let oldStamp='',fade=null;
function cross(next){
 if(!oldStamp||oldStamp===next||prefs.motion===0||!enabled())return;
 if(fade)fade.element.remove();
 const element=api.image();Object.assign(element.style,{zIndex:'2',left:'0',top:'0',width:'100%',height:'100%','pointerEvents':'none'});
 document.body.append(element);fade={element,from:anim}
}
function blend(){
 if(!fade)return;
 const elapsed=anim-fade.from;
 if(elapsed>.65||!enabled()||prefs.motion===0){fade.element.remove();fade=null;return}
 fade.element.style.opacity=String(1-Y.smooth(elapsed/.65))
}
function paint(force=false){
 if(!loaded)return;
 const x=current(),w=x.w;let options=film?{...prefs,work:0,twins:prefs.twins?1:0,display:x.display}:prefs;
 if(Y.outing?.compose&&(film?!x.overview:prefs.caption===4)&&!prefs.offset&&prefs.anchor!==1&&options.size===100&&innerWidth/innerHeight>=1.23){
  // 默认构图留出手帐所在的一栏。手动缩放和偏移仍按用户设置。
  const space=Math.max(250,innerWidth*.262);
  options={...options,size:Math.min(100,(innerWidth-space)*54000/(innerHeight*686))}
 }
 if(x.basin){
  const wide=innerWidth/innerHeight>1.23;
  const free=innerWidth-Math.max(276,innerWidth*.22)-innerWidth*.079;
  const nativeScale=Math.min(innerWidth/662,innerHeight/540);
  const cap=wide?free*54000/(innerHeight*686):100*Math.min(1.01,Math.max(.54,(innerHeight-385)/(480*nativeScale)));
  Object.assign(options,{anchor:wide?0:1,size:Math.min(101,cap),offset:0,twins:0,dim:4,light:1,study:!wide});
  if(x.wards)Object.assign(options,{light:0,dim:3,outings:2});
  if(x.annual)Object.assign(options,{light:0,dim:3,outings:2,heritage:x.plain?0:1});
 }
 if(x.outing)Object.assign(options,{outings:2,motion:1,rehearsal:true});
 if(film&&Y.friends)options.alone=!x.friends;
 if(x.friends){
  options={...options,work:0,twins:0,friends:3,outings:2};
  if(!wall)Object.assign(options,{anchor:innerWidth/innerHeight>1.23?0:1,offset:0,size:Y.friends.fit(),dim:4,light:0,motion:1,study:innerWidth/innerHeight<=1.23})
 }
 const next=[w.day,w.seed,w.style,!!film,stamp(),x.kind].join('_');cross(next);oldStamp=next;
 last={w,...view.draw(w,x.sec,x.outing?x.elapsed:anim,{...options,drift:wall&&!film&&options.motion!==0})};
 if(force){storyKey=''}
 fillStory(w,last.f,film?x:null);detail(last.f,last.L);
 if(ui)ui.refresh(last,film?x:null,force);blend();
 frames++
}
function stop(){if(raf!=null)cancelAnimationFrame(raf);raf=null;then=0;accum=0;since=0}
function start(){if(raf==null&&enabled())raf=requestAnimationFrame(loop)}
function loop(t){
 raf=null;if(!enabled())return;
 const dt=then?S.clamp((t-then)/1000,0,.5):0;then=t;
 accum+=dt;since+=dt;
 const max=Y.friends?.pending()?30:prefs.motion===0&&!film?(prefs.pace===0||prefs.pace===2?.5:3):prefs.motion===2?10:30;
 const rate=Math.min(fps,prefs.rate,max);
 if(accum>=1/rate){
  const seconds=since;since=0;accum%=1/rate;
  if(!stopped()){
   anim+=seconds*(prefs.motion===2?.5:1);
   if(film)film.tick(seconds);else sim.tick(seconds,Date.now())
  }
  if(t-lastStore>30000&&!film){sim.save();lastStore=t}
  paint()
 }
 start()
}
function resume(off=true){
 if(!loaded||hostPause||document.hidden)return;
 if(!film&&!sim.paused&&prefs.pace===0)sim.sync(Date.now(),off&&prefs.offline);
 paint(true);start()
}
function configure(values){
 sim.apply(values);
 if(!prefs.touch)Y.friends?.clear();
 document.body.classList.toggle('right',prefs.anchor===2);
 document.body.classList.toggle('centered',prefs.anchor===1);
 if(loaded&&!hostPause)paint(true);start()
}
function pause(){
 if(film){
  if(film.begin&&(film.scene().pinned||film.scene().done)){film.begin();hold=false}
  else if(film.scene().done||hold&&film.scene().basin&&film.scene().k===film.scene().total-1){film.jump(0);hold=false}else hold=!hold
 }else sim.pause(!sim.paused);
 stop();paint(true);start()
}
function watch(id){
 stop();Y.friends?.clear();
 if(!id){film=null;hold=false;resume();return}
 $('toast').hidden=true;
 film=typeof id==='string'&&id.startsWith('friends/')&&Y.friends?.book?Y.friends.book(sim,id):typeof id==='string'?Y.tale(id):Y.readEvent(sim,id);hold=false;paint(true);start()
}
function chapter(direction){
 if(!film)return;
 Y.friends?.clear();
 const keep=film.scene().basin&&stopped();
 film.jump(film.scene().k+direction);hold=!!keep;paint(true);start()
}
function seek(position){
 if(!film?.seek)return;
 hold=true;stop();film.seek(position);paint(true)
}
const api={sim,configure,watch,pause,chapter,stopped,current,seek,
 get scene(){return last},get showing(){return !!film},get frames(){return frames},
 refresh(){paint(true);start()},
 image(){
  const g=S.make(innerWidth,innerHeight),c=$('island');
  Y.paintSky(g,$('sky'),0,0,innerWidth,innerHeight);
  g.drawImage(c,c.offsetLeft,c.offsetTop,c.offsetWidth,c.offsetHeight);
  return g.canvas
 }
};
if(wall)globalThis.wallpaperPropertyListener={
 applyUserProperties(props){configure(props)},
 applyGeneralProperties(props){let n=Number(props?.fps);if(Number.isFinite(n)&&n>0)fps=S.clamp(n,1,144)},
 setPaused(value){
  if(!!value===hostPause)return;
  hostPause=!!value;stop();if(hostPause){Y.friends?.clear();sim.save()}else resume()
 }
};
window.addEventListener('resize',()=>{if(!hostPause)paint(true)});
document.addEventListener('visibilitychange',()=>{stop();if(document.hidden)sim.save();else resume()});
window.addEventListener('pagehide',()=>{stop();sim.save()});
window.addEventListener('pageshow',ev=>{if(ev.persisted)resume()});
Y.decode().then(()=>{
 loaded=true;
 Y.friends?.attach?.(api,()=>!hostPause&&!document.hidden&&!fade);
 if(!wall)ui=Y.interfaceFor(api);
 configure({});resume(false);
 globalThis.CloudIsle=api;
 if(!wall&&Y.friends?.book&&(location.hash.startsWith('#friends')||!location.hash))watch('friends/start');
 else if(!wall&&Y.year?.book&&(location.hash.startsWith('#year')||!location.hash&&!sim.restored))watch(Y.year.entry(location.hash));
 else if(!wall&&Y.quarters?.book&&location.hash!=='#home'&&location.hash!=='#grow'&&(!sim.restored||location.hash.startsWith('#wards')))watch(Y.quarters.entry(location.hash));
 else if(!wall&&Y.terrain?.grow&&(!sim.restored||location.hash==='#grow')&&location.hash!=='#home')watch('geo/4/0/21');
 globalThis.ready=true;
}).catch(e=>{console.error(e);$('toast').hidden=false;setText('toast','载入素材时中断了。请重新打开完整的壁纸文件。');throw e})
})();
