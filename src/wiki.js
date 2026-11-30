'use strict';
/* wiki.js: the entry list, entry pages and the entry editor.
   Entries can hold fields (with hints), relationships, pictures, secrets and who knows them,
   other versions of the truth, a place they sit inside, titles and who held them,
   who lives there, a name style, and (for languages) a dictionary. */

/* ---------- list ---------- */
VIEW.list=function(){
 const all=entries(),q=norm(ui.q),ks=kinds();
 const counts={};for(const e of all)counts[e.type]=(counts[e.type]||0)+1;
 const favs=all.filter(e=>e.fav).length,inbox=all.filter(e=>(e.tags||[]).includes('inbox')).length;
 let items=all.filter(e=>(ui.type==='all'||(ui.type==='fav'?e.fav:ui.type==='inbox'?(e.tags||[]).includes('inbox'):e.type===ui.type))&&(!q||[e.title,e.summary,e.body,(e.tags||[]).join(' '),...Object.values(e.fields||{})].join(' ').toLowerCase().includes(q)));
 items.sort(ui.sort==='az'?(a,b)=>a.title.localeCompare(b.title):(a,b)=>b.updated-a.updated);
 const cur=parse().a;
 const chips=`<button class="chip${ui.type==='all'?' on':''}" data-a="ltype" data-k="all">All ${all.length}</button>`+(inbox?`<button class="chip${ui.type==='inbox'?' on':''}" data-a="ltype" data-k="inbox">${icon('bulb',15,'#ffd166')} Ideas to sort ${inbox}</button>`:'')+(favs?`<button class="chip${ui.type==='fav'?' on':''}" data-a="ltype" data-k="fav"><span style="color:var(--gold)">★</span> Starred ${favs}</button>`:'')+
  Object.entries(ks).filter(([k])=>counts[k]).map(([k,t])=>`<button class="chip${ui.type===k?' on':''}" data-a="ltype" data-k="${k}" style="--c:${t.color}"><i style="background:${t.color}"></i>${esc(t.plural)} ${counts[k]}</button>`).join('')+
  Object.keys(counts).filter(k=>!ks[k]).map(k=>`<button class="chip${ui.type===k?' on':''}" data-a="ltype" data-k="${esc(k)}">Other ${counts[k]}</button>`).join('');
 const recent=(S.ui.recent[S.current]||[]).map(id=>W().entries[id]).filter(Boolean).slice(0,8);
 const keep=document.activeElement&&document.activeElement.id==='q';
 listPane.innerHTML=`<div class="search">${icon('search',18,'#9899aa')}<input id="q" type="search" placeholder="Search your world" value="${esc(ui.q)}" autocomplete="off"></div>
 <div class="chips">${chips}</div>
 ${!q&&ui.type==='all'&&recent.length>1?`<div class="listhead"><span>Recently viewed</span></div><div class="chips">${recent.map(e=>`<button class="chip" data-open="${e.id}"><i style="background:${K(e.type).color}"></i>${esc(e.title)}</button>`).join('')}</div>`:''}
 <div class="listhead"><span>${plural(items.length,'entry','entries')}</span><button data-a="sort">${ui.sort==='az'?'A to Z':'Recently edited'} ⇅</button></div>
 ${items.map(e=>`<button class="card${e.id===cur?' sel':''}" data-open="${e.id}">${icBox(e)}<div class="grow"><b>${e.fav?'<span style="color:var(--gold)">★</span> ':''}${esc(e.title)}</b><span class="s">${esc(e.summary||plain(e.body).slice(0,120)||'No summary yet')}</span><em><span style="color:${K(e.type).color}">${esc(K(e.type).label)}</span> · ${ago(e.updated)}</em></div></button>`).join('')||
  (all.length?`<div class="empty">Nothing matches${ui.q?` “${esc(ui.q)}”`:''}.<br><br>${ui.q?`<button class="btn" data-a="newt" data-t="${esc(ui.q)}">Create “${esc(ui.q)}”</button>`:''}</div>`:`<div class="empty">${icon('lore',40,'#7ee0c3')}<h3>An empty world</h3>Start with a character, a place, or a single idea, or let the guide ask you questions.<br><br><button class="btn pri" data-a="newt" data-t="">Write the first entry</button> <button class="btn" data-go="foundations">Answer the big questions</button></div>`)}`;
 if(keep){const i=$('q');i.focus();i.setSelectionRange(i.value.length,i.value.length)}
 hydrate(listPane);
};
listPane.addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value;VIEW.list()}});
ACT.ltype=el=>{ui.type=el.dataset.k;VIEW.list()};
ACT.ltype2=el=>{ui.type=el.dataset.k;VIEW.list();listPane.scrollTop=0};
ACT.sort=()=>{ui.sort=ui.sort==='az'?'recent':'az';S.ui.sort=ui.sort;save();VIEW.list()};
ACT.newt=el=>go('new/'+encodeURIComponent(el.dataset.t||''));

VIEW.welcome=function(){
 const w=W(),all=entries();
 const recent=[...all].sort((a,b)=>b.updated-a.updated).slice(0,6);const favs=all.filter(e=>e.fav);
 const issues=checkWorld().filter(i=>i.sev==='w').length;const rev=(w.review||[]).filter(r=>w.entries[r.id]&&w.entries[r.because]);
 const h=worldHealth();const counts={};for(const e of all)counts[e.type]=(counts[e.type]||0)+1;const ks=kinds();
 const tiles=Object.entries(ks).filter(([k])=>counts[k]).map(([k,t])=>`<button class="stile" style="--c:${t.color}" data-a="ltype2" data-k="${k}">${icon(t.icon,20)}<b>${counts[k]}</b><span>${esc(counts[k]===1?t.label:t.plural)}</span></button>`).join('');
 mainPane.innerHTML=`<div class="wrap"><h2 class="v">${esc(w.name)}</h2><p class="lead">${esc(w.desc||'Your world bible. Pick an entry, or start a new one.')}</p>
 ${tiles?`<div class="stiles">${tiles}</div>`:''}
 ${rev.length?`<div class="banner"><span class="grow">${plural(new Set(rev.map(r=>r.id)).size,'entry','entries')} may need a look after recent changes.</span><button class="btn sm" data-go="check">See them</button></div>`:''}
 <div class="menu">
  <button class="card" data-go="guide">${icon('spark2',24,'#7ee0c3')}<div class="grow"><b>World guide</b><span class="s">${h.score}% filled out · ${esc(h.weakest?'thinnest: '+h.weakest:'start with the big questions')}</span></div></button>
  <button class="card" data-go="write">${icon('story',22,'#ff8fab')}<div class="grow"><b>Write</b><span class="s">${S.ui.daily[today()]||0} of ${S.ui.goal} words today</span></div></button>
  <button class="card" data-go="web">${icon('web',22,'#7ee0c3')}<div class="grow"><b>Relationship web</b><span class="s">See how everything connects</span></div></button>
  <button class="card" data-go="check">${icon('check',22,issues?'#ff8a73':'#7ee0c3')}<div class="grow"><b>Continuity check</b><span class="s">${issues?plural(issues,'thing')+' to look at':'No problems found'}</span></div></button>
 </div>
 ${favs.length?`<div class="sec"><h4>Starred</h4>${favs.map(mini).join('')}</div>`:''}
 ${recent.length?`<div class="sec"><h4>Recently edited</h4>${recent.map(mini).join('')}</div>`:''}
 <div class="sec box"><h3>How linking works</h3><p class="note" style="margin:0">Type <b>[[Name]]</b> anywhere to link to another entry; typing <b>[[</b> suggests names. Links to pages that don't exist yet show in orange. Tap a link for a quick preview. Every page lists what links back to it.</p></div></div>`;
};
const mini=e=>`<button class="mini" data-open="${e.id}"><i class="dot" style="background:${K(e.type).color}"></i>${esc(e.title)}</button>`;
const miniId=id=>{const e=W().entries[id];return e?mini(e):''};

