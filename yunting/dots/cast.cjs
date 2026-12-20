// 云汀岛 · 小圆邻居。职业、帽型、招牌和色板由一张户籍表分发给三种尺寸的笔刷。
'use strict';
const {grid,ink,white,sun,red,wood}=require('../../tools/miniatures/pixel.cjs');
const rows=[
 ['青邮','卷卷','风信邮局','折好信纸，一起在信封上盖一枚红印。','#26325d','#315993','#518dc1','#addcde','#e66555'],
 ['枫笺','小橘','夹花书屋','给旧书夹一片压好的花瓣。','#522941','#a13b46','#de6347','#ffb776','#96bc63'],
 ['望仔','星糖','流星天文台','入夜后，为刚刚发现的星星取名。','#2e2456','#57499b','#7866cb','#c2b4eb','#f5ca61'],
 ['潮生','泡泡','浮标水站','顺着河道放一只纸船，走到桥头等它。','#193459','#206689','#358ea2','#92d8d3','#f17b59'],
 ['铜豆','咚咚','铜鼓工场','拿手里的木槌和伙伴轮流打一拍。','#552939','#994643','#d46a3e','#ffa35a','#72c5b8'],
 ['蓝调','弯弯','八音小阁','调好音管，弹一段留白的旋律。','#282958','#374a89','#6178b5','#a4bddd','#f2a97c'],
 ['墨斗','墨粒','木章印铺','把今天见到的人刻在一枚小木章上。','#273445','#315765','#467977','#83b5a3','#ef6254'],
 ['小岚','团扇','风筝小栈','剪开彩纸，趁着风起把线轴递出去。','#183b43','#277669','#48a370','#b1d875','#f3ab55'],
 ['映映','咔嚓','灯影戏院','等朋友做个怪表情，按下快门。','#54233c','#963857','#ce5074','#fc9f95','#79c6c9'],
 ['酥酥','麦尖','第一炉面包坊','烤好今天的面包，先掰一半给邻居。','#553342','#9b5343','#cf8348','#f2c468','#d84d49'],
 ['绒球','棉团','绒球织屋','从线篮里挑一卷彩线给花盆打个结。','#4d2c5b','#824b90','#b373b6','#eeb3d1','#72c6a7'],
 ['南风','小螺','潮声小报','带着港口的新消息，举起小螺号。','#223850','#286190','#518bc0','#b2e1e0','#e9a042'],
 ['圆算','小算','珠串账房','拨动十颗小珠，串出门口的风铃。','#492f4b','#773456','#ad4660','#ee8480','#eaba48']
];
function draw(i,type,night=false){
 const [,,,,dark,deep,mid,pale,pop]=rows[i];
 const a=grid(),{b,l,o,p,t,disk:D,tile:B,shape:P,rose}=a;
 const gold='#f4b655',cream='#fff1cc',ice='#92d7da';
 function star(x,y){
  t([x-3,y,x+3,y],ink,2);l(x,y-3,x,y+3,ink,2);
  b(x-2,y,5,1,sun);b(x,y-2,1,5,sun);b(x,y,1,1,white)
 }
 function letter(x,y){
  B(x-4,y-2,9,5,white);t([x-4,y-2,x,y+1,x+4,y-2],wood);b(x-1,y,3,2,red)
 }
 function book(x,y){
  for(let d of [-1,1]){B(x+3*d-2,y-2,5,6,cream);b(x+3*d-1,y,3,1,wood);b(x+3*d-2,y+3,5,1,red)}
  b(x,y,1,4,ink)
 }
 function sprig(x,y){
  l(x,y+3,x+3,y-4,ink,2);
  for(let j=0;j<3;j++){o(x+j,y-j*2,1,1,'#7eac4e');o(x+3+j,y+1-j*2,1,1,'#b8d570')}
 }
 function loaf(x,y){
  D(x,y,6,3,'#c4743a');o(x,y-1,5,2,'#f4b751');
  for(const xx of [-3,0,3])l(x+xx,y-2,x+xx-1,y,cream)
 }
 function badge(x,y){
  switch(i){
   case 0:letter(x,y);break;
   case 1:book(x,y);break;
   case 2:star(x,y);break;
   case 3:D(x,y,4,4,white);for(const j of [-1,1]){b(x+3*j-1,y-1,2,3,red);b(x-1,y+3*j-1,3,2,red)}D(x,y,1,1,deep);break;
   case 4:B(x-4,y-3,9,7,red);b(x-4,y-3,9,2,cream);t([x-4,y-1,x-2,y+2,x,y-1,x+2,y+2,x+4,y-1],gold);break;
   case 5:l(x-2,y-3,x-2,y+2,gold);l(x+3,y-4,x+3,y+1,gold);l(x-2,y-3,x+3,y-4,cream,2);o(x-3,y+2,2,1,cream);o(x+2,y+1,2,1,gold);break;
   case 6:D(x,y-2,2,3,red);B(x-4,y,9,3,wood);b(x-4,y,9,1,gold);b(x-4,y+3,9,1,red);break;
   case 7:P([x-4,y-1,x,y-6,x+4,y-1,x,y+5],gold);p([x-3,y-1,x,y-5,x,y+4],red);l(x-3,y-1,x+3,y-1,cream);break;
   case 8:B(x-5,y-2,11,6,dark);B(x-1,y-4,4,1,gold);D(x,y+1,2,2,ice);b(x-4,y-1,2,1,red);b(x,y,1,1,white);break;
   case 9:loaf(x,y);break;
   case 10:D(x,y,4,4,pop);for(let j=0;j<3;j++)l(x+j*2-3,y+1,x+j*2,y-2,cream);l(x-4,y+1,x+2,y+3,deep);break;
   case 11:P([x-5,y+1,x+3,y-4,x+4,y+3],gold);b(x+3,y-3,1,6,cream);b(x-6,y,2,2,red);break;
   case 12:D(x,y,4,4,'#de853c');o(x,y-1,3,3,gold);b(x-1,y-1,3,3,dark);b(x-2,y-3,3,1,white);break
  }
 }
 if(type==='home'){
  const w=[12,11,10,12,11,10,12,11,12,11,11,12,11][i];
  const glass=night?'#ffdc78':'#90d3d5',pane=night?'#f58446':'#487695';
  const edge=21,light=night?'#ffd594':'#f6cb92';
  B(-w,21,w*2+1,14,light);b(0,22,w,13,'#c08561');b(-w,22,2*w+1,3,'#916056');
  b(-w,35,2*w+1,2,dark);b(-w+1,35,2*w-1,1,wood);
  for(let d of [-1,1]){
   const x=d*(w-4);b(d*w,22,1,13,dark);
   B(x-2,26,5,6,pane);b(x-2,26,5,4,glass);b(x,26,1,6,wood);b(x-2,29,5,1,wood);
   b(x-3,32,7,1,dark);b(x-3,33,7,1,deep);b(x-2,33,5,1,gold)
  }
  B(-3,26,7,9,deep);b(-2,27,2,7,mid);b(1,30,1,2,gold);b(-4,35,9,1,cream);b(-5,36,11,1,wood);
  const z=edge,H=[10,12,11,7,8,13,7,11,6,9,10,8,12][i];
  if([0,1,4,8,9,10,12].includes(i)){B(7,z-H-2,4,H+1,wood);B(6,z-H-3,6,2,mid);b(7,z-H,4,1,gold)}
  if(i===3||i===11){
   const x=i===3?-11:10;
   B(x-3,10,7,19,cream);b(x-3,13,7,3,red);b(x-3,20,7,4,red);
   B(x-4,7,9,4,deep);b(x-3,8,7,2,glass);b(x,8,1,2,ink);
   P([x-5,6,x,2,x+5,6],red);b(x-1,1,3,1,sun)
  }
  for(let j=0;j<=H;j++){
   const u=j/H,rad=w+3;
   const slope=[2,9,10].includes(i)?Math.sqrt(1-(1-u)**2):[6,7,12].includes(i)?.22+.78*u*u:[4,8,11].includes(i)?.58+.42*u:.12+.88*u;
   const r=Math.round(rad*slope),y=z-H+j;
   b(-r-1,y,2*r+3,1,ink);b(-r,y,2*r+1,1,j%3===0?deep:mid);
   b(Math.floor(r*.4),y,Math.ceil(r*.6)+1,1,j%3===0?dark:deep);
   b(-r,y,2,1,pale);
   if(j%3===0&&r>4){b(-r+2,y,2,1,mid);b(r-3,y,1,1,mid)}
   if(j%3===1)for(let x=-r+4;x<r-1;x+=5)b(x,y,1,1,x>0?mid:pale)
  }
  B(-w-3,z,2*w+7,2,deep);b(-w-3,z,2*w+7,1,pale);
  if([6,7,12].includes(i))for(let d of [-1,1]){l(d*(w+1),21,d*(w+5),17,ink,2);l(d*(w+1),20,d*(w+5),16,gold);b(d*(w+4),21,1,4,wood);D(d*(w+4),26,1,2,pop)}
  if(i===0||i===7||i===11){l(-5,17,-5,4,ink,2);P([-5,4,3,6,-5,9],pop);b(-5,3,2,2,gold)}
  if(i===1){B(-8,18,17,2,red);sprig(-10,15)}
  if(i===2){D(0,12,7,6,deep);o(-2,10,4,3,mid);l(1,12,9,6,ink,5);l(2,13,10,7,gold,3);D(11,6,2,3,ice);b(11,5,2,1,white)}
  if(i===4)for(let j=0;j<3;j++){B(-11+j*4,7-j*2,2,11,wood);B(-12+j*4,6-j*2,4,1,pale)}
  if(i===5){for(let j=0;j<4;j++){B(-11+j*3,10-j*2,2,8+j,gold);b(-11+j*3,11-j*2,1,7+j,white)}}
  if(i===8){for(let side of [-1,1]){D(side*5,10,5,5,deep);for(let j=0;j<4;j++)o(side*5+Math.round(3*Math.sin(j*1.57)),10+Math.round(3*Math.cos(j*1.57)),1,1,pale)}B(-13,16,27,2,ink);for(let x=-12;x<13;x+=4)l(x,17,x+2,16,cream)}
  if(i===9||i===10){for(const d of [-1,1]){l(0,17,d*8,6,ink,2);l(0,17,d*8,6,gold);if(i===10)D(d*8,6,1,1,pop);else sprig(d*8,8)}}
  if(i===12){B(-6,10,13,5,wood);for(let j=-4;j<=4;j+=4){b(j,10,1,5,cream);D(j,12+j/4,1,1,sun)}}
  if([0,2,3,5,6,7,8,11,12].includes(i))D(0,20,6,5,dark);
  badge(0,i===9||i===10?16:19);
  if([0,1,4,7,9,10,11].includes(i)){B(-w-4,30,4,5,wood);b(-w-4,31,4,1,pale);rose(-w-2,28,pop)}
  if(i===4||i===9){B(w,28,3,6,dark);b(w+1,29,1,4,night?gold:red)}
  for(const d of [-1,1]){b(d*w-1,23,3,1,gold);b(d*w,24,1,2,wood);b(d*w-1,34,3,1,dark)}
  if(i%3!==0){b(-2,24,5,1,ink);b(0,25,1,1,night?sun:gold)}
  return a
 }
 return resident(a,i,type,night,{dark,deep,mid,pale,pop,badge,letter,star,sprig,book,loaf})
}
function resident(a,i,type,nap,c){
 const {b,l,o,p,t,disk:D,tile:B,shape:P,rose}=a;
 const {dark,deep,mid,pale,pop,badge,letter,star,sprig,book,loaf}=c;
 const adult=type==='host',shoes='#68364b',gold='#f6bc58';
 // 屋主比搭档大一圈，保留贴地的椭圆脚和可左右转动的眼睛。
 const y=nap?29:23,ry=nap?7:12;
 for(let d of [-1,1])D(d*6,35,4,2,shoes);
 D(0,y,14,ry,dark);o(0,y-1,13,ry-1,mid);o(-1,y-2,12,ry-2,pale);
 if(adult){
  for(let d of [-1,1]){D(d*13,26,3,3,deep);o(d*13,25,2,2,pale)}
  B(-10,30,21,3,pop);b(-9,30,17,1,white);B(6,31,3,5,pop);b(6,34,3,1,white)
 }
 o(0,y,11,ry-4,white);o(-3,y-2,6,Math.max(1,ry-7),'#fff9e2');
 for(const d of [-1,1]){
  let x=d*4;
  if(nap)b(x-2,29,4,1,ink);
  else{b(x-1,21,3,5,ink);b(x,21,1,1,white);b(x-1,25,2,1,deep)}
  b(d*8-1,y+3,3,1,'#ee9683')
 }
 if(!nap){b(-1,26,3,1,dark);b(0,27,1,1,red)}
 else{b(-1,30,2,1,dark);b(3,20,3,1,white);b(5,18,1,1,white)}
 if(!adult){
  if(nap){D(-8,23,3,2,pop);b(-9,22,2,1,sun);return a}
  D(-7,12,4,3,deep);o(-7,11,3,2,pop);
  D(6,12,4,3,deep);o(6,11,3,2,pop);
  b(-9,13,18,2,deep);badge(0,12);
  for(let d of [-1,1]){D(d*12,29,2,2,mid);b(d*12-1,28,2,1,pale)}
  return a
 }
 const brim=(v=15,col=deep)=>{B(-14,v,29,2,col);b(-12,v,23,1,pale)};
 const cap=(v=11,col=mid)=>{D(0,v,12,5,deep);o(-1,v-1,10,4,col);b(-6,v-4,5,1,pale)};
 switch(i){
  case 0:cap(10);B(-11,12,23,3,deep);brim();b(-12,13,25,1,gold);letter(0,10);break;
  case 1:cap(11);D(-4,8,10,4,mid);b(-6,3,3,2,deep);brim(14);sprig(7,9);rose(8,12);break;
  case 2:P([-12,15,-4,3,6,2,2,5,12,15],deep);p([-9,14,-3,4,0,5,4,14],mid);brim();star(6,5);b(-5,10,2,2,white);b(4,11,1,1,white);break;
  case 3:B(-10,7,21,7,white);b(-9,10,19,2,deep);P([-13,10,-9,13,9,13,13,10,10,16,-10,16],mid);badge(0,10);break;
  case 4:cap();brim(14);for(let d of [-1,1]){D(d*5,12,4,4,gold);D(d*5,12,2,2,pop);b(d*5-1,11,2,1,white)}b(-1,12,3,1,ink);break;
  case 5:D(0,12,11,6,deep);brim(14);for(let d of [-1,1]){D(d*13,20,3,5,deep);b(d*13-1,16,2,6,pop)}badge(0,10);break;
  case 6:B(-9,6,19,9,deep);b(-8,6,4,7,mid);brim(15,dark);b(-9,12,19,2,pop);b(5,11,4,3,gold);break;
  case 7:P([-16,15,0,4,16,15],mid);p([-12,14,0,6,-3,14],pale);brim();sprig(0,6);b(4,9,3,2,gold);break;
  case 8:cap();brim(14);B(3,15,13,2,deep);badge(-3,11);break;
  case 9:for(const d of [-1,1,0])D(d*8,8+(d?2:0),6,5,white);
   b(-11,9,23,5,white);b(-2,4,4,8,white);B(-11,13,23,3,'#f7ce8b');b(-10,14,21,2,white);break;
  case 10:cap(12);D(-2,5,4,3,pop);b(-4,4,3,1,white);brim(14);for(let j=-12;j<14;j+=4)b(j,14,2,2,pop);break;
  case 11:cap(9,deep);P([-14,8,-4,12,0,9,4,12,15,8,11,16,-11,16],deep);t([-13,10,-7,13,7,13,13,10],sun);badge(0,11);break;
  case 12:D(0,12,11,6,mid);b(-2,4,5,2,gold);brim(14);badge(0,11);
   for(let d of [-1,1]){a.q.ring(d*5,23,4,4,dark);b(d*5-2,20,2,1,white)}b(-1,23,3,1,ink);break
 }
 return a
}
async function assets(scene){
 const art={},households=[];
 for(const [i,[name,pet,title,routine]] of rows.entries()){
  const base='borough/'+i+'/';
  async function paint(key,canvas){
   art[key]='data:image/png;base64,'+(await canvas.raw().png().toBuffer()).toString('base64');return key
  }
  const id='cottage-'+i;
  await paint('round/'+i+'.png',draw(i,'host'));
  households.push({owner:{id:name},home:{id,title,day:await paint(base+'day.png',draw(i,'home')),night:await paint(base+'night.png',draw(i,'home',true)),publicExit:false},
   pet:{id:'pocket-'+i,owner:name,home:id,name:pet,size:23,features:title,art:await paint(base+'pal.png',draw(i,'pal')),asleep:await paint(base+'sleep.png',draw(i,'pal',true))},routine})
 }
 return {assets:art,cast:{households,scene:structuredClone(scene)}}
}
module.exports={rows,draw,assets};
