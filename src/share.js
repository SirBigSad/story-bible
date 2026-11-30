'use strict';
/* share.js: publish a read-only wiki of your world, import notes from Markdown files,
   appearance settings, quick capture of ideas, and the More menu. */

/* ---------- More ---------- */
VIEW.more=function(){
 const issues=checkWorld().filter(i=>i.sev==='w').length;const sync=Sync.cfg();const h=worldHealth();const secrets=entries().reduce((n,e)=>n+(e.secrets||[]).length,0);
 const item=(go,ic,col,title,sub)=>`<button class="card" data-go="${go}">${icon(ic,24,col)}<div class="grow"><b>${title}</b><span class="s">${sub}</span></div></button>`;
 mainPane.innerHTML=`<div class="wrap"><h2 class="v">More</h2><p class="lead">Tools for building, checking and sharing your world.</p>
 <h4 class="note">Build</h4><div class="menu">
 ${item('guide','spark2','#8fd4c1','World guide',h.score+'% filled out · next steps and Claude')}
 ${item('foundations','spark2','#e8c46a','World foundations','The big questions every world needs')}
 ${item('gen','dice','#d9a7a0','Generators','Settlements, characters, your own tables')}
 ${item('names','name','#e8c46a','Name generator','Names for people, places and cultures')}
 ${item('spark','dice','#d9a7a0','Story spark','Random situations built from your cast')}
 ${item('secrets','lock','#e8c46a','Secrets',secrets?plural(secrets,'secret')+' · who knows what':'Track who knows what')}
 </div><h4 class="note sec">Check</h4><div class="menu">
 ${item('check','check',issues?'#e3876f':'#8fd4c1','Continuity check',issues?plural(issues,'problem')+' found':'Looks consistent')}
 ${item('health','shapes','#8fd4c1','World health','Which parts and entries are thinnest')}
 </div><h4 class="note sec">Set up</h4><div class="menu">
 ${item('kinds','shapes','#c49be6','Entry kinds','Make your own: magic systems, religions, ships…')}
 ${item('calendar','cal','#e07a9a','Calendar','Eras, months, weekdays, moons, holidays')}
 ${item('look','gear','#9c95ab','Appearance','Text size, writing font, link previews')}
 ${item('world','place','#7fb7e0','World settings','Name, worlds, backup and restore')}
 </div><h4 class="note sec">Share</h4><div class="menu">
 ${item('publish','upload','#7fb7e0',"Reader's wiki",'A read-only website of your world, spoilers removed')}
 ${item('sync','cloud',sync.token?'#8fd4c1':'#9c95ab','Sync',sync.token?'On · '+(sync.last?'last synced '+ago(sync.last):'not synced yet'):'Keep your phone and PC in step')}
 ${item('write','story','#d9a7a0','Writing goal',(S.ui.daily[today()]||0)+' of '+S.ui.goal+' words today')}
 </div></div>`;
};

