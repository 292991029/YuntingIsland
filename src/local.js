/* 地域风景。各片街区独立保留旧风貌；地标、树种、采光和交通会先后交替。*/
(() => {
'use strict';
const S=Silicon,{R,F,TAU,make,painter,color}=S;
const edge='#2a2742',gold='#eaa446',lit='#ffe59b',wht='#fff8db',wood='#784237';
function shrub(p,x,y,h,k,winter,w,X,Y){
  const {rd,ri,box,line,oval,poly,halo}=p;
  const type=S.bio(w).soil[(F(X/65)+F(Y/37))%11];
  if(type===0&&(k!==0||h>23)){
    oval(x,y,h*.28,2,'#14446277');S.crystal(p,x,y,h*.85,rd()<.73?0:1);
    S.crystal(p,x-4,y-1,h*.59,0);S.crystal(p,x+4,y,h*.44,rd()<.5?1:0);return;
  }
  if(type===1&&k!==1){
    if(rd()<.40){S.trunk(p,x,y,h*.77,2);return}
    if(rd()<.47){
      oval(x+2,y,6,2,'#21303a6e');
      let a=R(h*.76);box(x-3,y-a,7,a,edge);box(x-2,y-a,5,a,'#78483c');
      box(x-2,y-a+1,2,a-1,'#bf6030');box(x-3,y-a,7,2,'#e3a44f');
      box(x-1,y-a-1,4,2,edge);
      for(let j=4;j<a;j+=7){box(x-3,y-a+j,7,2,edge);box(x-2,y-a+j,3,1,gold)}
    }else{oval(x,y-3,5,4,'#483c48');S.cog(p,x,y-5,5,1)}
    return;
  }
  if(type===3&&k!==4){
    const up=y-R(h*.8),dx=ri(-5,5);
    line(x-1,y-1,x+dx-1,up,wood,3);line(x-1,y-2,x+dx-1,up,'#c88942');
    for(let s of [-1,1])for(let i=0;i<3;i++){
      let a=x+dx,b=up,X=a+s*(i===0?5:10),Y=b+i*5-5;
      poly([a,b,X-s*3,Y-4,X,Y,a,b+3],['#77b645','#3c9951','#207469'][i]);
      line(a,b,X-s*3,Y-4,'#afd860');
    }
    oval(x+dx,up+2,2,2,'#7b4d34');return;
  }
  if(type===4){
    const mid=y-R(h*.7),r=R(h*.34);
    oval(x,y,r,2,'#3520528a');line(x-1,y-1,x-1,mid,'#b18ed4',3);line(x-1,y-1,x-1,mid,'#ffd7dd');
    oval(x,mid,r+1,r*.73+1,'#452666');oval(x,mid,r,r*.72,k===0?'#237cae':'#a354c8');
    oval(x-1,mid-2,r*.8,r*.42,k===0?'#5bc7e1':'#da86e7');
    oval(x,mid+2,r,2,'#714895');
    for(let i=-r+1;i<r;i+=3)box(x+i,mid+1,2,ri(1,4),'#ffbafb');
    halo(x,mid,r*1.8,k===0?'#65f9ff':'#ff98fb',.36);
    box(x-3,mid-3,2,1,wht);return;
  }
  if(type===5&&k!==0&&rd()>.35){
    line(x,y,x,y-h*.8,wood);
    const c=['#ff6c41','#fcbd3a','#fe749c','#5dbcd7'][ri(0,3)];
    oval(x,y-h*.62,4,6,edge);oval(x,y-h*.62,3,5,c);
    box(x-2,y-h*.62-3,2,2,wht);return;
  }
  let species=type===2?(rd()<.68?3:rd()<.75?2:5):type===6?(rd()<.55?0:rd()<.5?1:4):type===0?4:k;
  S.trunk(p,x,y,Math.min(57,h*(type===6?1.22:1)),species,winter);
}
function houseTrim(p,x,y,k,j){
  const {box,line,oval,poly,ring}=p;
  if(k===0){
    S.crystal(p,x+7,y-15,10);box(x-9,y-9,20,1,'#82fceb');
  }else if(k===1){
    box(x-6,y-27,4,12,wood);box(x-6,y-27,2,9,gold);box(x-7,y-26,6,2,edge);
    box(x-9,y-11,20,2,'#4b3942');box(x-8,y-10,17,1,'#ef9441');
  }else if(k===2){
    for(let j of [0,6]){
      let v=y-12-j,w=13-j;
      poly([x-w-4,v-3,x-w+3,v-2,x,v-9+j*.4,x+w-3,v-2,x+w+4,v-3,x+w,v+1,x-w,v+1],edge);
      line(x-w,v,x+w,v,'#dd573b');line(x-w,v-1,x+w,v-1,'#ff8c53');
      box(x-w+3,v-2,w*2-6,1,'#aa352e');
    }
    oval(x+8,y-7,2,3,'#fa402e');box(x+7,y-8,2,1,'#ffd467');
  }else if(k===3){
    box(x-9,y-9,18,7,'#fff0c7');box(x-3,y-7,4,7,'#20518e');
    for(let d of [-7,4])box(x+d,y-7,3,3,'#3499d6');
    S.banner(p,x+10,y-8,3,-1);
  }else if(k===4){
    oval(x,y-17,11,7,'#543275');oval(x,y-18,10,6,'#aa6dde');
    oval(x-3,y-20,6,3,'#d490f1');box(x-10,y-13,21,1,'#f5b9ff');box(x,y-28,1,7,lit);
    p.spark(x,y-25,2,wht);
  }else if(k===5){
    for(let d=-10;d<=10;d+=5)line(x-3,y-19,x+d,y-10,'#fff6b8',2);
    S.banner(p,x-3,y-16,1);
  }else{
    oval(x,y-16,12,6,'#175249');oval(x-2,y-18,10,5,'#579941');oval(x-5,y-20,6,3,'#a7cd53');
    for(let i=0;i<12;i++)box(x+p.ri(-9,8),y-p.ri(14,19),2,2,i%2?'#e1de59':'#81bf51');
  }
}
function lantern(p,x,y,r=4){
  const {box,oval,halo}=p;
  halo(x,y,r*2.2,'#ff8432',.4);box(x-2,y-r-2,5,2,wood);
  oval(x,y,r,r+1,'#ab3039');oval(x-1,y,r-1,r+1,'#f34c36');box(x-2,y-r+1,2,r*2-1,'#ffba4e');
  box(x-2,y+r,5,2,wood);box(x,y+r+2,1,4,gold);
}
function gate(p,x,y,r){
  const {box,line,oval,poly}=p;
  oval(x,y+1,r,3,'#33193444');
  for(let j of [-1,1]){
    const a=x+j*(r-5);
    box(a-3,y-r-5,6,r+6,'#611c2a');box(a-2,y-r-5,3,r+4,'#e13829');
    box(a-3,y-4,7,5,edge);box(a-3,y-4,7,1,gold);
    box(a+1,y-r,1,r-4,'#ff7542');
    lantern(p,a-j*6,y-r+4,3);
  }
  box(x-r-3,y-r-2,r*2+7,3,'#aa3532');box(x-r-1,y-r-7,2*r+2,5,'#c63221');
  box(x-r-1,y-r-6,r*2,1,'#ff9146');
  poly([x-r-6,y-r-13,x-r,y-r-10,x+r,y-r-10,x+r+6,y-r-13,x+r+3,y-r-7,x-r-3,y-r-7],edge);
  box(x-r-3,y-r-8,r*2+6,1,lit);box(x-3,y-r-6,7,9,'#47283a');box(x,y-r-5,1,6,lit);
}
function wheel(p,x,y,r,a){
  const {ring,oval,box,line}=p;
  for(let s of [-1,1])line(x,y,x+s*R(r*.52),y+r+7,wood,3);
  ring(x,y,r,r,edge);ring(x,y,r-1,r-1,'#ffedaf');ring(x,y,r-3,r-3,gold);
  for(let j=0;j<10;j++){
    const u=j*TAU/10+a,X=R(x+r*Math.cos(u)),Y=R(y+r*Math.sin(u));
    line(x,y,X,Y,j%2===0?'#dd7138':'#f6c64f');
    box(X-4,Y+1,9,7,edge);box(X-3,Y+2,7,3,wht);box(X-3,Y+5,7,2,['#f45252','#38cdd5','#ffc247'][j%3]);
    oval(X,Y+1,4,1,'#cc3c3b');box(X,Y+2,1,3,wood);
  }
  oval(x,y,5,5,'#da3b36');p.spark(x,y,3,lit);
}
function balloon(p,x,y,k=5){
  const {box,line,oval,poly}=p;
  line(x-9,y-9,x-4,y+1,wood);line(x+9,y-9,x+4,y+1,wood);
  oval(x,y-21,14,16,edge);oval(x,y-22,13,15,S.roofs[k][3]);
  oval(x-1,y-22,8,15,wht);oval(x-1,y-22,4,15,S.roofs[k][3]);
  box(x-10,y-11,21,2,gold);box(x-5,y-2,11,6,wood);box(x-4,y-1,9,4,gold);
  box(x-1,y-7,3,4,lit);box(x-9,y-30,2,3,wht);
}
function vessel(p,x,y,k){
  const {box,poly,line,oval}=p;
  poly([x-24,y-5,x-8,y-2,x+12,y-3,x+24,y-8,x+14,y+4,x-16,y+4],edge);
  box(x-17,y-2,34,4,'#a5562a');box(x-18,y,35,2,gold);
  S.sail(p,x+4,y-3,18,k);S.sail(p,x-10,y-5,11,k);
}
function extensions(w,add){
  const state=S.bio(w);
  if(w.day<3)return;
  const points=[[110,126,0],[394,110,1],[482,164,2],[69,200,3],[330,230,4],[224,110,5]];
  for(let [x,y,j] of points){
    if(w.day<3+j*2)continue;
    let type=state.soil[j];
    const g=make(96,112),p=painter(g,714+j),{box,line,oval,poly,ring,ri,path,halo}=p,u=48,v=96;
    let fx;
    if(type===0){
      let ht=j===1?64:j===0?41:25;
      for(let k=0;k<7;k++){
        const a=u+(k-3)*5,b=v-ri(0,5),h=ri(8,ht*.72);
        S.crystal(p,a,b,h,k%3===0?1:0);
      }
      S.crystal(p,u,v-2,ht,j===4?1:0);
      if(j===1||j===0){
        ring(u,v-ht*.61,21,6,'#ffe598',-.46);
        sparkles(p,u+3,v-ht,14);
      }
    }else if(type===1){
      for(let i=0;i<4;i++){
        let a=u-16+i*9,h=ri(15,29)+(j===1?16:0);
        box(a,v-h,10,h,edge);box(a+1,v-h+2,8,h-2,'#924727');box(a+2,v-h+2,2,h-3,'#e57f34');
        for(let b=6;b<h;b+=9)box(a,v-b,9,2,'#4f3742');
        box(a,v-h+2,10,1,lit);
      }
      if(j===0||j===1){
        box(u-4,v-54,8,46,edge);box(u-2,v-54,3,45,gold);
        fx=(q,t,x,y)=>S.cog(q,x,y-(j===1?50:35),j===1?19:14,t*.37);
      }else{S.cog(p,u+4,v-12,12,1);S.cog(p,u-8,v-6,6,.5)}
    }else if(type===2){
      if(j===1||j===3||j===4)gate(p,u,v,j===1?26:15);
      else{
        S.trunk(p,u-2,v-3,j===0?45:29,3);
        line(u-12,v-19,u+13,v-23,wood);
        lantern(p,u+10,v-18,4);lantern(p,u-9,v-14,3);
      }
    }else if(type===3){
      if(j===1){
        poly([u-12,v,u-5,v-52,u+6,v-52,u+12,v],edge);
        for(let a=0;a<50;a++){
          let r=R(10-a*.114);box(u-r,v-a,r*2,1,a%16<8?wht:'#e55738');
        }
        box(u-10,v-50,21,4,'#2c4962');box(u-7,v-62,15,13,wood);box(u-5,v-61,11,11,lit);
        poly([u-10,v-62,u,v-72,u+10,v-62],'#d94939');
        halo(u,v-55,20,'#ffe264',.64);
      }else if(j!==4)vessel(p,u,v-5,3);
      else S.sail(p,u,v,15,1);
    }else if(type===4){
      const h=j===1?64:25;
      for(let a=-4;a<=4;a++){
        const ht=h*(.4+.6*(1-Math.abs(a)/5));
        let x=u+a*4;
        box(x,v-ht,4,ht,edge);box(x+1,v-ht,2,ht,'#cb80f8');box(x+1,v-ht,1,ht,'#ffdaa3');
        oval(x+1,v-ht,2,2,wht);halo(x+1,v-ht,7,'#ffb7f9',.51);
      }
      if(j===1)ring(u,v-h+2,14,14,lit);
    }else if(type===5){
      if(j===1)fx=(q,t,x,y)=>wheel(q,x,y-38,29,t*.24);
      else if(j%2===0)fx=(q,t,x,y)=>balloon(q,x,y-8+Math.sin(t)*3,j===2?1:5);
      else {S.awning(p,u,v,2);S.banner(p,u,v-11,4)}
    }else{
      S.trunk(p,u,v,j===1?70:j===0?48:35,1);
      if(j===1||j===0){S.cottage(p,u,v-11,6);S.banner(p,u+10,v-14,6)}
      for(let a=-1;a<=1;a+=2){
        const x=u+13*a;
        box(x,v-9,3,10,wht);oval(x+1,v-9,6,4,'#c85934');box(x-1,v-11,2,2,lit);
      }
    }
    add(g.canvas,x,y,u,v,{fx});
  }
}
function sparkles(p,x,y,d){p.spark(x-6,y+6,2,wht);p.spark(x+5,y+d,1,wht)}
function lowerTrim(p,t,w){
  const type=S.bio(w).ground;
  if(w.day<5)return;
  const {box,halo,oval,line,ring,path,g}=p;
  for(let [x,y,i] of [[69,237,2],[145,279,4],[284,303,6],[354,292,8],[452,266,9],[511,226,10]]){
    const k=S.bio(w).soil[i];
    if(k===0){
      const r=8+(i*7)%13;
      halo(x,y+8,14,'#44fddc',.50);g.save();g.translate(x,y);g.scale(1,-1);S.crystal(p,0,0,r);S.crystal(p,6,-2,r*.77,1);g.restore();
    }else if(k===1){
      const r=i===8||i===4?16:10;
      line(x-22,y,x+22,y-3,edge,4);line(x-22,y,x+22,y-3,'#d47935',2);
      S.cog(p,x,y+5,r,t*(i%3===0?-.2:.3));S.cog(p,x+r+5,y-3,6,-t*.4);
    }else if(k===2){
      for(let j=0;j<3;j++){
        let u=x+j*8,v=y+4+Math.sin(t*2+i+j)*2;
        line(u,y-10,u,v,edge);
        lantern(p,u,v+j%2*6,3);
      }
    }else if(k===3){
      if(i===4||i===9)vessel(p,x,y+21+Math.sin(t)*3,3);
    }else if(k===4){
      for(let j=0;j<10;j++){
        const h=8+R((Math.sin(t*2.8+i+j*.56)+1)*9),xx=x+j*3-11;
        box(xx,y-1,2,h,'#764bba');box(xx,y+h-4,2,4,'#e6baff');halo(xx,y+h,6,'#ed96ff',.6);
      }
    }else if(k===5){
      for(let j=0;j<5;j++){
        let u=x+(j-2)*8,v=y-(j-2)**2;
        line(u-5,v,u+5,v,wood);p.poly([u-4,v,u,v+9,u+4,v],['#fc536d','#ffbf35','#6fd1dd'][j%3]);
      }
    }else{
      for(let j=0;j<12;j++){
        let xx=x+j*3-18,h=12+F(Math.sin(j*17+i)*10)+i;
        line(xx,y-9,xx,y+h,'#17554b',2);
        for(let a=0;a<h;a+=4)oval(xx+(a%8?-1:1),y+a,2,2,a<9?'#5fa447':'#298649');
      }
    }
  }
}
function airEffects(p,t,w){
  const {g,box,spark,oval,line,poly}=p;
  const a=S.bio(w).air;
  for(let j=0;j<33;j++){
    let v=(j*.319+t*.062)%1,x=(j*291+Math.sin(t*.8+j)*12+600)%568,y=30+v*248;
    g.globalAlpha=.86*Math.sin(v*Math.PI);
    if(a===0)spark(x,y,j%2?1:2,'#e8fffa');
    if(a===1)box(x,301-y,1,3,'#ffd852');
    if(a===2){oval(x,y,2,1,'#ffe4ed');box(x,y,2,1,'#ff98b0');}
    if(a===3)line(x,y,x+8,y-2,wht);
    if(a===4){oval(x,295-y,2,1,'#ffcbfe');box(x+1,290-y,1,5,'#ffcbfe');box(x+2,290-y,2,1,'#ffcbfe');}
    if(a===5)box(x,y,2,3,['#fe627f','#ffec66','#85eff3'][j%3]);
    if(a===6){oval(x,y,2,1,'#edff73');p.halo(x,y,6,'#a1fc45')}
  }
  g.globalAlpha=1;
}
Object.assign(S,{shrub,houseTrim,extensions,lowerTrim,airEffects,balloon,coastBoat:vessel,wheel});
})();
