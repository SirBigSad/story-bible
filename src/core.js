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
 shapes:'M4 4h7v7H4zM17.5 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM7.5 14L11 20H4zM14 14h7v7h-7z'
};
const KIND_ICONS=['character','place','faction','creature','item','lore','event','story','note','magic','sun','speech','crown','sword','leaf','gem','mask','tower','ship','scroll','map'];
const SWATCHES=['#e58a6b','#7fb7e0','#c49be6','#9fcf7a','#e8c46a','#8fd4c1','#e07a9a','#d9a7a0','#a9a3b6','#b48cf0','#f0a35e','#6fc3d6','#d4d46a','#ef8fb7','#9aa7f0'];

/* ---------- kinds of entries (built in + your own) ---------- */
const BASE_KINDS={
 character:{label:'Character',plural:'Characters',color:'#e58a6b',icon:'character',fields:['Role','Species','Born','Died','Status','Affiliation','Home','Appearance']},
 place:{label:'Place',plural:'Places',color:'#7fb7e0',icon:'place',fields:['Region','Kind','Founded','Population','Ruler','Climate']},
 faction:{label:'Faction',plural:'Factions',color:'#c49be6',icon:'faction',fields:['Leader','Base','Founded','Goal','Allies','Rivals']},
 creature:{label:'Creature',plural:'Creatures',color:'#9fcf7a',icon:'creature',fields:['Habitat','Diet','Size','Danger']},
 item:{label:'Item',plural:'Items',color:'#e8c46a',icon:'item',fields:['Kind','Owner','Origin','Power']},
 lore:{label:'Lore',plural:'Lore',color:'#8fd4c1',icon:'lore',fields:['Category','Known by','Origin']},
 event:{label:'Event',plural:'Events',color:'#e07a9a',icon:'event',fields:['Year','Location','Who was there','Outcome']},
 story:{label:'Story',plural:'Stories',color:'#d9a7a0',icon:'story',fields:['Status','POV','Setting','Theme']},
 note:{label:'Note',plural:'Notes',color:'#a9a3b6',icon:'note',fields:[]}
};
const KIND_PRESETS=[
 {label:'Magic system',plural:'Magic systems',icon:'magic',color:'#b48cf0',fields:['Source','Cost','Limits','Who can use it','Known effects']},
 {label:'Religion',plural:'Religions',icon:'sun',color:'#f0a35e',fields:['Deities','Beliefs','Rites','Holy places','Followers']},
 {label:'Deity',plural:'Deities',icon:'crown',color:'#d4d46a',fields:['Domain','Symbol','Worshipped by','Temperament']},
 {label:'Language',plural:'Languages',icon:'speech',color:'#6fc3d6',fields:['Spoken in','Script','Sounds','Sample phrase']},
 {label:'Culture',plural:'Cultures',icon:'mask',color:'#ef8fb7',fields:['Homeland','Values','Customs','Food','Dress']},
 {label:'Ship',plural:'Ships',icon:'ship',color:'#9aa7f0',fields:['Class','Captain','Crew','Home port','Built']},
 {label:'Weapon',plural:'Weapons',icon:'sword',color:'#e58a6b',fields:['Wielder','Made by','Material','Powers']},
 {label:'Building',plural:'Buildings',icon:'tower',color:'#7fb7e0',fields:['Location','Built','Owner','Purpose']},
 {label:'Plant',plural:'Plants',icon:'leaf',color:'#9fcf7a',fields:['Habitat','Uses','Dangers']},
 {label:'Spell',plural:'Spells',icon:'gem',color:'#b48cf0',fields:['School','Effect','Cost','Range']}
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
const icon=(name,s=20,c)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]||ICONS.note}" fill="none" stroke="${c||'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const kIcon=(type,s=20)=>{const k=K(type);return icon(k.icon,s,k.color)};
function icBox(e,s=36){const k=K(e.type);const img=e.imgs&&e.imgs[0];return `<span class="ic" style="width:${s}px;height:${s}px;background:${k.color}1f">${img?`<img data-asset="${esc(img)}" alt="">`:icon(k.icon,Math.round(s*.56),k.color)}</span>`}
const kindBox=(type,s=36)=>{const k=K(type);return `<span class="ic" style="width:${s}px;height:${s}px;background:${k.color}1f">${icon(k.icon,Math.round(s*.56),k.color)}</span>`};

/* ---------- storage ---------- */
const KEY='storyBible.v1';
let S;
function blankWorld(name){return{id:uid(),name:name||'New world',desc:'',created:now(),mtime:now(),entries:{},kinds:{},kindFields:{},hiddenKinds:[],cal:{eras:[]},maps:[],styles:[],tomb:{},ignored:[]}}
function migrate(d){
 d.v=2;d.ui=d.ui||{};d.ui.recent=d.ui.recent||{};d.ui.daily=d.ui.daily||{};if(!d.ui.goal)d.ui.goal=500;d.tombWorlds=d.tombWorlds||{};
 for(const w of Object.values(d.worlds)){
  for(const [k,v] of Object.entries(blankWorld()))if(w[k]===undefined&&k!=='id')w[k]=Array.isArray(v)?[]:(v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v);
  w.mtime=w.mtime||w.created||now();if(!w.cal.eras)w.cal.eras=[];
  for(const e of Object.values(w.entries)){e.fields=e.fields||{};e.tags=e.tags||[];e.rels=e.rels||[];e.imgs=e.imgs||[];e.body=e.body||'';e.summary=e.summary||'';e.updated=e.updated||now();if(e.type==='story'&&!e.chapters)e.chapters=[]}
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
  const g=c.getContext('2d');g.fillStyle='#1c1a24';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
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
function entryText(e){return [e.summary,e.body,...Object.values(e.fields||{})].join('\n')}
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
function parseDate(v){
 const s=String(v||'');const m=s.match(/-?\d[\d,]*(\.\d+)?/);if(!m)return null;
 const n=parseFloat(m[0].replace(/,/g,''));const rest=s.replace(m[0],' ');
 let era=null;
 for(const e of W().cal.eras||[]){if(e.abbr&&new RegExp('(^|[^a-z])'+escRe(e.abbr)+'([^a-z]|$)','i').test(rest)){era=e;break}}
 const abs=era?(+era.start||0)+(era.dir<0?-n:n):n;
 return{abs,n,era};
}
function eraOf(abs){
 /* the era whose range holds this year: forward eras run from start up, backward ones from start down */
 let best=null;for(const e of W().cal.eras||[]){const st=+e.start||0;if(e.dir<0?abs<=st:abs>=st){if(!best||Math.abs(abs-st)<Math.abs(abs-(+best.start||0)))best=e}}
 return best;
}

/* ---------- routing (hash, so the phone's back button works) ---------- */
const VIEW={},ACT={};
const ui={q:'',type:'all',sort:'az'};
const listPane=$('listPane'),mainPane=$('mainPane');
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
function parse(){const p=location.hash.slice(1).split('/').map(decodeURIComponent);return{v:p[0]||'wiki',a:p[1],b:p[2],c:p[3]}}
const TABS=[['wiki','Wiki','lore',['wiki','e','edit','new']],['write','Write','story',['write','story','scene','read']],['atlas','Atlas','map',['atlas','web','maps','map']],['timeline','Timeline','event',['timeline']],['more','More','dots',['more','spark','names','check','world','kinds','calendar','sync','goal']]];
function tabOf(v){const t=TABS.find(t=>t[3].includes(v));return t?t[0]:'wiki'}
function drawTabs(active){
 const html=TABS.map(([k,l,ic])=>`<button class="tab${active===k?' on':''}" data-go="${k}">${icon(ic,22,active===k?'#8fd4c1':'#9c95ab')}<span>${l}</span></button>`).join('');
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
  l.innerHTML=list.slice(0,60).map(e=>`<button class="card" data-pk="${e.id}">${icBox(e,32)}<div class="grow"><b>${esc(e.title)}</b><em>${esc(K(e.type).label)}</em></div></button>`).join('')+
  (q.value.trim()&&!byTitle(q.value)?`<button class="card" data-pknew="1">${kindBox(opts.prefer||'note',32)}<div class="grow"><b>Create “${esc(q.value.trim())}”</b><em>New ${esc(K(opts.prefer||'note').label.toLowerCase())}</em></div></button>`:'')||'<p class="note">No entries yet. Type a name to create one.</p>';hydrate(l)};
 q.oninput=draw;draw();setTimeout(()=>q.focus(),30);
 l.onclick=ev=>{const b=ev.target.closest('[data-pk],[data-pknew]');if(!b)return;
  if(b.dataset.pk){closeDlg();fn(b.dataset.pk)}
  else{const t=q.value.trim();const id=uid();const type=opts.prefer||'note';W().entries[id]={id,type,title:t,summary:'',fields:{},body:'',tags:[],rels:[],imgs:[],created:now(),updated:now(),...(type==='story'?{chapters:[]}:{})};save();closeDlg();fn(id);toast('Created '+t)}};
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
 const add=(type,title,summary,fields,body,tags,extra)=>{const e={id:uid(),type,title,summary,fields:fields||{},body:body||'',tags:tags||[],rels:[],imgs:[],created:now(),updated:now(),...(extra||{})};w.entries[e.id]=e;ids[title]=e.id;return e};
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
 return w;
}
