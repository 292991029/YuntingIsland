const {grid,ink,white,sun,red,wood,S}=require('./pixel.cjs');
const names=['ChatGPT','Claude','Gemini','DeepSeek','Grok','Kimi','GLM','Qwen','Seedance','Mistral','Llama','MiniMax','Hunyuan'];
const titles=['折翼邮局','翻页书铺','猫耳星台','鲸尾水车','双斧钟堡','月白琴房','黑檀藏阁','青瓷扇坊','风带映画馆','麦穗剑炉','绒云织屋','海螺报亭','红围巾账房'];
const extra=[
 ['#332b58','#564782','#8c74b5','#b6a3e0','#e6daff','#fff7fa'],
 ['#31293d','#433955','#5c5871','#888399','#c4bed1','#faf1df'],
 ['#43373c','#89584a','#b69479','#dfc5a8','#fff0ce','#fffbe6'],
 ['#21314c','#354276','#5568ab','#8894db','#b2c9ff','#fff8df']
];
function home(i,night=false){
 let A=grid(),{b,l,t,p,o,disk:D,tile:B,shape:P,rose,mirror}=A;
 const R=S.roofs.concat(extra),r=R[[7,1,4,3,2,10,8,10,0,5,9,5,8][i]];
 let w=[10,12,10,11,10,10,12,11,12,11,10,12,11][i];
 const y=35,top=[22,22,22,22,21,23,22,23,22,22,23,22,22][i];
 const brass='#d78b3d',honey='#f5bc54',light=night?'#fff593':'#a0dedc',shade=night?'#ff9b34':'#47748c',wall=i===4?'#b78b82':[0,2,5,6,8,10].includes(i)?'#ffeacf':'#f3c582';
 function pane(x,z,u=4,v=5){B(x,z,u,v,shade);b(x,z,u,2,light);b(x+1,z,1,v,wood);b(x-1,z+v,u+2,1,wood);b(x,z+v+1,u,1,brass)}
 function roof(z,rad,h,style='pitched',pal=r){
 for(let j=0;j<=h;j++){
 let f=j/h,u=Math.round(rad*(style==='round'?Math.sqrt(1-(1-f)**2):style==='steep'?.08+.92*f:style==='pagoda'?.26+f*f*.74:style==='bell'?.50+.50*f*f:.38+.62*f));
 b(-u-1,z-h+j,u*2+3,1,pal[0]);b(-u,z-h+j,u*2+1,1,pal[j%3===2?2:3]);b(Math.floor(u*.42),z-h+j,Math.ceil(u*.58)+1,1,pal[j%3===2?1:2]);b(-u,z-h+j,2,1,pal[4]);
 if(j%3===1)for(let k=-u+4;k<u-2;k+=5)b(k,z-h+j,1,1,pal[k<0?4:3]);
 }
 b(-rad-1,z+1,rad*2+3,2,pal[0]);b(-rad,z+1,rad*2+1,1,pal[1]);b(-rad,z,rad*2+1,1,pal[4]);b(-rad,z+2,rad*2+1,1,ink);
 }
 function ridge(z,u){B(-u,z,2*u+1,1,brass);b(-u,z,u+2,1,sun)}
 function flag(x,z,c){l(x,z,x,z-8,ink);P([x,z-8,x+7,z-6,x,z-4],c);b(x,z-9,1,2,sun)}
 function chimney(x,z){B(x,z,3,10,wood);b(x,z,1,8,'#d58659');B(x-1,z,5,1,r[2])}
 function both(f){f();mirror();f();mirror(false)}
 if(i===1||i===9||i===11)chimney(7,8);
 if(i===2)both(()=>{P([3,11,12,4,12,18],r[2]);P([7,10,11,6,11,13],'#f097d8')});
 if(i===0)both(()=>{P([8,18,14,14,18,15,16,17,18,18,12,22,9,22],r[4]);l(10,19,15,16,white)});
 if(i===3){P([4,13,4,7,9,9,11,11,13,7,18,6,16,12,12,14,12,20,7,19],r[2]);l(12,11,16,8,r[4])}
 if(i===4)both(()=>{B(9,14,5,19,'#725065');B(8,13,7,2,r[1]);P([7,13,11,4,15,13],r[2]);b(11,7,1,5,brass);b(11,17,1,4,light)});
 if(i===5){B(-6,13,12,7,r[3]);roof(13,8,5,'round');D(-2,7,4,4,sun);o(0,6,3,3,r[1]);b(-4,5,1,4,white)}
 if(i===8)flag(-6,11,'#62f6d6');
 if(i===12){B(-7,13,15,8,wall);roof(12,9,5,'pagoda');ridge(6,4);b(-9,12,19,1,red)}
 B(-w,top,w*2+1,34-top,'#a06248');b(-w+1,top,w+2,33-top,wall);b(2,top,w-2,33-top,'#ba7f58');
 for(let x of [-w+1,-4,4,w-2]){b(x,top,2,34-top,wood);b(x,top,1,33-top,'#d88c4b')}
 B(-w-1,33,2*w+3,1,'#534050');b(-w,33,w,1,'#92706a');
 let k=i===12||i===7?'pagoda':[2,3,5,10].includes(i)?'round':i===0||i===4?'steep':[6,8,11].includes(i)?'bell':'pitched';
 let h=[12,10,11,9,12,7,8,8,9,11,9,8,6][i];
 roof(top-2,w+2,h,k);if(![2,3,5,10].includes(i))ridge(top-h-3,i===0||i===4?1:i===7||i===12?4:5);
 for(let x of [-w+2,w-5])pane(x,25);
 B(-3,25,7,9,r[1]);b(-2,24,5,2,ink);b(-2,25,5,2,light);if(night)b(-2,26,5,1,shade);b(0,25,1,9,ink);b(-2,28,1,5,r[2]);b(1,30,1,1,sun);b(-4,34,9,1,'#996d57');b(-4,y,9,1,ink);b(-4,34,6,1,'#f3c47d');
 if([1,8,11].includes(i))both(()=>{B(10,23,2,10,wood);b(10,23,1,9,brass)});
 if(i===11){for(let x=-13;x<=12;x+=3){b(x,22,3,3,(x+13)%6?red:white);b(x,25,3,1,wood)}}
 if(i===5){both(()=>{b(5,24,4,8,ink);b(6,24,2,7,light);b(6,27,2,1,wood);b(10,24,1,8,r[2])})}
 if(i===0){both(()=>{P([3,13,7,11,8,5,10,9,9,13,6,16],white);b(7,11,2,1,r[2]);b(8,8,1,2,r[4])});B(-5,16,11,6,white);t([-5,16,0,20,5,16],wood);b(-1,19,3,2,red);B(10,27,4,7,red);B(9,26,6,1,'#f65e64');b(11,29,2,1,white)}
 if(i===1){P([-10,10,-5,8,0,10,5,8,10,10,10,13,5,11,0,13,-5,11,-10,13],white);l(0,10,0,12,wood);D(0,18,4,4,'#96462c');rose(0,18,'#ff992e');b(-1,17,2,2,'#fff5a0');both(()=>{B(5,25,6,7,wood);for(let x=5;x<11;x+=2){b(x,25,1,3,[sun,'#f58348','#91c7a1'][x%3]);b(x,29,1,3,[red,white,brass][x%3])}b(5,28,6,1,sun)})}
 if(i===2){t([1,14,11,6],ink,5);t([2,15,12,7],brass,3);l(2,14,12,6,sun);D(13,7,3,3,sun);o(13,7,2,2,'#57528e');b(12,6,2,1,white);A.q.spark(0,20,4,ink);A.q.spark(0,20,3,'#79f2eb');b(0,18,1,2,sun);b(0,21,1,2,'#ffa3bc')}
 if(i===3){B(-13,13,5,17,white);B(-14,10,7,3,r[1]);b(-12,11,4,2,light);P([-15,9,-11,5,-6,9],r[3]);b(-13,17,5,3,r[2]);D(12,29,5,5,wood);o(12,29,4,4,ink);for(let j=0;j<4;j++){let dx=Math.round(Math.cos(j*Math.PI/4)*4),dy=Math.round(Math.sin(j*Math.PI/4)*4);l(12-dx,29-dy,12+dx,29+dy,brass)}o(12,29,1,1,sun);D(0,20,3,3,white);o(0,20,2,2,red);o(0,20,1,1,ink)}
 if(i===4){both(()=>{l(-5,21,4,12,ink,2);l(-5,21,4,12,sun);P([2,11,6,10,8,16,3,14],'#d3cada')});b(-2,20,5,3,red);b(0,20,1,3,sun)}
 if(i===5){for(let x=-11;x<=11;x+=2){b(x,21,2,3,ink);b(x,21,1,3,white)}b(5,14,1,5,sun);o(4,18,1,1,sun)}
 if(i===6){for(let x=-11;x<12;x+=2)b(x,15,1,4,r[1]);B(-5,11,11,9,r[1]);t([-3,12,3,12,-3,18,3,18],white);both(()=>{B(6,24,4,8,r[1]);for(let y=25;y<=31;y+=2)b(6,y,4,1,y===29?sun:white)})}
 if(i===7){both(()=>{P([2,14,9,10,8,6,13,6,10,9,15,10,12,13,16,14,11,16],r[4]);t([3,14,10,9,10,8],r[2]);t([6,14,12,12],r[1]);t([10,20,15,19,17,17],ink,2);l(13,20,16,18,sun);B(12,22,2,4,red);b(13,23,1,2,sun)});D(0,15,2,2,sun)}
 if(i===8){D(1,12,6,6,'#9284ee');for(let [u,v] of [[0,-3],[3,0],[-3,0],[0,3]])o(1+u,12+v,1,1,ink);b(0,11,2,2,'#85fae5');B(-11,19,23,3,ink);for(let j=-10;j<12;j+=4)b(j,20,2,1,white);both(()=>{b(7,24,2,8,'#7a6edf');b(9,24,1,8,'#69dfde')})}
 if(i===9){l(-8,21,5,7,ink,5);l(-7,21,6,7,brass,3);l(-7,20,5,7,sun);for(let j=0;j<4;j++)l(-3+j*3,17-j*3,-1+j*3,18-j*3,white);l(-9,16,-3,22,ink,2);l(-9,16,-3,22,sun);b(-8,20,2,2,wood);B(5,25,7,7,ink);o(8,30,3,2,red);o(8,31,2,1,sun);b(8,28,1,3,sun)}
 if(i===10){both(()=>{P([3,13,6,5,9,7,8,15],'#ffefdb');l(6,10,7,7,'#e4aa9c')});for(let [x,y,a] of [[-10,18,4],[9,18,4],[-5,15,4],[4,15,5],[0,17,6]]){D(x,y,a,4,white);o(x,y+2,a-1,2,r[3])}both(()=>{A.q.ring(3,18,3,2,'#417aaa');b(3,16,2,1,'#417aaa')})}
 if(i===11){B(-12,18,25,3,ink);for(let j=-11;j<12;j+=5)l(j,20,j+2,18,white,2);B(-8,11,8,5,white);b(-7,12,3,3,red);b(-3,12,3,1,ink);b(-3,14,3,1,wood);P([0,13,8,6,9,14,5,16],brass);D(6,12,3,3,sun);A.q.ring(6,12,2,2,wood);b(6,12,1,1,wood);B(-14,29,8,4,white);b(-13,30,6,1,wood);b(-13,32,5,1,wood)}
 if(i===12){B(-12,19,25,2,red);b(7,20,3,9,ink);b(7,20,2,9,red);b(8,27,2,1,sun);B(-5,12,11,6,wood);for(let x=-4;x<=4;x+=2){b(x,12,1,6,ink);b(x,13,1,1,sun);b(x,15+(x%4===0?1:0),1,2,sun)}}
 return A;
}
module.exports={home,names,titles};
