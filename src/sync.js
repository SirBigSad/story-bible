'use strict';
/* sync.js: keeps phones and computers in step through a private GitHub gist.
   Each device merges entry by entry: the newest edit of an entry wins, deletions are remembered,
   and pictures are uploaded once. The token stays on this device and is never put in backups. */

const SYNC_KEY='storyBible.sync',GIST_FILE='story-bible.json',GIST_DESC='Story Bible sync';
const Sync={
 busy:false,t:0,state:'',applying:false,
 cfg(){try{return JSON.parse(localStorage.getItem(SYNC_KEY)||'{}')}catch(e){return{}}},
 setCfg(c){try{localStorage.setItem(SYNC_KEY,JSON.stringify(c))}catch(e){}this.dot()},
 dot(st){if(st!==undefined)this.state=st;const d=$('syncDot');if(!d)return;const on=!!this.cfg().token;d.hidden=!on;d.className='syncdot '+(this.state||'ok');d.title=this.state==='err'?'Sync problem: open More › Sync':this.state==='busy'?'Syncing…':'Synced'},
 schedule(){if(this.applying||!this.cfg().token)return;clearTimeout(this.t);this.t=setTimeout(()=>this.run(),8000)},
 async api(path,opts){
  const c=this.cfg();const r=await fetch('https://api.github.com'+path,{...(opts||{}),headers:{'Authorization':'Bearer '+c.token,'Accept':'application/vnd.github+json','Content-Type':'application/json'}});
  if(r.status===401)throw new Error('GitHub did not accept the token. Make a new one with the “gist” box ticked.');
  if(r.status===404)throw Object.assign(new Error('not found'),{nf:true});
  if(!r.ok)throw new Error('GitHub answered '+r.status+'. Try again in a minute.');
  return r.status===204?null:r.json();
 },
 async fileText(f){if(!f)return null;if(!f.truncated)return f.content;const r=await fetch(f.raw_url);if(!r.ok)throw new Error('Could not download '+f.filename);return r.text()},
 async findGist(){
  for(let page=1;page<6;page++){const list=await this.api('/gists?per_page=100&page='+page);const g=list.find(x=>x.description===GIST_DESC&&x.files[GIST_FILE]);if(g)return g.id;if(list.length<100)break}
  return null;
 },
 async run(manual){
  const c=this.cfg();if(!c.token||this.busy)return;
  if(!navigator.onLine){this.dot('err');if(manual)toast('No internet connection right now.');return}
  this.busy=true;this.dot('busy');clearTimeout(this.t);
  try{
   if(typeof flushScene==='function')try{flushScene()}catch(e){}
   let gid=c.gist;let gist=null;
   if(gid){try{gist=await this.api('/gists/'+gid)}catch(e){if(!e.nf)throw e;gid=null}}
   if(!gid){gid=await this.findGist();if(gid)gist=await this.api('/gists/'+gid)}
   let remote=null;
   if(gist){const txt=await this.fileText(gist.files[GIST_FILE]);try{remote=JSON.parse(txt)}catch(e){remote=null}}
   /* first sync on a new device: drop the untouched sample world so it doesn't pile up everywhere */
   if(remote&&remote.worlds&&!c.last){for(const w of Object.values(S.worlds)){const fresh=w.sample&&(w.mtime||0)-w.created<60000&&Object.values(w.entries).every(e=>(e.updated||0)-w.created<60000);if(fresh&&Object.keys(S.worlds).length>1||fresh&&Object.keys(remote.worlds).length)delete S.worlds[w.id]}if(!S.worlds[S.current])S.current=Object.keys(S.worlds)[0]||Object.keys(remote.worlds)[0]}
   const local={worlds:S.worlds,tombWorlds:S.tombWorlds};
   const merged=mergeAll(local,remote);
   const before=JSON.stringify(local);const after=JSON.stringify(merged);
   if(before!==after)this.apply(merged);
   const content=JSON.stringify({app:'story-bible',v:2,saved:new Date().toISOString(),worlds:S.worlds,tombWorlds:S.tombWorlds});
   const remoteFiles=gist?gist.files:{};
   /* pictures: upload ones the gist lacks, download ones this device lacks */
   const used=usedAssets(S.worlds);const up={};let upSize=0;const later=[];
   for(const id of used){if(remoteFiles['img-'+id])continue;const v=await IDB.get(id);if(!v)continue;if(upSize+v.length>8e6){later.push(id);continue}up['img-'+id]={content:v};upSize+=v.length}
   const remoteSame=remote&&JSON.stringify({worlds:remote.worlds,tombWorlds:remote.tombWorlds||{}})===JSON.stringify({worlds:S.worlds,tombWorlds:S.tombWorlds});
   if(!gist){const g=await this.api('/gists',{method:'POST',body:JSON.stringify({description:GIST_DESC,public:false,files:{[GIST_FILE]:{content},...up}})});gid=g.id}
   else if(!remoteSame||Object.keys(up).length){await this.api('/gists/'+gid,{method:'PATCH',body:JSON.stringify({files:{...(remoteSame?{}:{[GIST_FILE]:{content}}),...up}})})}
   for(const [name,f] of Object.entries(remoteFiles)){if(!name.startsWith('img-'))continue;const id=name.slice(4);if(!used.has(id)||ASSETS.has(id)||await IDB.get(id))continue;const v=await this.fileText(f);if(v&&v.startsWith('data:image/'))await IDB.put(id,v)}
   this.setCfg({...this.cfg(),gist:gid,last:now(),err:''});this.dot('ok');
   if(later.length)this.schedule();
   if(manual)toast('Synced');
   if(before!==after)hydrate(document);
  }catch(e){this.setCfg({...this.cfg(),err:String(e.message||e)});this.dot('err');if(manual)toast(String(e.message||'Sync failed'))}
  finally{this.busy=false;if(parse().v==='sync')route()}
 },
 apply(merged){
  this.applying=true;
  S.worlds=merged.worlds;S.tombWorlds=merged.tombWorlds;migrate(S);
  if(!S.worlds[S.current])S.current=Object.keys(S.worlds)[0];
  save();this.applying=false;
  /* keep an open scene editor pointing at the fresh copy of its scene */
  if(typeof SCN!=='undefined'&&SCN){const e=W().entries[SCN.e.id];const f=e&&findScene(e,SCN.sc.id);if(f){SCN.e=e;SCN.sc=f.sc}}
  const v=parse().v;if(!['edit','new','scene'].includes(v))route();
 }
};
function mergeAll(L,R){
 const clone=x=>JSON.parse(JSON.stringify(x));
 if(!R||!R.worlds)return clone(L);
 const tomb={...(R.tombWorlds||{})};for(const [k,t] of Object.entries(L.tombWorlds||{}))tomb[k]=Math.max(tomb[k]||0,t);
 const worlds={};
 for(const id of new Set([...Object.keys(L.worlds),...Object.keys(R.worlds)])){
  if(tomb[id])continue;const l=L.worlds[id],r=R.worlds[id];
  worlds[id]=clone(!l?r:!r?l:mergeWorld(l,r));
 }
 if(!Object.keys(worlds).length)return clone(L);
 return{worlds,tombWorlds:tomb};
}
function mergeWorld(l,r){
 const base=(l.mtime||0)>=(r.mtime||0)?l:r;
 const w={...base,entries:{},tomb:{...(r.tomb||{})}};
 for(const [k,t] of Object.entries(l.tomb||{}))w.tomb[k]=Math.max(w.tomb[k]||0,t);
 for(const id of new Set([...Object.keys(l.entries),...Object.keys(r.entries)])){
  const a=l.entries[id],b=r.entries[id];const pick=!a?b:!b?a:((a.updated||0)>=(b.updated||0)?a:b);
  if(w.tomb[id]&&w.tomb[id]>=(pick.updated||0))continue;
  w.entries[id]=pick;
 }
 return w;
}

