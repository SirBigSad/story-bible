'use strict';
/* atlas.js: the relationship web and your maps. Both use the same pan-and-zoom surface:
   drag to move, pinch or scroll to zoom, tap to pick. */

function panzoom(vp,inner,o){
 const st={x:0,y:0,z:1};o=o||{};
 const apply=()=>{inner.style.transform=`translate(${st.x}px,${st.y}px) scale(${st.z})`;inner.style.setProperty('--iz',(1/st.z).toFixed(4))};
 const local=(cx,cy)=>{const r=vp.getBoundingClientRect();return{x:(cx-r.left-st.x)/st.z,y:(cy-r.top-st.y)/st.z}};
 const zoomAt=(f,cx,cy)=>{const r=vp.getBoundingClientRect();const px=cx-r.left,py=cy-r.top;const nz=Math.min(o.max||6,Math.max(o.min||.08,st.z*f));st.x=px-(px-st.x)*nz/st.z;st.y=py-(py-st.y)*nz/st.z;st.z=nz;apply()};
 const pts=new Map();let drag=null,start=null,moved=0,pinch=null;
 vp.addEventListener('pointerdown',ev=>{
  if(ev.target.closest('.pz-tools,.sheet'))return;
  vp.setPointerCapture(ev.pointerId);pts.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
  if(pts.size===1){moved=0;start={x:ev.clientX,y:ev.clientY,sx:st.x,sy:st.y,t:ev.target};drag=o.dragStart?o.dragStart(ev.target,local(ev.clientX,ev.clientY)):null}
  else if(pts.size===2){drag=null;const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:st.z,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,sx:st.x,sy:st.y}}
 });
 vp.addEventListener('pointermove',ev=>{
  if(!pts.has(ev.pointerId))return;pts.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
  if(pinch&&pts.size>=2){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const r=vp.getBoundingClientRect();const mx=(a.x+b.x)/2-r.left,my=(a.y+b.y)/2-r.top,pmx=pinch.mx-r.left,pmy=pinch.my-r.top;
   const nz=Math.min(o.max||6,Math.max(o.min||.08,pinch.z*d/pinch.d));st.x=mx-(pmx-pinch.sx)*nz/pinch.z;st.y=my-(pmy-pinch.sy)*nz/pinch.z;st.z=nz;moved=99;apply();return}
  if(!start)return;const dx=ev.clientX-start.x,dy=ev.clientY-start.y;moved=Math.max(moved,Math.hypot(dx,dy));
  if(moved<5)return;
  if(drag){drag.move(local(ev.clientX,ev.clientY));return}
  st.x=start.sx+dx;st.y=start.sy+dy;apply();
 });
 const up=ev=>{
  if(!pts.has(ev.pointerId))return;pts.delete(ev.pointerId);
  if(pts.size===0){if(start&&moved<5&&o.onTap)o.onTap(start.t,local(ev.clientX,ev.clientY));if(drag&&moved>=5&&drag.end)drag.end();drag=null;start=null;pinch=null}
  else if(pts.size===1){pinch=null;start=null}
 };
 vp.addEventListener('pointerup',up);vp.addEventListener('pointercancel',up);
 vp.addEventListener('wheel',ev=>{ev.preventDefault();zoomAt(Math.exp(-ev.deltaY*.0015),ev.clientX,ev.clientY)},{passive:false});
 const api={st,apply,
  fit(w,h,pad){const r=vp.getBoundingClientRect();const z=Math.min((r.width-(pad||24))/w,(r.height-(pad||24))/h,o.fitMax||1.5);st.z=z;st.x=(r.width-w*z)/2;st.y=(r.height-h*z)/2;apply()},
  center(x,y,z){const r=vp.getBoundingClientRect();if(z)st.z=z;st.x=r.width/2-x*st.z;st.y=r.height/2-y*st.z;apply()},
  zoom(f){const r=vp.getBoundingClientRect();zoomAt(f,r.left+r.width/2,r.top+r.height/2)}};
 vp.querySelectorAll('[data-pz]').forEach(b=>b.onclick=()=>{const k=b.dataset.pz;if(k==='in')api.zoom(1.35);else if(k==='out')api.zoom(1/1.35);else o.onFit&&o.onFit()});
 return api;
}
const pzTools='<div class="pz-tools"><button data-pz="in" aria-label="Zoom in">+</button><button data-pz="out" aria-label="Zoom out">−</button><button data-pz="fit" aria-label="Fit" style="font-size:15px">⤢</button></div>';
const atlasTabs=on=>`<div class="subtabs"><button class="chip${on==='web'?' on':''}" data-go="web">${icon('web',16)} Relationship web</button><button class="chip${on==='maps'?' on':''}" data-go="maps">${icon('map',16)} Maps</button></div>`;

