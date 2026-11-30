'use strict';
/* guide.js: helps you find what your world is missing and fill it in.
   - World foundations: the big questions every world needs answered.
   - World health: how filled-out each part of the world is, and each entry.
   - The guide: next steps worked out on this device, plus an optional chat with Claude
     (needs your own Claude API key) that suggests entries you can add with one tap.
   - Question prompts, settlement and character generators, and your own random tables. */

/* ---------- foundations ---------- */
const FOUNDATIONS=[
 ['premise','In a sentence or two, what is this world?','The elevator pitch. “A drowned empire where debt is the only law.”'],
 ['tone','What should it feel like to live here?','Hopeful, grim, cozy, eerie, absurd… Tone decides what kinds of stories fit.'],
 ['unusual','What makes it unlike our world?','The one big “what if”. Everything else should ripple out from this.'],
 ['tech','How advanced is technology?','What do people use for light, travel, medicine and war?'],
 ['magic','Is there magic? Where does it come from, what does it cost, and who can use it?','Rules and costs make magic interesting. No magic is a fine answer too.'],
 ['power','Who holds power, and how did they get it?','Kings, guilds, priests, corporations, the strongest clan…'],
 ['conflict','What is the big tension right now?','The pressure that pushes your characters into stories.'],
 ['history','What great event shaped the world as it is today?','A war, a disaster, a discovery, a founding.'],
 ['belief','What do people believe about gods, death and what comes after?','Even atheist worlds have rituals and taboos.'],
 ['peoples','Who lives here?','Species, peoples and cultures, and how they get along.'],
 ['geography','What does the land look like?','Big landmarks, climate, borders, what\'s hard to cross.'],
 ['economy','How do people make a living? What is valuable or scarce?','Scarcity creates conflict: water, metal, magic, land…'],
 ['daily','What does an ordinary day look like for an ordinary person?','Food, work, home, fun. This makes a world feel lived in.'],
 ['mystery','What is still unknown or forbidden, even to the wisest?','Mysteries give characters something to chase.']
];
VIEW.foundations=function(){
 const f=W().found;const done=FOUNDATIONS.filter(q=>(f[q[0]]||'').trim()).length;
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="guide">‹ Guide</button><h2 class="v">World foundations</h2>
 <p class="lead">The big questions every world needs answered. Short answers are fine; you can come back any time. ${done} of ${FOUNDATIONS.length} answered.</p>
 <div class="bar" style="margin-bottom:16px"><i style="width:${done/FOUNDATIONS.length*100}%"></i></div>
 ${FOUNDATIONS.map(([k,q,h],i)=>`<label class="f box" style="display:block"><span style="color:var(--ink);font:600 17px var(--sans)">${i+1}. ${esc(q)}</span><small class="hint" style="margin:0 0 8px">${esc(h)}</small><textarea class="in" data-fq="${k}" style="min-height:70px">${esc(f[k]||'')}</textarea></label>`).join('')}
 <div class="row"><button class="btn pri" data-a="foundpage">Save as a page in the wiki</button><button class="btn" data-go="guide">Back to the guide</button></div></div>`;
 mainPane.oninput=ev=>{const k=ev.target.dataset.fq;if(!k)return;W().found[k]=ev.target.value;touch();clearTimeout(VIEW.foundations.t);VIEW.foundations.t=setTimeout(save,500)};
 leaving=()=>{mainPane.oninput=null;save()};
};
ACT.foundpage=()=>{const f=W().found;const body=FOUNDATIONS.filter(q=>(f[q[0]]||'').trim()).map(([k,q])=>'## '+q+'\n'+f[k].trim()).join('\n\n');if(!body){toast('Answer a question first.');return}
 let e=byTitle('World foundations');if(e){saveVersion(e);e.body=body;e.updated=now()}else{const id=uid();e=W().entries[id]={id,type:'lore',title:'World foundations',summary:(f.premise||'').trim().slice(0,160),fields:{Category:'Overview'},body,tags:['foundations'],rels:[],imgs:[],secrets:[],accounts:[],titles:[],pop:[],created:now(),updated:now()}}
 save();go('e/'+e.id);toast('Saved to the wiki')};

/* ---------- world health ---------- */
const PILLARS=[
 {name:'Geography',kinds:['place','creature'],re:/plant|region|biome|land|sea|river|mountain/,hint:'Places, landscapes, climate and wildlife.',make:'place'},
 {name:'History',kinds:['event'],re:/war|battle|era|age/,hint:'Events that shaped the world, with dates.',make:'event'},
 {name:'Power and politics',kinds:['faction'],re:/kingdom|empire|guild|house|clan|order|government/,hint:'Factions, rulers, laws, who wants what.',make:'faction'},
 {name:'Peoples and cultures',kinds:['character'],re:/culture|species|race|people|language|tribe/,hint:'Who lives here, how they live, what they value.',make:'character'},
 {name:'Belief',kinds:[],re:/religion|deity|god|faith|cult|church|temple|myth/,hint:'Gods, religions, myths, rituals and the afterlife.',make:'lore'},
 {name:'Magic and technology',kinds:['lore','item'],re:/magic|spell|tech|science|artifact|relic/,hint:'How magic or technology works, its rules and costs.',make:'lore'},
 {name:'Economy and daily life',kinds:[],re:/trade|coin|currency|market|merchant|price|tax|crop|harvest|craft|food|work|debt/,hint:'Money, work, food, homes, what is scarce.',make:'note'}
];
function entryScore(e){
 const k=K(e.type);const fl=k.fields.length;const filled=k.fields.filter(f=>String((e.fields||{})[f]||'').trim()).length;
 const w=words(e.body)+(e.chapters?storyWords(e)/10:0);let s=0;
 if(e.summary)s+=15;s+=fl?filled/fl*30:15;s+=Math.min(1,w/150)*30;s+=Math.min(1,neighboursFast(e)/2)*15;
 s+=['character','place','creature','item'].includes(e.type)?((e.imgs||[]).length?10:0):10;
 return Math.round(s);
}
let NB=null;
function neighboursFast(e){if(!NB){NB={};const all=entries();const byT={};for(const x of all)byT[norm(x.title)]=x.id;for(const x of all){for(const n of linksIn(x)){const t=byT[n];if(t&&t!==x.id){(NB[x.id]=NB[x.id]||new Set()).add(t);(NB[t]=NB[t]||new Set()).add(x.id)}}for(const r of x.rels||[]){(NB[x.id]=NB[x.id]||new Set()).add(r.to);(NB[r.to]=NB[r.to]||new Set()).add(x.id)}}setTimeout(()=>{NB=null},0)}return (NB[e.id]||new Set()).size}
function pillarOf(e,p){const lab=norm(K(e.type).label);if(p.kinds.includes(e.type))return true;if(K(e.type).custom&&p.re.test(lab))return true;return p.re.test(norm(e.title+' '+(e.tags||[]).join(' ')+' '+(e.fields&&e.fields.Category||'')))}
function worldHealth(){
 const all=entries().filter(e=>e.type!=='story'&&!(e.tags||[]).includes('inbox'));const scores={};for(const e of all)scores[e.id]=entryScore(e);
 const econ=PILLARS[6];
 const pillars=PILLARS.map(p=>{const list=all.filter(e=>p===econ?p.re.test(norm(entryText(e))):pillarOf(e,p));const avg=list.length?list.reduce((a,e)=>a+scores[e.id],0)/list.length:0;return{...p,n:list.length,score:Math.round(Math.min(1,list.length/5)*60+avg*.4)}});
 const score=Math.round(pillars.reduce((a,p)=>a+p.score,0)/pillars.length);const weakest=pillars.slice().sort((a,b)=>a.score-b.score)[0];
 return{score,pillars,weakest:all.length?weakest.name:'',scores,all};
}
VIEW.health=function(){
 const h=worldHealth();const list=h.all.slice().sort((a,b)=>h.scores[a.id]-h.scores[b.id]);
 const bar=(n,c)=>`<div class="bar"><i style="width:${n}%;background:${c||'var(--acc)'}"></i></div>`;
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="guide">‹ Guide</button><h2 class="v">World health</h2><p class="lead">How filled-out each part of your world is, and which entries are thinnest. An entry scores for a summary, filled-in fields, a written page, connections to other entries, and a picture.</p>
 <div class="box"><h3>${h.score}% overall</h3>${h.pillars.map(p=>`<div class="meter"><span>${esc(p.name)}</span>${bar(p.score,p.score<35?'var(--warn)':p.score<65?'var(--gold)':'var(--acc)')}<span class="note">${p.score}%</span></div>`).join('')}<p class="note">Based on how many entries each area has and how complete they are.</p></div>
 <div class="box"><h3>Thinnest entries</h3>${list.slice(0,25).map(e=>`<div class="meter" style="grid-template-columns:minmax(0,1fr) 90px 3em"><span>${mini(e)}</span>${bar(h.scores[e.id],h.scores[e.id]<40?'var(--warn)':'var(--acc)')}<button class="btn sm ghost" data-go="guide/${e.id}">${h.scores[e.id]}%</button></div>`).join('')||'<p class="note">No entries yet.</p>'}</div></div>`;
};

