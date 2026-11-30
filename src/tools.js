'use strict';
/* tools.js: the timeline, the More menu, story sparks, the name generator and the continuity check. */

/* ---------- timeline ---------- */
const tlUi={era:'all',who:''};
function timelineRows(){
 const rows=[];
 for(const e of entries())for(const [k,v] of Object.entries(e.fields||{})){if(!DATE_FIELD.test(k))continue;const d=parseDate(v);if(!d)continue;rows.push({abs:d.abs,v,e,k,era:d.era||eraOf(d.abs)})}
 for(const e of entries())for(const t of e.titles||[])for(const h of t.holders||[]){const d=parseDate(h.from);const p=W().entries[h.who];if(!d||!p)continue;rows.push({abs:d.abs,v:h.from,e:p,k:'becomes '+t.name,era:d.era||eraOf(d.abs),via:e})}
 return rows.sort((a,b)=>a.abs-b.abs||a.e.title.localeCompare(b.e.title));
}
VIEW.timeline=function(){
 const eras=W().cal.eras||[];let rows=timelineRows();
 if(tlUi.era!=='all')rows=rows.filter(r=>(r.era?r.era.id:'none')===tlUi.era);
 const who=tlUi.who&&W().entries[tlUi.who];
 if(who){const nb=neighbours(who);rows=rows.filter(r=>r.e.id===who.id||nb.has(r.e.id))}
 const people=entries().filter(e=>e.type!=='event').sort((a,b)=>a.title.localeCompare(b.title));
 let lastEra='';
 const ageAt=(r)=>{if(!who||who.id===r.e.id)return'';const a=age(who,r.abs);return a&&!a.dead?` <span class="lab2">· ${esc(who.title)} is ${a.age}</span>`:''};
 mainPane.innerHTML=`<div class="wrap"><h2 class="v">Timeline</h2><p class="lead">Every date in your world, in order: any field like Year, Born, Died, Founded or Built, plus who held which title. ${eras.length?'Dates use your calendar ('+eras.map(e=>esc(e.abbr)).join(', ')+').':'Set up eras in <a href="#calendar">Calendar</a> so “312 AS” and “40 BS” line up.'}</p>
 <div class="subtabs"><button class="chip${tlUi.view!=='lanes'?' on':''}" data-a="tlview" data-k="list">List</button><button class="chip${tlUi.view==='lanes'?' on':''}" data-a="tlview" data-k="lanes">Side by side</button><button class="chip" data-go="calendar">${icon('cal',15)} Calendar</button></div>
 ${tlUi.view==='lanes'?lanesHTML():`
 <div class="chips">${eras.length?`<button class="chip${tlUi.era==='all'?' on':''}" data-a="tlera" data-k="all">All eras</button>${eras.map(e=>`<button class="chip${tlUi.era===e.id?' on':''}" data-a="tlera" data-k="${e.id}">${esc(e.name)}</button>`).join('')}`:''}</div>
 <label class="f" style="max-width:360px"><span>Only show what involves</span><select class="in" id="tlWho"><option value="">Everyone and everything</option>${people.map(p=>`<option value="${p.id}"${p.id===tlUi.who?' selected':''}>${esc(p.title)}</option>`).join('')}</select>${who&&dateField(who,/^born$/i)!==null?'<small class="hint">Shows their age at each moment.</small>':''}</label>
 ${rows.length?`<div class="tl">${rows.map(r=>{const k=K(r.e.type);const eh=eras.length&&(r.era?r.era.id:'none')!==lastEra?`<div class="era">${esc(r.era?r.era.name:'Outside any era')}</div>`:'';lastEra=r.era?r.era.id:'none';const lab=/^(year|date)$/i.test(r.k)?'':r.k.toLowerCase();
  return eh+`<div class="tli" style="--c:${k.color}"><div class="yr">${esc(r.v)}</div><button data-open="${(r.via||r.e).id}"><b>${esc(r.e.title)}</b>${lab?` <span class="lab2">${esc(lab)}</span>`:''}${ageAt(r)}<span>${esc(r.e.summary||'')}</span></button></div>`}).join('')}</div>`:
 `<div class="empty">${icon('event',40,'#e07a9a')}<h3>No dates${tlUi.who||tlUi.era!=='all'?' here':' yet'}</h3>Add a Year to an event, or Born to a character, and it will appear here.<br><br><button class="btn pri" data-a="newkind" data-k="event">New event</button></div>`}`}</div>`;
 if($('tlWho'))$('tlWho').onchange=ev=>{tlUi.who=ev.target.value;route()};
 if($('laneMode'))$('laneMode').onchange=ev=>{tlUi.lanes=ev.target.value;route()};
};
ACT.tlview=el=>{tlUi.view=el.dataset.k;route()};
ACT.lzoom=el=>{tlUi.zoom=Math.max(.05,Math.min(40,(tlUi.zoom||0)*(el.dataset.k==='in'?1.6:1/1.6)||1));route()};
/* side-by-side: one lane per faction, place or character; dots where each one is involved */
function lanesHTML(){
 const mode=tlUi.lanes||'faction';
 const laneEntries=entries().filter(e=>mode==='starred'?e.fav:e.type===mode).sort((a,b)=>a.title.localeCompare(b.title)).slice(0,30);
 const rows=timelineRows();
 const lanes=laneEntries.map(L=>{const nb=neighbours(L);return{L,items:rows.filter(r=>r.e.id===L.id||nb.has(r.e.id)||(r.via&&r.via.id===L.id))}}).filter(l=>l.items.length);
 const all=lanes.flatMap(l=>l.items);
 const opts=`<label class="f" style="max-width:300px"><span>One lane for each</span><select class="in" id="laneMode">${[['faction','Faction'],['place','Place'],['character','Character'],['starred','Starred entry']].concat(Object.entries(kinds()).filter(([k,t])=>t.custom).map(([k,t])=>[k,t.label])).map(([k,l])=>`<option value="${k}"${k===mode?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
 if(!all.length)return opts+`<div class="empty">${icon('event',40,'#e07a9a')}<h3>Nothing to line up</h3>Link events to ${mode==='starred'?'starred entries':esc(K(mode).plural.toLowerCase())} and they'll appear in lanes here.</div>`;
 const min=Math.min(...all.map(r=>r.abs)),max=Math.max(...all.map(r=>r.abs));const span=Math.max(1,max-min);
 if(!tlUi.zoom)tlUi.zoom=Math.max(.05,Math.min(40,Math.max(200,Math.min(900,(mainPane.clientWidth||400)-260))/span));
 const pxy=tlUi.zoom,pad=170,Wd=Math.round(span*pxy)+pad+120;
 const X=a=>pad+(a-min)*pxy;
 const step=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000,10000].find(s=>s*pxy>=90)||10000;
 const ticks=[];for(let y=Math.ceil(min/step)*step;y<=max;y+=step)ticks.push(y);
 const eraLab=y=>{const e=eraOf(y);return e?inEra(y,e)+' '+e.abbr:String(y)};
 return opts+`<div class="row" style="margin-bottom:8px"><button class="btn sm" data-a="lzoom" data-k="out">−</button><button class="btn sm" data-a="lzoom" data-k="in">+</button><span class="note">Scroll sideways · tap a dot to open it</span></div>
 <div class="lanes"><div style="width:${Wd}px"><div class="axis">${ticks.map(y=>`<span style="left:${X(y)}px">${esc(eraLab(y))}</span>`).join('')}</div>
 ${lanes.map(l=>{let lastX=-999,row=0;return `<div class="lane"><div class="ln">${esc(l.L.title)}</div>${l.items.map(r=>{const x=X(r.abs);row=x-lastX<110?(row+1)%2:0;lastX=x;return `<button class="ev" style="left:${x}px;top:${10+row*24}px" data-open="${(r.via||r.e).id}" title="${esc(r.v+' · '+r.e.title)}"><i style="background:${K(r.e.type).color}"></i>${esc((r.e.id===l.L.id?r.k.toLowerCase():r.e.title).slice(0,22))}</button>`}).join('')}</div>`}).join('')}</div></div>`;
}
ACT.tlera=el=>{tlUi.era=el.dataset.k;route()};
ACT.newkind=el=>{ui.type=el.dataset.k;go('new')};