/* ---------- relationship web ---------- */
const LAYOUT={};const webUi={kinds:null,links:true,depth:1,sel:null};
VIEW.atlas=()=>VIEW.web({});
VIEW.web=function(r){
 const focus=r.a&&W().entries[r.a]?r.a:null;
 if(focus&&webUi.sel!==focus&&webUi.lastFocus!==focus){webUi.sel=focus}webUi.lastFocus=focus;
 const ks=kinds();const all=entries();
 const counts={};for(const e of all)counts[e.type]=(counts[e.type]||0)+1;
 if(!webUi.kinds)webUi.kinds=new Set(Object.keys(ks).filter(k=>k!=='note'&&k!=='story'));
 mainPane.innerHTML=`${atlasTabs('web')}
 <div class="chips">${Object.entries(ks).filter(([k])=>counts[k]).map(([k,t])=>`<button class="chip${webUi.kinds.has(k)?' on':''}" data-a="wkind" data-k="${k}"><i style="background:${t.color}"></i>${esc(t.plural)}</button>`).join('')}
 <button class="chip${webUi.links?' on':''}" data-a="wlinks">Text links</button>${focus?`<button class="chip on" data-a="wdepth">${webUi.depth===1?'Close links':'2 steps out'}</button><button class="chip" data-go="web">Show everything</button>`:''}</div>
 <div class="pz" id="wvp"><div class="hint">${focus?'Around '+esc(W().entries[focus].title):'Tap a dot to see its connections'}</div><div class="pz-in" id="win"></div>${pzTools}<div id="wsheet"></div></div>
 <p class="note">Solid lines are relationships you set in the editor; dashed lines are [[links]] in the text. Drag dots to tidy the web.</p>`;
 drawWeb(focus);
};
ACT.wkind=el=>{const k=el.dataset.k;webUi.kinds.has(k)?webUi.kinds.delete(k):webUi.kinds.add(k);route()};
ACT.wlinks=()=>{webUi.links=!webUi.links;route()};
ACT.wdepth=()=>{webUi.depth=webUi.depth===1?2:1;route()};
function webGraph(focus){
 const w=W();let nodes=entries().filter(e=>webUi.kinds.has(e.type)||e.id===focus);
 const ids=new Set(nodes.map(n=>n.id));const edges=[];const seen=new Set();
 for(const e of nodes){for(const r of e.rels||[])if(ids.has(r.to)){edges.push({a:e.id,b:r.to,label:r.label,rel:true});seen.add([e.id,r.to].sort().join('|'))}}
 if(webUi.links)for(const e of nodes)for(const n of linksIn(e)){const t=byTitle(n);if(!t||t.id===e.id||!ids.has(t.id))continue;const key=[e.id,t.id].sort().join('|');if(seen.has(key))continue;seen.add(key);edges.push({a:e.id,b:t.id,rel:false})}
 if(focus){const keep=new Set([focus]);for(let d=0;d<webUi.depth;d++){const add=[];for(const ed of edges){if(keep.has(ed.a))add.push(ed.b);if(keep.has(ed.b))add.push(ed.a)}add.forEach(x=>keep.add(x))}
  nodes=nodes.filter(n=>keep.has(n.id));const k2=new Set(nodes.map(n=>n.id));return{nodes,edges:edges.filter(e=>k2.has(e.a)&&k2.has(e.b))}}
 return{nodes,edges};
}
function layoutWeb(nodes,edges){
 const P=LAYOUT[S.current]||(LAYOUT[S.current]={});
 const sig=nodes.map(n=>n.id).sort().join(',')+'#'+edges.length;
 let fresh=0;nodes.forEach((nd,i)=>{if(!P[nd.id]){const a=i*2.39996;const r=36*Math.sqrt(i+1);P[nd.id]={x:Math.cos(a)*r,y:Math.sin(a)*r};fresh++}});
 if(P._sig===sig)return P;P._sig=sig;
 const pos=nodes.map(n=>P[n.id]);const ix=new Map(nodes.map((n,i)=>[n.id,i]));
 const E=edges.map(e=>[ix.get(e.a),ix.get(e.b)]);const n=pos.length;
 const iters=fresh?(n>250?140:320):80;
 for(let it=0;it<iters;it++){
  const t=1-it/iters;const dx=new Float64Array(n),dy=new Float64Array(n);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let x=pos[i].x-pos[j].x,y=pos[i].y-pos[j].y;let d2=x*x+y*y;if(d2<1){x=Math.random()-.5;y=Math.random()-.5;d2=1}if(d2>360000)continue;const f=2600/d2;dx[i]+=x*f;dy[i]+=y*f;dx[j]-=x*f;dy[j]-=y*f}
  for(const [a,b] of E){const x=pos[b].x-pos[a].x,y=pos[b].y-pos[a].y;const d=Math.sqrt(x*x+y*y)||1;const f=(d-120)*.05/d;dx[a]+=x*f;dy[a]+=y*f;dx[b]-=x*f;dy[b]-=y*f}
  for(let i=0;i<n;i++){dx[i]-=pos[i].x*.012;dy[i]-=pos[i].y*.012;const m=Math.hypot(dx[i],dy[i]);const lim=4+26*t;const s=m>lim?lim/m:1;pos[i].x+=dx[i]*s;pos[i].y+=dy[i]*s}
 }
 return P;
}
let WEB=null;
function drawWeb(focus){
 const {nodes,edges}=webGraph(focus);const vp=$('wvp'),inner=$('win');
 if(!nodes.length){inner.innerHTML='';$('wsheet').innerHTML=`<div class="sheet"><div class="grow"><b>Nothing to show yet</b><span>Add relationships in the editor, or link entries with [[Name]].</span></div></div>`;return}
 const P=layoutWeb(nodes,edges);
 const xs=nodes.map(n=>P[n.id].x),ys=nodes.map(n=>P[n.id].y);const pad=90;
 const ox=Math.min(...xs)-pad,oy=Math.min(...ys)-pad,W_=Math.max(...xs)-ox+pad,H_=Math.max(...ys)-oy+pad;
 const deg={};for(const e of edges){deg[e.a]=(deg[e.a]||0)+1;deg[e.b]=(deg[e.b]||0)+1}
 WEB={nodes,edges,P,ox,oy,deg,focus};
 inner.style.width=W_+'px';inner.style.height=H_+'px';
 inner.innerHTML=`<svg id="wsvg" width="${W_}" height="${H_}" style="overflow:visible"></svg>`;
 paintWeb();
 const pz=panzoom(vp,inner,{onFit:()=>pz.fit(W_,H_),fitMax:1.4,
  dragStart:(t)=>{const g=t.closest&&t.closest('.gnode');if(!g)return null;const id=g.dataset.id;return{move(p){P[id]={x:p.x+ox,y:p.y+oy};paintWeb()},end(){}}},
  onTap:(t)=>{const g=t.closest&&t.closest('.gnode');webUi.sel=g?g.dataset.id:null;paintWeb()}});
 if(focus&&P[focus])pz.center(P[focus].x-ox,P[focus].y-oy,Math.min(1.2,Math.max(.6,vp.clientWidth/W_)));else pz.fit(W_,H_);
}
function paintWeb(){
 const {nodes,edges,P,ox,oy,deg}=WEB;const sel=webUi.sel&&P[webUi.sel]&&nodes.some(n=>n.id===webUi.sel)?webUi.sel:null;
 const near=new Set();if(sel){near.add(sel);for(const e of edges){if(e.a===sel)near.add(e.b);if(e.b===sel)near.add(e.a)}}
 const X=id=>P[id].x-ox,Y=id=>P[id].y-oy;
 const showLab=edges.length<=70;
 let s='<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6e6880"/></marker></defs>';
 for(const e of edges){const on=!sel||e.a===sel||e.b===sel;const ra=8+Math.min(10,(deg[e.b]||0)*1.5);const x1=X(e.a),y1=Y(e.a),x2=X(e.b),y2=Y(e.b);const d=Math.hypot(x2-x1,y2-y1)||1;const ex=x2-(x2-x1)/d*(ra+3),ey=y2-(y2-y1)/d*(ra+3);
  s+=`<line x1="${x1}" y1="${y1}" x2="${e.rel?ex:x2}" y2="${e.rel?ey:y2}" stroke="${e.rel?'#8a8399':'#4a4558'}" stroke-width="${e.rel?1.6:1.1}" ${e.rel?'marker-end="url(#arr)"':'stroke-dasharray="4 4"'} class="${on?'':'fade'}"/>`;
  if(e.rel&&e.label&&(showLab||(sel&&on)))s+=`<text class="elab${on?'':' fade'}" x="${(x1+x2)/2}" y="${(y1+y2)/2-3}" text-anchor="middle">${esc(e.label)}</text>`}
 for(const n of nodes){const k=K(n.type);const r=8+Math.min(10,(deg[n.id]||0)*1.5);const on=!sel||near.has(n.id);
  s+=`<g class="gnode${on?'':' fade'}" data-id="${n.id}"><circle cx="${X(n.id)}" cy="${Y(n.id)}" r="${r+10}" fill="transparent"/><circle cx="${X(n.id)}" cy="${Y(n.id)}" r="${r}" fill="${k.color}" stroke="${n.id===sel?'#ece8f2':'#14131a'}" stroke-width="${n.id===sel?3:2}"/>
  <text class="glab" x="${X(n.id)}" y="${Y(n.id)+r+15}" text-anchor="middle">${esc(n.title.length>26?n.title.slice(0,24)+'…':n.title)}</text></g>`}
 $('wsvg').innerHTML=s;
 const sh=$('wsheet');
 if(sel){const e=W().entries[sel];const nb=near.size-1;sh.innerHTML=`<div class="sheet">${icBox(e,44)}<div class="grow"><b>${esc(e.title)}</b><span>${esc(K(e.type).label)} · ${plural(nb,'connection')}</span></div><button class="btn sm" data-go="web/${e.id}">Focus</button><button class="btn sm pri" data-open="${e.id}">Open</button></div>`;hydrate(sh)}
 else sh.innerHTML='';
}

