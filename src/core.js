'use strict';
/* core.js: kinds of entries, saving, pictures, text helpers, calendar, routing, dialogs.
   Every other file builds on the globals defined here. */

/* ---------- icons ---------- */
const ICONS={
 character:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6',
 place:'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
 faction:'M5 21V4M5 4h11l-2 4 2 4H5',
 creature:'M4 15c2-6 6-8 10-8 3 0 6 2 6 5s-3 5-7 5H9l-4 3zM15 11h.01',
 item:'M12 3l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 10l6-1z',
 lore:'M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10',
 event:'M7 3v3M17 3v3M4 8h16M5 5h14v15H5zM9 13h2v2H9z',
 story:'M14 4l6 6-10 10H4v-6zM12 6l6 6',
 note:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
 magic:'M12 3c1 4 4 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z',
 sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
 speech:'M4 5h16v11H9l-5 4z',
 crown:'M3 19h18M4 8l4 4 4-7 4 7 4-4-2 9H6z',
 sword:'M14 4h6v6L9 21l-3-3zM5 15l4 4M3 21l3-3',
 leaf:'M5 19C5 10 11 5 20 5c0 9-5 15-14 15M5 19l8-8',
 gem:'M6 3h12l3 6-9 12L3 9zM3 9h18M9 3l3 18 3-18',
 mask:'M3 6c3 1 6 1 9 0 3 1 6 1 9 0v5c0 5-4 9-9 9s-9-4-9-9zM8 11h2M14 11h2',
 tower:'M7 21V9L5 7V3h3v2h2V3h4v2h2V3h3v4l-2 2v12zM10 21v-4h4v4',
 ship:'M3 16h18l-3 4H6zM12 3v13M12 4l6 9h-6M12 6l-5 7h5',
 scroll:'M8 4h10a2 2 0 0 1 0 4M8 4a2 2 0 0 0-2 2v12a2 2 0 0 1-2 2h11a2 2 0 0 0 2-2V8M4 20a2 2 0 0 1-2-2h4',
 map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
 web:'M12 4.5a2 2 0 1 0 0 .01M5 17.5a2 2 0 1 0 0 .01M19 17.5a2 2 0 1 0 0 .01M11 7l-5 9M13 7l5 9M7 18.5h10',
 dots:'M5 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM19 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
 star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
 search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
 check:'M4 12l5 5L20 6',
 cloud:'M7 18h11a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z',
 dice:'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01',
 name:'M4 7V5h16v2M9 5v14M15 19h-6M14 12h6M17 12v7',
 cal:'M7 3v3M17 3v3M4 8h16M5 5h14v15H5zM8 12h8M8 16h5',
 gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
 bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z',
 spark2:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
 tree:'M12 4v4M6 12V9h12v3M6 12v3M18 12v3M9 4h6M3 15h6v5H3zM15 15h6v5h-6z',
 lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
 clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
 board:'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z',
 ruler:'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
 timer:'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2 2M10 2h4',
 upload:'M12 16V4M7 9l5-5 5 5M4 20h16',
 shapes:'M4 4h7v7H4zM17.5 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM7.5 14L11 20H4zM14 14h7v7h-7z'
};
const KIND_ICONS=['character','place','faction','creature','item','lore','event','story','note','magic','sun','speech','crown','sword','leaf','gem','mask','tower','ship','scroll','map'];
const SWATCHES=['#ff8a65','#64b5f6','#b388ff','#81c784','#ffd166','#7ee0c3','#f06292','#ff8fab','#a0a3b1','#9d7bff','#ffab5e','#4dd0e1','#e6e15c','#ff80ab','#8c9eff'];

/* ---------- kinds of entries (built in + your own) ---------- */
const BASE_KINDS={
 character:{label:'Character',plural:'Characters',color:'#ff8a65',icon:'character',fields:['Role','Species','Born','Died','Status','Affiliation','Home','Appearance']},
 place:{label:'Place',plural:'Places',color:'#64b5f6',icon:'place',fields:['Region','Kind','Founded','Population','Ruler','Climate']},
 faction:{label:'Faction',plural:'Factions',color:'#b388ff',icon:'faction',fields:['Leader','Base','Founded','Goal','Allies','Rivals']},
 creature:{label:'Creature',plural:'Creatures',color:'#81c784',icon:'creature',fields:['Habitat','Diet','Size','Danger']},
 item:{label:'Item',plural:'Items',color:'#ffd166',icon:'item',fields:['Kind','Owner','Origin','Power']},
 lore:{label:'Lore',plural:'Lore',color:'#4dd0e1',icon:'lore',fields:['Category','Known by','Origin']},
 event:{label:'Event',plural:'Events',color:'#f06292',icon:'event',fields:['Year','Location','Who was there','Outcome']},
 story:{label:'Story',plural:'Stories',color:'#ff8fab',icon:'story',fields:['Status','POV','Setting','Theme']},
 note:{label:'Note',plural:'Notes',color:'#a0a3b1',icon:'note',fields:[]}
};
const KIND_PRESETS=[
 {label:'Magic system',plural:'Magic systems',icon:'magic',color:'#9d7bff',fields:['Source','Cost','Limits','Who can use it','Known effects']},
 {label:'Religion',plural:'Religions',icon:'sun',color:'#ffab5e',fields:['Deities','Beliefs','Rites','Holy places','Followers']},
 {label:'Deity',plural:'Deities',icon:'crown',color:'#e6e15c',fields:['Domain','Symbol','Worshipped by','Temperament']},
 {label:'Language',plural:'Languages',icon:'speech',color:'#4dd0e1',fields:['Spoken in','Script','Sounds','Sample phrase']},
 {label:'Culture',plural:'Cultures',icon:'mask',color:'#ff80ab',fields:['Homeland','Values','Customs','Food','Dress']},
 {label:'Ship',plural:'Ships',icon:'ship',color:'#8c9eff',fields:['Class','Captain','Crew','Home port','Built']},
 {label:'Weapon',plural:'Weapons',icon:'sword',color:'#ff8a65',fields:['Wielder','Made by','Material','Powers']},
 {label:'Building',plural:'Buildings',icon:'tower',color:'#64b5f6',fields:['Location','Built','Owner','Purpose']},
 {label:'Plant',plural:'Plants',icon:'leaf',color:'#81c784',fields:['Habitat','Uses','Dangers']},
 {label:'Spell',plural:'Spells',icon:'gem',color:'#9d7bff',fields:['School','Effect','Cost','Range']}
];
function kinds(w){
 w=w||W();const out={};
 for(const [k,v] of Object.entries(BASE_KINDS)){if((w.hiddenKinds||[]).includes(k))continue;out[k]={...v,fields:(w.kindFields&&w.kindFields[k])||v.fields,base:true}}
 for(const [k,v] of Object.entries(w.kinds||{}))out[k]={...v,custom:true};
 if(!out.note)out.note={...BASE_KINDS.note,base:true};
 return out;
}
function K(type){const all=kinds();return all[type]||BASE_KINDS[type]||all.note}

