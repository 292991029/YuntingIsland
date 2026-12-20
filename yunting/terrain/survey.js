/* 只有双击试映才有工具栏。岛上总图用像素坐标描摹当日的实测岸线。 */
(()=>{
'use strict';
const Y=Yunting,T=Y.terrain,S=Silicon,$=id=>document.getElementById(id);
const gold='#efbe81',water='#75deed',cream='#ffeed0';
function draw(g,z,ref){
 const C=z.colors||T.palette(z);
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,640,406);
 const trace=(map,paint,sea)=>{
  g.beginPath();
  for(let x=8;x<=632;x+=2)g.lineTo(x,map.n[x]);
  for(let x=632;x>=8;x-=2)g.lineTo(x,map.s[x]);
  g.closePath();
  if(sea){g.fillStyle=sea;g.fill()}
  g.lineWidth=3;g.strokeStyle=paint;g.stroke()
 };
 const stream=map=>{
  g.beginPath();
  for(let y=map.source;y<=map.mouth;y++){const [x,r]=map.channel[y];g.lineTo(x-r,y)}
  for(let y=map.mouth;y>=map.source;y--){const [x,r]=map.channel[y];g.lineTo(x+r,y)}
  g.closePath()
 };
 trace(z,'#ceedda',S.color(C[5],'#152844',.54));
 g.save();g.clip();
 for(const row of z.ridges){
  g.beginPath();for(let x=8;x<=632;x+=3)g.lineTo(x,row[x][0]);
  g.lineWidth=3;g.strokeStyle='#e9fbff35';g.stroke()
 }
 g.beginPath();
 for(const seg of z.roads){
  if(seg.deck)continue;
  g.moveTo(...seg.path[0]);g.lineTo(...seg.path[1])
 }
 g.lineWidth=3;g.strokeStyle='#f6d6aa94';g.stroke();
 stream(z);g.fillStyle=water;g.fill();
 if(z.islet){
  g.fillStyle='#ffcb89';
  for(let j=0;j<z.islet.rows.length;j++){const [x,r]=z.islet.rows[j];g.fillRect(x-r,j+z.islet.n,2*r+1,1)}
 }
 g.restore();
 if(ref&&ref!==z){
  g.strokeStyle=gold;g.lineWidth=3;g.setLineDash([10,9]);
  trace(ref,gold);g.beginPath();
  for(let y=ref.source;y<=ref.mouth;y+=2)g.lineTo(ref.channel[y][0],y);
  g.stroke();g.setLineDash([]);
  const b=ref.buildings[0];g.lineWidth=4;g.strokeStyle=gold;
  g.strokeRect(b.x-10,b.y-10,20,20)
 }
 for(const [x,y,r] of z.bridges){
  g.fillStyle='#152441';g.fillRect(x-r-3,y-6,r*2+6,12);
  g.fillStyle=cream;g.fillRect(x-r,y-3,r*2,6)
 }
 for(const b of z.buildings){
  const r=b.i===0?11:b.i===13?8:5;
  g.fillStyle='#192341';g.fillRect(b.x-r-2,b.y-r-2,r*2+4,r*2+4);
  g.fillStyle=b.i===0?'#f89566':b.i>=13?gold:cream;
  g.fillRect(b.x-r,b.y-r,r*2,r*2)
 }
}
function previewUI(api,play,hooks){
 const a=$('before'),b=$('after'),range=$('days'),bar=$('review');
 const map=$('chart').getContext('2d'),items=$('forms');
 const options=T.habits.slice(),short=['建模','编程','写作','查阅','音乐','游戏','静置'];
 for(const [j,id] of T.sources.entries()){
  a.add(new Option(options[j],id));b.add(new Option(options[j],id));
  const btn=document.createElement('button');
  btn.textContent=short[j];btn.title=T.names[j];btn.dataset.form=j;
  btn.onclick=()=>api.seek(j/6);items.append(btn)
 }
 let focus=null,old='',from=4,to=0,day=T.split,was=false;
 const launch=(f,t,d,stop=false)=>{
  play('geo/'+f+'/'+t+'/'+d);if(stop)api.seek((d-1)/(T.days-1))
 };
 hooks.basin=()=>launch(from,to,day===T.days?T.split:day);
 hooks.sameDay=()=>play('gallery/'+T.sources.indexOf(focus.k<T.split?from:to));
 hooks.growView=()=>launch(focus.from,focus.from,1);
 hooks.swap=()=>launch(+b.value,+a.value,day,api.stopped());
 a.onchange=b.onchange=()=>launch(+a.value,+b.value,day,api.stopped());
 range.oninput=()=>api.seek((+range.value-1)/(T.days-1));
 for(const btn of document.querySelectorAll('#stops button'))btn.onclick=()=>api.seek((+btn.dataset.day-1)/(T.days-1));
 function refresh(tale){
  const on=!!tale?.basin;
  if(was===on&&!on)return;
  focus=tale;was=on;
  const key=on?[tale.kind,tale.k].join('/'):'';
  if(old===key)return;old=key;
  document.body.classList.toggle('basinMode',on);
  $('mapCard').hidden=!on;
  $('farms').hidden=!on||tale.gallery;
  $('gallery').hidden=!on||!tale.gallery;
  if(!on)return;
  if(!tale.gallery){
   from=tale.from;to=tale.to;day=tale.w.day;
   a.value=from;b.value=to;range.value=day;
   range.style.setProperty('--at',(day-1)*100/62+'%');
   for(const btn of document.querySelectorAll('#stops button'))btn.classList.toggle('active',+btn.dataset.day===day)
  }else for(const btn of items.children)btn.setAttribute('aria-pressed',+btn.dataset.form===tale.k);
  const q=tale.q,ref=tale.ref?T.map(tale.ref):null,z=T.map(tale.w);
  draw(map,z,ref);
  $('goldKey').hidden=!ref;
  $('goldKey').textContent=ref?'第 '+ref.day+' 日旧岸':'';
  $('mapCard').setAttribute('aria-label','河口宽 '+q.width+' 格，南桥跨度 '+q.span+' 格，邮局在 '+q.post.join('，'));
  const put=(id,v,prev)=>$(id).textContent=(prev!=null&&prev!==v?prev+' → ':'')+v+' 格';
  put('width',q.width,ref?ref.falls[2]*2+1:null);put('span',q.span,ref?ref.bridges[2][2]*2:null)
 }
 return refresh
}
Object.assign(T,{previewUI,drawSurvey:draw});
})();
