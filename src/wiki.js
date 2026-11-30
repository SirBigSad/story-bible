'use strict';
/* wiki.js: the entry list, entry pages and the entry editor
   (fields, relationships, pictures, drafts that survive closing the app). */

/* ---------- list ---------- */
VIEW.list=function(){
 const all=entries(),q=norm(ui.q),ks=kinds();
 const counts={};for(const e of all)counts[e.type]=(counts[e.type]||0)+1;
 const favs=all.filter(e=>e.fav).length;
 let items=all.filter(e=>(ui.type==='all'||(ui.type==='fav'?e.fav:e.type===ui.type))&&(!q||[e.title,e.summary,e.body,(e.tags||[]).join(' '),...Object.values(e.fields||{})].join(' ').toLowerCase().includes(q)));
 items.sort(ui.sort==='az'?(a,b)=>a.title.localeCompare(b.title):(a,b)=>b.updated-a.updated);
 const cur=parse().a;
 const chips=`<button class="chip${ui.type==='all'?' on':''}" data-a="ltype" data-k="all">All ${all.length}</button>`+(favs?`<button class="chip${ui.type==='fav'?' on':''}" data-a="ltype" data-k="fav"><span style="color:var(--gold)">★</span> Starred ${favs}</button>`:'')+
  Object.entries(ks).filter(([k])=>counts[k]).map(([k,t])=>`<button class="chip${ui.type===k?' on':''}" data-a="ltype" data-k="${k}"><i style="background:${t.color}"></i>${esc(t.plural)} ${counts[k]}</button>`).join('')+
  Object.keys(counts).filter(k=>!ks[k]).map(k=>`<button class="chip${ui.type===k?' on':''}" data-a="ltype" data-k="${esc(k)}">Other ${counts[k]}</button>`).join('');
 const recent=(S.ui.recent[S.current]||[]).map(id=>W().entries[id]).filter(Boolean).slice(0,8);
 const keep=document.activeElement&&document.activeElement.id==='q';
 listPane.innerHTML=`<div class="search">${icon('search',18,'#9c95ab')}<input id="q" type="search" placeholder="Search your world" value="${esc(ui.q)}" autocomplete="off"></div>
 <div class="chips">${chips}</div>
 ${!q&&ui.type==='all'&&recent.length>1?`<div class="listhead"><span>Recently viewed</span></div><div class="chips">${recent.map(e=>`<button class="chip" data-open="${e.id}"><i style="background:${K(e.type).color}"></i>${esc(e.title)}</button>`).join('')}</div>`:''}
 <div class="listhead"><span>${plural(items.length,'entry','entries')}</span><button data-a="sort">${ui.sort==='az'?'A to Z':'Recently edited'} ⇅</button></div>
 ${items.map(e=>`<button class="card${e.id===cur?' sel':''}" data-open="${e.id}">${icBox(e)}<div class="grow"><b>${e.fav?'<span style="color:var(--gold)">★</span> ':''}${esc(e.title)}</b><span class="s">${esc(e.summary||plain(e.body).slice(0,120)||'No summary yet')}</span><em>${esc(K(e.type).label)} · ${ago(e.updated)}</em></div></button>`).join('')||
  (all.length?`<div class="empty">Nothing matches${ui.q?` “${esc(ui.q)}”`:''}.<br><br>${ui.q?`<button class="btn" data-a="newt" data-t="${esc(ui.q)}">Create “${esc(ui.q)}”</button>`:''}</div>`:`<div class="empty">${icon('lore',40,'#8fd4c1')}<h3>An empty world</h3>Start with a character, a place, or a single idea.<br><br><button class="btn pri" data-a="newt" data-t="">Write the first entry</button></div>`)}`;
 if(keep){const i=$('q');i.focus();i.setSelectionRange(i.value.length,i.value.length)}
 hydrate(listPane);
};
listPane.addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value;VIEW.list()}});
ACT.ltype=el=>{ui.type=el.dataset.k;VIEW.list()};
ACT.sort=()=>{ui.sort=ui.sort==='az'?'recent':'az';S.ui.sort=ui.sort;save();VIEW.list()};
ACT.newt=el=>go('new/'+encodeURIComponent(el.dataset.t||''));