/* ---------- prompts: questions that pull details out of you ---------- */
const PROMPTS={
 character:['What does this person want more than anything?','What are they most afraid of?','What do they refuse to talk about?','Who would they die for? Who would they betray?','What do they do on a free afternoon?','What is the worst thing they have ever done?','What lie do they believe about themselves?','How do they speak? Any phrases they always use?','What do they carry with them every day?','What would make them change their mind about something important?','Who taught them the most, and what?','What do strangers get wrong about them?'],
 place:['What do you smell, hear and see when you first arrive?','Who runs this place, and who really runs it?','What do locals complain about?','What is it famous for? What is it secretly ashamed of?','What is the best and worst part of town?','What happens here on a festival day?','What would make someone leave forever?','Where do people go to be alone?','What danger lurks nearby?','How has it changed in the last hundred years?'],
 faction:['What does it want, and what will it never do to get it?','How does someone join? How does someone leave?','Who is its greatest enemy, and why?','What does it believe that outsiders find strange?','Where does its money come from?','What scandal is it hiding?','Who inside it wants to take over?','What symbol or uniform marks its members?'],
 creature:['What does it eat, and what eats it?','How do people protect themselves from it?','What myths are told about it?','What is it really like, compared to the myths?','Can it be tamed or used?','Where is it most often seen?'],
 item:['Who made it, and why?','What does it cost to use?','Who wants it most?','Where has it been hidden?','What happens if it breaks?','What legend is told about it?'],
 lore:['Who first discovered or invented this?','What are its rules and limits?','Who is forbidden from knowing it?','What went wrong the last time someone misused it?','How do ordinary people feel about it?','What do scholars argue about?'],
 event:['What caused it? What was the spark?','Who won, and who lost the most?','How is it remembered differently by different sides?','What changed afterward, for ordinary people?','What evidence of it can still be seen today?','Is there a holiday, song or monument for it?'],
 culture:['What do they eat at a celebration?','What is the worst insult in their language?','How do they mark coming of age?','What do they do with their dead?','What do they think of outsiders?','What art or music are they known for?'],
 religion:['What does it promise its followers?','What is forbidden?','How do people pray, and how often?','Who are the clergy, and how much power do they have?','What heresy splits the faithful?','What miracle is it founded on?'],
 language:['What does it sound like to outsiders?','How do you say hello, goodbye and thank you?','What words does it have that other languages lack?','Who speaks it, and who is forbidden to?','How is it written?'],
 note:['What is the most interesting thing about this?','How does this connect to the rest of your world?','What question about this are you still unsure of?','What would a character in your story say about this?']
};
function promptsFor(type){const lab=norm(K(type).label);return PROMPTS[type]||PROMPTS[lab]||(lab.includes('magic')?PROMPTS.lore:lab.includes('relig')||lab.includes('deity')?PROMPTS.religion:PROMPTS.note)}
ACT.prompt=()=>{const kind=ED.opts.kind==='scene'?'note':ED.opts.kind;const t=ED.ta.value;const qs=promptsFor(kind).filter(q=>!t.includes(q));if(!qs.length){toast('You have answered every question for this kind!');return}
 let q=qs[Math.floor(Math.random()*qs.length)];
 const show=()=>{dialog(`<h3>A question to think about</h3><p style="font:500 20px/1.4 var(--sans);color:var(--ink)">${esc(q)}</p><div class="row end"><button class="btn ghost" data-close>Close</button><button class="btn" id="pqN">Another</button><button class="btn pri" id="pqU">Answer it in the page</button></div>`);
  $('pqN').onclick=()=>{const rest=qs.filter(x=>x!==q);if(rest.length)q=rest[Math.floor(Math.random()*rest.length)];show()};
  $('pqU').onclick=()=>{closeDlg();const v=ED.ta.value;const ins=(v&&!v.endsWith('\n')?'\n\n':v?'\n':'')+'## '+q+'\n';edSet(v+ins,(v+ins).length)}};show()};

