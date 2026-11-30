'use strict';
/* plot.js: the plot board, story structures and beats, character arcs, writing sprints,
   revision notes on scenes, and manuscript export (Word, ePub, text, web page). */

const STRUCTURES={
 three:{name:'Three acts',beats:[['Setup',0,'Show the ordinary world and what your hero lacks.'],['Inciting incident',.12,'Something happens that can\'t be ignored.'],['First turning point',.25,'The hero commits and crosses into act two.'],['Midpoint',.5,'A reveal or reversal raises the stakes.'],['Second turning point',.75,'Everything falls apart; the worst moment.'],['Climax',.9,'The final confrontation.'],['Resolution',.98,'The new normal.']]},
 hero:{name:'Hero\'s journey',beats:[['Ordinary world',0,'Who they are before.'],['Call to adventure',.08,'The invitation or the problem.'],['Refusal of the call',.12,'Fear or duty holds them back.'],['Meeting the mentor',.17,'Help, advice, a gift.'],['Crossing the threshold',.25,'They leave the known world.'],['Tests, allies, enemies',.35,'Learning the rules of the new world.'],['Approach',.45,'Preparing for the big ordeal.'],['The ordeal',.55,'Facing death or their greatest fear.'],['The reward',.65,'They seize what they came for.'],['The road back',.75,'Consequences chase them.'],['Resurrection',.88,'One last test; they are changed.'],['Return with the elixir',.97,'Home again, carrying something new.']]},
 cat:{name:'Save the Cat',beats:[['Opening image',0,'A snapshot of the before.'],['Theme stated',.05,'Someone says what the story is about.'],['Set-up',.08,'The hero\'s world and flaws.'],['Catalyst',.1,'Life-changing event.'],['Debate',.15,'Should they go?'],['Break into two',.2,'They choose the new world.'],['B story',.22,'A relationship that carries the theme.'],['Fun and games',.3,'The promise of the premise.'],['Midpoint',.5,'False victory or false defeat.'],['Bad guys close in',.6,'Pressure from outside and inside.'],['All is lost',.75,'The lowest point.'],['Dark night of the soul',.78,'Reflection and despair.'],['Break into three',.8,'The answer, often from the B story.'],['Finale',.9,'They apply what they learned.'],['Final image',.99,'The after, mirroring the opening.']]},
 seven:{name:'Seven-point',beats:[['Hook',0,'The starting state, opposite of the end.'],['First plot turn',.15,'The call; the world changes.'],['First pinch',.3,'The villain applies pressure.'],['Midpoint',.5,'From reacting to acting.'],['Second pinch',.65,'Even more pressure; something is lost.'],['Second plot turn',.8,'The final piece they need.'],['Resolution',.97,'The ending state.']]},
 kishoten:{name:'Kishōtenketsu',beats:[['Introduction',0,'Characters and setting.'],['Development',.25,'Things grow, without big conflict.'],['Twist',.5,'An unexpected turn that reframes it all.'],['Conclusion',.8,'Everything comes together in the new light.']]}
};

/* ---------- story page extras: arcs, revision list, structure ---------- */
function castOf(st){const s=new Set();for(const ch of st.chapters||[])for(const sc of ch.scenes){if(sc.pov)s.add(sc.pov);for(const c of sc.cast||[])s.add(c)}return[...s].map(id=>W().entries[id]).filter(Boolean)}
function openNotes(st){const out=[];for(const ch of st.chapters||[])for(const sc of ch.scenes)for(const n of sc.notes||[])if(!n.done)out.push({ch,sc,n});return out}
function storyExtrasHTML(e){
 const cast=castOf(e),notes=openNotes(e);
 return `<div class="menu" style="margin-top:12px">
 <button class="card" data-go="revise/${e.id}">${icon('check',22,notes.length?'#e8c46a':'#8fd4c1')}<div class="grow"><b>Revision list</b><span class="s">${notes.length?plural(notes.length,'note')+' to deal with':'No open notes'}</span></div></button>
 <button class="card" data-go="board/${e.id}">${icon('board',22,'#d9a7a0')}<div class="grow"><b>Structure</b><span class="s">${e.structure?esc(STRUCTURES[e.structure].name):'Pick a story shape'}</span></div></button></div>
 ${cast.length?`<div class="sec"><h4>Character arcs</h4>${cast.map(c=>`<button class="mini" data-go="arc/${e.id}/${c.id}"><i class="dot" style="background:${K(c.type).color}"></i>${esc(c.title)}${(e.arcs||{})[c.id]&&e.arcs[c.id].want?' ✓':''}</button>`).join('')}</div>`:''}`;
}