/* ---------- More ---------- */
VIEW.more=function(){
 const issues=checkWorld().filter(i=>i.sev==='w').length;const sync=Sync.cfg();
 const item=(go,ic,col,title,sub)=>`<button class="card" data-go="${go}">${icon(ic,24,col)}<div class="grow"><b>${title}</b><span class="s">${sub}</span></div></button>`;
 mainPane.innerHTML=`<div class="wrap"><h2 class="v">More</h2><p class="lead">Tools for building and checking your world.</p>
 <div class="menu">
 ${item('spark','dice','#d9a7a0','Story spark','Random situations built from your cast')}
 ${item('names','name','#e8c46a','Name generator','Names for people, places and cultures')}
 ${item('check','check',issues?'#e3876f':'#8fd4c1','Continuity check',issues?plural(issues,'problem')+' found':'Looks consistent')}
 ${item('kinds','shapes','#c49be6','Entry kinds','Make your own: magic systems, religions, ships…')}
 ${item('calendar','cal','#e07a9a','Calendar and eras','How years are counted in this world')}
 ${item('world','place','#7fb7e0','World settings','Name, worlds, backup and restore')}
 ${item('sync','cloud',sync.token?'#8fd4c1':'#9c95ab','Sync',sync.token?'On · '+(sync.last?'last synced '+ago(sync.last):'not synced yet'):'Keep your phone and PC in step')}
 ${item('write','story','#d9a7a0','Writing goal',(S.ui.daily[today()]||0)+' of '+S.ui.goal+' words today')}
 </div></div>`;
};

