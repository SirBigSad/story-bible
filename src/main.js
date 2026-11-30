'use strict';
/* main.js: one click handler for the whole app, keyboard shortcuts, and start-up. */

S=load();ui.sort=S.ui.sort||'az';applyLook();
document.addEventListener('click',ev=>{
 const ext=ev.target.closest('a[href^="http"]');if(ext){ext.target='_blank';ext.rel='noopener';return}
 const el=ev.target.closest('[data-a],[data-go],[data-open],a.wl');
 if(!el||el.disabled)return;
 if(el.closest('#scrim')&&!el.closest('#dlg'))return;
 const d=el.dataset;
 if(el.matches('a.wl')){ev.preventDefault();if(S.ui.previews!==false&&!el.closest('#dlg')){previewEntry(d.t);return}const e=byTitle(d.t);if(dlgOpen())closeDlg();go(e?'e/'+e.id:'new/'+encodeURIComponent(d.t));return}
 if(d.go!==undefined){if(dlgOpen())closeDlg();go(d.go);return}
 if(d.open){if(dlgOpen())closeDlg();go('e/'+d.open);return}
 if(d.a&&ACT[d.a]){ev.preventDefault();ACT[d.a](el,ev)}
});
$('fab').onclick=()=>go('new');
$('brand').onclick=()=>go('world');
$('syncDot').onclick=()=>go('sync');
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&dlgOpen()){closeDlg();return}
 if((e.ctrlKey||e.metaKey)&&e.key==='s'){e.preventDefault();if($('ed'))$('ed').requestSubmit();else if(typeof flushScene==='function'){flushScene();toast('Saved')}}
 if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&$('q')){e.preventDefault();$('q').focus()}
});
/* the Android app calls this when it goes to the background */
window.appSave=()=>{try{flushScene()}catch(e){}save()};
window.addEventListener('pagehide',()=>window.appSave());
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.appSave();else{const c=Sync.cfg();if(c.token&&now()-(c.last||0)>60000)Sync.run()}});
route();
Sync.dot();
if(Sync.cfg().token)setTimeout(()=>Sync.run(),1500);