/* ---------- maps ---------- */
const mapUi={edit:false,sel:null};
VIEW.maps=function(){
 const ms=W().maps;
 mainPane.innerHTML=`${atlasTabs('maps')}<div class="row" style="margin-bottom:12px"><p class="lead grow" style="margin:0">Add a map picture (a drawing, a scan, a photo of a sketch), then pin your places on it.</p><button class="btn pri" data-a="newmap">+ New map</button></div>
 <div class="menu">${ms.map(m=>`<button class="card" data-go="map/${m.id}" style="flex-direction:column;align-items:stretch;padding:8px"><span class="ic" style="width:100%;height:150px;border-radius:10px;background:var(--panel2)"><img data-asset="${esc(m.img)}" alt=""></span><div style="padding:4px 6px"><b>${esc(m.name)}</b><em>${plural(m.pins.length,'pin')}</em></div></button>`).join('')}</div>
 ${ms.length?'':`<div class="empty">${icon('map',40,'#7fb7e0')}<h3>No maps yet</h3>Any picture works: draw your coastline on paper and take a photo.</div>`}`;
};
ACT.newmap=()=>askText('New map','Name','World map','Choose picture',async name=>{const r=await pickImage(2600);if(!r)return;const m={id:uid(),name,img:r.id,w:r.w,h:r.h,pins:[]};W().maps.push(m);touch();save();mapUi.edit=true;go('map/'+m.id);toast('Tap the map to add a pin')});
VIEW.map=function(r){
 const m=W().maps.find(x=>x.id===r.a);if(!m)return false;
 if(r.b)mapUi.sel=r.b;
 mainPane.innerHTML=`${atlasTabs('maps')}<div class="row" style="margin-bottom:10px"><h2 class="v grow" style="margin:0">${esc(m.name)}</h2>
  <button class="btn${mapUi.edit?' pri':''}" data-a="mapedit">${mapUi.edit?'Done placing pins':'Place pins'}</button><button class="ibtn" data-a="mapmenu" aria-label="Map options">${icon('dots',20)}</button></div>
 <div class="pz${mapUi.edit?' edit':''}" id="mvp"><div class="hint">${mapUi.edit?'Tap to add a pin · drag pins to move them':'Tap a pin'}</div><div class="pz-in" id="min" style="width:${m.w}px;height:${m.h}px"><img data-asset="${esc(m.img)}" width="${m.w}" height="${m.h}" alt="${esc(m.name)}"><div id="mpins"></div></div>${pzTools}<div id="msheet"></div></div>
 <div class="sec"><h4 id="mcount"></h4><div id="mlist"></div></div>`;
 hydrate(mainPane);drawPins(m);
 const inner=$('min');
 const pz=panzoom($('mvp'),inner,{min:.05,max:8,onFit:()=>pz.fit(m.w,m.h,8),fitMax:3,
  dragStart:(t)=>{if(!mapUi.edit)return null;const pe=t.closest&&t.closest('.pin');if(!pe)return null;const p=m.pins.find(x=>x.id===pe.dataset.id);return{move(q){p.x=Math.min(1,Math.max(0,q.x/m.w));p.y=Math.min(1,Math.max(0,q.y/m.h));pe.style.left=p.x*100+'%';pe.style.top=p.y*100+'%'},end(){touch();save()}}},
  onTap:(t,q)=>{const pe=t.closest&&t.closest('.pin');
   if(pe){mapUi.sel=pe.dataset.id;drawPins(m);return}
   if(mapUi.edit){if(q.x<0||q.y<0||q.x>m.w||q.y>m.h)return;pickEntry('What is here?',{prefer:'place'},id=>{const p={id:uid(),entry:id,x:q.x/m.w,y:q.y/m.h};m.pins.push(p);mapUi.sel=p.id;touch();save();drawPins(m)})}
   else{mapUi.sel=null;drawPins(m)}}});
 MAPPZ={pz,m};
 const sel=m.pins.find(p=>p.id===mapUi.sel);
 if(sel){pz.fit(m.w,m.h,8);pz.center(sel.x*m.w,sel.y*m.h,Math.max(pz.st.z,Math.min(1.5,pz.st.z*2.5)))}else pz.fit(m.w,m.h,8);
};
let MAPPZ=null;
function drawPins(m){
 const pins=m.pins.map(p=>({p,e:W().entries[p.entry]}));
 $('mpins').innerHTML=pins.map(({p,e})=>{const c=e?K(e.type).color:'#e3876f';return `<div class="pin${p.id===mapUi.sel?' sel':''}" data-id="${p.id}" style="left:${p.x*100}%;top:${p.y*100}%"><svg width="30" height="38" viewBox="0 0 30 38"><path d="M15 37S3 23 3 14a12 12 0 0 1 24 0c0 9-12 23-12 23z" fill="${c}" stroke="#14131a" stroke-width="2"/><circle cx="15" cy="14" r="4.5" fill="#14131a"/></svg><span>${esc(e?e.title:'Missing entry')}</span></div>`}).join('');
 $('mcount').textContent=plural(m.pins.length,'pin');
 $('mlist').innerHTML=pins.sort((a,b)=>(a.e?.title||'').localeCompare(b.e?.title||'')).map(({p,e})=>`<button class="mini" data-a="pinjump" data-id="${p.id}"><i class="dot" style="background:${e?K(e.type).color:'#e3876f'}"></i>${esc(e?e.title:'Missing entry')}</button>`).join('')||'<span class="note">No pins yet. Tap “Place pins”, then tap the map.</span>';
 const sel=pins.find(x=>x.p.id===mapUi.sel);const sh=$('msheet');
 if(sel){const {p,e}=sel;sh.innerHTML=`<div class="sheet">${e?icBox(e,44):''}<div class="grow"><b>${esc(e?e.title:'Missing entry')}</b><span>${esc(e?(e.summary||K(e.type).label):'The entry was deleted')}</span></div>${mapUi.edit?`<button class="btn sm danger" data-a="pindel" data-id="${p.id}">Remove</button>`:''}${e?`<button class="btn sm pri" data-open="${e.id}">Open</button>`:''}</div>`;hydrate(sh)}
 else sh.innerHTML='';
}
ACT.mapedit=()=>{mapUi.edit=!mapUi.edit;route()};
ACT.pinjump=el=>{const {pz,m}=MAPPZ;const p=m.pins.find(x=>x.id===el.dataset.id);mapUi.sel=p.id;drawPins(m);pz.center(p.x*m.w,p.y*m.h,Math.max(pz.st.z,.8));$('mvp').scrollIntoView({block:'nearest'})};
ACT.pindel=el=>{const {m}=MAPPZ;const i=m.pins.findIndex(x=>x.id===el.dataset.id);const [old]=m.pins.splice(i,1);mapUi.sel=null;touch();save();drawPins(m);toast('Pin removed','Undo',()=>{m.pins.splice(i,0,old);touch();save();drawPins(m)})};
ACT.mapmenu=()=>{const {m}=MAPPZ;
 dialog(`<h3>${esc(m.name)}</h3><div class="row"><button class="btn" id="mRen">Rename</button><button class="btn" id="mImg">Replace picture</button><button class="btn danger" id="mDel">Delete map</button></div><p class="note" style="margin-top:12px">Replacing the picture keeps your pins in the same spots, so use a picture with the same shape.</p><div class="row end"><button class="btn ghost" data-close>Close</button></div>`);
 $('mRen').onclick=()=>askText('Rename map','Name',m.name,'Save',t=>{m.name=t;touch();save();route()});
 $('mImg').onclick=async()=>{closeDlg();const r=await pickImage(2600);if(!r)return;m.img=r.id;m.w=r.w;m.h=r.h;touch();save();route()};
 $('mDel').onclick=()=>{closeDlg();const ms=W().maps;const i=ms.indexOf(m);ms.splice(i,1);touch();save();go('maps');toast('Deleted '+m.name,'Undo',()=>{ms.splice(i,0,m);touch();save();go('map/'+m.id)})};
};
