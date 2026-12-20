const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const dep=name=>require(name);
const {chromium}=dep('playwright');
const out=path.join(root,'checks');
fs.mkdirSync(out,{recursive:true});
const url=pathToFileURL(path.join(root,'云汀岛·一起去串门.html')).href;
async function test(fn){
  const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':undefined),headless:true,args:['--no-first-run','--disable-background-networking']});
  let errs=[];
  try{
    const p=await b.newPage({viewport:{width:1440,height:900},offline:true});
    p.on('pageerror',e=>{errs.push(e);console.error(e)});
    p.on('request',req=>{if(!/^(file:|data:|blob:|about:)/.test(req.url())) errs.push(req.url())});
    p.on('console',msg=>{if(['error','warning'].includes(msg.type()))console.log(msg.text().slice(0,250))});
    p.setDefaultTimeout(5000);
    await fn(p,url,async(name,opts)=>p.screenshot({path:path.join(out,name+'.png'),...opts}));
    if(errs.length)throw Error(errs.join('\n'));
  }finally{await b.close()}
}
module.exports={test,url,dep,root,out};
