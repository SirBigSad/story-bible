/* Quick checks run before every build: story-bible.html is fresh from src/, every script parses,
   every action and view the page uses exists. Run: node tests/check.js */
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const root=path.join(__dirname,'..');
cp.execFileSync(process.execPath,[path.join(root,'build.js'),'--check'],{stdio:'inherit'});
const html=fs.readFileSync(path.join(root,'story-bible.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
scripts.forEach((s,i)=>new vm.Script(s,{filename:'script'+i+'.js'}));
const js=scripts.join('\n');
const acts=new Set([...html.matchAll(/data-a="([a-z]+)"/g)].map(m=>m[1]));
const missing=[...acts].filter(a=>!new RegExp('ACT\\.'+a+'\\s*=').test(js));
if(missing.length)throw new Error('buttons with no action: '+missing.join(', '));
for(const v of ['list','welcome','e','edit','new','write','story','scene','read','atlas','web','maps','map','timeline','more','spark','names','check','world','kinds','calendar','sync','tree','board','arc','revise','places','factions','secrets','guide','foundations','health','gen','look','publish'])
  if(!new RegExp('VIEW\\.'+v+'\\s*=').test(js))throw new Error('missing view '+v);
for(const id of ['listPane','mainPane','tabsTop','tabsBottom','fab','scrim','dlg','toast','fileIn','imgIn','syncDot'])
  if(!html.includes('id="'+id+'"'))throw new Error('missing element #'+id);
console.log('story-bible.html OK:',scripts.length,'scripts,',acts.size,'actions');
