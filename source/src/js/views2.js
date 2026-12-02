import {Chess} from 'chess.js';
import {Board} from './board.js';
import {getEngine,cpToWin,lineScore,engineCfg} from './engine.js';
import {classify,explain,accuracy,CLASSES,winPct} from './classify.js';
import {threatReport} from './threats.js';
import {NAME} from './threats.js';
import {enginePanel,insightsPanel,evalGraph,pvText,pvToSan,fmtEval,clsBadge,clsPill} from './panels.js';
import {notify} from './achv.js';
import {downloadText} from './game.js';
import {store,eloUpdate} from './store.js';
import {sfx} from './sound.js';
import {LESSONS,OPENINGS,ecoTable} from './data.js';
import {$,$$,h,I,toast,modal,esc} from './ui.js';
const bset=()=>store.get().settings;
let PZ=null;
async function loadPuzzles(){if(PZ)return PZ;const r=await fetch('data/puzzles.json');PZ=await r.json();return PZ;}
/* ---------------- Puzzles ---------------- */
const BANDS=[['all','All levels',0,99999],['beg','Beginner · <900',0,899],['cas','Casual · 900–1299',900,1299],['int','Intermediate · 1300–1699',1300,1699],['adv','Advanced · 1700–1999',1700,1999],['exp','Expert · 2000+',2000,99999]];
const THEMES=[['all','Any theme'],['mate1','Mate in 1'],['mate2','Mate in 2'],['mate3','Mate in 3'],['mate4','Mate in 4+'],['mat','Win material'],['promo','Promotion']];
const themeOk=(p,k)=>k==='all'||(k==='mate1'&&p.t==='mateIn1')||(k==='mate2'&&p.t==='mateIn2')||(k==='mate3'&&p.t==='mateIn3')||(k==='mate4'&&/^mateIn([4-9])/.test(p.t))||(k==='mat'&&p.t==='winMaterial')||(k==='promo'&&p.t==='promotion');
export function Puzzles(root,param){
  let board,cur=null,idx=0,failed=false,hinted=false,done=false,destroyed=false,all=[];
  let mode=param==='daily'?'daily':'rated',band='all',theme='all',pos=0,pool=[];const R={on:false,end:0,score:0,strikes:0,len:180,t:null};
  const s=store.get();
  root.innerHTML=`<div class="ph"><div><h2>Puzzles</h2><p>Engine-verified tactics. Pick a mode, a level and a theme — or race the clock in Puzzle Rush.</p></div><div class="seg" id="pm" style="margin-inline-start:auto">${[['rated','Rated'],['level','By level'],['rush','Rush'],['daily','Daily']].map(([k,l])=>`<button data-m="${k}" class="${mode===k?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="pzbar card pad" id="pzbar"></div>
  <div class="game"><div class="boardcol"><div class="bwrap" style="grid-template-columns:1fr"><div id="bd" data-board="${bset().board}"></div></div></div>
  <div class="panel"><div class="card pad"><div class="kv" style="grid-template-columns:1fr 1fr 1fr"><div><small class="lbl">Puzzle rating</small><b id="prat">…</b></div><div><small class="lbl">Streak</small><b id="pstr">0</b></div><div><small class="lbl" id="pxl">Solved</small><b id="pxv">${s.puzzlesSolved}</b></div></div></div>
  <div class="card status" id="pst">Loading puzzles…</div>
  <div class="card pad" id="pinfo" style="color:var(--tx2);font-size:13px"></div>
  <div class="ctl" style="grid-template-columns:1fr 1fr"><button class="btn" id="pHint">${I.bulb.replace('<svg','<svg width="16" height="16"')} Hint</button><button class="btn" id="pSol">Show solution</button></div>
  <div class="ctl" style="grid-template-columns:1fr 1fr"><button class="btn" id="pPrev">${I.chevL.replace('<svg','<svg width="16" height="16"')} Previous</button><button class="btn pri" id="pNext" disabled>Next puzzle</button></div></div></div>`;
  const setSt=t=>{$('#pst',root).innerHTML=t;};
  const upd=()=>{$('#prat',root).textContent=s.puzzleRating;$('#pstr',root).textContent=s.streak;if(mode==='rush'){$('#pxl',root).textContent='Rush score';$('#pxv',root).textContent=R.score;}else{$('#pxl',root).textContent='Solved';$('#pxv',root).textContent=s.puzzlesSolved;}};
  function buildPool(){pool=all.filter(p=>p.r>=BANDS.find(b=>b[0]===band)[2]&&p.r<=BANDS.find(b=>b[0]===band)[3]&&themeOk(p,theme)).sort((a,b)=>a.r-b.r||a.id-b.id);}
  function bar(){const bd=$('#pzbar',root);
    if(mode==='rush'){const sc=s.rush;bd.innerHTML=`<div class="rushbar"><div class="rt" id="rt">${R.on?fmt(Math.max(0,(R.end-Date.now())/1000)):fmt(R.len)}</div><div class="rs">${[0,1,2].map(i=>`<span class="x ${i<R.strikes?'on':''}">✕</span>`).join('')}</div><div class="rpills"><button class="btn sm ${R.len===180?'on':''}" data-l="180" ${R.on?'disabled':''}>3 min</button><button class="btn sm ${R.len===300?'on':''}" data-l="300" ${R.on?'disabled':''}>5 min</button></div><button class="btn gold" id="rgo">${R.on?'Stop':'Start Rush'}</button><span class="lbl">Best: 3 min ${sc.best3} · 5 min ${sc.best5}</span></div>`;
      $$('[data-l]',bd).forEach(b=>b.onclick=()=>{R.len=+b.dataset.l;bar();});$('#rgo',bd).onclick=()=>R.on?endRush():startRush();return;}
    if(mode==='level'){bd.innerHTML=`<div class="lvlbar"><div class="pills" id="pb">${BANDS.map(([k,l])=>`<button data-b="${k}" class="${band===k?'on':''}">${l}</button>`).join('')}</div><div class="pills" id="pt">${THEMES.map(([k,l])=>`<button data-t="${k}" class="${theme===k?'on':''}">${l}</button>`).join('')}</div><div class="lvln"><span class="lbl">${pool.length} puzzles</span><span class="lbl" id="pn"></span></div></div>`;
      $$('#pb button',bd).forEach(b=>b.onclick=()=>{band=b.dataset.b;pos=0;buildPool();bar();loadAt();});$$('#pt button',bd).forEach(b=>b.onclick=()=>{theme=b.dataset.t;pos=0;buildPool();bar();loadAt();});return;}
    bd.innerHTML=mode==='daily'?`<span class="lbl">Today's puzzle is the same for everyone and changes at midnight.</span>`:`<span class="lbl">Adaptive: puzzles are picked near your puzzle rating. Switch to “By level” to choose the difficulty yourself.</span>`;}
  const fmt=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
  function pick(){const un=all.filter(p=>!s.solved[p.id]);const pl=un.length?un:all;let best=null,bd=1e9;for(const p of pl){const d=Math.abs(p.r-s.puzzleRating)+Math.random()*160;if(d<bd){bd=d;best=p;}}return best;}
  function loadAt(){if(!pool.length){setSt('No puzzles match this filter yet.');$('#pn',root)&&($('#pn',root).textContent='');return;}pos=(pos+pool.length)%pool.length;load(pool[pos]);const pn=$('#pn',root);if(pn)pn.textContent=`#${pos+1} / ${pool.length}`;}
  function nextPuzzle(){if(mode==='rated')load(pick());else if(mode==='level'){pos++;loadAt();}else if(mode==='rush'){const srt=[...all].sort((a,b)=>a.r-b.r);const w=Math.min(srt.length-1,Math.floor(R.score*7));const lo=Math.max(0,w-12),hi=Math.min(srt.length,w+14);load(srt[lo+Math.floor(Math.random()*(hi-lo))]);}else load(pick());}
  function load(p){cur=p;idx=0;failed=false;hinted=false;done=false;$('#pNext',root).disabled=true;
    const c=new Chess(p.pre);board.load(p.pre);board.setOrientation(p.c);$('#pinfo',root).innerHTML=`Rating ${p.r} · ${p.t==='winMaterial'?'Win material':p.t==='promotion'?'Promotion':p.t.replace('mateIn','Mate in ')}`;
    setSt('Watch the opponent…');
    setTimeout(()=>{if(destroyed||cur!==p)return;const m=c.move({from:p.lm.slice(0,2),to:p.lm.slice(2,4),promotion:p.lm[4]});board.setPosition(c,{from:m.from,to:m.to},true);sfx.forMove(m,c);setSt(`<b>Your move</b> — find the best ${p.c==='w'?'White':'Black'} move`);},500);}
  function onMove(m){if(done)return;const c=board.chess;const u=m.from+m.to+(m.promotion||'');const exp=cur.sol[idx];
    const mv=c.move(m);let ok=u===exp;if(!ok){ if(cur.t!=='winMaterial'&&c.isCheckmate())ok=true; }
    if(!ok){c.undo();board.setPosition(c,board.last,false);sfx.bad();
      if(mode==='rush'){R.strikes++;bar();if(R.strikes>=3){setSt('<b style="color:var(--bad)">Three strikes.</b>');return endRush();}setSt('<b style="color:var(--bad)">Strike '+R.strikes+'</b> — next puzzle');done=true;setTimeout(()=>{if(!destroyed&&R.on)nextPuzzle();},650);return;}
      if(!failed){failed=true;rate(false);}setSt('<b style="color:var(--bad)">Not the move.</b> Try again, or view the solution.');return;}
    board.setPosition(c,{from:mv.from,to:mv.to},!m.dropped);sfx.forMove(mv,c);idx++;
    if(idx>=cur.sol.length||c.isCheckmate()){return solved();}
    const r=cur.sol[idx];setTimeout(()=>{if(destroyed)return;const m2=c.move({from:r.slice(0,2),to:r.slice(2,4),promotion:r[4]});board.setPosition(c,{from:m2.from,to:m2.to},true);sfx.forMove(m2,c);idx++;if(idx>=cur.sol.length)return solved();setSt('<b style="color:var(--good)">Correct!</b> Keep going…');},450);}
  function solved(){done=true;sfx.ok();
    if(mode==='rush'){R.score++;upd();setSt('<b style="color:var(--good)">Solved +1</b>');setTimeout(()=>{if(!destroyed&&R.on)nextPuzzle();},500);return;}
    if(!failed){rate(true);}setSt(failed?'<b>Solved</b> (no rating gain after a miss)':'<b style="color:var(--good)">Puzzle solved!</b>');s.solved[cur.id]=1;s.puzzlesSolved++;s.xp+=failed?3:10;store.save();upd();$('#pNext',root).disabled=false;}
  function rate(win){if(cur._rated)return;cur._rated=true;const ch=eloUpdate(s.puzzleRating,cur.r,win?1:0,32);s.puzzleRating=Math.max(400,s.puzzleRating+ch);if(win){s.streak++;s.bestStreak=Math.max(s.bestStreak,s.streak);}else s.streak=0;store.save();upd();}
  function startRush(){R.on=true;R.score=0;R.strikes=0;R.end=Date.now()+R.len*1000;bar();upd();sfx.play('start');nextPuzzle();R.t=setInterval(()=>{const left=(R.end-Date.now())/1000;const rt=$('#rt',root);if(rt)rt.textContent=fmt(Math.max(0,left));if(left<=0)endRush();},250);}
  function endRush(){if(!R.on)return;R.on=false;clearInterval(R.t);done=true;const key=R.len===180?'best3':'best5';const nb=R.score>s.rush[key];if(nb){s.rush[key]=R.score;store.save();}bar();upd();setSt(`<b>Rush over:</b> ${R.score} solved${nb?' — new best!':''}`);sfx.play(nb?'achievement':'notify');}
  board=new Board($('#bd',root),{orientation:'w',highlight:bset().highlight,legalDots:bset().dots,animate:bset().animate,canMove:c=>!done&&cur&&idx%2===0&&c.turn()===cur.c&&(mode!=='rush'||R.on),onMove});
  $('#pHint',root).onclick=()=>{if(!cur||done)return;hinted=true;if(mode!=='rush'&&!failed){failed=true;rate(false);}board.setHint([cur.sol[idx].slice(0,2)]);};
  $('#pSol',root).onclick=()=>{if(!cur||done||mode==='rush')return;if(!failed){failed=true;rate(false);}const c=board.chess;const u=cur.sol[idx];board.setArrows([{from:u.slice(0,2),to:u.slice(2,4),color:'#37d67a'}]);setSt('Solution: <b>'+c.moves({verbose:true}).find(m=>m.from+m.to+(m.promotion||'')===u).san+'</b>');};
  $('#pNext',root).onclick=()=>nextPuzzle();
  $('#pPrev',root).onclick=()=>{if(mode==='level'){pos--;loadAt();}else toast('Previous is available in “By level” mode');};
  $$('#pm button',root).forEach(b=>b.onclick=()=>{if(R.on)endRush();mode=b.dataset.m;$$('#pm button',root).forEach(x=>x.classList.toggle('on',x===b));done=false;buildPool();bar();upd();
    if(mode==='rush'){{const e=new Chess();e.clear();board.setPosition(e,null,false);}done=true;setSt('Press <b>Start Rush</b>. Three strikes and you are out.');$('#pinfo',root).textContent='';}
    else if(mode==='level'){pos=0;loadAt();}else if(mode==='daily')loadDaily();else load(pick());});
  function loadDaily(){const d=new Date();const k=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);load(all[k%all.length]);}
  loadPuzzles().then(p=>{if(destroyed)return;all=p;buildPool();bar();upd();if(mode==='daily')loadDaily();else load(pick());}).catch(()=>setSt('Could not load puzzles.'));
  return()=>{destroyed=true;clearInterval(R.t);board.destroy();};
}
/* ---------------- Academy ---------------- */
export function Academy(root,param){
  const s=store.get();
  if(param&&param.startsWith('op')){return Openings(root);}
  if(param){const L=LESSONS.find(l=>l.id===param);if(L)return Lesson(root,L);}
  root.innerHTML=`<div class="ph"><div><h2>Chess Academy</h2><p>Short lessons with a hands-on check at the end. Learn, then practise.</p></div><div class="seg" style="margin-left:auto"><button class="on">Lessons</button><button onclick="location.hash='#/academy/openings'">Openings</button></div></div>
  <div class="grid2">${LESSONS.map((l,i)=>`<a class="card lcard" href="#/academy/${l.id}">${s.lessons[l.id]?'<span class="done">✓</span>':''}<small>${l.lv}</small><h3 style="margin:4px 0 6px;font-size:18px">${i+1}. ${l.t}</h3><p style="color:var(--tx2);font-size:13px">${l.body[0].slice(0,100)}…</p></a>`).join('')}</div>`;
}
function Lesson(root,L){
  const s=store.get();let board;
  root.innerHTML=`<div class="ph"><div><h2>${L.t}</h2><p>${L.lv}</p></div><a class="btn sm" href="#/academy" style="margin-left:auto">← All lessons</a></div>
  <div class="lesson"><div id="bd" data-board="${bset().board}"></div><div><div class="card pad">${L.body.map(p=>`<p style="margin-bottom:12px;color:var(--tx2);font-size:15px;line-height:1.6">${p}</p>`).join('')}</div>
  ${L.q?`<div class="card pad" style="margin-top:16px"><div class="lbl" style="letter-spacing:.1em;text-transform:uppercase">Try it</div><p style="margin:6px 0 4px;font-size:16px">${L.q.p}</p><div class="chk" id="qst">Make your move on the board.</div></div>`:`<div class="card pad" style="margin-top:16px"><button class="btn pri" id="done">Mark as read</button></div>`}</div></div>`;
  board=new Board($('#bd',root),{orientation:new Chess(L.fen).turn(),interactive:!!L.q,highlight:bset().highlight,legalDots:bset().dots,onMove:m=>{
    const u=m.from+m.to+(m.promotion||'');if(L.q.a.includes(u)){const c=board.chess;const mv=c.move(m);board.setPosition(c,{from:mv.from,to:mv.to},true);sfx.ok();$('#qst',root).innerHTML='<b style="color:var(--good)">Correct!</b> Lesson complete.';if(!s.lessons[L.id]){s.lessons[L.id]=1;s.xp+=25;store.save();toast('+25 XP');}}else{sfx.bad();$('#qst',root).innerHTML='<b style="color:var(--bad)">Not quite.</b> Try again.';board.load(L.q.fen);}}});
  board.load(L.q?L.q.fen:L.fen);
  const d=$('#done',root);if(d)d.onclick=()=>{if(!s.lessons[L.id]){s.lessons[L.id]=1;s.xp+=10;store.save();}toast('Lesson saved');location.hash='#/academy';};
  return()=>board.destroy();
}
function Openings(root){
  let board,cur=OPENINGS[0],ply=0,mv=[];
  root.innerHTML=`<div class="ph"><div><h2>Openings</h2><p>Step through the main ideas and see the plan behind each line.</p></div><div class="seg" style="margin-left:auto"><button onclick="location.hash='#/academy'">Lessons</button><button class="on">Openings</button></div></div>
  <div class="setup" style="grid-template-columns:minmax(0,520px) 1fr"><div><div id="bd" data-board="${bset().board}"></div><div class="ctl" style="margin-top:12px;grid-template-columns:repeat(3,1fr)"><button class="btn" id="o0">⏮ Start</button><button class="btn" id="o1">◀ Back</button><button class="btn" id="o2">Next ▶</button></div></div>
  <div><div class="card pad" id="oinfo"></div><div class="grid2" id="olist" style="margin-top:16px;grid-template-columns:repeat(auto-fill,minmax(180px,1fr))"></div></div></div>`;
  board=new Board($('#bd',root),{interactive:false,highlight:true});
  function setup(){const c=new Chess();mv=[];for(const t of cur.m.split(' ')){const m=c.move(t);mv.push(m);}ply=mv.length;show();$('#oinfo',root).innerHTML=`<h3 style="font-size:22px;margin-bottom:6px">${cur.n}</h3><div style="font-family:ui-monospace,monospace;color:var(--tx);margin-bottom:10px">${cur.m.split(' ').map((m,i)=>(i%2?'':(i/2+1)+'. ')+m).join(' ')}</div><p style="color:var(--tx2)">${cur.d}</p><a class="btn sm" style="margin-top:14px" href="#/analysis" id="oan">Open in Analysis</a>`;
    $('#oan',root).onclick=()=>{const c=new Chess();for(const t of cur.m.split(' '))c.move(t);sessionStorage.setItem('nexus.review',c.pgn());};}
  function show(){const c=new Chess();for(let i=0;i<ply;i++)c.move(mv[i].san);board.setPosition(c,ply?{from:mv[ply-1].from,to:mv[ply-1].to}:null,true);}
  $('#olist',root).innerHTML=OPENINGS.map((o,i)=>`<button class="card lcard" data-i="${i}" style="text-align:left;padding:12px 14px"><b>${o.n}</b></button>`).join('');
  $$('#olist button',root).forEach(b=>b.onclick=()=>{cur=OPENINGS[+b.dataset.i];setup();});
  $('#o0',root).onclick=()=>{ply=0;show();};$('#o1',root).onclick=()=>{ply=Math.max(0,ply-1);show();};$('#o2',root).onclick=()=>{ply=Math.min(mv.length,ply+1);show();};
  setup();return()=>board.destroy();
}
/* ---------------- Analysis Studio ---------------- */
export function Analysis(root){
  let board,fens=[],sans=[],last=[],ply=0,rv=null,destroyed=false,analysing=false,headers={},tab='overview',liveLines=[];const eng=getEngine();let liveTok=0;let ecoT=null;ecoTable().then(t=>ecoT=t);
  let gameId=null;let tvOn=false;
  const col=()=>board.o.orientation;
  root.innerHTML=`<div class="studio">
   <div class="sbar card"><div class="sbt"><h2>Analysis Studio</h2><span class="sub" id="sinfo">Paste a PGN/FEN, play moves, or review a game.</span></div>
    <div class="sact"><button class="btn sm" id="aTV">${I.eye.replace('<svg','<svg width="16" height="16"')} Threat Vision</button><button class="btn sm" id="aFlip">${I.flip.replace('<svg','<svg width="16" height="16"')} Flip</button><button class="btn sm gold" id="aRev">Review Game</button></div></div>
   <div class="smain">
    <div class="sboard"><div class="bwrap"><div class="evalbar" id="evb"><i></i><span>0.0</span></div><div id="bd" data-board="${bset().board}"></div></div>
      <div class="nav4 sn"><button id="aF" aria-label="First">${I.first.replace('<svg','<svg width="20" height="20"')}</button><button id="aPrev" aria-label="Previous">${I.prev.replace('<svg','<svg width="20" height="20"')}</button><button id="aNext" aria-label="Next">${I.next.replace('<svg','<svg width="20" height="20"')}</button><button id="aL" aria-label="Last">${I.last.replace('<svg','<svg width="20" height="20"')}</button></div>
      <div class="card gcard"><div class="gh"><b>Evaluation graph</b><small id="gnote">Run a review to fill the graph</small></div><svg class="graph2" id="graph" viewBox="0 0 400 100" preserveAspectRatio="none"></svg></div></div>
    <aside class="spanel card"><div class="tabs" role="tablist">${[['overview','Overview','analysis'],['moves','Moves','list'],['analysis','Analysis','search'],['insights','Insights','bulb'],['engines','Engines','cpu']].map(([k,l,i])=>`<button role="tab" data-t="${k}" class="${k===tab?'on':''}">${I[i].replace('<svg','<svg width="20" height="20"')}<span>${l}</span></button>`).join('')}<button class="colp" id="colp" aria-label="Collapse panel" title="Collapse / expand panel">${I.panel.replace('<svg','<svg width="18" height="18"')}</button></div><div class="tabbody" id="tb"></div>
     <div class="sfoot"><button class="btn sm" id="bImp">${I.upload.replace('<svg','<svg width="15" height="15"')} Import PGN</button><button class="btn sm" id="bExp">${I.download.replace('<svg','<svg width="15" height="15"')} Export PGN</button><button class="btn sm" id="bSave">${I.save.replace('<svg','<svg width="15" height="15"')} Save Game</button><button class="btn sm" id="bPlay">Play Again</button><button class="btn sm" id="bHome">Return Home</button></div></aside></div>
   <div class="card pad imp" id="impBox" hidden><textarea id="pgn" placeholder="Paste PGN or FEN here"></textarea><div style="display:flex;gap:8px;margin-top:8px"><button class="btn sm gold" id="aLoad">Load</button><button class="btn sm" id="aFile">Open .pgn file</button><button class="btn sm" id="aCancel">Close</button><input type="file" id="fileIn" accept=".pgn,.txt" hidden></div></div></div>`;
  board=new Board($('#bd',root),{highlight:bset().highlight,legalDots:bset().dots,animate:bset().animate,onMove:m=>{const c=new Chess(fens[ply]);let mv;try{mv=c.move(m);}catch(e){return;}
    fens=fens.slice(0,ply+1);sans=sans.slice(0,ply);last=last.slice(0,ply);sans.push(mv.san);fens.push(c.fen());last.push({from:mv.from,to:mv.to});rv=null;gameId=null;go(ply+1,false,!m.dropped);sfx.forMove(mv,c);}});
  const phaseOf=i=>{const c=new Chess(fens[i]);let m=0;for(const r of c.board())for(const p of r)if(p&&p.type!=='k'&&p.type!=='p')m+=({q:9,r:5,b:3,n:3})[p.type];return i<=20?'opening':m<=26?'endgame':'middlegame';};
  function load(text,id){text=text.trim();fens=[];sans=[];last=[];headers={};gameId=id||null;
    try{const c=new Chess();if(/^[rnbqkpRNBQKP1-8\/]+ [wb] /.test(text)){fens=[new Chess(text).fen()];}else{c.loadPgn(text);headers=c.getHeaders();const hist=c.history({verbose:true});const d=new Chess(headers.FEN||undefined);fens=[d.fen()];for(const m of hist){d.move(m.san);sans.push(m.san);last.push({from:m.from,to:m.to});fens.push(d.fen());}}}
    catch(e){toast('Could not read that PGN/FEN');if(!fens.length)fens=[new Chess().fen()];}
    if(!fens.length)fens=[new Chess().fen()];rv=null;ply=0;go(sans.length,true);info();}
  function info(){$('#sinfo',root).textContent=(headers.White||headers.Black)?`${headers.White||'?'} vs ${headers.Black||'?'}${headers.Result&&headers.Result!=='*'?' · '+headers.Result:''}`:'Free analysis board';}
  const pgnNow=()=>{const c=new Chess(fens[0]);for(const k of Object.keys(headers))try{c.setHeader(k,headers[k]);}catch(e){}for(const s of sans)c.move(s);return c.pgn();};
  const clsOf=i=>rv&&rv.cls[i];
  function showBadge(){const k=ply-1;const c=clsOf(k);if(k>=0&&c&&CLASSES[c.c])board.setBadge(last[k].to,CLASSES[c.c]);else board.setBadge(null);}
  function tvUpdate(){if(!tvOn){board.setThreat(null);return;}const rep=threatReport(board.chess.fen(),new Chess(fens[ply]).turn()==='w'?'b':'w');/* protect the side that just moved */
    const me=new Chess(fens[ply]).turn()==='w'?'b':'w';const r=threatReport(board.chess.fen(),me);board.setThreat({squares:r.squares,pieces:r.mine.map(x=>x.sq),targets:r.theirs.map(x=>x.sq),arrows:[...r.arrows.all.map(a=>({from:a.from,to:a.to,color:'rgba(230,57,70,.8)'})),...r.arrows.theirs.map(a=>({from:a.from,to:a.to,color:'rgba(217,178,90,.85)',dash:'6 6'}))]});}
  function go(p,quiet,animate=true){ply=Math.max(0,Math.min(fens.length-1,p));board.load(fens[ply],ply?last[ply-1]:null,animate&&!quiet);showBadge();tvUpdate();renderTab();drawGraph();live();}
  /* ---------- live engine (current position) ---------- */
  async function live(){const tok=++liveTok;const fen=fens[ply];if(analysing)return;const cfgE=engineCfg();
    const paint=ls=>{ls=[...ls].sort((a,b)=>a.multipv-b.multipv);liveLines=ls;if(ls[0]){const wp=winPct(ls[0]);const e=$('#evb',root);if(e){e.firstElementChild.style.height=wp+'%';e.querySelector('span').textContent=ls[0].mate!=null?'M'+Math.abs(ls[0].mate):(Math.abs(ls[0].cp)/100).toFixed(1);}
        if(!analysing){const b=ls[0].pv[0];board.setArrows([{from:b.slice(0,2),to:b.slice(2,4),color:'rgba(55,214,122,.8)'}]);}}
      if(tab==='analysis')paintLines();};
    try{const r=await eng.search({fen,movetime:cfgE.movetime,depth:null,multipv:cfgE.multipv,onInfo:ls=>{if(tok!==liveTok||destroyed)return;paint(Object.values(ls));}});if(tok===liveTok&&!destroyed)paint(r.lines);}catch(e){}}
  function paintLines(){const el=$('#lnBox',root);if(!el)return;el.innerHTML=liveLines.map(l=>`<div class="ln"><b>${fmtEval(l)}</b><span>${pvText(fens[ply],l.pv,9)}</span><small>d${l.depth}</small></div>`).join('')||'<div class="ln"><span>Thinking…</span></div>';}
  /* ---------- full review ---------- */
  async function review(deep){if(analysing||fens.length<2){if(fens.length<2)toast('Load or play a game first');return;}analysing=true;liveTok++;await eng.stop();board.setArrows([]);const btn=$('#aRev',root);btn.disabled=true;const cfgE=engineCfg();const depth=deep?Math.max(cfgE.depth+4,18):Math.min(cfgE.depth,14);
    const N=fens.length;const ev=[],lines=[];
    for(let i=0;i<N;i++){if(destroyed)return;btn.textContent=`${Math.round(i/N*100)}%`;const c=new Chess(fens[i]);
      if(c.isGameOver()){ev[i]={wp:c.isCheckmate()?(c.turn()==='w'?0:100):50,best:null,second:null,lines:[]};continue;}
      const r=await eng.search({fen:fens[i],depth,multipv:2});const l=r.lines[0];ev[i]={wp:winPct(l),best:r.best,second:r.lines[1]?winPct(r.lines[1]):null,lines:r.lines};}
    const t=ecoT||await ecoTable();const cls=[],losses={w:[],b:[]},phase={opening:{w:[],b:[]},middlegame:{w:[],b:[]},endgame:{w:[],b:[]}};const counts={w:{},b:{}};let cpl={w:[],b:[]};
    for(let i=0;i<N-1;i++){const white=new Chess(fens[i]).turn()==='w';const side=white?'w':'b';const mvC=new Chess(fens[i]);const mv=mvC.move(sans[i]);
      const inBook=i<20&&t.some(o=>o.sans.length>=i+1&&sans.slice(0,i+1).every((s,k)=>o.sans[k]===s));
      const info={fenBefore:fens[i],move:{from:mv.from,to:mv.to,promotion:mv.promotion,san:mv.san,piece:mv.piece,captured:mv.captured},bestUci:ev[i].best,wpBefore:ev[i].wp,wpAfter:ev[i+1].wp,second:ev[i].second,inBook,engineLines:ev[i].lines.length};
      const res=classify(info);const bSan=ev[i].best?pvToSan(fens[i],[ev[i].best],1)[0]:null;const line=ev[i].lines[0]?pvText(fens[i],ev[i].lines[0].pv,6):'';
      const ex=explain(info,res,bSan,ev[i].lines[0]||{cp:0},ev[i+1].lines[0]||{cp:0},line);
      let tactic='';try{const after=new Chess(fens[i+1]);const rep=threatReport(fens[i+1],side);const h2=rep.mine.find(x=>x.undefended&&x.piece!=='k');if(h2&&['inaccuracy','mistake','blunder','miss'].includes(res.c))tactic=`leaves your ${NAME[h2.piece]} on ${h2.sq} undefended and attacked.`;
        if(ev[i+1].lines[0]&&ev[i+1].lines[0].mate!=null&&((ev[i+1].lines[0].mate>0)!==white))tactic=(tactic?tactic+' ':'')+'The engine now sees a forced mate against you.';}catch(e){}
      cls[i]={c:res.c,loss:res.loss,text:ex.text,before:ex.before,after:ex.after,best:bSan,line,tactic,side,ph:phaseOf(i)};
      losses[side].push(res.loss);phase[cls[i].ph][side].push(res.loss);counts[side][res.c]=(counts[side][res.c]||0)+1;
      const cp0=ev[i].lines[0],cp1=ev[i+1].lines[0];if(cp0&&cp1&&cp0.cp!=null&&cp1.cp!=null){const d=white?cp0.cp-cp1.cp:cp1.cp-cp0.cp;cpl[side].push(Math.max(0,Math.min(1000,d)));}}
    const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0;
    rv={ev,cls,wp:ev.map(e=>e.wp),acc:{w:accuracy(losses.w),b:accuracy(losses.b)},counts,acpl:{w:avg(cpl.w),b:avg(cpl.b)},phase:Object.fromEntries(Object.entries(phase).map(([k,v])=>[k,{w:v.w.length?accuracy(v.w):null,b:v.b.length?accuracy(v.b):null}])),depth};
    analysing=false;btn.disabled=false;btn.textContent='Review Game';
    // persist summary on the stored game, count brilliants once
    const s=store.get();const g=gameId?s.games.find(x=>String(x.id)===String(gameId)):null;if(g&&!g.review){g.review={acc:rv.acc,counts:rv.counts,acpl:rv.acpl};const mc=g.color||'w';const b=(rv.counts[mc]||{}).brilliant||0;if(b){s.brilliants+=b;notify(`${b} brilliant move${b>1?'s':''} found in review`,'brilliant');sfx.play('brilliant');}store.save();}
    $('#gnote',root).textContent='Click anywhere on the graph to jump to that position';tab='overview';go(ply);toast('Review complete');}
  function drawGraph(){const g=$('#graph',root);evalGraph(g,rv?rv.wp:[],ply,p=>go(p));}
  /* ---------- tabs ---------- */
  function movesTable(){const st=new Chess(fens[0]).turn()==='b';let s='';if(st)s+=`<span class="n">1…</span><span></span>`;const off=st?1:0;
    for(let k=0;k<sans.length;k++){const white=((k+off)%2===0);const c=clsOf(k);const cell=`<button data-i="${k+1}" class="${ply===k+1?'on':''}">${sans[k]}${c?clsBadge(c.c):''}</button>`;if(white){s+=`<span class="n">${Math.floor((k+off)/2)+1}.</span>`+cell;if(k===sans.length-1)s+='<span></span>';}else s+=cell;}
    return s||'<span class="mv-empty">No moves yet — drag a piece or load a game</span>';}
  function detail(){const k=ply-1;const c=clsOf(k);if(!c)return rv?'<p class="note2 pad">Select a move to see its classification.</p>':'<p class="note2 pad">Run “Review Game” to classify every move with engine analysis.</p>';
    return `<div class="mdet"><div>${clsPill(c.c)} <b>${sans[k]}</b> <small>${c.side==='w'?'White':'Black'}</small></div><p>${c.text}</p><div class="kvs"><div><small>Eval before</small><b>${c.before}</b></div><div><small>Eval after</small><b>${c.after}</b></div><div><small>Best move</small><b>${c.best||'—'}</b></div></div>${c.line?`<p class="note2">Engine expected: <span class="mono">${c.line}</span></p>`:''}${c.tactic?`<p class="note2">Tactical consequence: ${c.tactic}</p>`:''}</div>`;}
  const NAMEP={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'};
  function overview(){if(!rv)return `<div class="empty pad">${I.analysis.replace('<svg','<svg width="34" height="34"')}<p>Review the game to see accuracy, classifications and key moments.</p><button class="btn gold" id="ovGo">Review Game</button></div>`;
    const names=[headers.White||'White',headers.Black||'Black'];const order=['brilliant','great','best','excellent','good','book','inaccuracy','mistake','miss','blunder'];
    const row=(c)=>`<tr><td>${clsPill(c)}</td><td>${rv.counts.w[c]||0}</td><td>${rv.counts.b[c]||0}</td></tr>`;
    const key=rv.cls.map((c,i)=>({c,i})).filter(x=>x.c&&['brilliant','great','miss','mistake','blunder'].includes(x.c.c));
    return `<div class="accs"><div><small>${esc(names[0])}</small><b>${rv.acc.w}%</b><span>ACPL ${rv.acpl.w}</span></div><div><small>${esc(names[1])}</small><b>${rv.acc.b}%</b><span>ACPL ${rv.acpl.b}</span></div></div>
     <table class="ctab"><thead><tr><th></th><th>White</th><th>Black</th></tr></thead><tbody>${order.map(row).join('')}</tbody></table>
     <div class="phs">${['opening','middlegame','endgame'].map(p=>`<div><small>${p[0].toUpperCase()+p.slice(1)}</small><b>${rv.phase[p].w==null?'—':rv.phase[p].w+'%'} <i>/</i> ${rv.phase[p].b==null?'—':rv.phase[p].b+'%'}</b></div>`).join('')}</div>
     <div class="tl"><b>Key moments</b>${key.length?key.map(({c,i})=>`<button class="tli" data-i="${i+1}"><span class="tln">${Math.floor(i/2)+1}${i%2?'…':'.'}</span>${clsPill(c.c)}<span class="ts"><b>${sans[i]}</b> <small>${c.before} → ${c.after}${c.best&&['mistake','blunder','miss','inaccuracy'].includes(c.c)?' · better '+c.best:''}</small></span></button>`).join(''):'<p class="note2">No brilliant, great or critical moments.</p>'}</div>
     <div class="rbtns"><button class="btn sm" id="ovDeep">Analyze Deeper</button></div>`;}
  function renderTab(){const el=$('#tb',root);$$('.spanel .tabs [data-t]',root).forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
    if(tab==='overview'){el.innerHTML=overview();const g=$('#ovGo',el);if(g)g.onclick=()=>review(false);const d=$('#ovDeep',el);if(d)d.onclick=()=>review(true);$$('.tli',el).forEach(b=>b.onclick=()=>go(+b.dataset.i));}
    else if(tab==='moves'){el.innerHTML=`<div class="mvwrap full"><div class="moves" id="mvO">${movesTable()}</div></div>${detail()}`;$$('.moves button',el).forEach(b=>b.onclick=()=>go(+b.dataset.i));const on=$('.moves button.on',el);if(on)on.scrollIntoView({block:'nearest'});}
    else if(tab==='analysis'){const alt=rv&&rv.ev[ply]&&rv.ev[ply].lines;el.innerHTML=`<div class="lines2"><b class="sech">Engine lines · ${engineCfg().multipv} PV · live</b><div id="lnBox"></div>${rv&&ply>0&&clsOf(ply-1)?`<p class="note2">Reviewed at depth ${rv.depth}. Best before this move: <b>${clsOf(ply-1).best||'—'}</b>.</p>`:''}</div>`;paintLines();}
    else if(tab==='insights'){const me=new Chess(fens[ply]).turn()==='w'?'b':'w';insightsPanel(el,fens[ply],new Chess(fens[ply]).turn(),sans.slice(0,ply),{games:store.get().games,onSquare:sq=>{board.setHint([sq]);setTimeout(()=>board.setHint(null),1600);}});}
    else enginePanel(el);}
  $$('.spanel .tabs [data-t]',root).forEach(b=>b.onclick=()=>{tab=b.dataset.t;renderTab();if(tab==='analysis')live();});
  $('#colp',root).onclick=()=>root.querySelector('.smain').classList.toggle('collapsed');
  $('#aFlip',root).onclick=()=>board.flip();$('#aPrev',root).onclick=()=>go(ply-1);$('#aNext',root).onclick=()=>go(ply+1);$('#aF',root).onclick=()=>go(0);$('#aL',root).onclick=()=>go(fens.length-1);$('#aRev',root).onclick=()=>review(false);
  $('#aTV',root).onclick=()=>{tvOn=!tvOn;$('#aTV',root).classList.toggle('on',tvOn);tvUpdate();};
  $('#bImp',root).onclick=()=>{$('#impBox',root).hidden=false;$('#pgn',root).focus();};$('#aCancel',root).onclick=()=>$('#impBox',root).hidden=true;
  $('#aLoad',root).onclick=()=>{load($('#pgn',root).value);$('#impBox',root).hidden=true;};
  $('#aFile',root).onclick=()=>$('#fileIn',root).click();$('#fileIn',root).onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{$('#pgn',root).value=t;load(t);$('#impBox',root).hidden=true;});};
  $('#bExp',root).onclick=()=>{if(fens.length<2){toast('No moves to export');return;}downloadText('nexus-analysis.pgn',pgnNow());};
  $('#bSave',root).onclick=()=>{if(!sans.length){toast('Nothing to save');return;}const s=store.get();s.saved=s.saved||[];s.saved.unshift({id:Date.now(),t:Date.now(),pgn:pgnNow(),opp:(headers.White||'?')+' vs '+(headers.Black||'?'),moves:sans.length});s.saved=s.saved.slice(0,40);store.save();toast('Saved to History');};
  $('#bPlay',root).onclick=()=>location.hash='#/play';$('#bHome',root).onclick=()=>location.hash='#/home';
  const keyh=e=>{if(e.target.matches('textarea,input'))return;if(e.key==='ArrowLeft')go(ply-1);if(e.key==='ArrowRight')go(ply+1);if(e.key==='ArrowUp')go(0);if(e.key==='ArrowDown')go(fens.length-1);};addEventListener('keydown',keyh);
  const saved=sessionStorage.getItem('nexus.review');const sid=sessionStorage.getItem('nexus.reviewId');
  if(saved){sessionStorage.removeItem('nexus.review');sessionStorage.removeItem('nexus.reviewId');load(saved,sid);if(sid&&fens.length>1)setTimeout(()=>review(false),150);}else{fens=[new Chess().fen()];go(0,true);}
  return()=>{destroyed=true;liveTok++;removeEventListener('keydown',keyh);board.destroy();eng.stop();};
}
