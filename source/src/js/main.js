import {store} from './store.js';
import {$,$$,h,I,youAvatar,toast,modal,ago,esc} from './ui.js';
import {startIntro} from './intro.js';
import {getEngine} from './engine.js';
import {sfx} from './sound.js';
import {checkAch} from './achv.js';
import {Home,PlaySetup,GameRoute,Ladder} from './views1.js';
import {Puzzles,Academy,Analysis} from './views2.js';
import {Friends,Profile,Settings,History} from './views3.js';
import {Trainer,Vision,dueCount} from './views4.js';
// Sidebar order per spec. `r` = route, `m` = highlighted for these routes too.
const GROUPS=[['Play',[['home','Home','home'],['play','Play','chess'],['friends','Online','globe'],['tournaments','Tournaments','trophy']]],
 ['Learn',[['openings','Openings Coach','book'],['academy','Academy','academy'],['puzzles','Puzzles','puzzle'],['vision','Vision','eye'],['analysis','Analysis','analysis']]],
 ['You',[['history','History','hist'],['profile','Profile','profile'],['settings','Settings','settings']]]];
const NAV=GROUPS.flatMap(g=>g[1]);
const ALIAS={game:'play',ladder:'tournaments'};
const ROUTES={openings:Trainer,vision:Vision,home:Home,play:PlaySetup,game:GameRoute,ladder:Ladder,tournaments:Ladder,puzzles:Puzzles,academy:Academy,analysis:Analysis,friends:Friends,profile:Profile,settings:Settings,history:History};
let cleanup=null;
const S=()=>store.get().settings;
function applyTheme(){document.documentElement.dataset.theme=S().theme;$('#themeIcon').innerHTML=S().theme==='dark'?I.moon:I.sun;}
function applySide(){const c=S().sidebar==='compact';$('#app').classList.toggle('compact',c);const b=$('#collapseBtn');b.setAttribute('aria-expanded',String(!c));b.innerHTML=c?I.chevR:I.chevL;b.title=c?'Expand sidebar':'Collapse sidebar';}
function refreshChrome(){if(document.querySelector('#nav')&&!window.__navBusy){window.__navBusy=1;const hi=location.hash.replace(/^#\/?/,'').split('/')[0];buildNav();$$('#nav a').forEach(a=>{const on=a.dataset.r===(ALIAS[hi]||hi);a.classList.toggle('on',on);});window.__navBusy=0;}const s=store.get();$('#meName').textContent=s.name;$('#meElo').textContent=s.elo;$('#meXp').textContent=s.xp.toLocaleString();$('#topXp').textContent=s.xp.toLocaleString()+' XP';$('#topElo').textContent=s.elo;
  const un=(s.notes||[]).filter(n=>!n.read).length;const d=$('#bellDot');d.hidden=!un;d.textContent=un>9?'9+':un;$('#sndIcon').innerHTML=s.settings.sound?I.volume:I.mute;}
function route(){
  if(cleanup){try{cleanup();}catch(e){console.error(e);}cleanup=null;}
  const raw=location.hash.replace(/^#\/?/,'').split('?')[0];const [name,param]=raw.split('/');const key=ROUTES[name]?name:'home';
  const hi=ALIAS[key]||key;$$('#nav a').forEach(a=>{const on=a.dataset.r===hi;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  const v=$('#view');v.innerHTML='';v.style.animation='none';v.offsetHeight;v.style.animation='';
  v.classList.toggle('wide',key==='game'||key==='analysis'||key==='puzzles');v.dataset.route=key;
  cleanup=ROUTES[key](v,param)||null;refreshChrome();closeSide();window.scrollTo(0,0);
}
function buildNav(){const due=dueCount();$('#nav').innerHTML=GROUPS.map(([g,items])=>`<div class="ng">${g}</div>`+items.map(([r,l,i])=>`<a href="#/${r}" data-r="${r}" title="${l}">${I[i]}<span>${l}</span>${r==='openings'&&due?`<i class="nb">${due}</i>`:''}</a>`).join('')).join('');}
const openSide=()=>{$('#side').classList.add('open');$('#scrim').classList.add('on');};
const closeSide=()=>{$('#side').classList.remove('open');$('#scrim').classList.remove('on');};
function palette(){
  const items=[...NAV.map(([r,l])=>({t:'Go to '+l,a:()=>location.hash='#/'+r,k:'page'})),{t:'Toggle light / dark theme',a:toggleTheme,k:'action'},{t:'Toggle sound',a:toggleSound,k:'action'},{t:'Collapse / expand sidebar',a:toggleSide,k:'action'}];
  import('./data.js').then(d=>{d.BOTS.forEach(b=>items.push({t:'Play '+b.name+' ('+b.elo+')',a:()=>location.hash='#/play',k:'bot'}));d.OPENINGS.forEach(o=>items.push({t:o.n,a:()=>location.hash='#/academy/openings',k:'opening'}));});
  const box=$('#palette'),inp=$('#palIn'),ul=$('#palList');let sel=0,list=[];
  const render=()=>{const q=inp.value.toLowerCase();list=items.filter(i=>i.t.toLowerCase().includes(q)).slice(0,30);sel=Math.min(sel,Math.max(0,list.length-1));ul.innerHTML=list.map((i,n)=>`<li class="${n===sel?'on':''}" data-n="${n}">${i.t}<small>${i.k}</small></li>`).join('');ul.querySelectorAll('li').forEach(li=>li.onclick=()=>{close();list[+li.dataset.n].a();});};
  const open=()=>{box.hidden=false;inp.value='';sel=0;render();inp.focus();};const close=()=>{box.hidden=true;};
  inp.oninput=render;inp.onkeydown=e=>{if(e.key==='Escape')close();else if(e.key==='ArrowDown'){sel=Math.min(list.length-1,sel+1);render();e.preventDefault();}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);render();e.preventDefault();}else if(e.key==='Enter'&&list[sel]){close();list[sel].a();}};
  box.onclick=e=>{if(e.target===box)close();};$('#searchBtn').onclick=open;
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}});
}
function toggleTheme(){const s=S();s.theme=s.theme==='dark'?'light':'dark';store.save();applyTheme();}
function toggleSound(){const s=S();s.sound=!s.sound;store.save();toast('Sound '+(s.sound?'on':'off'));if(s.sound)sfx.play('notify');}
function toggleSide(){const s=S();s.sidebar=s.sidebar==='compact'?'expanded':'compact';store.save();applySide();}
function bell(){const s=store.get();const notes=s.notes||[];
  const m=modal(`<h2 style="font-size:22px">Notifications</h2><div class="notes">${notes.length?notes.map(n=>`<div class="note ${n.read?'':'new'}"><span>${esc(n.msg)}</span><small>${ago(n.t)}</small></div>`).join(''):'<p class="empty">Nothing yet. Achievements, brilliant moves and game results show up here.</p>'}</div><div class="row"><button class="btn" id="nc">Close</button>${notes.length?'<button class="btn danger" id="nx">Clear all</button>':''}</div>`);
  notes.forEach(n=>n.read=true);store.save();m.el.querySelector('#nc').onclick=m.close;const x=m.el.querySelector('#nx');if(x)x.onclick=()=>{s.notes=[];store.save();m.close();};}