/* ---------- story spark ---------- */
const SPARKS=[
 '{c} must reach {p} before {f} does.',
 '{c} finds {i} in {p} and learns it was never lost.',
 '{c} owes a debt to {f}, and the debt has just been called in.',
 'A stranger arrives in {p} claiming to be {c}\'s sibling.',
 '{c} is the only one who remembers what really happened at {p}.',
 '{f} offers {c} everything they want, in exchange for {i}.',
 'Something has woken beneath {p}, and {c} is blamed.',
 '{c} and {c2} are forced to share a secret that could ruin {f}.',
 '{c} has one night in {p} to undo a promise.',
 'The truth about {i} would end {f}. {c} has proof.',
 '{c2} betrays {c} for reasons that, it turns out, were good ones.',
 'A festival in {p} is the perfect cover for what {c} plans.',
 '{c} wakes up in {p} with no memory of the last three days, and {i} in their pocket.',
 '{c} must ask {c2} for help, after swearing never to.',
 'Word spreads that {c} is dead. {c} decides to let everyone believe it.',
 '{f} splits in two, and both halves want {c}.',
 'A storm traps {c} and {c2} together in {p}.',
 '{c} is given an impossible order by {f}: destroy {i}.'
];
let spark=null;
function makeSpark(){
 const by=t=>entries().filter(e=>e.type===t);const r=a=>a[Math.floor(Math.random()*a.length)];
 const cs=by('character'),ps=by('place');if(!cs.length||!ps.length)return null;
 const fs=by('faction'),is=[...by('item'),...by('lore'),...entries().filter(e=>K(e.type).custom)];
 const pool=SPARKS.filter(s=>(!s.includes('{f}')||fs.length)&&(!s.includes('{i}')||is.length)&&(!s.includes('{c2}')||cs.length>1));
 const c=r(cs);let c2=r(cs);while(cs.length>1&&c2===c)c2=r(cs);
 const map={c,c2,p:r(ps),f:r(fs),i:r(is)};
 return r(pool).replace(/\{(c2|c|p|f|i)\}/g,(m,k)=>'[['+map[k].title+']]');
}
VIEW.spark=function(){
 if(!spark||VIEW.spark.fresh)spark=makeSpark();VIEW.spark.fresh=false;
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">Story spark</h2><p class="lead">A random situation built from your own characters, places and factions. Keep rolling until one makes you want to write.</p>
 ${spark?`<div class="spark">${inline(spark)}</div><div class="row"><button class="btn pri" data-a="spark">Roll again</button><button class="btn" data-a="keepspark">Start a story from this</button></div>`:
 `<div class="empty">${icon('dice',40,'#d9a7a0')}<h3>Needs a cast</h3>Add at least one character and one place to get story sparks.</div>`}</div>`;
};
ACT.spark=()=>{VIEW.spark.fresh=true;route()};
ACT.keepspark=()=>{let t='Story idea',n=2;while(byTitle(t))t='Story idea '+n++;const id=uid();W().entries[id]={id,type:'story',title:t,summary:plain(spark),fields:{Status:'Idea'},body:spark,tags:['spark'],rels:[],imgs:[],created:now(),updated:now(),target:0,chapters:[{id:uid(),title:'Chapter 1',scenes:[{id:uid(),title:'Opening',status:'Idea',pov:'',place:'',cast:[],summary:plain(spark),text:'',updated:now()}]}]};save();go('story/'+id);toast('Story created. Rename it from Story notes.')};

/* ---------- name generator ---------- */
const NAME_PRESETS={
 coastal:{name:'Coastal',a:['Ma','Ve','Har','Sa','Tor','Ely','Bri','Cor','Wen','Del','Os','Ka'],b:['ra','lo','vi','ne','ma','ri','','',''],c:['n','ra','ll','th','ck','wyn','sa','ro','dell','mer','va']},
 elvish:{name:'Fair folk',a:['Ae','Ela','Syl','Thae','Ilu','Fae','Lir','Cael','Nim','Ara','Eö','Gal'],b:['la','re','thi','na','ri','va','do',''],c:['wen','riel','las','dor','iel','ion','ith','ae','wyn','nor']},
 northern:{name:'Northern',a:['Ra','Ul','Bjo','Thra','Gor','Ska','Hro','Vig','Dru','Kel','Sig','Ey'],b:['g','na','rk','ld','','','v'],c:['ar','mund','grim','ulf','a','rik','dis','heim','olf','ny']},
 desert:{name:'Desert',a:['Al','Za','Ka','Sha','Ra','Ha','Ny','Me','Ta','Isk','Sa','Ji'],b:['ra','mi','ha','sa','ri','ka','',''],c:['im','a','ar','ah','un','ira','ek','esh','id','ani']},
 imperial:{name:'Imperial',a:['Aur','Cas','Val','Luc','Sev','Mar','Oct','Ter','Fla','Dom','Cor','Ves'],b:['e','i','ia','u','','',''],c:['ius','ia','us','an','ina','ex','or','illa','ens','a']},
 harsh:{name:'Harsh',a:['Kr','Gr','Zag','Dur','Mok','Vrr','Thak','Gol','Ruk','Bra'],b:['a','o','u','ag','','',''],c:['k','gash','th','nak','dul','rok','z','mog']},
 place:{name:'Place names',place:true,a:['Ash','Salt','Black','Gull','Iron','Mist','Thorn','Wind','Stone','Ember','Raven','Silver','Hollow','Cold','Red','Elder','Fen','High'],c:['port','haven','reach','fall','hollow','mere','crag','ford','watch','spire','marsh','gate','wick','moor','deep','holm','vale']}
};
const nameUi={style:'coastal',list:[]};
/* every name style: the presets, your own, and any language with enough words */
function allNameStyles(){const out=Object.entries(NAME_PRESETS).map(([k,p])=>({key:k,name:p.name}));for(const st of W().styles)out.push({key:st.id,name:'★ '+st.name});for(const e of entries())if((e.words||[]).length>=5)out.push({key:'lang:'+e.id,name:'Language: '+e.title});return out}
function namesFor(key,n){
 n=n||12;if(key&&key.startsWith('lang:')){const e=W().entries[key.slice(5)];return e?genMarkov(e.words.map(x=>x.w),n):[]}
 const st=W().styles.find(s=>s.id===key);if(st)return genMarkov(st.examples,n);
 const p=NAME_PRESETS[key]||NAME_PRESETS.coastal;const out=new Set();let t=0;while(out.size<n&&t++<300)out.add(genSyllable(p));return[...out];
}
function nameStyleOptions(sel){return `<option value="">No style</option>`+allNameStyles().map(s=>`<option value="${esc(s.key)}"${s.key===sel?' selected':''}>${esc(s.name)}</option>`).join('')}
function genSyllable(p){const r=a=>a[Math.floor(Math.random()*a.length)];if(p.place)return r(p.a)+r(p.c);let s=r(p.a)+r(p.b)+r(p.c);if(Math.random()<.18)s=r(p.a)+r(p.c);return s.charAt(0).toUpperCase()+s.slice(1)}
function genMarkov(examples,n){
 const ex=examples.map(s=>s.trim().toLowerCase()).filter(s=>s.length>1);if(ex.length<3)return[];
 const ch={};for(const w of ex){const s='^^'+w+'$';for(let i=2;i<s.length;i++){const k=s.slice(i-2,i);(ch[k]=ch[k]||[]).push(s[i])}}
 const minL=Math.min(...ex.map(s=>s.length)),maxL=Math.max(...ex.map(s=>s.length))+2;const out=new Set();let tries=0;
 while(out.size<n&&tries++<n*60){let w='^^',name='';for(;;){const opts=ch[w.slice(-2)];if(!opts)break;const c=opts[Math.floor(Math.random()*opts.length)];if(c==='$')break;name+=c;w+=c;if(name.length>maxL)break}
  if(name.length>=Math.max(3,minL-1)&&name.length<=maxL&&!ex.includes(name))out.add(name.split(/([ -])/).map(p=>p.charAt(0).toUpperCase()+p.slice(1)).join(''))}
 return[...out];
}
function genNames(){return namesFor(nameUi.style,12)}
VIEW.names=function(){
 if(!nameUi.list.length||VIEW.names.fresh)nameUi.list=genNames();VIEW.names.fresh=false;
 const styles=W().styles;const cur=styles.find(s=>s.id===nameUi.style);
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">Name generator</h2><p class="lead">Pick a style and roll. Make your own style from a few example names, and it will invent new ones that sound like them.</p>
 <div class="chips wrapc">${Object.entries(NAME_PRESETS).map(([k,p])=>`<button class="chip${nameUi.style===k?' on':''}" data-a="nstyle" data-k="${k}">${esc(p.name)}</button>`).join('')}${allNameStyles().filter(s=>!NAME_PRESETS[s.key]).map(s=>`<button class="chip${nameUi.style===s.key?' on':''}" data-a="nstyle" data-k="${esc(s.key)}">${esc(s.name)}</button>`).join('')}<button class="chip" data-a="nnew">+ Your own style</button></div>
 ${cur&&cur.examples.length<3?'<p class="note">Add at least 3 example names to this style.</p>':''}
 <div class="names">${nameUi.list.map(n=>`<button data-a="nuse" data-t="${esc(n)}">${esc(n)}</button>`).join('')}</div>
 <div class="row"><button class="btn pri" data-a="nroll">Roll again</button>${cur?`<button class="btn" data-a="nedit" data-id="${cur.id}">Edit this style</button>`:''}</div>
 <p class="note sec">Tap a name to copy it or start an entry with it.</p></div>`;
};
ACT.nstyle=el=>{nameUi.style=el.dataset.k;VIEW.names.fresh=true;route()};
ACT.nroll=()=>{VIEW.names.fresh=true;route()};
ACT.nuse=el=>{const n=el.dataset.t;dialog(`<h3>${esc(n)}</h3><div class="row"><button class="btn" id="nCopy">Copy</button>${byTitle(n)?'':`<button class="btn pri" id="nMake">Make an entry</button>`}</div><div class="row end" style="margin-top:12px"><button class="btn ghost" data-close>Close</button></div>`);
 $('nCopy').onclick=()=>{closeDlg();copyText(n)};if($('nMake'))$('nMake').onclick=()=>{closeDlg();ui.type=NAME_PRESETS[nameUi.style]?.place?'place':'character';go('new/'+encodeURIComponent(n))}};
