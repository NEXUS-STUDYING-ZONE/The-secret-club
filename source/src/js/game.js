import {Chess} from 'chess.js';
import {Board} from './board.js';
import {getEngine,cpToWin,engineCfg} from './engine.js';
import {store,eloUpdate,rankOf} from './store.js';
import {sfx} from './sound.js';
import {$,$$,h,I,toast,modal,botAvatar,youAvatar,fmtTime,esc} from './ui.js';
import {BOTS,TIMES,ecoTable,matchOpening} from './data.js';
import {classify,explain,CLASSES,winPct} from './classify.js';
import {threatReport} from './threats.js';
import {enginePanel,insightsPanel,tipFor,evalGraph,pvText,pvToSan,fmtEval,clsBadge,clsPill} from './panels.js';
import {notify} from './achv.js';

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
const resultText=(c,res)=>res==='1-0'?'White wins':res==='0-1'?'Black wins':'Draw';
export function downloadText(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/x-chess-pgn'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
const TVMODES=[['all','All enemy attacks'],['friendly','Threatened friendly pieces'],['opp','Attacks on opponent pieces'],['critical','Critical tactical threats']];
const ic=(n,sz=18)=>I[n].replace('<svg',`<svg width="${sz}" height="${sz}"`);

export function GameScreen(root,cfg){
  const st=store.get(),S=st.settings;
  const me={name:st.name,elo:st.elo};
  const mycolor=cfg.color;const opp=cfg.mode==='p2p'?{name:cfg.oppName||'Friend',elo:null}:cfg.bot;
  const tc=cfg.time||TIMES[0];const p2p=cfg.mode==='p2p';
  let chess=new Chess(),fens=[START],sans=[],last=[],view=0,over=false,thinking=false,hinted=0,takebacks=0;
  const clocks={w:tc.m,b:tc.m};let tick=null,lastTick=0,started=false,destroyed=false;
  const redo=[];let preview=null;let tvOn=!!S.threatOn;let tab='overview';
  const live=[];/* live[i]=classification of move i (player moves only) */const evalHist=[50];const evalAt={};/* fen -> {wp,best,second,lines} */
  let ecoT=null;ecoTable().then(t=>ecoT=t);
  root.innerHTML=`<div class="game3 ${p2p?'is-p2p':''}">
   <header class="gbar card"><div class="gp" id="plTop"></div><div class="gclocks"><div class="clock" data-clock="${mycolor==='w'?'b':'w'}"></div><span class="vs">VS</span><div class="clock" data-clock="${mycolor}"></div></div><div class="gp me" id="plBot"></div></header>
   <div class="gmain">
    <aside class="gtools card">
      <div class="tg-l">Board</div>
      <div class="tvcard"><div class="tvh">${ic('eye',26)}<b>Threat<br>Vision</b></div><button class="sw2 ${tvOn?'on':''}" id="tvT" role="switch" aria-checked="${tvOn}" aria-label="Threat Vision"></button></div>
      <div class="tvopts" id="tvOpts" ${tvOn?'':'hidden'}>${TVMODES.map(([k,l])=>`<button data-m="${k}" class="${S.threatMode===k?'on':''}">${l}</button>`).join('')}
        <div class="tvleg"><span><i class="lg a"></i>Attacked squares</span><span><i class="lg u"></i>Under attack</span><span><i class="lg l"></i>Attack lines</span><span class="gold"><i class="lg t"></i>Your attacks</span></div></div>
      <button class="tbtn" id="bFlip">${ic('flip')}<span>Flip Board</span></button>
      <button class="tbtn" id="bPrev">${ic('search')}<span>Move Preview</span></button>
      ${p2p?'':`<div class="tg-l">Help</div><button class="tbtn" id="bHint">${ic('bulb')}<span>Hint</span></button><div class="tg-l">Moves</div><div class="tpair"><button class="tbtn" id="bUndo">${ic('undo')}<span>Undo</span></button><button class="tbtn" id="bRedo">${ic('redo')}<span>Redo</span></button></div>`}
      <div class="tg-l">Game</div><div class="tpair"><button class="tbtn" id="bDraw">${ic('draw')}<span>Draw</span></button><button class="tbtn danger" id="bRes">${ic('flag')}<span>Resign</span></button></div>
    </aside>
    <div class="gboard"><div class="bwrap">${p2p?'<div></div>':'<div class="evalbar" id="evb" title="Engine evaluation (white at the bottom if you play white)"><i></i><span>0.0</span></div>'}<div id="bd" data-board="${S.board}"></div></div>
      <div class="pvbanner" id="pvb" hidden><span>Previewing moves — nothing is played.</span><button class="btn sm" id="pvX">Back to game</button></div><div class="card status" id="stt"></div></div>
    <aside class="gpanel card"><div class="tabs" role="tablist">${[['overview','Overview','analysis'],['analysis','Analysis','search'],['moves','Moves','list'],['insights','Insights','bulb'],['engines','Engines','cpu']].map(([k,l,i])=>`<button role="tab" data-t="${k}" class="${k===tab?'on':''}">${ic(i,20)}<span>${l}</span></button>`).join('')}</div><div class="tabbody" id="tb"></div></aside>
   </div>
   <footer class="gfoot card"><div class="nav4"><button id="n0" aria-label="First move">${ic('first')}</button><button id="n1" aria-label="Previous move">${ic('prev')}</button><button id="n2" aria-label="Next move">${ic('next')}</button><button id="n3" aria-label="Last move">${ic('last')}</button></div>
    <button class="tbtn2 tvq ${tvOn?'on':''}" id="tvQ" aria-label="Toggle Threat Vision">${ic('eye',22)}<span>Threat Vision</span></button>
    <button class="tbtn2" id="fAn">${ic('analysis',20)}<span>Game Analysis</span></button><button class="tbtn2" id="fSave">${ic('save',20)}<span>Save Game</span></button><button class="tbtn2" id="fPgn">${ic('download',20)}<span>PGN</span></button>
    <button class="btn gold newg" id="bBack">${ic('hist',18)}<span>New Game</span></button></footer></div>`;
  const board=new Board($('#bd',root),{orientation:mycolor,highlight:S.highlight,legalDots:S.dots,animate:S.animate,
    canMove:c=>!over&&!thinking&&(preview?true:(view===fens.length-1&&c.turn()===mycolor)),onMove:m=>{if(preview)return previewMove(m);play(m,true);}});
  const top=mycolor==='w'?'b':'w';const eng=getEngine();
  const pl=(el,col,who,you)=>{el.innerHTML=`<div class="av" style="width:46px;height:46px;border-radius:50%">${you?youAvatar:botAvatarInner(who)}</div><div class="pn"><b>${esc(who.name)}${you?' '+I.crown.replace('<svg','<svg width="13" height="13"'):''}</b><small>${who.elo?'ELO '+who.elo:'Friend'}${you?'':who.tag?' · '+esc(who.tag):''}</small><div class="caps" data-caps="${col}"></div></div>`;};
  function botAvatarInner(b){return b.hue!=null?botAvatar(b).replace(/^<div class="av"[^>]*>|<\/div>$/g,''):`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#111"/><text x="50" y="66" text-anchor="middle" font-size="46" fill="#ddd">♞</text></svg>`;}
  pl($('#plTop',root),top,opp,false);pl($('#plBot',root),mycolor,me,true);
  function setStatus(t,think){$('#stt',root).innerHTML=(think?'<span class="think"></span>':'')+t;}
  const turnText=()=>chess.turn()===mycolor?'<b>Your move</b>':`<b>${esc(opp.name)}</b> is thinking…`;
  /* ---------- threat vision (visual only: reads board.chess.fen() into a private copy) ---------- */
  function tvUpdate(){if(!tvOn){board.setThreat(null);return;}
    const rep=threatReport(board.chess.fen(),mycolor);const m=S.threatMode;const R='rgba(230,57,70,.8)',G='rgba(217,178,90,.85)';
    const tag=(a,c,dash)=>({from:a.from,to:a.to,color:c,dash});let t={squares:[],pieces:[],targets:[],arrows:[]};
    if(m==='all'){t.squares=rep.squares;t.pieces=rep.mine.map(x=>x.sq);t.arrows=rep.arrows.all.map(a=>tag(a,R));}
    else if(m==='friendly'){const w=rep.mine.filter(x=>x.winning);t.pieces=w.map(x=>x.sq);t.arrows=w.flatMap(x=>x.attackers.map(a=>tag({from:a.from,to:x.sq},R)));}
    else if(m==='opp'){t.targets=rep.theirs.map(x=>x.sq);t.arrows=rep.arrows.theirs.map(a=>tag(a,G));}
    else{const c=rep.critical;t.pieces=c.map(x=>x.sq);t.arrows=c.flatMap(x=>x.attackers.map(a=>tag({from:a.from,to:x.sq},R)));}
    board.setThreat(t);}
  function setTV(on){tvOn=on;S.threatOn=on;store.save();$('#tvT',root).classList.toggle('on',on);$('#tvT',root).setAttribute('aria-checked',on);$('#tvQ',root).classList.toggle('on',on);$('#tvOpts',root).hidden=!on;tvUpdate();}
  $('#tvT',root).onclick=()=>setTV(!tvOn);$('#tvQ',root).onclick=()=>setTV(!tvOn);
  $$('#tvOpts [data-m]',root).forEach(b=>b.onclick=()=>{S.threatMode=b.dataset.m;store.save();$$('#tvOpts [data-m]',root).forEach(x=>x.classList.toggle('on',x===b));tvUpdate();});
  /* ---------- panel tabs ---------- */
  function sanTable(){let s='';for(let i=0;i<sans.length;i+=2){const c=k=>live[k]?clsBadge(live[k].c):'';s+=`<span class="n">${i/2+1}.</span><button data-i="${i+1}" class="${view===i+1?'on':''}">${sans[i]}${c(i)}</button>${sans[i+1]?`<button data-i="${i+2}" class="${view===i+2?'on':''}">${sans[i+1]}${c(i+1)}</button>`:'<span></span>'}`;}return s||'<span class="mv-empty">Moves appear here</span>';}
  function bindMoves(el){$$('.moves button',el).forEach(b=>b.onclick=()=>goto(+b.dataset.i));const on=$('.moves button.on',el);if(on)on.scrollIntoView({block:'nearest'});}
  function lastInfo(){const k=live.length-1;let i=sans.length-1;while(i>=0&&!live[i])i--;return i>=0?{i,l:live[i]}:null;}
  function renderTab(){const el=$('#tb',root);$$('.tabs button',root).forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
    if(tab==='overview'){const e=evalAt[fens[Math.max(0,fens.length-1)]];const li=lastInfo();const wp=evalHist[evalHist.length-1];
      el.innerHTML=`<div class="evbig"><b id="evn">${p2p?'—':evText()}</b><small>${p2p?'Engine evaluation is off in online games':'Depth '+(lastDepth||'—')+' · Stockfish'}</small></div><svg class="graph2" id="gr" viewBox="0 0 400 100" preserveAspectRatio="none"></svg>
       ${li?`<div class="lastcls">${clsPill(li.l.c)}<div><b>${sans[li.i]}</b><small>${li.l.text||''}</small></div></div>`:`<div class="lastcls muted">${p2p?'Move classification is off in online games (fair play).':'Your moves are classified by the engine as you play.'}</div>`}
       <div class="mvwrap"><div class="moves" id="mvO">${sanTable()}</div></div>
       <div class="tip card"><i>${ic('bulb',22)}</i><div><b>Quick Tip</b><span>${tipFor(board.chess.fen())}</span></div></div>`;
      evalGraph($('#gr',el),evalHist,view,p=>goto(Math.min(p,fens.length-1)));bindMoves(el);}
    else if(tab==='moves'){el.innerHTML=`<div class="mvwrap full"><div class="moves" id="mvO">${sanTable()}</div></div>${moveDetail()}`;bindMoves(el);}
    else if(tab==='analysis'){el.innerHTML=`<div class="lines2" id="ln"><p class="note2">${p2p?'Engine analysis is disabled in online games.':over?'Analyse any position with the engine.':'Analysis during a live game counts as outside help, so the game becomes unrated.'}</p>${p2p?'':`<button class="btn" id="anGo">${over?'Analyse this position':'Enable analysis (unrated)'}</button>`}</div>`;
      const b=$('#anGo',el);if(b)b.onclick=async()=>{if(!over){hinted++;}b.disabled=true;b.textContent='Thinking…';const fen=board.chess.fen();const cfgE=engineCfg();await eng.stop();const r=await eng.search({fen,movetime:cfgE.movetime,multipv:cfgE.multipv});if(destroyed||tab!=='analysis')return;
        $('#ln',el).innerHTML=r.lines.map(l=>`<div class="ln"><b>${fmtEval(l)}</b><span>${pvText(fen,l.pv,8)}</span></div>`).join('')+'<button class="btn sm" id="anAgain">Refresh</button>';$('#anAgain',el).onclick=()=>renderTab();};}
    else if(tab==='insights'){insightsPanel(el,board.chess.fen(),mycolor,view>0?sans.slice(0,view):[],{games:store.get().games,onSquare:sq=>{board.setHint([sq]);setTimeout(()=>board.setHint(null),1600);}});}
    else enginePanel(el);}
  let lastDepth=0;
  const evText=()=>{const e=evalAt[fens[fens.length-1]];if(!e)return '0.00';const l=e.lines&&e.lines[0];return fmtEval(l);};
  function moveDetail(){const k=view-1;const l=live[k];if(!l)return '<p class="note2 pad">Select a move you played to see why it received its classification.</p>';
    return `<div class="mdet"><div>${clsPill(l.c)} <b>${sans[k]}</b></div><p>${l.text}</p><div class="kvs"><div><small>Eval before</small><b>${l.before}</b></div><div><small>Eval after</small><b>${l.after}</b></div><div><small>Best move</small><b>${l.best||'—'}</b></div></div>${l.line?`<p class="note2">Engine line: <span class="mono">${l.line}</span></p>`:''}${l.tactic?`<p class="note2">Tactical consequence: ${l.tactic}</p>`:''}</div>`;}
  $$('.tabs button',root).forEach(b=>b.onclick=()=>{tab=b.dataset.t;renderTab();});
  /* ---------- view / history ---------- */
  function showBadge(){const k=view-1;if(k>=0&&live[k]&&last[k])board.setBadge(last[k].to,CLASSES[live[k].c]);else board.setBadge(null);}
  function goto(i){exitPreview(true);view=Math.max(0,Math.min(fens.length-1,i));const c=new Chess(fens[view]);const lm=view>0?last[view-1]:null;board.setPosition(c,lm,false);showBadge();tvUpdate();if(tab==='overview'||tab==='moves'||tab==='insights')renderTab();}
  function captured(){const init={p:8,n:2,b:2,r:2,q:1};const cnt={w:{},b:{}};for(const r of chess.board())for(const p of r)if(p){cnt[p.color][p.type]=(cnt[p.color][p.type]||0)+1;}
    const sym={w:{p:'♙',n:'♘',b:'♗',r:'♖',q:'♕'},b:{p:'♟',n:'♞',b:'♝',r:'♜',q:'♛'}};const out={w:'',b:''};
    for(const col of ['w','b']){const oc=col==='w'?'b':'w';for(const t of ['q','r','b','n','p']){const miss=init[t]-(cnt[oc][t]||0);if(miss>0)out[col]+=sym[oc][t].repeat(miss);}}
    root.querySelectorAll('[data-caps]').forEach(e=>e.textContent=out[e.dataset.caps]);}
  function updClocks(){for(const c of ['w','b']){const e=root.querySelector(`[data-clock="${c}"]`);if(!e)continue;if(!tc.m){e.textContent='∞';}else{e.textContent=fmtTime(clocks[c]);e.classList.toggle('low',clocks[c]<20);}e.classList.toggle('act',!over&&started&&chess.turn()===c&&tc.m>0);}}
  function runClock(){if(!tc.m||tick)return;lastTick=performance.now();tick=setInterval(()=>{if(over||!started)return;const now=performance.now(),d=(now-lastTick)/1000;lastTick=now;const c=chess.turn();clocks[c]-=d;if(clocks[c]<=0){clocks[c]=0;updClocks();flagged(c);return;}updClocks();},100);}
  function flagged(c){if(cfg.net&&c===mycolor)cfg.net.send({t:'flag',c});const ins=hasMat(c==='w'?'b':'w');finish(c==='w'?(ins?'0-1':'1/2-1/2'):(ins?'1-0':'1/2-1/2'),'timeout');}
  function hasMat(col){let minor=0;for(const r of chess.board())for(const p of r)if(p&&p.color===col){if(['p','r','q'].includes(p.type))return true;if(p.type!=='k')minor++;}return minor>=2;}
  /* ---------- engine eval + live move classification (bot games only: never in online games) ---------- */
  function paintEval(l){const e=$('#evb',root);if(!e||!l)return;const wp=winPct(l);const f=mycolor==='w'?wp:100-wp;e.firstElementChild.style.height=f+'%';e.firstElementChild.style.background=mycolor==='w'?'#f2f2f2':'#222';e.querySelector('span').textContent=l.mate!=null?'M'+Math.abs(l.mate):(Math.abs(l.cp)/100).toFixed(1);}
  async function evalPos(fen){if(evalAt[fen])return evalAt[fen];const r=await eng.search({fen,depth:10,multipv:2});if(destroyed)return null;const ls=r.lines;if(!ls[0])return null;const v={lines:ls,wp:winPct(ls[0]),best:r.best,second:ls[1]?winPct(ls[1]):null,depth:ls[0].depth};evalAt[fen]=v;lastDepth=v.depth;return v;}
  async function evalBar(){if(over||p2p)return;try{const v=await evalPos(chess.fen());if(!v||destroyed)return;paintEval(v.lines[0]);evalHist[sans.length]=v.wp;if(tab==='overview')renderTab();}catch(e){}}
  async function classifyMove(beforeFen,mv,k){if(p2p)return;try{const b=evalAt[beforeFen]||await evalPos(beforeFen);const a=await evalPos(chess.fen());if(!b||!a||destroyed)return;
      const inBook=ecoT&&sans.length<=14&&ecoT.some(o=>o.sans.length>=sans.length&&sans.every((s,i)=>o.sans[i]===s));
      const info={fenBefore:beforeFen,move:{from:mv.from,to:mv.to,promotion:mv.promotion,san:mv.san,piece:mv.piece,captured:mv.captured},bestUci:b.best,wpBefore:b.wp,wpAfter:a.wp,second:b.second,inBook,engineLines:b.lines.length};
      const res=classify(info);const bSan=pvToSan(beforeFen,[b.best],1)[0];const line=pvText(beforeFen,b.lines[0].pv,6);
      const ex=explain(info,res,bSan,b.lines[0],a.lines[0],line);
      let tactic='';try{const rep=threatReport(chess.fen(),mycolor);const hang=rep.mine.find(t=>t.undefended&&t.piece!=='k');if(hang&&(res.c==='mistake'||res.c==='blunder'||res.c==='inaccuracy'))tactic=`it leaves your ${({p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'})[hang.piece]} on ${hang.sq} undefended and attacked.`;}catch(e){}
      live[k]={c:res.c,loss:res.loss,text:ex.text,before:ex.before,after:ex.after,best:bSan,line,tactic};evalHist[k+1]=a.wp;
      if(res.c==='brilliant'){store.get().brilliants++;notify('Brilliant move: '+mv.san,'brilliant');sfx.play('brilliant');store.save();toast('✨ Brilliant move! '+mv.san);}
      else if(res.c==='great'){toast('Great move: '+mv.san);}else if(res.c==='blunder'||res.c==='miss'){toast(CLASSES[res.c].label+': '+mv.san+(bSan?' — best was '+bSan:''));}
      if(view===k+1)showBadge();renderTab();}catch(e){console.error(e);}}
  /* ---------- core move handling ---------- */
  async function play(m,byUser){
    if(over)return;exitPreview(true);const before=chess.fen();let mv;try{mv=chess.move(m);}catch(e){board.load(before);return;}
    started=true;runClock();redo.length=0;
    if(tc.m&&tc.i&&mv.color){clocks[mv.color]+=tc.i;}
    sans.push(mv.san);fens.push(chess.fen());last.push({from:mv.from,to:mv.to});view=fens.length-1;board.hintSq=null;board.arrows=[];
    board.setPosition(chess,{from:mv.from,to:mv.to},!(m&&m.dropped));board.setBadge(null);sfx.forMove(mv,chess);captured();updClocks();tvUpdate();
    if(byUser&&cfg.net)cfg.net.send({t:'move',from:mv.from,to:mv.to,promotion:mv.promotion});
    if(chess.isGameOver()){renderTab();return endByRules();}
    setStatus(turnText(),chess.turn()!==mycolor&&!p2p);renderTab();
    if(!p2p){
      if(byUser){await classifyMove(before,mv,sans.length-1);if(destroyed||over)return;}
      if(chess.turn()!==mycolor)botTurn(); else evalBar();}
  }
  function endByRules(){let res='1/2-1/2',why='draw';if(chess.isCheckmate()){res=chess.turn()==='w'?'0-1':'1-0';why='checkmate';}else if(chess.isStalemate())why='stalemate';else if(chess.isThreefoldRepetition())why='threefold repetition';else if(chess.isInsufficientMaterial())why='insufficient material';else why='the 50-move rule';finish(res,why);}
  async function botTurn(){thinking=true;const t0=performance.now();let mv;
    try{mv=await botMove(chess,opp);}catch(e){console.error(e);}
    const wait=Math.max(0,(opp.elo<1000?350:550)-(performance.now()-t0));await new Promise(r=>setTimeout(r,wait));
    thinking=false;if(destroyed||over||!mv)return;
    await play({from:mv.slice(0,2),to:mv.slice(2,4),promotion:mv[4]});}
  function toPgn(res){const c=new Chess();c.setHeader('Event','NEXUS Private Chess Club');c.setHeader('Site','NEXUS');c.setHeader('Date',new Date().toISOString().slice(0,10).replace(/-/g,'.'));
    c.setHeader('White',mycolor==='w'?me.name:opp.name);c.setHeader('Black',mycolor==='b'?me.name:opp.name);c.setHeader('Result',res||'*');
    if(mycolor==='w'?opp.elo:me.elo)c.setHeader('WhiteElo',String(mycolor==='w'?me.elo:opp.elo||''));
    for(const s of sans)c.move(s);return c.pgn();}
  function finish(res,why){if(over)return;over=true;clearInterval(tick);tick=null;updClocks();exitPreview(true);
    const myRes=res==='1/2-1/2'?.5:(res==='1-0')===(mycolor==='w')?1:0;
    let change=0,xp=0;const s=store.get();const rated=!p2p&&takebacks===0&&hinted===0&&sans.length>=4;
    if(!p2p){xp=myRes===1?30+Math.round(opp.elo/100):myRes===.5?15:8;s.xp+=xp;
      if(rated){change=eloUpdate(s.elo,opp.elo,myRes,s.games.length<30?40:24);s.elo=Math.max(100,s.elo+change);}
      myRes===1?s.wins++:myRes===0?s.losses++:s.draws++;
      if(cfg.mode==='ladder'&&myRes===1){const idx=BOTS.findIndex(b=>b.id===opp.id);if(idx+1>s.ladder)s.ladder=idx+1;}
    }else{xp=myRes===1?20:8;s.xp+=xp;}
    s.ratingHist=(s.ratingHist||[]).concat([{t:Date.now(),e:s.elo}]).slice(-60);
    const pgn=toPgn(res);
    const cc={};live.forEach(l=>{if(l)cc[l.c]=(cc[l.c]||0)+1;});
    s.games.unshift({id:Date.now(),t:Date.now(),pgn,res,myRes,opp:opp.name,oppElo:opp.elo,color:mycolor,mode:cfg.mode,rated,change,why,moves:sans.length,cls:cc});s.games=s.games.slice(0,60);
    s.lastGame=s.games[0].id;store.save();
    myRes===1?sfx.win():myRes===0?sfx.lose():sfx.draw();
    setStatus(`<b>${resultText(chess,res)}</b> by ${why}`);
    if(cfg.net&&why!=='opponent'&&cfg.sendResult)cfg.net.send({t:'result',res,why});
    const title=myRes===1?'Victory':myRes===0?'Defeat':'Draw';
    const m=modal(`<h2>${title}</h2><p style="color:var(--tx2)">${resultText(chess,res)} by ${why}.</p>
      <div class="kv" style="margin-top:16px;grid-template-columns:1fr 1fr"><div class="card"><small class="lbl">Rating</small><b>${s.elo}${rated?` <span class="${change>=0?'up':'l'}" style="font-size:14px">${change>=0?'+':''}${change}</span>`:''}</b></div><div class="card"><small class="lbl">XP</small><b>+${xp}</b></div></div>
      ${!rated&&!p2p?'<p class="chk">Unrated: takebacks, analysis/hints or a very short game were used.</p>':''}
      <div class="row"><button class="btn gold" id="mRev">Review game</button><button class="btn" id="mAgain">Play again</button><button class="btn" id="mHome">Return home</button><button class="btn" id="mClose">Close</button></div>`);
    m.el.querySelector('#mRev').onclick=()=>{m.close();sessionStorage.setItem('nexus.review',pgn);sessionStorage.setItem('nexus.reviewId',String(s.games[0].id));location.hash='#/analysis';};
    m.el.querySelector('#mAgain').onclick=()=>{m.close();if(cfg.mode==='p2p'){location.hash='#/friends';}else{location.hash='#/play';}};
    m.el.querySelector('#mHome').onclick=()=>{m.close();location.hash='#/home';};
    m.el.querySelector('#mClose').onclick=m.close;
  }
  /* ---------- move preview (never touches game state) ---------- */
  function previewMove(m){const mv=preview.move({from:m.from,to:m.to,promotion:m.promotion});board.setPosition(preview,{from:mv.from,to:mv.to},true);sfx.forMove(mv,preview);tvUpdate();}
  function enterPreview(){if(over)return;preview=new Chess(board.chess.fen());board.setPosition(preview,board.last,false);$('#bPrev',root).classList.add('on');$('#pvb',root).hidden=false;tvUpdate();}
  function exitPreview(silent){if(!preview)return;preview=null;$('#bPrev',root).classList.remove('on');$('#pvb',root).hidden=true;if(!silent){}const c=new Chess(fens[view]);board.setPosition(c,view>0?last[view-1]:null,false);tvUpdate();}
  $('#bPrev',root).onclick=()=>preview?exitPreview():enterPreview();$('#pvX',root).onclick=()=>exitPreview();
  /* ---------- controls ---------- */
  $('#bFlip',root).onclick=()=>board.flip();
  const bu=$('#bUndo',root);if(bu)bu.onclick=()=>{if(over||thinking||sans.length<1)return;exitPreview(true);const n=chess.turn()===mycolor?2:1;if(sans.length<n)return;eng.stop();for(let i=0;i<n;i++){redo.push({san:sans[sans.length-1],last:last[last.length-1],fen:fens[fens.length-1],cls:live[sans.length-1]});chess.undo();sans.pop();fens.pop();last.pop();live.length=Math.min(live.length,sans.length);evalHist.length=Math.min(evalHist.length,sans.length+1);}takebacks++;view=fens.length-1;board.setPosition(chess,last[last.length-1]||null,false);board.setBadge(null);captured();setStatus(turnText());tvUpdate();renderTab();toast('Move taken back (game becomes unrated)');};
  const br=$('#bRedo',root);if(br)br.onclick=()=>{if(over||thinking||!redo.length)return;exitPreview(true);const n=Math.min(redo.length,2);for(let i=0;i<n;i++){const r=redo.pop();const mv=chess.move(r.san);sans.push(mv.san);fens.push(chess.fen());last.push({from:mv.from,to:mv.to});}view=fens.length-1;board.setPosition(chess,last[last.length-1],true);sfx.move();captured();setStatus(turnText());tvUpdate();renderTab();if(chess.turn()!==mycolor)botTurn();};
  const bh=$('#bHint',root);if(bh)bh.onclick=async()=>{if(over||thinking||chess.turn()!==mycolor)return;hinted++;bh.disabled=true;const r=await eng.search({fen:chess.fen(),movetime:700});bh.disabled=false;if(over||destroyed)return;board.setArrows([{from:r.best.slice(0,2),to:r.best.slice(2,4),color:'#6aa8ff'}]);toast('Hint shown (game becomes unrated)');};
  $('#bDraw',root).onclick=async()=>{if(over)return;
    if(cfg.net){cfg.net.send({t:'draw'});toast('Draw offered');return;}
    if(sans.length<10){toast('Play a few more moves first');return;}
    const r=await eng.search({fen:chess.fen(),depth:10});const l=r.lines[0];const v=l?(chess.turn()===(mycolor==='w'?'b':'w')?l.stm:-l.stm):0;
    if(l&&l.mate==null&&v<=40){finish('1/2-1/2','agreement');}else toast(opp.name+' declines the draw');};
  $('#bRes',root).onclick=()=>{if(over)return;const go=()=>{cfg.net&&cfg.net.send({t:'resign'});finish(mycolor==='w'?'0-1':'1-0','resignation');};if(!store.get().settings.confirmResign||sans.length<2)return go();
    const m=modal('<h2>Resign?</h2><p style="color:var(--tx2)">This counts as a loss.</p><div class="row"><button class="btn danger" id="y">Resign</button><button class="btn" id="n">Cancel</button></div>');m.el.querySelector('#y').onclick=()=>{m.close();go();};m.el.querySelector('#n').onclick=m.close;};
  $('#bBack',root).onclick=()=>{if(!over&&sans.length>1){const m=modal('<h2>Start a new game?</h2><p style="color:var(--tx2)">Leaving this game counts as a resignation.</p><div class="row"><button class="btn danger" id="y">Resign &amp; leave</button><button class="btn" id="n">Stay</button></div>');m.el.querySelector('#y').onclick=()=>{m.close();finish(mycolor==='w'?'0-1':'1-0','resignation');location.hash=p2p?'#/friends':'#/play';};m.el.querySelector('#n').onclick=m.close;}else location.hash=p2p?'#/friends':'#/play';};
  $('#n0',root).onclick=()=>goto(0);$('#n1',root).onclick=()=>goto(view-1);$('#n2',root).onclick=()=>goto(view+1);$('#n3',root).onclick=()=>goto(fens.length-1);
  $('#fAn',root).onclick=()=>{if(!over&&!p2p){toast('Finish the game first — or use Save Game / PGN to keep it');return;}const pgn=toPgn(over?undefined:'*');sessionStorage.setItem('nexus.review',pgn);location.hash='#/analysis';};
  $('#fSave',root).onclick=()=>{if(!sans.length){toast('Nothing to save yet');return;}const s=store.get();s.saved=s.saved||[];s.saved.unshift({id:Date.now(),t:Date.now(),pgn:toPgn(over?undefined:'*'),opp:opp.name,moves:sans.length,color:mycolor});s.saved=s.saved.slice(0,40);store.save();toast('Game saved to History');};
  $('#fPgn',root).onclick=()=>{if(!sans.length){toast('No moves to export yet');return;}downloadText('nexus-'+new Date().toISOString().slice(0,10)+'.pgn',toPgn(over?undefined:'*'));};
  const keyh=e=>{if(e.target.matches('textarea,input'))return;if(e.key==='ArrowLeft')goto(view-1);if(e.key==='ArrowRight')goto(view+1);if(e.key==='ArrowUp')goto(0);if(e.key==='ArrowDown')goto(fens.length-1);};addEventListener('keydown',keyh);
  /* ---------- network ---------- */
  if(cfg.net){cfg.net.onMessage=m=>{if(m.t==='move')play({from:m.from,to:m.to,promotion:m.promotion});else if(m.t==='resign')finish(mycolor==='w'?'1-0':'0-1','opponent resigned');else if(m.t==='draw'){const mm=modal(`<h2>Draw offer</h2><p style="color:var(--tx2)">${esc(opp.name)} offers a draw.</p><div class="row"><button class="btn gold" id="y">Accept</button><button class="btn" id="n">Decline</button></div>`);mm.el.querySelector('#y').onclick=()=>{mm.close();cfg.net.send({t:'drawAccept'});finish('1/2-1/2','agreement');};mm.el.querySelector('#n').onclick=mm.close;}else if(m.t==='drawAccept')finish('1/2-1/2','agreement');else if(m.t==='flag')finish(m.c==='w'?'0-1':'1-0','timeout');};}
  /* ---------- start ---------- */
  renderTab();tvUpdate();
  eng.newGame().then(()=>{if(destroyed)return;sfx.start();captured();updClocks();setStatus(mycolor==='w'?'<b>Your move</b> — you play White':`You play Black. ${esc(opp.name)} opens…`);if(!p2p){if(mycolor==='b')botTurn();else evalBar();}});
  return ()=>{destroyed=true;clearInterval(tick);removeEventListener('keydown',keyh);board.destroy();if(!over)getEngine().stop();};
}