/* ---------- scene extras: beat, character changes, notes ---------- */
function sceneExtrasHTML(st,sc){
 const strc=STRUCTURES[st.structure];
 return `<div id="sceneExtras">
 ${strc?`<label class="f" style="margin-top:14px"><span>Story beat (${esc(strc.name)})</span><select class="in" id="scBeat"><option value="">None</option>${strc.beats.map(b=>`<option${sc.beat===b[0]?' selected':''}>${esc(b[0])}</option>`).join('')}</select></label>`:''}
 <details class="f edsec" style="margin-top:14px" ${sc.arcNotes&&Object.values(sc.arcNotes).some(Boolean)?'open':''}><summary>How characters change here</summary><div id="arcNotes"></div></details>
 <details class="f edsec" ${(sc.notes||[]).some(n=>!n.done)?'open':''}><summary>Notes for revision <span class="note" id="noteN"></span></summary><div id="scNotes"></div><div class="row" style="flex-wrap:nowrap"><input class="in" id="noteIn" placeholder="e.g. Make the fog scarier; check Quill's eye colour"><button class="btn" data-a="noteadd">Add</button></div></details></div>`;
}
function drawArcNotes(){const box=$('arcNotes');if(!box||!SCN)return;const sc=SCN.sc;const ids=[...new Set([$('scPov')?.value||sc.pov,...(sc.cast||[])].filter(Boolean))];
 box.innerHTML=ids.map(id=>{const c=W().entries[id];if(!c)return'';return `<label class="f"><span>${esc(c.title)}</span><input class="in" data-arc="${id}" value="${esc((sc.arcNotes||{})[id]||'')}" placeholder="What do they learn, lose or decide?"></label>`}).join('')||'<p class="note">Add people to the scene first.</p>'}
function drawSceneNotes(){drawArcNotes();const box=$('scNotes');if(!box||!SCN)return;const ns=SCN.sc.notes||[];$('noteN').textContent=ns.filter(n=>!n.done).length?'('+ns.filter(n=>!n.done).length+' open)':'';
 box.innerHTML=ns.map((n,i)=>`<label class="row" style="flex-wrap:nowrap;padding:6px 0;border-top:1px solid var(--line)"><input type="checkbox" data-a="notetoggle" data-i="${i}"${n.done?' checked':''} style="width:20px;height:20px"><span class="grow" style="${n.done?'text-decoration:line-through;color:var(--mute)':''}">${esc(n.text)}</span><button type="button" class="ibtn" data-a="notedel" data-i="${i}">✕</button></label>`).join('')}
ACT.noteadd=()=>{const i=$('noteIn');const t=i.value.trim();if(!t)return;SCN.sc.notes=SCN.sc.notes||[];SCN.sc.notes.push({id:uid(),text:t,done:false});i.value='';drawSceneNotes();SCN.dirty=true;flushScene()};
ACT.notetoggle=el=>{const n=SCN.sc.notes[+el.dataset.i];n.done=el.checked;drawSceneNotes();SCN.dirty=true;flushScene()};
ACT.notedel=el=>{SCN.sc.notes.splice(+el.dataset.i,1);drawSceneNotes();SCN.dirty=true;flushScene()};
document.addEventListener('keydown',e=>{if(e.target.id==='noteIn'&&e.key==='Enter'){e.preventDefault();ACT.noteadd()}});

