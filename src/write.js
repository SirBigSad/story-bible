'use strict';
/* write.js: the Write tab. Stories hold chapters, chapters hold scenes.
   Scenes autosave, track who is in them and where, and count toward the daily word goal. */

const STATUSES=['Idea','Draft','Revised','Done'];
const stories=()=>entries().filter(e=>e.type==='story').sort((a,b)=>b.updated-a.updated);
const storyWords=e=>(e.chapters||[]).reduce((n,ch)=>n+ch.scenes.reduce((m,s)=>m+words(s.text),0),0);
function findScene(st,sid){for(const ch of st.chapters||[]){const i=ch.scenes.findIndex(s=>s.id===sid);if(i>=0)return{ch,sc:ch.scenes[i],i}}return null}
function streak(){let n=0;const d=new Date();if(!(S.ui.daily[today()]>0))d.setDate(d.getDate()-1);for(;;){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(S.ui.daily[k]>0){n++;d.setDate(d.getDate()-1)}else break}return n}

VIEW.write=function(){
 const done=S.ui.daily[today()]||0,goal=S.ui.goal||500;
 const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');days.push({k,n:S.ui.daily[k]||0,l:d.toLocaleDateString(undefined,{weekday:'narrow'})})}
 const max=Math.max(goal,...days.map(d=>d.n));const st=streak();
 const list=stories();
 mainPane.innerHTML=`<div class="wrap"><h2 class="v">Write</h2><p class="lead">Your stories, chapter by chapter. Scenes save as you type.</p>
 <div class="box"><div class="row"><div class="grow"><h3 style="margin:0">${done.toLocaleString()} of ${goal.toLocaleString()} words today</h3><span class="note">${st?plural(st,'day')+' in a row':'Write something today to start a streak'}</span></div><button class="btn sm" data-a="goal">Change goal</button></div>
  <div class="bar" style="margin-top:10px"><i style="width:${Math.min(100,done/goal*100)}%"></i></div>
  <div class="week">${days.map(d=>`<div><i class="${d.n>=goal?'hit':''}" style="height:${Math.max(3,d.n/max*52)}px" title="${d.n} words"></i>${esc(d.l)}</div>`).join('')}</div></div>
 <div class="row" style="margin:16px 0 10px"><h3 style="margin:0;font:600 18px var(--serif)" class="grow">Stories</h3><button class="btn pri" data-a="newstory">+ New story</button></div>
 ${list.map(e=>{const n=storyWords(e);const sc=(e.chapters||[]).reduce((a,c)=>a+c.scenes.length,0);return `<button class="card" data-go="story/${e.id}">${icBox(e,44)}<div class="grow"><b>${esc(e.title)}</b><span class="s">${esc(e.summary||'No summary yet')}</span><em>${plural((e.chapters||[]).length,'chapter')} · ${plural(sc,'scene')} · ${plural(n,'word')}${e.target?' of '+(+e.target).toLocaleString():''}</em>${e.target?`<div class="bar" style="margin-top:6px"><i style="width:${Math.min(100,n/e.target*100)}%"></i></div>`:''}</div></button>`}).join('')||`<div class="empty">${icon('story',40,'#d9a7a0')}<h3>No stories yet</h3>Start one, then break it into chapters and scenes.</div>`}
 </div>`;
};
ACT.goal=()=>askText('Daily word goal','Words per day',String(S.ui.goal||500),'Save',v=>{const n=parseInt(v,10);if(n>0){S.ui.goal=n;save();route()}},'number');
ACT.newstory=()=>askText('New story','Title','','Create',t=>{if(byTitle(t)){toast('An entry called “'+t+'” already exists.');return}const id=uid();W().entries[id]={id,type:'story',title:t,summary:'',fields:{Status:'Idea'},body:'',tags:[],rels:[],imgs:[],created:now(),updated:now(),target:0,chapters:[{id:uid(),title:'Chapter 1',scenes:[]}]};save();go('story/'+id)});

