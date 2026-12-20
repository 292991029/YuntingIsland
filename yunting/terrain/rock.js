/* 露出在云下的断面。岩石深度和边缘由整个地形向量连续求和，
   藏在夹层里的冰、矿脉、书页或树根逐片显露出来。 */
(()=>{
'use strict';
const Y=Yunting,T=Y.terrain,S=Silicon,{color,clamp,R,F,TAU,hash}=S;
const skyInk='#182040';
const swatches=[
 // 岩芯、岩面、亮棱、苔边、低地、台地、高地、路心、深水、水色、浪花
 ['#15264a','#295279','#5890a6','#68b7bc','#3c838a','#55959b','#83c2b3','#d0ddbe','#184b72','#41acce','#aff7e2'],
 ['#1a1d37','#40405e','#73627a','#b78066','#595070','#786680','#938595','#e9c793','#143955','#397d96','#98dbc9'],
 ['#492645','#865054','#c48274','#e5b278','#819358','#97a061','#b0ab77','#f5cc92','#265273','#559ca9','#efdcc2'],
 ['#192848','#365271','#6896a5','#a3cab6','#397d70','#51a284','#87b695','#d9b583','#0c496a','#328eb2','#91e2ec'],
 ['#181840','#39316c','#705aa2','#9982d1','#474579','#615c96','#716cad','#c4a0cd','#232357','#5b63c3','#c097e3'],
 ['#242146','#513f64','#906077','#eaa877','#785071','#a06471','#c47e76','#ffdb98','#264a72','#548ca7','#b8e8d6'],
 ['#182947','#2b514d','#567553','#8fbd54','#376a54','#519355','#81b759','#d8bc7d','#144868','#368e96','#a2dbb5'],
 ['#232243','#454967','#71637f','#83a96b','#45695c','#6e8c6b','#81ab77','#d0bc91','#1e4764','#388fa6','#98d8cd']
];
function palette(z){
 const v=z.memory.land;
 return swatches[0].map((_,j)=>{
  const a=j>=8?z.memory.water:v;
  const channel=u=>R(T.sum(a,k=>parseInt(swatches[k][j].slice(u,u+2),16))).toString(16).padStart(2,'0');
  return '#'+channel(1)+channel(3)+channel(5)
 })
}
function cliff(p,z){
 const {g,box,line,poly,path,oval,ri,rd}=p,C=z.colors;
 let [low,mid,glint,lip]=C;
 const bottom=z.bottom=new Int16Array(640);
 const K=z.memory.land,shadow=color(low,'#10142d',.36);
 let cut=[low,color(low,mid,.32),color(low,mid,.69),mid,color(mid,glint,.48),glint];
 let matte=color(low,mid,.52),gleam=color(glint,lip,.36),ribbon=color(lip,'#fae2bd',.35);
 const local=swatches.map(([a,b,c,d])=>[a,b,c,d,[a,color(a,b,.32),color(a,b,.69),b,color(b,c,.48),c],color(a,b,.52),color(c,d,.36),color(d,'#fae2bd',.35)]);
 const [fx,,fr]=z.falls;
 // 岛基上方的坡度与岩柱下方的切口独立。几何使用同一条实测岸线。
 for(let u=8,index=0;u<=632;index++){
  const w=ri(13,29),ridge=ri(4,w-3),seed=ri(-10,5);
  for(let i=0;i<w&&i+u<=632;i++){
   const x=u+i,y=z.s[x],f=1-Math.abs(320-x)/320;
   const across=R(.21*(x%75)),bow=Math.max(.22,Math.sin(Math.PI*(x-5)/630));
   const blade=1-Math.abs(i-w*.5)/(w*.5),step=x%28;
   const style=z.district(x);
   if(z.field)[low,mid,glint,lip,cut,matte,gleam,ribbon]=local[style];
   const h=clamp(R(T.effect(z.field?z.field.slice(x,330):K,[
    16+f*62+blade*32+seed*1.6,30+F(f*4)*10+(index%3===0?4:0),
    23+bow*26+(x<310?4:0),21+f*31+15*Math.cos((x-130)/43)+seed,
    19+f*55+24*Math.sin(x*.07)+seed,29+f*49+10*Math.cos(x*.13)+seed,
    25+73*f+seed+5*Math.sin(x*.09),17+85*f+seed+8*Math.sin(x*.1)
   ])),12,Math.min(461-y,(y-z.n[x])*.8+9));
   bottom[x]=y+h;
   const face=clamp((i<ridge?2:1)+(x>315?1:0)+(index%5===2?1:0),1,4);
   const band=(v,b,c)=>{const end=Math.min(h,b);if(end>v)box(x,y+v,1,end-v,c)};
   band(0,h,shadow);band(0,h-3,cut[face-1]);band(0,h*.66,cut[face]);
   const j=R(4*Math.sin(x*.038)+2*Math.sin(x*.17)+2);
   band(6,16+j,cut[face+1]);band(18+j,22+j,low);band(31+j,34+j,cut[face+1]);
   if(i===ridge)band(3,h-6,cut[face+1]);
   if(rd()<.26)band(14+j,ri(20,49),cut[face-1]);
   if(style===0){
    const seam=R(h*(i<ridge?.31+.4*i/ridge:.71-.61*(i-ridge)/(w-ridge)));
    band(5,seam,cut[face+1]);band(seam,seam+2,glint);
    if(i===0||i===ridge)band(7,h*.84,'#77d8dc');
    if(i%9===0)band(8,10+j,'#aef3d3')
   }else if(style===1){
    const pillar=x%36;
    for(const t of [9,26,44]){
     band(t,t+5,low);band(t+1,t+3,glint);if(pillar===2||pillar===3)band(t+1,t+3,lip)
    }
    if(pillar<8){band(1,h-5,shadow);if(pillar>0&&pillar<6)band(4,h-6,pillar<3?gleam:mid)}
    else if(step>10&&step<17)band(17,21,index%2===0?'#d08144':low)
   }else if(style===2){
    // 合页、纸芯、书口和装帧线。
    band(2,h-2,'#633243');band(6,h-8,'#d7a77c');
    for(let t=8;t<h-8;t+=4){
     band(t,t+1,'#9a6055');band(t+1,t+2,'#e5ba92')
    }
    if(x%90<8){band(1,h-3,'#9c414d');if(x%90<2)band(3,h-5,'#eea45b')}
    if(Math.abs(x-fx)<27)band(0,h,Math.abs(x-fx)%7<2?'#693340':'#924c54');
    band(h-7,h-4,'#be6553')
   }else if(style===3){
    const post=x%31;
    if(post<6)band(3,h,post===1?'#ce9864':'#51344a');
    band(5,8,'#865344');band(6,7,'#edba74');band(16,18,'#314261')
   }else if(style===4){
    const j=x%11,h0=R(h*(.79+.21*Math.sin(x*.19)));
    band(6,h0,j<2?low:j<5?glint:mid);band(h0-5,h0-2,j<2?low:lip);
    if(j===3)band(10,h0-9,'#b494ce');
    if(j===6)band(h0+3,h0+6,'#ffc885')
   }else if(style===5){
    band(0,14+j,x%28<14?'#ac4248':'#e1aa68');
    band(14+j,17+j,low);band(16+j,18+j,'#e6ad58');
    if(step<4)band(22,h,step===0?glint:low)
   }else if(style===6){
    band(0,ri(7,12)+j,'#28594c');band(1,ri(4,9),'#548f53');band(0,3,'#87bf56')
   }
   band(-1,3,matte);band(-2,1,lip);
   if(ri(0,5)===0)band(-2,0,ribbon)
  }
  u+=w
 }
 // 岩尖与藤根由本地地层决定，叠在同一列断面上。
 for(let i=0,x=26;x<618;i++,x+=ri(13,24)){
  const k=z.district(x),y=z.s[x]+1,b=bottom[x],f=ri(4,12);
  if(z.field)[low,mid,glint,lip]=local[k];
  if(Math.abs(x-fx)<fr+10)continue;
  if(k===0){
   g.save();g.translate(x,b-7);g.scale(1,-1);Y.gem(p,0,0,Math.min(f*2,479-b),i%2);g.restore();
   if(i%3===0){poly([x+4,b+16,x+10,b+11,x+12,b+14,x+7,b+25],mid);line(x+5,b+16,x+7,b+21,glint)}
  }else if(k===1&&i%(z.field?6:3)===0){
   S.cog(p,x,y+17,9,0);S.cog(p,x+12,y+23,5,.5);
   line(x-4,y+5,x+7,y+5,'#de9156',2)
  }else if(k===2&&i%4===0){
   const v=b+ri(11,22);
   poly([x-6,y+1,x+5,y+1,x+5,v,x,v-5,x-6,v],i%8?'#bb4952':'#276671');line(x-4,y+1,x-4,v-5,'#ffbf78')
  }else if(k===3){
   line(x-9,y-2,x+7,y+17,low,3);line(x-8,y-2,x+8,y+16,'#a87550')
  }else if(k===4){
   if(i%3)continue;
   line(x,b-10,x,b+4,'#e3ae71');oval(x,b+6,2,3,'#ffb56c');box(x-1,b+5,2,2,'#fff2b8')
  }else if(k===5){
   if(i%2)continue;
   line(x-4,y+18,x+7,y+18,skyInk);poly([x-4,y+19,x+7,y+19,x+1,y+31],i%4?'#e5805a':'#ffd789')
  }else if(k===6||k===7){
   const long=k===6?ri(26,55):ri(13,24);
   for(let j=-1;j<=1;j++){
    let u=x+4*j,v=y;
    for(let n=0;n<long;n+=4){
     let c=x+R(j*(4+n*.21)+6*Math.sin(n*.14+x));
     line(u,v,c,y+n,low,4);line(u+1,v,c+1,y+n,'#785438',2);line(u+1,v,c+1,y+n,'#a77548');
     u=c;v=y+n;if(n%12===0)oval(u,v,4,2,n>23?'#34715c':'#6ea34f')
    }
   }
  }
 }
}
Object.assign(T,{palette,cliff,swatches});
})();
