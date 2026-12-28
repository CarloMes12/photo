/* Carlo.Mes — tema globale delle pagine fotografiche */
(()=>{
'use strict';
const API='https://jpctjrzvjljhouvpmptb.supabase.co/functions/v1/recensioni-natale?action=theme';
const modes=['natale','neutro','halloween'];
const labels={natale:'Natale',neutro:'Neutro',halloween:'Halloween'};
let theme='natale',confirmed=false,revision=0,originals=null;
const domReady=new Promise(resolve=>{if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',resolve,{once:true});else resolve();});
document.documentElement.dataset.cmTheme='natale';
function photoName(name,t=theme){
 return String(name||'').replace(/^foto_(?:natale_|halloween_|neutro_)?(\d{3,12})(\.(?:jpg|jpeg|png|webp))$/i,(_,n,ext)=>'foto_'+(t==='halloween'?'halloween_':t==='natale'?'natale_':'')+n+ext);
}
const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('cm-photo-theme'):null;
function words(s,t){
 if(t==='natale')return s;
 const h=t==='halloween', event=h?'Halloween':'questa esperienza';
 return s.replace(/La magia del Natale ti aspetta ancora!/g,h?'La magia di Halloween ti aspetta ancora!':'Il tuo ricordo ti aspetta ancora!')
 .replace(/la magia del Natale/gi,m=>m[0]===m[0].toUpperCase()?(h?'La magia di Halloween':'La magia di questo momento'):(h?'la magia di Halloween':'la magia di questo momento'))
 .replace(/VIVI LA MAGIA DEL NATALE/g,h?'VIVI LA MAGIA DI HALLOWEEN':'VIVI LA MAGIA DEL MOMENTO')
 .replace(/Buon Natale da Carlo\.Mes!/gi,h?'Buon Halloween da Carlo.Mes!':'Grazie da Carlo.Mes!')
 .replace(/buon Natale/gi,h?'buon Halloween':'buon divertimento')
 .replace(/Natale 2026/gi,h?'Halloween':'Esperienze')
 .replace(/questo Natale/gi,h?'questo Halloween':'questa esperienza')
 .replace(/di Natale/gi,h?'di Halloween':'')
 .replace(/del Natale/gi,h?'di Halloween':'di questa esperienza')
 .replace(/esperienza natalizia/gi,m=>m[0]===m[0].toUpperCase()?(h?'Esperienza di Halloween':'Esperienza Carlo.Mes'):(h?'esperienza di Halloween':'esperienza Carlo.Mes'))
 .replace(/installazione natalizia/gi,h?'installazione a tema Halloween':'installazione')
 .replace(/ricordo natalizio/gi,h?'ricordo di Halloween':'ricordo speciale')
 .replace(/Carlo\.Mes ([•·]) Natale/gi,(_,sep)=>'Carlo.Mes '+sep+' '+(h?'Halloween':'Esperienze'))
 .replace(/🎄/gu,h?'🎃':'✨').replace(/🦌/gu,h?'🦇':'🎈').replace(/⛄/gu,h?'👻':'🎊').replace(/🎅/gu,h?'🕸️':'🎉').replace(/❄️?/gu,h?'🕷️':'✦')
 .replace(/ {2,}/g,' ');
}
function recolor(css,t){
 if(t==='natale')return css;
 const halloween=t==='halloween';
 return css.replace(/#([0-9a-f]{8}|[0-9a-f]{6})(?![0-9a-f])/gi,(full,hex)=>{
 const r=parseInt(hex.slice(0,2),16)/255,g=parseInt(hex.slice(2,4),16)/255,b=parseInt(hex.slice(4,6),16)/255;
 const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min,l=(max+min)/2;
 if(delta<.012)return full;
 let hue=max===r?60*((g-b)/delta%6):max===g?60*((b-r)/delta+2):60*((r-g)/delta+4);
 if(hue<0)hue+=360;
 if(hue<75||hue>178)return full;
 let sat=delta/(1-Math.abs(2*l-1)), newHue=halloween?(l<.27?277:25):213;
 if(halloween&&l>.76)sat=Math.min(.85,sat+.12);
 const chroma=(1-Math.abs(2*l-1))*sat,x=chroma*(1-Math.abs((newHue/60)%2-1)),m=l-chroma/2;
 let v=newHue<60?[chroma,x,0]:newHue<120?[x,chroma,0]:newHue<180?[0,chroma,x]:newHue<240?[0,x,chroma]:newHue<300?[x,0,chroma]:[chroma,0,x];
 return '#'+v.map(z=>Math.round((z+m)*255).toString(16).padStart(2,'0')).join('')+hex.slice(6);
 });
}
function capture(){
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let nodes=[],n;
 while(n=walker.nextNode()){const p=n.parentElement;if(!p||p.closest('script,style,textarea,input,#board,#reviews-items,#gallery,#theme-settings,#theme-confirm,#daily-greeting,.greeting-dialog,.greeting-link'))continue;if(/natale|natalizi|🎄|🎅|🦌|⛄|❄/i.test(n.nodeValue))nodes.push([n,n.nodeValue]);}
 const attrs=[...document.querySelectorAll('[alt],[aria-label],meta[name="description"]')].flatMap(e=>['alt','aria-label','content'].filter(k=>e.hasAttribute(k)&&/natale|natalizi|🎄|🎅|🦌|⛄|❄/i.test(e.getAttribute(k))).map(k=>[e,k,e.getAttribute(k)]));
 originals={nodes,attrs,styles:[...document.querySelectorAll('style:not([data-cm-theme])')].map(e=>[e,e.textContent]),title:document.title};
}
function apply(t,verified=true){
 if(!modes.includes(t))return;
 const changed=t!==theme||verified!==confirmed;
 theme=t;confirmed=verified;
 if(!changed)return;
 revision++;
 if(verified)channel?.postMessage({theme:t});
 document.documentElement.dataset.cmTheme=t;
 document.documentElement.dataset.cmThemeReady=verified?'yes':'no';
 domReady.then(()=>{
 if(!originals)capture();
 const current=theme;
 for(const [e,s] of originals.styles)e.textContent=recolor(s,current);
 for(const [n,s] of originals.nodes)if(n.isConnected)n.nodeValue=words(s,current);
 for(const [e,k,s] of originals.attrs)if(e.isConnected)e.setAttribute(k,words(s,current));
 if(originals.title)document.title=words(originals.title,current);
 const meta=document.querySelector('meta[name="theme-color"]');if(meta){if(!meta.dataset.originalColor)meta.dataset.originalColor=meta.content;meta.content=current==='halloween'?'#f8e6d5':current==='neutro'?'#e7effb':meta.dataset.originalColor;}
 if(current!=='natale'){const gift=document.getElementById('greeting-dialog');if(gift?.open)gift.close();}
 document.dispatchEvent(new CustomEvent('cm-theme-change',{detail:{theme:current,confirmed}}));
 });
}
let refreshInFlight=null;
async function fetchTheme(){
 const started=revision;
 try{
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),8000);
 let data;try{const r=await fetch(API,{cache:'no-store',signal:controller.signal});data=await r.json();if(!r.ok||!data.success||!modes.includes(data.theme))throw Error('Tema non disponibile');}finally{clearTimeout(timeout);}
 if(started===revision&&(!confirmed||theme!==data.theme))apply(data.theme,true);
 return confirmed?theme:null;
 }catch{return confirmed?theme:null;}
}
function refresh(){
 if(refreshInFlight)return refreshInFlight;
 refreshInFlight=fetchTheme().finally(()=>{refreshInFlight=null;});
 return refreshInFlight;
}
if(channel)channel.onmessage=()=>{refresh();};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
window.addEventListener('focus',()=>refresh());
// Sincronizzazione tra dispositivi: una sola richiesta in corso, ogni secondo.
setInterval(refresh,1000);
const ready=refresh();
window.CMTheme={ready,refresh,apply,photoName,words,labels,get revision(){return revision},get current(){return theme},get confirmed(){return confirmed}};
})();