VIEW.welcome=function(){
 const w=W(),all=entries();
 const recent=[...all].sort((a,b)=>b.updated-a.updated).slice(0,6);const favs=all.filter(e=>e.fav);
 const issues=typeof checkWorld==='function'?checkWorld().filter(i=>i.sev==='w').length:0;
 mainPane.innerHTML=`<div class="wrap"><h2 class="v">${esc(w.name)}</h2><p class="lead">${esc(w.desc||'Your world bible. Pick an entry, or start a new one.')}</p>
 ${favs.length?`<div class="sec"><h4>Starred</h4>${favs.map(mini).join('')}</div>`:''}
 ${recent.length?`<div class="sec"><h4>Recently edited</h4>${recent.map(mini).join('')}</div>`:''}
 <div class="sec menu">
  <button class="card" data-go="write">${icon('story',22,'#d9a7a0')}<div class="grow"><b>Write</b><span class="s">${S.ui.daily[today()]||0} of ${S.ui.goal} words today</span></div></button>
  <button class="card" data-go="atlas">${icon('web',22,'#8fd4c1')}<div class="grow"><b>Relationship web</b><span class="s">See how everything connects</span></div></button>
  <button class="card" data-go="check">${icon('check',22,issues?'#e3876f':'#8fd4c1')}<div class="grow"><b>Continuity check</b><span class="s">${issues?plural(issues,'thing')+' to look at':'No problems found'}</span></div></button>
 </div>
 <div class="sec box"><h3>How linking works</h3><p class="note" style="margin:0">Type <b>[[Name]]</b> anywhere in an entry to link to another entry; typing <b>[[</b> suggests names. Links to pages that don't exist yet show in orange; tap one to create it. Every page lists what links back to it, and names you mention without brackets can be linked in one tap from the editor.</p></div></div>`;
};
const mini=e=>`<button class="mini" data-open="${e.id}"><i class="dot" style="background:${K(e.type).color}"></i>${esc(e.title)}</button>`;

