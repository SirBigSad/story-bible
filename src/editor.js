'use strict';
/* editor.js: the smart text editor used for entry pages and scenes.
   Toolbar formatting, [[ link suggestions, list continuation, undo/redo, find & replace,
   preview, focus mode, outline headings, unlinked-mention linking, word count. */

const OUTLINES={character:['Appearance','Personality','History','Wants and fears','Secrets'],place:['Look and feel','History','Who lives here','Secrets'],faction:['Purpose','History','How it works','Methods','Secrets'],creature:['Description','Behaviour','In stories and lore'],item:['Description','History','Powers and costs'],lore:['Overview','How it works','History','Who knows'],event:['Before','What happened','After','Who remembers it'],story:['Premise','Characters','Beginning','Middle','End'],scene:['Goal','Conflict','Turn','Outcome']};
const ED={ta:null,undo:[],redo:[],snapT:0,opts:{}};

function editorHTML(id,val,ph,opts){
 opts=opts||{};
 const b=(cmd,label,title)=>`<button type="button" data-a="ed" data-cmd="${cmd}" title="${title}" aria-label="${title}">${label}</button>`;
 return `<div class="sme" id="${id}-wrap">
 <div class="toolbar">${b('link','[[ ]]','Link to an entry')}${b('h','H','Heading')}${b('b','<b>B</b>','Bold')}${b('i','<i>I</i>','Italic')}${b('list','•','Bullet list')}${b('quote','“','Quote')}${opts.scene?b('break','⁂','Scene break'):''}<span class="sep"></span>${b('undo','↶','Undo')}${b('redo','↷','Redo')}${b('find',icon('search',18),'Find and replace')}${b('outline','≡','Insert outline headings')}${b('prompt','?','A question to answer')}${b('preview','👁︎','Preview')}${b('focus','⛶','Focus mode')}</div>
 <div class="findbar" hidden><input class="in" id="fFind" placeholder="Find"><input class="in" id="fRep" placeholder="Replace with"><div class="row"><button type="button" class="btn sm" data-a="ed" data-cmd="fnext">Next</button><button type="button" class="btn sm" data-a="ed" data-cmd="frep">Replace</button><button type="button" class="btn sm" data-a="ed" data-cmd="fall">Replace all</button><span class="note" id="fCount"></span></div></div>
 <textarea class="in sme-ta" id="${id}" placeholder="${esc(ph||'')}" spellcheck="true">${esc(val)}</textarea>
 <div class="sme-prev body" hidden></div>
 <div class="suggest" id="sugg"></div>
 <div class="sme-foot"><span class="wc"></span><span class="saved"></span><span class="mentions"></span></div></div>`;
}
function mountEditor(id,opts){
 const ta=$(id);ED.ta=ta;ED.undo=[];ED.redo=[];ED.opts=opts||{};ED.last=ta.value;
 ta.addEventListener('input',edInput);
 ta.addEventListener('keydown',edKey);
 ta.addEventListener('click',()=>edSuggest());
 ta.addEventListener('keyup',e=>{if(e.key.startsWith('Arrow'))edSuggest()});
 edFoot();
}
function edWrap(){return ED.ta&&ED.ta.closest('.sme')}
function snap(){const t=ED.ta;if(!t)return;const top=ED.undo[ED.undo.length-1];if(top&&top.v===t.value)return;ED.undo.push({v:t.value,s:t.selectionStart,e:t.selectionEnd});if(ED.undo.length>200)ED.undo.shift()}
function edSet(v,s,e){const t=ED.ta;snap();ED.redo=[];t.value=v;t.focus();t.setSelectionRange(s,e??s);edChanged()}
function edChanged(){ED.last=ED.ta.value;edFoot();edSuggest();ED.opts.onChange&&ED.opts.onChange(ED.ta.value)}
function edInput(ev){
 const t=ED.ta;
 /* typing [[ closes it for you */
 if(ev.inputType==='insertText'&&ev.data==='['){const p=t.selectionStart;if(t.value.slice(p-2,p)==='[['&&t.value.slice(p,p+2)!==']]'){t.value=t.value.slice(0,p)+']]'+t.value.slice(p);t.setSelectionRange(p,p)}}
 clearTimeout(ED.snapT);
 if(!ED.pending){ED.undo.push({v:ED.last,s:t.selectionStart,e:t.selectionStart});ED.pending=true}
 ED.snapT=setTimeout(()=>{ED.pending=false},700);
 ED.redo=[];edChanged();
}
function edKey(ev){
 const t=ED.ta;
 if((ev.ctrlKey||ev.metaKey)&&!ev.shiftKey&&ev.key==='z'){ev.preventDefault();edCmd('undo');return}
 if((ev.ctrlKey||ev.metaKey)&&(ev.key==='y'||(ev.shiftKey&&ev.key.toLowerCase()==='z'))){ev.preventDefault();edCmd('redo');return}
 if((ev.ctrlKey||ev.metaKey)&&ev.key==='b'){ev.preventDefault();edCmd('b');return}
 if((ev.ctrlKey||ev.metaKey)&&ev.key==='i'){ev.preventDefault();edCmd('i');return}
 if((ev.ctrlKey||ev.metaKey)&&ev.key==='f'){ev.preventDefault();edCmd('find');return}
 if(ev.key==='Escape'&&document.body.classList.contains('focus')){edCmd('focus');return}
 if(ev.key==='Enter'&&!ev.shiftKey&&t.selectionStart===t.selectionEnd){
  const p=t.selectionStart,v=t.value,ls=v.lastIndexOf('\n',p-1)+1,line=v.slice(ls,p);
  const m=line.match(/^(\s*)([-*]|(\d+)[.)]|>)\s(.*)$/);
  if(m){ev.preventDefault();
   if(!m[4].trim()){edSet(v.slice(0,ls)+v.slice(p),ls);return}
   const mark=m[3]?(+m[3]+1)+m[2].slice(-1):m[2];const ins='\n'+m[1]+mark+' ';edSet(v.slice(0,p)+ins+v.slice(p),p+ins.length);}
 }
}
function wrapSel(a,b,ph){const t=ED.ta,s=t.selectionStart,e=t.selectionEnd,v=t.value,sel=v.slice(s,e)||ph||'';edSet(v.slice(0,s)+a+sel+b+v.slice(e),s+a.length,s+a.length+sel.length)}
function prefixLine(pre){const t=ED.ta,v=t.value,s=t.selectionStart,e=t.selectionEnd,ls=v.lastIndexOf('\n',s-1)+1;let le=v.indexOf('\n',e);if(le<0)le=v.length;
 const block=v.slice(ls,le).split('\n').map(l=>l.startsWith(pre)?l.slice(pre.length):pre+l).join('\n');edSet(v.slice(0,ls)+block+v.slice(le),ls+block.length)}