VIEW.story=function(r){
 const e=W().entries[r.a];if(!e||e.type!=='story')return false;e.chapters=e.chapters||[];
 const n=storyWords(e);
 const name=id=>{const x=W().entries[id];return x?x.title:''};
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="write">‹ Write</button>
 <div class="art-head">${icBox(e,52)}<div class="grow"><div class="kind">Story</div><h1 class="t">${esc(e.title)}</h1>${e.summary?`<p class="sum">${inline(e.summary)}</p>`:''}</div></div>
 <div class="row"><button class="btn" data-go="board/${e.id}">${icon('board',18)}Plot board</button><button class="btn" data-go="e/${e.id}">Story notes</button><button class="btn" data-go="read/${e.id}">Read it all</button><button class="btn ghost" data-a="exportdlg" data-id="${e.id}">Export</button></div>
 ${storyExtrasHTML(e)}
 <div class="box" style="margin-top:14px"><div class="row"><span class="grow">${plural(n,'word')}${e.target?' of '+(+e.target).toLocaleString():''}</span><button class="btn sm" data-a="target" data-id="${e.id}">${e.target?'Change target':'Set a word target'}</button></div>${e.target?`<div class="bar" style="margin-top:8px"><i style="width:${Math.min(100,n/e.target*100)}%"></i></div>`:''}</div>
 ${e.chapters.map((ch,ci)=>`<div class="chap"><div class="chap-h"><b>${esc(ch.title)}</b><span class="note">${plural(ch.scenes.reduce((m,s)=>m+words(s.text),0),'word')}</span>
  <button class="ibtn" data-a="chup" data-i="${ci}" aria-label="Move chapter up"${ci?'':' disabled'}>↑</button><button class="ibtn" data-a="chmenu" data-i="${ci}" aria-label="Chapter options">${icon('dots',18)}</button></div>
  ${ch.scenes.map((sc,si)=>`<div class="scene"><i class="dot st-${esc(sc.status||'Idea')}" title="${esc(sc.status||'Idea')}"></i><button class="go" data-go="scene/${e.id}/${sc.id}"><b>${esc(sc.title||'Untitled scene')}</b><small>${[sc.pov&&name(sc.pov)&&'POV '+name(sc.pov),sc.place&&name(sc.place),plural(words(sc.text),'word')].filter(Boolean).map(esc).join(' · ')}</small>${sc.summary?`<small style="display:block">${esc(plain(sc.summary))}</small>`:''}</button>
   <button class="ibtn" data-a="scup" data-c="${ci}" data-i="${si}" aria-label="Move scene up">↑</button><button class="ibtn" data-a="scdown" data-c="${ci}" data-i="${si}" aria-label="Move scene down">↓</button></div>`).join('')}
  <div style="padding:6px 6px 0"><button class="btn sm ghost" data-a="addscene" data-c="${ci}">+ Scene</button></div></div>`).join('')}
 <button class="btn" data-a="addchap">+ Chapter</button>
 <p class="note sec"><span class="dot st-Idea"></span> Idea &nbsp; <span class="dot st-Draft"></span> Draft &nbsp; <span class="dot st-Revised"></span> Revised &nbsp; <span class="dot st-Done"></span> Done</p></div>`;
};
const curStory=()=>W().entries[parse().a];
function storyChanged(e){e.updated=now();save();route()}
ACT.target=el=>{const e=W().entries[el.dataset.id];askText('Word target','Words for the whole story',String(e.target||80000),'Save',v=>{e.target=parseInt(v,10)||0;storyChanged(e)},'number')};
ACT.addchap=()=>{const e=curStory();askText('New chapter','Title','Chapter '+(e.chapters.length+1),'Add',t=>{e.chapters.push({id:uid(),title:t,scenes:[]});storyChanged(e)})};
ACT.addscene=el=>{const e=curStory(),ch=e.chapters[+el.dataset.c];const sc={id:uid(),title:'Scene '+(ch.scenes.length+1),status:'Idea',pov:'',place:'',cast:[],summary:'',text:'',updated:now()};ch.scenes.push(sc);e.updated=now();save();go('scene/'+e.id+'/'+sc.id)};
ACT.chup=el=>{const e=curStory(),i=+el.dataset.i;if(i<1)return;[e.chapters[i-1],e.chapters[i]]=[e.chapters[i],e.chapters[i-1]];storyChanged(e)};
ACT.chmenu=el=>{const e=curStory(),i=+el.dataset.i,ch=e.chapters[i];
 dialog(`<h3>${esc(ch.title)}</h3><div class="row"><button class="btn" id="chRen">Rename</button><button class="btn" id="chDown"${i<e.chapters.length-1?'':' disabled'}>Move down</button><button class="btn danger" id="chDel">Delete chapter</button></div><div class="row end" style="margin-top:12px"><button class="btn ghost" data-close>Close</button></div>`);
 $('chRen').onclick=()=>askText('Rename chapter','Title',ch.title,'Save',t=>{ch.title=t;storyChanged(e)});
 $('chDown').onclick=()=>{closeDlg();[e.chapters[i+1],e.chapters[i]]=[e.chapters[i],e.chapters[i+1]];storyChanged(e)};
 $('chDel').onclick=()=>{closeDlg();const [old]=e.chapters.splice(i,1);storyChanged(e);toast('Deleted '+old.title,'Undo',()=>{e.chapters.splice(i,0,old);storyChanged(e)})};
};
function moveScene(c,i,dir){const e=curStory();const chs=e.chapters;const ch=chs[c];const j=i+dir;
 if(j>=0&&j<ch.scenes.length){[ch.scenes[i],ch.scenes[j]]=[ch.scenes[j],ch.scenes[i]]}
 else if(dir<0&&c>0){chs[c-1].scenes.push(ch.scenes.splice(i,1)[0])}
 else if(dir>0&&c<chs.length-1){chs[c+1].scenes.unshift(ch.scenes.splice(i,1)[0])}
 storyChanged(e)}
ACT.scup=el=>moveScene(+el.dataset.c,+el.dataset.i,-1);
ACT.scdown=el=>moveScene(+el.dataset.c,+el.dataset.i,1);
function manuscript(e){return '# '+e.title+'\n\n'+(e.chapters||[]).map(ch=>'## '+ch.title+'\n\n'+ch.scenes.map(s=>plain(s.text)?s.text.replace(LINK,(m,t,sh)=>sh||t):'').filter(Boolean).join('\n\n⁂\n\n')).join('\n\n\n')}


VIEW.read=function(r){
 const e=W().entries[r.a];if(!e)return false;
 mainPane.innerHTML=`<button class="backbtn" data-go="story/${e.id}">‹ ${esc(e.title)}</button><div class="manu"><h1 class="t" style="text-align:center">${esc(e.title)}</h1><p class="note" style="text-align:center">${plural(storyWords(e),'word')}</p>
 ${(e.chapters||[]).map(ch=>`<h2>${esc(ch.title)}</h2>`+ch.scenes.filter(s=>s.text.trim()).map(s=>`<div class="body" style="font:inherit;max-width:none">${md(s.text)}</div>`).join('<div class="brk">⁂</div>')).join('')}</div>`;
};

/* ---------- scene editor ---------- */
let SCN=null;
VIEW.scene=function(r){
 const e=W().entries[r.a];if(!e)return false;const f=findScene(e,r.b);if(!f)return false;
 const {ch,sc}=f;sc.cast=sc.cast||[];
 SCN={e,sc,savedWords:words(sc.text),t:0};
 const all=[];for(const c of e.chapters)for(const s of c.scenes)all.push(s);const idx=all.indexOf(sc);
 const chars=entries().filter(x=>x.type==='character').sort((a,b)=>a.title.localeCompare(b.title));
 const places=entries().filter(x=>x.type==='place').sort((a,b)=>a.title.localeCompare(b.title));
 const opt=(list,sel)=>`<option value="">None</option>`+list.map(x=>`<option value="${x.id}"${x.id===sel?' selected':''}>${esc(x.title)}</option>`).join('')+(sel&&!list.some(x=>x.id===sel)&&W().entries[sel]?`<option value="${sel}" selected>${esc(W().entries[sel].title)}</option>`:'');
 mainPane.innerHTML=`<div class="wrap"><div class="row nofocus"><button class="backbtn" data-go="story/${e.id}">‹ ${esc(e.title)}</button><span class="spacer"></span>
  <button class="ibtn" data-go="scene/${e.id}/${all[idx-1]?.id||''}" ${idx>0?'':'disabled'} aria-label="Previous scene">‹</button><span class="note">${idx+1} / ${all.length}</span><button class="ibtn" data-go="scene/${e.id}/${all[idx+1]?.id||''}" ${idx<all.length-1?'':'disabled'} aria-label="Next scene">›</button></div>
 <div class="nofocus"><span class="note">${esc(ch.title)}</span>
 <input class="in" id="scTitle" value="${esc(sc.title)}" style="font:600 24px var(--serif);border-color:transparent;background:none;padding-left:0">
 <div class="chips wrapc" id="scStatus">${STATUSES.map(s=>`<button type="button" class="chip${(sc.status||'Idea')===s?' on':''}" data-a="scstat" data-s="${s}"><i class="st-${s}"></i>${s}</button>`).join('')}</div>
 <div class="grid2"><label class="f"><span>Point of view</span><select class="in" id="scPov">${opt(chars,sc.pov)}</select></label><label class="f"><span>Where</span><select class="in" id="scPlace">${opt(places,sc.place)}</select></label></div>
 <div class="f"><span class="flab">Who's in it</span><div id="scCast"></div></div>
 <label class="f"><span>What happens (for the outline)</span><input class="in" id="scSum" value="${esc(sc.summary)}" placeholder="One line: what changes in this scene?"></label></div>
 ${editorHTML('scText',sc.text,'Write the scene… Type [[ to link a character or place.',{scene:true})}
 <div class="nofocus">${sceneExtrasHTML(e,sc)}</div>
 <div class="row nofocus" style="margin-top:14px"><button class="btn" data-a="sprint">${icon('timer',18)} Writing sprint</button><span class="spacer"></span><button class="btn ghost danger" data-a="scdel">Delete scene</button></div></div>`;
 drawCast();drawSceneNotes();
 mountEditor('scText',{kind:'scene',self:'',onChange:sceneDirty});
 for(const id of ['scTitle','scSum'])$(id).addEventListener('input',sceneDirty);
 for(const id of ['scPov','scPlace','scBeat'])if($(id))$(id).addEventListener('change',sceneDirty);
 $('scPov').addEventListener('change',drawArcNotes);
 const ex=$('sceneExtras');if(ex)ex.addEventListener('input',ev=>{const d=ev.target.dataset;if(d.arc!==undefined){SCN.sc.arcNotes=SCN.sc.arcNotes||{};SCN.sc.arcNotes[d.arc]=ev.target.value;sceneDirty()}});
 leaving=flushScene;
};
function drawCast(){
 const sc=SCN.sc;$('scCast').innerHTML=sc.cast.map(id=>W().entries[id]).filter(Boolean).map(x=>`<span class="mini"><i class="dot" style="background:${K(x.type).color}"></i>${esc(x.title)}<button class="ibtn" style="min-width:28px;min-height:28px" data-a="castdel" data-id="${x.id}" aria-label="Remove">✕</button></span>`).join('')+`<button class="btn sm" data-a="castadd">+ Add</button>`;
}
ACT.castadd=()=>pickEntry('Who is in this scene?',{prefer:'character',filter:x=>!SCN.sc.cast.includes(x.id)},id=>{SCN.sc.cast.push(id);drawCast();drawArcNotes();sceneDirty()});
ACT.castdel=el=>{SCN.sc.cast=SCN.sc.cast.filter(x=>x!==el.dataset.id);drawCast();drawArcNotes();sceneDirty()};
ACT.scstat=el=>{SCN.sc.status=el.dataset.s;document.querySelectorAll('#scStatus .chip').forEach(c=>c.classList.toggle('on',c.dataset.s===el.dataset.s));sceneDirty()};
function sceneDirty(){if(!SCN)return;SCN.dirty=true;clearTimeout(SCN.t);const w=edWrap();if(w)w.querySelector('.saved').textContent='Saving…';SCN.t=setTimeout(flushScene,700)}
function flushScene(){
 if(!SCN||!$('scText'))return;clearTimeout(SCN.t);const sc=SCN.sc;
 const next={title:$('scTitle').value.trim()||'Untitled scene',summary:$('scSum').value,pov:$('scPov').value,place:$('scPlace').value,text:$('scText').value,beat:$('scBeat')?$('scBeat').value:(sc.beat||'')};
 const changed=SCN.dirty||Object.keys(next).some(k=>sc[k]!==next[k]);
 if(!changed)return;
 Object.assign(sc,next);SCN.dirty=false;
 const n=words(sc.text);addWords(n-SCN.savedWords);SCN.savedWords=n;
 sc.updated=now();SCN.e.updated=now();save();
 const w=edWrap();if(w)w.querySelector('.saved').textContent='Saved';
}
ACT.scdel=()=>{const e=SCN.e,f=findScene(e,SCN.sc.id);ask('Delete this scene?','“'+SCN.sc.title+'” and its text will be removed. You can undo right after.','Delete',()=>{const [old]=f.ch.scenes.splice(f.i,1);SCN=null;leaving=null;e.updated=now();save();go('story/'+e.id);toast('Scene deleted','Undo',()=>{f.ch.scenes.splice(f.i,0,old);e.updated=now();save();go('scene/'+e.id+'/'+old.id)})})};
window.addEventListener('pagehide',()=>{try{flushScene()}catch(e){}});
