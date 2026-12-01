import {Chess} from 'chess.js';
import {Board} from './board.js';
import {getEngine,lineScore,cpToWin} from './engine.js';
import {store,eloUpdate,rankOf} from './store.js';
import {sfx} from './sound.js';
import {$,h,I,toast,modal,botAvatar,youAvatar,fmtTime,esc} from './ui.js';
import {BOTS,TIMES} from './data.js';

const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export async function botMove(chess,bot){
  const eng=getEngine(),fen=chess.fen();
  if(bot.elo2){const t=250+Math.round(bot.elo2/2700*900);const r=await eng.search({fen,movetime:t,elo:bot.elo2});return r.best;}
  const r=await eng.search({fen,depth:bot.depth,multipv:5,skill:bot.skill});
  const ls=r.lines.filter(l=>l.pv&&l.pv[0]);if(!ls.length)return r.best;
  const val=l=>l.mate!=null?(l.stm>0?10000-l.stm:-10000-l.stm):l.stm;
  const top=Math.max(...ls.map(val));const w=ls.map(l=>Math.exp((val(l)-top)/bot.temp));const s=w.reduce((a,b)=>a+b,0);let x=Math.random()*s;
  for(let i=0;i<ls.length;i++){x-=w[i];if(x<=0)return ls[i].pv[0];}return ls[0].pv[0];
}
const uci=m=>m.from+m.to+(m.promotion||'');
const resultText=(c,res)=>res==='1-0'?'White wins':res==='0-1'?'Black wins':'Draw';