function edCmd(cmd){
 const t=ED.ta;if(!t)return;const w=edWrap();
 switch(cmd){
  case'link':wrapSel('[[',']]','');break;
  case'h':prefixLine('## ');break;
  case'b':wrapSel('**','**','bold');break;
  case'i':wrapSel('*','*','italic');break;
  case'list':prefixLine('- ');break;
  case'quote':prefixLine('> ');break;
  case'break':{const p=t.selectionStart,v=t.value;const ins=(p&&v[p-1]!=='\n'?'\n':'')+'\n⁂\n\n';edSet(v.slice(0,p)+ins+v.slice(p),p+ins.length);break}
  case'undo':{if(ED.pending){ED.pending=false}const u=ED.undo.pop();if(!u){toast('Nothing to undo');break}ED.redo.push({v:t.value,s:t.selectionStart,e:t.selectionEnd});t.value=u.v;t.focus();t.setSelectionRange(u.s,u.e);edChanged();break}
  case'redo':{const r=ED.redo.pop();if(!r){toast('Nothing to redo');break}ED.undo.push({v:t.value,s:t.selectionStart,e:t.selectionEnd});t.value=r.v;t.focus();t.setSelectionRange(r.s,r.e);edChanged();break}
  case'find':{const f=w.querySelector('.findbar');f.hidden=!f.hidden;w.querySelector('[data-cmd=find]').classList.toggle('on',!f.hidden);if(!f.hidden){const sel=t.value.slice(t.selectionStart,t.selectionEnd);if(sel&&sel.length<60)$('fFind').value=sel;$('fFind').focus();findCount()}break}
  case'fnext':findNext();break;
  case'frep':{const q=$('fFind').value;if(!q)break;const s=t.value.slice(t.selectionStart,t.selectionEnd);if(s.toLowerCase()===q.toLowerCase()){const st=t.selectionStart;edSet(t.value.slice(0,st)+$('fRep').value+t.value.slice(t.selectionEnd),st+$('fRep').value.length)}findNext();break}
  case'fall':{const q=$('fFind').value;if(!q)break;const re=new RegExp(escRe(q),'gi');const n=(t.value.match(re)||[]).length;if(!n){toast('No matches');break}edSet(t.value.replace(re,()=>$('fRep').value),0);toast('Replaced '+plural(n,'match','matches'));findCount();break}
  case'outline':{const k=ED.opts.kind;const hs=OUTLINES[k]||(K(k).fields.length?['Overview','History','Details']:['Overview','Details','Notes']);const p=t.selectionStart,v=t.value;const ins=(p&&v[p-1]!=='\n'?'\n\n':'')+hs.map(h=>'## '+h+'\n').join('\n')+'\n';edSet(v.slice(0,p)+ins+v.slice(p),p+hs[0].length+4+(ins.startsWith('\n')?2:0));break}
  case'preview':{const pv=w.querySelector('.sme-prev');const on=pv.hidden;pv.hidden=!on;t.hidden=on;w.querySelector('[data-cmd=preview]').classList.toggle('on',on);if(on)pv.innerHTML=md(t.value)||'<p class="note">Nothing to preview yet.</p>';break}
  case'focus':{const on=!document.body.classList.contains('focus');document.body.classList.toggle('focus',on);w.querySelector('[data-cmd=focus]').classList.toggle('on',on);t.focus();if(on)toast('Focus mode. Tap ⛶ or press Esc to leave.');break}
 }
}
ACT.ed=el=>{if(el.dataset.cmd==='prompt'){ACT.prompt();return}edCmd(el.dataset.cmd)};
function findCount(){const q=$('fFind').value;$('fCount').textContent=q?plural((ED.ta.value.match(new RegExp(escRe(q),'gi'))||[]).length,'match','matches'):''}
function findNext(){const t=ED.ta,q=$('fFind').value;if(!q)return;const v=t.value.toLowerCase(),ql=q.toLowerCase();let i=v.indexOf(ql,t.selectionEnd);if(i<0)i=v.indexOf(ql);if(i<0){toast('No matches');return}
 t.focus();t.setSelectionRange(i,i+q.length);
 /* scroll the match into view: measure with a hidden copy */
 const lh=parseFloat(getComputedStyle(t).lineHeight)||26;const lines=t.value.slice(0,i).split('\n').length;t.scrollTop=Math.max(0,(lines-3)*lh);findCount()}