VIEW.revise=function(r){
 const e=W().entries[r.a];if(!e)return false;const all=[];for(const ch of e.chapters||[])for(const sc of ch.scenes)for(const n of sc.notes||[])all.push({ch,sc,n});
 const open=all.filter(x=>!x.n.done),done=all.filter(x=>x.n.done);
 const row=x=>`<div class="step"><input type="checkbox" data-a="revtoggle" data-s="${x.sc.id}" data-n="${x.n.id}"${x.n.done?' checked':''} style="width:20px;height:20px;margin-top:3px"><div class="grow"><div style="${x.n.done?'text-decoration:line-through;color:var(--mute)':''}">${esc(x.n.text)}</div><button class="tag" data-go="scene/${e.id}/${x.sc.id}">${esc(x.ch.title)} · ${esc(x.sc.title)}</button></div></div>`;
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="story/${e.id}">‹ ${esc(e.title)}</button><h2 class="v">Revision list</h2><p class="lead">Every open note from every scene, in story order. Add notes at the bottom of any scene.</p>
 <div class="box">${open.map(row).join('')||'<p class="note" style="margin:0">Nothing left to fix. Nice.</p>'}</div>${done.length?`<details class="box"><summary class="note">${plural(done.length,'finished note')}</summary>${done.map(row).join('')}</details>`:''}</div>`;
};
ACT.revtoggle=el=>{const e=W().entries[parse().a];const f=findScene(e,el.dataset.s);const n=f.sc.notes.find(x=>x.id===el.dataset.n);n.done=el.checked;f.sc.updated=now();e.updated=now();save();route()};

/* ---------- character arcs ---------- */
VIEW.arc=function(r){
 const st=W().entries[r.a],c=W().entries[r.b];if(!st||!c)return false;st.arcs=st.arcs||{};const a=st.arcs[c.id]||{};
 const list=[];let i=0;for(const ch of st.chapters||[])for(const sc of ch.scenes){i++;if(sc.pov===c.id||(sc.cast||[]).includes(c.id))list.push({ch,sc,i})}
 const F=[['want','What they want','The goal they chase on the surface.'],['need','What they really need','What would actually fix their life. Often the opposite of the want.'],['fear','What they fear','The thing they avoid at all costs.'],['lie','The lie they believe','The wrong idea about the world or themselves.'],['start','Who they are at the start',''],['end','Who they are at the end','']];
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="story/${st.id}">‹ ${esc(st.title)}</button><div class="art-head">${icBox(c,52)}<div class="grow"><div class="kind">Character arc in ${esc(st.title)}</div><h1 class="t">${esc(c.title)}</h1></div></div>
 <div class="box">${F.map(([k,l,h])=>`<label class="f"><span>${l}</span><textarea class="in" data-arcf="${k}" style="min-height:60px">${esc(a[k]||'')}</textarea>${h?`<small class="hint">${h}</small>`:''}</label>`).join('')}</div>
 <h3 style="font:600 18px var(--serif)">Scene by scene</h3>
 ${list.map(x=>`<div class="step"><span class="note" style="width:2.5em">#${x.i}</span><div class="grow"><button class="tag" data-go="scene/${st.id}/${x.sc.id}">${esc(x.ch.title)} · ${esc(x.sc.title)}</button><input class="in" data-arcs="${x.sc.id}" value="${esc((x.sc.arcNotes||{})[c.id]||'')}" placeholder="How does ${esc(c.title)} change here?" style="margin-top:6px"></div></div>`).join('')||'<p class="note">Add this character to scenes to see their path through the story.</p>'}</div>`;
 mainPane.oninput=ev=>{const d=ev.target.dataset;if(d.arcf){st.arcs[c.id]={...(st.arcs[c.id]||{}),[d.arcf]:ev.target.value};st.updated=now();clearTimeout(VIEW.arc.t);VIEW.arc.t=setTimeout(save,500)}if(d.arcs){const f=findScene(st,d.arcs);f.sc.arcNotes=f.sc.arcNotes||{};f.sc.arcNotes[c.id]=ev.target.value;f.sc.updated=now();st.updated=now();clearTimeout(VIEW.arc.t);VIEW.arc.t=setTimeout(save,500)}};
 leaving=()=>{mainPane.oninput=null;clearTimeout(VIEW.arc.t);save()};
};

