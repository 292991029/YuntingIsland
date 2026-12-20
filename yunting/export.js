/* 在本地备份这一座岛，导出后形成独立时间线。 */
(() => {
'use strict';
const S=Silicon,Y=Yunting;
function exportIsland(api){
 const {project,template,credit,guide}=globalThis.islandKit;
 const state=api.sim.serialize(),params=state.prefs,pack=S.copy(project);
 state.paused=false;state.notice=null;
 if(Array.isArray(state.w.profile)){
  params.habit=-2;
  pack.general.properties.habit.options.unshift({value:'-2',label:'导出的自定周表'})
 }
 for(let [k,s] of Object.entries(pack.general.properties)){
  if(!Object.hasOwn(params,k))continue;
  s.value=s.type==='combo'?String(params[k]):s.type==='bool'?!!params[k]:params[k]
 }
 pack.title+=' · 第 '+state.w.day+' 日';
 const html=DotFiles.stampPreview(template,state);
 const c=S.make(512,512),a=api.image(),L=api.scene.L;
 const side=Math.min(L.scale*556,a.height,a.width),cx=(L.x+320)*L.scale,cy=(L.y+228)*L.scale;
 c.drawImage(a,S.clamp(cx-side/2,0,a.width-side),S.clamp(cy-side/2,0,a.height-side),side,side,0,0,512,512);
 const jpeg=Uint8Array.from(atob(c.canvas.toDataURL('image/jpeg',.95).split(',')[1]),c=>c.charCodeAt(0));
 const archive=DotFiles.zip([
  ['index.html',html],['project.json',JSON.stringify(pack,null,2)],['preview.jpg',jpeg],
  ['署名与来源.md',credit],['使用说明.md',guide]
 ],Y.quarters?.folder||(Y.terrain?'YuntingBasins':Y.outing?.compose?'YuntingOutings':'Yunting13'));
 DotFiles.download(archive,(Y.quarters?Y.quarters.title+'-第':Y.terrain?'云汀岛·生长的河谷-第':Y.outing?.compose?'云汀岛·屋主出门-第':'云汀岛-第')+state.w.day+'日-WallpaperEngine.zip')
}
Y.exportIsland=exportIsland;
})();