document.addEventListener('input',e=>{if(e.target.id==='fFind')findCount()});
document.addEventListener('keydown',e=>{if(e.target.id==='fFind'&&e.key==='Enter'){e.preventDefault();findNext()}});

/* [[ suggestions */
function edSuggest(){
 const box=$('sugg');const t=ED.ta;if(!box||!t)return;
 const before=t.value.slice(0,t.selectionStart);const m=before.match(/\[\[([^\]\[\n|]*)$/);
 if(!m){box.innerHTML='';return}
 const q=norm(m[1]);const hits=entries().filter(e=>norm(e.title).includes(q)).sort((a,b)=>norm(a.title).indexOf(q)-norm(b.title).indexOf(q)||a.title.length-b.title.length).slice(0,8);
 box.innerHTML=hits.map(e=>`<button type="button" class="mini" data-a="pick" data-t="${esc(e.title)}"><i class="dot" style="background:${K(e.type).color}"></i>${esc(e.title)}</button>`).join('')+(q&&!hits.length?`<span class="note" style="align-self:center">“${esc(m[1])}” will be a new page</span>`:'');
}
ACT.pick=el=>{
 const t=ED.ta,title=el.dataset.t;const s=t.selectionStart,v=t.value;const before=v.slice(0,s).replace(/\[\[([^\]\[\n|]*)$/,'[['+title+']]');
 let after=v.slice(s);after=after.replace(/^[^\]\n]*\]\]/,'');
 edSet(before+after,before.length);$('sugg').innerHTML='';
};

/* word count and unlinked mentions */
function edFoot(){
 const w=edWrap();if(!w)return;const v=ED.ta.value;const n=words(v);
 w.querySelector('.wc').textContent=plural(n,'word')+(n>200?' · '+Math.max(1,Math.round(n/230))+' min read':'');
 clearTimeout(ED.mT);ED.mT=setTimeout(()=>{
  const ms=findMentions(v,ED.opts.self).slice(0,6);
  const box=w.querySelector('.mentions');if(!box)return;
  box.innerHTML=ms.length?'<span>Link:</span>'+ms.map(m=>`<button type="button" class="mini" data-a="linkm" data-t="${esc(m.title)}">${esc(m.title)} <small>×${m.n}</small></button>`).join(''):'';
 },350);
}
/* entry names that appear in the text without [[ ]] */
function findMentions(text,selfTitle){
 const masked=String(text).replace(LINK,m=>' '.repeat(m.length));const out=[];
 for(const e of entries()){if(e.title.length<3||norm(e.title)===norm(selfTitle))continue;
  const re=new RegExp('(^|[^\\w\\u00C0-\\uFFFF])'+escRe(e.title)+'(?![\\w\\u00C0-\\uFFFF])','gi');const n=(masked.match(re)||[]).length;if(n)out.push({title:e.title,n})}
 return out.sort((a,b)=>b.n-a.n||b.title.length-a.title.length);
}
ACT.linkm=el=>{
 const title=el.dataset.t,t=ED.ta,v=t.value;
 const re=new RegExp('(^|[^\\w\\u00C0-\\uFFFF])('+escRe(title)+')(?![\\w\\u00C0-\\uFFFF])','gi');
 /* only touch text outside existing links */
 let out='',last=0,n=0;for(const m of v.matchAll(LINK)){out+=v.slice(last,m.index).replace(re,(x,pre,word)=>{n++;return pre+(word===title?'[['+title+']]':'[['+title+'|'+word+']]')});out+=m[0];last=m.index+m[0].length}
 out+=v.slice(last).replace(re,(x,pre,word)=>{n++;return pre+(word===title?'[['+title+']]':'[['+title+'|'+word+']]')});
 edSet(out,t.selectionStart);toast('Linked '+plural(n,'mention'));
};