/* ---------- appearance ---------- */
function applyLook(){const b=document.body;b.className=b.className.replace(/\b(ts|wf)-\S+/g,'').trim();b.classList.add('ts-'+(S.ui.textSize||'m'),'wf-'+(S.ui.writeFont||'serif'))}
VIEW.look=function(){
 const opt=(key,val,label)=>`<button class="chip${(S.ui[key]||({textSize:'m',writeFont:'serif'})[key])===val?' on':''}" data-a="look" data-k="${key}" data-v="${val}">${label}</button>`;
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">Appearance</h2>
 <div class="box"><h3>Text size</h3><div class="chips wrapc">${opt('textSize','s','Small')}${opt('textSize','m','Medium')}${opt('textSize','l','Large')}${opt('textSize','xl','Extra large')}</div><small class="hint">For pages and the writing area.</small></div>
 <div class="box"><h3>Writing font</h3><div class="chips wrapc">${opt('writeFont','serif','Book')}${opt('writeFont','sans','Clean')}${opt('writeFont','mono','Typewriter')}${opt('writeFont','easy','Easy to read')}</div><small class="hint">Used while writing scenes and in the read-through.</small>
 <div class="manu" style="margin:12px 0 0;max-width:none;font-size:calc(18px*var(--fs,1))">The fog came in before the bells did. Mara kept the ship dark and let the tide carry her past the guild lanterns.</div></div>
 <div class="box"><h3>Links</h3><label class="row" style="flex-wrap:nowrap"><input type="checkbox" id="lkPrev" ${S.ui.previews!==false?'checked':''} style="width:22px;height:22px"><span class="grow">Tapping a [[link]] shows a quick preview first</span></label></div>
 <div class="box"><h3>Your name</h3><input class="in" id="lkAuth" value="${esc(S.ui.author||'')}" placeholder="For title pages when exporting"></div></div>`;
 $('lkPrev').onchange=ev=>{S.ui.previews=ev.target.checked;save()};$('lkAuth').onchange=ev=>{S.ui.author=ev.target.value.trim();save()};
};
ACT.look=el=>{S.ui[el.dataset.k]=el.dataset.v;save();applyLook();route()};

/* ---------- quick capture ---------- */
$('capBtn').onclick=()=>{
 dialog(`<h3>${icon('bulb',20,'#e8c46a')} Jot down an idea</h3><textarea class="in" id="capT" style="min-height:120px" placeholder="A name, a what-if, a scene… sort it out later."></textarea><p class="note">It's saved as an idea to sort; find it under “Ideas to sort” in the wiki.</p><div class="row end"><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="capOk">Save idea</button></div>`);
 const t=$('capT');setTimeout(()=>t.focus(),30);
 $('capOk').onclick=()=>{const v=t.value.trim();if(!v)return;let title=v.split('\n')[0].replace(/[#*>\[\]]/g,'').trim().slice(0,60)||'Idea';const base=title;let n=2;while(byTitle(title))title=base+' '+n++;
  const id=uid();W().entries[id]={id,type:'note',title,summary:'',fields:{},body:v,tags:['inbox'],rels:[],imgs:[],secrets:[],accounts:[],titles:[],pop:[],created:now(),updated:now()};addWords(words(v));save();closeDlg();toast('Idea saved','Open',()=>go('e/'+id));if(tabOf(parse().v)==='wiki')VIEW.list()};
};

/* ---------- import Markdown / text notes ---------- */
const mdIn=document.createElement('input');mdIn.type='file';mdIn.multiple=true;mdIn.accept='.md,.markdown,.txt,text/markdown,text/plain';mdIn.hidden=true;document.body.appendChild(mdIn);
ACT.importmd=()=>{mdIn.value='';mdIn.click()};
mdIn.onchange=async()=>{
 const files=[...mdIn.files];if(!files.length)return;let n=0,skip=0;const made=[];
 for(const f of files){const txt=await f.text();let body=txt.replace(/\r\n/g,'\n');const meta={};
  const fm=body.match(/^---\n([\s\S]*?)\n---\n?/);if(fm){for(const l of fm[1].split('\n')){const m=l.match(/^([\w ]+):\s*(.*)$/);if(m)meta[m[1].trim().toLowerCase()]=m[2].trim().replace(/^["']|["']$/g,'')}body=body.slice(fm[0].length)}
  let title=meta.title||'';const h=body.match(/^#\s+(.+)\n?/);if(!title&&h){title=h[1].trim();body=body.replace(h[0],'')}
  if(!title)title=f.name.replace(/\.(md|markdown|txt)$/i,'');
  if(byTitle(title)){skip++;continue}
  /* turn Obsidian-style [[links]] and "Key: value" lines at the top into fields */
  const type=meta.type||meta.kind?kindFromName(meta.type||meta.kind):'note';const fields={};
  for(const k of K(type).fields)if(meta[k.toLowerCase()])fields[k]=meta[k.toLowerCase()];
  const tags=(meta.tags||'').replace(/[\[\]]/g,'').split(/[,\s]+/).map(x=>x.replace(/^#/,'')).filter(Boolean);
  const id=uid();W().entries[id]={id,type,title,summary:meta.summary||'',fields,body:body.trim(),tags,rels:[],imgs:[],secrets:[],accounts:[],titles:[],pop:[],created:now(),updated:now()};made.push(id);n++}
 save();route();toast(`Imported ${plural(n,'note')}${skip?', skipped '+skip+' with names you already have':''}`);
};

/* ---------- reader's wiki ---------- */
VIEW.publish=function(){
 const p=S.ui.pub||(S.ui.pub={pics:true,maps:true,stories:false,accounts:true});
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">Reader's wiki</h2>
 <p class="lead">Make a read-only website of your world to share with readers, players or friends: one file that opens in any browser, with search, links between pages, your maps and a timeline. Secrets are always left out.</p>
 <div class="box"><h3>Include</h3>
 ${[['pics','Pictures'],['maps','Maps'],['accounts','Other versions of the truth (legends, rumors)'],['stories','Story entries (summaries only, never the manuscript)']].map(([k,l])=>`<label class="row" style="flex-wrap:nowrap;padding:6px 0"><input type="checkbox" data-pub="${k}" ${p[k]?'checked':''} style="width:22px;height:22px"><span>${l}</span></label>`).join('')}
 <label class="f" style="margin-top:8px"><span>Leave out entries tagged</span><input class="in" id="pubHide" value="${esc(p.hide||'spoiler, draft')}"><small class="hint">Comma-separated tags. Ideas to sort are always left out.</small></label>
 <button class="btn pri" data-a="publish">Make the website</button></div>
 <div class="box"><h3>Import notes</h3><p class="note" style="margin:0 0 10px">Bring in Markdown or text files from other apps (Obsidian, Notion exports, plain notes). Each file becomes an entry; the first heading or file name is the title. A “type:” line at the top picks the kind.</p><button class="btn" data-a="importmd">${icon('upload',18)} Choose files</button></div></div>`;
 mainPane.onchange=ev=>{const k=ev.target.dataset.pub;if(k){p[k]=ev.target.checked;save()}if(ev.target.id==='pubHide'){p.hide=ev.target.value;save()}};
 leaving=()=>{mainPane.onchange=null};
};
ACT.publish=async()=>{
 const p=S.ui.pub;const w=W();const hide=(p.hide||'').split(',').map(x=>norm(x)).filter(Boolean);toast('Building the website…');
 const keep=entries().filter(e=>!(e.tags||[]).includes('inbox')&&!(e.tags||[]).some(t=>hide.includes(norm(t)))&&(p.stories||e.type!=='story'));const ids=new Set(keep.map(e=>e.id));
 const imgs={};const addImg=async id=>{if(id&&!imgs[id]){const v=await IDB.get(id);if(v)imgs[id]=v}};
 const ks={};for(const [k,v] of Object.entries(kinds()))ks[k]={label:v.label,plural:v.plural,color:v.color};
 const E=[];for(const e of keep){if(p.pics&&e.imgs&&e.imgs[0])await addImg(e.imgs[0]);
  E.push({id:e.id,type:ks[e.type]?e.type:'note',title:e.title,summary:e.summary,fields:e.fields,body:e.type==='story'?'':e.body,tags:(e.tags||[]).filter(t=>t!=='inbox'),rels:(e.rels||[]).filter(r=>ids.has(r.to)),accounts:p.accounts?(e.accounts||[]):[],parent:ids.has(e.parent)?e.parent:'',img:p.pics&&e.imgs&&e.imgs[0]&&imgs[e.imgs[0]]?e.imgs[0]:''})}
 const M=[];if(p.maps)for(const m of w.maps){await addImg(m.img);if(!imgs[m.img])continue;M.push({id:m.id,name:m.name,img:m.img,w:m.w,h:m.h,pins:m.pins.filter(x=>ids.has(x.entry)),shapes:(m.shapes||[]).map(s=>({...s,entry:ids.has(s.entry)?s.entry:''}))})}
 const T=timelineRows().filter(r=>ids.has(r.e.id)).map(r=>({v:r.v,id:(r.via&&ids.has(r.via.id)?r.via:r.e).id,t:r.e.title,k:/^(year|date)$/i.test(r.k)?'':r.k.toLowerCase(),era:r.era?r.era.name:''}));
 const data={name:w.name,desc:w.desc,kinds:ks,entries:E,maps:M,timeline:T,imgs,made:new Date().toLocaleDateString()};
 const json=JSON.stringify(data).replace(/</g,'\\u003c');
 const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${xesc(w.name)}</title><style>
:root{--bg:#14131a;--panel:#1c1a24;--line:#322e3d;--ink:#ece8f2;--mute:#9c95ab;--acc:#8fd4c1;--serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header{position:sticky;top:0;background:var(--bg);border-bottom:1px solid var(--line);padding:10px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;z-index:5}
header a.home{font:600 20px var(--serif);color:var(--ink);text-decoration:none;flex:1;min-width:160px}header input{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:9px 12px;color:var(--ink);font-size:16px;width:min(320px,100%)}
nav a{color:var(--mute);margin-right:12px;text-decoration:none}main{max-width:900px;margin:0 auto;padding:20px 16px 60px}
a{color:var(--acc)}h1,h2,h3{font-family:var(--serif);line-height:1.15}h1{font-size:clamp(30px,6vw,42px);margin:4px 0 6px}
.card{display:flex;gap:12px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px;color:var(--ink);text-decoration:none}
.card img,.dot{width:40px;height:40px;border-radius:10px;object-fit:cover;flex:none}.card b{font-family:var(--serif);font-size:17px;display:block}.card span{color:var(--mute);font-size:14px}
.kind{color:var(--mute);font-size:14px}.sum{color:var(--mute);font-size:18px}dl{display:grid;grid-template-columns:9em 1fr;gap:6px 12px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px 14px}dt{color:var(--mute)}dd{margin:0}
.body{font-size:17px;line-height:1.75}blockquote{border-left:3px solid var(--acc);margin:1em 0;padding:2px 14px;color:var(--mute)}.portrait{float:right;width:min(240px,40%);border-radius:14px;margin:0 0 12px 16px}
.chips a{display:inline-block;border:1px solid var(--line);border-radius:99px;padding:5px 12px;margin:0 6px 6px 0;color:var(--ink);text-decoration:none;font-size:14px}.chips a.on{border-color:var(--acc)}
.tabs a{margin-right:6px}.acct{border-left:3px solid #e8c46a;padding-left:14px}.mapw{position:relative;overflow:auto;border:1px solid var(--line);border-radius:12px;max-height:80vh}.mapw img{display:block;width:100%}
.pin{position:absolute;transform:translate(-50%,-100%);background:#14131ae6;border:1px solid var(--line);border-radius:8px;padding:1px 7px;font-size:12px;color:var(--ink);text-decoration:none;white-space:nowrap}
.tl div{border-left:2px solid var(--line);padding:0 0 12px 14px;position:relative}.tl div:before{content:"";position:absolute;left:-7px;top:6px;width:12px;height:12px;border-radius:50%;background:var(--acc)}.tl b{color:var(--acc);font-family:var(--serif)}
footer{color:var(--mute);font-size:13px;text-align:center;padding:30px}
</style></head><body><header><a class="home" href="#">${xesc(w.name)}</a><nav><a href="#">Entries</a>${T.length?'<a href="#timeline">Timeline</a>':''}${M.length?'<a href="#maps">Maps</a>':''}</nav><input id="q" type="search" placeholder="Search"></header><main id="m"></main><footer>Made with Story Bible · ${xesc(new Date().toLocaleDateString())}</footer>
<script type="application/json" id="d">${json}</script><script>
var D=JSON.parse(document.getElementById('d').textContent),byId={},byT={};D.entries.forEach(function(e){byId[e.id]=e;byT[e.title.toLowerCase()]=e});
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function inl(s){s=esc(s).replace(/\\[\\[([^\\]|]+)(?:\\|([^\\]]+))?\\]\\]/g,function(m,t,sh){var e=byT[t.replace(/&#39;/g,"'").replace(/&amp;/g,'&').trim().toLowerCase()];return e?'<a href="#e-'+e.id+'">'+(sh||t)+'</a>':(sh||t)});return s.replace(/\\*\\*([^*]+)\\*\\*/g,'<strong>$1</strong>').replace(/(^|[^*\\w])\\*([^*\\s][^*]*)\\*/g,'$1<em>$2</em>')}
function md(s){var o=[],l=null,p=[];function f(){if(p.length){o.push('<p>'+p.map(inl).join('<br>')+'</p>');p=[]}}function e(){if(l){o.push('</ul>');l=null}}String(s||'').split('\\n').forEach(function(r){var x=r.replace(/\\s+$/,''),m;if(!x.trim()){f();e();return}if(m=x.match(/^#{1,3}\\s+(.*)/)){f();e();o.push('<h3>'+inl(m[1])+'</h3>')}else if(m=x.match(/^\\s*[-*]\\s+(.*)/)){f();if(!l){o.push('<ul>');l=1}o.push('<li>'+inl(m[1])+'</li>')}else if(m=x.match(/^>\\s?(.*)/)){f();e();o.push('<blockquote>'+inl(m[1])+'</blockquote>')}else{e();p.push(x)}});f();e();return o.join('')}
function K(t){return D.kinds[t]||{label:'Note',plural:'Notes',color:'#a9a3b6'}}
function card(e){return '<a class="card" href="#e-'+e.id+'">'+(e.img&&D.imgs[e.img]?'<img src="'+D.imgs[e.img]+'" alt="">':'<span class="dot" style="background:'+K(e.type).color+'33"></span>')+'<div><b>'+esc(e.title)+'</b><span>'+esc(K(e.type).label)+(e.summary?' · '+esc(e.summary):'')+'</span></div></a>'}
var kindSel='';
function home(){var q=(document.getElementById('q').value||'').toLowerCase();var ks={};D.entries.forEach(function(e){ks[e.type]=(ks[e.type]||0)+1});
 var list=D.entries.filter(function(e){return(!kindSel||e.type===kindSel)&&(!q||(e.title+' '+e.summary+' '+e.body+' '+Object.values(e.fields||{}).join(' ')).toLowerCase().indexOf(q)>=0)}).sort(function(a,b){return a.title.localeCompare(b.title)});
 return '<h1>'+esc(D.name)+'</h1><p class="sum">'+esc(D.desc||'')+'</p><div class="chips"><a href="#" data-k="" class="'+(kindSel?'':'on')+'">All</a>'+Object.keys(ks).map(function(k){return '<a href="#" data-k="'+k+'" class="'+(kindSel===k?'on':'')+'">'+esc(K(k).plural)+' '+ks[k]+'</a>'}).join('')+'</div>'+list.map(card).join('')}
function page(e){var back=D.entries.filter(function(x){return x.id!==e.id&&(x.body+' '+x.summary+' '+Object.values(x.fields||{}).join(' ')).toLowerCase().indexOf('[['+e.title.toLowerCase())>=0});var kids=D.entries.filter(function(x){return x.parent===e.id});var crumbs=[],p=byId[e.parent],n=0;while(p&&n++<20){crumbs.unshift('<a href="#e-'+p.id+'">'+esc(p.title)+'</a>');p=byId[p.parent]}
 var a=parseInt((location.hash.split('~')[1])||'0',10);
 return (crumbs.length?'<p class="kind">'+crumbs.join(' › ')+'</p>':'')+(e.img&&D.imgs[e.img]?'<img class="portrait" src="'+D.imgs[e.img]+'" alt="">':'')+'<div class="kind">'+esc(K(e.type).label)+'</div><h1>'+esc(e.title)+'</h1>'+(e.summary?'<p class="sum">'+inl(e.summary)+'</p>':'')+
 (Object.keys(e.fields||{}).length?'<dl>'+Object.keys(e.fields).map(function(k){return '<dt>'+esc(k)+'</dt><dd>'+inl(e.fields[k])+'</dd>'}).join('')+'</dl>':'')+
 ((e.rels||[]).length?'<p>'+e.rels.map(function(r){return esc(r.label||'linked to')+' <a href="#e-'+r.to+'">'+esc(byId[r.to].title)+'</a>'}).join(' · ')+'</p>':'')+
 ((e.accounts||[]).length?'<div class="chips tabs"><a href="#e-'+e.id+'" class="'+(a?'':'on')+'">The account</a>'+e.accounts.map(function(x,i){return '<a href="#e-'+e.id+'~'+(i+1)+'" class="'+(a===i+1?'on':'')+'">'+esc((x.source||'Another version').replace(/\\[\\[|\\]\\]/g,''))+'</a>'}).join('')+'</div>':'')+
 (a&&e.accounts[a-1]?'<div class="body acct"><p class="kind">As told by '+inl(e.accounts[a-1].source||'someone')+'</p>'+md(e.accounts[a-1].text)+'</div>':'<div class="body">'+md(e.body)+'</div>')+
 (kids.length?'<h3>Inside '+esc(e.title)+'</h3>'+kids.map(card).join(''):'')+(back.length?'<h3>Mentioned in</h3>'+back.map(card).join(''):'')}
function timeline(){var last='';return '<h1>Timeline</h1><div class="tl">'+D.timeline.map(function(r){var h=r.era&&r.era!==last?'<h3>'+esc(r.era)+'</h3>':'';last=r.era||last;return h+'<div><b>'+esc(r.v)+'</b> <a href="#e-'+r.id+'">'+esc(r.t)+'</a> '+esc(r.k)+'</div>'}).join('')+'</div>'}
function maps(){return '<h1>Maps</h1>'+D.maps.map(function(m){return '<h2>'+esc(m.name)+'</h2><div class="mapw"><div style="position:relative"><img src="'+D.imgs[m.img]+'" alt="">'+m.pins.map(function(p){var e=byId[p.entry];return '<a class="pin" style="left:'+(p.x*100)+'%;top:'+(p.y*100)+'%" href="#e-'+e.id+'">'+esc(e.title)+'</a>'}).join('')+'</div></div>'}).join('')}
function go(){var h=location.hash.slice(1),m=document.getElementById('m');if(h.indexOf('e-')===0){var e=byId[h.slice(2).split('~')[0]];m.innerHTML=e?page(e):home()}else if(h==='timeline')m.innerHTML=timeline();else if(h==='maps')m.innerHTML=maps();else m.innerHTML=home();if(h.indexOf('e-')===0)scrollTo(0,0)}
addEventListener('hashchange',go);document.getElementById('q').oninput=function(){if(location.hash&&location.hash!=='#')location.hash='';document.getElementById('m').innerHTML=home()};
document.addEventListener('click',function(ev){var a=ev.target.closest('[data-k]');if(a){ev.preventDefault();kindSel=a.getAttribute('data-k');document.getElementById('m').innerHTML=home()}});go();
<\/script></body></html>`;
 saveFile(w.name.replace(/[^\w\- ]+/g,'').trim()+' wiki.html','text/html',html);
};