function styleDialog(st){
 dialog(`<h3>${st?'Edit style':'New name style'}</h3><label class="f"><span>Style name</span><input class="in" id="stName" value="${esc(st?st.name:'')}" placeholder="e.g. Salt Guild families"></label>
 <label class="f"><span>Example names, one per line (the more the better, at least 3)</span><textarea class="in" id="stEx" style="min-height:160px" placeholder="Mara\nVell\nOsric\nWenna">${esc(st?st.examples.join('\n'):'')}</textarea></label>
 <div class="row end">${st?'<button class="btn ghost danger" id="stDel">Delete</button><span class="spacer"></span>':''}<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="stOk">Save</button></div>`);
 $('stOk').onclick=()=>{const name=$('stName').value.trim()||'My style';const ex=$('stEx').value.split(/\n|,/).map(s=>s.trim()).filter(Boolean);if(st){st.name=name;st.examples=ex}else{st={id:'st'+uid(),name,examples:ex};W().styles.push(st)}touch();save();closeDlg();nameUi.style=st.id;VIEW.names.fresh=true;route()};
 if($('stDel'))$('stDel').onclick=()=>{W().styles=W().styles.filter(x=>x!==st);touch();save();closeDlg();nameUi.style='coastal';VIEW.names.fresh=true;route()};
}
ACT.nnew=()=>styleDialog(null);
ACT.nedit=el=>styleDialog(W().styles.find(s=>s.id===el.dataset.id));