/* ---------- plot board: drag scenes between chapters ---------- */
VIEW.board=function(r){
 const e=W().entries[r.a];if(!e||e.type!=='story')return false;e.chapters=e.chapters||[];
 const strc=STRUCTURES[e.structure];
 const order=[];for(const ch of e.chapters)for(const sc of ch.scenes)order.push(sc);
 const total=order.reduce((n,s)=>n+Math.max(1,words(s.text)),0)||1;let acc=0;const pos={};for(const s of order){pos[s.id]=acc/total;acc+=Math.max(1,words(s.text))}
 const byWords=order.some(s=>words(s.text)>50);if(!byWords)order.forEach((s,i)=>pos[s.id]=order.length>1?i/(order.length-1):0);
 mainPane.innerHTML=`<button class="backbtn" data-go="story/${e.id}">‹ ${esc(e.title)}</button>
 <div class="row" style="margin-bottom:8px"><h2 class="v grow" style="margin:0">Plot board</h2><button class="btn sm" data-a="addchap">+ Chapter</button></div>
 <p class="note" style="margin:0 0 10px">Drag a card by its ⠿ handle to move a scene. Tap a card to open it.</p>
 <div class="board" id="board">${e.chapters.map((ch,ci)=>`<div class="col" data-ci="${ci}"><h4><span class="grow">${esc(ch.title)}</span><span class="note">${ch.scenes.length}</span></h4><div class="drop">${ch.scenes.map(sc=>`<div class="bcard" data-sid="${sc.id}"><span class="handle" aria-label="Drag">⠿</span><div class="grow" data-go="scene/${e.id}/${sc.id}"><b><i class="dot st-${esc(sc.status||'Idea')}"></i> ${esc(sc.title)}</b>${sc.summary?`<small>${esc(plain(sc.summary).slice(0,90))}</small>`:''}<small>${[W().entries[sc.pov]?'POV '+W().entries[sc.pov].title:'',plural(words(sc.text),'word')].filter(Boolean).map(esc).join(' · ')}</small>${sc.beat?`<span class="beat">${esc(sc.beat)}</span>`:''}</div></div>`).join('')}</div><button class="btn sm ghost" data-a="addscene" data-c="${ci}" style="width:100%">+ Scene</button></div>`).join('')}</div>
 <div class="box" style="margin-top:12px"><div class="row"><h3 class="grow" style="margin:0">Story shape</h3><select class="in" id="strc" style="width:auto"><option value="">None</option>${Object.entries(STRUCTURES).map(([k,v])=>`<option value="${k}"${e.structure===k?' selected':''}>${esc(v.name)}</option>`).join('')}</select></div>
 ${strc?`<p class="note">Pick the beat for each scene in the scene's settings. Positions are measured ${byWords?'by words written':'by scene order'}.</p><div class="beats">${strc.beats.map(([b,at,h])=>{const sc=order.find(s=>s.beat===b);let st='';if(sc){const p=pos[sc.id];const off=Math.abs(p-at)>.12;st=`<span class="${off?'off':'ok'}">${esc(sc.title)} · ${Math.round(p*100)}%${off?' (aim for '+Math.round(at*100)+'%)':' ✓'}</span>`}else st=`<span class="note">around ${Math.round(at*100)}%</span>`;return `<div class="beatrow"><div><b>${esc(b)}</b><br><span class="note">${esc(h)}</span></div><div style="text-align:right">${st}</div></div>`}).join('')}</div>`:'<p class="note">Choose a structure to see which beats you have and where they land.</p>'}</div>`;
 $('strc').onchange=ev=>{e.structure=ev.target.value;e.updated=now();save();route()};
 boardDrag(e);
};
function boardDrag(e){
 const board=$('board');let drag=null;
 board.addEventListener('pointerdown',ev=>{const h=ev.target.closest('.handle');if(!h)return;ev.preventDefault();const card=h.closest('.bcard');const r=card.getBoundingClientRect();
  const ghost=card.cloneNode(true);ghost.classList.add('ghost');ghost.style.left=r.left+'px';ghost.style.top=r.top+'px';document.body.appendChild(ghost);card.classList.add('placeholder');
  drag={card,ghost,dx:ev.clientX-r.left,dy:ev.clientY-r.top,id:card.dataset.sid};board.setPointerCapture(ev.pointerId)});
 board.addEventListener('pointermove',ev=>{if(!drag)return;drag.ghost.style.left=(ev.clientX-drag.dx)+'px';drag.ghost.style.top=(ev.clientY-drag.dy)+'px';
  const br=board.getBoundingClientRect();if(ev.clientX>br.right-40)board.scrollLeft+=12;if(ev.clientX<br.left+40)board.scrollLeft-=12;
  const col=document.elementsFromPoint(ev.clientX,ev.clientY).find(x=>x.classList&&x.classList.contains('col'));if(!col)return;const drop=col.querySelector('.drop');
  const after=[...drop.querySelectorAll('.bcard:not(.placeholder)')].find(c=>{const r=c.getBoundingClientRect();return ev.clientY<r.top+r.height/2});
  if(after)drop.insertBefore(drag.card,after);else drop.appendChild(drag.card)});
 const end=()=>{if(!drag)return;drag.ghost.remove();drag.card.classList.remove('placeholder');
  /* rebuild chapter order from the board */
  const all={};for(const ch of e.chapters)for(const sc of ch.scenes)all[sc.id]=sc;
  board.querySelectorAll('.col').forEach(col=>{const ch=e.chapters[+col.dataset.ci];ch.scenes=[...col.querySelectorAll('.bcard')].map(c=>all[c.dataset.sid]).filter(Boolean)});
  drag=null;e.updated=now();save();route()};
 board.addEventListener('pointerup',end);board.addEventListener('pointercancel',end);
}