VIEW.sync=function(){
 const c=Sync.cfg();
 mainPane.innerHTML=`<div class="wrap"><button class="backbtn" data-go="more">‹ More</button><h2 class="v">Sync</h2>
 <p class="lead">Keep your worlds the same on your phone and your computer. Story Bible saves a private copy in your GitHub account (a secret gist) and each device merges changes from it, entry by entry.</p>
 ${c.token?`<div class="box"><h3>Sync is on</h3><p class="note" style="margin:0 0 10px">${c.last?'Last synced '+ago(c.last)+'.':'Not synced yet.'} It syncs when the app opens and a few seconds after you make changes.${c.err?`<br><span style="color:var(--warn)">${esc(c.err)}</span>`:''}</p>
  <div class="row"><button class="btn pri" data-a="syncnow"${Sync.busy?' disabled':''}>${Sync.busy?'Syncing…':'Sync now'}</button><button class="btn ghost danger" data-a="syncoff">Turn off on this device</button></div>
  ${c.gist?`<p class="note" style="margin:10px 0 0">Your private copy: <a href="https://gist.github.com/${esc(c.gist)}">gist.github.com/${esc(c.gist)}</a></p>`:''}</div>`:
 `<div class="box"><h3>Turn on sync</h3><ol class="body" style="font-size:16px;margin:0 0 12px;padding-left:1.2em">
  <li>Open <a href="https://github.com/settings/tokens/new?scopes=gist&amp;description=Story%20Bible%20sync">this GitHub page</a> (it's already filled in: only the “gist” box is ticked). If you open it some other way, the path is Settings › Developer settings › Personal access tokens › Tokens (classic).</li>
  <li>Set the expiration you like, scroll down, tap <b>Generate token</b>, and copy it.</li>
  <li>Paste it below. Do the same on your other devices with the same token.</li></ol>
  <label class="f"><span>GitHub token</span><input class="in" id="syncTok" type="password" placeholder="ghp_…" autocomplete="off"></label>
  <button class="btn pri" data-a="syncon">Turn on sync</button>
  <p class="note" style="margin:10px 0 0">The token only allows reading and writing your gists. It stays on this device and is never included in backups.</p></div>`}
 <p class="note">If you edit the same entry on two devices before they sync, the newest edit of that entry wins. Everything else is merged.</p></div>`;
};
ACT.syncon=async()=>{const t=$('syncTok').value.trim();if(!t){$('syncTok').focus();return}Sync.setCfg({token:t});route();await Sync.run(true)};
ACT.syncnow=()=>Sync.run(true);
ACT.syncoff=()=>ask('Turn off sync on this device?','Your worlds stay on this device, and the copy in GitHub stays where it is.','Turn off',()=>{Sync.setCfg({});Sync.dot('');route()});
