/* Quick checks run before every APK build: the script parses, and the app starts with the sample world.
   Run: node tests/check.js */
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','story-bible.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==1)throw new Error('expected one inline script, found '+scripts.length);
new vm.Script(scripts[0]);
for(const id of ['listPane','mainPane','tabsTop','tabsBottom','fab','scrim','dlg','toast','toastMsg','toastBtn','fileIn','brand','worldName','worldSub'])
  if(!html.includes('id="'+id+'"'))throw new Error('missing element #'+id);
// run it against a tiny fake page to catch errors at start-up
const store={};const el=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:(k==='classList'?{toggle(){},add(){},remove(){},contains(){return false}}:k==='style'?{}:k==='querySelectorAll'?()=>[]:typeof k==='string'&&/^on|focus|setSelectionRange|addEventListener/.test(k)?()=>{}:undefined),set:(t,k,v)=>(t[k]=v,true)});
const els={};const document={getElementById:id=>els[id]||(els[id]=el()),addEventListener(){},querySelectorAll:()=>[],body:el(),activeElement:null,title:''};
const ctx={document,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},location:{hash:''},history:{replaceState(){},back(){}},
  window:{addEventListener(){}},setTimeout,clearTimeout,console,navigator:{},Blob:function(){},URL:{}};
ctx.window=Object.assign(ctx.window,ctx);
vm.runInNewContext(scripts[0],ctx);
const saved=JSON.parse(store['storyBible.v1']||'null')||null;
if(!els.listPane.innerHTML.includes('Mara Vell'))throw new Error('sample world did not render in the list');
if(typeof ctx.window.save!=='function')throw new Error('save() is not exposed for the Android app');
ctx.window.save();
const d=JSON.parse(store['storyBible.v1']);const w=d.worlds[d.current];
if(Object.keys(w.entries).length<5)throw new Error('sample world is missing entries');
console.log('story-bible.html OK:',Object.keys(w.entries).length,'sample entries');
