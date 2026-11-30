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
  if(ev.target.closest('.pz-tools,.sheet,.measure'))return;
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
const atlasTabs=on=>`<div class="subtabs chips">${[['web','web','Web'],['maps','map','Maps'],['places','place','Places'],['factions','faction','Factions']].map(([k,ic,l])=>`<button class="chip${on===k?' on':''}" data-go="${k}">${icon(ic,16)} ${l}</button>`).join('')}</div>`;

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
 <div class="chips">${Object.entries(ks).filter(([k])=>counts[k]).map(([k,t])=>`<button class="chip${webUi.kinds.has(k)?' on':''}" data-a="wkind" data-k="${k}" style="--c:${t.color}"><i style="background:${t.color}"></i>${esc(t.plural)}</button>`).join('')}
 <button class="chip${webUi.links?' on':''}" data-a="wlinks">Text links</button>${focus?`<button class="chip on" data-a="wdepth">${webUi.depth===1?'Close links':'2 steps out'}</button><button class="chip" data-go="web">Show everything</button>`:''}</div>
 <div class="pz" id="wvp"><div class="pzhint">${focus?'Around '+esc(W().entries[focus].title):'Tap a dot to see its connections'}</div><div class="pz-in" id="win"></div>${pzTools}<div id="wsheet"></div></div>
 <p class="note">Arrows are relationships you set in the editor; dashed lines are [[links]] in the text; coloured lines are faction stances. Drag dots to tidy the web.</p>`;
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
 for(const [key,v] of Object.entries(W().stances||{})){if(!v||v==='neutral')continue;const [a,b]=key.split('|');if(ids.has(a)&&ids.has(b)&&!seen.has(key)){seen.add(key);edges.push({a,b,label:STANCES[v].label.toLowerCase(),rel:true,stance:v})}}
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
 let s='<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6b6c80"/></marker></defs>';
 for(const e of edges){const on=!sel||e.a===sel||e.b===sel;const ra=8+Math.min(10,(deg[e.b]||0)*1.5);const x1=X(e.a),y1=Y(e.a),x2=X(e.b),y2=Y(e.b);const d=Math.hypot(x2-x1,y2-y1)||1;const ex=x2-(x2-x1)/d*(ra+3),ey=y2-(y2-y1)/d*(ra+3);
  s+=e.stance?`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${STANCES[e.stance].color}" stroke-width="2.2" class="${on?'':'fade'}"/>`:`<line x1="${x1}" y1="${y1}" x2="${e.rel?ex:x2}" y2="${e.rel?ey:y2}" stroke="${e.rel?'#8b8ca0':'#3f4052'}" stroke-width="${e.rel?1.6:1.1}" ${e.rel?'marker-end="url(#arr)"':'stroke-dasharray="4 4"'} class="${on?'':'fade'}"/>`;
  if(e.rel&&e.label&&(showLab||(sel&&on)))s+=`<text class="elab${on?'':' fade'}" x="${(x1+x2)/2}" y="${(y1+y2)/2-3}" text-anchor="middle">${esc(e.label)}</text>`}
 for(const n of nodes){const k=K(n.type);const r=8+Math.min(10,(deg[n.id]||0)*1.5);const on=!sel||near.has(n.id);
  s+=`<g class="gnode${on?'':' fade'}" data-id="${n.id}"><circle cx="${X(n.id)}" cy="${Y(n.id)}" r="${r+10}" fill="transparent"/><circle cx="${X(n.id)}" cy="${Y(n.id)}" r="${r}" fill="${k.color}" stroke="${n.id===sel?'#f3f3f7':'#0e0f14'}" stroke-width="${n.id===sel?3:2}"/>
  <text class="glab" x="${X(n.id)}" y="${Y(n.id)+r+15}" text-anchor="middle">${esc(n.title.length>26?n.title.slice(0,24)+'…':n.title)}</text></g>`}
 $('wsvg').innerHTML=s;
 const sh=$('wsheet');
 if(sel){const e=W().entries[sel];const nb=near.size-1;sh.innerHTML=`<div class="sheet">${icBox(e,44)}<div class="grow"><b>${esc(e.title)}</b><span>${esc(K(e.type).label)} · ${plural(nb,'connection')}</span></div><button class="btn sm" data-go="web/${e.id}">Focus</button><button class="btn sm pri" data-open="${e.id}">Open</button></div>`;hydrate(sh)}
 else sh.innerHTML='';
}

