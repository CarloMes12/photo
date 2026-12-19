/* Carlo.Mes – esportazione locale del biglietto di Natale in PNG. */
(function(){
'use strict';
const W=600,H=820,SCALE=2;
const palettes={
 green:{paper:'#fffaf0',glow:'#fff0cc',frame:'#cba66a',corner:'#b68b49',crest:'#f9eccb',crestBorder:'#d6b97b',star:'#a8792f',meta:'#986a32',heading:'#214b38',accent:'#a77b38',divider:'#cfa762',smallstar:'#b38a4a',body:'#496254',wish:'#285340',signature:'#24513d',year:'#a17b45'},
 red:{paper:'#fff7f3',glow:'#fce7d7',frame:'#c69b76',corner:'#b47c55',crest:'#f9e3cd',crestBorder:'#d6ac85',star:'#a87040',meta:'#955938',heading:'#852c3b',accent:'#a76a37',divider:'#d5aa86',smallstar:'#b17c4d',body:'#69474a',wish:'#842d3c',signature:'#842d3c',year:'#a16b47'},
 blue:{paper:'#f4faff',glow:'#dfeff9',frame:'#9bbdce',corner:'#729eaf',crest:'#e3eff7',crestBorder:'#a6c8d9',star:'#547f99',meta:'#416b85',heading:'#234b6c',accent:'#6995b0',divider:'#a2c6d9',smallstar:'#7099ad',body:'#476476',wish:'#315b79',signature:'#315b79',year:'#537a92'}
};
function theme(value){return Object.prototype.hasOwnProperty.call(palettes,value)?value:'green';}
function normalizeDedication(value){return String(value||'').trim().replace(/\s+/gu,' ').slice(0,180);}
function normalizeName(value){return String(value||'').trim().replace(/\s+/gu,' ').slice(0,60);}
function stamp(date){return new Intl.DateTimeFormat('it-IT',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date).replace(',',' ·');}
function rounded(ctx,x,y,w,h,r){
 ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}
function star(ctx,x,y,r,color){
 ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.16,y-r*.16,x+r,y);ctx.quadraticCurveTo(x+r*.16,y+r*.16,x,y+r);ctx.quadraticCurveTo(x-r*.16,y+r*.16,x-r,y);ctx.quadraticCurveTo(x-r*.16,y-r*.16,x,y-r);ctx.closePath();ctx.fillStyle=color;ctx.fill();
}
function line(ctx,text,y,size,color,style='400',family='Georgia, "Times New Roman", serif',max=480){
 ctx.font=style+' '+size+'px '+family;
 while(ctx.measureText(text).width>max&&size>15){size--;ctx.font=style+' '+size+'px '+family;}
 ctx.fillStyle=color;ctx.fillText(text,W/2,y,max);
}
function paragraph(ctx,text,y,color,custom=false){
 const max=440;
 function wrap(){
  const rows=[];let row='';
  for(const word of text.split(' ')){
   if(row&&ctx.measureText(row+' '+word).width>max){rows.push(row);row='';}
   if(ctx.measureText(word).width>max){
    for(const ch of Array.from(word)){
     if(row&&ctx.measureText(row+ch).width>max){rows.push(row);row='';}
     row+=ch;
    }
   }else row=row?row+' '+word:word;
  }
  if(row)rows.push(row);return rows;
 }
 let size=custom?18:18,rows;
 do{
  ctx.font=(custom?'italic':'400')+' '+size+'px '+(custom?'Georgia, serif':'system-ui, sans-serif');
  rows=wrap();
  if(!custom||rows.length<=5||size<=10)break;
  size--;
 }while(true);
 const advance=custom?Math.min(25,Math.max(14,Math.floor((655-y)/Math.max(1,rows.length)))):30;
 ctx.fillStyle=color;
 for(const row of rows){ctx.fillText(row,W/2,y,max);y+=advance;}
 return y+15;
}
function render(canvas,opts={}){
 const to=normalizeName(opts.to),from=normalizeName(opts.from)||'Carlo.Mes',personal=!!to;
 const p=palettes[theme(opts.theme)],dedication=personal?normalizeDedication(opts.dedication):'';
 canvas.width=W*SCALE;canvas.height=H*SCALE;
 const c=canvas.getContext('2d');if(!c)throw Error('Impossibile creare l’immagine.');
 c.scale(SCALE,SCALE);c.textAlign='center';c.textBaseline='middle';
 c.fillStyle=p.paper;c.fillRect(0,0,W,H);
 const glow=c.createRadialGradient(W/2,20,10,W/2,20,420);glow.addColorStop(0,p.glow);glow.addColorStop(1,p.paper);c.fillStyle=glow;c.fillRect(0,0,W,H);
 c.strokeStyle=p.frame;c.lineWidth=1.2;rounded(c,12,12,W-24,H-24,18);c.stroke();
 c.strokeStyle=p.corner;c.lineWidth=1.8;c.lineCap='round';
 for(const [x,y,dx,dy] of [[22,22,1,1],[W-22,22,-1,1],[22,H-22,1,-1],[W-22,H-22,-1,-1]]){
  c.beginPath();c.moveTo(x,y+dy*54);c.lineTo(x,y+dy*9);c.quadraticCurveTo(x,y,x+dx*9,y);c.lineTo(x+dx*54,y);c.stroke();
 }
 if(personal)line(c,'CARLO.MES · NATALE 2026',32,11,p.meta,'700','system-ui, sans-serif');
 const yCrest=88;
 c.fillStyle=p.crest;c.strokeStyle=p.crestBorder;c.lineWidth=1;c.beginPath();c.arc(W/2,yCrest,39,0,Math.PI*2);c.fill();c.stroke();star(c,W/2,yCrest,23,p.star);
 line(c,'UN AUGURIO SPECIALE PER TE',150,12,p.meta,'700','system-ui, sans-serif');
 line(c,'Buon',211,74,p.heading);
 line(c,'Natale!',278,60,p.accent,'italic');
 let y=personal?331:324;
 if(personal){line(c,'Per '+to,y,30,p.heading,'italic',470);y+=48;}
 c.strokeStyle=p.divider;c.lineWidth=1;c.beginPath();c.moveTo(212,y);c.lineTo(284,y);c.moveTo(316,y);c.lineTo(388,y);c.stroke();star(c,300,y,8,p.smallstar);
 y+=40;
 y=paragraph(c,'Che questo Natale ti regali momenti da ricordare, sorrisi sinceri e la gioia di stare accanto alle persone a cui vuoi bene.',y,p.body);
 y=paragraph(c,dedication|| (personal?'Che la magia di queste feste porti serenità, felicità e tantissimi momenti speciali da custodire nel cuore.':'Grazie per aver condiviso con noi un piccolo istante di magia. Che la meraviglia di queste feste ti accompagni anche quando le luci del Natale si saranno spente.'),y,p.body,!!dedication);
 let signatureY=Math.min(693,Math.max(681,y+4));
 // The maximum 60-character names are fitted to the available width.
 line(c,'Con i migliori auguri,',signatureY,23,p.wish,'italic');
 line(c,from,signatureY+51,43,p.signature,'italic',464);
 if(personal){line(c,stamp(opts.date instanceof Date?opts.date:new Date()),H-44,13,p.meta,'600','system-ui, sans-serif');}
 else line(c,'NATALE 2026',H-44,12,p.year,'700','system-ui, sans-serif');
 return canvas;
}
function download(canvas,filename){
 const png=canvas.toDataURL('image/png');if(!png.startsWith('data:image/png'))throw Error('Impossibile esportare il PNG.');
 const a=document.createElement('a');a.href=png;a.download=filename;a.hidden=true;document.body.append(a);a.click();a.remove();
}
function filename(to){
 const name=normalizeName(to).replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,48);
 return name?'Biglietto-di-Natale-per-'+name+'.png':'Biglietto-di-Natale-CarloMes.png';
}
async function share(canvas,name){
 const uri=canvas.toDataURL('image/png'),raw=atob(uri.split(',')[1]);
 const bytes=Uint8Array.from(raw,ch=>ch.charCodeAt(0));
 if(typeof File==='function'&&typeof navigator.share==='function'){
  const file=new File([bytes],name,{type:'image/png'});
  try{
   if(typeof navigator.canShare==='function'&&navigator.canShare({files:[file]})){
    await navigator.share({files:[file],title:'Un biglietto di Natale'});return 'shared';
   }
  }catch(error){if(error.name==='AbortError')return 'cancelled';}
 }
 download(canvas,name);return 'downloaded';
}
window.CarloMesBiglietti={render,download,stamp,normalizeName,normalizeDedication,filename,share,theme};
})();
