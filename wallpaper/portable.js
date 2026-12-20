/* 在用户点击后本地输出三文件 Web 壁纸工程。仅写入下载流，ZIP 使用 STORE。 */
(() => {
'use strict';
const utf=new TextEncoder();
function stamp(){
  return Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-');
}
const safe=data=>JSON.stringify(data).replaceAll('<','\\u003c');
const u16=n=>Uint8Array.of(n,n>>>8),u32=n=>Uint8Array.of(n,n>>>8,n>>>16,n>>>24);
const table=Array.from({length:256},(_,x)=>{
  for(let j=0;j<8;j++)x=(x&1)?(x>>>1)^0xedb88320:x>>>1;
  return x;
});
function check(data){
  let s=0xffffffff;
  for(const c of data)s=(s>>>8)^table[(s^c)&255];
  return s^0xffffffff;
}
function zip(files,folder='SiliconCivil'){
  const stream=[],index=[];
  let off=0;
  const date=new Date(),d=(date.getFullYear()-1980)<<9|(date.getMonth()+1)<<5|date.getDate(),
    t=date.getHours()<<11|date.getMinutes()<<5|date.getSeconds()>>1;
  for(const [file,body] of files){
    const path=utf.encode(folder+'/'+file),bytes=typeof body==='string'?utf.encode(body):body;
    const common=[u16(20),u16(2048),u16(0),u16(t),u16(d),u32(check(bytes)),u32(bytes.length),u32(bytes.length),u16(path.length),u16(0)];
    const local=new Blob([u32(0x04034b50),...common,path,bytes]);
    const item=new Blob([u32(0x02014b50),u16(20),...common,u16(0),u16(0),u16(0),u32(0),u32(off),path]);
    stream.push(local);index.push(item);off+=local.size;
  }
  return new Blob([...stream,...index,u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),
    u32(index.reduce((n,o)=>n+o.size,0)),u32(off),u16(0)],{type:'application/zip'});
}
function download(blob,filename){
  const path=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=path;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(path),15000);
}
const stampPreview=(factory,data)=>factory.replace('__SAVE__',()=>safe({...data,id:stamp()}));
function packageWall(template,description,config,day,preview){
  const project=JSON.parse(JSON.stringify(description)),schema=project.general.properties;
  for(const [key,s] of Object.entries(schema)){
    if(!(key in config))continue;
    s.value=s.type==='combo'?String(config[key]):config[key];
  }
  project.title='小dot · '+DotDesk.scenes[config.style]+' · 第 '+JSON.parse(day.save).body.day+' 日';
  const html=stampPreview(template,{...day,config});
  const img=document.createElement('canvas'),g=img.getContext('2d');
  img.width=img.height=512;
  const scale=Math.min(512/preview.width,512/preview.height),w=preview.width*scale,h=preview.height*scale;
  g.fillStyle='#131f2d';g.fillRect(0,0,512,512);g.drawImage(preview,(512-w)/2,(512-h)/2,w,h);
  const jpg=Uint8Array.from(atob(img.toDataURL('image/jpeg',.93).split(',')[1]),x=>x.charCodeAt(0));
  return zip([['index.html',html],['project.json',JSON.stringify(project,null,2)],['preview.jpg',jpg]]);
}
globalThis.DotFiles={stampPreview,packageWall,download,zip,stamp};
})();
