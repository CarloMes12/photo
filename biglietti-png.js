/* Carlo.Mes – esportazione locale del biglietto di Natale in PNG. */
(function(){
'use strict';
const W=600,H=820,SCALE=2;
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
function paragraph(ctx,text,y){
 ctx.font='400 18px system-ui, sans-serif';ctx.fillStyle='#496254';
 let row='';const max=440;
 for(const word of text.split(' ')){
  const next=row?row+' '+word:word;
  if(row&&ctx.measureText(next).width>max){ctx.fillText(row,W/2,y);y+=30;row=word;}else row=next;
 }
 if(row){ctx.fillText(row,W/2,y);y+=30;}return y+15;
}
function render(canvas,opts={}){
 const to=normalizeName(opts.to),from=normalizeName(opts.from)||'Carlo.Mes',personal=!!to;
 canvas.width=W*SCALE;canvas.height=H*SCALE;
 const c=canvas.getContext('2d');if(!c)throw Error('Impossibile creare l’immagine.');
 c.scale(SCALE,SCALE);c.textAlign='center';c.textBaseline='middle';
 c.fillStyle='#fffaf0';c.fillRect(0,0,W,H);
 const glow=c.createRadialGradient(W/2,20,10,W/2,20,420);glow.addColorStop(0,'#fff0cc');glow.addColorStop(1,'#fffaf0');c.fillStyle=glow;c.fillRect(0,0,W,H);
 c.strokeStyle='#cba66a';c.lineWidth=1.2;rounded(c,12,12,W-24,H-24,18);c.stroke();
 c.strokeStyle='#b68b49';c.lineWidth=1.8;c.lineCap='round';
 for(const [x,y,dx,dy] of [[22,22,1,1],[W-22,22,-1,1],[22,H-22,1,-1],[W-22,H-22,-1,-1]]){
  c.beginPath();c.moveTo(x,y+dy*54);c.lineTo(x,y+dy*9);c.quadraticCurveTo(x,y,x+dx*9,y);c.lineTo(x+dx*54,y);c.stroke();
 }
 if(personal)line(c,'CARLO.MES · NATALE 2026',32,11,'#986a32','700','system-ui, sans-serif');
 const yCrest=88;
 c.fillStyle='#f9eccb';c.strokeStyle='#d6b97b';c.lineWidth=1;c.beginPath();c.arc(W/2,yCrest,39,0,Math.PI*2);c.fill();c.stroke();star(c,W/2,yCrest,23,'#a8792f');
 line(c,'UN AUGURIO SPECIALE PER TE',150,12,'#986a32','700','system-ui, sans-serif');
 line(c,'Buon',211,74,'#214b38');
 line(c,'Natale!',278,60,'#a77b38','italic');
 let y=personal?331:324;
 if(personal){line(c,'Per '+to,y,30,'#214b38','italic',470);y+=48;}
 c.strokeStyle='#cfa762';c.lineWidth=1;c.beginPath();c.moveTo(212,y);c.lineTo(284,y);c.moveTo(316,y);c.lineTo(388,y);c.stroke();star(c,300,y,8,'#b38a4a');
 y+=40;
 y=paragraph(c,'Che questo Natale ti regali momenti da ricordare, sorrisi sinceri e la gioia di stare accanto alle persone a cui vuoi bene.',y);
 y=paragraph(c,personal?'Che la magia di queste feste porti serenità, felicità e tantissimi momenti speciali da custodire nel cuore.':'Grazie per aver condiviso con noi un piccolo istante di magia. Che la meraviglia di queste feste ti accompagni anche quando le luci del Natale si saranno spente.',y);
 let signatureY=Math.max(681,y+4);
 // The maximum 60-character names are fitted to the available width.
 line(c,'Con i migliori auguri,',signatureY,23,'#285340','italic');
 line(c,from,signatureY+51,43,'#24513d','italic',464);
 if(personal){line(c,stamp(opts.date instanceof Date?opts.date:new Date()),H-44,13,'#986a32','600','system-ui, sans-serif');}
 else line(c,'NATALE 2026',H-44,12,'#a17b45','700','system-ui, sans-serif');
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
window.CarloMesBiglietti={render,download,stamp,normalizeName,filename};
})();