/* ---------- helpers used by entry pages ---------- */
function scenesFor(e){
 const out=[],t=norm(e.title);
 for(const st of entries().filter(x=>x.type==='story'))for(const ch of st.chapters||[])for(const sc of ch.scenes){
  if(sc.pov===e.id||sc.place===e.id||(sc.cast||[]).includes(e.id)||linkNames(sc.text+'\n'+sc.summary).has(t))out.push({st,ch,sc});
 }
 return out;
}
function mapsFor(e){const out=[];for(const m of W().maps)for(const p of m.pins)if(p.entry===e.id)out.push({m,p});return out}
function crumbs(e){const out=[];const seen=new Set();let p=W().entries[e.parent];while(p&&!seen.has(p.id)){seen.add(p.id);out.unshift(p);p=W().entries[p.parent]}return out}
const childrenOf=id=>entries().filter(x=>x.parent===id).sort((a,b)=>a.title.localeCompare(b.title));
const isLanguage=e=>norm(K(e.type).label)==='language'||(e.words&&e.words.length>0);
function secretsKnownBy(id){const out=[];for(const x of entries())for(const s of x.secrets||[])if((s.knownBy||[]).includes(id))out.push({about:x,s});return out}
function titlesHeldBy(id){const out=[];for(const x of entries())for(const t of x.titles||[])for(const h of t.holders||[])if(h.who===id)out.push({of:x,t,h});return out}
function hasFamily(e){return (e.rels||[]).some(r=>/parent|child|married|sibling|spouse/i.test(r.label))||entries().some(x=>(x.rels||[]).some(r=>r.to===e.id&&/parent|child|married|sibling|spouse/i.test(r.label)))}
const acctSel={};