/* ---------- the guide ---------- */
function nextSteps(){
 const w=W(),h=worldHealth(),out=[];const f=w.found;
 const unanswered=FOUNDATIONS.filter(q=>!(f[q[0]]||'').trim());
 if(unanswered.length)out.push({icon:'spark2',title:unanswered.length===FOUNDATIONS.length?'Start with the big questions':'Answer '+plural(unanswered.length,'more big question'),text:unanswered[0][1],act:{label:'Answer',go:'foundations'}});
 for(const p of h.pillars.slice().sort((a,b)=>a.score-b.score).slice(0,2))if(p.score<60)out.push({icon:'shapes',title:p.name+' is thin ('+p.score+'%)',text:p.hint+' '+(p.n?'You have '+plural(p.n,'entry','entries')+' here.':'Nothing here yet.'),act:{label:'New '+K(p.make).label.toLowerCase(),newk:p.make}});
 const thin=h.all.filter(e=>h.scores[e.id]<45).sort((a,b)=>(neighboursFast(b)-neighboursFast(a))||(h.scores[a.id]-h.scores[b.id])).slice(0,3);
 for(const e of thin)out.push({icon:'note',title:'Fill out '+e.title,text:'It\'s '+h.scores[e.id]+'% complete, and '+(neighboursFast(e)?plural(neighboursFast(e),'other entry','other entries')+' connect to it.':'nothing connects to it yet.'),act:{label:'Help me',go:'guide/'+e.id}});
 const chars=entries().filter(e=>e.type==='character'&&!/want|goal|desire/i.test(e.body+Object.keys(e.fields||{}).join(' ')));
 if(chars.length)out.push({icon:'character',title:plural(chars.length,'character')+' with no clear want',text:'Characters drive stories through what they want. Start with '+chars[0].title+'.',act:{label:'Ask me about '+chars[0].title,go:'guide/'+chars[0].id}});
 const fs=entries().filter(e=>e.type==='faction');if(fs.length>1&&!Object.keys(w.stances).length)out.push({icon:'faction',title:'How do your factions get along?',text:'Set allies, rivals and wars between your '+fs.length+' factions.',act:{label:'Open the grid',go:'factions'}});
 if(w.maps.length){const pinned=new Set(w.maps.flatMap(m=>m.pins.map(p=>p.entry)));const lost=entries().filter(e=>e.type==='place'&&!pinned.has(e.id));if(lost.length)out.push({icon:'map',title:plural(lost.length,'place')+' not on a map',text:'Pin '+lost.slice(0,3).map(e=>e.title).join(', ')+(lost.length>3?'…':'')+' so you know where things are.',act:{label:'Open map',go:'map/'+w.maps[0].id}})}
 else if(entries().filter(e=>e.type==='place').length>2)out.push({icon:'map',title:'Draw a map',text:'Even a rough sketch photographed on paper helps you keep distances and borders straight.',act:{label:'Add a map',go:'maps'}});
 if(!(w.cal.eras||[]).length&&entries().some(e=>Object.keys(e.fields||{}).some(k=>DATE_FIELD.test(k))))out.push({icon:'cal',title:'Set up your calendar',text:'Name your eras so dates line up on the timeline.',act:{label:'Calendar',go:'calendar'}});
 const probs=checkWorld().filter(i=>i.sev==='w').length;if(probs)out.push({icon:'check',title:plural(probs,'continuity problem'),text:'Broken links, impossible dates or contradictions.',act:{label:'Review',go:'check'}});
 return out;
}
VIEW.guide=function(r){
 if(r.a&&W().entries[r.a])return entryGuide(W().entries[r.a]);
 const h=worldHealth();const steps=nextSteps();const ai=aiCfg();
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">World guide</h2><p class="lead">Finds where your world is thin and helps you fill it in.</p>
 <div class="menu"><button class="card" data-go="health">${icon('shapes',24,'#7ee0c3')}<div class="grow"><b>${h.score}% filled out</b><span class="s">${h.weakest?'Thinnest area: '+esc(h.weakest):'See how complete each part is'}</span></div></button>
 <button class="card" data-go="foundations">${icon('spark2',24,'#ffd166')}<div class="grow"><b>World foundations</b><span class="s">${FOUNDATIONS.filter(q=>(W().found[q[0]]||'').trim()).length} of ${FOUNDATIONS.length} big questions answered</span></div></button>
 <button class="card" data-go="gen">${icon('dice',24,'#ff8fab')}<div class="grow"><b>Generators</b><span class="s">Settlements, characters, your own tables</span></div></button></div>
 <div class="box sec"><h3>Next steps</h3>${steps.map(s=>`<div class="step">${icon(s.icon,20,'#7ee0c3')}<div class="grow"><b>${esc(s.title)}</b><div class="note">${esc(s.text)}</div></div>${s.act.go?`<button class="btn sm" data-go="${esc(s.act.go)}">${esc(s.act.label)}</button>`:`<button class="btn sm" data-a="newkind" data-k="${esc(s.act.newk)}">${esc(s.act.label)}</button>`}</div>`).join('')||'<p class="note" style="margin:0">Your world looks well rounded. Try asking Claude below for fresh ideas.</p>'}</div>
 ${chatHTML(null)}</div>`;
 afterChat();
};
function entryGuide(e){
 const k=K(e.type);const missing=k.fields.filter(f=>!String((e.fields||{})[f]||'').trim());const qs=promptsFor(e.type).filter(q=>!e.body.includes(q)).slice(0,6);const sc=entryScore(e);
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-open="${e.id}">‹ ${esc(e.title)}</button><h2 class="v">Fill out ${esc(e.title)}</h2><p class="lead">${sc}% complete. Answer a few of these; each answer is added to the entry.</p>
 ${!e.summary?`<div class="box"><h3>One-line summary</h3><p class="note" style="margin:0 0 8px">The first thing you'd tell someone about ${esc(e.title)}.</p><div class="row" style="flex-wrap:nowrap"><input class="in" id="gSum"><button class="btn" data-a="gsum" data-id="${e.id}">Save</button></div></div>`:''}
 ${missing.length?`<div class="box"><h3>Empty fields</h3>${missing.map(f=>`<label class="f"><span>${esc(f)}</span><div class="row" style="flex-wrap:nowrap"><input class="in" data-gf="${esc(f)}" placeholder="${esc(fieldExample(e.type,f))}"><button class="btn" data-a="gfield" data-id="${e.id}" data-f="${esc(f)}">Save</button></div>${fieldHint(e.type,f)?`<small class="hint">${esc(fieldHint(e.type,f))}</small>`:''}</label>`).join('')}</div>`:''}
 <div class="box"><h3>Questions</h3>${qs.map((q,i)=>`<div class="f"><span class="flab" style="color:var(--ink);font-size:15px">${esc(q)}</span><textarea class="in" data-gq="${i}" style="min-height:60px"></textarea><div class="row end" style="margin-top:4px"><button class="btn sm" data-a="gq" data-id="${e.id}" data-i="${i}">Add to page</button></div></div>`).join('')||'<p class="note">You\'ve answered all the questions for this kind.</p>'}</div>
 ${chatHTML(e)}</div>`;
 VIEW.guide.qs=qs;afterChat();
}
ACT.gsum=el=>{const e=W().entries[el.dataset.id];const v=$('gSum').value.trim();if(!v)return;saveVersion(e);e.summary=v;e.updated=now();save();route();toast('Saved')};
ACT.gfield=el=>{const e=W().entries[el.dataset.id];const v=document.querySelector(`[data-gf="${CSS.escape(el.dataset.f)}"]`).value.trim();if(!v)return;saveVersion(e);const before=JSON.parse(JSON.stringify(e));e.fields[el.dataset.f]=v;e.updated=now();ripple(e,before);save();route();toast('Saved')};
ACT.gq=el=>{const e=W().entries[el.dataset.id];const q=VIEW.guide.qs[+el.dataset.i];const v=document.querySelector(`[data-gq="${el.dataset.i}"]`).value.trim();if(!v)return;saveVersion(e);const ow=words(e.body);e.body=(e.body.trim()?e.body.trim()+'\n\n':'')+'## '+q+'\n'+v;addWords(words(e.body)-ow);e.updated=now();save();route();toast('Added to '+e.title)};

/* ---------- Claude chat ---------- */
const AI_KEY='storyBible.ai';
const AI_MODELS=[['claude-sonnet-5-5','Sonnet 5.5 (balanced)'],['claude-haiku-5-5','Haiku 5.5 (fastest, cheapest)'],['claude-opus-5-5','Opus 5.5 (deepest)']];
const aiCfg=()=>{try{return JSON.parse(localStorage.getItem(AI_KEY)||'{}')}catch(e){return{}}};
const chatKey=()=>'storyBible.chat.'+S.current;
function chatLog(){try{return JSON.parse(localStorage.getItem(chatKey())||'[]')}catch(e){return[]}}
function setChatLog(l){try{localStorage.setItem(chatKey(),JSON.stringify(l.slice(-60)))}catch(e){}}
let AIBUSY=false,CHAT_FOCUS=null;
function chatHTML(focus){
 CHAT_FOCUS=focus?focus.id:null;const c=aiCfg();
 if(!c.key)return `<div class="box sec"><h3>${icon('spark2',18,'#7ee0c3')} Ask Claude</h3><p class="note" style="margin:0 0 10px">Chat with Claude about your world. It reads your entries, asks you questions, spots gaps and contradictions, and suggests new entries and details you can add with one tap. It needs a Claude API key from the Anthropic Console. API use is billed separately from a Claude subscription, usually a few cents per conversation.</p>
  <p class="note" style="margin:0 0 10px">Get a key at <a href="https://console.anthropic.com/settings/keys">console.anthropic.com</a> (sign in, add billing, create a key), then paste it here. It stays on this device and is never synced or backed up.</p>
  <div class="row" style="flex-wrap:nowrap"><input class="in" id="aiKey" type="password" placeholder="sk-ant-…" autocomplete="off"><button class="btn pri" data-a="aikey">Save</button></div></div>`;
 const log=chatLog().filter(m=>!focus||m.focus===focus.id||!m.focus);
 const quick=focus?[`What's missing from ${focus.title}?`,`Interview me about ${focus.title}, one question at a time.`,`Give me three surprising ideas for ${focus.title} that fit my world.`,`Does anything about ${focus.title} contradict the rest of my world?`]:['What are the biggest gaps in my world?','Interview me to fill in my world, one question at a time.','Find contradictions or loose threads in my world.','Suggest three story hooks that use what I already have.'];
 return `<div class="box sec"><div class="row"><h3 class="grow" style="margin:0">${icon('spark2',18,'#7ee0c3')} Ask Claude${focus?' about '+esc(focus.title):''}</h3><button class="btn sm ghost" data-a="aisettings">Settings</button>${log.length?'<button class="btn sm ghost" data-a="aiclear">Clear</button>':''}</div>
 <div class="chat" id="chat">${log.map((m,i)=>msgHTML(m,i)).join('')}${AIBUSY?'<div class="msg a note">Thinking…</div>':''}</div>
 ${log.length?'':`<div class="chips wrapc">${quick.map(q=>`<button class="chip" data-a="aiquick" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`}
 <div class="row" style="flex-wrap:nowrap;margin-top:8px"><textarea class="in" id="aiIn" style="min-height:52px;height:52px" placeholder="Ask about your world…"></textarea><button class="btn pri" data-a="aisend"${AIBUSY?' disabled':''}>Send</button></div></div>`;
}
function msgHTML(m,i){
 if(m.role==='user')return `<div class="msg u">${esc(m.text)}</div>`;
 return `<div class="msg a">${md(m.text||'')}${(m.sugg||[]).map((s,j)=>suggHTML(s,i,j)).join('')}${m.err?`<p style="color:var(--warn)">${esc(m.err)}</p>`:''}</div>`;
}
function suggHTML(s,i,j){
 const a=s.input||{};let head='',body='';
 if(s.name==='suggest_new_entry'){head=`New ${esc(a.kind||'entry')}: <b>${esc(a.title)}</b>`;body=`${a.summary?`<div>${esc(a.summary)}</div>`:''}${Object.entries(a.fields||{}).map(([k,v])=>`<div class="note">${esc(k)}: ${esc(v)}</div>`).join('')}${a.body?`<div class="note">${esc(plain(a.body).slice(0,220))}${a.body.length>220?'…':''}</div>`:''}`}
 else if(s.name==='suggest_changes'){head=`Add to <b>${esc(a.title)}</b>`;body=`${a.summary?`<div class="note">Summary: ${esc(a.summary)}</div>`:''}${Object.entries(a.fields||{}).map(([k,v])=>`<div class="note">${esc(k)}: ${esc(v)}</div>`).join('')}${a.add_to_page?`<div class="note">${esc(plain(a.add_to_page).slice(0,260))}</div>`:''}`}
 else if(s.name==='suggest_relationship'){head=`Relationship: <b>${esc(a.from)}</b> · ${esc(a.label)} · <b>${esc(a.to)}</b>`}
 else if(s.name==='suggest_secret'){head=`Secret about <b>${esc(a.about)}</b>`;body=`<div>${esc(a.text)}</div>${(a.known_by||[]).length?`<div class="note">Known by ${esc(a.known_by.join(', '))}</div>`:''}`}
 return `<div class="sugg${s.done?' done':''}"><div>${head}</div>${body}<div class="row end" style="margin-top:6px">${s.done?`<span class="note">${s.done==='applied'?'Added ✓':'Dismissed'}</span>`:`<button class="btn sm ghost" data-a="aidismiss" data-i="${i}" data-j="${j}">No thanks</button><button class="btn sm pri" data-a="aiapply" data-i="${i}" data-j="${j}">Add it</button>`}</div></div>`;
}
function afterChat(){const c=$('chat');if(c)c.lastElementChild&&c.lastElementChild.scrollIntoView({block:'nearest'});const i=$('aiIn');if(i)i.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();ACT.aisend()}}}
ACT.aikey=()=>{const k=$('aiKey').value.trim();if(!k)return;try{localStorage.setItem(AI_KEY,JSON.stringify({...aiCfg(),key:k,model:aiCfg().model||AI_MODELS[0][0]}))}catch(e){}route()};
ACT.aisettings=()=>{const c=aiCfg();dialog(`<h3>Claude settings</h3><label class="f"><span>Model</span><select class="in" id="aiM">${AI_MODELS.map(([v,l])=>`<option value="${v}"${c.model===v?' selected':''}>${l}</option>`).join('')}</select></label><div class="row end"><button class="btn ghost danger" id="aiForget">Remove key</button><span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="aiOk">Save</button></div>`);
 $('aiOk').onclick=()=>{try{localStorage.setItem(AI_KEY,JSON.stringify({...c,model:$('aiM').value}))}catch(e){}closeDlg()};$('aiForget').onclick=()=>{try{localStorage.removeItem(AI_KEY)}catch(e){}closeDlg();route()}};
ACT.aiclear=()=>{setChatLog(chatLog().filter(m=>CHAT_FOCUS&&m.focus!==CHAT_FOCUS));route()};
ACT.aiquick=el=>{$('aiIn').value=el.dataset.q;ACT.aisend()};
ACT.aidismiss=el=>{const l=chatLog();const vis=visibleIdx();const m=l[vis[+el.dataset.i]];m.sugg[+el.dataset.j].done='dismissed';setChatLog(l);route()};
ACT.aiapply=el=>{const l=chatLog();const vis=visibleIdx();const m=l[vis[+el.dataset.i]];const s=m.sugg[+el.dataset.j];const msg=applySuggestion(s);if(msg){s.done='applied';setChatLog(l);save();route();toast(msg)}};
function visibleIdx(){const l=chatLog();const out=[];l.forEach((m,i)=>{if(!CHAT_FOCUS||m.focus===CHAT_FOCUS||!m.focus)out.push(i)});return out}
function kindFromName(n){const ks=kinds();const t=norm(n);for(const [k,v] of Object.entries(ks))if(k===t||norm(v.label)===t||norm(v.plural)===t)return k;for(const [k,v] of Object.entries(ks))if(t.includes(norm(v.label)))return k;return 'note'}
function applySuggestion(s){
 const a=s.input||{};const w=W();
 if(s.name==='suggest_new_entry'||(s.name==='suggest_changes'&&!byTitle(a.title))){
  if(!a.title)return null;const ex=byTitle(a.title);if(ex&&s.name==='suggest_new_entry')return applySuggestion({name:'suggest_changes',input:{title:a.title,fields:a.fields,add_to_page:a.body,summary:ex.summary?'':a.summary}});
  const id=uid();const type=kindFromName(a.kind||'note');w.entries[id]={id,type,title:a.title.trim(),summary:a.summary||'',fields:a.fields||{},body:a.body||a.add_to_page||'',tags:['from-claude'],rels:[],imgs:[],secrets:[],accounts:[],titles:[],pop:[],created:now(),updated:now(),...(type==='story'?{chapters:[],arcs:{}}:{})};return 'Created '+a.title}
 if(s.name==='suggest_changes'){const e=byTitle(a.title);if(!e)return null;saveVersion(e);const before=JSON.parse(JSON.stringify(e));for(const [k,v] of Object.entries(a.fields||{}))if(String(v).trim())e.fields[k]=v;if(a.summary)e.summary=a.summary;if(a.add_to_page)e.body=(e.body.trim()?e.body.trim()+'\n\n':'')+a.add_to_page;e.updated=now();ripple(e,before);return 'Updated '+e.title}
 if(s.name==='suggest_relationship'){const f=byTitle(a.from),t=byTitle(a.to);if(!f||!t){toast('Both entries need to exist first.');return null}saveVersion(f);f.rels.push({to:t.id,label:a.label||''});f.updated=now();return 'Linked '+f.title+' and '+t.title}
 if(s.name==='suggest_secret'){const e=byTitle(a.about);if(!e){toast('“'+a.about+'” doesn\'t exist yet.');return null}saveVersion(e);e.secrets=e.secrets||[];e.secrets.push({id:uid(),text:a.text,knownBy:(a.known_by||[]).map(byTitle).filter(Boolean).map(x=>x.id)});e.updated=now();return 'Added a secret to '+e.title}
 return null;
}
const AI_TOOLS=[
 {name:'suggest_new_entry',description:'Suggest a new wiki entry. The user sees it as a card and can add it with one tap. Use [[Name]] to link existing entries in summary, fields and body.',input_schema:{type:'object',properties:{kind:{type:'string',description:'One of the world\'s entry kinds, e.g. Character, Place, Faction, Event, or a custom kind'},title:{type:'string'},summary:{type:'string',description:'One sentence'},fields:{type:'object',description:'Field name to value, using the kind\'s field names. Dates use the world\'s calendar.',additionalProperties:{type:'string'}},body:{type:'string',description:'The page, in simple markdown (## headings, - lists)'}},required:['kind','title','summary']}},
 {name:'suggest_changes',description:'Suggest filling in fields or adding text to an existing entry. Only include what is new; text is appended to the page.',input_schema:{type:'object',properties:{title:{type:'string',description:'Exact title of the existing entry'},summary:{type:'string'},fields:{type:'object',additionalProperties:{type:'string'}},add_to_page:{type:'string'}},required:['title']}},
 {name:'suggest_relationship',description:'Suggest a relationship between two existing entries, like "enemy of" or "lives in".',input_schema:{type:'object',properties:{from:{type:'string'},label:{type:'string'},to:{type:'string'}},required:['from','label','to']}},
 {name:'suggest_secret',description:'Suggest a hidden truth about an existing entry, and which characters know it.',input_schema:{type:'object',properties:{about:{type:'string'},text:{type:'string'},known_by:{type:'array',items:{type:'string'}}},required:['about','text']}}
];
function worldContext(focusId){
 const w=W();const ks=kinds();const out=[];
 out.push(`# World: ${w.name}\n${w.desc||''}`);
 const f=FOUNDATIONS.filter(q=>(w.found[q[0]]||'').trim()).map(([k,q])=>`- ${q} ${w.found[k].trim()}`);if(f.length)out.push('## Foundations\n'+f.join('\n'));
 out.push('## Entry kinds and their fields\n'+Object.entries(ks).map(([k,v])=>`- ${v.label}: ${v.fields.join(', ')||'(no fields)'}`).join('\n'));
 if(w.cal.eras.length)out.push('## Calendar\nEras: '+w.cal.eras.map(e=>`${e.name} (${e.abbr}, starts ${e.start}, counts ${e.dir<0?'backward':'forward'})`).join('; ')+(w.cal.months.length?'\nMonths: '+w.cal.months.map(m=>m.name+' '+m.days).join(', '):'')+(w.cal.now?'\nStory now: '+w.cal.now:''));
 const h=worldHealth();out.push('## Coverage\n'+h.pillars.map(p=>`- ${p.name}: ${p.score}% (${p.n} entries)`).join('\n'));
 const all=entries().slice().sort((a,b)=>(b.id===focusId)-(a.id===focusId)||b.updated-a.updated);let budget=70000;const lines=[];
 for(const e of all){const rels=(e.rels||[]).filter(r=>w.entries[r.to]).map(r=>`${r.label} ${w.entries[r.to].title}`);
  let t=`### ${e.title} (${K(e.type).label})${e.parent&&w.entries[e.parent]?' inside '+w.entries[e.parent].title:''}\n${e.summary||''}\n${Object.entries(e.fields||{}).map(([k,v])=>k+': '+v).join('\n')}${rels.length?'\nRelationships: '+rels.join('; '):''}${(e.secrets||[]).length?'\nSecrets: '+e.secrets.map(s=>s.text).join(' | '):''}\n${e.body.slice(0,e.id===focusId?6000:700)}`;
  if(e.type==='story')t+=`\nChapters: ${(e.chapters||[]).map(c=>c.title+' ('+c.scenes.map(s=>s.title).join(', ')+')').join('; ')}`;
  if(budget-t.length<0){lines.push(`### ${e.title} (${K(e.type).label}) ${e.summary||''}`);budget-=80;continue}budget-=t.length;lines.push(t)}
 out.push('## Entries\n'+lines.join('\n\n'));
 return out.join('\n\n');
}
ACT.aisend=async()=>{
 const inp=$('aiIn');const text=(inp&&inp.value.trim())||'';if(!text||AIBUSY)return;const c=aiCfg();if(!c.key)return;
 const log=chatLog();log.push({role:'user',text,focus:CHAT_FOCUS});setChatLog(log);AIBUSY=true;route();
 const focus=CHAT_FOCUS&&W().entries[CHAT_FOCUS];
 const system=`You are the world guide inside Story Bible, an app where a writer builds a fictional world (a wiki of characters, places, factions, events, lore and more) to write stories in.
Your job: help them find where the world is thin, ask good questions, and suggest concrete, specific additions that fit what already exists. Respect established facts; if you notice a contradiction, point it out rather than silently picking a side. Keep the writer in charge: it's their world.
When you have something they could add, call the suggestion tools (they appear as cards the writer can accept with one tap) instead of only describing it. Suggest at most 3 cards per reply unless asked for more. Use [[Exact Title]] to reference existing entries. Use the world's own entry kinds, field names and calendar.
When interviewing, ask one or two questions at a time. Keep replies short and friendly; use simple markdown.${focus?`\nThe writer is currently looking at the entry “${focus.title}”.`:''}

${worldContext(CHAT_FOCUS)}`;
 const msgs=[];for(const m of chatLog().filter(m=>!CHAT_FOCUS||m.focus===CHAT_FOCUS||!m.focus).slice(-20)){const t=m.role==='user'?m.text:((m.text||'')+((m.sugg||[]).length?'\n\n(Suggested: '+m.sugg.map(s=>s.name.replace('suggest_','')+' '+(s.input.title||s.input.about||s.input.from||'')+(s.done?' ['+s.done+']':'')).join('; ')+')':''));if(!t.trim())continue;if(msgs.length&&msgs[msgs.length-1].role===m.role)msgs[msgs.length-1].content+='\n\n'+t;else msgs.push({role:m.role==='user'?'user':'assistant',content:t})}
 while(msgs.length&&msgs[0].role!=='user')msgs.shift();
 const reply={role:'assistant',text:'',sugg:[],focus:CHAT_FOCUS};
 try{
  let conv=msgs.slice();
  for(let round=0;round<3;round++){
   const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':c.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true','content-type':'application/json'},body:JSON.stringify({model:c.model||AI_MODELS[0][0],max_tokens:2500,system,tools:AI_TOOLS,messages:conv})});
   const d=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(r.status===401?'Claude did not accept the API key. Check it in Settings.':r.status===429?'Too many requests right now. Wait a moment and try again.':((d.error&&d.error.message)||'Claude answered '+r.status));
   const blocks=d.content||[];reply.text+=(reply.text&&blocks.some(b=>b.type==='text'&&b.text.trim())?'\n\n':'')+blocks.filter(b=>b.type==='text').map(b=>b.text).join('\n');
   const tools=blocks.filter(b=>b.type==='tool_use');for(const t of tools)reply.sugg.push({name:t.name,input:t.input||{}});
   if(d.stop_reason!=='tool_use'||!tools.length)break;
   conv=conv.concat([{role:'assistant',content:blocks},{role:'user',content:tools.map(t=>({type:'tool_result',tool_use_id:t.id,content:'Shown to the writer as a card they can accept.'}))}]);
  }
 }catch(e){reply.err=String(e.message||e)+(String(e.message||'').includes('fetch')?' (Check your internet connection.)':'')}
 const l2=chatLog();l2.push(reply);setChatLog(l2);AIBUSY=false;if(['guide'].includes(parse().v))route();
};

