(() => {
'use strict';
const S=Silicon,{R,F,TAU,make,painter,color}=S;
const W=576,H=394;
const lots=[[161,218],[454,179],[97,165],[170,123],[380,219],[251,148]];
const homes=[[133,139],[201,152],[136,182],[198,198],[286,114],[378,142],[425,126],[386,171],[432,201],[308,244],[265,250],[346,253],[103,211],[196,240],[462,228],[506,192],[452,146],[58,198],[332,250],[271,217]];
const shore=[24,162,58,140,70,124,105,114,127,93,168,90,196,69,260,67,293,79,322,74,361,69,394,85,427,90,451,109,481,113,504,138,538,150,543,169,553,191,516,212,488,222,477,238,443,249,411,251,394,267,359,269,319,281,275,284,244,271,214,267,191,273,157,267,134,260,104,244,82,243,69,221,40,209,22,185];
const river=[[318,83,10],[312,95,14],[319,105,14],[340,113,10],[348,127,8],[338,146,10],[312,160,11],[313,184,9],[300,201,10],[277,210,12],[257,217,11],[240,234,9],[225,254,14],[215,266,13]];
const gates=[[161,226],[452,186],[103,173],[175,130],[386,226],[250,156]];
const roads=[
 [[103,173],[137,157],[158,159],[175,130],[203,128],[209,148],[231,159],[250,156],[279,143],[281,125],[294,122],[314,131],[378,131],[433,145],[452,186],[429,211],[386,226],[330,213],[315,193],[266,188],[250,156]],
 [[103,173],[127,197],[161,226],[194,218],[224,234],[267,245],[301,227],[330,213]],
 [[127,197],[156,180],[209,190],[229,176],[231,159]],
 [[209,190],[218,212],[194,218]],[[229,176],[266,188]],[[315,193],[360,168],[405,184],[452,186]],[[378,131],[360,168]],[[361,230],[330,213],[321,248],[287,245],[267,245]],[[103,173],[90,191],[113,217],[161,226]],
 [[405,184],[386,226]],[[158,159],[156,180]],[[231,159],[211,173],[193,166],[158,159]]
];
const bridges=[[345,131,0],[311,192,.10],[234,237,.24]];
const crossing=y=>{
  let u=0;while(u<river.length-2&&river[u+1][1]<y)u++;
  const a=river[u],b=river[u+1],k=S.clamp((y-a[1])/(b[1]-a[1]));
  return [R(a[0]+(b[0]-a[0])*k),R(a[2]+(b[2]-a[2])*k)];
};
function crystal(p,x,y,h,pal=0){
  const {poly,line,box,halo}=p;
  const a=[['#29578c','#2a9eb5','#54eae2','#d0fff4'],['#553a8f','#8762f0','#d79aff','#ffeaff'],['#ad4a52','#f58856','#ffda76','#fff6cc']][pal];
  const w=Math.max(2,R(h*.24));
  poly([x-w,y-1,x-w-1,y-h*.62,x,y-h,x+w,y-h*.7,x+w-1,y-1,x,y+1],a[0]);
  poly([x-w+1,y-1,x-w,y-h*.62,x,y-h,x+1,y-1],a[2]);
  poly([x+1,y-h*.61,x+w,y-h*.7,x+w-1,y-1,x,y+1],a[1]);
  line(x-w,y-h*.62,x,y-h,a[3]);line(x,y-h,x+w-1,y-h*.69,a[2]);
  line(x,y-h,x,y-h*.54,a[3]);box(x-w+1,y-h*.62,w,1,a[3]);
}
function trunk(p,x,y,h,kind=0,fall=0){
  const {rd,ri,box,oval,poly,line,pick}=p;
  const pine=kind===0;
  const shades=[
    ['#133e4a','#185252','#197064','#33915b','#79b95b','#c5dd75'],
    ['#224647','#24644e','#3b894f','#70a84b','#abd35b','#e3e979'],
    ['#64384d','#963d46','#cb573c','#e87e39','#ffb14a','#ffe482'],
    ['#402e5c','#823f6a','#b9547b','#ea7792','#ffadaa','#ffe0bc'],
    ['#173d4d','#17545b','#247779','#36a493','#66cfb3','#c2f2c9'],
    ['#59405b','#775780','#9974b6','#b995e1','#e1b6eb','#ffe7e0']
  ][pine?(fall?4:0):kind];
  oval(x+1,y,Math.max(3,h*.36),h*.11,'#0f384483');
  box(x-1,y-h*.54,3,h*.55,'#44333a');box(x-1,y-h*.33,1,h*.26,'#966349');
  line(x-1,y-2,x-3,y,'#4c3937');
  if(pine){
    for(let i=0;i<4;i++){
      const w=R(h*(.26-.045*i)),b=y-R(h*(.15+.163*i)),a=b-R(h*.38);
      for(let u=-w;u<=w;u++){
        let low=b-ri(0,2)-Math.abs(u)*.14,high=R(a+(b-a-1)*Math.abs(u)/(w+.4));
        box(x+u,high,1,Math.max(1,low-high+1),shades[u<0?2:0]);
        box(x+u,high,1,R((low-high)*.53)+1,shades[u<1?3:1]);
        if(rd()<.69)box(x+u,high,1,ri(1,3),shades[u<1?4:2]);
      }
    }
    box(x,y-h-1,1,2,shades[5]);
  }else{
    const r=h*.34;
    for(let k=0;k<12;k++){
      let t=k/11,a=x+ri(-r*.8,r*.8)*(1-t*.69),b=y-h*.34-t*h*.45,m=r*(.39+rd()*.48);
      oval(a,b,m+1,m*.9+1,shades[0]);oval(a,b-1,m,m*.9,shades[1]);
      oval(a-1,b-m*.3,m*.91,m*.7,shades[2+(t>.49?1:0)]);
      oval(a-m*.29,b-m*.65,m*.55,m*.44,shades[3+(t>.63?1:0)]);
      for(let j=0;j<4;j++)box(a+ri(-m*.7,m*.39),b-ri(1,m),ri(1,3),ri(1,2),pick(shades.slice(t>.55?3:1)));
    }
  }
}
function edge(poly,x){
  let Y=[];
  for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2){
    const a=poly[i],b=poly[j];
    if((a<=x&&x<b)||(b<=x&&x<a))Y.push(R(poly[i+1]+(x-a)*(poly[j+1]-poly[i+1])/(b-a)));
  }
  return Math.max(...Y);
}
Object.assign(S,{W,H,lots,homes,shore,river,gates,roads,bridges,crossing,crystal,trunk});
function cliffs(p,k){
  const {g,ri,rd,pick,box,poly,oval,line,halo}=p;
  // 每列有向光的断面和背光的玄武岩柱
  for(let layer=0;layer<3;layer++){
    for(let x=23+layer*2;x<552;){
      const w=Math.min(552-x,ri(8,25)-layer*2),y=edge(shore,x+w/2);
      const density=Math.max(.02,1-Math.abs((x-284)/271)**1.45);
      const h=R((48+ri(-12,23)+Math.cos(x*.083)*9)*density**.55*(1-layer*.29))+ri(0,14)+4;
      let shade=pick([
      ['#252841','#303451','#434865','#67506b','#975e68'],
      ['#1d2c46','#293a57','#3d496b','#725775','#ad746c'],
      ['#1b293f','#363550','#544261','#865869','#ae7264'],
      ['#202742','#2b3756','#44496e','#665875','#997271']
      ]);
      shade=shade.map((c,i)=>color(c,S.landscapes[k].dark,i<2 ? 0.24:.48));
      const axis=ri(2,Math.max(2,w*.59)),down=ri(0,6);
      for(let j=0;j<w;j++){
        const t=R(y+h-Math.max(0,axis-j)*.69-Math.max(0,j-axis)*.43);
        const c=j<axis?2:0;
        const upper=Math.max(y-17,edge(shore,x+j)-13);
        box(x+j,upper,1,t-upper,shade[c]);
        if(j<axis)box(x+j,y+2,1,h*.4,shade[3]);
        if(rd()<.22)box(x+j,y+down,1,h*rd(),shade[c+1]);
        box(x+j,t-2,1,2,shade[0]);
        if(j===0)box(x+j,y-8,1,h*rd()+5,shade[4]);
        if(j===axis)box(x+j,y-6,1,h*.75,shade[1]);
      }
      for(let j=0;j<9;j++){
        let xx=ri(0,w-1),yy=y+ri(1,h*.73);
        box(x+xx,yy,Math.min(w-xx,ri(1,4)),ri(1,5),shade[xx<axis?ri(1,3):ri(0,1)]);
      }
      if(layer===0&&rd()<.5){
        let sx=x+ri(0,w),sy=y+h+ri(7,22);
        oval(sx,sy,ri(1,4),ri(2,5),shade[1]);box(sx-1,sy-2,2,2,shade[3]);
      }
      x+=w;
    }
  }
  for(let x=23;x<553;x++){
    const y=edge(shore,x);
    box(x,y-3,1,ri(10,15),'#6e4949');
    box(x,y-2,1,ri(7,13),pick(['#92604c','#a56c4c','#825348']));
    if(x%5===0)box(x,y+6,ri(2,5),1,pick(['#c68553','#714146']));
    box(x,y-2,1,ri(5,9),'#344b3c');box(x,y-2,1,ri(4,7),'#47813e');
  }
  for(let i=0;i<64;i++){
    let x=ri(27,548),y=edge(shore,x),h=ri(6,41);
    for(let j=0;j<ri(1,4);j++){
      let u=x+ri(-5,5),v=y+ri(-2,5),len=R(rd()*h)+3;
      line(u,v,u-1,v+len,'#193941');
      for(let t=0;t<len;t+=ri(2,4)){
        box(u-ri(0,2),v+t,ri(1,3),ri(1,3),pick(['#227058','#2a7753','#3c874e','#349168']));
        if(rd()<.39)box(u,v+t,1,1,'#94be60');
      }
    }
  }
  for(let [x,y,z] of [[106,257,0],[161,292,1],[278,323,0],[303,306,1],[389,290,0],[441,264,1],[485,226,0]]){
    halo(x,y-3,13,z?'#9169fe':'#4fcfea',.38);
    crystal(p,x,y,ri(8,17),z);crystal(p,x+5,y+1,7,z);
  }
}
function terrain(w){
  const g=make(W,H),p=painter(g,w.seed+731),{ri,rd,pick,box,poly,oval,line,path,halo}=p;
  const s=F(Math.max(0,w.day-1)/6)%8;
  const fall=s===4||s===5, winter=s>5;
  const state=S.bio(w),k=state.ground;cliffs(p,k);
  const baseGrass=[
    ['#206b80','#288895','#46a9aa','#64bbae','#97d9bd','#d0f0df'],
    ['#574456','#84554c','#af7051','#bd8459','#cd955d','#dfac6f'],
    ['#497452','#78a15a','#9fb667','#b7c370','#d5cf79','#efcf92'],
    ['#277f72','#369579','#72ba8d','#a0cd93','#d9d38e','#ebdd96'],
    ['#343671','#464f8e','#5d62a2','#775993','#9270b7','#aa92d5'],
    ['#81465a','#b14d52','#ca7440','#e59742','#ecac4b','#ffcf75']
  ][k];
  const grass=baseGrass?baseGrass.map(c=>color(c,winter?'#cee6ef':'#fcaf48',winter ? 0.25:fall ? 0.13:0)):winter?['#4b8170','#6b9c7c','#90b196','#a6c6a4','#c5d9b1','#e1e5cb']:fall?
    ['#5a7941','#7b983e','#9fac47','#c4c153','#ddd05b','#f5df73']:
    ['#337349','#539b46','#72b549','#8ac451','#aed857','#dde56e'];
  poly(shore,grass[2]);
  for(let j=0;j<730;j++){
    const x=ri(26,549),y=ri(65,283);
    if(p.dotty(shore,x,y)&&p.dotty(shore,x+9,y+4)&&p.dotty(shore,x-9,y-4))
      oval(x,y,ri(2,11),ri(1,5),grass[ri(1,4)]);
  }
  for(let n=0;n<3450;n++){
    let x=ri(21,552),y=ri(64,285);
    if(!p.dotty(shore,x,y))continue;
    const c=pick(grass);
    box(x,y,ri(1,3),1,c);
    if(n%6===0)box(x+1,y-1,1,1,c);
    if(n%15===0){
      box(x,y-1,1,2,'#3d883e');box(x-1,y-2,1,2,'#4a9244');
      if(n%30===0)box(x,y-2,1,1,pick(['#fff9ba','#ffd34c','#ff8468','#fffbd4']));
    }
  }
  for(let x=23;x<553;x++){
    const y=edge(shore,x);
    box(x,y-1,1,ri(2,5),grass[1]);box(x,y-1,1,ri(1,3),pick(grass.slice(2)));
  }
  // 足迹下的材质也留下地方工艺
  for(let y=76;y<282;y+=9)for(let x=24+((y%2)*10);x<550;x+=20){
    if(!p.dotty(shore,x+9,y+5)||!p.dotty(shore,x-9,y-5))continue;
    let local=state.soil[Math.abs(F(x/60)+F(y/36))%11];
    if(local===0||local===1||local===4){
      path([x-10,y,x,y+5,x+10,y],local===1?'#492e5557':local===4?'#daa7ed3d':'#cefff641');
      if(local===1){box(x-8,y,2,1,'#ffd67599');box(x+7,y,2,1,'#723d3dbb');}
    }
    if(local===2&&rd()<.52)oval(x,y,3,1,'#ffceb5');
  }
  const roadsPalette=[['#367780','#74c2c9','#c2eee5'],['#6a4b45','#996950','#d6a558'],['#967464','#c7ad8d','#f2ddaa'],['#d2ad76','#edd497','#ffe6b0'],['#433168','#8766a7','#d995c5'],['#b35644','#db9658','#ffda80'],['#86a745','#d6ad62','#f0d18a']][k];
  for(let l=0;l<3;l++){
    for(let road of roads)for(let j=1;j<road.length;j++){
      const [x1,y1]=road[j-1],[x2,y2]=road[j],len=R(Math.hypot(x2-x1,y2-y1));
      for(let i=0;i<=len;i+=2){
        let x=x1+(x2-x1)*i/len,y=y1+(y2-y1)*i/len;
        oval(x,y,[7,6,5][l],[4,3,2.5][l],roadsPalette[l]);
        if(l===2&&i%6===0){box(x+ri(-4,4),y+ri(-2,2),ri(1,3),1,pick([roadsPalette[1],roadsPalette[2],'#ffdf94']));}
      }
    }
  }
  if(k===1)for(let road of roads)for(let j=1;j<road.length;j++){
    let [x1,y1]=road[j-1],[x2,y2]=road[j];
    line(x1,y1-1,x2,y2-1,'#79452d');line(x1,y1+1,x2,y2+1,'#a05d35');
    for(let i=0;i<6;i++)box(x1+(x2-x1)*i/6,y1+(y2-y1)*i/6-1,1,3,'#754633');
  }
  for(let [x,y] of lots) {
    oval(x,y+1,26,9,'#96a443');oval(x,y,24,8,'#dfbd74');
    for(let j=0;j<50;j++)box(x+ri(-19,19),y+ri(-5,5),3,1,pick(['#efce83','#d6a562']));
  }
  for(let y=74;y<=267;y++){
    let [x,r]=crossing(y);r+=ri(-1,1);
    box(x-r-3,y,r*2+7,1,'#537c44');box(x-r-1,y,r*2+3,1,'#726349');
    box(x-r,y,r*2+1,1,'#2b8893');box(x-r+2,y,2*r-3,1,k===4?'#ba8cff':k===1?'#ffb853':'#40c5cd');
    box(x-r+4,y,2*r-7,1,pick(k===4?['#8260ee','#967bff']:k===1?['#b34930','#ec682f']:['#2baebb','#2fbac3','#38bfc8']));
    if(rd()<.7)box(x+ri(-r+1,r-4),y,ri(1,4),1,pick(['#60e0d7','#99eee0','#258cb0']));
    if(rd()<.47)box(x+(rd()<.5?-1:1)*r,y,2,1,'#befbd6');
  }
  for(let [x,y,k] of bridges){
    line(x-20,y-20*k-1,x+19,y+19*k-1,'#53634b',3);
    for(let z=-18;z<=18;z++){
      const b=y+z*k-Math.sin((z+18)/36*Math.PI)*3;
      box(x+z,b-5,1,13,'#543b38');box(x+z,b-5,1,10,z%4?'#b57343':'#724434');
      if(z%4)box(x+z,b-4,1,7,pick(['#f0be66','#d39047','#e49f52']));
      box(x+z,b-8,1,2,'#713e31');box(x+z,b-9,1,1,'#fadb8c');
      if(z%6===0){box(x+z,b-11,2,7,'#693d32');box(x+z,b-11,2,1,'#ffe696');}
    }
  }
  for(let j=0;j<12;j++){
    const x=203+ri(0,23);
    box(x,264+ri(-3,2),1,ri(1,6),'#affff2');
  }
  return g.canvas;
}
S.terrain=terrain;
})();