/* ---------- maps ---------- */
const mapUi={mode:'view',sel:null,selShape:null,draft:[]};
const MODES={view:['Look','Tap pins and areas'],pins:['Pins','Tap to add a pin · drag pins to move them'],region:['Region','Tap around a border, then Finish'],route:['Route','Tap along a road or sea lane, then Finish'],measure:['Measure','Tap points to measure a distance'],scale:['Set scale','Tap two points you know the distance between']};
function hashColor(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return SWATCHES[Math.abs(h)%SWATCHES.length]}
VIEW.maps=function(){
 const ms=W().maps;
 mainPane.innerHTML=`${atlasTabs('maps')}<div class="row" style="margin-bottom:12px"><p class="lead grow" style="margin:0">Add a map picture (a drawing, a scan, a photo of a sketch), then pin places, draw borders and routes, and measure travel times.</p><button class="btn pri" data-a="newmap">+ New map</button></div>
 <div class="menu">${ms.map(m=>`<button class="card" data-go="map/${m.id}" style="flex-direction:column;align-items:stretch;padding:8px"><span class="ic" style="width:100%;height:150px;border-radius:10px;background:var(--panel2)"><img data-asset="${esc(m.img)}" alt=""></span><div style="padding:4px 6px"><b>${esc(m.name)}</b><em>${plural(m.pins.length,'pin')}${(m.shapes||[]).length?' · '+plural(m.shapes.length,'shape'):''}${m.entry&&W().entries[m.entry]?' · map of '+esc(W().entries[m.entry].title):''}</em></div></button>`).join('')}</div>
 ${ms.length?'':`<div class="empty">${icon('map',40,'#64b5f6')}<h3>No maps yet</h3>Any picture works: draw your coastline on paper and take a photo.</div>`}`;
};
ACT.newmap=()=>askText('New map','Name','World map','Choose picture',async name=>{const r=await pickImage(2600);if(!r)return;const m={id:uid(),name,img:r.id,w:r.w,h:r.h,pins:[],shapes:[],entry:''};W().maps.push(m);touch();save();mapUi.mode='pins';go('map/'+m.id);toast('Tap the map to add a pin')});
VIEW.map=function(r){
 const m=W().maps.find(x=>x.id===r.a);if(!m)return false;m.shapes=m.shapes||[];
 if(r.b){mapUi.sel=r.b;mapUi.selShape=null}
 if(mapUi.mapId!==m.id){mapUi.mapId=m.id;mapUi.draft=[];if(!r.b){mapUi.sel=null;mapUi.selShape=null}}
 const owner=W().entries[m.entry];const up=owner&&W().maps.find(x=>x.id!==m.id&&x.entry&&isInside(m.entry,x.entry));
 mainPane.innerHTML=`${atlasTabs('maps')}<div class="row" style="margin-bottom:6px"><h2 class="v grow" style="margin:0">${esc(m.name)}</h2>${up?`<button class="btn sm ghost" data-go="map/${up.id}">↑ ${esc(up.name)}</button>`:''}<button class="ibtn" data-a="mapmenu" aria-label="Map options">${icon('dots',20)}</button></div>
 ${owner?`<p class="note" style="margin:0 0 6px">Map of ${mini(owner)}</p>`:''}
 <div class="chips">${Object.entries(MODES).map(([k,[l]])=>`<button class="chip${mapUi.mode===k?' on':''}" data-a="mapmode" data-k="${k}">${l}</button>`).join('')}</div>
 <div class="pz${mapUi.mode!=='view'?' edit':''}" id="mvp"><div class="pzhint">${esc(MODES[mapUi.mode][1])}</div><div class="pz-in" id="min" style="width:${m.w}px;height:${m.h}px"><img data-asset="${esc(m.img)}" width="${m.w}" height="${m.h}" alt="${esc(m.name)}"><svg class="shapes" id="mshapes" width="${m.w}" height="${m.h}" viewBox="0 0 ${m.w} ${m.h}"></svg><div id="mpins"></div></div>${pzTools}<div id="mmeasure"></div><div id="msheet"></div></div>
 <div class="sec"><h4 id="mcount"></h4><div id="mlist"></div></div>`;
 hydrate(mainPane);
 const inner=$('min');
 const pz=panzoom($('mvp'),inner,{min:.05,max:8,onFit:()=>pz.fit(m.w,m.h,8),fitMax:3,
  dragStart:(t)=>{if(mapUi.mode!=='pins')return null;const pe=t.closest&&t.closest('.pin');if(!pe)return null;const p=m.pins.find(x=>x.id===pe.dataset.id);return{move(q){p.x=Math.min(1,Math.max(0,q.x/m.w));p.y=Math.min(1,Math.max(0,q.y/m.h));pe.style.left=p.x*100+'%';pe.style.top=p.y*100+'%'},end(){touch();save()}}},
  onTap:(t,q)=>mapTap(m,t,q)});
 MAPPZ={pz,m};drawMap(m);
 const sel=m.pins.find(p=>p.id===mapUi.sel);
 if(sel){pz.fit(m.w,m.h,8);pz.center(sel.x*m.w,sel.y*m.h,Math.max(pz.st.z,Math.min(1.5,pz.st.z*2.5)))}else pz.fit(m.w,m.h,8);
};
let MAPPZ=null;
function mapTap(m,t,q){
 const inside=q.x>=0&&q.y>=0&&q.x<=m.w&&q.y<=m.h;const pt=[q.x/m.w,q.y/m.h];
 const pe=t.closest&&t.closest('.pin');const sh=t.closest&&t.closest('[data-shape]');
 if(['region','route','measure','scale'].includes(mapUi.mode)){if(!inside)return;mapUi.draft.push(pt);
  if(mapUi.mode==='scale'&&mapUi.draft.length===2){const px=distPx(m,mapUi.draft);mapUi.draft=[];drawMap(m);askText('Set the map scale','How far apart are those two points? (number)',(m.scale?Math.round(px*m.scale.upp):'100'),'Next',v=>{const n=parseFloat(v);if(!(n>0))return;
   dialog(`<h3>In what unit?</h3><div class="chips wrapc">${['km','miles','leagues','days'].map(u=>`<button class="chip" data-u="${u}">${u}</button>`).join('')}</div><div class="row end"><button class="btn ghost" data-close>Cancel</button></div>`);
   $('dlg').onclick=ev=>{const b=ev.target.closest('[data-u]');if(!b)return;m.scale={upp:n/px,unit:b.dataset.u};W().travel.unit=b.dataset.u;touch();save();closeDlg();mapUi.mode='measure';route();toast('Scale set. Tap points to measure.')}},'number');return}
  drawMap(m);return}
 if(pe){mapUi.sel=pe.dataset.id;mapUi.selShape=null;drawMap(m);return}
 if(sh){mapUi.selShape=sh.dataset.shape;mapUi.sel=null;drawMap(m);return}
 if(mapUi.mode==='pins'&&inside){pickEntry('What is here?',{prefer:'place'},id=>{const p={id:uid(),entry:id,x:pt[0],y:pt[1]};m.pins.push(p);mapUi.sel=p.id;touch();save();drawMap(m)});return}
 mapUi.sel=null;mapUi.selShape=null;drawMap(m);
}
const distPx=(m,pts)=>{let d=0;for(let i=1;i<pts.length;i++)d+=Math.hypot((pts[i][0]-pts[i-1][0])*m.w,(pts[i][1]-pts[i-1][1])*m.h);return d};
function travelText(m,pts){if(!m.scale)return'Set a scale first (Set scale) to see real distances.';const d=distPx(m,pts)*m.scale.upp;const t=W().travel;const u=m.scale.unit;
 if(u==='days')return `${d.toFixed(1)} days of travel`;const f=x=>x<1?Math.round(x*24)+' hours':(x<10?x.toFixed(1):Math.round(x))+' days';
 return `${d<10?d.toFixed(1):Math.round(d).toLocaleString()} ${u} · on foot ${f(d/t.walk)} · by horse ${f(d/t.horse)} · by ship ${f(d/t.ship)}`}