/* ---------- writing sprints ---------- */
let SPRINT=null;
ACT.sprint=()=>{if(SPRINT){endSprint(true);return}dialog(`<h3>Writing sprint</h3><p>Write without stopping until the timer runs out. Words you write anywhere in the app count.</p><div class="chips wrapc">${[5,10,15,20,25,30,45].map(m=>`<button class="chip" data-min="${m}">${m} min</button>`).join('')}</div><div class="row end" style="margin-top:10px"><button class="btn ghost" data-close>Cancel</button></div>`);
 $('dlg').onclick=ev=>{const b=ev.target.closest('[data-min]');if(!b)return;closeDlg();startSprint(+b.dataset.min)}};
function startSprint(min){SPRINT={end:now()+min*60000,min,start:S.ui.daily[today()]||0};let el=$('sprintPill');if(!el){el=document.createElement('div');el.id='sprintPill';el.className='sprint';document.body.appendChild(el)}
 const tick=()=>{if(!SPRINT)return;try{flushScene()}catch(e){}const left=Math.max(0,SPRINT.end-now());const w=(S.ui.daily[today()]||0)-SPRINT.start;el.innerHTML=`${icon('timer',16)} ${Math.floor(left/60000)}:${String(Math.floor(left/1000)%60).padStart(2,'0')} · ${plural(Math.max(0,w),'word')} <button data-a="sprintstop">Stop</button>`;if(!left){endSprint(false);return}SPRINT.t=setTimeout(tick,1000)};tick();toast('Sprint started. Go!')}