/* ---------- entry page ---------- */
function scenesFor(e){
 const out=[],t=norm(e.title);
 for(const st of entries().filter(x=>x.type==='story'))for(const ch of st.chapters||[])for(const sc of ch.scenes){
  if(sc.pov===e.id||sc.place===e.id||(sc.cast||[]).includes(e.id)||linkNames(sc.text+'\n'+sc.summary).has(t))out.push({st,ch,sc});
 }
 return out;
}
function mapsFor(e){const out=[];for(const m of W().maps)for(const p of m.pins)if(p.entry===e.id)out.push({m,p});return out}
VIEW.e=function(r){
 const e=W().entries[r.a];if(!e)return false;
 const rec=S.ui.recent[S.current]=(S.ui.recent[S.current]||[]).filter(x=>x!==e.id);rec.unshift(e.id);rec.length=Math.min(rec.length,12);save();
 const k=K(e.type);
 const facts=Object.entries(e.fields||{}).filter(([,v])=>String(v).trim());
 const back=backlinks(e);
 const out=[...linksIn(e)].map(n=>byTitle(n)).filter(x=>x&&x.id!==e.id);
 const relsOut=(e.rels||[]).filter(x=>W().entries[x.to]);
 const relsIn=[];for(const x of entries())for(const rr of x.rels||[])if(rr.to===e.id)relsIn.push({from:x,label:rr.label});
 const scenes=scenesFor(e),onMaps=mapsFor(e);
 const imgs=e.imgs||[];
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn m" data-go="wiki">‹ All entries</button>
 <div class="hero${imgs.length?' has':''}"><div>
  <div class="art-head">${kindBox(e.type,52)}<div class="grow"><div class="kind">${esc(k.label)}</div><h1 class="t">${esc(e.title)}</h1>${e.summary?`<p class="sum">${inline(e.summary)}</p>`:''}</div></div>
  <div class="row"><button class="btn" data-a="edit" data-id="${e.id}">${icon('story',18)}Edit</button><button class="btn ghost star${e.fav?' on':''}" data-a="fav" data-id="${e.id}">${icon('star',18)}${e.fav?'Starred':'Star'}</button>
   ${e.type==='story'?`<button class="btn ghost" data-go="story/${e.id}">Open in Write</button>`:''}<button class="btn ghost" data-go="web/${e.id}">${icon('web',18)}Web</button>
   <span class="spacer"></span><button class="ibtn" data-a="emore" data-id="${e.id}" aria-label="More">${icon('dots',20)}</button></div>
  ${facts.length?`<dl class="facts">${facts.map(([kk,v])=>{const d=DATE_FIELD.test(kk)&&parseDate(v);const era=d&&d.era;return `<div><dt>${esc(kk)}</dt><dd>${inline(v)}${era?` <small>· ${esc(era.name)}</small>`:''}</dd></div>`}).join('')}</dl>`:''}
 </div>${imgs.length?`<button class="portrait" data-a="viewimg" data-img="${esc(imgs[0])}"><img data-asset="${esc(imgs[0])}" alt="Picture of ${esc(e.title)}"></button>`:''}</div>
 ${imgs.length>1?`<div class="gallery">${imgs.slice(1).map(i=>`<button data-a="viewimg" data-img="${esc(i)}"><img data-asset="${esc(i)}" alt=""></button>`).join('')}</div>`:''}
 ${(e.tags||[]).length?`<div class="tags">${e.tags.map(g=>`<button class="tag" data-a="tag" data-t="${esc(g)}">#${esc(g)}</button>`).join('')}</div>`:''}
 ${relsOut.length||relsIn.length?`<div class="sec box"><h4 style="margin:0 0 4px">Relationships</h4>${relsOut.map(x=>{const t=W().entries[x.to];return `<div class="rel"><span class="lab">${esc(e.title)} · ${esc(x.label||'linked to')}</span>${mini(t)}</div>`}).join('')}${relsIn.map(x=>`<div class="rel">${mini(x.from)}<span class="lab">${esc(x.label||'linked to')} · ${esc(e.title)}</span></div>`).join('')}</div>`:''}
 <div class="body">${md(e.body)||'<p class="note">Nothing written yet. Tap Edit to start.</p>'}</div>
 ${e.type==='story'?storySummary(e):''}
 ${scenes.length?`<div class="sec"><h4>Appears in ${plural(scenes.length,'scene')}</h4>${scenes.map(({st,ch,sc})=>`<button class="mini" data-go="scene/${st.id}/${sc.id}">${esc(sc.title)} <small>${esc(st.title)} · ${esc(ch.title)}</small></button>`).join('')}</div>`:''}
 ${onMaps.length?`<div class="sec"><h4>On maps</h4>${onMaps.map(({m,p})=>`<button class="mini" data-go="map/${m.id}/${p.id}">${icon('map',16,'#7fb7e0')}${esc(m.name)}</button>`).join('')}</div>`:''}
 ${out.length?`<div class="sec"><h4>Links to</h4>${out.map(mini).join('')}</div>`:''}
 <div class="sec"><h4>Mentioned in</h4>${back.length?back.map(mini).join(''):'<span class="note">No other entry links here yet.</span>'}</div>
 <p class="note sec">Last edited ${ago(e.updated)}</p></div>`;
};
function storySummary(e){const n=storyWords(e);return `<div class="sec box"><h3>Manuscript</h3><p class="note" style="margin:0 0 8px">${plural((e.chapters||[]).length,'chapter')} · ${plural(n,'word')}${e.target?' of '+(+e.target).toLocaleString():''}</p>${e.target?`<div class="bar"><i style="width:${Math.min(100,n/e.target*100)}%"></i></div>`:''}</div>`}
ACT.edit=el=>go('edit/'+el.dataset.id);
ACT.fav=el=>{const e=W().entries[el.dataset.id];e.fav=!e.fav;e.updated=now();save();route()};
ACT.tag=el=>{ui.q=el.dataset.t;ui.type='all';go('wiki')};
ACT.viewimg=el=>viewImage(el.dataset.img);
ACT.emore=el=>{
 const e=W().entries[el.dataset.id];
 dialog(`<h3>${esc(e.title)}</h3><div class="picklist">
 <button class="card" data-a="dup" data-id="${e.id}">${icon('note',22)}<div class="grow"><b>Duplicate</b><span class="s">Make a copy to use as a starting point</span></div></button>
 <button class="card" data-a="copylink" data-id="${e.id}">${icon('lore',22)}<div class="grow"><b>Copy as link</b><span class="s">Copies [[${esc(e.title)}]]</span></div></button>
 <button class="card" data-a="del" data-id="${e.id}">${icon('note',22,'#e3876f')}<div class="grow"><b style="color:var(--warn)">Delete</b><span class="s">You can undo right after</span></div></button></div>
 <div class="row end"><button class="btn ghost" data-close>Close</button></div>`);
};
ACT.copylink=el=>{closeDlg();copyText('[['+W().entries[el.dataset.id].title+']]')};
ACT.dup=el=>{closeDlg();const w=W(),src=w.entries[el.dataset.id];let t=src.title+' (copy)',n=2;while(byTitle(t))t=src.title+' (copy '+n+++')';const id=uid();w.entries[id]={...JSON.parse(JSON.stringify(src)),id,title:t,fav:false,created:now(),updated:now()};save();go('edit/'+id)};
ACT.del=el=>{closeDlg();const e=W().entries[el.dataset.id];ask('Delete “'+e.title+'”?','Links to it will turn orange. You can undo right after.','Delete',()=>{removeEntry(e.id);save();go('wiki');toast('Deleted '+e.title,'Undo',()=>{restoreEntry(e);save();go('e/'+e.id)})})};

/* ---------- editor ---------- */
const DRAFT_KEY='storyBible.draft';
let EDIT=null;
function getDraft(){try{return JSON.parse(localStorage.getItem(DRAFT_KEY)||'null')}catch(e){return null}}
function clearDraft(){try{localStorage.removeItem(DRAFT_KEY)}catch(e){}}
VIEW.new=function(r){return VIEW.edit({a:null,title:r.a||''})};
VIEW.edit=function(r){
 const isNew=!r.a;const src=isNew?null:W().entries[r.a];if(!isNew&&!src)return false;
 const key=isNew?'new':src.id;const dr=getDraft();
 let e=src?JSON.parse(JSON.stringify(src)):{type:(kinds()[ui.type]?ui.type:'character'),title:r.title||'',summary:'',fields:{},body:'',tags:[],rels:[],imgs:[]};
 const hasDraft=dr&&dr.key===key&&dr.world===S.current&&(isNew||dr.t>src.updated)&&!r.fromDraft;
 if(r.fromDraft&&dr)e={...e,...dr.data};
 EDIT={key,id:isNew?null:src.id,type:e.type,rels:e.rels.map(x=>({...x})),imgs:[...e.imgs],oldWords:words(src?src.body:'')};
 const ks=kinds();
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn nofocus" data-a="cancel">‹ Cancel</button>
 <h2 class="v nofocus">${isNew?'New entry':'Edit '+esc(src.title)}</h2>
 ${hasDraft?`<div class="banner nofocus"><span class="grow">You have unsaved changes from ${ago(dr.t)}.</span><button class="btn sm" data-a="draftuse">Restore them</button><button class="btn sm ghost" data-a="draftdrop">Discard</button></div>`:''}
 <form id="ed" autocomplete="off">
  <div class="nofocus"><span class="flab">Kind</span><div class="chips" id="kinds">${Object.entries(ks).map(([kk,t])=>`<button type="button" class="chip${kk===e.type?' on':''}" data-a="kind" data-k="${kk}"><i style="background:${t.color}"></i>${esc(t.label)}</button>`).join('')}<button type="button" class="chip" data-go="kinds">+ Your own kind</button></div>
  <label class="f"><span>Name</span><input class="in" name="title" required value="${esc(e.title)}" placeholder="What is it called?"></label>
  <label class="f"><span>One-line summary</span><input class="in" name="summary" value="${esc(e.summary)}" placeholder="Who or what is this, in a sentence?"></label>
  <div class="grid2" id="fields"></div>
  <div class="f"><span class="flab">Relationships</span><div id="rels"></div><button type="button" class="btn sm" data-a="reladd">+ Add relationship</button></div>
  <div class="f" style="margin-top:14px"><span class="flab">Pictures (the first one is the portrait)</span><div class="thumbs" id="imgs"></div></div>
  <label class="f" style="margin-top:14px"><span>Tags, separated by commas</span><input class="in" name="tags" value="${esc((e.tags||[]).join(', '))}" placeholder="villain, northern isles"></label>
  <span class="flab">Page</span></div>
  ${editorHTML('body',e.body,'History, personality, secrets… Type [[ to link another entry.')}
  <div class="savebar nofocus"><button type="button" class="btn ghost" data-a="cancel">Cancel</button><button class="btn pri" type="submit">Save entry</button></div>
 </form></div>`;
 drawFields(e.fields);drawRels();drawImgs();
 mountEditor('body',{kind:e.type,self:e.title,onChange:keepDraft});
 const f=$('ed');
 f.onsubmit=ev=>{ev.preventDefault();saveEntry(f)};
 f.addEventListener('input',keepDraft);
 if(isNew&&!r.title)setTimeout(()=>f.title.focus(),50);
};
ACT.draftuse=()=>{const r=parse();VIEW.edit({a:r.v==='edit'?r.a:null,title:'',fromDraft:true})};
ACT.draftdrop=el=>{clearDraft();el.closest('.banner').remove()};
let draftT;
function formData(){
 const f=$('ed');if(!f)return null;const fields={};
 f.querySelectorAll('.fld').forEach(i=>{if(i.value.trim())fields[i.dataset.k]=i.value.trim()});
 return{type:EDIT.type,title:f.title.value.trim(),summary:f.summary.value.trim(),fields,body:$('body').value,tags:f.tags.value.split(',').map(s=>s.trim()).filter(Boolean),rels:EDIT.rels.filter(x=>x.to),imgs:[...EDIT.imgs]};
}
function keepDraft(){clearTimeout(draftT);draftT=setTimeout(()=>{const d=formData();if(d)try{localStorage.setItem(DRAFT_KEY,JSON.stringify({key:EDIT.key,world:S.current,t:now(),data:d}))}catch(e){}},400)}
function drawFields(vals){
 const box=$('fields');const cur={...vals};
 box.querySelectorAll('.fld').forEach(i=>{cur[i.dataset.k]=i.value});
 const keys=[...K(EDIT.type).fields];
 for(const k of Object.keys(cur))if(!keys.includes(k)&&String(cur[k]).trim())keys.push(k);
 box.innerHTML=keys.map(k=>`<label class="f"><span>${esc(k)}${DATE_FIELD.test(k)?' <small>(date)</small>':''}</span><input class="in fld" data-k="${esc(k)}" value="${esc(cur[k]||'')}"></label>`).join('')+
  `<label class="f"><span>Add a field</span><div class="row" style="flex-wrap:nowrap"><input class="in" id="newField" placeholder="e.g. Motto"><button type="button" class="btn" data-a="addfield">Add</button></div></label>`;
}
const REL_LABELS=['friend of','enemy of','rival of','ally of','parent of','child of','sibling of','married to','in love with','mentor of','serves','leads','member of','rules','lives in','born in','owns','carries','created','fears','hunts','worships','located in','part of'];
function drawRels(){
 const box=$('rels');
 box.innerHTML=(EDIT.rels.length?'':'<p class="note" style="margin:0 0 8px">Say how this connects to other entries, like “enemy of” or “lives in”. They show on both pages and in the web.</p>')+
 EDIT.rels.map((x,i)=>{const t=W().entries[x.to];return `<div class="relrow"><input class="in" list="rellabels" data-ri="${i}" value="${esc(x.label)}" placeholder="enemy of"><button type="button" class="btn" style="justify-content:flex-start" data-a="relpick" data-i="${i}">${t?`<i class="dot" style="background:${K(t.type).color}"></i>${esc(t.title)}`:'Choose…'}</button><button type="button" class="ibtn" data-a="reldel" data-i="${i}" aria-label="Remove">✕</button></div>`}).join('')+
 `<datalist id="rellabels">${REL_LABELS.map(l=>`<option value="${l}">`).join('')}</datalist>`;
}
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.ri!==undefined&&EDIT){EDIT.rels[+e.target.dataset.ri].label=e.target.value}});
ACT.reladd=()=>{pickEntry('Connect to…',{filter:x=>x.id!==EDIT.id},id=>{EDIT.rels.push({to:id,label:''});drawRels();keepDraft();const ins=$('rels').querySelectorAll('input[data-ri]');ins[ins.length-1]?.focus()})};
ACT.relpick=el=>{const i=+el.dataset.i;pickEntry('Connect to…',{filter:x=>x.id!==EDIT.id},id=>{EDIT.rels[i].to=id;drawRels();keepDraft()})};
ACT.reldel=el=>{EDIT.rels.splice(+el.dataset.i,1);drawRels();keepDraft()};
function drawImgs(){
 $('imgs').innerHTML=EDIT.imgs.map((id,i)=>`<div class="thumb"><img data-asset="${esc(id)}" alt=""><button type="button" data-a="imgdel" data-i="${i}" aria-label="Remove picture">✕</button>${i?`<button type="button" style="left:4px;right:auto" data-a="imgfirst" data-i="${i}" aria-label="Make portrait">★</button>`:''}</div>`).join('')+`<button type="button" class="addthumb" data-a="imgadd">+ Picture</button>`;
 hydrate($('imgs'));
}
ACT.imgadd=async()=>{const r=await pickImage(1400);if(r&&EDIT){EDIT.imgs.push(r.id);drawImgs();keepDraft()}};
ACT.imgdel=el=>{EDIT.imgs.splice(+el.dataset.i,1);drawImgs();keepDraft()};
ACT.imgfirst=el=>{const [x]=EDIT.imgs.splice(+el.dataset.i,1);EDIT.imgs.unshift(x);drawImgs();keepDraft()};
ACT.kind=el=>{EDIT.type=el.dataset.k;document.querySelectorAll('#kinds .chip').forEach(c=>c.classList.toggle('on',c.dataset.k===EDIT.type));drawFields({});ED.opts.kind=EDIT.type;keepDraft()};
ACT.addfield=()=>{const i=$('newField'),k=i.value.trim();if(!k)return;const vals={};document.querySelectorAll('.fld').forEach(x=>vals[x.dataset.k]=x.value);if(!(k in vals))vals[k]=' ';drawFields(vals);const n=[...document.querySelectorAll('.fld')].find(x=>x.dataset.k===k);if(n){n.value=n.value.trim();n.focus()}};
ACT.cancel=()=>{clearDraft();clearTimeout(draftT);history.length>1?history.back():go('wiki')};
function saveEntry(){
 const d=formData();if(!d.title)return;const w=W();
 const clash=byTitle(d.title);if(clash&&clash.id!==EDIT.id){toast('Another entry is already called “'+d.title+'”.');return}
 let id=EDIT.id;
 if(id){const old=w.entries[id];if(norm(old.title)!==norm(d.title))renameLinks(old.title,d.title);Object.assign(old,d,{updated:now()});if(d.type==='story'&&!old.chapters)old.chapters=[]}
 else{id=uid();w.entries[id]={id,created:now(),updated:now(),...d,...(d.type==='story'?{chapters:[]}:{})}}
 addWords(words(d.body)-EDIT.oldWords);
 clearTimeout(draftT);clearDraft();save();history.replaceState(null,'','#e/'+id);route();toast('Saved');
}
function renameLinks(from,to){
 const re=new RegExp('\\[\\[\\s*'+escRe(from)+'\\s*(\\|[^\\]]*)?\\]\\]','gi');let n=0;
 const fix=s=>String(s).replace(re,(m,sh)=>{n++;return'[['+to+(sh||'')+']]'});
 for(const x of entries()){const before=n;x.body=fix(x.body);x.summary=fix(x.summary);for(const k in x.fields)x.fields[k]=fix(x.fields[k]);for(const ch of x.chapters||[])for(const sc of ch.scenes){sc.text=fix(sc.text);sc.summary=fix(sc.summary)}if(n>before)x.updated=now()}
 if(n)setTimeout(()=>toast('Updated '+plural(n,'link')+' to the new name'),1600);
}
