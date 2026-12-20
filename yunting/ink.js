/* 画笔只在云汀岛启用。常用的光晕先画到像素片上，按半径与颜色复用。 */
(()=>{
'use strict';
const S=Silicon,Y=Yunting,{R,make,TAU}=S;
const brush=S.painter,cache=new Map();
function glow(r,c){
 const key=r+'/'+c;
 if(!cache.has(key)){
  const g=make(2*r+1,2*r+1),p=brush(g);
  for(const [s,a] of [[1,.085],[.68,.17],[.38,.36],[.18,.56]]){
   g.globalAlpha=a;p.oval(r,r,R(r*s),R(r*s),c)
  }
  if(cache.size>192)cache.clear();
  cache.set(key,g.canvas)
 }
 return cache.get(key)
}
function halo(x,y,r,c,alpha=.48){
 const {g}=this,save=g.globalAlpha;
 if(!alpha||!save)return;
 r=Math.max(2,R(r));g.globalAlpha=save*S.clamp(alpha);
 g.drawImage(glow(r,c),R(x)-r,R(y)-r);g.globalAlpha=save
}
S.painter=(g,seed)=>{
 const p=brush(g,seed);p.halo=halo.bind(p);return p
};
const phase=(t,period,shift=0)=>{const q=t/period+shift;return q-Math.floor(q)};
const sin=(t,period,shift=0)=>Math.sin(phase(t,period,shift)*TAU);
function paintSky(g,sky,...args){
 g.drawImage(sky,...args);
 if(sky.fx)g.drawImage(sky.fx,...args)
}
Object.assign(Y,{phase,sin,paintSky});
})();