ACT.sprintstop=()=>endSprint(true);
function endSprint(early){if(!SPRINT)return;clearTimeout(SPRINT.t);try{flushScene()}catch(e){}const w=Math.max(0,(S.ui.daily[today()]||0)-SPRINT.start);const min=SPRINT.min;SPRINT=null;$('sprintPill')?.remove();
 S.ui.sprints=S.ui.sprints||[];if(w)S.ui.sprints.push({t:now(),min,words:w});S.ui.sprints=S.ui.sprints.slice(-100);save();const best=Math.max(0,...S.ui.sprints.map(s=>s.words/s.min));
 dialog(`<h3>${early?'Sprint stopped':'Time!'}</h3><p style="font:600 28px var(--serif);color:var(--ink);margin:6px 0">${plural(w,'word')}</p><p>${w&&w/min>=best?'Your best pace yet: '+Math.round(w/min)+' words a minute.':'Best pace so far: '+Math.round(best)+' words a minute.'}</p><div class="row end"><button class="btn" data-a="sprint">Another</button><button class="btn pri" data-close>Done</button></div>`)}

/* ---------- export the manuscript ---------- */
function msText(s){return s.replace(LINK,(m,t,sh)=>sh||t)}
ACT.exportdlg=el=>{const e=W().entries[el.dataset.id];
 dialog(`<h3>Export “${esc(e.title)}”</h3><label class="f"><span>Author name (for the title page)</span><input class="in" id="xAuth" value="${esc(S.ui.author||'')}"></label>
 <div class="picklist"><button class="card" data-x="docx">${icon('note',22)}<div class="grow"><b>Word document (.docx)</b><span class="s">Standard manuscript format: Times 12pt, double spaced, chapters on new pages. Open in Word or Google Docs; save as PDF from there.</span></div></button>
 <button class="card" data-x="epub">${icon('lore',22)}<div class="grow"><b>E-book (.epub)</b><span class="s">Read it on your phone or e-reader.</span></div></button>
 <button class="card" data-x="html">${icon('map',22)}<div class="grow"><b>Web page (.html)</b><span class="s">Opens in any browser; print it to PDF.</span></div></button>
 <button class="card" data-x="txt">${icon('note',22)}<div class="grow"><b>Plain text (.txt)</b></div></button></div><div class="row end"><button class="btn ghost" data-close>Cancel</button></div>`);
 $('dlg').onclick=ev=>{const b=ev.target.closest('[data-x]');if(!b)return;S.ui.author=$('xAuth').value.trim();save();closeDlg();exportStory(e,b.dataset.x)}};