/* ---------- small helpers ---------- */
const $=id=>document.getElementById(id);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const now=()=>Date.now();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unesc=s=>String(s).replace(/&(amp|lt|gt|quot|#39);/g,(m,k)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"}[k]));
const escRe=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const norm=s=>String(s||'').trim().toLowerCase();
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const words=s=>{const m=String(s||'').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(x,a,b)=>b||a).match(/[A-Za-z0-9À-￿'’-]+/g);return m?m.length:0};
const plural=(n,w,p)=>n+' '+(n===1?w:(p||w+'s'));
function ago(t){const d=(now()-t)/1000;if(d<60)return'just now';if(d<3600)return Math.floor(d/60)+' min ago';if(d<86400)return Math.floor(d/3600)+' h ago';if(d<86400*30)return Math.floor(d/86400)+' d ago';return new Date(t).toLocaleDateString()}
const icon=(name,s=20,c)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"${c?` style="color:${c}"`:''}><path d="${ICONS[name]||ICONS.note}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const kIcon=(type,s=20)=>{const k=K(type);return icon(k.icon,s,k.color)};
function icBox(e,s=36){const k=K(e.type);const img=e.imgs&&e.imgs[0];return `<span class="ic" style="width:${s}px;height:${s}px;--c:${k.color}">${img?`<img data-asset="${esc(img)}" alt="">`:icon(k.icon,Math.round(s*.56),k.color)}</span>`}
const kindBox=(type,s=36)=>{const k=K(type);return `<span class="ic" style="width:${s}px;height:${s}px;--c:${k.color}">${icon(k.icon,Math.round(s*.56),k.color)}</span>`};

/* ---------- storage ---------- */
const KEY='storyBible.v1';
let S;
function blankWorld(name){return{id:uid(),name:name||'New world',desc:'',created:now(),mtime:now(),entries:{},kinds:{},kindFields:{},hiddenKinds:[],cal:{eras:[],months:[],weekdays:[],moons:[],holidays:[],now:''},maps:[],styles:[],tomb:{},ignored:[],tables:[],stances:{},found:{},review:[],kindHints:{},travel:{unit:'km',walk:30,horse:60,ship:150}}}
function migrate(d){
 d.v=2;d.ui=d.ui||{};d.ui.recent=d.ui.recent||{};d.ui.daily=d.ui.daily||{};if(!d.ui.goal)d.ui.goal=500;d.tombWorlds=d.tombWorlds||{};
 for(const w of Object.values(d.worlds)){
  for(const [k,v] of Object.entries(blankWorld()))if(w[k]===undefined&&k!=='id')w[k]=Array.isArray(v)?[]:(v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v);
  w.mtime=w.mtime||w.created||now();for(const k of ['eras','months','weekdays','moons','holidays'])if(!w.cal[k])w.cal[k]=[];if(w.cal.now===undefined)w.cal.now='';for(const m of w.maps){m.shapes=m.shapes||[]}
  for(const e of Object.values(w.entries)){e.fields=e.fields||{};e.tags=e.tags||[];e.rels=e.rels||[];e.imgs=e.imgs||[];e.body=e.body||'';e.summary=e.summary||'';e.updated=e.updated||now();for(const k of ['secrets','accounts','titles','pop'])if(!e[k])e[k]=[];if(e.type==='story'){if(!e.chapters)e.chapters=[];if(!e.arcs)e.arcs={}}}
 }
 return d;
}
function load(){
 let d=null;try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
 if(!d||!d.worlds||!Object.keys(d.worlds).length){const w=sampleWorld();d={v:2,current:w.id,worlds:{[w.id]:w},ui:{}}}
 d=migrate(d);
 if(!d.worlds[d.current])d.current=Object.keys(d.worlds)[0];
 return d;
}
let saveErr=false;
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(S));saveErr=false}
 catch(e){if(!saveErr){saveErr=true;toast('Could not save on this device. Make a backup in World settings.')}}
 if(window.Sync)Sync.schedule();
}
const W=()=>S.worlds[S.current];
const entries=()=>Object.values(W().entries);
const touch=()=>{W().mtime=now()};
function addWords(n){if(n>0){const d=today();S.ui.daily[d]=(S.ui.daily[d]||0)+n}}
function removeEntry(id){const w=W();const e=w.entries[id];delete w.entries[id];w.tomb[id]=now();return e}
function restoreEntry(e){const w=W();w.entries[e.id]=e;delete w.tomb[e.id];e.updated=now()}

/* ---------- pictures (kept in IndexedDB, they are too big for normal storage) ---------- */
const IDB={
 open(){return this.p||(this.p=new Promise((res,rej)=>{let r;try{r=indexedDB.open('storyBible',1)}catch(e){rej(e);return}r.onupgradeneeded=()=>r.result.createObjectStore('assets');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
 async tx(mode,fn){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction('assets',mode);const st=t.objectStore('assets');const out=fn(st);t.oncomplete=()=>res(out&&out.result!==undefined?out.result:out);t.onerror=()=>rej(t.error)})},
 async get(id){if(ASSETS.has(id))return ASSETS.get(id);let v=null;try{v=await this.tx('readonly',st=>st.get(id))}catch(e){}if(!v)try{v=localStorage.getItem('sbimg:'+id)}catch(e){}if(v)ASSETS.set(id,v);return v||null},
 /* if this device blocks IndexedDB, fall back to normal storage (smaller, but it works) */
 async put(id,data){ASSETS.set(id,data);try{await this.tx('readwrite',st=>st.put(data,id))}catch(e){try{localStorage.setItem('sbimg:'+id,data)}catch(e2){toast('Not enough space on this device for that picture.')}}},
 async keys(){try{return await this.tx('readonly',st=>st.getAllKeys())}catch(e){return[]}}
};
const ASSETS=new Map();
function hydrate(root){(root||document).querySelectorAll('img[data-asset]:not([src])').forEach(async img=>{const v=await IDB.get(img.dataset.asset);if(v)img.src=v;else img.closest('.ic,.thumb,.portrait,.gallery button')?.classList.add('noimg')})}
let imgResolve=null;
function pickImage(max=1400){
 return new Promise(res=>{imgResolve={res,max};const i=$('imgIn');i.value='';i.click()});
}
$('imgIn').onchange=ev=>{
 const f=ev.target.files[0];const job=imgResolve;imgResolve=null;if(!f||!job)return;
 const r=new FileReader();
 r.onload=()=>{const im=new Image();im.onload=async()=>{
  const sc=Math.min(1,job.max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);
  const g=c.getContext('2d');g.fillStyle='#171821';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
  const data=c.toDataURL('image/jpeg',.86);const id='img'+uid();await IDB.put(id,data);job.res({id,w:c.width,h:c.height});
 };im.onerror=()=>toast('That file is not a picture this device can read.');im.src=r.result};
 r.readAsDataURL(f);
};
function viewImage(id){dialog(`<img class="full" data-asset="${esc(id)}" alt=""><div class="row end" style="margin-top:10px"><button class="btn" data-close>Close</button></div>`,'wide');hydrate($('dlg'))}

/* ---------- text: links and simple formatting ---------- */
const LINK=/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
const byTitle=t=>{const n=norm(t);return entries().find(e=>norm(e.title)===n)};
function inline(s){
 s=esc(s);
 s=s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(m,t,shown)=>{const e=byTitle(unesc(t));return `<a class="wl${e?'':' miss'}" data-t="${t.trim()}">${shown||t}</a>`});
 s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g,'$1<em>$2</em>').replace(/(^|[^_\w])_([^_\s][^_]*)_/g,'$1<em>$2</em>');
 return s;
}
function md(src){
 const out=[];let list=null,para=[];
 const flush=()=>{if(para.length){out.push('<p>'+para.map(inline).join('<br>')+'</p>');para=[]}};
 const endList=()=>{if(list){out.push(list==='ol'?'</ol>':'</ul>');list=null}};
 for(const raw of String(src||'').split('\n')){
  const l=raw.trimEnd();let m;
  if(!l.trim()){flush();endList();continue}
  if(/^(\*\*\*|---|⁂)$/.test(l.trim())){flush();endList();out.push('<hr>')}
  else if(m=l.match(/^(#{1,3})\s+(.*)/)){flush();endList();const h=m[1].length<2?2:3;out.push(`<h${h}>${inline(m[2])}</h${h}>`)}
  else if(m=l.match(/^\s*[-*]\s+(.*)/)){flush();if(list!=='ul'){endList();out.push('<ul>');list='ul'}out.push('<li>'+inline(m[1])+'</li>')}
  else if(m=l.match(/^\s*\d+[.)]\s+(.*)/)){flush();if(list!=='ol'){endList();out.push('<ol>');list='ol'}out.push('<li>'+inline(m[1])+'</li>')}
  else if(m=l.match(/^>\s?(.*)/)){flush();endList();out.push('<blockquote>'+inline(m[1])+'</blockquote>')}
  else{endList();para.push(l)}
 }
 flush();endList();return out.join('');
}
const plain=s=>String(s||'').replace(LINK,(m,t,sh)=>sh||t).replace(/[#*>_]/g,'').replace(/\s+/g,' ').trim();
function linkNames(s){const r=new Set();for(const m of String(s||'').matchAll(LINK))r.add(norm(m[1]));return r}
function entryText(e){return [e.summary,e.body,...Object.values(e.fields||{}),...(e.accounts||[]).map(a=>a.source+'\n'+a.text),...(e.secrets||[]).map(s=>s.text)].join('\n')}
function linksIn(e){return linkNames(entryText(e))}
function backlinks(e){const t=norm(e.title);return entries().filter(x=>x.id!==e.id&&linksIn(x).has(t))}
/* neighbours for the web and filters: text links and relationships, both directions */
function neighbours(e){
 const out=new Set();for(const n of linksIn(e)){const x=byTitle(n);if(x&&x.id!==e.id)out.add(x.id)}
 for(const r of e.rels||[])if(W().entries[r.to])out.add(r.to);
 for(const x of entries()){if(x.id===e.id)continue;if((x.rels||[]).some(r=>r.to===e.id))out.add(x.id);else if(linksIn(x).has(norm(e.title)))out.add(x.id)}
 return out;
}

/* ---------- calendar: eras turn "312 AS" into a point on one line ---------- */
const DATE_FIELD=/^(year|date|born|died|founded|built|crowned|began|ended|start|end|written|discovered|destroyed)$|year|date/i;
/* a date can be "312", "312 AS", or with your months: "3 Frostmoot 312 AS". Months make dates sort within a year. */
const yearLen=()=>{const ms=W().cal.months||[];const n=ms.reduce((a,m)=>a+(+m.days||0),0);return n||365};
function monthIndex(s){const ms=W().cal.months||[];let best=-1,bl=0;ms.forEach((m,i)=>{if(m.name&&m.name.length>bl&&new RegExp('(^|[^a-z\\u00C0-\\uFFFF])'+escRe(m.name)+'([^a-z\\u00C0-\\uFFFF]|$)','i').test(s)){best=i;bl=m.name.length}});return best}
function parseDate(v){
 const s=String(v||'');const nums=[...s.matchAll(/-?\d[\d,]*(\.\d+)?/g)];if(!nums.length)return null;
 const mi=monthIndex(s);let yi=0,day=0;
 if(mi>=0&&nums.length>=2){yi=nums.length-1;day=parseFloat(nums[0][0])}
 const n=parseFloat(nums[yi][0].replace(/,/g,''));let rest=s;nums.forEach(m=>{rest=rest.replace(m[0],' ')});
 let era=null;
 for(const e of W().cal.eras||[]){if(e.abbr&&new RegExp('(^|[^a-z])'+escRe(e.abbr)+'([^a-z]|$)','i').test(rest)){era=e;break}}
 const yr=era?(+era.start||0)+(era.dir<0?-n:n):n;
 let frac=0;if(mi>=0){const ms=W().cal.months;let d=0;for(let i=0;i<mi;i++)d+=+ms[i].days||0;d+=Math.max(0,(day||1)-1);frac=d/yearLen()}
 return{abs:yr+frac,year:yr,n,era,month:mi,day:mi>=0?(day||1):0};
}
/* the same moment written in every era, e.g. "312 AS = 952 by the Imperial reckoning" */
function inEra(abs,e){const y=Math.floor(abs);const n=e.dir<0?(+e.start||0)-y:y-(+e.start||0);return n}
function age(e,atAbs){const b=dateField(e,/^born$/i);if(b===null)return null;const d=dateField(e,/^died$/i);if(d!==null&&atAbs>d)return{dead:true,age:Math.floor(d-b)};const a=Math.floor(atAbs-b);return a>=0?{age:a}:null}
function dateField(e,re){for(const [k,v] of Object.entries(e.fields||{}))if(re.test(k)){const d=parseDate(v);if(d)return d.abs}return null}
const storyNow=()=>{const d=parseDate(W().cal.now);return d?d.abs:null};
function eraOf(abs){
 /* the era whose range holds this year: forward eras run from start up, backward ones from start down */
 let best=null;for(const e of W().cal.eras||[]){const st=+e.start||0;if(e.dir<0?abs<st:abs>=st){if(!best||Math.abs(abs-st)<Math.abs(abs-(+best.start||0)))best=e}}
 if(!best)for(const e of W().cal.eras||[])if(e.dir<0&&abs<=(+e.start||0))best=e;
 return best;
}

/* ---------- routing (hash, so the phone's back button works) ---------- */
const VIEW={},ACT={};
const ui={q:'',type:'all',sort:'az'};
const listPane=$('listPane'),mainPane=$('mainPane');
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
function parse(){const p=location.hash.slice(1).split('/').map(decodeURIComponent);return{v:p[0]||'wiki',a:p[1],b:p[2],c:p[3]}}
const TABS=[['wiki','Wiki','lore',['wiki','e','edit','new','tree']],['write','Write','story',['write','story','scene','read','board','arc','revise']],['atlas','Atlas','map',['atlas','web','maps','map','places','factions']],['timeline','Timeline','event',['timeline']],['more','More','dots',['more','spark','names','check','world','kinds','calendar','sync','guide','foundations','health','gen','tables','secrets','look','publish']]];
function tabOf(v){const t=TABS.find(t=>t[3].includes(v));return t?t[0]:'wiki'}
const TAB_COLORS={wiki:'#7ee0c3',write:'#ff8fab',atlas:'#64b5f6',timeline:'#ffab5e',more:'#b388ff'};
function drawTabs(active){
 const html=TABS.map(([k,l,ic])=>`<button class="tab${active===k?' on':''}" data-go="${k}" style="--tc:${TAB_COLORS[k]}">${icon(ic,22)}<span>${l}</span></button>`).join('');
 $('tabsTop').innerHTML=html;$('tabsBottom').innerHTML=html;
}
let leaving=null;
function route(){
 if(leaving){try{leaving()}catch(e){}leaving=null}
 document.body.classList.remove('focus');
 const r=parse();const w=W();
 $('worldName').textContent=w.name;$('worldSub').textContent=plural(entries().length,'entry','entries');
 document.title=w.name+' · Story Bible';
 const tab=tabOf(r.v);drawTabs(tab);
 const inWiki=tab==='wiki';
 document.body.classList.toggle('full',!inWiki);
 $('fab').style.display=(r.v==='wiki'||r.v==='e')?'flex':'none';
 if(inWiki)VIEW.list();
 let detail=true;
 const fn=VIEW[r.v];
 if(fn&&r.v!=='wiki'){if(fn(r)===false){detail=false;VIEW.welcome()}}
 else{detail=false;VIEW.welcome()}
 document.body.classList.toggle('detail',detail||!inWiki);
 mainPane.scrollTop=0;
 hydrate(document);
}
window.addEventListener('hashchange',route);

/* ---------- dialogs, toasts ---------- */
function dialog(html,cls){const d=$('dlg');d.className='dlg'+(cls?' '+cls:'');d.innerHTML=html;$('scrim').classList.add('on')}
function closeDlg(){$('scrim').classList.remove('on')}
const dlgOpen=()=>$('scrim').classList.contains('on');
$('scrim').addEventListener('click',e=>{if(e.target.id==='scrim'||e.target.closest('[data-close]'))closeDlg()});
function ask(title,text,okLabel,fn){dialog(`<h3>${esc(title)}</h3><p>${esc(text)}</p><div class="row end"><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="okb">${esc(okLabel)}</button></div>`);$('okb').onclick=()=>{closeDlg();fn()}}
function askText(title,label,val,okLabel,fn,type){dialog(`<h3>${esc(title)}</h3><label class="f"><span>${esc(label)}</span><input class="in" id="askIn" type="${type||'text'}" value="${esc(val)}"></label><div class="row end"><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="okb">${esc(okLabel)}</button></div>`);const i=$('askIn');setTimeout(()=>{i.focus();i.select()},30);const ok=()=>{const v=i.value.trim();if(v){closeDlg();fn(v)}};$('okb').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()}}
/* pick an entry from a searchable list; offers to create a new one with the typed name */
function pickEntry(title,opts,fn){
 opts=opts||{};
 dialog(`<h3>${esc(title)}</h3><input class="in" id="pkq" placeholder="Search or type a new name" autocomplete="off"><div class="picklist" id="pkl"></div><div class="row end"><button class="btn ghost" data-close>Cancel</button></div>`);
 const q=$('pkq'),l=$('pkl');
 const draw=()=>{const s=norm(q.value);let list=entries().filter(e=>(!opts.filter||opts.filter(e))&&(!s||norm(e.title).includes(s)));
  list.sort((a,b)=>(opts.prefer&&(b.type===opts.prefer)-(a.type===opts.prefer))||a.title.localeCompare(b.title));
  l.innerHTML=(opts.extra?`<button class="card" data-pk="__extra">${icon('note',22)}<div class="grow"><b>${esc(opts.extra.label)}</b></div></button>`:'')+list.slice(0,60).map(e=>`<button class="card" data-pk="${e.id}">${icBox(e,32)}<div class="grow"><b>${esc(e.title)}</b><em>${esc(K(e.type).label)}</em></div></button>`).join('')+
  (q.value.trim()&&!byTitle(q.value)?`<button class="card" data-pknew="1">${kindBox(kinds()[opts.prefer]?opts.prefer:'note',32)}<div class="grow"><b>Create “${esc(q.value.trim())}”</b><em>New ${esc(K(kinds()[opts.prefer]?opts.prefer:'note').label.toLowerCase())}</em></div></button>`:'')||'<p class="note">No entries yet. Type a name to create one.</p>';hydrate(l)};
 q.oninput=draw;draw();setTimeout(()=>q.focus(),30);
 l.onclick=ev=>{const b=ev.target.closest('[data-pk],[data-pknew]');if(!b)return;
  if(b.dataset.pk==='__extra'){closeDlg();fn(opts.extra.id);return}
  if(b.dataset.pk){closeDlg();fn(b.dataset.pk)}
  else{const t=q.value.trim();const id=uid();const type=opts.prefer||'note';W().entries[id]={id,type:kinds()[type]?type:'note',title:t,summary:'',fields:{},body:'',tags:[],rels:[],imgs:[],secrets:[],accounts:[],titles:[],pop:[],created:now(),updated:now(),...(type==='story'?{chapters:[],arcs:{}}:{})};save();closeDlg();fn(id);toast('Created '+t)}};
}
let tt;
function toast(msg,btn,fn){$('toastMsg').textContent=msg;const b=$('toastBtn');b.style.display=btn?'':'none';b.textContent=btn||'';b.onclick=()=>{fn&&fn();$('toast').classList.remove('on')};$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),btn?6000:2600)}
window.appToast=m=>toast(m);

/* save a text file: the Android app opens a save screen, a browser downloads it */
function saveFile(name,mime,text){
 if(typeof Android!=='undefined'){if(Android.saveFile){Android.saveFile(name,mime,text);return}if(Android.saveBackup){Android.saveBackup(name,text);return}}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:mime}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast('Saved '+name)}
 catch(e){copyText(text)}
}
function copyText(txt,label){
 const fallback=()=>{dialog(`<h3>${esc(label||'Copy this')}</h3><p>Select all and copy it.</p><textarea class="in" id="cpy" style="min-height:200px">${esc(txt)}</textarea><div class="row end" style="margin-top:10px"><button class="btn pri" data-close>Done</button></div>`);const t=$('cpy');t.focus();t.select()};
 try{navigator.clipboard.writeText(txt).then(()=>toast('Copied'),fallback)}catch(e){fallback()}
}