/* ---------- entry page ---------- */
VIEW.e=function(r){
 const e=W().entries[r.a];if(!e)return false;
 const rec=S.ui.recent[S.current]=(S.ui.recent[S.current]||[]).filter(x=>x!==e.id);rec.unshift(e.id);rec.length=Math.min(rec.length,12);save();
 const k=K(e.type);const w=W();
 const facts=Object.entries(e.fields||{}).filter(([,v])=>String(v).trim());
 const back=backlinks(e);
 const out=[...linksIn(e)].map(n=>byTitle(n)).filter(x=>x&&x.id!==e.id);
 const relsOut=(e.rels||[]).filter(x=>w.entries[x.to]);
 const relsIn=[];for(const x of entries())for(const rr of x.rels||[])if(rr.to===e.id)relsIn.push({from:x,label:rr.label});
 const scenes=scenesFor(e),onMaps=mapsFor(e),own=w.maps.filter(m=>m.entry===e.id);
 const imgs=e.imgs||[];const cr=crumbs(e);const kids=childrenOf(e.id);
 const nowAbs=storyNow();const ag=nowAbs!==null?age(e,nowAbs):null;
 const rev=reviewFor(e.id);const knows=secretsKnownBy(e.id);const held=titlesHeldBy(e.id);
 const accts=e.accounts||[];const sel=Math.min(acctSel[e.id]||0,accts.length);
 const stances=e.type==='faction'?Object.entries(w.stances||{}).filter(([key,v])=>v&&key.split('|').includes(e.id)).map(([key,v])=>({other:w.entries[key.split('|').find(x=>x!==e.id)],v})).filter(x=>x.other):[];
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn m" data-go="wiki">‹ All entries</button>
 ${cr.length?`<div class="crumbs">${cr.map(c=>`<button class="tag" data-open="${c.id}">${esc(c.title)}</button>`).join('<span class="note">›</span>')}<span class="note">›</span></div>`:''}
 ${rev.length?`<div class="banner"><span class="grow">Since this was written you changed ${rev.map(x=>miniId(x.because)).join('')}. Does anything here need updating?</span><button class="btn sm" data-a="edit" data-id="${e.id}">Edit</button><button class="btn sm ghost" data-a="reviewed" data-id="${e.id}">It's fine</button></div>`:''}
 ${(e.tags||[]).includes('inbox')?`<div class="banner"><span class="grow">This is a quick idea. What kind of entry should it become?</span><button class="btn sm" data-a="sortidea" data-id="${e.id}">Sort it</button></div>`:''}
 <div class="hero${imgs.length?' has':''}" style="--kc:${k.color}"><div>
  <div class="art-head">${kindBox(e.type,52)}<div class="grow"><div class="kind">${esc(k.label)}${ag?` · ${ag.dead?'died aged '+ag.age:'age '+ag.age}`:''}</div><h1 class="t">${esc(e.title)}</h1>${e.summary?`<p class="sum">${inline(e.summary)}</p>`:''}</div></div>
  <div class="row"><button class="btn" data-a="edit" data-id="${e.id}">${icon('story',18)}Edit</button><button class="btn ghost star${e.fav?' on':''}" data-a="fav" data-id="${e.id}">${icon('star',18)}${e.fav?'Starred':'Star'}</button>
   ${e.type==='story'?`<button class="btn ghost" data-go="story/${e.id}">Open in Write</button>`:''}<button class="btn ghost" data-go="web/${e.id}">${icon('web',18)}Web</button>${hasFamily(e)?`<button class="btn ghost" data-go="tree/${e.id}">${icon('tree',18)}Family</button>`:''}
   <span class="spacer"></span><button class="ibtn" data-a="emore" data-id="${e.id}" aria-label="More">${icon('dots',20)}</button></div>
  ${facts.length?`<dl class="facts">${facts.map(([kk,v])=>{const d=DATE_FIELD.test(kk)&&parseDate(v);const era=d&&d.era;const other=d?(w.cal.eras||[]).filter(x=>x!==era&&x.abbr&&inEra(d.abs,x)>0).map(x=>inEra(d.abs,x)+' '+x.abbr).slice(0,2).join(' · '):'';return `<div><dt>${esc(kk)}</dt><dd>${inline(v)}${era?`<small style="display:block">${esc(era.name)}</small>`:''}${other?`<small style="display:block">= ${esc(other)}</small>`:''}</dd></div>`}).join('')}</dl>`:''}
 </div>${imgs.length?`<button class="portrait" data-a="viewimg" data-img="${esc(imgs[0])}"><img data-asset="${esc(imgs[0])}" alt="Picture of ${esc(e.title)}"></button>`:''}</div>
 ${imgs.length>1?`<div class="gallery">${imgs.slice(1).map(i=>`<button data-a="viewimg" data-img="${esc(i)}"><img data-asset="${esc(i)}" alt=""></button>`).join('')}</div>`:''}
 ${(e.tags||[]).filter(t=>t!=='inbox').length?`<div class="tags">${e.tags.filter(t=>t!=='inbox').map(g=>`<button class="tag" data-a="tag" data-t="${esc(g)}">#${esc(g)}</button>`).join('')}</div>`:''}
 ${relsOut.length||relsIn.length?`<div class="sec box"><h4 style="margin:0 0 4px">Relationships</h4>${relsOut.map(x=>`<div class="rel"><span class="lab">${esc(e.title)} · ${esc(x.label||'linked to')}</span>${miniId(x.to)}</div>`).join('')}${relsIn.map(x=>`<div class="rel">${mini(x.from)}<span class="lab">${esc(x.label||'linked to')} · ${esc(e.title)}</span></div>`).join('')}</div>`:''}
 ${accts.length?`<div class="chips wrapc" style="margin-top:16px"><button class="chip${sel===0?' on':''}" data-a="acct" data-id="${e.id}" data-i="0">${icon('check',14)} What really happened</button>${accts.map((a,i)=>`<button class="chip${sel===i+1?' on':''}" data-a="acct" data-id="${e.id}" data-i="${i+1}">${icon('speech',14)} ${esc(plain(a.source)||'Another version')}</button>`).join('')}</div>`:''}
 ${sel>0?`<div class="body account"><p class="note">As told by ${inline(accts[sel-1].source||'someone')}:</p>${md(accts[sel-1].text)}</div>`:`<div class="body">${md(e.body)||'<p class="note">Nothing written yet. Tap Edit to start.</p>'}</div>`}
 ${(e.secrets||[]).length?`<details class="sec box secret"><summary><b>${icon('lock',16,'#ffd166')} ${plural(e.secrets.length,'secret')}</b> <span class="note">tap to reveal</span></summary>${e.secrets.map(s=>`<div class="rel" style="display:block"><div>${inline(s.text)}</div><div class="note" style="margin-top:4px">${(s.knownBy||[]).length?'Known by '+s.knownBy.map(miniId).join(''):'Nobody knows yet.'}</div></div>`).join('')}</details>`:''}
 ${knows.length?`<div class="sec"><h4>Knows these secrets</h4>${knows.map(x=>`<button class="mini" data-open="${x.about.id}">${icon('lock',14,'#ffd166')}${esc(plain(x.s.text).slice(0,70))} <small>${esc(x.about.title)}</small></button>`).join('')}</div>`:''}
 ${(e.titles||[]).length?`<div class="sec box"><h3>Titles and succession</h3>${e.titles.map(t=>`<div style="margin-bottom:10px"><b>${esc(t.name)}</b>${(t.holders||[]).length?`<ol class="succ">${t.holders.map(h=>{const p=w.entries[h.who];const a=parseDate(h.from),b=parseDate(h.to);return `<li>${p?mini(p):esc(h.who||'?')} <span class="note">${esc(h.from||'?')} – ${esc(h.to||'now')}${a&&b?' · '+plural(Math.round(b.abs-a.abs),'year'):''}</span></li>`}).join('')}</ol>`:'<p class="note">No holders yet.</p>'}</div>`).join('')}</div>`:''}
 ${held.length?`<div class="sec"><h4>Titles held</h4>${held.map(x=>`<button class="mini" data-open="${x.of.id}">${icon('crown',14,'#ffd166')}${esc(x.t.name)} <small>${esc(x.h.from||'?')} – ${esc(x.h.to||'now')}</small></button>`).join('')}</div>`:''}
 ${(e.pop||[]).length?`<div class="sec box"><h3>Who lives here</h3><div class="popbar">${e.pop.map((p,i)=>`<i style="width:${Math.max(2,+p.pct||0)}%;background:${p.who&&w.entries[p.who]?K(w.entries[p.who].type).color:SWATCHES[(i*4)%SWATCHES.length]}"></i>`).join('')}</div>${e.pop.map((p,i)=>`<div class="rel">${p.who&&w.entries[p.who]?mini(w.entries[p.who]):`<span class="mini"><i class="dot" style="background:${SWATCHES[(i*4)%SWATCHES.length]}"></i>${esc(p.label||'?')}</span>`}<span class="note">${esc(p.pct||'?')}%</span></div>`).join('')}</div>`:''}
 ${stances.length?`<div class="sec"><h4>Stances</h4>${stances.map(x=>`<span class="mini"><i class="dot" style="background:${STANCES[x.v].color}"></i>${esc(STANCES[x.v].label)} ${mini(x.other)}</span>`).join('')} <button class="btn sm ghost" data-go="factions">All factions</button></div>`:''}
 ${isLanguage(e)?dictionaryHTML(e):''}
 ${e.type==='story'?storySummary(e):''}
 ${kids.length?`<div class="sec"><h4>Inside ${esc(e.title)}</h4>${kids.map(mini).join('')}</div>`:''}
 ${own.length?`<div class="sec"><h4>Maps of ${esc(e.title)}</h4>${own.map(m=>`<button class="mini" data-go="map/${m.id}">${icon('map',16,'#64b5f6')}${esc(m.name)}</button>`).join('')}</div>`:''}
 ${scenes.length?`<div class="sec"><h4>Appears in ${plural(scenes.length,'scene')}</h4>${scenes.map(({st,ch,sc})=>`<button class="mini" data-go="scene/${st.id}/${sc.id}">${esc(sc.title)} <small>${esc(st.title)} · ${esc(ch.title)}</small></button>`).join('')}</div>`:''}
 ${onMaps.length?`<div class="sec"><h4>On maps</h4>${onMaps.map(({m,p})=>`<button class="mini" data-go="map/${m.id}/${p.id}">${icon('map',16,'#64b5f6')}${esc(m.name)}</button>`).join('')}</div>`:''}
 ${out.length?`<div class="sec"><h4>Links to</h4>${out.map(mini).join('')}</div>`:''}
 <div class="sec"><h4>Mentioned in</h4>${back.length?back.map(mini).join(''):'<span class="note">No other entry links here yet.</span>'}</div>
 <p class="note sec">Last edited ${ago(e.updated)} · <button class="tag" data-a="history" data-id="${e.id}">Older versions</button></p></div>`;
};
function storySummary(e){const n=storyWords(e);return `<div class="sec box"><h3>Manuscript</h3><p class="note" style="margin:0 0 8px">${plural((e.chapters||[]).length,'chapter')} · ${plural(n,'word')}${e.target?' of '+(+e.target).toLocaleString():''}</p>${e.target?`<div class="bar"><i style="width:${Math.min(100,n/e.target*100)}%"></i></div>`:''}</div>`}
ACT.acct=el=>{acctSel[el.dataset.id]=+el.dataset.i;route()};
ACT.edit=el=>go('edit/'+el.dataset.id);
ACT.fav=el=>{const e=W().entries[el.dataset.id];e.fav=!e.fav;e.updated=now();save();route()};
ACT.tag=el=>{ui.q=el.dataset.t;ui.type='all';go('wiki')};
ACT.viewimg=el=>viewImage(el.dataset.img);
ACT.reviewed=el=>{const w=W();w.review=w.review.filter(r=>r.id!==el.dataset.id);touch();save();route()};
ACT.sortidea=el=>{const e=W().entries[el.dataset.id];const ks=kinds();
 dialog(`<h3>What is “${esc(e.title)}”?</h3><div class="chips wrapc">${Object.entries(ks).map(([k,t])=>`<button class="chip" data-kk="${k}"><i style="background:${t.color}"></i>${esc(t.label)}</button>`).join('')}</div><div class="row end" style="margin-top:10px"><button class="btn ghost" data-close>Cancel</button></div>`);
 $('dlg').onclick=ev=>{const b=ev.target.closest('[data-kk]');if(!b)return;e.type=b.dataset.kk;e.tags=e.tags.filter(t=>t!=='inbox');if(e.type==='story'&&!e.chapters){e.chapters=[];e.arcs={}}e.updated=now();save();closeDlg();go('edit/'+e.id)}};
ACT.emore=el=>{
 const e=W().entries[el.dataset.id];
 dialog(`<h3>${esc(e.title)}</h3><div class="picklist">
 <button class="card" data-a="history" data-id="${e.id}">${icon('clock',22)}<div class="grow"><b>Older versions</b><span class="s">See and restore earlier copies</span></div></button>
 <button class="card" data-a="dup" data-id="${e.id}">${icon('note',22)}<div class="grow"><b>Duplicate</b><span class="s">Make a copy to use as a starting point</span></div></button>
 <button class="card" data-a="copylink" data-id="${e.id}">${icon('lore',22)}<div class="grow"><b>Copy as link</b><span class="s">Copies [[${esc(e.title)}]]</span></div></button>
 <button class="card" data-go="guide/${e.id}">${icon('spark2',22,'#7ee0c3')}<div class="grow"><b>Help me fill this out</b><span class="s">Questions and ideas for this entry</span></div></button>
 <button class="card" data-a="del" data-id="${e.id}">${icon('note',22,'#ff8a73')}<div class="grow"><b style="color:var(--warn)">Delete</b><span class="s">You can undo right after</span></div></button></div>
 <div class="row end"><button class="btn ghost" data-close>Close</button></div>`);
};
ACT.copylink=el=>{closeDlg();copyText('[['+W().entries[el.dataset.id].title+']]')};
ACT.dup=el=>{closeDlg();const w=W(),src=w.entries[el.dataset.id];let t=src.title+' (copy)',n=2;while(byTitle(t))t=src.title+' (copy '+n+++')';const id=uid();w.entries[id]={...JSON.parse(JSON.stringify(src)),id,title:t,fav:false,created:now(),updated:now()};save();go('edit/'+id)};
ACT.del=el=>{closeDlg();const e=W().entries[el.dataset.id];ask('Delete “'+e.title+'”?','Links to it will turn orange. You can undo right after.','Delete',()=>{saveVersion(e);removeEntry(e.id);save();go('wiki');toast('Deleted '+e.title,'Undo',()=>{restoreEntry(e);save();go('e/'+e.id)})})};
ACT.history=async el=>{
 const id=el.dataset.id;const e=W().entries[id];const list=await versions(id);
 dialog(`<h3>Older versions of ${esc(e.title)}</h3><p>A copy is kept each time you save (the last 40), on this device.</p><div class="picklist">${list.map((v,i)=>{let d;try{d=JSON.parse(v.d)}catch(x){return''}return `<div class="card" style="display:block"><div class="row"><b class="grow" style="font-size:15px">${new Date(v.t).toLocaleString()}</b><button class="btn sm" data-vi="${i}" data-vact="see">See</button><button class="btn sm" data-vi="${i}" data-vact="restore">Restore</button></div><span class="s">${esc(d.title)} · ${plural(words(d.body),'word')}${d.type==='story'?' · '+plural(storyWords(d),'story word'):''}</span></div>`}).join('')||'<p class="note">No older versions yet. They appear after you edit and save.</p>'}</div><div class="row end"><button class="btn ghost" data-close>Close</button></div>`);
 $('dlg').onclick=async ev=>{const b=ev.target.closest('[data-vact]');if(!b)return;const d=JSON.parse(list[+b.dataset.vi].d);
  if(b.dataset.vact==='see'){dialog(`<h3>${esc(d.title)} <span class="note">${new Date(list[+b.dataset.vi].t).toLocaleString()}</span></h3>${d.summary?`<p>${esc(d.summary)}</p>`:''}<dl class="facts">${Object.entries(d.fields||{}).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><div class="body">${md(d.body)}</div><div class="row end"><button class="btn ghost" data-close>Close</button></div>`,'wide')}
  else{await saveVersion(W().entries[id]);const cur=W().entries[id];Object.assign(cur,d,{id,updated:now()});save();closeDlg();route();toast('Restored the version from '+ago(list[+b.dataset.vi].t))}};
};

/* ---------- link previews ---------- */
function previewEntry(title){
 const e=byTitle(title);
 if(!e){dialog(`<h3>${esc(title)}</h3><p>There's no entry with this name yet.</p><div class="row end"><button class="btn ghost" data-close>Close</button><button class="btn pri" data-go="new/${encodeURIComponent(title)}">Create it</button></div>`);return}
 const facts=Object.entries(e.fields||{}).filter(([,v])=>String(v).trim()).slice(0,4);
 dialog(`<div class="art-head">${icBox(e,52)}<div class="grow"><div class="kind">${esc(K(e.type).label)}</div><h3 style="font-size:24px;margin:2px 0 4px">${esc(e.title)}</h3>${e.summary?`<p style="margin:0">${inline(e.summary)}</p>`:''}</div></div>
 ${facts.length?`<dl class="facts" style="margin:8px 0">${facts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${inline(v)}</dd></div>`).join('')}</dl>`:''}
 ${!e.summary&&plain(e.body)?`<p>${esc(plain(e.body).slice(0,240))}…</p>`:''}
 <div class="row end"><button class="btn ghost" data-close>Close</button><button class="btn pri" data-open="${e.id}">Open</button></div>`);
 hydrate($('dlg'));
}

/* ---------- language dictionary ---------- */
const dictQ={};
function dictionaryHTML(e){
 const ws=e.words||[];const q=norm(dictQ[e.id]||'');const list=ws.map((x,i)=>({...x,i})).filter(x=>!q||norm(x.w+' '+x.mean+' '+(x.notes||'')).includes(q)).sort((a,b)=>a.w.localeCompare(b.w));
 return `<div class="sec box"><div class="row"><h3 class="grow" style="margin:0">Dictionary · ${plural(ws.length,'word')}</h3><button class="btn sm" data-a="wordadd" data-id="${e.id}">+ Word</button>${ws.length>=5?`<button class="btn sm ghost" data-a="wordgen" data-id="${e.id}">Invent a word</button>`:''}</div>
 ${ws.length>6?`<input class="in" id="dictq" data-id="${e.id}" placeholder="Search words or meanings" value="${esc(dictQ[e.id]||'')}" style="margin-top:10px">`:''}
 <table class="dict"><tbody>${list.map(x=>`<tr data-a="wordedit" data-id="${e.id}" data-i="${x.i}"><td><b>${esc(x.w)}</b>${x.pos?` <small>${esc(x.pos)}</small>`:''}</td><td>${esc(x.mean)}${x.notes?`<br><small>${esc(x.notes)}</small>`:''}</td></tr>`).join('')}</tbody></table>
 ${ws.length?'':'<p class="note" style="margin:8px 0 0">Add words with their meanings. With five or more, the app can invent new words that sound like this language, and use it as a name style.</p>'}</div>`;
}
document.addEventListener('input',ev=>{if(ev.target.id==='dictq'){dictQ[ev.target.dataset.id]=ev.target.value;const p=ev.target.selectionStart;route();const i=$('dictq');if(i){i.focus();i.setSelectionRange(p,p)}}});
function wordDialog(e,i){
 const x=i>=0?e.words[i]:{w:'',mean:'',pos:'',notes:''};
 dialog(`<h3>${i>=0?'Edit word':'New word'}</h3><div class="grid2"><label class="f"><span>Word</span><input class="in" id="wW" value="${esc(x.w)}"></label><label class="f"><span>Meaning</span><input class="in" id="wM" value="${esc(x.mean)}"></label></div>
 <div class="grid2"><label class="f"><span>Part of speech</span><input class="in" id="wP" list="posl" value="${esc(x.pos)}" placeholder="noun, verb…"><datalist id="posl"><option value="noun"><option value="verb"><option value="adjective"><option value="name"><option value="phrase"></datalist></label><label class="f"><span>Notes</span><input class="in" id="wN" value="${esc(x.notes||'')}" placeholder="Pronunciation, origin, usage"></label></div>
 <div class="row end">${i>=0?'<button class="btn ghost danger" id="wDel">Delete</button><span class="spacer"></span>':''}<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="wOk">Save</button></div>`);
 setTimeout(()=>$('wW').focus(),30);
 $('wOk').onclick=()=>{const v={w:$('wW').value.trim(),mean:$('wM').value.trim(),pos:$('wP').value.trim(),notes:$('wN').value.trim()};if(!v.w)return;e.words=e.words||[];if(i>=0)e.words[i]=v;else e.words.push(v);e.updated=now();save();closeDlg();route()};
 if($('wDel'))$('wDel').onclick=()=>{e.words.splice(i,1);e.updated=now();save();closeDlg();route()};
}
ACT.wordadd=el=>wordDialog(W().entries[el.dataset.id],-1);
ACT.wordedit=el=>wordDialog(W().entries[el.dataset.id],+el.dataset.i);
ACT.wordgen=el=>{const e=W().entries[el.dataset.id];const got=genMarkov(e.words.map(x=>x.w),8);dialog(`<h3>New words for ${esc(e.title)}</h3><p>Tap one to add it to the dictionary.</p><div class="names">${got.map(g=>`<button data-gw="${esc(g)}">${esc(g)}</button>`).join('')||'<p class="note">Add a few more words first.</p>'}</div><div class="row end"><button class="btn ghost" data-close>Close</button></div>`);
 $('dlg').onclick=ev=>{const b=ev.target.closest('[data-gw]');if(!b)return;closeDlg();wordDialog(e,-1);$('wW').value=b.dataset.gw;$('wM').focus()}};

/* ---------- editor ---------- */
const DRAFT_KEY='storyBible.draft';
let EDIT=null;
function getDraft(){try{return JSON.parse(localStorage.getItem(DRAFT_KEY)||'null')}catch(e){return null}}
function clearDraft(){try{localStorage.removeItem(DRAFT_KEY)}catch(e){}}
VIEW.new=function(r){return VIEW.edit({a:null,title:r.a||''})};
const LIST_PARTS=['rels','imgs','secrets','accounts','titles','pop'];
VIEW.edit=function(r){
 const isNew=!r.a;const src=isNew?null:W().entries[r.a];if(!isNew&&!src)return false;
 const key=isNew?'new':src.id;const dr=getDraft();
 let e=src?JSON.parse(JSON.stringify(src)):{type:(kinds()[ui.type]?ui.type:'character'),title:r.title||'',summary:'',fields:{},body:'',tags:[],rels:[],imgs:[],secrets:[],accounts:[],titles:[],pop:[],parent:'',nameStyle:''};
 const hasDraft=dr&&dr.key===key&&dr.world===S.current&&(isNew||dr.t>src.updated)&&!r.fromDraft;
 if(r.fromDraft&&dr)e={...e,...dr.data};
 EDIT={key,id:isNew?null:src.id,type:e.type,parent:e.parent||'',nameStyle:e.nameStyle||'',oldWords:words(src?src.body:''),before:src?JSON.parse(JSON.stringify(src)):null};
 for(const p of LIST_PARTS)EDIT[p]=JSON.parse(JSON.stringify(e[p]||[]));
 const ks=kinds();
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn nofocus" data-a="cancel">‹ Cancel</button>
 <h2 class="v nofocus">${isNew?'New entry':'Edit '+esc(src.title)}</h2>
 ${hasDraft?`<div class="banner nofocus"><span class="grow">You have unsaved changes from ${ago(dr.t)}.</span><button class="btn sm" data-a="draftuse">Restore them</button><button class="btn sm ghost" data-a="draftdrop">Discard</button></div>`:''}
 <form id="ed" autocomplete="off">
  <div class="nofocus"><span class="flab">Kind</span><div class="chips" id="kinds">${Object.entries(ks).map(([kk,t])=>`<button type="button" class="chip${kk===e.type?' on':''}" data-a="kind" data-k="${kk}" style="--c:${t.color}"><i style="background:${t.color}"></i>${esc(t.label)}</button>`).join('')}<button type="button" class="chip" data-go="kinds">+ Your own kind</button></div>
  <label class="f"><span>Name</span><div class="row" style="flex-wrap:nowrap"><input class="in" name="title" required value="${esc(e.title)}" placeholder="What is it called?"><button type="button" class="btn" data-a="suggestname" title="Suggest a name" aria-label="Suggest a name">${icon('dice',20)}</button></div></label>
  <label class="f"><span>One-line summary</span><input class="in" name="summary" value="${esc(e.summary)}" placeholder="Who or what is this, in a sentence?"><small class="hint">The first thing you'd tell someone about it. Shows in lists and previews.</small></label>
  <div class="grid2" id="fields"></div>
  <div class="f"><span class="flab">Inside</span><button type="button" class="btn" id="parentBtn" data-a="parentpick" style="justify-content:flex-start;width:100%"></button><small class="hint">The bigger place or thing this belongs to, like the kingdom a city is in, or the city a tavern is in.</small></div>
  <details class="f edsec" ${EDIT.rels.length?'open':''}><summary>Relationships <span class="note" id="relsN"></span></summary><div id="rels"></div><button type="button" class="btn sm" data-a="reladd">+ Add relationship</button></details>
  <details class="f edsec" ${EDIT.imgs.length?'open':''}><summary>Pictures <span class="note">the first one is the portrait</span></summary><div class="thumbs" id="imgs"></div></details>
  <details class="f edsec" ${EDIT.secrets.length?'open':''}><summary>Secrets <span class="note">hidden until you tap, never in the reader's wiki</span></summary><div id="secrets"></div><button type="button" class="btn sm" data-a="secadd">+ Add a secret</button></details>
  <details class="f edsec" ${EDIT.accounts.length?'open':''}><summary>Other versions of the truth <span class="note">legends, rumors, propaganda</span></summary><div id="accounts"></div><button type="button" class="btn sm" data-a="acctadd">+ Add a version</button></details>
  <details class="f edsec" ${EDIT.titles.length?'open':''}><summary>Titles and succession <span class="note">thrones, offices, ranks</span></summary><div id="titles"></div><button type="button" class="btn sm" data-a="titleadd">+ Add a title</button></details>
  <details class="f edsec" ${EDIT.pop.length?'open':''}><summary>Who lives here <span class="note">species and cultures, by share</span></summary><div id="pop"></div><button type="button" class="btn sm" data-a="popadd">+ Add a group</button></details>
  <details class="f edsec" ${EDIT.nameStyle?'open':''}><summary>Name style <span class="note">for cultures, factions, families</span></summary><select class="in" id="nameStyle">${nameStyleOptions(EDIT.nameStyle)}</select><small class="hint">People linked to this entry get name suggestions in this style.</small></details>
  <label class="f" style="margin-top:14px"><span>Tags, separated by commas</span><input class="in" name="tags" value="${esc((e.tags||[]).join(', '))}" placeholder="villain, northern isles"></label>
  <span class="flab">Page</span></div>
  ${editorHTML('body',e.body,'History, personality, secrets… Type [[ to link another entry.')}
  <div class="savebar nofocus"><button type="button" class="btn ghost" data-a="cancel">Cancel</button><button class="btn pri" type="submit">Save entry</button></div>
 </form></div>`;
 drawFields(e.fields);drawRels();drawImgs();drawSecrets();drawAccounts();drawTitles();drawPop();drawParent();
 mountEditor('body',{kind:e.type,self:e.title,onChange:keepDraft});
 const f=$('ed');
 f.onsubmit=ev=>{ev.preventDefault();saveEntry()};
 f.addEventListener('input',keepDraft);
 $('nameStyle').onchange=ev=>{EDIT.nameStyle=ev.target.value;keepDraft()};
 if(isNew&&!r.title)setTimeout(()=>f.title.focus(),50);
};
ACT.draftuse=()=>{const r=parse();VIEW.edit({a:r.v==='edit'?r.a:null,title:'',fromDraft:true})};
ACT.draftdrop=el=>{clearDraft();el.closest('.banner').remove()};
let draftT;
function formData(){
 const f=$('ed');if(!f)return null;const fields={};
 f.querySelectorAll('.fld').forEach(i=>{if(i.value.trim())fields[i.dataset.k]=i.value.trim()});
 const d={type:EDIT.type,title:f.title.value.trim(),summary:f.summary.value.trim(),fields,body:$('body').value,tags:f.tags.value.split(',').map(s=>s.trim()).filter(Boolean),parent:EDIT.parent,nameStyle:EDIT.nameStyle};
 for(const p of LIST_PARTS)d[p]=JSON.parse(JSON.stringify(EDIT[p]));
 d.rels=d.rels.filter(x=>x.to);d.secrets=d.secrets.filter(x=>x.text.trim());d.accounts=d.accounts.filter(x=>x.text.trim()||x.source.trim());d.titles=d.titles.filter(x=>x.name.trim());d.pop=d.pop.filter(x=>x.who||x.label);
 return d;
}
function keepDraft(){clearTimeout(draftT);draftT=setTimeout(()=>{const d=formData();if(d)try{localStorage.setItem(DRAFT_KEY,JSON.stringify({key:EDIT.key,world:S.current,t:now(),data:d}))}catch(e){}},400)}
function drawFields(vals){
 const box=$('fields');const cur={...vals};
 box.querySelectorAll('.fld').forEach(i=>{cur[i.dataset.k]=i.value});
 const keys=[...K(EDIT.type).fields];
 for(const k of Object.keys(cur))if(!keys.includes(k)&&String(cur[k]).trim())keys.push(k);
 box.innerHTML=keys.map(k=>{const h=fieldHint(EDIT.type,k);return `<label class="f"><span>${esc(k)}</span><input class="in fld" data-k="${esc(k)}" value="${esc(cur[k]||'')}" placeholder="${esc(fieldExample(EDIT.type,k))}">${h?`<small class="hint">${esc(h)}</small>`:''}</label>`}).join('')+
  `<label class="f"><span>Add a field</span><div class="row" style="flex-wrap:nowrap"><input class="in" id="newField" placeholder="e.g. Motto"><button type="button" class="btn" data-a="addfield">Add</button></div></label>`;
}
const pickBtn=(id,empty)=>{const t=W().entries[id];return t?`<i class="dot" style="background:${K(t.type).color}"></i>${esc(t.title)}`:esc(empty||'Choose…')};
function drawParent(){$('parentBtn').innerHTML=EDIT.parent&&W().entries[EDIT.parent]?pickBtn(EDIT.parent)+' <span class="note" style="margin-left:auto">change</span>':'<span class="note">Not inside anything (tap to choose)</span>'}
ACT.parentpick=()=>pickEntry('Inside which place or thing?',{prefer:'place',filter:x=>x.id!==EDIT.id&&!isInside(x.id,EDIT.id),extra:EDIT.parent?{label:'Not inside anything',id:''}:null},id=>{EDIT.parent=id;drawParent();keepDraft()});
function isInside(a,b){let p=W().entries[a],n=0;while(p&&n++<50){if(p.id===b)return true;p=W().entries[p.parent]}return false}
const REL_LABELS=['friend of','enemy of','rival of','ally of','parent of','child of','sibling of','married to','in love with','mentor of','serves','leads','member of','rules','lives in','born in','owns','carries','created','fears','hunts','worships','located in','part of'];
function drawRels(){
 const box=$('rels');$('relsN').textContent=EDIT.rels.length?'('+EDIT.rels.length+')':'';
 box.innerHTML=(EDIT.rels.length?'':'<p class="note" style="margin:0 0 8px">Say how this connects to other entries, like “enemy of” or “lives in”. They show on both pages and in the web. Use “parent of”, “married to” and “sibling of” to build family trees.</p>')+
 EDIT.rels.map((x,i)=>`<div class="relrow"><input class="in" list="rellabels" data-ri="${i}" value="${esc(x.label)}" placeholder="enemy of"><button type="button" class="btn" style="justify-content:flex-start" data-a="relpick" data-i="${i}">${pickBtn(x.to)}</button><button type="button" class="ibtn" data-a="reldel" data-i="${i}" aria-label="Remove">✕</button></div>`).join('')+
 `<datalist id="rellabels">${REL_LABELS.map(l=>`<option value="${l}">`).join('')}</datalist>`;
}
document.addEventListener('input',e=>{const d=e.target.dataset;if(!d||!EDIT)return;
 if(d.ri!==undefined)EDIT.rels[+d.ri].label=e.target.value;
 if(d.si!==undefined)EDIT.secrets[+d.si].text=e.target.value;
 if(d.ai!==undefined)EDIT.accounts[+d.ai][d.af]=e.target.value;
 if(d.ti!==undefined)EDIT.titles[+d.ti].name=e.target.value;
 if(d.hi!==undefined){const [t,h]=d.hi.split(':').map(Number);EDIT.titles[t].holders[h][d.hf]=e.target.value}
 if(d.pi!==undefined)EDIT.pop[+d.pi][d.pf]=e.target.value;
});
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
function drawSecrets(){
 $('secrets').innerHTML=EDIT.secrets.map((s,i)=>`<div class="subcard"><textarea class="in" data-si="${i}" style="min-height:64px" placeholder="What is hidden? e.g. The compass was made by Mara's mother.">${esc(s.text)}</textarea>
 <div class="row" style="margin-top:6px"><span class="note">Who knows:</span>${(s.knownBy||[]).map(id=>W().entries[id]?`<span class="mini">${esc(W().entries[id].title)}<button type="button" class="ibtn" style="min-width:26px;min-height:26px" data-a="secunknow" data-i="${i}" data-id="${id}">✕</button></span>`:'').join('')}<button type="button" class="btn sm" data-a="secknow" data-i="${i}">+ Someone</button><span class="spacer"></span><button type="button" class="ibtn" data-a="secdel" data-i="${i}" aria-label="Remove secret">✕</button></div></div>`).join('')||'<p class="note" style="margin:0 0 8px">Things that are true but hidden. Track which characters know each one, so you never lose track of who could reveal what.</p>';
}
ACT.secadd=()=>{EDIT.secrets.push({id:uid(),text:'',knownBy:[]});drawSecrets();$('secrets').querySelectorAll('textarea')[EDIT.secrets.length-1].focus()};
ACT.secdel=el=>{EDIT.secrets.splice(+el.dataset.i,1);drawSecrets();keepDraft()};
ACT.secknow=el=>{const s=EDIT.secrets[+el.dataset.i];pickEntry('Who knows this?',{prefer:'character',filter:x=>!s.knownBy.includes(x.id)},id=>{s.knownBy.push(id);drawSecrets();keepDraft()})};
ACT.secunknow=el=>{const s=EDIT.secrets[+el.dataset.i];s.knownBy=s.knownBy.filter(x=>x!==el.dataset.id);drawSecrets();keepDraft()};
function drawAccounts(){
 $('accounts').innerHTML=EDIT.accounts.map((a,i)=>`<div class="subcard"><input class="in" data-ai="${i}" data-af="source" value="${esc(a.source)}" placeholder="Who tells it this way? e.g. [[The Salt Guild]]'s official history"><textarea class="in" data-ai="${i}" data-af="text" style="min-height:90px;margin-top:6px" placeholder="Their version of events">${esc(a.text)}</textarea><div class="row end"><button type="button" class="ibtn" data-a="acctdel" data-i="${i}" aria-label="Remove version">✕</button></div></div>`).join('')||'<p class="note" style="margin:0 0 8px">The page is what really happened. Add the stories people tell instead: myths, rumors, official lies. Readers of your page can switch between them.</p>';
}
ACT.acctadd=()=>{EDIT.accounts.push({id:uid(),source:'',text:''});drawAccounts();$('accounts').querySelectorAll('input')[EDIT.accounts.length-1].focus()};
ACT.acctdel=el=>{EDIT.accounts.splice(+el.dataset.i,1);drawAccounts();keepDraft()};
function drawTitles(){
 $('titles').innerHTML=EDIT.titles.map((t,i)=>`<div class="subcard"><div class="row" style="flex-wrap:nowrap"><input class="in" data-ti="${i}" value="${esc(t.name)}" placeholder="e.g. Guildmaster of the Salt Guild"><button type="button" class="ibtn" data-a="titledel" data-i="${i}" aria-label="Remove title">✕</button></div>
 ${(t.holders||[]).map((h,j)=>`<div class="holder"><button type="button" class="btn sm" style="justify-content:flex-start" data-a="holderpick" data-i="${i}" data-j="${j}">${pickBtn(h.who,'Who?')}</button><input class="in" data-hi="${i}:${j}" data-hf="from" value="${esc(h.from||'')}" placeholder="from (date)"><input class="in" data-hi="${i}:${j}" data-hf="to" value="${esc(h.to||'')}" placeholder="to (empty = now)"><button type="button" class="ibtn" data-a="holderdel" data-i="${i}" data-j="${j}">✕</button></div>`).join('')}
 <button type="button" class="btn sm ghost" data-a="holderadd" data-i="${i}">+ Holder</button></div>`).join('')||'<p class="note" style="margin:0 0 8px">Thrones, offices and ranks that pass from person to person. List who held them and when; they appear on the timeline and on each holder\'s page.</p>';
}
ACT.titleadd=()=>{EDIT.titles.push({id:uid(),name:'',holders:[]});drawTitles();$('titles').querySelectorAll('input[data-ti]')[EDIT.titles.length-1].focus()};
ACT.titledel=el=>{EDIT.titles.splice(+el.dataset.i,1);drawTitles();keepDraft()};
ACT.holderadd=el=>{const t=EDIT.titles[+el.dataset.i];pickEntry('Who held it?',{prefer:'character'},id=>{t.holders.push({who:id,from:'',to:''});drawTitles();keepDraft()})};
ACT.holderpick=el=>{const h=EDIT.titles[+el.dataset.i].holders[+el.dataset.j];pickEntry('Who held it?',{prefer:'character'},id=>{h.who=id;drawTitles();keepDraft()})};
ACT.holderdel=el=>{EDIT.titles[+el.dataset.i].holders.splice(+el.dataset.j,1);drawTitles();keepDraft()};
function drawPop(){
 $('pop').innerHTML=EDIT.pop.map((p,i)=>`<div class="holder"><button type="button" class="btn sm" style="justify-content:flex-start" data-a="poppick" data-i="${i}">${p.who?pickBtn(p.who):esc(p.label||'Choose…')}</button><input class="in" data-pi="${i}" data-pf="pct" type="number" min="0" max="100" value="${esc(p.pct||'')}" placeholder="%"><button type="button" class="ibtn" data-a="popdel" data-i="${i}">✕</button></div>`).join('')+(EDIT.pop.length?`<p class="note">${EDIT.pop.reduce((a,p)=>a+(+p.pct||0),0)}% so far</p>`:'<p class="note" style="margin:0 0 8px">Which species, cultures or groups live here, and roughly what share of the people each makes up.</p>');
}
ACT.popadd=()=>pickEntry('Which group?',{prefer:'culture'},id=>{EDIT.pop.push({who:id,pct:''});drawPop();keepDraft()});
ACT.poppick=el=>{const p=EDIT.pop[+el.dataset.i];pickEntry('Which group?',{},id=>{p.who=id;drawPop();keepDraft()})};
ACT.popdel=el=>{EDIT.pop.splice(+el.dataset.i,1);drawPop();keepDraft()};
ACT.kind=el=>{EDIT.type=el.dataset.k;document.querySelectorAll('#kinds .chip').forEach(c=>c.classList.toggle('on',c.dataset.k===EDIT.type));drawFields({});ED.opts.kind=EDIT.type;keepDraft()};
ACT.addfield=()=>{const i=$('newField'),k=i.value.trim();if(!k)return;const vals={};document.querySelectorAll('.fld').forEach(x=>vals[x.dataset.k]=x.value);if(!(k in vals))vals[k]=' ';drawFields(vals);const n=[...document.querySelectorAll('.fld')].find(x=>x.dataset.k===k);if(n){n.value=n.value.trim();n.focus()}};
ACT.cancel=()=>{clearDraft();clearTimeout(draftT);history.length>1?history.back():go('wiki')};
/* suggest a name from a linked culture or faction's name style */
ACT.suggestname=()=>{
 const f=$('ed');const linked=[...linkNames(Object.values(formData().fields).join(' '))].map(byTitle).filter(x=>x&&x.nameStyle);
 if(EDIT.parent&&W().entries[EDIT.parent]&&W().entries[EDIT.parent].nameStyle)linked.push(W().entries[EDIT.parent]);
 const styled=entries().filter(x=>x.nameStyle);
 let style=linked[0]?linked[0].nameStyle:(EDIT.type==='place'?'place':'coastal');
 const draw=()=>{const names=namesFor(style,10);dialog(`<h3>Name ideas</h3><div class="chips wrapc">${linked.concat(styled.filter(x=>!linked.includes(x))).slice(0,8).map(x=>`<button class="chip${x.nameStyle===style?' on':''}" data-st="${esc(x.nameStyle)}">${esc(x.title)}</button>`).join('')}${allNameStyles().slice(0,9).map(s=>`<button class="chip${s.key===style?' on':''}" data-st="${esc(s.key)}">${esc(s.name)}</button>`).join('')}</div><div class="names">${names.map(n=>`<button data-nm="${esc(n)}">${esc(n)}</button>`).join('')}</div><div class="row end"><button class="btn ghost" data-close>Close</button><button class="btn" data-st="${esc(style)}">Roll again</button></div>`);
  $('dlg').onclick=ev=>{const s=ev.target.closest('[data-st]'),n=ev.target.closest('[data-nm]');if(s){style=s.dataset.st;draw()}else if(n){f.title.value=n.dataset.nm;closeDlg();keepDraft()}}};
 draw();
};
async function saveEntry(){
 const d=formData();if(!d.title)return;const w=W();
 const clash=byTitle(d.title);if(clash&&clash.id!==EDIT.id){toast('Another entry is already called “'+d.title+'”.');return}
 let id=EDIT.id;
 if(id){const old=w.entries[id];saveVersion(EDIT.before||old);if(norm(old.title)!==norm(d.title))renameLinks(old.title,d.title);Object.assign(old,d,{updated:now()});if(d.type==='story'){if(!old.chapters)old.chapters=[];if(!old.arcs)old.arcs={}}ripple(old,EDIT.before)}
 else{id=uid();w.entries[id]={id,created:now(),updated:now(),...d,...(d.type==='story'?{chapters:[],arcs:{}}:{})}}
 addWords(words(d.body)-EDIT.oldWords);
 w.review=(w.review||[]).filter(r=>r.id!==id);
 clearTimeout(draftT);clearDraft();save();history.replaceState(null,'','#e/'+id);route();
 const n=(w.review||[]).filter(r=>r.because===id).length;toast(n?'Saved. '+plural(n,'linked entry','linked entries')+' may need a look.':'Saved',n?'Show':'',()=>go('check'));
}
function renameLinks(from,to){
 const re=new RegExp('\\[\\[\\s*'+escRe(from)+'\\s*(\\|[^\\]]*)?\\]\\]','gi');let n=0;
 const fix=s=>String(s).replace(re,(m,sh)=>{n++;return'[['+to+(sh||'')+']]'});
 for(const x of entries()){const before=n;x.body=fix(x.body);x.summary=fix(x.summary);for(const k in x.fields)x.fields[k]=fix(x.fields[k]);for(const s of x.secrets||[])s.text=fix(s.text);for(const a of x.accounts||[]){a.text=fix(a.text);a.source=fix(a.source)}for(const ch of x.chapters||[])for(const sc of ch.scenes){sc.text=fix(sc.text);sc.summary=fix(sc.summary)}if(n>before)x.updated=now()}
 if(n)setTimeout(()=>toast('Updated '+plural(n,'link')+' to the new name'),1600);
}
