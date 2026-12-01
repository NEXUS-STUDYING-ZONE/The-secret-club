import {Chess} from 'chess.js';
import {Board} from './board.js';
import {getEngine,cpToWin,lineScore} from './engine.js';
import {store,eloUpdate} from './store.js';
import {sfx} from './sound.js';
import {LESSONS,OPENINGS} from './data.js';
import {$,$$,h,I,toast,modal,esc} from './ui.js';
const bset=()=>store.get().settings;
let PZ=null;
async function loadPuzzles(){if(PZ)return PZ;const r=await fetch('data/puzzles.json');PZ=await r.json();return PZ;}
/* ---------------- Puzzles ---------------- */
export function Puzzles(root){
  let board,cur=null,idx=0,failed=false,hinted=false,done=false,destroyed=false,all=[];
  root.innerHTML=`<div class="ph"><div><h2>Puzzles</h2><p>Engine-verified tactics. Every puzzle has exactly one winning idea.</p></div></div>
  <div class="game"><div class="boardcol"><div class="bwrap" style="grid-template-columns:1fr"><div id="bd" data-board="${bset().board}"></div></div></div>
  <div class="panel"><div class="card pad"><div class="kv" style="grid-template-columns:1fr 1fr"><div><small class="lbl">Puzzle rating</small><b id="prat">…</b></div><div><small class="lbl">Streak</small><b id="pstr">0</b></div></div></div>
  <div class="card status" id="pst">Loading puzzles…</div>
  <div class="card pad" id="pinfo" style="color:var(--tx2);font-size:13px"></div>
  <div class="ctl" style="grid-template-columns:1fr 1fr"><button class="btn" id="pHint">${I.bulb.replace('<svg','<svg width="16" height="16"')} Hint</button><button class="btn" id="pSol">Show solution</button></div>
  <button class="btn pri" id="pNext" style="padding:13px" disabled>Next puzzle</button></div></div>`;
  const s=store.get();
  function setSt(t){$('#pst',root).innerHTML=t;}
  function upd(){$('#prat',root).textContent=s.puzzleRating;$('#pstr',root).textContent=s.streak;}
  function pick(){const un=all.filter(p=>!s.solved[p.id]);const pool=un.length?un:all;let best=null,bd=1e9;for(const p of pool){const d=Math.abs(p.r-s.puzzleRating)+Math.random()*160;if(d<bd){bd=d;best=p;}}return best;}
  function load(p){cur=p;idx=0;failed=false;hinted=false;done=false;$('#pNext',root).disabled=true;
    const c=new Chess(p.pre);board.load(p.pre);board.setOrientation(p.c);$('#pinfo',root).innerHTML=`Rating ${p.r} · ${p.t==='winMaterial'?'Win material':p.t.replace('mateIn','Mate in ')}`;
    setSt('Watch the opponent…');
    setTimeout(()=>{if(destroyed)return;const m=c.move({from:p.lm.slice(0,2),to:p.lm.slice(2,4),promotion:p.lm[4]});board.setPosition(c,{from:m.from,to:m.to},true);sfx.move();setSt(`<b>Your move</b> — find the best ${p.c==='w'?'White':'Black'} move`);},500);}
  function onMove(m){if(done)return;const c=board.chess;const u=m.from+m.to+(m.promotion||'');const exp=cur.sol[idx];
    const mv=c.move(m);let ok=u===exp;if(!ok){ if(cur.t!=='winMaterial'&&c.isCheckmate())ok=true; }
    if(!ok){c.undo();board.setPosition(c,board.last,false);sfx.bad();if(!failed){failed=true;rate(false);}setSt('<b style="color:var(--bad)">Not the move.</b> Try again, or view the solution.');return;}
    board.setPosition(c,{from:mv.from,to:mv.to},true);sfx.forMove(mv,c);idx++;
    if(idx>=cur.sol.length||c.isCheckmate()){return solved();}
    const r=cur.sol[idx];setTimeout(()=>{if(destroyed)return;const m2=c.move({from:r.slice(0,2),to:r.slice(2,4),promotion:r[4]});board.setPosition(c,{from:m2.from,to:m2.to},true);sfx.forMove(m2,c);idx++;if(idx>=cur.sol.length)return solved();setSt('<b style="color:var(--good)">Correct!</b> Keep going…');},450);}
  function solved(){done=true;sfx.ok();if(!failed){rate(true);}setSt(failed?'<b>Solved</b> (no rating gain after a miss)':'<b style="color:var(--good)">Puzzle solved!</b>');s.solved[cur.id]=1;if(!hinted||true){s.puzzlesSolved++;s.xp+=failed?3:10;}store.save();upd();$('#pNext',root).disabled=false;}
  function rate(win){if(cur._rated)return;cur._rated=true;const ch=eloUpdate(s.puzzleRating,cur.r,win?1:0,32);s.puzzleRating=Math.max(400,s.puzzleRating+ch);if(win){s.streak++;s.bestStreak=Math.max(s.bestStreak,s.streak);}else s.streak=0;store.save();upd();}
  board=new Board($('#bd',root),{orientation:'w',highlight:bset().highlight,legalDots:bset().dots,animate:bset().animate,canMove:c=>!done&&cur&&idx%2===0&&c.turn()===cur.c,onMove});
  $('#pHint',root).onclick=()=>{if(!cur||done)return;hinted=true;if(!failed){failed=true;rate(false);}board.setHint([cur.sol[idx].slice(0,2)]);};
  $('#pSol',root).onclick=()=>{if(!cur||done)return;if(!failed){failed=true;rate(false);}const c=board.chess;const u=cur.sol[idx];board.setArrows([{from:u.slice(0,2),to:u.slice(2,4),color:'#37d67a'}]);setSt('Solution: <b>'+c.moves({verbose:true}).find(m=>m.from+m.to+(m.promotion||'')===u).san+'</b>');};
  $('#pNext',root).onclick=()=>load(pick());
  loadPuzzles().then(p=>{if(destroyed)return;all=p;upd();load(pick());}).catch(()=>setSt('Could not load puzzles.'));
  return()=>{destroyed=true;board.destroy();};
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
/* ---------------- Analysis / Review ---------------- */
const CLS=[['blunder',30,'Blunder','??'],['mistake',20,'Mistake','?'],['inaccuracy',10,'Inaccuracy','?!']];
export function Analysis(root){
  let board,fens=[],sans=[],last=[],ply=0,evals=null,bests=null,destroyed=false,analysing=false,headers={};const eng=getEngine();let liveTok=0;
  root.innerHTML=`<div class="ph"><div><h2>Analysis</h2><p>Paste a PGN or FEN, or review any of your games. Full engine review with move classification and accuracy.</p></div></div>
  <div class="game"><div class="boardcol"><div class="bwrap"><div class="evalbar" id="evb"><i></i><span>0.0</span></div><div id="bd" data-board="${bset().board}"></div></div>
  <svg class="graph" id="graph" viewBox="0 0 400 100" preserveAspectRatio="none" style="margin-top:12px;display:none"></svg></div>
  <div class="panel"><div class="card lines" id="lines"><div>Engine ready…</div></div><div class="card moves" id="mv" style="max-height:230px"></div>
  <div class="card pad" id="acc" hidden></div>
  <div class="ctl"><button class="btn" id="aFlip">Flip</button><button class="btn" id="aPrev">◀</button><button class="btn" id="aNext">▶</button><button class="btn pri" id="aRev">Review</button></div>
  <details class="card pad"><summary style="cursor:pointer">Load PGN / FEN</summary><textarea id="pgn" placeholder="Paste PGN or FEN here" style="margin:10px 0"></textarea><div style="display:flex;gap:8px"><button class="btn sm" id="aLoad">Load</button><button class="btn sm" id="aCopy">Copy PGN</button></div></details></div></div>`;
  board=new Board($('#bd',root),{highlight:bset().highlight,legalDots:bset().dots,animate:bset().animate,onMove:m=>{const c=new Chess(fens[ply]);let mv;try{mv=c.move(m);}catch(e){return;}
    // branching: truncate and append
    fens=fens.slice(0,ply+1);sans=sans.slice(0,ply);last=last.slice(0,ply);sans.push(mv.san);fens.push(c.fen());last.push({from:mv.from,to:mv.to});evals=null;bests=null;$('#graph',root).style.display='none';$('#acc',root).hidden=true;go(ply+1);sfx.forMove(mv,c);}});
  function load(text){text=text.trim();fens=[];sans=[];last=[];headers={};
    try{const c=new Chess();if(/^[rnbqkpRNBQKP1-8\/]+ [wb] /.test(text)){const c2=new Chess(text);fens=[c2.fen()];}else{c.loadPgn(text);headers=c.getHeaders();const hist=c.history({verbose:true});const d=new Chess(headers.FEN||undefined);fens=[d.fen()];for(const m of hist){d.move(m.san);sans.push(m.san);last.push({from:m.from,to:m.to});fens.push(d.fen());}}}
    catch(e){toast('Could not read that PGN/FEN');if(!fens.length)fens=[new Chess().fen()];}
    if(!fens.length)fens=[new Chess().fen()];evals=null;bests=null;$('#graph',root).style.display='none';$('#acc',root).hidden=true;go(sans.length?0:0,true);if(sans.length)go(sans.length);}
  function pgnNow(){const c=new Chess(fens[0]);for(const s of sans)c.move(s);return c.pgn();}
  function renderMoves(){const el=$('#mv',root);let s='';const st=new Chess(fens[0]).turn()==='b';if(st)s+=`<span class="n">1…</span><span></span>`;
    const cell=(i)=>{const e=evals&&evals.cls[i];return `<button data-i="${i+1}" class="${ply===i+1?'on':''}">${e&&e.c?`<span class="mk cls-${e.c}"></span>`:''}${sans[i]}</button>`;};
    const off=st?1:0;let i=0;const rows=[];
    for(let k=0;k<sans.length;k++){const white=((k+off)%2===0);if(white){s+=`<span class="n">${Math.floor((k+off)/2)+1}.</span>`+cell(k);if(k===sans.length-1)s+='<span></span>';}else s+=cell(k);}
    el.innerHTML=s||'<span style="grid-column:1/4;color:var(--tx3);padding:6px">No moves yet — drag a piece or load a game</span>';
    el.querySelectorAll('button').forEach(b=>b.onclick=()=>go(+b.dataset.i));const on=el.querySelector('.on');if(on)on.scrollIntoView({block:'nearest'});}
  function go(p,quiet){ply=Math.max(0,Math.min(fens.length-1,p));board.load(fens[ply],ply?last[ply-1]:null,!quiet);renderMoves();drawGraph();live();}
  async function live(){const tok=++liveTok;const fen=fens[ply];if(analysing)return;const L=$('#lines',root);try{const r=await eng.search({fen,movetime:1200,multipv:3,onInfo:ls=>{if(tok!==liveTok||destroyed)return;paint(Object.values(ls));}});if(tok===liveTok&&!destroyed)paint(r.lines);}catch(e){}
    function paint(ls){ls=[...ls].sort((a,b)=>a.multipv-b.multipv);const c=new Chess(fen);L.innerHTML=ls.map(l=>{const sc=l.mate!=null?'M'+Math.abs(l.mate):(l.cp/100>0?'+':'')+(l.cp/100).toFixed(2);let san='';try{const t=new Chess(fen);san=l.pv.slice(0,6).map(u=>t.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san).join(' ');}catch(e){}return `<div><b>${sc}</b><span>${san}</span></div>`;}).join('')||'<div>Thinking…</div>';
      if(ls[0]){const wp=ls[0].mate!=null?(ls[0].mate>0?100:0):cpToWin(ls[0].cp);const e=$('#evb',root);e.firstElementChild.style.height=wp+'%';e.querySelector('span').textContent=ls[0].mate!=null?'M'+Math.abs(ls[0].mate):(Math.abs(ls[0].cp)/100).toFixed(1);}
      if(ls[0]&&!analysing){const b=ls[0].pv[0];board.setArrows([{from:b.slice(0,2),to:b.slice(2,4),color:'rgba(55,214,122,.8)'}]);}}}
  async function review(){if(analysing||fens.length<2){if(fens.length<2)toast('Load or play a game first');return;}analysing=true;liveTok++;await eng.stop();const btn=$('#aRev',root);btn.disabled=true;
    const N=fens.length;const wp=[],bs=[];
    for(let i=0;i<N;i++){if(destroyed)return;btn.textContent=`${Math.round(i/N*100)}%`;const c=new Chess(fens[i]);
      if(c.isGameOver()){wp[i]=c.isCheckmate()?(c.turn()==='w'?0:100):50;bs[i]=null;continue;}
      const r=await eng.search({fen:fens[i],depth:12});const l=r.lines[0];wp[i]=l.mate!=null?(l.mate>0?100:0):cpToWin(l.cp);bs[i]=r.best;}
    const cls=[],acc={w:[],b:[]};
    for(let i=0;i<N-1;i++){const white=new Chess(fens[i]).turn()==='w';const loss=white?wp[i]-wp[i+1]:wp[i+1]-wp[i];const u=last[i].from+last[i].to;
      let c=null;if(u===(bs[i]||'').slice(0,4)||loss<=1)c='best';else if(loss<5)c='good';for(const [n,t] of CLS)if(loss>=t){c=n;break;}
      acc[white?'w':'b'].push(Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*Math.max(0,loss))-3.1669)));cls[i]={c,loss};}
    const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10:0;
    evals={wp,cls,acc:{w:avg(acc.w),b:avg(acc.b)}};analysing=false;btn.disabled=false;btn.textContent='Review';
    const cnt=col=>{const o={blunder:0,mistake:0,inaccuracy:0};cls.forEach((e,i)=>{if(e&&((new Chess(fens[i]).turn()==='w')===(col==='w'))&&o[e.c]!=null)o[e.c]++;});return o;};
    const a=$('#acc',root);a.hidden=false;const row=(n,col,ac)=>{const c=cnt(col);return `<div style="display:flex;justify-content:space-between;padding:4px 0"><b>${n}</b><span><span class="mk cls-inaccuracy"></span>${c.inaccuracy} <span class="mk cls-mistake"></span>${c.mistake} <span class="mk cls-blunder"></span>${c.blunder} &nbsp; <b>${ac}%</b></span></div>`;};
    a.innerHTML=`<div class="lbl" style="letter-spacing:.1em;text-transform:uppercase;margin-bottom:6px">Accuracy</div>${row(esc(headers.White||'White'),'w',evals.acc.w)}${row(esc(headers.Black||'Black'),'b',evals.acc.b)}`;
    renderMoves();drawGraph();live();}
  function drawGraph(){const g=$('#graph',root);if(!evals){return;}g.style.display='block';const wp=evals.wp,N=wp.length;const X=i=>i/(N-1)*400;let d='M0,100';wp.forEach((v,i)=>d+=` L${X(i)},${100-v}`);d+=' L400,100Z';
    g.innerHTML=`<rect width="400" height="100" fill="#222"/><path d="${d}" fill="#eee"/><line x1="0" x2="400" y1="50" y2="50" stroke="#888" stroke-width=".5"/><line x1="${X(ply)}" x2="${X(ply)}" y1="0" y2="100" stroke="#6aa8ff" stroke-width="1.5"/>`;
    g.onclick=e=>{const b=g.getBoundingClientRect();go(Math.round((e.clientX-b.left)/b.width*(N-1)));};}
  $('#aFlip',root).onclick=()=>board.flip();$('#aPrev',root).onclick=()=>go(ply-1);$('#aNext',root).onclick=()=>go(ply+1);$('#aRev',root).onclick=review;
  $('#aLoad',root).onclick=()=>load($('#pgn',root).value);$('#aCopy',root).onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(pgnNow()).then(()=>toast('PGN copied'));};
  const keyh=e=>{if(e.target.matches('textarea,input'))return;if(e.key==='ArrowLeft')go(ply-1);if(e.key==='ArrowRight')go(ply+1);};addEventListener('keydown',keyh);
  const saved=sessionStorage.getItem('nexus.review');if(saved){sessionStorage.removeItem('nexus.review');load(saved);}else{fens=[new Chess().fen()];go(0,true);}
  return()=>{destroyed=true;liveTok++;removeEventListener('keydown',keyh);board.destroy();eng.stop();};
}
