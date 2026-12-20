/* 只读岛历。坐标、接力、对话轮次都可在任意一帧倒放。 */
(()=>{
'use strict';
const Y=Yunting,S=Silicon,T=Y.terrain,F=Y.friends,{ramp,between}=Y,{go,pulse,span}=Y.porch,{clamp}=S;
const xy=([x,y])=>({x,y}),pi=Math.PI;
function invite(f,w,prefs){
 if(prefs.friends===0||prefs.outings===0||prefs.alone||prefs.rehearsal)return;
 const q=F.today(w,f.slot);
 if(!q||q.level>(prefs.friends??2)||prefs.outings===1&&q.level>1)return;
 if(q.who.some(i=>i===f.e.a||i===f.e.b||f.homes[i].work||f.homes[i].abroad||f.homes[i].nap))return;
 return q
}
function hill(p,lo,hi){return p<=.5?T.pace(ramp(p,lo,hi)):T.pace(ramp(1-p,lo,hi))}
function sitting(lot,m,p){
 const {walk,pet,b,start,arrive}=m,g=Math.min(p,1-p),u=hill(p,start,arrive);
 const step=walk.sample(u),dist=walk.length*u;
 const at=clamp((g-start)*1/Math.min(.022,(arrive-start)*.22));
 const arriveNow=go(g,arrive-.034,arrive);
 const stand=go(dist,0,18);
 const stride=dist;
 // 短巷缩短步程，不从门口瞬移到桌前。落座时双脚收在小凳旁。
 let pal;
 if(pet){
  const outside=go(g,Math.max(.0001,start-.027),start+.018);
  const follow=Math.max(0,dist-42),target=dist*Math.min(1,pet.length/walk.length);
  const trace=clamp((follow+(target-follow)*go(dist,walk.length*.56,walk.length))/pet.length);
  pal={...pet.sample(trace),mix:outside,step:outside>0&&outside<1||trace>0&&trace<.999,settle:arriveNow}
 }
 return {...step,b,appear:go(at,0,.91),door:span(g,start-.012,arrive,.016)*(1-go(dist,7,35)),
  walking:u>.001&&u<.999,walk:stand,come:u,leave:0,stride,sit:arriveNow,travel:u,partner:pal,
  scale:1-(1-lot.inner*(.78+.22*lot.k))*go(dist,0,34)}
}
function roaming(lot,m,p){
 const {path,duo,lo,hi,len}=lot,{j,b}=m,reverse=j===1;
 const g=Math.min(p,1-p),door=span(g,.012,.147,.026);
 const open=go(g,.028,.092),home=xy(b.porch),outside=go(g,.002,.075);
 const n=duo?lot.unit:1,sep=19*n/len;
 const meet=lo+(reverse?sep:-sep),catchUp=hi+(reverse?sep:-sep);
 const start=reverse?1:0;
 function dist(pet){
  const gap=(reverse?1:-1)*(pet?26*n:0)/len;
  const a=meet+gap,far=catchUp+gap;
  if(!duo){
   // 前行时小dot领路，回程时它回头找主人。
   const lag=pet?-.016:.015;
   return (hi+(pet?20/len:-15/len))*hill(p,.1+lag,.426+lag)
  }
  if(p<.24)return start+(a-start)*T.pace(ramp(p,.092+(pet?.012:0),.24));
  if(p<.70)return a+(far-a)*T.pace(ramp(p,.255,.662));
  return far+(start-far)*T.pace(ramp(p,.714,.908-(pet?.014:0)))
 }
 const u=clamp(dist(false)),v=clamp(dist(true));
 const walk=path.sample(u),pal=path.sample(v);
 const sit=duo?span(p,.65,.73,.03):go(g,.421,.469);
 const step=g<.092?open>.005&&open<.997:duo?p<.24||p>.255&&p<.662||p>.714:g>.114&&g<.443;
 const approach=between(b,home,open),location=g<.092?approach:walk;
 return {...location,b,appear:go(g,.023,.061),door,walking:step,walk:open,come:open,leave:0,
  stride:open*19+Math.abs(start-u)*len,sit:0,travel:u,scale:1-(1-lot.inner)*open,
  partner:{...pal,mix:outside,step:outside<1||step,settle:sit}}
}
function tone(q,p,lot){
 const a=lot.duo?.236:q.kind==='walk'?.335:.383,b=lot.duo?.731:q.kind==='walk'?.665:.617;
 const t=ramp(p,a,b),round=Math.min(3,Math.floor(t*4)),u=t*4-round;
 const order=q.who.length===3?[0,1,2,0]:[0,1,2,3];
 const lead=order[round]%q.who.length;
 const active=span(u,0,1,.135);
 const wait=span(p,a-.018,b+.016,.022);
 return {t,round,u,lead,active,wait,speaker:q.who[lead],text:F.lines(q)[round]}
}
function stage(w,f,prefs={}){
 const q=invite(f,w,prefs);
 if(!q)return;
 const z=T.activate(w),lot=F.routes(z,q);
 if(!lot)return;
 const p=f.part,roam=!!lot.path,say=tone(q,p,lot);
 const home=q.kind==='visit',mood=q.promise?'回请':q.bond>=3?'熟人':'相约';
 const team=[],pals=[];
 const s=f.social={q,lot,team,pals,say,roam,mood,home,chairs:!roam&&q.who.length>2};
 const actor=q.who[say.lead],dialog=F.lines(q);
 const k=F.labels[q.kind],centre=roam?null:{x:lot.x,y:lot.y};
 f.hosts??=[];
 for(const member of lot.members){
  const {who:i,j,b}=member,a=f.homes[i],at=roam?roaming(lot,member,p):sitting(lot,member,p);
  const {x,y,appear,walk,door,partner}=at;
  const talking=actor===i&&say.wait>.1;
  const trait=F.traits[i],turn=talking?say.active:0;
  const look=centre||partner,d=x<look.x?-1:1;
  const first=talking?pulse(say.u,.09,.58):0,reply=!talking?pulse(say.u,.56,.93)*say.wait:0;
  const wave=clamp((pulse(p,.302+.012*j,.38+.012*j)+pulse(p,.625-.009*j,.696-.009*j))*(.74+.26*trait.bold)+first*trait.bold);
  const reach=clamp(.50*turn+say.wait*(q.kind==='visit'?.81:.3)*pulse(say.t,.29,.66));
  const nod=clamp(reply+first*.46+.15*say.wait*Math.sin(9*pi*say.t+i));
  const phase=appear<.005?'door':say.wait>.04?(talking?'talk':'listen'):p<.5?'out':'back';
  const action=phase==='talk'?dialog[say.round]:phase==='listen'?'在听'+F.call(actor)+'说话':p<.5?k:'沿原路回家';
  const h={...at,role:'friend',phase,home:i,i,d,face:-d,look,wave,reach,nod,
   tip:turn*(.5+.5*Math.cos(pi*say.u))*trait.bold,hand:{x:x-10*d,y:y-12},progress:p,
   material:trait.prop,stance:{door},meeting:say.wait,cue:{id:'friend',action},buddy:j};
  team.push(h);
  if(appear>.001)f.hosts.push(h);
  if(partner){
   pals.push(a);
   const r=partner.mix;
   if(r>0){
    // 替换原来的那一只。门口不留复制品，家里另一位出门时也不重复登记。
    if(a.porch){f.acts=f.acts?.filter(item=>item!==a.porch);delete a.porch}
    const pt=between(a,partner,r);
    Object.assign(a,pt,{abroad:true,packed:true,rest:false,nap:false,doing:false,stepping:partner.step,
     buddy:i,task:'和 '+F.call(i)+(roam?' 去散步':' 去见朋友'),bob:0});
    if(!partner.step&&say.wait>0){
     a.bob=-say.wait*pulse(say.u,.34,.77)*(j===say.round%2?4:.7)
    }
   }
  }
 }
 s.at=centre||team.reduce((v,h)=>({x:v.x+h.x/team.length,y:v.y+h.y/team.length}),{x:0,y:0});
 if(q.theme===3)for(const h of [...team,...pals]){
  const distance=Math.hypot(h.x-lot.x,h.y-lot.y);
  const fire=span(p,.322,.678,.05)*go(distance,65,22);
  if(fire>.03)h.fire={dir:Math.sign(lot.x-h.x)||1,gain:fire,low:h.y>lot.y+10}
 }
 s.visible=team.filter(h=>h.appear>.12);
 if(!s.visible.length)return;
 const active=team[say.lead],target=team[(say.lead+1)%team.length];
 for(const h of team){
  const pal=f.homes[h.i],t=h===active?target:active;
  const see=t!==h&&say.wait>.04?t:h.partner?pal:centre;
  h.look=see??s.at;
  h.d=see?.x>h.x?-1:1;h.face=-h.d;
  h.hand={x:h.x-11*h.scale*h.d,y:h.y-(12+h.wave*4)*h.scale};
 }
 s.heading=q.promise?'还记得第 '+q.promise.day+' 天吗':s.chairs?F.gatherings[q.theme][0]:k;
}
Object.assign(F,{invite,stage,sitting,roaming,tone});
})();