/* ---------- continuity check ---------- */
function checkWorld(){
 const w=W(),all=entries(),out=[];
 const add=(key,sev,text,e,act)=>{if(!w.ignored.includes(key))out.push({key,sev,text,e,act})};
 const dateOf=(e,re)=>{for(const [k,v] of Object.entries(e.fields||{}))if(re.test(k)){const d=parseDate(v);if(d)return d.abs}return null};
 const titles=new Set(all.map(e=>norm(e.title)));
 for(const e of all){
  const missing=[...linksIn(e)].filter(n=>!titles.has(n));
  for(const m of missing){const orig=[...entryText(e).matchAll(LINK)].find(x=>norm(x[1])===m);add('miss:'+e.id+':'+m,'w',`“${e.title}” links to “${orig?orig[1]:m}”, which doesn't exist yet.`,e,{label:'Create it',go:'new/'+encodeURIComponent(orig?orig[1].trim():m)})}
  const born=dateOf(e,/^born$/i),died=dateOf(e,/^died$/i);
  if(born!==null&&died!==null&&died<born)add('bd:'+e.id,'w',`${e.title} dies (${e.fields.Died}) before being born (${e.fields.Born}).`,e);
  for(const r of e.rels||[])if(!w.entries[r.to])add('rel:'+e.id+':'+r.to,'w',`${e.title} has a relationship to an entry that was deleted.`,e,{label:'Fix',go:'edit/'+e.id});
  /* events: everyone linked must be alive, and places must exist already */
  const yr=dateOf(e,/^(year|date)$/i);
  if(yr!==null){for(const n of linksIn(e)){const x=byTitle(n);if(!x||x.id===e.id)continue;
   const b=dateOf(x,/^born$/i),d=dateOf(x,/^died$/i),f=dateOf(x,/^(founded|built)$/i);
   if(b!==null&&yr<b)add('alive:'+e.id+':'+x.id,'w',`${x.title} is linked to “${e.title}” (${e.fields.Year||e.fields.Date}) but isn't born until ${x.fields.Born}.`,e);
   if(d!==null&&yr>d)add('dead:'+e.id+':'+x.id,'w',`${x.title} is linked to “${e.title}” (${e.fields.Year||e.fields.Date}) but died in ${x.fields.Died}.`,e);
   if(f!==null&&yr<f)add('found:'+e.id+':'+x.id,'w',`“${e.title}” (${e.fields.Year||e.fields.Date}) involves ${x.title}, which isn't founded until ${x.fields.Founded||x.fields.Built}.`,e)}}
 }
 /* titles: overlapping holders, holders not alive */
 for(const e of all)for(const t of e.titles||[]){const hs=(t.holders||[]).map(h=>({h,a:parseDate(h.from),b:parseDate(h.to),p:w.entries[h.who]})).filter(x=>x.a);
  hs.sort((x,y)=>x.a.abs-y.a.abs);for(let i=1;i<hs.length;i++){const prev=hs[i-1];if(prev.b&&prev.b.abs>hs[i].a.abs)add('ovl:'+e.id+':'+t.id+':'+i,'w',`Two people hold “${t.name}” at once: ${prev.p?prev.p.title:'?'} (to ${prev.h.to}) and ${hs[i].p?hs[i].p.title:'?'} (from ${hs[i].h.from}).`,e)}
  for(const x of hs){if(!x.p)continue;const b=dateField(x.p,/^born$/i),d=dateField(x.p,/^died$/i);if(b!==null&&x.a.abs<b)add('tb:'+e.id+':'+x.p.id,'w',`${x.p.title} holds “${t.name}” from ${x.h.from}, before being born.`,e);if(d!==null&&x.b&&x.b.abs>d+1)add('td:'+e.id+':'+x.p.id,'w',`${x.p.title} holds “${t.name}” until ${x.h.to}, after dying in ${x.p.fields.Died}.`,e)}}
 /* places that sit inside themselves */
 for(const e of all){let p=w.entries[e.parent],n=0;while(p&&n++<60){if(p.id===e.id){add('loop:'+e.id,'w',`${e.title} ends up inside itself (check the "Inside" settings).`,e,{label:'Fix',go:'edit/'+e.id});break}p=w.entries[p.parent]}}
 /* ripple check */
 for(const r of w.review||[]){const a=w.entries[r.id],b=w.entries[r.because];if(a&&b)add('rev:'+r.id+':'+r.because+':'+r.t,'w',`You changed “${b.title}”. “${a.title}” mentions it and may need updating.`,a,{label:'Edit',go:'edit/'+a.id})}
 /* near-duplicate names */
 const seen={};for(const e of all){const k=norm(e.title).replace(/^the\s+/,'').replace(/[^a-z0-9À-￿]/g,'');if(seen[k])add('dup:'+[seen[k].id,e.id].sort().join(':'),'w',`“${seen[k].title}” and “${e.title}” look like the same thing.`,e);else seen[k]=e}
 for(const m of w.maps)for(const p of m.pins)if(!w.entries[p.entry])add('pin:'+p.id,'w',`A pin on “${m.name}” points to a deleted entry.`,null,{label:'Open map',go:'map/'+m.id+'/'+p.id});
 for(const st of all.filter(e=>e.type==='story'))for(const ch of st.chapters||[])for(const sc of ch.scenes){for(const id of [sc.pov,sc.place,...(sc.cast||[])])if(id&&!w.entries[id]){add('scn:'+sc.id+':'+id,'w',`Scene “${sc.title}” in ${st.title} lists someone who was deleted.`,null,{label:'Open scene',go:'scene/'+st.id+'/'+sc.id});break}}
 /* gentle notes */
 for(const e of all){const nb=neighbours(e);if(!nb.size&&!scenesFor(e).length)add('orphan:'+e.id,'i',`${e.title} isn't connected to anything yet.`,e)}
 for(const e of all)if(!e.summary&&!plain(e.body))add('empty:'+e.id,'i',`${e.title} has no summary or page yet.`,e,{label:'Write it',go:'edit/'+e.id});
 return out;
}
VIEW.check=function(){
 const list=checkWorld();const warn=list.filter(i=>i.sev==='w'),info=list.filter(i=>i.sev==='i');
 const row=i=>`<div class="issue"><span class="sev ${i.sev}"></span><div class="grow">${esc(i.text)}<div class="row" style="margin-top:6px">${i.e?`<button class="btn sm" data-open="${i.e.id}">Open</button>`:''}${i.act?`<button class="btn sm" data-go="${esc(i.act.go)}">${esc(i.act.label)}</button>`:''}<button class="btn sm ghost" data-a="ignore" data-k="${esc(i.key)}">Ignore</button></div></div></div>`;
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">Continuity check</h2><p class="lead">Looks for broken links, people who are dead or unborn at events they're linked to, places used before they're founded, duplicates and loose ends.</p>
 <div class="box"><h3>${warn.length?plural(warn.length,'problem'):'No problems found'}</h3>${warn.map(row).join('')||'<p class="note" style="margin:0">Everything lines up.</p>'}</div>
 ${info.length?`<div class="box"><h3>Loose ends</h3>${info.slice(0,40).map(row).join('')}${info.length>40?`<p class="note">…and ${info.length-40} more.</p>`:''}</div>`:''}
 ${W().ignored.length?`<button class="btn ghost sm" data-a="unignore">Show ${plural(W().ignored.length,'ignored item')} again</button>`:''}</div>`;
};
ACT.ignore=el=>{W().ignored.push(el.dataset.k);touch();save();route()};
ACT.unignore=()=>{W().ignored=[];touch();save();route()};
