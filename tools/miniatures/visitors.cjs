const {grid,ink,white,sun}=require('./pixel.cjs');
const names=['晨露','麦芽','青禾','小浪','浮沫','松栗','苔团'];
const palette=['52869c 88c7d6 d7faed','b57d46 edb756 ffec9f','3f8870 7ebc79 ddeda1','4969a1 66b3d0 b7ecff','4b8e99 83cfc3 d7ffe6','9b6045 dc8f56 ffe1a1','57733a 8eac55 d1e286'];
function visitor(i){
 const a=grid(24,24,12),{o,b,t,p,l,q}=a,[dark,c,light]=palette[i].split(' ').map(x=>'#'+x);
 for(let s of [-1,1])o(s*3,20,1,1,dark);
 o(0,14,8,7,dark);o(0,13,8,6,c);o(0,12,7,5,light);o(-3,10,2,1,white);o(0,15,7,4,'#fffcde');
 if(i===0){t([0,7,0,4,2,3],dark);o(3,3,1,1,light);b(3,3,1,1,white)}
 if(i===1||i===2||i===6){l(0,8,0,5,dark);o(-2,5,2,1,c);o(2,4,2,1,dark);b(1,3,3,1,light)}
 if(i===3){b(-5,7,11,2,'#fbefc9');b(-6,8,13,1,dark);b(0,6,1,2,sun)}
 if(i===4){o(-3,7,2,2,c);o(-2,6,1,1,white);o(2,5,1,1,white)}
 if(i===5){o(0,8,6,2,dark);o(0,6,4,2,c);l(-1,4,0,3,dark);b(-2,5,2,1,light)}
 for(let s of [-1,1]){b(s*3-1,13,2,3,ink);b(s*3-1,13,1,1,'#e0fcff');b(s*5-1,16,2,1,'#fa947e');o(s*8,17,1,1,c)}
 b(-1,17,2,1,'#a04d48');a.edge();return a
}
module.exports={names,visitor};