export function GameScreen(root,cfg){
  const st=store.get();
  const me={name:st.name,elo:st.elo};
  const mycolor=cfg.color;const opp=cfg.mode==='p2p'?{name:cfg.oppName||'Friend',elo:null}:cfg.bot;
  const tc=cfg.time||TIMES[0];
  let chess=new Chess(),fens=[START],sans=[],last=[],view=0,over=false,thinking=false,hinted=0,takebacks=0,startT=Date.now();
  const clocks={w:tc.m,b:tc.m};let tick=null,lastTick=0,started=false,destroyed=false,evalCp=0;
  root.innerHTML=`<div class="game"><div class="boardcol">
    <div class="card pl" id="plTop"></div>
    <div class="bwrap" style="margin:10px 0"><div class="evalbar" id="evb" title="Engine evaluation"><i></i><span>0.0</span></div><div id="bd" data-board="${st.settings.board}"></div></div>
    <div class="card pl" id="plBot"></div></div>
    <div class="panel"><div class="card status" id="stt"></div>
    <div class="card moves" id="mv"></div>
    <div class="ctl">
      <button class="btn" id="bFlip">${I.flip.replace('<svg','<svg width="16" height="16"')} Flip</button>
      ${cfg.mode==='bot'||cfg.mode==='ladder'?`<button class="btn" id="bUndo">${I.undo.replace('<svg','<svg width="16" height="16"')} Undo</button><button class="btn" id="bHint">${I.bulb.replace('<svg','<svg width="16" height="16"')} Hint</button>`:`<button class="btn" id="bChat" disabled>—</button><button class="btn" id="bHint" disabled>—</button>`}
      <button class="btn" id="bDraw">${I.draw.replace('<svg','<svg width="16" height="16"')} Draw</button></div>
    <div class="ctl" style="grid-template-columns:1fr 1fr"><button class="btn danger" id="bRes">${I.flag.replace('<svg','<svg width="16" height="16"')} Resign</button><button class="btn" id="bBack">Leave</button></div></div></div>`;
  const bdEl=$('#bd',root);
  const board=new Board(bdEl,{orientation:mycolor,highlight:st.settings.highlight,legalDots:st.settings.dots,animate:st.settings.animate,
    canMove:c=>!over&&!thinking&&view===fens.length-1&&c.turn()===mycolor,onMove:m=>play(m,true)});
  const top=mycolor==='w'?'b':'w';
  const pl=(el,col,who,you)=>{el.innerHTML=`<div class="av" style="width:40px;height:40px;border-radius:10px">${you?youAvatar:botAvatarInner(who)}</div><div><b>${esc(who.name)}</b><small>${who.elo?'ELO '+who.elo:'Friend'}${you?'':' · '+(who.tag||'')}</small></div><div class="caps" data-caps="${col}"></div><div class="clock" data-clock="${col}">${tc.m?fmtTime(tc.m):'∞'}</div>`;};
  function botAvatarInner(b){return b.hue!=null?botAvatar(b).replace(/^<div class="av"[^>]*>|<\/div>$/g,''):`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#111"/><text x="50" y="66" text-anchor="middle" font-size="46" fill="#ddd">♞</text></svg>`;}
  pl($('#plTop',root),top,opp,false);pl($('#plBot',root),mycolor,me,true);
  const eng=getEngine();
  function setStatus(t,think){$('#stt',root).innerHTML=(think?'<span class="think"></span>':'')+t;}
  function turnText(){return chess.turn()===mycolor?'<b>Your move</b>':`<b>${esc(opp.name)}</b> is thinking…`;}
  function renderMoves(){const el=$('#mv',root);let s='';for(let i=0;i<sans.length;i+=2){s+=`<span class="n">${i/2+1}.</span><button data-i="${i+1}" class="${view===i+1?'on':''}">${sans[i]}</button>${sans[i+1]?`<button data-i="${i+2}" class="${view===i+2?'on':''}">${sans[i+1]}</button>`:'<span></span>'}`;}el.innerHTML=s||'<span style="grid-column:1/4;color:var(--tx3);padding:6px">Moves appear here</span>';el.scrollTop=el.scrollHeight;el.querySelectorAll('button').forEach(b=>b.onclick=()=>goto(+b.dataset.i));}
  function goto(i){view=i;const c=new Chess(fens[i]);const lm=i>0?last[i-1]:null;board.setPosition(c,lm,false);renderMoves();}
  function captured(){const init={p:8,n:2,b:2,r:2,q:1};const cnt={w:{},b:{}};for(const r of chess.board())for(const p of r)if(p){cnt[p.color][p.type]=(cnt[p.color][p.type]||0)+1;}
    const sym={w:{p:'♙',n:'♘',b:'♗',r:'♖',q:'♕'},b:{p:'♟',n:'♞',b:'♝',r:'♜',q:'♛'}};const out={w:'',b:''};
    for(const col of ['w','b']){const oc=col==='w'?'b':'w';for(const t of ['q','r','b','n','p']){const miss=init[t]-(cnt[oc][t]||0);if(miss>0)out[col]+=sym[oc][t].repeat(miss);}}
    root.querySelectorAll('[data-caps]').forEach(e=>e.textContent=out[e.dataset.caps]);}
  function updClocks(){for(const c of ['w','b']){const e=root.querySelector(`[data-clock="${c}"]`);if(!e)continue;if(!tc.m){e.textContent='∞';}else{e.textContent=fmtTime(clocks[c]);e.classList.toggle('low',clocks[c]<20);}e.classList.toggle('act',!over&&started&&chess.turn()===c&&tc.m>0);}}
  function runClock(){if(!tc.m||tick)return;lastTick=performance.now();tick=setInterval(()=>{if(over||!started)return;const now=performance.now(),d=(now-lastTick)/1000;lastTick=now;const c=chess.turn();clocks[c]-=d;if(clocks[c]<=0){clocks[c]=0;updClocks();flagged(c);return;}updClocks();},100);}
  function flagged(c){if(cfg.net&&c===mycolor)cfg.net.send({t:'flag',c});const ins=hasMat(c==='w'?'b':'w');finish(c==='w'?(ins?'0-1':'1/2-1/2'):(ins?'1-0':'1/2-1/2'),'timeout');}
  function hasMat(col){let n=0,minor=0;for(const r of chess.board())for(const p of r)if(p&&p.color===col){if(['p','r','q'].includes(p.type))return true;if(p.type!=='k')minor++;}return minor>=2;}
  async function evalBar(){if(over)return;try{const r=await eng.search({fen:chess.fen(),depth:9});const l=r.lines[0];if(!l||destroyed)return;if(l.mate!=null)evalCp=l.mate>0?2000:-2000;else evalCp=l.cp;
      const wp=cpToWin(evalCp);const e=$('#evb',root);if(!e)return;const f=mycolor==='w'?wp:100-wp;e.firstElementChild.style.height=f+'%';e.firstElementChild.style.background=mycolor==='w'?'#f2f2f2':'#222';e.parentElement;e.querySelector('span').textContent=l.mate!=null?'M'+Math.abs(l.mate):(Math.abs(evalCp)/100).toFixed(1);}catch(e){}}
  async function play(m,byUser){
    if(over)return;const before=chess.fen();let mv;try{mv=chess.move(m);}catch(e){board.load(before);return;}
    started=true;runClock();
    if(tc.m&&tc.i&&mv.color){clocks[mv.color]+=tc.i;}
    sans.push(mv.san);fens.push(chess.fen());last.push({from:mv.from,to:mv.to});view=fens.length-1;board.hintSq=null;board.arrows=[];
    board.setPosition(chess,{from:mv.from,to:mv.to},true);sfx.forMove(mv,chess);renderMoves();captured();updClocks();
    if(byUser&&cfg.net)cfg.net.send({t:'move',from:mv.from,to:mv.to,promotion:mv.promotion});
    if(chess.isGameOver()){return endByRules();}
    setStatus(turnText(),chess.turn()!==mycolor&&cfg.mode!=='p2p');
    if(cfg.mode!=='p2p'){ if(chess.turn()!==mycolor)botTurn(); else evalBar();}
  }
  function endByRules(){let res='1/2-1/2',why='draw';if(chess.isCheckmate()){res=chess.turn()==='w'?'0-1':'1-0';why='checkmate';}else if(chess.isStalemate())why='stalemate';else if(chess.isThreefoldRepetition())why='threefold repetition';else if(chess.isInsufficientMaterial())why='insufficient material';else why='the 50-move rule';finish(res,why);}
  async function botTurn(){thinking=true;const t0=performance.now();let mv;
    try{mv=await botMove(chess,opp);}catch(e){console.error(e);}
    const wait=Math.max(0,(opp.elo<1000?350:550)-(performance.now()-t0));await new Promise(r=>setTimeout(r,wait));
    thinking=false;if(destroyed||over||!mv)return;
    play({from:mv.slice(0,2),to:mv.slice(2,4),promotion:mv[4]});}
  function finish(res,why){if(over)return;over=true;clearInterval(tick);tick=null;updClocks();
    const myRes=res==='1/2-1/2'?.5:(res==='1-0')===(mycolor==='w')?1:0;
    let change=0,xp=0;const s=store.get();const rated=cfg.mode!=='p2p'&&takebacks===0&&hinted===0&&sans.length>=4;
    if(cfg.mode!=='p2p'){xp=myRes===1?30+Math.round(opp.elo/100):myRes===.5?15:8;s.xp+=xp;
      if(rated){change=eloUpdate(s.elo,opp.elo,myRes,s.games.length<30?40:24);s.elo=Math.max(100,s.elo+change);}
      myRes===1?s.wins++:myRes===0?s.losses++:s.draws++;
      if(cfg.mode==='ladder'&&myRes===1){const idx=BOTS.findIndex(b=>b.id===opp.id);if(idx+1>s.ladder)s.ladder=idx+1;}
    }else{xp=myRes===1?20:8;s.xp+=xp;}
    const pgn=toPgn(res);
    s.games.unshift({id:Date.now(),t:Date.now(),pgn,res,myRes,opp:opp.name,oppElo:opp.elo,color:mycolor,mode:cfg.mode,rated,change,why,moves:sans.length});s.games=s.games.slice(0,60);store.save();
    myRes===1?sfx.win():myRes===0?sfx.lose():sfx.draw();
    setStatus(`<b>${resultText(chess,res)}</b> by ${why}`);
    if(cfg.net&&why!=='opponent'&&cfg.sendResult)cfg.net.send({t:'result',res,why});
    const title=myRes===1?'Victory':myRes===0?'Defeat':'Draw';
    const m=modal(`<h2>${title}</h2><p style="color:var(--tx2)">${resultText(chess,res)} by ${why}.</p>
      <div class="kv" style="margin-top:16px;grid-template-columns:1fr 1fr"><div class="card"><small class="lbl">Rating</small><b>${s.elo}${rated?` <span class="${change>=0?'up':'l'}" style="font-size:14px">${change>=0?'+':''}${change}</span>`:''}</b></div><div class="card"><small class="lbl">XP</small><b>+${xp}</b></div></div>
      ${!rated&&cfg.mode!=='p2p'?'<p class="chk">Unrated: takebacks, hints or a very short game were used.</p>':''}
      <div class="row"><button class="btn pri" id="mRev">Review game</button><button class="btn" id="mAgain">Play again</button><button class="btn" id="mClose">Close</button></div>`);
    m.el.querySelector('#mRev').onclick=()=>{m.close();sessionStorage.setItem('nexus.review',pgn);location.hash='#/analysis';};
    m.el.querySelector('#mAgain').onclick=()=>{m.close();location.hash='#/play';};
    m.el.querySelector('#mClose').onclick=m.close;
  }
  function toPgn(res){const c=new Chess();c.setHeader('Event','NEXUS Private Chess Club');c.setHeader('Site','NEXUS');c.setHeader('Date',new Date().toISOString().slice(0,10).replace(/-/g,'.'));
    c.setHeader('White',mycolor==='w'?me.name:opp.name);c.setHeader('Black',mycolor==='b'?me.name:opp.name);c.setHeader('Result',res);
    if(mycolor==='w'?opp.elo:me.elo)c.setHeader('WhiteElo',String(mycolor==='w'?me.elo:opp.elo||''));
    for(const s of sans)c.move(s);return c.pgn();}
  // controls
  $('#bFlip',root).onclick=()=>board.flip();
  const bu=$('#bUndo',root);if(bu)bu.onclick=()=>{if(over||thinking||sans.length<1)return;const n=chess.turn()===mycolor?2:1;if(sans.length<n)return;eng.stop();for(let i=0;i<n;i++){chess.undo();sans.pop();fens.pop();last.pop();}takebacks++;view=fens.length-1;board.setPosition(chess,last[last.length-1]||null,false);renderMoves();captured();setStatus(turnText());toast('Move taken back (game becomes unrated)');};
  const bh=$('#bHint',root);if(bh&&cfg.mode!=='p2p')bh.onclick=async()=>{if(over||thinking||chess.turn()!==mycolor)return;hinted++;bh.disabled=true;const r=await eng.search({fen:chess.fen(),movetime:700});bh.disabled=false;if(over||destroyed)return;board.setArrows([{from:r.best.slice(0,2),to:r.best.slice(2,4),color:'#6aa8ff'}]);toast('Hint shown (game becomes unrated)');};
  $('#bDraw',root).onclick=async()=>{if(over)return;
    if(cfg.net){cfg.net.send({t:'draw'});toast('Draw offered');return;}
    if(sans.length<10){toast('Play a few more moves first');return;}
    const r=await eng.search({fen:chess.fen(),depth:10});const l=r.lines[0];const v=l?(chess.turn()===(mycolor==='w'?'b':'w')?l.stm:-l.stm):0; // bot POV
    if(l&&l.mate==null&&v<=40){finish('1/2-1/2','agreement');}else toast(opp.name+' declines the draw');};
  $('#bRes',root).onclick=()=>{if(over)return;const go=()=>{cfg.net&&cfg.net.send({t:'resign'});finish(mycolor==='w'?'0-1':'1-0','resignation');};if(!store.get().settings.confirmResign||sans.length<2)return go();
    const m=modal('<h2>Resign?</h2><p style="color:var(--tx2)">This counts as a loss.</p><div class="row"><button class="btn danger" id="y">Resign</button><button class="btn" id="n">Cancel</button></div>');m.el.querySelector('#y').onclick=()=>{m.close();go();};m.el.querySelector('#n').onclick=m.close;};
  $('#bBack',root).onclick=()=>{if(!over&&sans.length>1){const m=modal('<h2>Leave game?</h2><p style="color:var(--tx2)">Leaving counts as a resignation.</p><div class="row"><button class="btn danger" id="y">Leave</button><button class="btn" id="n">Stay</button></div>');m.el.querySelector('#y').onclick=()=>{m.close();finish(mycolor==='w'?'0-1':'1-0','resignation');location.hash='#/play';};m.el.querySelector('#n').onclick=m.close;}else location.hash='#/play';};
  const keyh=e=>{if(e.key==='ArrowLeft'&&view>0)goto(view-1);if(e.key==='ArrowRight'&&view<fens.length-1)goto(view+1);};addEventListener('keydown',keyh);
  // network incoming
  if(cfg.net){cfg.net.onMessage=m=>{if(m.t==='move')play({from:m.from,to:m.to,promotion:m.promotion});else if(m.t==='resign')finish(mycolor==='w'?'1-0':'0-1','opponent resigned');else if(m.t==='draw'){const mm=modal(`<h2>Draw offer</h2><p style="color:var(--tx2)">${esc(opp.name)} offers a draw.</p><div class="row"><button class="btn pri" id="y">Accept</button><button class="btn" id="n">Decline</button></div>`);mm.el.querySelector('#y').onclick=()=>{mm.close();cfg.net.send({t:'drawAccept'});finish('1/2-1/2','agreement');};mm.el.querySelector('#n').onclick=mm.close;}else if(m.t==='drawAccept')finish('1/2-1/2','agreement');else if(m.t==='flag')finish(m.c==='w'?'0-1':'1-0','timeout');};}
  // start
  eng.newGame().then(()=>{if(destroyed)return;sfx.start();renderMoves();captured();updClocks();setStatus(mycolor==='w'?'<b>Your move</b> — you play White':`You play Black. ${esc(opp.name)} opens…`);if(cfg.mode!=='p2p'){if(mycolor==='b')botTurn();else evalBar();}});
  return ()=>{destroyed=true;clearInterval(tick);removeEventListener('keydown',keyh);board.destroy();if(!over)getEngine().stop();};
}
