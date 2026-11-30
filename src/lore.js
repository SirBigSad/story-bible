'use strict';
/* lore.js: family trees, places inside places, faction relations, and who knows which secrets. */

/* ---------- family trees, built from relationships ---------- */
function famLinks(){
 const parents={},spouses={},sibs={};const add=(m,a,b)=>{(m[a]=m[a]||new Set()).add(b)};
 for(const e of entries())for(const r of e.rels||[]){if(!W().entries[r.to])continue;const l=norm(r.label);
  if(/parent|father|mother/.test(l))add(parents,r.to,e.id);
  else if(/child|son of|daughter of/.test(l))add(parents,e.id,r.to);
  else if(/married|spouse|wife|husband|partner/.test(l)){add(spouses,e.id,r.to);add(spouses,r.to,e.id)}
  else if(/sibling|brother|sister|twin/.test(l)){add(sibs,e.id,r.to);add(sibs,r.to,e.id)}}
 return{parents,spouses,sibs};
}
VIEW.tree=function(r){
 const me=W().entries[r.a];if(!me)return false;const {parents,spouses,sibs}=famLinks();
 const P=id=>[...(parents[id]||[])],C=id=>entries().filter(x=>(parents[x.id]||new Set()).has(id)).map(x=>x.id),SP=id=>[...(spouses[id]||[])];
 const gens={};const put=(g,id)=>{gens[g]=gens[g]||[];if(!Object.values(gens).some(a=>a.includes(id)))gens[g].push(id)};
 put(0,me.id);
 const sib=new Set([...(sibs[me.id]||[])]);for(const p of P(me.id))for(const c of C(p))if(c!==me.id)sib.add(c);sib.forEach(s=>put(0,s));
 for(const p of P(me.id)){put(-1,p);for(const gp of P(p))put(-2,gp)}
 for(const c of C(me.id)){put(1,c);for(const gc of C(c))put(2,gc)}
 for(const s of SP(me.id))for(const c of C(s))put(1,c);
 const card=(id,isSp)=>{const e=W().entries[id];if(!e)return'';const b=e.fields&&e.fields.Born,d=e.fields&&e.fields.Died;return `<button class="tcard${id===me.id?' me':''}${isSp?' sp':''}" data-tid="${id}" data-go="tree/${id}"><b>${esc(e.title)}</b><small>${esc([b,d].filter(Boolean).join(' – ')||K(e.type).label)}</small></button>`};
 const rows=[-2,-1,0,1,2].filter(g=>gens[g]&&gens[g].length).map(g=>`<div class="gen" data-g="${g}">${gens[g].map(id=>`<div class="couple">${card(id)}${SP(id).filter(s=>!Object.values(gens).some(a=>a.includes(s))).map(s=>card(s,true)).join('')}</div>`).join('')}</div>`).join('');
 const label={'-2':'Grandparents','-1':'Parents','0':'Generation','1':'Children','2':'Grandchildren'};
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-open="${me.id}">‹ ${esc(me.title)}</button><h2 class="v">Family of ${esc(me.title)}</h2>
 <p class="lead">Built from relationships like “parent of”, “child of”, “married to” and “sibling of”. Dashed cards are spouses. Tap anyone to center the tree on them.</p>
 <div class="tree" id="tree"><svg id="treeLines" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible"></svg>${rows}</div>
 ${Object.keys(gens).length<2&&!SP(me.id).length?`<div class="empty">${icon('tree',40,'#e58a6b')}<h3>No family yet</h3>Edit ${esc(me.title)} and add relationships like “parent of” or “married to”.<br><br><button class="btn pri" data-a="edit" data-id="${me.id}">Edit ${esc(me.title)}</button></div>`:''}</div>`;
 requestAnimationFrame(()=>{const t=$('tree'),svg=$('treeLines');if(!t)return;const tr=t.getBoundingClientRect();let s='';
  const box=id=>{const el=t.querySelector(`[data-tid="${id}"]`);if(!el)return null;const r=el.getBoundingClientRect();return{x:r.left-tr.left+r.width/2+t.scrollLeft,top:r.top-tr.top,bot:r.bottom-tr.top}};
  for(const g of Object.values(gens))for(const id of g)for(const p of P(id)){const a=box(id),b=box(p);if(a&&b)s+=`<path d="M${a.x} ${a.top}C${a.x} ${a.top-18},${b.x} ${b.bot+18},${b.x} ${b.bot}" fill="none" stroke="#6e6880" stroke-width="1.5"/>`}
  svg.innerHTML=s});
};

/* ---------- places inside places ---------- */
VIEW.places=function(){
 const all=entries();const tops=all.filter(e=>(e.type==='place'||childrenOf(e.id).length)&&!W().entries[e.parent]).sort((a,b)=>a.title.localeCompare(b.title));
 const node=(e,d)=>{const kids=childrenOf(e.id);const maps=W().maps.filter(m=>m.entry===e.id);return `<div style="margin-left:${d?18:0}px;border-left:${d?'1px solid var(--line)':'0'};padding-left:${d?10:0}px"><div class="row" style="padding:4px 0">${mini(e)}${maps.map(m=>`<button class="tag" data-go="map/${m.id}">${icon('map',13)} map</button>`).join('')}${kids.length?`<span class="note">${kids.length} inside</span>`:''}</div>${kids.map(k=>node(k,d+1)).join('')}</div>`};
 mainPane.innerHTML=`${atlasTabs('places')}<p class="lead">Every place and what sits inside it. Set “Inside” when editing an entry to put a city in a kingdom, or a tavern in a city.</p>
 <div class="box">${tops.map(t=>node(t,0)).join('')||'<p class="note" style="margin:0">No places yet.</p>'}</div>`;
};

/* ---------- faction relations ---------- */
const STANCES={ally:{label:'Allies',color:'#8fd4c1',sym:'♥'},trade:{label:'Trade partners',color:'#7fb7e0',sym:'⇄'},neutral:{label:'Neutral',color:'#a9a3b6',sym:'–'},rival:{label:'Rivals',color:'#e8c46a',sym:'≠'},war:{label:'At war',color:'#e3876f',sym:'⚔'}};
const STANCE_ORDER=['','ally','trade','neutral','rival','war'];
const stanceKey=(a,b)=>[a,b].sort().join('|');
VIEW.factions=function(){
 const fs=entries().filter(e=>e.type==='faction').sort((a,b)=>a.title.localeCompare(b.title));const st=W().stances;
 mainPane.innerHTML=`${atlasTabs('factions')}<p class="lead">How every faction feels about every other. Tap a square to change it. These also show on faction pages and in the relationship web.</p>
 <div class="chips wrapc">${Object.values(STANCES).map(s=>`<span class="chip"><i style="background:${s.color}"></i>${s.sym} ${s.label}</span>`).join('')}</div>
 ${fs.length>1?`<div class="scroll" style="overflow-x:auto"><table class="grid"><tr><th></th>${fs.map(f=>`<th>${esc(f.title)}</th>`).join('')}</tr>${fs.map(a=>`<tr><th style="text-align:left">${esc(a.title)}</th>${fs.map(b=>{if(a.id===b.id)return'<td style="background:var(--panel2)"></td>';const v=st[stanceKey(a.id,b.id)]||'';const s=STANCES[v];return `<td style="background:${s?s.color+'33':'transparent'}"><button data-a="stance" data-x="${a.id}" data-y="${b.id}" title="${esc(a.title+' & '+b.title+': '+(s?s.label:'unknown'))}" style="color:${s?s.color:'var(--mute)'}">${s?s.sym:'·'}</button></td>`}).join('')}</tr>`).join('')}</table></div>`:`<div class="empty">${icon('faction',40,'#c49be6')}<h3>Needs two factions</h3>Add factions to your world to map how they get along.</div>`}</div>`;
};
ACT.stance=el=>{const k=stanceKey(el.dataset.x,el.dataset.y);const w=W();const cur=w.stances[k]||'';const nx=STANCE_ORDER[(STANCE_ORDER.indexOf(cur)+1)%STANCE_ORDER.length];if(nx)w.stances[k]=nx;else delete w.stances[k];touch();save();route()};

/* ---------- secrets: who knows what ---------- */
const secUi={who:''};
VIEW.secrets=function(){
 const all=[];for(const e of entries())for(const s of e.secrets||[])all.push({e,s});
 const people=[...new Set(all.flatMap(x=>x.s.knownBy||[]))].map(id=>W().entries[id]).filter(Boolean).sort((a,b)=>a.title.localeCompare(b.title));
 const list=secUi.who?all.filter(x=>(x.s.knownBy||[]).includes(secUi.who)):all;
 const who=W().entries[secUi.who];
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">Secrets</h2><p class="lead">Every secret in your world and who knows it. Add secrets from the editor of any entry.</p>
 <div class="chips wrapc"><button class="chip${!secUi.who?' on':''}" data-a="secwho" data-k="">Everyone</button>${people.map(p=>`<button class="chip${secUi.who===p.id?' on':''}" data-a="secwho" data-k="${p.id}"><i style="background:${K(p.type).color}"></i>${esc(p.title)}</button>`).join('')}</div>
 ${who?`<p class="note">${esc(who.title)} knows ${plural(list.length,'secret')} and doesn't know ${plural(all.length-list.length,'other')}.</p>`:''}
 <div class="box">${list.map(x=>`<div class="step">${icon('lock',18,'#e8c46a')}<div class="grow"><div>${inline(x.s.text)}</div><div class="row" style="margin-top:6px"><span class="note">About</span>${mini(x.e)}<span class="note">Known by</span>${(x.s.knownBy||[]).map(miniId).join('')||'<span class="note">nobody</span>'}</div></div></div>`).join('')||'<p class="note" style="margin:0">No secrets yet. Open any entry, tap Edit, and add one under “Secrets”.</p>'}</div></div>`;
};
ACT.secwho=el=>{secUi.who=el.dataset.k;route()};
