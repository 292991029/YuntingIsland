// 离线演示短片。回放真实岛历，在指定时间向与桌面相同的命中器送入点按。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{test,out,root}=require('../../test/browser.cjs');
const {preview:dest}=require('./build.cjs');
const w=1920,h=1080,fps=24,duration=36,frames=fps*duration,proof=process.argv.includes('proof');
const outFile=path.join(root,'云汀岛·一起去串门.mp4');

test(async(p,url,shot)=>{
 await p.setViewportSize({width:w,height:h});
 p.setDefaultTimeout(120000);await p.goto(pathToFileURL(dest).href+'#home');await p.waitForFunction(()=>globalThis.ready);
 await p.addScriptTag({path:path.join(__dirname,'../quarters/photo.js')});
 const packets=[];let avcc;
 await p.exposeFunction('flushFilm',batch=>{
  for(const a of batch){
   if(a.still!=null){
    fs.writeFileSync(path.join(out,'yt-friends-film-'+a.still+'.png'),Buffer.from(a.data,'base64'));
    continue
   }
   if(a.avcc)avcc=Buffer.from(a.avcc,'base64');
   packets.push({key:a.key,time:a.time,data:Buffer.from(a.data,'base64')})
  }
 });
 await p.evaluate(async({w,h,fps,frames,proof})=>{
  const S=Silicon,Y=Yunting,Q=Y.quarters,T=Y.terrain,{studio,camera,colors}=Y.photo;
  const {ice,gold,pearl,aqua}=colors;
  const g=S.make(w,h),last=S.make(w,h),shoot=camera({friends:3}),{rule,label,badge,fade,site,lens,dots}=studio(g);
  CloudIsle.pause();
  const F=Y.friends,A=CloudIsle.sim,old=A.rewind(362),home=A.w,X=66;
  const cues=[
   [0,381,.327,.517,'今晚谁来讲故事','四户人家，从四条路赶来。','两只小 dot 抢到了火边的位置。','围炉   /   ChatGPT、DeepSeek、Kimi、混元'],
   [5,265,.345,.649,'一起过桥','泡泡和弯弯一前一后，','带着 DeepSeek 和 Kimi 逛一圈。','结伴   /   沿当天的街道与桥面行走'],
   [11,212,.313,.606,'替你刻了枚章','GLM 摊开手，把木章递过去。','ChatGPT 记住了这次邀约。','串门   /   先去 GLM 家做客'],
   [16,169,.35,.642,'三天后，换我请','木章还在桌上。','这次递出去的，是一封信。','回请   /   同一件旧物，两次拜访'],
   [21,381,.388,.507,'点一下她们','点点 ChatGPT，看卷卷回应。','再把她们俩先后点一遍。','左键轻点   /   礼物飞回来，变成一颗心'],
   [27,381,.456,.577,'一起接一拍','围坐时，依次点三位屋主。','听听这首没有声音的小合奏。','左键轻点   /   小家伙也会跟着跳'],
   [32,381,.556,.72,'一起去串门','今晚散场，明天还有新的约定。','','云汀岛   /   模拟周表 · 离线壁纸']
  ];
  const taps={4:[[.68,'owner',0],[2.92,'owner',0],[3.55,'pet',0]],5:[[.54,'owner',0],[1.05,'owner',3],[1.57,'owner',5]]};
  let previous=-1;
  function draw(time){
   let i=0;while(i+1<cues.length&&cues[i+1][0]<=time)i++;
   const [start,slot,lo,hi,title,subtitle,note,tag]=cues[i],elapsed=time-start,span=(cues[i+1]?.[0]??36)-start,u=elapsed/span;
   const wld=i===2?old:home,p=lo+(hi-lo)*u,sec=Y.period*(slot+p);
   F.clear();
   let q=shoot(wld,sec,time);
   const actions=taps[i]||[],marks=[];
   if(actions.length){
    const tick=performance.now()/1000;
    for(const [at,type,id] of actions){
     const t=elapsed-at;
     if(t<0||t>3.15)continue;
     const node=q.f.targets.find(o=>o.type===type&&o.i===id);
     if(!node)throw Error('找不到要点按的角色');
     const x=node.x+node.w*.5,y=node.y+node.h*.5;
     const hit=F.pick(q.f,x,y);
     if(hit?.key!==node.key)throw Error('点按落在了其他角色上 '+node.key+' '+hit?.key);
     F.react(q.f,hit,tick-t);marks.push({x,y,t})
    }
    if(marks.length)q=shoot(wld,sec,time)
   }
   const {f,L}=q,s=f.social;
   if(previous>=0&&previous!==i)last.drawImage(g.canvas,0,0);
   previous=i;g.drawImage(q.stage,0,0);
   const panel=i===6?1-Y.porch.go(u,.48,.94):1;
   g.save();g.globalAlpha=panel;
   rule(0,0,678,h,fade(0,0,657,0,'#060f27e5','#07163200'));
   badge(X+6,65,5);label('小dot   /   云汀岛',X+53,81,26,gold);
   label('第 '+wld.day+' 天    ·    '+Y.hhmm(sec),X,173,24,aqua);
   label(title,X-1,259,title.length>6?50:58,pearl,true);
   label(subtitle,X,320,26,pearl);label(note,X,365,26,pearl);
   const width=454,height=288,top=429,focus=s.at;
   let scale=i===1?1.32:s.home?1.53:1.44;
   const centre=i===6&&p>.63?{x:s.lot.x,y:s.lot.y}:focus;
   const cx=centre.x,cy=centre.y-20;
   lens(q,cx,cy,X,top,width,height,scale);
   for(const mark of marks){
    if(mark.t>.54)continue;
    const r=mark.t/.54;
    const ring=(x,y,sc)=>{
     g.save();g.globalAlpha*=1-r*r;g.lineWidth=3;g.strokeStyle='#ffdf9e';
     g.beginPath();g.arc(x,y,(13+15*r)*sc,0,2*Math.PI);g.stroke();g.restore()
    };
    ring((L.x+mark.x)*2,(L.y+mark.y)*2,1);
    ring(X+width/2+(mark.x-cx)*2*scale,top+height/2+(mark.y-cy)*2*scale,scale)
   }
   let line=tag;
   if(s.say.wait>.4&&i<=3)line=F.call(s.say.speaker)+'  「'+s.say.text+'」';
   label(line,X,765,line.length>23?19:22,gold);
   rule(X,821,width,2,'#cadcf042');rule(X,821,Math.floor(width*(i+u)/cues.length),2,aqua);
   for(let j=0;j<=cues.length;j++)rule(X+Math.round(width*j/cues.length)-1,818,3,8,j<=i?aqua:'#74849b');
   label(String(i+1).padStart(2,'0')+'   /   07',X,869,20,ice);
   label('一起去串门',X+width,869,20,ice,false,'right');
   g.restore();
   label('模拟周表   ·   画面加速   ·   左键点按示意',X,1034,17,ice);
   label('角色参考 ZipZipPipe   ·   DeepSeek 原设上善无形，造型 ZipZipPipe   ·   CC BY-NC-SA 4.0',w-60,1034,17,ice,false,'right');
   if(i>0&&elapsed<.33){g.globalAlpha=1-Y.smooth(elapsed/.33);g.drawImage(last.canvas,0,0);g.globalAlpha=1}
  }
  if(proof){
   for(const t of [3.2,8.54,13.2,18.54,22.28,24.88,29.4,30.24,34.5]){
    draw(t);await flushFilm([{still:t,data:g.canvas.toDataURL().split(',')[1]}])
   }
   return
  }
  function bytes(buffer){
   const a=new Uint8Array(buffer);let t='';
   for(let i=0;i<a.length;i+=10000)t+=String.fromCharCode(...a.subarray(i,i+10000));
   return btoa(t)
  }
  let batch=[],err=null,extra;
  const enc=new VideoEncoder({output:(c,m)=>{
   if(m?.decoderConfig?.description)extra=bytes(m.decoderConfig.description);
   if(c.timestamp<0)return;
   const a=new Uint8Array(c.byteLength);c.copyTo(a);
   batch.push({key:c.type==='key',time:c.timestamp,data:bytes(a),avcc:c.timestamp===0?extra:null})
  },error:e=>err=e});
  const config={codec:'avc1.420028',width:w,height:h,bitrate:7700000,framerate:fps,latencyMode:'realtime',avc:{format:'avc'}};
  if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('当前离线编码器不支持此模式');
  enc.configure(config);
  for(let i=-48;i<frames;i++){
   draw(Math.max(0,i)/fps);
   const frame=new VideoFrame(g.canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});
   enc.encode(frame,{keyFrame:i%(fps*2)===0});frame.close();
   if((i+49)%24===0){await enc.flush();if(err)throw err;if(batch.length)await flushFilm(batch);batch=[]}
  }
  await enc.flush();enc.close();if(batch.length)await flushFilm(batch);
 },{w,h,fps,frames,proof});
 if(proof)return;
 assert.ok(packets[0].key&&avcc&&packets.length===frames&&packets.every((v,i)=>!i||v.time>packets[i-1].time));
 require('../../tools/mp4.cjs')({w,h,fps,frames,outFile},avcc,packets);
 await p.goto(pathToFileURL(outFile).href);await p.waitForSelector('video');
 for(const t of [.04,3.2,8.54,13.2,18.54,22.28,24.88,29.4,30.24,34.5,35.92]){
  const test=await p.evaluate(async t=>{
   const v=document.querySelector('video');v.pause();
   await new Promise(ok=>{v.onseeked=ok;v.currentTime=t});
   return [v.videoWidth,v.videoHeight,v.duration,v.error?.message||'ok']
  },t);
  assert.deepEqual(test,[w,h,duration,'ok']);
  if(t===8.54||t===18.54||t===30.24)await shot('yt-friends-decoded-'+t)
 }
 console.log(outFile,fs.statSync(outFile).size,frames+' 帧，视频跳转点检查通过')
});
