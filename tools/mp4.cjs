/* 复用离线导出的 AVC 数据封装。无重排帧，单视频轨、固定帧率。 */
'use strict';
const fs=require('node:fs');
const concat=(...a)=>Buffer.concat(a);
const str=s=>Buffer.from(s,'ascii'),zero=n=>Buffer.alloc(n);
function u32(...nums){let b=zero(nums.length*4);nums.forEach((n,i)=>b.writeUInt32BE(n>>>0,i*4));return b}
function u16(...nums){let b=zero(nums.length*2);nums.forEach((n,i)=>b.writeUInt16BE(n,i*2));return b}
function box(tag,...a){const body=concat(...a);return concat(u32(body.length+8),str(tag),body)}
function full(tag,...a){return box(tag,u32(0),...a)}
module.exports=function write({w,h,fps,frames,outFile},avcc,packets){
  const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41'));
  const data=box('mdat',...packets.map(p=>p.data));
  const matrix=u32(65536,0,0,0,65536,0,0,0,1073741824);
  const mvhd=full('mvhd',u32(0,0,fps,frames,65536),u16(256),zero(10),matrix,zero(24),u32(2));
  const tkhd=box('tkhd',u32(7,0,0,1,0,frames),zero(16),matrix,u32(w*65536,h*65536));
  const mdhd=full('mdhd',u32(0,0,fps,frames),u16(21956,0));
  const hdlr=full('hdlr',zero(4),str('vide'),zero(12),str('VideoHandler\0'));
  const vmhd=box('vmhd',u32(1),zero(8)),dref=full('dref',u32(1),box('url ',u32(1)));
  const avc=box('avc1',zero(6),u16(1),zero(16),u16(w,h),u32(4718592,4718592,0),u16(1),zero(32),u16(24,65535),box('avcC',avcc));
  const stsd=full('stsd',u32(1),avc),stts=full('stts',u32(1,frames,1));
  const stsc=full('stsc',u32(1,1,frames,1));
  const stsz=full('stsz',u32(0,frames,...packets.map(p=>p.data.length)));
  const stco=full('stco',u32(1,ftyp.length+8)),keys=packets.map((p,i)=>p.key?i+1:null).filter(Boolean);
  const stss=full('stss',u32(keys.length,...keys));
  const stbl=box('stbl',stsd,stts,stsc,stsz,stco,stss);
  const minf=box('minf',vmhd,box('dinf',dref),stbl);
  const moov=box('moov',mvhd,box('trak',tkhd,box('mdia',mdhd,hdlr,minf)));
  fs.writeFileSync(outFile,concat(ftyp,data,moov));
}