function enterApp(){
  const intro=$('#intro');intro.classList.add('out');$('#app').hidden=false;sfx.resume();sfx.start();
  if(!location.hash||location.hash==='#')location.hash='#/home';route();
  setTimeout(()=>{intro.remove();if(introCtl)introCtl.stop();},1500);
}
let introCtl=null;
function boot(){
  applyTheme();applySide();buildNav();palette();$('#meAvatar').innerHTML=youAvatar;$('#bellIcon').innerHTML=I.bell;$('#sideCta .ci').innerHTML=I.swords.replace('<svg','<svg width="18" height="18"');$('#burger').innerHTML=I.menu;
  $('#themeBtn').onclick=toggleTheme;$('#burger').onclick=openSide;$('#scrim').onclick=closeSide;$('#collapseBtn').onclick=toggleSide;$('#bellBtn').onclick=bell;$('#sndBtn').onclick=toggleSound;
  addEventListener('keydown',e=>{if(e.key==='Escape')closeSide();});
  addEventListener('hashchange',()=>{if(!$('#app').hidden)route();});store.on(refreshChrome);store.on(checkAch);refreshChrome();
  const intro=$('#intro');
  const skip=sessionStorage.getItem('nexus.entered')||/[?&#]join=/.test(location.hash);
  const btn=$('#enterBtn');
  const go=()=>{sessionStorage.setItem('nexus.entered','1');enterApp();};
  if(skip){intro.remove();$('#app').hidden=false;route();getEngine();return;}
  const eng=getEngine();
  introCtl=startIntro($('#introCanvas'),{onReady:ok=>{if(!ok)intro.style.background='#000 url(assets/img/cover-1600.jpg) center/cover';}});
  eng.ready.then(()=>{$('#introLoad').style.opacity=0;btn.disabled=false;});
  setTimeout(()=>{btn.disabled=false;$('#introLoad').style.opacity=0;},6000);
  btn.onclick=go;addEventListener('keydown',function k(e){if(e.key==='Enter'&&!btn.disabled&&$('#intro')){removeEventListener('keydown',k);go();}});
  const snd=$('#skipSound');snd.onclick=()=>{const p=snd.getAttribute('aria-pressed')==='true';snd.setAttribute('aria-pressed',!p);};
}
boot();