/* ---------- the sample world ---------- */
function sampleWorld(){
 const w=blankWorld('The Shattered Coast');
 w.sample=true;w.desc='A sample world to show how everything links together. Delete it in World settings whenever you like.';
 w.cal.eras=[{id:uid(),name:'Before the Sundering',abbr:'BS',start:0,dir:-1},{id:uid(),name:'After the Sundering',abbr:'AS',start:0,dir:1}];
 const ids={};
 const add=(type,title,summary,fields,body,tags,extra)=>{const e={id:uid(),type,title,summary,fields:fields||{},body:body||'',tags:tags||[],rels:[],imgs:[],secrets:[],accounts:[],titles:[],pop:[],created:now(),updated:now(),...(extra||{})};w.entries[e.id]=e;ids[title]=e.id;return e};
 const mara=add('character','Mara Vell','Smuggler captain who owes everyone and trusts no one.',{Role:'Captain of the Gull\'s Debt',Species:'Human',Born:'288 AS',Status:'Alive, wanted',Affiliation:'[[The Salt Guild]] (formerly)',Home:'[[Port Ashen]]'},
  '## Who she is\nMara grew up on the docks of [[Port Ashen]] and ran her first cargo at fourteen. She left [[The Salt Guild]] after [[Harrow Quill]] sold out her crew.\n\n## What she wants\n- To clear her debt before the guild collects it in blood\n- To learn why the [[Tide Compass]] always points her home\n\n> "Every port is a promise someone else made."',['protagonist','sailor']);
 const quill=add('character','Harrow Quill','Guildmaster of the Salt Guild. Patient, polite, ruthless.',{Role:'Guildmaster',Species:'Human',Born:'251 AS',Affiliation:'[[The Salt Guild]]',Home:'[[Port Ashen]]'},
  'Quill rose by buying the debts of rival captains. He wants the [[Tide Compass]] back and will spend any number of ships to get it.',['antagonist']);
 add('place','Port Ashen','A free port built in the ash of the old capital.',{Region:'Shattered Coast',Kind:'Free port',Founded:'112 AS',Population:'About 40,000',Ruler:'[[The Salt Guild]]',Climate:'Fog, salt wind, grey summers'},
  'Port Ashen sits on the largest piece of the old mainland left after [[The Sundering]]. Its harbor is ringed by black stone; [[Glass Eels]] glow under the piers at night.',['city','harbor']);
 add('place','Old Varun','The drowned imperial capital, now a reef of towers.',{Region:'Inner Sound',Kind:'Ruin',Founded:'640 BS'},'Before [[The Sundering]], Old Varun was the seat of the empire. Its spires still break the surface at low tide.',['ruin']);
 add('faction','The Salt Guild','Merchant guild that owns the harbors and most of the debts.',{Leader:'[[Harrow Quill]]',Base:'[[Port Ashen]]',Founded:'112 AS',Goal:'Control every harbor on the coast',Rivals:'Free captains like [[Mara Vell]]'},
  'The guild began as a co-op of fishers after [[The Sundering]]. Today it lends money for ships and collects with interest.',['guild']);
 add('item','Tide Compass','A brass compass that points toward what its holder most fears losing.',{Kind:'Relic',Owner:'[[Mara Vell]]',Origin:'[[Old Varun]], before [[The Sundering]]',Power:'Points to what you fear losing'},
  'Its needle is a sliver of something that hums near seawater. See [[Tidecalling]].',['relic','mystery']);
 add('event','The Sundering','The night the mainland broke into a thousand islands.',{Year:'0 AS',Location:'The whole coast',Outcome:'The old empire ends; the calendar restarts'},
  'Nobody agrees on the cause. Some blame failed [[Tidecalling]]; the guild says it was simply an earthquake. [[Old Varun]] sank in a single night.',['history']);
 add('event','Founding of the Salt Guild','Fishers band together in the ruins.',{Year:'112 AS',Location:'[[Port Ashen]]',Outcome:'[[The Salt Guild]] is formed'},'',['history']);
 add('event','The Gull\'s Debt is seized','The guild impounds Mara\'s ship.',{Year:'309 AS',Location:'[[Port Ashen]]','Who was there':'[[Mara Vell]], [[Harrow Quill]]',Outcome:'Mara steals it back the same night'},'',['history']);
 add('lore','Tidecalling','The forbidden art of speaking to the sea.',{Category:'Magic','Known by':'Almost no one alive'},
  'Tidecallers bargained with currents and storms. The guild burned their books after [[The Sundering]].',['magic']);
 add('creature','Glass Eels','Translucent eels that glow when danger is near.',{Habitat:'Harbors of the Shattered Coast',Diet:'Plankton, scraps',Size:'Arm length',Danger:'Harmless, but they go dark before storms'},'',['sea']);
 mara.rels.push({to:ids['Harrow Quill'],label:'enemy of'},{to:ids['Tide Compass'],label:'carries'});
 quill.rels.push({to:ids['The Salt Guild'],label:'leads'});
 w.entries[ids['The Salt Guild']].rels.push({to:ids['Port Ashen'],label:'rules'});
 const sc=(title,pov,place,cast,summary,text,status)=>({id:uid(),title,status:status||'Draft',pov:ids[pov]||'',place:ids[place]||'',cast:cast.map(c=>ids[c]),summary,text,updated:now()});
 add('story','The Debt Comes Due','Mara comes home to find her last debt has been bought.',{Status:'Drafting',POV:'[[Mara Vell]]',Setting:'[[Port Ashen]]',Theme:'What we owe each other'},
  'A heist story about debt, loyalty and a compass that knows too much.',['draft'],{target:60000,chapters:[
  {id:uid(),title:'Chapter 1: Fog',scenes:[
   sc('Into the harbor','Mara Vell','Port Ashen',['Mara Vell'],'Mara slips into port under guild lanterns.','The fog came in before the bells did. [[Mara Vell]] kept the *Gull\'s Debt* dark and let the tide carry her past the guild lanterns, one by one.\n\nUnder the piers the [[Glass Eels]] were glowing. That was never a good sign.'),
   sc('An old friend','Mara Vell','Port Ashen',['Mara Vell','Harrow Quill'],'Quill is waiting on the dock with her debt in his hand.','',"Idea")]},
  {id:uid(),title:'Chapter 2: The Compass',scenes:[sc('Needle','Mara Vell','',['Mara Vell'],'The Tide Compass swings toward Old Varun.','','Idea')]}]});

 /* round 3 sample: calendar, cultures, languages, family, titles, secrets, legends, stances */
 Object.assign(w.cal,{months:['Frostmoot','Thawing','Seedtime','Bloom','Highsun','Harvest','Leaffall','Longnight'].map(n=>({name:n,days:45})),weekdays:['Sunday','Moonday','Tideday','Windday','Fireday','Restday'],moons:[{name:'Pale moon',cycle:30,offset:0}],holidays:[{name:'Night of Lanterns',month:7,day:45},{name:'Guild Day',month:4,day:1}],now:'310 AS'});
 w.kinds.kculture={label:'Culture',plural:'Cultures',icon:'mask',color:'#ff80ab',fields:['Homeland','Values','Customs','Food','Dress'],hints:{}};
 w.kinds.klanguage={label:'Language',plural:'Languages',icon:'speech',color:'#4dd0e1',fields:['Spoken in','Script','Sounds','Sample phrase'],hints:{}};
 w.found={premise:'A drowned empire where debt is the only law.',tone:'Salt-stained and tense, with warmth between people who have nothing.',unusual:'The sea remembers, and a few can still ask it questions.'};
 const dock=add('kculture','Ashen Dockfolk','The harbor families of Port Ashen: superstitious, loyal, always owed something.',{Homeland:'[[Port Ashen]]',Values:'Paying debts, keeping secrets',Customs:'Lanterns in every window on the Night of Lanterns',Food:'Smoked eel, black bread'},'',['culture']);dock.nameStyle='coastal';
 const lang=add('klanguage','Old Varunic','The language of the drowned empire, now spoken only in prayers and curses.',{'Spoken in':'[[Old Varun]], once','Script':'Hooked runes'},'',['language']);
 lang.words=[['varun','deep city'],['ashka','ash, ruin'],['meltra','debt'],['soren','tide'],['olvash','compass, guide'],['teyl','lantern'],['karuun','storm'],['velis','promise'],['durash','salt'],['emberu','home']].map(([w2,m])=>({w:w2,mean:m,pos:'noun',notes:''}));
 const orsa=add('character','Orsa Quill','Harrow\'s mother, who turned a fishing co-op into an empire of debts.',{Role:'Former guildmaster',Species:'Human',Born:'220 AS',Died:'290 AS',Affiliation:'[[The Salt Guild]]'},'',['history']);
 orsa.rels.push({to:ids['Harrow Quill'],label:'parent of'});
 w.entries[ids['The Salt Guild']].titles.push({id:uid(),name:'Guildmaster of the Salt Guild',holders:[{who:orsa.id,from:'262 AS',to:'290 AS'},{who:ids['Harrow Quill'],from:'290 AS',to:''}]});
 w.entries[ids['Port Ashen']].pop.push({who:dock.id,pct:70},{who:'',label:'Island traders',pct:20},{who:'',label:'Everyone else',pct:10});
 w.entries[ids['Port Ashen']].parent='';
 w.entries[ids['Tide Compass']].secrets.push({id:uid(),text:'The compass was made by [[Mara Vell]]\'s mother, a tidecaller the guild drowned.',knownBy:[ids['Harrow Quill']]});
 w.entries[ids['The Sundering']].accounts.push({id:uid(),source:'[[The Salt Guild]]\'s official history',text:'An earthquake, nothing more. Talk of tidecallers is superstition spread by people who owe us money.'},{id:uid(),source:'Dockside legend',text:'The sea was asked one question too many, and it answered by taking everything.'});
 const free=add('faction','The Free Captains','Smugglers and independents who refuse to pay the guild.',{Leader:'Nobody, on purpose',Base:'Wherever the tide allows',Goal:'Open harbors for everyone'},'',['faction']);
 w.stances[[ids['The Salt Guild'],free.id].sort().join('|')]='war';
 mara.rels.push({to:free.id,label:'member of'});
 return w;
}