function drawMap(m){
 const pins=m.pins.map(p=>({p,e:W().entries[p.entry]}));
 $('mpins').innerHTML=pins.map(({p,e})=>{const c=e?K(e.type).color:'#ff8a73';return `<div class="pin${p.id===mapUi.sel?' sel':''}" data-id="${p.id}" style="left:${p.x*100}%;top:${p.y*100}%"><svg width="30" height="38" viewBox="0 0 30 38"><path d="M15 37S3 23 3 14a12 12 0 0 1 24 0c0 9-12 23-12 23z" fill="${c}" stroke="#0e0f14" stroke-width="2"/><circle cx="15" cy="14" r="4.5" fill="#0e0f14"/></svg><span>${esc(e?e.title:'Missing entry')}</span></div>`}).join('');
 const P=pts=>pts.map(([x,y],i)=>(i?'L':'M')+(x*m.w).toFixed(1)+' '+(y*m.h).toFixed(1)).join('');
 const fs=Math.max(14,Math.round(m.w/70));
 let svg='';
 for(const sh of m.shapes){const e=W().entries[sh.entry];const col=sh.color||(e?(e.type==='faction'?hashColor(e.id):K(e.type).color):'#ffd166');const sel=sh.id===mapUi.selShape;
  if(sh.type==='region')svg+=`<path class="region hit" data-shape="${sh.id}" d="${P(sh.pts)}Z" fill="${col}" fill-opacity="${sel?.35:.2}" stroke="${col}" stroke-width="${sel?4:2}" vector-effect="non-scaling-stroke"/>`;
  else svg+=`<path class="hit" data-shape="${sh.id}" d="${P(sh.pts)}" fill="none" stroke="${col}" stroke-width="${sel?5:3}" stroke-dasharray="10 7" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`;
  const c=sh.type==='region'?sh.pts.reduce((a,p)=>[a[0]+p[0]/sh.pts.length,a[1]+p[1]/sh.pts.length],[0,0]):sh.pts[Math.floor(sh.pts.length/2)];
  const lab=sh.label||(e?e.title:'');if(lab)svg+=`<text x="${c[0]*m.w}" y="${c[1]*m.h}" text-anchor="middle" font-size="${fs}" fill="#f3f3f7" stroke="#0e0f14" stroke-width="${fs/5}" paint-order="stroke" font-family="Georgia,serif" font-style="italic">${esc(lab)}</text>`}
 const d=mapUi.draft;if(d.length){const col=mapUi.mode==='region'?'#ffd166':mapUi.mode==='route'?'#7ee0c3':'#ffffff';svg+=`<path d="${P(d)}${mapUi.mode==='region'&&d.length>2?'Z':''}" fill="${mapUi.mode==='region'?col:'none'}" fill-opacity=".15" stroke="${col}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-dasharray="${mapUi.mode==='measure'?'2 4':'0'}"/>`+d.map(([x,y])=>`<circle cx="${x*m.w}" cy="${y*m.h}" r="${Math.max(5,m.w/250)}" fill="${col}" stroke="#0e0f14" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}
 $('mshapes').innerHTML=svg;
 const mm=$('mmeasure');
 if(['region','route'].includes(mapUi.mode)&&d.length)mm.innerHTML=`<div class="measure"><div class="row"><span>${plural(d.length,'point')}${mapUi.mode==='route'&&m.scale?' · '+esc(travelText(m,d).split(' · ')[0]):''}</span><button class="btn sm" data-a="drawundo">Undo</button><button class="btn sm ghost" data-a="drawcancel">Cancel</button><button class="btn sm pri" data-a="drawdone"${d.length<(mapUi.mode==='region'?3:2)?' disabled':''}>Finish</button></div></div>`;
 else if(mapUi.mode==='measure')mm.innerHTML=`<div class="measure">${d.length>1?esc(travelText(m,d)):'Tap two or more points'}${d.length?' <button class="btn sm ghost" data-a="drawcancel">Clear</button>':''}</div>`;
 else if(mapUi.mode==='scale')mm.innerHTML=`<div class="measure">${m.scale?'Now: 100 px = '+(100*m.scale.upp).toFixed(1)+' '+esc(m.scale.unit)+'. ':''}Tap two points.</div>`;
 else mm.innerHTML='';
 $('mcount').textContent=plural(m.pins.length,'pin')+(m.shapes.length?' · '+plural(m.shapes.length,'region or route','regions and routes'):'');
 $('mlist').innerHTML=pins.sort((a,b)=>(a.e?.title||'').localeCompare(b.e?.title||'')).map(({p,e})=>`<button class="mini" data-a="pinjump" data-id="${p.id}"><i class="dot" style="background:${e?K(e.type).color:'#ff8a73'}"></i>${esc(e?e.title:'Missing entry')}</button>`).join('')+m.shapes.map(sh=>{const e=W().entries[sh.entry];return `<button class="mini" data-a="shapejump" data-id="${sh.id}">${sh.type==='region'?'▱':'〰'} ${esc(sh.label||(e?e.title:sh.type))}</button>`}).join('')||'<span class="note">Nothing here yet. Choose Pins, Region or Route above, then tap the map.</span>';
 const sh=$('msheet');const selP=pins.find(x=>x.p.id===mapUi.sel);const selS=m.shapes.find(x=>x.id===mapUi.selShape);
 if(selP){const {p,e}=selP;const sub=e&&W().maps.find(x=>x.entry===e.id&&x.id!==m.id);sh.innerHTML=`<div class="sheet">${e?icBox(e,44):''}<div class="grow"><b>${esc(e?e.title:'Missing entry')}</b><span>${esc(e?(e.summary||K(e.type).label):'The entry was deleted')}</span></div>${mapUi.mode==='pins'?`<button class="btn sm danger" data-a="pindel" data-id="${p.id}">Remove</button>`:''}${sub?`<button class="btn sm" data-go="map/${sub.id}">Its map</button>`:''}${e?`<button class="btn sm pri" data-open="${e.id}">Open</button>`:''}</div>`;hydrate(sh)}
 else if(selS){const e=W().entries[selS.entry];sh.innerHTML=`<div class="sheet"><div class="grow"><b>${esc(selS.label||(e?e.title:selS.type==='region'?'Region':'Route'))}</b><span>${selS.type==='route'?esc(travelText(m,selS.pts)):(e?esc(e.summary||K(e.type).label):'Region')}</span></div><button class="btn sm danger" data-a="shapedel" data-id="${selS.id}">Delete</button>${e?`<button class="btn sm pri" data-open="${e.id}">Open</button>`:''}</div>`}
 else sh.innerHTML='';
}
ACT.mapmode=el=>{mapUi.mode=el.dataset.k;mapUi.draft=[];route()};
ACT.drawundo=()=>{mapUi.draft.pop();drawMap(MAPPZ.m)};
ACT.drawcancel=()=>{mapUi.draft=[];drawMap(MAPPZ.m)};
ACT.drawdone=()=>{const m=MAPPZ.m;const pts=mapUi.draft.slice();const type=mapUi.mode;mapUi.draft=[];
 const finish=(entry,label)=>{const sh={id:uid(),type,pts,entry:entry||'',label:label||''};m.shapes.push(sh);mapUi.selShape=sh.id;touch();save();drawMap(m)};
 if(type==='region')pickEntry('Whose land is this? (a faction, kingdom or region)',{prefer:'faction',extra:{label:'Nobody in particular',id:''}},id=>{if(id)finish(id,'');else askText('Name this region','Label','','Save',l=>finish('',l))});
 else askText('Name this route','Label','Road','Save',l=>finish('',l));};
ACT.shapedel=el=>{const m=MAPPZ.m;const i=m.shapes.findIndex(x=>x.id===el.dataset.id);const [old]=m.shapes.splice(i,1);mapUi.selShape=null;touch();save();drawMap(m);toast('Deleted','Undo',()=>{m.shapes.splice(i,0,old);touch();save();drawMap(m)})};
ACT.shapejump=el=>{const {pz,m}=MAPPZ;const sh=m.shapes.find(x=>x.id===el.dataset.id);mapUi.selShape=sh.id;mapUi.sel=null;drawMap(m);const c=sh.pts.reduce((a,p)=>[a[0]+p[0]/sh.pts.length,a[1]+p[1]/sh.pts.length],[0,0]);pz.center(c[0]*m.w,c[1]*m.h);$('mvp').scrollIntoView({block:'nearest'})};
ACT.pinjump=el=>{const {pz,m}=MAPPZ;const p=m.pins.find(x=>x.id===el.dataset.id);mapUi.sel=p.id;mapUi.selShape=null;drawMap(m);pz.center(p.x*m.w,p.y*m.h,Math.max(pz.st.z,.8));$('mvp').scrollIntoView({block:'nearest'})};
ACT.pindel=el=>{const {m}=MAPPZ;const i=m.pins.findIndex(x=>x.id===el.dataset.id);const [old]=m.pins.splice(i,1);mapUi.sel=null;touch();save();drawMap(m);toast('Pin removed','Undo',()=>{m.pins.splice(i,0,old);touch();save();drawMap(m)})};
ACT.mapmenu=()=>{const {m}=MAPPZ;const t=W().travel;
 dialog(`<h3>${esc(m.name)}</h3><div class="row"><button class="btn" id="mRen">Rename</button><button class="btn" id="mOwn">${m.entry&&W().entries[m.entry]?'Map of: '+esc(W().entries[m.entry].title):'This map shows…'}</button><button class="btn" id="mImg">Replace picture</button><button class="btn danger" id="mDel">Delete map</button></div>
 <h3 style="margin-top:16px;font-size:17px">Travel speeds per day</h3><div class="grid2"><label class="f"><span>On foot</span><input class="in" id="tW" type="number" value="${t.walk}"></label><label class="f"><span>By horse</span><input class="in" id="tH" type="number" value="${t.horse}"></label><label class="f"><span>By ship</span><input class="in" id="tS" type="number" value="${t.ship}"></label></div><p class="note">In ${esc(m.scale?m.scale.unit:t.unit)} a day. “This map shows” links the map to a place, so pins of that place on bigger maps can open it.</p>
 <div class="row end"><button class="btn ghost" data-close>Close</button><button class="btn pri" id="tOk">Save speeds</button></div>`);
 $('mRen').onclick=()=>askText('Rename map','Name',m.name,'Save',v=>{m.name=v;touch();save();route()});
 $('mOwn').onclick=()=>pickEntry('Which place does this map show?',{prefer:'place',extra:{label:'Not a map of anything in particular',id:''}},id=>{m.entry=id;touch();save();route()});
 $('mImg').onclick=async()=>{closeDlg();const r=await pickImage(2600);if(!r)return;m.img=r.id;m.w=r.w;m.h=r.h;touch();save();route()};
 $('mDel').onclick=()=>{closeDlg();const ms=W().maps;const i=ms.indexOf(m);ms.splice(i,1);touch();save();go('maps');toast('Deleted '+m.name,'Undo',()=>{ms.splice(i,0,m);touch();save();go('map/'+m.id)})};
 $('tOk').onclick=()=>{t.walk=+$('tW').value||30;t.horse=+$('tH').value||60;t.ship=+$('tS').value||150;touch();save();closeDlg();drawMap(m)};
};