/* ---------- generators ---------- */
const GEN={size:[['Hamlet',40,150],['Village',150,900],['Town',900,6000],['City',6000,60000],['Great city',60000,400000]],
 known:['its fish market','a cursed bell tower','the best ale on the coast','a sacred spring','strange lights at night','its bridges','a famous duel','its library','a monastery on the cliffs','an annual race','its glassmakers','smugglers'],
 problem:['the well has gone bitter','a gang has taken the docks','the harvest failed','children keep vanishing','two families are feuding','a plague of rats','the ruler is dying with no heir','a monster has been sighted','taxes doubled overnight','the old shrine was robbed','strangers are buying up land','the river is changing course'],
 roles:['innkeeper','priest','smith','healer','guard captain','merchant','fisher','scholar','thief','bard','widow who knows everything','retired soldier','herbalist','ferryman'],
 trait:['curious','bitter','generous','paranoid','charming','stubborn','cowardly but kind','ambitious','grieving','reckless','pious','sarcastic'],
 want:['to be forgiven','to get rich','revenge','to find a lost sibling','to escape this place','respect','to protect their family','the truth about their past','power','love','to finish their life\'s work','to be left alone'],
 flaw:['lies easily','drinks too much','trusts the wrong people','can\'t admit mistakes','is a coward under pressure','holds grudges','is greedy','is cruel when afraid','gambles','can\'t keep a secret'],
 secret:['is in debt to dangerous people','was once a criminal','is not who they claim to be','knows where the treasure is buried','betrayed a friend','is secretly noble-born','has a forbidden gift','is an informant','killed someone','is in love with an enemy'],
 look:['a scar across one eyebrow','ink-stained fingers','a voice like gravel','always smells of smoke','mismatched eyes','dresses far too well','a missing tooth','an old military coat','braided silver hair','a nervous laugh']};