function exportStory(e,fmt){
 const base=e.title.replace(/[^\w\- ]+/g,'').trim()||'story';const author=S.ui.author||'';const n=storyWords(e);
 const chs=(e.chapters||[]).map(ch=>({title:ch.title,scenes:ch.scenes.filter(s=>s.text.trim()).map(s=>msText(s.text))}));
 const paras=t=>t.split(/\n\s*\n|\n(?=[-*>#])/).map(p=>p.replace(/^#+\s*|^>\s?|^[-*]\s+/gm,'').trim()).filter(Boolean);
 if(fmt==='txt'){saveFile(base+'.txt','text/plain',manuscript(e));return}
 if(fmt==='html'){saveFile(base+'.html','text/html',`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${xesc(e.title)}</title><style>body{font:12pt/2 "Times New Roman",serif;max-width:6.5in;margin:1in auto;padding:0 1em}h1,h2{text-align:center;font-weight:normal}h2{page-break-before:always;margin-top:2in}p{text-indent:.5in;margin:0}.brk{text-align:center;margin:1em 0}.title{text-align:center;margin-top:3in}</style></head><body><div class="title"><h1>${xesc(e.title)}</h1><p style="text-indent:0">${xesc(author)}</p><p style="text-indent:0">${n.toLocaleString()} words</p></div>${chs.map(ch=>`<h2>${xesc(ch.title)}</h2>`+ch.scenes.map(sc=>paras(sc).map(p=>p==='⁂'?'<p class="brk">#</p>':`<p>${xesc(p)}</p>`).join('')).join('<p class="brk">#</p>')).join('')}</body></html>`);return}
 if(fmt==='docx'){
  const P=(t,o)=>{o=o||{};return `<w:p><w:pPr>${o.style?`<w:pStyle w:val="${o.style}"/>`:''}${o.brk?'<w:pageBreakBefore/>':''}${o.center?'<w:jc w:val="center"/>':''}${o.noind?'<w:ind w:firstLine="0"/>':''}</w:pPr><w:r><w:t xml:space="preserve">${xesc(t)}</w:t></w:r></w:p>`};
  let body=P('',{})+P('',{})+P('',{})+P(e.title,{style:'Title',center:true})+P(author,{center:true,noind:true})+P(n.toLocaleString()+' words',{center:true,noind:true});
  for(const ch of chs){body+=P(ch.title,{style:'Heading1',brk:true,center:true});ch.scenes.forEach((sc,i)=>{if(i)body+=P('#',{center:true,noind:true});for(const p of paras(sc))body+=p==='⁂'?P('#',{center:true,noind:true}):P(p)})}
  const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:line="480" w:lineRule="auto" w:after="0"/><w:ind w:firstLine="720"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:pPr><w:ind w:firstLine="0"/></w:pPr><w:rPr><w:sz w:val="32"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:spacing w:before="2880" w:after="480"/><w:ind w:firstLine="0"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:sz w:val="24"/></w:rPr></w:style></w:styles>`;
  const zip=makeZip([{name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'},
   {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},
   {name:'word/_rels/document.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
   {name:'word/document.xml',data:doc},{name:'word/styles.xml',data:styles}]);
  saveBinary(base+'.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document',zip);return}
 if(fmt==='epub'){
  const id='urn:uuid:'+e.id;const xh=(t,b)=>`<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>${xesc(t)}</title><link rel="stylesheet" href="style.css"/></head><body>${b}</body></html>`;
  const files=[{name:'mimetype',data:'application/epub+zip'},{name:'META-INF/container.xml',data:'<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'},
   {name:'OEBPS/style.css',data:'body{font-family:serif;line-height:1.5}h1,h2{text-align:center}p{text-indent:1.5em;margin:0}.brk{text-align:center;text-indent:0;margin:1em 0}'},
   {name:'OEBPS/title.xhtml',data:xh(e.title,`<h1>${xesc(e.title)}</h1><p class="brk">${xesc(author)}</p>`)}];
  chs.forEach((ch,i)=>files.push({name:`OEBPS/c${i+1}.xhtml`,data:xh(ch.title,`<h2>${xesc(ch.title)}</h2>`+ch.scenes.map(sc=>paras(sc).map(p=>p==='⁂'?'<p class="brk">⁂</p>':`<p>${xesc(p)}</p>`).join('')).join('<p class="brk">⁂</p>'))}));
  files.push({name:'OEBPS/nav.xhtml',data:xh('Contents',`<nav epub:type="toc"><h1>Contents</h1><ol>${chs.map((ch,i)=>`<li><a href="c${i+1}.xhtml">${xesc(ch.title)}</a></li>`).join('')}</ol></nav>`)});
  files.push({name:'OEBPS/content.opf',data:`<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bid">${id}</dc:identifier><dc:title>${xesc(e.title)}</dc:title><dc:creator>${xesc(author||'Unknown')}</dc:creator><dc:language>en</dc:language><meta property="dcterms:modified">${new Date().toISOString().slice(0,19)}Z</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="style.css" media-type="text/css"/><item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>${chs.map((c,i)=>`<item id="c${i+1}" href="c${i+1}.xhtml" media-type="application/xhtml+xml"/>`).join('')}</manifest><spine><itemref idref="title"/>${chs.map((c,i)=>`<itemref idref="c${i+1}"/>`).join('')}</spine></package>`});
  saveBinary(base+'.epub','application/epub+zip',makeZip(files));
 }
}
