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
  ${Object.values(S.worlds).sort((a,b)=>a.created-b.created).map(x=>`<button class="card${x.id===S.current?' sel':''}" data-a="openworld" data-id="${x.id}">${icon('place',22,'#7ee0c3')}<div class="grow"><b>${esc(x.name)}</b><em>${plural(Object.keys(x.entries).length,'entry','entries')}${x.id===S.current?' · open now':''}</em></div></button>`).join('')}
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
 <label class="f"><span>Fields, one per line. Add a description after a colon, like “Cost: what using it takes from you”. Names like Year, Born, Founded or anything with “date” go on the timeline.</span><textarea class="in" id="kF" style="min-height:170px">${esc(cur.fields.map(f=>{const h=(cur.hints||{})[f]||((w.kindHints||{})[key]||{})[f];return h?f+': '+h:f}).join('\n'))}</textarea></label>
 <div class="row end">${key?(isBase?`<button class="btn ghost" id="kHide">Hide this kind</button>`:`<button class="btn ghost danger" id="kDel">Delete</button>`):''}<span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="kOk">Save</button></div>`);
 if(!isBase){$('kC').onclick=ev=>{const b=ev.target.closest('[data-c]');if(!b)return;color=b.dataset.c;$('kC').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
  $('kI').onclick=ev=>{const b=ev.target.closest('[data-i]');if(!b)return;ic=b.dataset.i;$('kI').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}}
 $('kOk').onclick=()=>{const lines=$('kF').value.split('\n').map(s=>s.trim()).filter(Boolean);const fields=[],hints={};
  for(const l of lines){const i=l.indexOf(':');const f=(i>0?l.slice(0,i):l).trim();if(!f)continue;fields.push(f);if(i>0&&l.slice(i+1).trim())hints[f]=l.slice(i+1).trim()}
  if(isBase){w.kindFields[key]=fields;w.kindHints=w.kindHints||{};w.kindHints[key]=hints}
  else{const label=$('kL').value.trim();if(!label){$('kL').focus();return}const k=key||'k'+uid();w.kinds[k]={label,plural:$('kP').value.trim()||label+'s',color,icon:ic,fields,hints}}
  touch();save();closeDlg();route()};
 if($('kHide'))$('kHide').onclick=()=>{if(used){toast('Move or delete the '+used+' '+cur.plural.toLowerCase()+' first.');return}w.hiddenKinds.push(key);touch();save();closeDlg();route()};
 if($('kDel'))$('kDel').onclick=()=>{ask('Delete the “'+cur.label+'” kind?',used?`Its ${used} ${used===1?'entry becomes a note':'entries become notes'}; nothing is lost.`:'No entries use it.','Delete',()=>{for(const e of entries())if(e.type===key){e.type='note';e.updated=now()}delete w.kinds[key];touch();save();route()})};
}

/* ---------- calendar ---------- */
const calUi={y:null,m:0};
function dayInfo(year,mi,day){
 /* weekday, moon phases and holidays for a date, counting days from year 0 */
 const c=W().cal;const yl=yearLen();let doy=0;for(let i=0;i<mi;i++)doy+=+c.months[i].days||0;doy+=day-1;
 const abs=Math.floor(year)*yl+doy;const wd=c.weekdays.length?c.weekdays[((abs%c.weekdays.length)+c.weekdays.length)%c.weekdays.length]:'';
 const moons=c.moons.map(mo=>{const cyc=+mo.cycle||29.5;const ph=(((abs-(+mo.offset||0))%cyc)+cyc)%cyc/cyc;return{mo,full:Math.abs(ph-.5)<.5/cyc,new:ph<1/cyc}});
 const hol=c.holidays.filter(h=>+h.month===mi&&+h.day===day);return{wd,moons,hol};
}
VIEW.calendar=function(){
 const w=W(),c=w.cal;const eras=c.eras;
 const row=(list,key,cols)=>list.map((x,i)=>`<div class="erarow" style="grid-template-columns:${cols}">${key(x,i)}<button class="ibtn" data-a="calrm" data-l="${list===c.months?'months':list===c.weekdays?'weekdays':list===c.moons?'moons':'holidays'}" data-i="${i}" aria-label="Remove">✕</button></div>`).join('');
 const nowD=parseDate(c.now);
 if(calUi.y===null)calUi.y=nowD?nowD.year:0;
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">Calendar</h2>
 <p class="lead">How your world counts time. Eras make years line up (“40 BS” before “312 AS”); months, weekdays, moons and holidays make full dates like “3 Frostmoot 312 AS” work, sort correctly and show up in the month view.</p>
 <div class="box"><h3>Story “now”</h3><input class="in" id="calNow" value="${esc(c.now||'')}" placeholder="e.g. 310 AS"><small class="hint">The present day of your story. Character pages show ages as of this date.</small></div>
 <div class="box"><h3>Eras</h3><p class="note" style="margin:0 0 8px">Each has a short name you write after the year, where it starts on one shared line, and whether it counts forward (like AD) or backward (like BC). Eras of other cultures work as alternative calendars: every date shows its equivalent in the others.</p>
 <div class="erarow note"><span>Name</span><span>Short</span><span>Starts at</span><span>Counts</span><span></span></div>
 <div id="eraRows">${eras.map((e,i)=>`<div class="erarow"><input class="in" data-er="${i}" data-f="name" value="${esc(e.name)}" placeholder="After the Sundering"><input class="in" data-er="${i}" data-f="abbr" value="${esc(e.abbr)}" placeholder="AS"><input class="in" data-er="${i}" data-f="start" type="number" value="${esc(e.start)}"><select class="in" data-er="${i}" data-f="dir"><option value="1"${e.dir>=0?' selected':''}>forward</option><option value="-1"${e.dir<0?' selected':''}>backward</option></select><button class="ibtn" data-a="eradel" data-i="${i}" aria-label="Remove era">✕</button></div>`).join('')||'<p class="note">No eras yet: dates are plain numbers.</p>'}</div>
 <div class="row" style="margin-top:8px"><button class="btn sm" data-a="eraadd">+ Era</button><button class="btn sm ghost" data-a="eraex">Use an example</button></div></div>
 <div class="box"><h3>Months <span class="note">${c.months.length?yearLen()+' days a year':''}</span></h3><div id="calMonths">${row(c.months,(x,i)=>`<input class="in" data-cl="months" data-i="${i}" data-f="name" value="${esc(x.name)}" placeholder="Month name"><input class="in" data-cl="months" data-i="${i}" data-f="days" type="number" value="${esc(x.days)}" placeholder="days">`,'minmax(0,2fr) minmax(0,1fr) 40px')}</div>
 <div class="row" style="margin-top:8px"><button class="btn sm" data-a="caladd" data-l="months">+ Month</button>${c.months.length?'':'<button class="btn sm ghost" data-a="calex">Use an example</button>'}</div></div>
 <div class="box"><h3>Days of the week</h3><input class="in" id="calWd" value="${esc(c.weekdays.join(', '))}" placeholder="Sunday, Moonday, … separated by commas"><small class="hint">As many as your world uses. Leave empty for no weeks.</small></div>
 <div class="box"><h3>Moons</h3><div id="calMoons">${row(c.moons,(x,i)=>`<input class="in" data-cl="moons" data-i="${i}" data-f="name" value="${esc(x.name)}" placeholder="Moon name"><input class="in" data-cl="moons" data-i="${i}" data-f="cycle" type="number" value="${esc(x.cycle)}" placeholder="days per cycle"><input class="in" data-cl="moons" data-i="${i}" data-f="offset" type="number" value="${esc(x.offset||0)}" placeholder="offset">`,'minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) 40px')}</div><button class="btn sm" data-a="caladd" data-l="moons" style="margin-top:8px">+ Moon</button></div>
 <div class="box"><h3>Holidays</h3><div id="calHol">${row(c.holidays,(x,i)=>`<input class="in" data-cl="holidays" data-i="${i}" data-f="name" value="${esc(x.name)}" placeholder="Holiday name"><select class="in" data-cl="holidays" data-i="${i}" data-f="month">${c.months.map((m,j)=>`<option value="${j}"${+x.month===j?' selected':''}>${esc(m.name||'Month '+(j+1))}</option>`).join('')||'<option>Add months first</option>'}</select><input class="in" data-cl="holidays" data-i="${i}" data-f="day" type="number" value="${esc(x.day)}" placeholder="day">`,'minmax(0,2fr) minmax(0,1.4fr) minmax(0,.8fr) 40px')}</div><button class="btn sm" data-a="caladd" data-l="holidays" style="margin-top:8px"${c.months.length?'':' disabled'}>+ Holiday</button></div>
 ${c.months.length?monthView():''}
 <div class="box"><h3>Try a date</h3><input class="in" id="eraTry" placeholder="e.g. 3 ${esc(c.months[0]?.name||'Frostmoot')} 40 BS"><p class="note" id="eraOut" style="margin:8px 0 0"></p></div></div>`;
 const tryIt=()=>{const v=$('eraTry').value;const d=parseDate(v);if(!v){$('eraOut').textContent='';return}if(!d){$('eraOut').textContent='No number found';return}
  const parts=[`Year ${Math.floor(d.year)} on the shared line${d.era?' · '+d.era.name:' · no era matched'}`];if(d.month>=0){const di=dayInfo(d.year,d.month,d.day);if(di.wd)parts.push(di.wd);di.hol.forEach(h=>parts.push(h.name));di.moons.filter(x=>x.full).forEach(x=>parts.push(x.mo.name+' is full'))}
  const other=eras.filter(x=>x!==d.era&&x.abbr&&inEra(d.abs,x)>0).map(x=>inEra(d.abs,x)+' '+x.abbr);if(other.length)parts.push('= '+other.join(' = '));$('eraOut').textContent=parts.join(' · ')};
 $('eraTry').oninput=tryIt;
 const save2=()=>{touch();save()};
 $('calNow').onchange=ev=>{c.now=ev.target.value.trim();save2()};
 $('calWd').onchange=ev=>{c.weekdays=ev.target.value.split(',').map(x=>x.trim()).filter(Boolean);save2();route()};
 mainPane.onchange=ev=>{const t=ev.target;if(t.dataset.er!==undefined){const e=eras[+t.dataset.er];const f=t.dataset.f;e[f]=f==='start'||f==='dir'?+t.value:t.value.trim();save2();tryIt()}
  if(t.dataset.cl){const x=c[t.dataset.cl][+t.dataset.i];const f=t.dataset.f;x[f]=['days','cycle','offset','month','day'].includes(f)?+t.value:t.value.trim();save2();if(t.dataset.cl!=='moons'||f!=='name')route()}};
 leaving=()=>{mainPane.onchange=null};
};
function monthView(){
 const c=W().cal;const y=calUi.y,mi=Math.min(calUi.m,c.months.length-1),mo=c.months[mi];const days=+mo.days||30;
 const firstWd=c.weekdays.length?((Math.floor(y)*yearLen()+c.months.slice(0,mi).reduce((a,m)=>a+(+m.days||0),0))%c.weekdays.length+c.weekdays.length)%c.weekdays.length:0;
 const evs={};for(const e of entries())for(const [k,v] of Object.entries(e.fields||{})){if(!DATE_FIELD.test(k))continue;const d=parseDate(v);if(d&&d.month===mi&&Math.floor(d.year)===Math.floor(y))(evs[d.day]=evs[d.day]||[]).push(e)}
 const cells=[];for(let i=0;i<firstWd;i++)cells.push('<div style="background:none;border:0"></div>');
 for(let d=1;d<=days;d++){const di=dayInfo(y,mi,d);cells.push(`<div><b>${d}</b> ${di.moons.filter(x=>x.full).map(x=>`<span title="${esc(x.mo.name)} full">●</span>`).join('')}${di.moons.filter(x=>x.new).map(x=>`<span title="${esc(x.mo.name)} new">○</span>`).join('')}${di.hol.map(h=>`<span class="hol" style="display:block">${esc(h.name)}</span>`).join('')}${(evs[d]||[]).map(e=>`<a class="evd" data-open="${e.id}">${esc(e.title)}</a>`).join('')}</div>`)}
 const era=eraOf(y);
 return `<div class="box"><div class="row"><h3 class="grow" style="margin:0">${esc(mo.name||'Month')} ${era?inEra(y,era)+' '+esc(era.abbr):Math.floor(y)}</h3><button class="btn sm" data-a="calnav" data-d="-1">‹</button><button class="btn sm" data-a="calnav" data-d="1">›</button><button class="btn sm ghost" data-a="calyear">Year…</button></div>
 <div class="month" style="--wd:${c.weekdays.length||7};margin-top:10px">${c.weekdays.map(w=>`<div class="hd">${esc(w.slice(0,3))}</div>`).join('')}${cells.join('')}</div><p class="note">● full moon · ○ new moon</p></div>`;
}
ACT.calnav=el=>{const c=W().cal;calUi.m+= +el.dataset.d;if(calUi.m<0){calUi.m=c.months.length-1;calUi.y--}if(calUi.m>=c.months.length){calUi.m=0;calUi.y++}route()};
ACT.calyear=()=>askText('Go to year','Year (you can write an era, like 312 AS)',String(calUi.y),'Go',v=>{const d=parseDate(v);if(d){calUi.y=Math.floor(d.year);route()}});
ACT.caladd=el=>{const c=W().cal;const l=el.dataset.l;c[l].push(l==='months'?{name:'',days:30}:l==='moons'?{name:'',cycle:29.5,offset:0}:{name:'',month:0,day:1});touch();save();route()};
ACT.calrm=el=>{W().cal[el.dataset.l].splice(+el.dataset.i,1);touch();save();route()};
ACT.calex=()=>{const c=W().cal;c.months=['Frostmoot','Thawing','Seedtime','Bloom','Highsun','Harvest','Leaffall','Longnight'].map(n=>({name:n,days:45}));if(!c.weekdays.length)c.weekdays=['Sunday','Moonday','Tideday','Windday','Fireday','Restday'];if(!c.moons.length)c.moons=[{name:'Pale moon',cycle:30,offset:0}];if(!c.holidays.length)c.holidays=[{name:'Founding Day',month:4,day:1},{name:'Night of Lanterns',month:7,day:45}];touch();save();route()};
ACT.eraadd=()=>{W().cal.eras.push({id:uid(),name:'',abbr:'',start:0,dir:1});touch();save();route()};
ACT.eradel=el=>{W().cal.eras.splice(+el.dataset.i,1);touch();save();route()};
ACT.eraex=()=>{W().cal.eras=[{id:uid(),name:'Before the Founding',abbr:'BF',start:0,dir:-1},{id:uid(),name:'After the Founding',abbr:'AF',start:0,dir:1}];touch();save();route()};
