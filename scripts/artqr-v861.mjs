// Regenerate artistic editions from valid matrices using existing node-qrcode.
// Source geometry, central marks/statements and chromatic families: ARTQR Collection V02.
import QRCode from 'qrcode';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const base='public/assets/artqr-v86/',out='public/assets/artqr-v861/';mkdirSync(out,{recursive:true});
const original=JSON.parse(readFileSync(base+'manifest.json','utf8'));
const palettes={ '01':['#c70000','#922477','#2449a6'],'07':['#006f70','#3a42a0','#a32f78'],'09':['#252a35','#596173','#282a34'],'11':['#9c4516','#a12463','#483d9e'],support:['#9c4516','#9a326d','#5540a5']};
const hash=s=>createHash('sha256').update(s).digest('hex');
const records=[];
for(const key of ['01','07','09','11','support']){
 const source=original.editions.find(e=>e.id===(key==='support'?'01':key)),raw=readFileSync(base+'ARTQR_'+source.id+'.svg','utf8');
 const qr=QRCode.create(source.payload,{version:6,errorCorrectionLevel:'H',maskPattern:0}),m=qr.modules,n=m.size;
 const palette=palettes[key],silver=key==='09',style=key==='11'?'vertical':'network';
 // The immutable master supplies original outlined identity / centre typography.
 let center=raw.slice(raw.indexOf('<rect x="20" y="20"'));
 center=center.slice(0,-6).replaceAll('#faf8f3','#faf8f3').replaceAll(source.palette[0],palette[0]);
 if(key==='support')center=center.replace('textLength="5.070"','textLength="6.760"').replace('>REC<','>SUPPORT<').replace('>MORE<','>CINEMA<').replaceAll('font-size="2.6"','font-size="1.65"');
 const parts=[];
 const finder=(x,y)=>(x<7&&y<7)||(x>=n-7&&y<7)||(x<7&&y>=n-7);
 const data=(x,y)=>x>=0&&y>=0&&x<n&&y<n&&m.get(y,x)&&!m.isReserved(y,x)&&!finder(x,y);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(!m.get(y,x)||finder(x,y))continue;
  if(m.isReserved(y,x)){parts.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);continue;}
  // Reuse V02 REC-dot network and vertical capsule vocabulary.
  parts.push(`<circle cx="${x+.5}" cy="${y+.5}" r=".49"/>`);
  if(style==='network'&&data(x+1,y))parts.push(`<rect x="${x+.5}" y="${y+.12}" width="1" height=".76" rx=".36"/>`);
  if(data(x,y+1))parts.push(`<rect x="${x+.12}" y="${y+.5}" width=".76" height="1" rx=".36"/>`);
 }
 // Rounded finder rings follow owner references, with unmodified seven-module footprint.
 for(const [x,y] of [[0,0],[n-7,0],[0,n-7]])parts.push(`<rect x="${x}" y="${y}" width="7" height="7" rx="1.05"/><rect x="${x+1}" y="${y+1}" width="5" height="5" rx=".6" fill="#faf8f3"/><circle cx="${x+3.5}" cy="${y+3.5}" r="1.5"/>`);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 55 55" width="1100" height="1100" role="img" aria-label="${key==='support'?'Support Cinema · festival discovery':source.name} artistic QR edition"><defs><linearGradient id="chrome" x2="1" y2="1"><stop stop-color="#f3f5f6"/><stop offset=".2" stop-color="#8792a2"/><stop offset=".42" stop-color="#e7e8e8"/><stop offset=".66" stop-color="#747a8c"/><stop offset="1" stop-color="#dddfe6"/></linearGradient><linearGradient id="spectrum" x2="1" y2="1"><stop stop-color="#edbd70"/><stop offset=".4" stop-color="#dc658d"/><stop offset=".7" stop-color="#8671cf"/><stop offset="1" stop-color="#4ab6bc"/></linearGradient><linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="41" y2="41">${palette.map((p,i)=>`<stop offset="${i/2}" stop-color="${p}"/>`).join('')}</linearGradient></defs><rect width="55" height="55" rx="3" fill="#15161a"/><rect x=".5" y=".5" width="54" height="54" rx="2.6" fill="none" stroke="url(#${silver?'chrome':'spectrum'})" stroke-width=".65"/><rect x="1.6" y="1.6" width="51.8" height="51.8" rx="2" fill="url(#chrome)"/><g transform="translate(3 3)"><rect width="49" height="49" rx="1" fill="#faf8f3"/><g fill="url(#ink)" transform="translate(4 4)">${parts.join('')}</g>${center}</g></svg>`;
 const path=`${out}ARTQR_${key}_ART.svg`;writeFileSync(path,svg);
 records.push({id:key,sourceEdition:source.id,payload:source.payload,asset:'/'+path.slice(7),asset_sha256:hash(svg),fallback:source.asset,fallback_sha256:source.asset_sha256,version:qr.version,errorCorrection:'H',mask:qr.maskPattern,quietZoneModules:4,palette,style,admission:false,payment:false});
}
writeFileSync(out+'manifest.json',JSON.stringify({version:'8.6.1-artistic-prototype',source:'Original ARTQR Collection V02 + chromatic lab + owner download-7 through download-11 references',editions:records},null,2)+'\n');
console.log('Regenerated five artistic editions; immutable payloads, reserved patterns and original fallback masters retained.');