const genUi={tab:'place',culture:'',res:null};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function genStyle(){const e=W().entries[genUi.culture];return e&&e.nameStyle?e.nameStyle:null}
function makeSettlement(){
 const st=genStyle();const name=namesFor(st&&st.startsWith('lang:')?st:'place',1)[0]||'Ashford';const [size,lo,hi]=pick(GEN.size);const pop=Math.round((lo+Math.random()*(hi-lo))/10)*10;
 const factions=entries().filter(e=>e.type==='faction');const ruler=factions.length&&Math.random()<.6?'[['+pick(factions).title+']]':pick(['an elected council','a hereditary lord','the temple','a merchant family','nobody, officially']);
 const ppl=namesFor(st||'coastal',3).map((n,i)=>`- ${n}, the ${GEN.roles[(Math.random()*GEN.roles.length)|0]} (${pick(GEN.trait)})`);
 const rumorTable=W().tables.find(t=>/rumou?r/i.test(t.name));const rumor=rumorTable?rollTable(rumorTable):pick(['Someone saw the dead walking on the shore.','The lord has a second family.','There is treasure under the old mill.','A stranger paid in gold that was older than the kingdom.']);
 const region=W().entries[genUi.culture];
 return{type:'place',title:name,summary:`A ${size.toLowerCase()} known for ${pick(GEN.known)}.`,fields:{Kind:size,Population:pop.toLocaleString(),Ruler:ruler,...(region?{Region:'[['+region.title+']]'}:{})},body:`## Trouble\nRight now ${pick(GEN.problem)}.\n\n## Notable people\n${ppl.join('\n')}\n\n## Rumor\n${rumor}`,parent:region&&region.type==='place'?region.id:''};
}
function makeCharacter(){
 const st=genStyle();const name=namesFor(st||'coastal',1)[0]||'Mara';const cult=W().entries[genUi.culture];
 return{type:'character',title:name,summary:`A ${pick(GEN.trait)} ${pick(GEN.roles)} who wants ${pick(GEN.want)}.`,fields:{Role:pick(GEN.roles).replace(/^./,c=>c.toUpperCase()),Appearance:pick(GEN.look),...(cult?{Affiliation:'[['+cult.title+']]'}:{})},body:`## Wants\n${pick(GEN.want).replace(/^./,c=>c.toUpperCase())}.\n\n## Flaw\n${pick(GEN.flaw).replace(/^./,c=>c.toUpperCase())}.`,secret:pick(GEN.secret)};
}
function rollTable(t,depth){depth=depth||0;const rows=(t.rows||[]).filter(Boolean);if(!rows.length)return'';let r=pick(rows);if(depth<4)r=r.replace(/\{([^}]+)\}/g,(m,n)=>{const o=W().tables.find(x=>norm(x.name)===norm(n));return o?rollTable(o,depth+1):m});return r}
VIEW.gen=function(){
 const styled=entries().filter(e=>e.nameStyle||e.type==='culture'||norm(K(e.type).label)==='culture'||e.type==='faction'||(e.type==='place'&&childrenOf(e.id).length));
 if(!genUi.res&&genUi.tab!=='tables')genUi.res=genUi.tab==='place'?makeSettlement():makeCharacter();
 const r=genUi.res;
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="guide">‹ Guide</button><h2 class="v">Generators</h2><p class="lead">Quick starting points built from your own world: names come from your cultures' name styles, rulers from your factions, rumors from your own tables.</p>
 <div class="subtabs"><button class="chip${genUi.tab==='place'?' on':''}" data-a="gtab" data-k="place">Settlement</button><button class="chip${genUi.tab==='character'?' on':''}" data-a="gtab" data-k="character">Character</button><button class="chip${genUi.tab==='tables'?' on':''}" data-a="gtab" data-k="tables">Your tables</button></div>
 ${genUi.tab==='tables'?tablesHTML():`
 <label class="f" style="max-width:360px"><span>From which culture, faction or region?</span><select class="in" id="gCult"><option value="">Anywhere</option>${styled.map(e=>`<option value="${e.id}"${genUi.culture===e.id?' selected':''}>${esc(e.title)}${e.nameStyle?' (has a name style)':''}</option>`).join('')}</select></label>
 <div class="box"><div class="art-head">${kindBox(r.type,44)}<div class="grow"><h3 style="font-size:22px;margin:0">${esc(r.title)}</h3><p class="note" style="margin:2px 0 0">${inline(r.summary)}</p></div></div>
 <dl class="facts">${Object.entries(r.fields).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${inline(v)}</dd></div>`).join('')}</dl><div class="body" style="font-size:16px">${md(r.body)}${r.secret?`<p class="note">${icon('lock',14,'#ffd166')} Secret: ${esc(r.secret)}</p>`:''}</div></div>
 <div class="row"><button class="btn pri" data-a="groll">Roll again</button><button class="btn" data-a="gsave"${byTitle(r.title)?' disabled':''}>Add to my world</button><button class="btn ghost" data-a="gname">New name</button></div>`}</div>`;
 if($('gCult'))$('gCult').onchange=ev=>{genUi.culture=ev.target.value;genUi.res=null;route()};
};
ACT.gtab=el=>{genUi.tab=el.dataset.k;genUi.res=null;route()};
ACT.groll=()=>{genUi.res=null;route()};
ACT.gname=()=>{const st=genStyle();genUi.res.title=namesFor(genUi.tab==='place'?(st&&st.startsWith('lang:')?st:'place'):(st||'coastal'),1)[0]||genUi.res.title;route()};
ACT.gsave=()=>{const r=genUi.res;const id=uid();W().entries[id]={id,type:r.type,title:r.title,summary:r.summary,fields:r.fields,body:r.body,tags:['generated'],rels:[],imgs:[],secrets:r.secret?[{id:uid(),text:r.secret,knownBy:[id]}]:[],accounts:[],titles:[],pop:[],parent:r.parent||'',created:now(),updated:now()};save();genUi.res=null;go('e/'+id);toast('Added '+r.title)};
function tablesHTML(){
 const ts=W().tables;
 return `<p class="note">Make your own roll tables: one result per line. Put another table's name in curly brackets, like {Weather}, to roll on it inside a result.</p>
 ${ts.map(t=>`<div class="box"><div class="row"><h3 class="grow" style="margin:0">${esc(t.name)}</h3><span class="note">${plural((t.rows||[]).length,'row')}</span><button class="btn sm" data-a="troll" data-id="${t.id}">Roll</button><button class="btn sm ghost" data-a="tedit" data-id="${t.id}">Edit</button></div><p id="tr-${t.id}" style="margin:8px 0 0;font:500 18px/1.4 var(--sans)"></p></div>`).join('')}
 <div class="row"><button class="btn pri" data-a="tedit" data-id="">+ New table</button>${ts.length?'':'<button class="btn ghost" data-a="texample">Add example tables</button>'}</div>`;
}
ACT.troll=el=>{const t=W().tables.find(x=>x.id===el.dataset.id);$('tr-'+t.id).innerHTML=inline(rollTable(t))||'<span class="note">This table is empty.</span>'};
ACT.tedit=el=>{const t=W().tables.find(x=>x.id===el.dataset.id);
 dialog(`<h3>${t?'Edit table':'New table'}</h3><label class="f"><span>Name</span><input class="in" id="tN" value="${esc(t?t.name:'')}" placeholder="Tavern names"></label><label class="f"><span>Results, one per line</span><textarea class="in" id="tR" style="min-height:180px">${esc(t?(t.rows||[]).join('\n'):'')}</textarea></label>
 <div class="row end">${t?'<button class="btn ghost danger" id="tD">Delete</button><span class="spacer"></span>':''}<button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="tOk">Save</button></div>`);
 $('tOk').onclick=()=>{const name=$('tN').value.trim()||'Table';const rows=$('tR').value.split('\n').map(x=>x.trim()).filter(Boolean);if(t){t.name=name;t.rows=rows}else W().tables.push({id:uid(),name,rows});touch();save();closeDlg();route()};
 if($('tD'))$('tD').onclick=()=>{W().tables=W().tables.filter(x=>x!==t);touch();save();closeDlg();route()}};
ACT.texample=()=>{W().tables.push({id:uid(),name:'Weather',rows:['thick fog','a cold, clear morning','driving rain','a storm rolling in','muggy heat','snow on the wind']},{id:uid(),name:'Rumors',rows:['They say the old lighthouse keeper still walks the stairs.','Someone is paying in coins from a kingdom that no longer exists.','The guild is hiring sellswords, quietly.','There was {Weather} the night the ship vanished.']},{id:uid(),name:'Tavern names',rows:['The Drowned Lantern','The Gull and Anchor','The Last Promise','The Salted Crown','The Crooked Oar']});touch();save();route()};