/* ---------- what each field is asking for ---------- */
const FIELD_HINTS={
 role:'What they do: their job or place in society, and their part in the story.',species:'What kind of being they are (human, elf, android…).',born:'When they were born. Use your calendar, like “288 AS”, so it lands on the timeline.',died:'When they died, if they have. Leave empty if alive.',status:'Where they stand right now: alive, missing, exiled, wanted…',affiliation:'Groups, families or factions they belong to. Use [[links]].',home:'Where they live or come from. Link the place.',appearance:'What someone notices first: build, face, clothes, voice, a telling detail.',
 region:'The larger area this sits in.',kind:'What sort of thing it is (city, ruin, forest; relic, weapon…).',founded:'When it was founded or first settled.',population:'Roughly how many live here, and who.',ruler:'Who is in charge here. Link the person or faction.',climate:'Weather and seasons, and how they shape daily life.',
 leader:'Who leads it now.',base:'Where it is headquartered.',goal:'What it wants most, in one line.',allies:'Who it works with. Use [[links]].',rivals:'Who it competes or fights with.',
 habitat:'Where it lives.',diet:'What it eats, and what eats it.',size:'How big it is, compared to something familiar.',danger:'How dangerous it is, and to whom.',
 owner:'Who has it now.',origin:'Where it came from, or who made it.',power:'What it can do, and what it costs to use.',
 category:'What area of lore this is (magic, religion, history, science…).','known by':'Who knows about this: everyone, scholars, one secret order…',
 year:'When it happened. Use your calendar, like “309 AS”.',date:'When it happened. Use your calendar.',location:'Where it happened. Link the place.','who was there':'Who took part. Link each person or faction.',outcome:'What changed because of it.',
 pov:'Whose eyes the story is told through.',setting:'Where and when the story takes place.',theme:'The question or idea the story keeps circling.',
 source:'Where the power or belief comes from.',cost:'What it costs to use: price, pain, time, memory…',limits:'What it can never do. Limits make magic interesting.','who can use it':'Who has access, and why not everyone.','known effects':'Things it has been seen to do.',
 deities:'The gods or powers involved.',beliefs:'What followers hold to be true.',rites:'Rituals, prayers, holy days.','holy places':'Sacred sites. Link places.',followers:'Who believes, and how many.',
 domain:'What this god rules over.',symbol:'The sign people use for them.','worshipped by':'Who prays to them.',temperament:'How they act toward mortals.',
 'spoken in':'Where people speak it.',script:'How it is written, if it is.',sounds:'What it sounds like to outsiders.','sample phrase':'A phrase and its meaning.',
 homeland:'Where this culture comes from.',values:'What they prize above all.',customs:'Everyday habits, greetings, taboos.',food:'What they eat on an ordinary day and at feasts.',dress:'What they wear and what it signals.',
 class:'What type of ship or vehicle.',captain:'Who commands it.',crew:'How many, and who.','home port':'Where it is based.',built:'When it was built.',
 wielder:'Who uses it.','made by':'Who made it.',material:'What it is made of.',powers:'Anything special it can do.',
 purpose:'What it is used for.',uses:'What people use it for.',dangers:'What can go wrong.',school:'What tradition it belongs to.',effect:'What happens when it is cast.',range:'How far it reaches.'
};
/* examples shown inside each empty box */
const FIELD_EXAMPLES={
 role:'e.g. Smuggler captain, spymaster',species:'e.g. Human, half-elf, river spirit',born:'e.g. 288 AS',died:'e.g. 340 AS, or leave empty',status:'e.g. Alive, missing, exiled, wanted',affiliation:'e.g. [[The Iron Circle]], House Varn',home:'e.g. [[Highmoor]]',appearance:'e.g. Tall, salt-grey braid, a scar through one eyebrow',
 region:'e.g. The Shattered Coast',kind:'e.g. Free port, ruined fortress, holy grove',founded:'e.g. 112 AS',population:'e.g. About 40,000, mostly fisherfolk',ruler:'e.g. [[The Iron Circle]]',climate:'e.g. Foggy, cold summers, violent winter storms',
 leader:'e.g. [[Lord Aldric]]',base:'e.g. [[Highmoor]]',goal:'e.g. Control every harbor on the coast',allies:'e.g. [[The Free Cities]]',rivals:'e.g. The Crown, the temple',
 habitat:'e.g. Deep caves, coastal reefs',diet:'e.g. Fish and carrion',size:'e.g. Size of a horse',danger:'e.g. Harmless unless cornered',
 owner:'e.g. [[Elena Voss]]',origin:'e.g. Forged in [[the old capital]] long ago',power:'e.g. Points toward what you fear losing',
 category:'e.g. Magic, religion, history',known_by:'e.g. Only the high priests',
 year:'e.g. 312 AS',date:'e.g. 3 Frostmoot 312 AS',location:'e.g. [[Highmoor]]',who_was_there:'e.g. [[Elena Voss]], [[Lord Aldric]]',outcome:'e.g. The guild seizes the harbor',
 pov:'e.g. [[Elena Voss]]',setting:'e.g. [[Highmoor]], the winter of 312 AS',theme:'e.g. What we owe each other',
 source:'e.g. Blood, starlight, bargains with the sea',cost:'e.g. A memory for every spell',limits:'e.g. Cannot raise the dead or work over running water',who_can_use_it:'e.g. Only those born during a storm',known_effects:'e.g. Calming waves, finding lost things',
 deities:'e.g. The Drowned Mother, the Lantern God',beliefs:'e.g. The sea keeps the souls of the drowned',rites:'e.g. Lanterns floated out on the longest night',holy_places:'e.g. [[the old capital]]',followers:'e.g. Most of the dockfolk',
 domain:'e.g. Storms and second chances',symbol:'e.g. A broken anchor',worshipped_by:'e.g. Sailors and widows',temperament:'e.g. Generous, but never forgets a slight',
 spoken_in:'e.g. [[the old capital]], once',script:'e.g. Hooked runes, read right to left',sounds:'e.g. Soft, full of hissing s sounds',sample_phrase:'e.g. "Velis soren" (the tide keeps promises)',
 homeland:'e.g. [[Highmoor]]',values:'e.g. Loyalty, paying your debts',customs:'e.g. Never whistle on a boat',food:'e.g. Smoked eel, black bread',dress:'e.g. Oilskin coats, knotted bracelets',
 class:'e.g. Two-masted smuggling sloop',captain:'e.g. [[Elena Voss]]',crew:'e.g. Twelve, mostly runaways',home_port:'e.g. [[Highmoor]]',built:'e.g. 290 AS',
 wielder:'e.g. [[Lord Aldric]]',made_by:'e.g. The last smith of Varun',material:'e.g. Sea-glass and black iron',powers:'e.g. Cuts through any rope',
 purpose:'e.g. Customs house and debt prison',uses:'e.g. Brewed into a sleeping tea',dangers:'e.g. Poisonous if eaten raw',school:'e.g. Stormweaving',effect:'e.g. Turns the next wave aside',range:'e.g. As far as you can see the water',
 motto:'e.g. "Every debt is paid"',age:'e.g. 34',title:'e.g. Guildmaster',family:'e.g. [[Mira Voss]] (mother)',occupation:'e.g. Net-mender',personality:'e.g. Dry humor, slow to trust, fiercely loyal'
};
function fieldExample(type,field){const own=(K(type).hints||{})[field]||((W().kindHints||{})[type]||{})[field];const ex=FIELD_EXAMPLES[field.toLowerCase().replace(/\s+/g,'_')];if(ex)return ex;if(own)return own;const h=FIELD_HINTS[field.toLowerCase()];if(h)return h;return DATE_FIELD.test(field)?'e.g. 312 AS':'Describe the '+field.toLowerCase()}
function fieldHint(type,field){const k=K(type);const own=(k.hints||{})[field]||((W().kindHints||{})[type]||{})[field];return own||FIELD_HINTS[field.toLowerCase()]||''}

