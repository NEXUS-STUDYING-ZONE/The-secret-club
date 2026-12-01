import {store,rankOf} from './store.js';
import {$,$$,h,I,youAvatar,toast} from './ui.js';
import {startIntro} from './intro.js';
import {getEngine} from './engine.js';
import {sfx} from './sound.js';
import {Home,PlaySetup,GameRoute,Ladder} from './views1.js';
import {Puzzles,Academy,Analysis} from './views2.js';
import {Friends,Profile,Settings} from './views3.js';
const NAV=[['home','Home','home'],['play','Chess','chess'],['friends','Play a Friend','online'],['puzzles','Puzzles','puzzle'],['analysis','Analysis','analysis'],['academy','Academy','academy'],['ladder','Bot Ladder','trophy'],['profile','Profile','profile'],['settings','Settings','settings']];
const ROUTES={home:Home,play:PlaySetup,game:GameRoute,ladder:Ladder,puzzles:Puzzles,academy:Academy,analysis:Analysis,friends:Friends,profile:Profile,settings:Settings};
let cleanup=null;
function applyTheme(){document.documentElement.dataset.theme=store.get().settings.theme;}
function refreshChrome(){const s=store.get();$('#meName').textContent=s.name;$('#meElo').textContent=s.elo;$('#meXp').textContent=s.xp.toLocaleString();$('#topXp').textContent=s.xp.toLocaleString()+' XP';$('#topElo').textContent=s.elo;}
function route(){
  if(cleanup){try{cleanup();}catch(e){console.error(e);}cleanup=null;}
  const raw=location.hash.replace(/^#\/?/,'').split('?')[0];const [name,param]=raw.split('/');const key=ROUTES[name]?name:'home';
  $$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.r===(key==='game'?'play':key)));
  const v=$('#view');v.innerHTML='';v.style.animation='none';v.offsetHeight;v.style.animation='';
  v.classList.toggle('wide',key==='game');
  cleanup=ROUTES[key](v,param)||null;refreshChrome();$('#side').classList.remove('open');window.scrollTo(0,0);
}
function buildNav(){$('#nav').innerHTML=NAV.map(([r,l,i])=>`<a href="#/${r}" data-r="${r}">${I[i]}<span>${l}</span></a>`).join('');}
function palette(){
  const items=[...NAV.map(([r,l])=>({t:'Go to '+l,a:()=>location.hash='#/'+r,k:'page'})),{t:'Toggle light / dark theme',a:toggleTheme,k:'action'},{t:'Toggle sound',a:()=>{const s=store.get().settings;s.sound=!s.sound;store.save();toast('Sound '+(s.sound?'on':'off'));},k:'action'}];
  import('./data.js').then(d=>{d.BOTS.forEach(b=>items.push({t:'Play '+b.name+' ('+b.elo+')',a:()=>location.hash='#/play',k:'bot'}));d.OPENINGS.forEach(o=>items.push({t:o.n,a:()=>location.hash='#/academy/openings',k:'opening'}));});
  const box=$('#palette'),inp=$('#palIn'),ul=$('#palList');let sel=0,list=[];
  const render=()=>{const q=inp.value.toLowerCase();list=items.filter(i=>i.t.toLowerCase().includes(q)).slice(0,30);sel=Math.min(sel,Math.max(0,list.length-1));ul.innerHTML=list.map((i,n)=>`<li class="${n===sel?'on':''}" data-n="${n}">${i.t}<small>${i.k}</small></li>`).join('');ul.querySelectorAll('li').forEach(li=>li.onclick=()=>{close();list[+li.dataset.n].a();});};
  const open=()=>{box.hidden=false;inp.value='';sel=0;render();inp.focus();};const close=()=>{box.hidden=true;};
  inp.oninput=render;inp.onkeydown=e=>{if(e.key==='Escape')close();else if(e.key==='ArrowDown'){sel=Math.min(list.length-1,sel+1);render();e.preventDefault();}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);render();e.preventDefault();}else if(e.key==='Enter'&&list[sel]){close();list[sel].a();}};
  box.onclick=e=>{if(e.target===box)close();};$('#searchBtn').onclick=open;
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}});
}
function toggleTheme(){const s=store.get().settings;s.theme=s.theme==='dark'?'light':'dark';store.save();applyTheme();}
function enterApp(){
  const intro=$('#intro');intro.classList.add('out');$('#app').hidden=false;sfx.resume();sfx.start();
  if(!location.hash||location.hash==='#')location.hash='#/home';route();
  setTimeout(()=>{intro.remove();if(introCtl)introCtl.stop();},1500);
}
let introCtl=null;
function boot(){
  applyTheme();buildNav();palette();$('#meAvatar').innerHTML=youAvatar;
  $('#themeBtn').onclick=toggleTheme;$('#burger').onclick=()=>$('#side').classList.toggle('open');
  addEventListener('hashchange',()=>{if(!$('#app').hidden)route();});store.on(refreshChrome);refreshChrome();
  const intro=$('#intro');
  const skip=sessionStorage.getItem('nexus.entered')||/[?&#]join=/.test(location.hash)||/#\/(?!home)/.test(location.hash)&&false;
  const btn=$('#enterBtn');
  const go=()=>{sessionStorage.setItem('nexus.entered','1');enterApp();};
  if(skip||matchMedia('(prefers-reduced-motion: reduce)').matches&&false){intro.remove();$('#app').hidden=false;route();getEngine();return;}
  const eng=getEngine();
  introCtl=startIntro($('#introCanvas'),{onReady:ok=>{if(!ok)intro.style.background='#000 url(assets/img/cover-1600.jpg) center/cover';}});
  eng.ready.then(()=>{$('#introLoad').style.opacity=0;btn.disabled=false;});
  setTimeout(()=>{btn.disabled=false;$('#introLoad').style.opacity=0;},6000);
  btn.onclick=go;addEventListener('keydown',function k(e){if(e.key==='Enter'&&!btn.disabled&&$('#intro')){removeEventListener('keydown',k);go();}});
  const snd=$('#skipSound');snd.onclick=()=>{const p=snd.getAttribute('aria-pressed')==='true';snd.setAttribute('aria-pressed',!p);};
}
boot();
