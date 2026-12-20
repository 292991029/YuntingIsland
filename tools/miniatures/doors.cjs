const {grid,ink,white,sun,red,wood,S}=require('./pixel.cjs');
const names=['Hall','Ferry','Acorn'],titles=['星钟会馆','渡口小站','橡果驿舍'];
function door(i,mode='open',night=false){
 const main=i===0,W=main?80:48,cx=W/2,Y=W-5;
 const A=grid(W,W,cx,Y),{q,o,b,l,t,shape:P,disk:D,tile:B,mirror}=A;
 const r=S.roofs[[0,3,6][i]],lit=night?'#fff997':'#a2eff5',shade=night?'#ffac3a':'#3d8795';
 const gold='#e29c43',cedar='#b9643d',cream='#ffe3a0',width=main?29:17;
 function both(fn){fn();mirror();fn();mirror(false)}
 function frame(w,y,h){
 B(-w,y,2*w+1,h,wood);b(-w+1,y,2*w-1,h-2,'#ebb76e');b(0,y,w-1,h-2,'#c58451');
 both(()=>{b(w-3,y,2,h,wood);b(w-3,y,1,h,cedar)});
 b(-w,y+h-3,2*w,2,wood);b(-w,y+h-3,2*w,1,gold);
 }
 function pane(x,y){
 B(x,y,4,6,shade);b(x,y,4,3,lit);b(x+2,y,1,6,wood);b(x-1,y+3,6,1,wood);b(x-1,y+6,6,1,cedar);
 }
 function roof(w,y,top,run){
 for(let j=0;j<run;j++){
 let u=Math.round(top+(w-top)*j/(run-1)),v=y-run+j;
 b(-u-1,v,2*u+3,1,r[0]);b(-u,v,u*2+1,1,r[j%3?3:2]);b(Math.round(u*.4),v,Math.floor(u*.6)+1,1,r[j%3?2:1]);b(-u,v,2,1,r[4]);
 for(let x=-u+4;x<u-3;x+=5)if(j%3===2)b(x,v,1,1,r[2])
 }
 B(-w-1,y,2*w+3,2,r[1]);b(-w,y,2*w+1,1,gold);b(-w,y,w,1,sun);
 }
 if(main){
 both(()=>{B(22,-34,6,23,wood);b(23,-34,4,12,cream);pane(23,-32);P([20,-35,25,-46,30,-35],r[2]);l(25,-43,25,-37,r[4]);b(25,-47,1,2,sun);B(22,-35,6,1,gold)});
 frame(16,-43,20);roof(20,-42,6,11);B(-6,-55,13,2,cedar);b(-5,-55,11,1,sun);
 P([0,-71,5,-63,0,-55,-5,-63],r[3]);P([0,-70,0,-57,-4,-63],r[4]);q.ring(0,-62,11,3,gold,-.32);b(-1,-68,1,5,white);q.spark(9,-66,2,white);
 both(()=>{pane(10,-38);b(9,-40,6,1,wood)});
 D(0,-39,9,9,ink);D(0,-39,8,8,gold);o(0,-39,6,6,white);t([-3,-42,0,-39,4,-41],ink);o(0,-39,1,1,red);
 for(let x of [-5,5]){b(x,-39,1,1,wood);b(0,x-39,1,1,wood)}
 }
 frame(width,main?-21:-17,main?21:17);
 roof(width+3,main?-23:-18,main?18:10,main?8:8);
 if(main){both(()=>{pane(15,-16);pane(21,-16);B(16,-6,9,4,r[1]);b(17,-6,7,1,r[3]);b(20,-19,1,18,wood);B(25,-18,2,16,cedar);b(25,-18,1,16,gold);B(24,-4,4,3,wood);b(24,-4,5,1,sun)})}
 if(i===1){
 B(-13,-31,5,8,white);B(-14,-33,7,3,r[1]);b(-13,-32,5,1,sun);P([-15,-34,-11,-39,-6,-34],red);b(-13,-29,5,2,red);b(-13,-26,5,1,red);
 P([-4,-26,-4,-39,7,-27],cream);l(-2,-35,-2,-29,white);l(-5,-40,-5,-26,wood,2);P([-4,-40,3,-38,-4,-36],red);
 }
 if(i===2){
 P([-6,-26,-8,-33,-1,-34,-1,-30],r[3]);P([0,-26,2,-34,10,-36,8,-30],r[4]);l(0,-27,6,-32,r[1]);
 both(()=>{D(13,-24,4,5,cedar);b(9,-26,9,2,wood);b(12,-30,2,3,wood);b(11,-24,2,2,sun)})
 }
 const u=main?10:7,hi=main?16:12;
 const arch=(x,y,w,z)=>{b(x-w,y,w*2+1,1-y,z);b(x-w+1,y-2,2*w-1,2,z);b(x-w+3,y-3,2*w-5,1,z)};
 if(mode==='mask'){A.buf.fill(0);arch(0,-hi,u,'#ffffff');return A}
 arch(0,-hi-1,u+3,ink);arch(0,-hi-1,u+2,gold);arch(0,-hi,u+1,wood);arch(0,-hi,u,'#191d34');
 both(()=>{let x=u+4;B(x,-12,2,5,wood);b(x,-11,2,3,night?sun:'#fe9750');b(x,-11,2,1,white);b(x-1,-13,4,1,r[1]);b(x,-6,2,1,red)});
 if(mode==='closed'){arch(0,-hi,u,'#924935');for(let x=-u+1;x<=u;x+=3)b(x,-hi,1,hi,cedar);b(0,-hi-2,1,hi+3,ink);both(()=>{b(1,-6,2,2,sun);b(u-2,-hi+2,3,2,ink);b(u-2,-3,3,2,ink)})}
 if(mode==='lip')A.buf.fill(0);
 B(-u-3,1,2*u+7,2,wood);b(-u-3,1,2*u+7,1,'#edc782');b(-u-2,2,2*u+4,1,'#b17758');
 if(mode!=='lip'){D(0,-hi-7,3,3,r[1]);o(0,-hi-7,2,2,white);b(-1,-hi-7,1,1,ink);b(1,-hi-7,1,1,ink)}
 return A;
}
module.exports={door,names,titles};