/* ---------- ripple check: when an entry changes, linked entries may need a look ---------- */
function ripple(e,before){
 if(!before)return;const changed=before.title!==e.title||before.summary!==e.summary||JSON.stringify(before.fields)!==JSON.stringify(e.fields);if(!changed)return;
 const w=W();const ids=new Set();for(const x of entries()){if(x.id===e.id)continue;if(linksIn(x).has(norm(e.title))||linksIn(x).has(norm(before.title))||(x.rels||[]).some(r=>r.to===e.id))ids.add(x.id)}
 w.review=(w.review||[]).filter(r=>!(r.because===e.id&&ids.has(r.id)));for(const id of ids)w.review.push({id,because:e.id,t:now()});
 if(w.review.length>200)w.review=w.review.slice(-200);
}
function reviewFor(id){return (W().review||[]).filter(r=>r.id===id&&W().entries[r.because])}

/* ---------- version history: older copies of entries, kept on this device ---------- */
async function saveVersion(e){
 if(!e)return;const key='hist:'+e.id;let list=[];try{list=JSON.parse(await IDB.get(key)||'[]')}catch(x){}
 const snap=JSON.stringify(e);if(list.length&&list[0].d===snap)return;
 if(list.length&&now()-list[0].t<5*60000&&e.type==='story'){list[0]={t:now(),d:snap}}else list.unshift({t:now(),d:snap});
 list=list.slice(0,40);ASSETS.delete(key);await IDB.put(key,JSON.stringify(list));ASSETS.delete(key);
}
async function versions(id){ASSETS.delete('hist:'+id);try{const v=JSON.parse(await IDB.get('hist:'+id)||'[]');ASSETS.delete('hist:'+id);return v}catch(e){return[]}}

/* ---------- binary files: .docx and .epub are zip files ---------- */
function saveBinary(name,mime,bytes){
 if(typeof Android!=='undefined'&&Android.saveBase64){let b='';for(let i=0;i<bytes.length;i+=0x8000)b+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));Android.saveBase64(name,mime,btoa(b));return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:mime}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast('Saved '+name)}catch(e){toast('Could not save the file here.')}
}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function makeZip(files){
 /* files: [{name, data: string|Uint8Array}], stored without compression */
 const enc=new TextEncoder();const parts=[],cen=[];let off=0;
 for(const f of files){const nm=enc.encode(f.name);const d=typeof f.data==='string'?enc.encode(f.data):f.data;const c=crc32(d);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
  parts.push(new Uint8Array(h.buffer),nm,d);
  const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint32(16,c,true);ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);
  cen.push(new Uint8Array(ch.buffer),nm);off+=30+nm.length+d.length}
 const cs=cen.reduce((a,b)=>a+b.length,0);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
 const all=[...parts,...cen,new Uint8Array(e.buffer)];const out=new Uint8Array(all.reduce((a,b)=>a+b.length,0));let p=0;for(const a of all){out.set(a,p);p+=a.length}return out;
}
const xesc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
