'use strict';
/* world.js: world settings, your own entry kinds, the calendar, and backup / restore (pictures included). */

VIEW.world=function(){
 const w=W(),all=entries();const counts={};for(const e of all)counts[e.type]=(counts[e.type]||0)+1;
 const wc=all.reduce((n,e)=>n+words(e.body),0),sc=all.filter(e=>e.type==='story').reduce((n,e)=>n+storyWords(e),0);
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">World settings</h2><p class="lead">Name your world, switch between worlds, and keep backups.</p>
 <div class="box"><h3>This world</h3>
  <label class="f"><span>Name</span><input class="in" id="wName" value="${esc(w.name)}"></label>
  <label class="f"><span>Description</span><textarea class="in" id="wDesc" style="min-height:90px" placeholder="Genre, tone, the big idea…">${esc(w.desc)}</textarea></label>
  <div class="stat"><div><b>${all.length}</b>entries</div><div><b>${wc.toLocaleString()}</b>words of notes</div><div><b>${sc.toLocaleString()}</b>words of story</div><div><b>${w.maps.length}</b>${w.maps.length===1?'map':'maps'}</div>${Object.entries(counts).map(([k,n])=>`<div><b>${n}</b>${esc(K(k)[n>1?'plural':'label'].toLowerCase())}</div>`).join('')}</div>
 </div>
 <div class="box"><h3>Your worlds</h3>
  ${Object.values(S.worlds).sort((a,b)=>a.created-b.created).map(x=>`<button class="card${x.id===S.current?' sel':''}" data-a="openworld" data-id="${x.id}">${icon('place',22,'#8fd4c1')}<div class="grow"><b>${esc(x.name)}</b><em>${plural(Object.keys(x.entries).length,'entry','entries')}${x.id===S.current?' · open now':''}</em></div></button>`).join('')}
  <div class="row" style="margin-top:8px"><button class="btn pri" data-a="newworld">New world</button><button class="btn ghost danger" data-a="delworld">Delete this world</button></div>
 </div>
 <div class="box"><h3>Backup</h3><p class="note" style="margin:0 0 10px">Everything is saved on this device. A backup file holds all your worlds and pictures; keep one somewhere safe, or use it to move to another device.${Sync.cfg().token?' Sync is on, so your worlds are also kept in your GitHub account.':''}</p>
  <div class="row"><button class="btn" data-a="export">Save backup</button><button class="btn" data-a="import">Restore from backup</button></div>
 </div>
 <p class="note">Story Bible · works offline</p></div>`;
 $('wName').onchange=ev=>{w.name=ev.target.value.trim()||'Untitled world';touch();save();route()};
 $('wDesc').onchange=ev=>{w.desc=ev.target.value;touch();save()};
};
ACT.openworld=el=>{S.current=el.dataset.id;ui.type='all';ui.q='';save();route();toast('Opened '+W().name)};
ACT.newworld=()=>askText('New world','Name','','Create',name=>{const nw=blankWorld(name);S.worlds[nw.id]=nw;S.current=nw.id;ui.type='all';ui.q='';save();go('wiki')});
ACT.delworld=()=>{const w=W();if(Object.keys(S.worlds).length<2){toast('This is your only world. Make another one first.');return}
 ask('Delete “'+w.name+'”?','All '+plural(entries().length,'entry','entries')+' in it will be gone. Save a backup first if you might want it back.','Delete world',()=>{delete S.worlds[w.id];S.tombWorlds[w.id]=now();S.current=Object.keys(S.worlds)[0];save();route();toast('Deleted '+w.name,'Undo',()=>{S.worlds[w.id]=w;delete S.tombWorlds[w.id];w.mtime=now();S.current=w.id;save();route()})})};

/* ---------- backup ---------- */
function usedAssets(worlds){const s=new Set();for(const w of Object.values(worlds)){for(const e of Object.values(w.entries))for(const i of e.imgs||[])s.add(i);for(const m of w.maps||[])s.add(m.img)}return s}
async function backupText(){
 const assets={};for(const id of usedAssets(S.worlds)){const v=await IDB.get(id);if(v)assets[id]=v}
 return JSON.stringify({app:'story-bible',v:2,saved:new Date().toISOString(),worlds:S.worlds,ui:{goal:S.ui.goal,daily:S.ui.daily},assets});
}
ACT.export=async()=>{toast('Preparing backup…');const txt=await backupText();saveFile('story-bible-'+today()+'.json','application/json',txt)};
ACT.import=()=>{
 dialog(`<h3>Restore from backup</h3><p>Choose a backup file, or paste backup text. Worlds in the backup are added next to the ones you have; a world that's in both is replaced by the backup's copy.</p>
 <div class="row" style="margin-bottom:10px"><button class="btn" data-a="pickfile">Choose file</button></div>
 <textarea class="in" id="paste" style="min-height:120px" placeholder="…or paste backup text here"></textarea>
 <div class="row end" style="margin-top:10px"><button class="btn ghost" data-close>Cancel</button><button class="btn pri" data-a="dopaste">Restore</button></div>`);
};
ACT.pickfile=()=>$('fileIn').click();
ACT.dopaste=()=>{const v=$('paste').value.trim();if(v)restore(v)};
$('fileIn').onchange=ev=>{const f=ev.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>restore(r.result);r.readAsText(f);ev.target.value=''};
async function restore(txt){
 let d;try{d=JSON.parse(txt)}catch(e){toast('That isn\'t a Story Bible backup.');return}
 const ws=d&&d.worlds;if(!ws||typeof ws!=='object'){toast('That isn\'t a Story Bible backup.');return}
 for(const [id,v] of Object.entries(d.assets||{}))if(typeof v==='string'&&v.startsWith('data:image/'))await IDB.put(id,v);
 let n=0;for(const w of Object.values(ws)){if(!w||!w.id||!w.entries)continue;S.worlds[w.id]=w;delete S.tombWorlds[w.id];w.mtime=now();for(const e of Object.values(w.entries))e.updated=Math.max(e.updated||0,now()-1);S.current=w.id;n++}
 if(!n){toast('No worlds found in that backup.');return}
 if(d.ui&&d.ui.daily)for(const [k,v] of Object.entries(d.ui.daily))S.ui.daily[k]=Math.max(S.ui.daily[k]||0,v);
 migrate(S);save();closeDlg();go('world');route();toast('Restored '+plural(n,'world'));
}

/* ---------- your own kinds of entries ---------- */
VIEW.kinds=function(){
 const w=W(),ks=kinds();const counts={};for(const e of entries())counts[e.type]=(counts[e.type]||0)+1;
 const hidden=w.hiddenKinds||[];
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">Entry kinds</h2><p class="lead">Each kind has its own colour, icon and fields. Change the built-in ones, hide the ones you don't use, or make your own.</p>
 <div class="box"><h3>Kinds in this world</h3>${Object.entries(ks).map(([k,t])=>`<button class="card" data-a="kedit" data-k="${k}">${kindBox(k,40)}<div class="grow"><b>${esc(t.label)}</b><span class="s">${t.fields.length?esc(t.fields.join(' · ')):'No fields'}</span><em>${plural(counts[k]||0,'entry','entries')}${t.custom?' · your own':''}</em></div></button>`).join('')}
 ${hidden.length?`<p class="note">Hidden: ${hidden.map(h=>`<button class="tag" data-a="kshow" data-k="${h}">${esc(BASE_KINDS[h].label)} · show</button>`).join(' ')}</p>`:''}
 <button class="btn pri" data-a="knew" style="margin-top:6px">+ New kind</button></div>
 <div class="box"><h3>Quick start</h3><p class="note" style="margin:0 0 10px">Ready-made kinds you can add with one tap, then change.</p><div class="chips wrapc">${KIND_PRESETS.map((p,i)=>`<button class="chip" data-a="kpreset" data-i="${i}"${Object.values(ks).some(x=>x.label===p.label)?' disabled style="opacity:.4"':''}><i style="background:${p.color}"></i>${esc(p.label)}</button>`).join('')}</div></div></div>`;
};
ACT.kpreset=el=>{const p=KIND_PRESETS[+el.dataset.i];const key='k'+uid();W().kinds[key]=JSON.parse(JSON.stringify(p));touch();save();route();toast('Added '+p.label)};
ACT.knew=()=>kindDialog(null);
ACT.kedit=el=>kindDialog(el.dataset.k);
ACT.kshow=el=>{const w=W();w.hiddenKinds=w.hiddenKinds.filter(x=>x!==el.dataset.k);touch();save();route()};
function kindDialog(key){
 const w=W();const cur=key?K(key):{label:'',plural:'',color:SWATCHES[9],icon:'magic',fields:[]};const isBase=key&&BASE_KINDS[key];
 const used=key?entries().filter(e=>e.type===key).length:0;
 let color=cur.color,ic=cur.icon;
 dialog(`<h3>${key?'Edit '+esc(cur.label):'New kind'}</h3>
 ${isBase?'':`<div class="grid2"><label class="f"><span>Name</span><input class="in" id="kL" value="${esc(cur.label)}" placeholder="Magic system"></label><label class="f"><span>Plural</span><input class="in" id="kP" value="${esc(cur.plural)}" placeholder="Magic systems"></label></div>
 <div class="f"><span class="flab">Colour</span><div class="swatches" id="kC">${SWATCHES.map(c=>`<button type="button" data-c="${c}" style="background:${c}" class="${c===color?'on':''}" aria-label="Colour ${c}"></button>`).join('')}</div></div>
 <div class="f"><span class="flab">Icon</span><div class="iconpick" id="kI">${KIND_ICONS.map(i=>`<button type="button" data-i="${i}" class="${i===ic?'on':''}">${icon(i,22)}</button>`).join('')}</div></div>`}
 <label class="f"><span>Fields, one per line. Names like Year, Born, Founded or anything with “date” go on the timeline.</span><textarea class="in" id="kF" style="min-height:150px">${esc(cur.fields.join('\n'))}</textarea></label>
 <div class="row end">${key?(isBase?`<button class="btn ghost" id="kHide">Hide this kind</button>`:`<button class="btn ghost danger" id="kDel">Delete</button>`):''}<span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="kOk">Save</button></div>`);
 if(!isBase){$('kC').onclick=ev=>{const b=ev.target.closest('[data-c]');if(!b)return;color=b.dataset.c;$('kC').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
  $('kI').onclick=ev=>{const b=ev.target.closest('[data-i]');if(!b)return;ic=b.dataset.i;$('kI').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}}
 $('kOk').onclick=()=>{const fields=$('kF').value.split('\n').map(s=>s.trim()).filter(Boolean);
  if(isBase){w.kindFields[key]=fields}
  else{const label=$('kL').value.trim();if(!label){$('kL').focus();return}const k=key||'k'+uid();w.kinds[k]={label,plural:$('kP').value.trim()||label+'s',color,icon:ic,fields}}
  touch();save();closeDlg();route()};
 if($('kHide'))$('kHide').onclick=()=>{if(used){toast('Move or delete the '+used+' '+cur.plural.toLowerCase()+' first.');return}w.hiddenKinds.push(key);touch();save();closeDlg();route()};
 if($('kDel'))$('kDel').onclick=()=>{ask('Delete the “'+cur.label+'” kind?',used?`Its ${used} ${used===1?'entry becomes a note':'entries become notes'}; nothing is lost.`:'No entries use it.','Delete',()=>{for(const e of entries())if(e.type===key){e.type='note';e.updated=now()}delete w.kinds[key];touch();save();route()})};
}

/* ---------- calendar ---------- */
VIEW.calendar=function(){
 const w=W();const eras=w.cal.eras;
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">Calendar and eras</h2>
 <p class="lead">Tell the app how your world counts years, so dates like “312 AS” and “40 BS” sort correctly on the timeline. Each era has a short name you write after the year, a starting point on one shared line, and a direction.</p>
 <div class="box"><h3>Eras</h3>
 <div class="erarow note"><span>Name</span><span>Short</span><span>Starts at</span><span>Counts</span><span></span></div>
 <div id="eraRows">${eras.map((e,i)=>`<div class="erarow"><input class="in" data-er="${i}" data-f="name" value="${esc(e.name)}" placeholder="After the Sundering"><input class="in" data-er="${i}" data-f="abbr" value="${esc(e.abbr)}" placeholder="AS"><input class="in" data-er="${i}" data-f="start" type="number" value="${esc(e.start)}"><select class="in" data-er="${i}" data-f="dir"><option value="1"${e.dir>=0?' selected':''}>forward</option><option value="-1"${e.dir<0?' selected':''}>backward</option></select><button class="ibtn" data-a="eradel" data-i="${i}" aria-label="Remove era">✕</button></div>`).join('')||'<p class="note">No eras yet: dates are plain numbers.</p>'}</div>
 <div class="row" style="margin-top:8px"><button class="btn" data-a="eraadd">+ Add era</button><button class="btn ghost" data-a="eraex">Use an example</button></div></div>
 <div class="box"><h3>Try a date</h3><input class="in" id="eraTry" placeholder="e.g. 40 BS"><p class="note" id="eraOut" style="margin:8px 0 0"></p></div>
 <p class="note">Backward eras count down toward their start, like BC. With “BS starts at 0, backward” and “AS starts at 0, forward”, 40 BS comes before 0 AS, which comes before 312 AS.</p></div>`;
 const tryIt=()=>{const v=$('eraTry').value;const d=parseDate(v);$('eraOut').textContent=v?(d?`Position ${d.abs} on the timeline${d.era?' · '+d.era.name:' · no era matched'}`:'No number found'):''};
 $('eraTry').oninput=tryIt;
 $('eraRows').onchange=ev=>{const t=ev.target;if(t.dataset.er===undefined)return;const e=eras[+t.dataset.er];const f=t.dataset.f;e[f]=f==='start'||f==='dir'?+t.value:t.value.trim();touch();save();tryIt()};
};
ACT.eraadd=()=>{W().cal.eras.push({id:uid(),name:'',abbr:'',start:0,dir:1});touch();save();route()};
ACT.eradel=el=>{W().cal.eras.splice(+el.dataset.i,1);touch();save();route()};
ACT.eraex=()=>{W().cal.eras=[{id:uid(),name:'Before the Founding',abbr:'BF',start:0,dir:-1},{id:uid(),name:'After the Founding',abbr:'AF',start:0,dir:1}];touch();save();route()};
