/* 小dot的信物。和云台的大机械分开画，纸鸟送的是成品。
 * 24×24 实心像素，轮廓只在首次生成时加一次。 */
(() => {
'use strict';
const S=Silicon,cache=new Map();
function present(id){
  if(cache.has(id))return cache.get(id);
  const g=S.make(24,24),{box,line,poly,oval,ring,path,spark}=S.painter(g);
  const ink='#262236',red='#b64742',salmon='#ec7754',pink='#f9a6a5',bronze='#a65934',honey='#eb9b45',gold='#f4bf64',
    cream='#fff0bc',white='#fffbe5',mid='#469885',leaf='#a4ce70',sky='#86d0cd',blue='#396783',indigo='#474664';
  const wheel=(x,y)=>{oval(x,y,3,3,ink);oval(x,y,2,2,bronze);oval(x,y,1,1,gold);box(x,y,1,1,cream)};
  const flower=(x,y,c)=>{oval(x-2,y,1,1,c);oval(x+2,y,1,1,c);oval(x,y-2,1,1,c);oval(x,y+2,1,1,c);oval(x,y,1,1,honey);box(x,y,1,1,cream)};
  switch(id){
    case 'sun':
      oval(11,14,6,7,bronze);oval(11,13,6,6,honey);oval(10,12,4,4,gold);
      poly([8,7,5,3,11,4,13,8],mid);poly([12,8,14,4,20,3,18,6],leaf);
      path([10,17,12,15,13,10],cream,2);spark(4,8,2,white);spark(19,18,2,cream);break;
    case 'prism':
      oval(12,12,9,9,blue);oval(12,11,8,8,mid);oval(12,10,7,6,sky);
      poly([5,14,10,15,18,6,16,12,11,17],pink);
      path([6,12,6,9,10,5,13,5],white,2);spark(16,12,3,cream);box(9,17,4,1,sky);break;
    case 'theatre':
      box(2,5,20,15,red);box(3,6,18,12,cream);box(2,11,2,3,ink);box(20,11,2,3,ink);
      for(const x of [5,18])for(let y=6;y<18;y+=3)box(x,y,1,2,salmon);
      box(7,11,10,4,indigo);poly([7,12,7,8,11,11,14,11,17,8,17,13,15,16,9,16,7,14],ink);
      box(9,12,1,2,white);box(14,12,1,2,white);break;
    case 'cart':
      line(2,6,5,16,bronze,2);
      for(const x of [8,13,18]){oval(x,9,3,4,honey);oval(x-1,8,2,3,gold);box(x,7,1,2,bronze);box(x-2,9,1,1,bronze)}
      box(5,10,16,7,mid);box(4,10,18,2,cream);box(7,12,13,2,sky);wheel(8,18);wheel(18,18);break;
    case 'oven':
      oval(11,13,9,7,bronze);oval(11,11,9,7,honey);oval(10,10,8,6,gold);
      for(let j=0;j<3;j++){line(5+j*5,8,7+j*5,12,bronze,2);line(6+j*5,8,8+j*5,12,cream)}
      oval(13,17,5,5,ink);oval(13,17,4,4,honey);oval(12,16,3,3,gold);line(10,17,16,17,bronze);line(13,17,13,20,bronze);spark(12,15,1,white);break;
    case 'crane':
      box(2,18,13,3,bronze);box(2,18,13,1,gold);
      line(4,17,7,8,bronze,2);line(11,17,8,8,bronze,2);line(8,7,18,5,honey,2);
      oval(7,7,4,4,red);ring(7,7,3,3,gold);oval(7,7,1,1,cream);
      line(7,7,3,11,ink);oval(3,11,1,1,sky);oval(18,5,2,2,sky);box(18,5,1,1,white);
      line(19,7,19,13,cream);path([19,14,20,16,18,18,16,18,15,16],gold,2);break;
    case 'book':
      poly([2,6,5,5,12,7,19,5,22,6,22,19,17,18,12,20,7,18,2,19],bronze);
      poly([2,5,6,4,12,6,18,4,22,5,22,17,18,16,12,18,6,16,2,17],cream);
      line(12,6,12,17,red);box(9,5,2,6,salmon);
      for(let y=8;y<16;y+=3){line(4,y,8,y+1,bronze);line(14,y+1,19,y,blue)}
      box(14,14,6,2,cream);break;
    case 'post':
      box(2,5,20,15,bronze);box(2,5,20,13,cream);box(15,6,6,6,white);box(16,7,4,4,mid);
      box(4,12,7,1,red);box(4,15,5,1,red);line(13,8,13,15,honey);spark(6,8,2,salmon);break;
    case 'print':
      oval(10,7,6,4,honey);oval(9,6,4,2,gold);box(7,9,6,7,bronze);box(8,9,2,6,gold);
      box(3,14,15,6,red);box(3,14,15,2,salmon);oval(17,16,5,5,ink);oval(17,16,4,4,cream);
      oval(17,17,2,1,red);for(let j of [-1,0,1])box(17+2*j,13+Math.abs(j),1,2,red);break;
    case 'boat':
      poly([2,13,22,13,18,20,6,20],cream);poly([2,13,18,19,5,18],salmon);
      line(12,3,12,14,bronze);poly([11,3,5,12,11,12],white);poly([13,3,20,12,13,12],sky);
      box(8,2,5,2,red);line(4,20,18,20,blue);break;
    case 'kite':
      path([9,16,14,19,20,15,15,9],gold);
      poly([2,8,13,4,18,16,7,21],bronze);poly([3,10,12,6,16,14,7,19],cream);
      line(3,9,12,5,salmon,2);line(7,18,16,14,salmon,2);
      for(const v of [11,14,17])line(v===11?5:7,v,13+(v===11?0:2),v-4,honey);
      flower(17,6,pink);break;
    case 'scope':
      box(3,3,18,18,gold);box(4,4,16,16,indigo);path([6,9,10,15,15,8,18,11],sky);
      spark(6,9,2,white);spark(15,8,3,cream);spark(10,15,2,gold);box(18,11,1,1,white);box(16,16,1,1,gold);break;
    case 'organ':
      line(4,17,17,7,bronze,5);line(4,16,17,6,gold,4);
      for(let j=0;j<3;j++)box(9+3*j,15-2*j,2,2,ink);
      poly([13,5,16,3,22,11,19,13],salmon);line(15,4,21,11,cream);
      path([4,9,4,4,9,3,9,5],sky,2);oval(4,10,2,1,sky);break;
    case 'drum':
      line(5,19,17,6,bronze,2);line(6,18,18,5,gold);
      line(17,19,5,6,bronze,2);line(18,18,6,5,cream);
      for(let i of [-1,1]){oval(12+i*6,6,4,4,i===1?red:mid);oval(11+i*6,5,2,2,i===1?salmon:sky);box(10+i*6,5,2,1,white)}break;
    case 'chime':
      path([4,7,11,2,19,7],cream);box(3,7,18,2,bronze);
      for(let j=0;j<5;j++){
        const x=j*4+3,h=10-Math.abs(j-2)*2;
        box(x+1,9,1,2,cream);box(x,11,3,h,j%2?sky:gold);box(x,11,1,h,cream);box(x,10+h,3,1,bronze);
      }break;
    case 'balloon':
      oval(12,11,8,8,red);oval(11,10,6,7,salmon);oval(11,10,3,7,gold);
      box(8,2,8,3,bronze);box(9,3,6,1,gold);box(8,17,8,2,bronze);box(11,19,2,3,gold);
      path([7,10,8,11,9,10],ink);path([14,10,15,11,16,10],ink);line(11,13,13,13,red);break;
    case 'puppet':
      poly([3,3,9,7,15,7,21,3,21,14,16,20,8,20,3,14],cream);
      poly([5,6,9,10,5,10],salmon);poly([19,6,15,10,19,10],salmon);
      path([6,12,8,14,10,12],red,2);path([14,12,16,14,18,12],red,2);
      box(11,15,2,1,ink);box(12,16,1,2,bronze);break;
    case 'race':
      box(3,10,19,7,red);box(3,10,19,2,salmon);box(6,5,10,6,bronze);box(7,6,8,4,sky);box(8,6,2,4,cream);
      line(17,10,17,2,ink);poly([18,2,23,4,18,6],salmon);wheel(7,17);wheel(18,17);break;
    case 'sprout':
      box(6,16,12,5,bronze);box(5,14,14,3,salmon);box(6,14,12,1,gold);
      line(11,13,13,6,mid,2);oval(8,11,4,2,leaf);oval(16,10,3,2,mid);flower(12,6,white);break;
    case 'honey':
      box(5,8,14,12,honey);box(6,5,12,16,honey);box(8,7,9,12,gold);box(5,3,14,4,red);
      box(6,4,12,1,salmon);box(5,11,14,6,cream);oval(12,14,2,2,bronze);line(7,8,7,10,white);break;
    case 'pond':
      oval(12,14,10,6,blue);oval(11,12,9,5,mid);oval(8,11,5,3,leaf);oval(15,10,5,4,leaf);
      spark(14,7,3,white);spark(6,12,2,cream);spark(17,14,2,gold);break;
    default:return S.itemArt(id,.33);
  }
  const img=g.getImageData(0,0,24,24).data;
  for(let y=0;y<24;y++)for(let x=0;x<24;x++){
    const v=(y*24+x)*4+3;
    if(!img[v]&&((x&&img[v-4])||(x<23&&img[v+4])||img[v+96]||img[v-96]))box(x,y,1,1,ink);
  }
  cache.set(id,g.canvas);return g.canvas;
}
S.present=present;
})();
