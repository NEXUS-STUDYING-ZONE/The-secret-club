import {Peer} from 'peerjs';
import {store,rankOf,xpLevel} from './store.js';
import {TIMES,ACHIEVEMENTS} from './data.js';
import {Chess} from 'chess.js';
import {Board,ANIM} from './board.js';
import {BOARDS,PIECE_SETS,pieceDir} from './themes.js';
import {SOUND_DEFS,CATS,sfx} from './sound.js';
import {enginePanel} from './panels.js';
import {downloadText} from './game.js';
import {$,$$,h,I,toast,modal,ago,esc,rankBadge,youAvatar} from './ui.js';
import {GameScreen} from './game.js';
/* ---------------- Friends (real P2P over WebRTC via PeerJS) ---------------- */
let cleanupGame=null;
export function Friends(root){
  const s=store.get();let peer=null,conn=null,destroyed=false;
  const code=()=>Math.random().toString(36).slice(2,8).toUpperCase();
  const id0=location.hash.match(/join=([A-Z0-9]+)/);
  root.innerHTML=`<div class="ph"><div><h2>Play a Friend</h2><p>Direct peer-to-peer game over WebRTC. No account. Share the link or code — moves go straight between your browsers.</p></div></div>
  <div class="setup" style="grid-template-columns:1fr 1fr" id="fr">
   <div class="card pad"><h3 style="margin-bottom:12px">Create a game</h3>
    <div class="field"><label>You play</label><div class="pills" id="fc"><button data-c="w" class="on">White</button><button data-c="b">Black</button><button data-c="r">Random</button></div></div>
    <div class="field"><label>Time</label><div class="pills" id="ft">${TIMES.map((t,i)=>`<button data-i="${i}" class="${i===3?'on':''}">${t.l}</button>`).join('')}</div></div>
    <button class="btn pri" id="mk" style="width:100%;padding:13px">Create invite</button><div id="inv" style="margin-top:14px"></div></div>
   <div class="card pad"><h3 style="margin-bottom:12px">Join a game</h3><div class="field"><label>Invite code</label><input type="text" id="jc" placeholder="e.g. 7K2QWX" maxlength="8" style="text-transform:uppercase;letter-spacing:.2em;font-size:18px"></div><button class="btn pri" id="jn" style="width:100%;padding:13px">Join</button><p class="chk" id="jst"></p>
   <p class="chk" style="margin-top:18px">Both players need this page open. Connection uses a public PeerJS signalling server and STUN; strict corporate networks may block peer-to-peer.</p></div></div><div id="gm"></div>`;
  let color='w',time=TIMES[3];
  $$('#fc button',root).forEach(b=>b.onclick=()=>{$$('#fc button',root).forEach(x=>x.classList.remove('on'));b.classList.add('on');color=b.dataset.c;});
  $$('#ft button',root).forEach(b=>b.onclick=()=>{$$('#ft button',root).forEach(x=>x.classList.remove('on'));b.classList.add('on');time=TIMES[+b.dataset.i];});
  function startNet(c,myColor,tm,oppName){
    $('#fr',root).hidden=true;document.querySelector('.ph')&&(document.querySelector('.ph').hidden=true);
    const net={send:m=>{try{c.send(m);}catch(e){}},onMessage:null};c.on('data',m=>{if(net.onMessage)net.onMessage(m);});
    c.on('close',()=>{if(!destroyed)toast('Opponent disconnected');});
    cleanupGame=GameScreen($('#gm',root),{mode:'p2p',color:myColor,time:tm,net,oppName,sendResult:false});}
  $('#mk',root).onclick=()=>{
    if(peer)peer.destroy();const pid='nexus-'+code();peer=new Peer(pid);
    const my=color==='r'?(Math.random()<.5?'w':'b'):color;
    $('#inv',root).innerHTML='<span class="lbl">Creating invite…</span>';
    peer.on('error',e=>{$('#inv',root).innerHTML=`<span style="color:var(--bad)">Connection service error: ${esc(e.type||e)}</span>`;});
    peer.on('open',id=>{const short=id.replace('nexus-','');const link=`${location.origin}${location.pathname}#/friends?join=${short}`;
      $('#inv',root).innerHTML=`<div class="lbl">Share this code or link</div><div style="font:600 28px Inter;letter-spacing:.25em;margin:6px 0">${short}</div><div style="display:flex;gap:8px"><input type="text" readonly value="${link}" style="font-size:12px"><button class="btn sm" id="cp">Copy</button></div><p class="chk"><span class="think"></span>Waiting for your friend to join…</p>`;
      $('#cp',root).onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(link);toast('Link copied');};});
    peer.on('connection',c=>{conn=c;c.on('open',()=>{c.send({t:'hello',name:s.name,color:my==='w'?'b':'w',time:time.id});startNet(c,my,time,'Friend');});});};
  function join(short){short=short.trim().toUpperCase();if(!short)return;$('#jst',root).textContent='Connecting…';
    if(peer)peer.destroy();peer=new Peer();peer.on('error',e=>{$('#jst',root).textContent='Could not connect: '+(e.type||e);});
    peer.on('open',()=>{const c=peer.connect('nexus-'+short,{reliable:true});conn=c;let started=false;
      c.on('data',m=>{if(m.t==='hello'&&!started){started=true;const tm=TIMES.find(t=>t.id===m.time)||TIMES[3];c.__h=true;
        $('#fr',root).hidden=true;document.querySelector('.ph').hidden=true;
        const net={send:x=>{try{c.send(x);}catch(e){}},onMessage:null};c.on('data',d=>{if(d.t!=='hello'&&net.onMessage)net.onMessage(d);});
        cleanupGame=GameScreen($('#gm',root),{mode:'p2p',color:m.color,time:tm,net,oppName:m.name||'Friend',sendResult:false});}});
      setTimeout(()=>{if(!started&&!destroyed)$('#jst',root).textContent='No answer. Check the code and try again.';},12000);});}
  $('#jn',root).onclick=()=>join($('#jc',root).value);
  if(id0){$('#jc',root).value=id0[1];join(id0[1]);}
  return()=>{destroyed=true;if(cleanupGame){cleanupGame();cleanupGame=null;}if(peer)peer.destroy();};
}
/* ---------------- Profile ---------------- */
function ratingChart(pts){if(pts.length<2)return '<div class="empty">Play rated games to see your rating progression.</div>';
  const lo=Math.min(...pts),hi=Math.max(...pts),sp=Math.max(20,hi-lo);const P=pts.map((v,i)=>`${i/(pts.length-1)*400},${90-(v-lo)/sp*76}`);
  return `<svg viewBox="0 0 400 100" class="rchart" preserveAspectRatio="none"><defs><linearGradient id="rg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b25a" stop-opacity=".4"/><stop offset="1" stop-color="#d9b25a" stop-opacity="0"/></linearGradient></defs><path d="M0,100 L${P.join(' L')} L400,100Z" fill="url(#rg2)"/><polyline points="${P.join(' ')}" fill="none" stroke="#d9b25a" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="rl"><span>${lo}</span><span>${hi}</span></div>`;}
export function Profile(root){
  const s=store.get();const total=s.wins+s.losses+s.draws;const wr=total?Math.round(s.wins/total*100):0;const xpL=xpLevel(s.xp);const cur=50*(xpL-1)**2,nxt=50*xpL**2;const pct=Math.round((s.xp-cur)/(nxt-cur)*100);
  const pts=(s.ratingHist||[]).map(x=>x.e);
  root.innerHTML=`<div class="ph"><div><h2>Profile</h2><p>Everything here is stored on this device only.</p></div></div>
  <div class="card pad prof"><div class="bgi" style="background-image:url(assets/img/ui/prof.webp)"></div><div class="pc"><div class="avatar" style="flex:none">${youAvatar}</div><div style="flex:1;min-width:200px"><div class="field" style="margin:0"><label>Display name</label><input type="text" id="nm" maxlength="16" value="${esc(s.name)}"></div><div class="lbl" style="margin-top:10px">${rankOf(s.elo)} · Level ${xpL}</div><div class="bar"><i style="width:${pct}%"></i></div><small class="lbl">${s.xp-cur} / ${nxt-cur} XP to level ${xpL+1}</small></div><div style="width:110px">${rankBadge(rankOf(s.elo))}</div></div></div>
  <div class="kv" style="margin:18px 0"><div class="card"><small class="lbl">ELO</small><b>${s.elo}</b></div><div class="card"><small class="lbl">XP</small><b>${s.xp}</b></div><div class="card"><small class="lbl">Rank</small><b style="font-size:20px">${rankOf(s.elo)}</b></div><div class="card"><small class="lbl">Win rate</small><b>${wr}%</b></div><div class="card"><small class="lbl">Total games</small><b>${total}</b></div><div class="card"><small class="lbl">Puzzle rating</small><b>${s.puzzleRating}</b></div><div class="card"><small class="lbl">Brilliants</small><b>${s.brilliants}</b></div></div>
  <div class="two"><div class="card pad"><div class="card-h">${I.chart}<h3>Rating progression</h3></div>${ratingChart(pts)}</div>
  <div class="card pad"><div class="card-h">${I.medal}<h3>Achievements</h3><span class="lbl" style="margin-left:auto">${Object.keys(s.ach).length}/${ACHIEVEMENTS.length}</span></div><div class="achs">${ACHIEVEMENTS.map(a=>`<div class="ach ${s.ach[a.id]?'on':''}" title="${a.d}"><i>${s.ach[a.id]?I.medal:I.shield}</i><b>${a.t}</b><small>${a.d}</small></div>`).join('')}</div></div></div>
  <div class="card pad" style="margin-top:18px"><div class="card-h">${I.hist}<h3>Recent games</h3><a class="more" href="#/history">Full history</a></div>${s.games.slice(0,8).length?s.games.slice(0,8).map(g=>`<div class="grow" data-g="${g.id}"><div class="res ${g.myRes===1?'w':g.myRes===0?'l':'d'}"><i>${g.myRes===1?'W':g.myRes===0?'L':'½'}</i>${g.myRes===1?'Win':g.myRes===0?'Loss':'Draw'}</div><span style="flex:1">vs ${esc(g.opp)}${g.oppElo?' ('+g.oppElo+')':''}</span><span class="lbl">${g.moves} moves</span><span class="${g.change>=0?'up':'l'}" style="width:48px">${g.rated?(g.change>=0?'+':'')+g.change:''}</span><span class="ago">${ago(g.t)}</span></div>`).join(''):'<div class="empty">No games yet.</div>'}</div>`;
  $('#nm',root).onchange=e=>{s.name=e.target.value.trim()||'Player';store.save();$('#meName').textContent=s.name;toast('Saved');};
  $$('.grow',root).forEach(g=>g.onclick=()=>{const gm=s.games.find(x=>String(x.id)===g.dataset.g);sessionStorage.setItem('nexus.review',gm.pgn);sessionStorage.setItem('nexus.reviewId',String(gm.id));location.hash='#/analysis';});
}
/* ---------------- History ---------------- */
export function History(root){
  const s=store.get();let f='all';
  root.innerHTML=`<div class="ph"><div><h2>Game History</h2><p>Finished games and games you saved. Open any of them in Analysis Studio.</p></div><div class="seg" style="margin-left:auto" id="hf">${[['all','All'],['w','Wins'],['l','Losses'],['d','Draws'],['saved','Saved']].map(([k,l],i)=>`<button data-f="${k}" class="${i?'':'on'}">${l}</button>`).join('')}</div></div><div class="card pad" id="hl"></div>`;
  const draw=()=>{let list;if(f==='saved'){list=(s.saved||[]).map(g=>({...g,saved:true}));}else list=s.games.filter(g=>f==='all'||(f==='w'&&g.myRes===1)||(f==='l'&&g.myRes===0)||(f==='d'&&g.myRes===.5));
    $('#hl',root).innerHTML=list.length?list.map(g=>`<div class="grow hrow" data-id="${g.id}" data-s="${g.saved?1:0}">${g.saved?`<div class="res d"><i>★</i>Saved</div><span style="flex:1">${esc(g.opp||'Game')}</span><span class="lbl">${g.moves} moves</span>`:`<div class="res ${g.myRes===1?'w':g.myRes===0?'l':'d'}"><i>${g.myRes===1?'W':g.myRes===0?'L':'½'}</i>${g.myRes===1?'Win':g.myRes===0?'Loss':'Draw'}</div><span style="flex:1">vs ${esc(g.opp)}${g.oppElo?' ('+g.oppElo+')':''} <small class="lbl">· ${esc(g.why||'')}</small></span>${g.review?`<span class="lbl">Acc ${g.review[(g.color||'w')==='w'?'acc':'acc'][g.color||'w']}%</span>`:''}<span class="lbl">${g.moves} moves</span><span class="${g.change>=0?'up':'l'}" style="width:48px">${g.rated?(g.change>=0?'+':'')+g.change:''}</span>`}<span class="ago">${ago(g.t)}</span><button class="btn sm" data-a="open">Analyze</button><button class="btn sm" data-a="pgn">PGN</button><button class="btn sm danger" data-a="del" aria-label="Delete">${I.trash.replace('<svg','<svg width="14" height="14"')}</button></div>`).join(''):'<div class="empty">Nothing here yet.</div>';
    $$('.hrow',root).forEach(r=>{const id=r.dataset.id,saved=r.dataset.s==='1';const src=saved?s.saved:s.games;const g=src.find(x=>String(x.id)===id);
      r.querySelector('[data-a=open]').onclick=()=>{sessionStorage.setItem('nexus.review',g.pgn);if(!saved)sessionStorage.setItem('nexus.reviewId',id);location.hash='#/analysis';};
      r.querySelector('[data-a=pgn]').onclick=()=>downloadText('nexus-'+id+'.pgn',g.pgn);
      r.querySelector('[data-a=del]').onclick=()=>{const i=src.indexOf(g);src.splice(i,1);store.save();draw();};});};
  $$('#hf button',root).forEach(b=>b.onclick=()=>{f=b.dataset.f;$$('#hf button',root).forEach(x=>x.classList.toggle('on',x===b));draw();});draw();
}
/* ---------------- Settings ---------------- */
export function Settings(root){
  const s=store.get(),st=s.settings;
  const tog=(k,l,sub='')=>`<div class="tog"><span>${l}${sub?`<small>${sub}</small>`:''}</span><button data-k="${k}" class="${st[k]?'on':''}" aria-label="${l}" role="switch" aria-checked="${!!st[k]}"></button></div>`;
  const rng=(k,l,lo,hi,step,fmt)=>`<div class="rng"><label for="r-${k}">${l}</label><input type="range" id="r-${k}" data-k="${k}" min="${lo}" max="${hi}" step="${step}" value="${st[k]}"><output>${fmt(st[k])}</output></div>`;
  const vrow=(k,l)=>`<div class="rng"><label for="v-${k}">${l}</label><input type="range" id="v-${k}" data-v="${k}" min="0" max="1" step="0.05" value="${st.vol[k]}"><output>${Math.round(st.vol[k]*100)}%</output></div>`;
  root.innerHTML=`<div class="ph"><div><h2>Settings</h2><p>Make NEXUS yours. Changes apply immediately and are saved on this device.</p></div></div>
  <div class="settabs seg" id="stabs">${[['board','Board & Pieces'],['anim','Animation'],['sound','Sound'],['coach','Coach & Language'],['engine','Engine'],['data','Data']].map(([k,l],i)=>`<button data-t="${k}" class="${i?'':'on'}">${l}</button>`).join('')}</div>
  <div class="setgrid" id="sg">
   <div class="card pad sec" data-s="board"><h3>Board &amp; pieces</h3><div class="miniboard" id="mb" data-board="${st.board}"></div>
    <div class="lbl" style="margin:12px 0 6px">Board theme · ${BOARDS.length}</div><div class="sw big" id="sw">${BOARDS.map(b=>`<button data-b="${b.id}" data-board="${b.id}" class="${st.board===b.id?'on':''}" title="${b.name}"><span>${b.name}</span></button>`).join('')}</div>
    <div class="lbl" style="margin:14px 0 6px">Piece style · ${PIECE_SETS.length}</div><div class="pgrid" id="pc">${PIECE_SETS.map(p=>`<button data-p="${p.id}" class="${st.pieces===p.id?'on':''}" title="${p.name} · ${p.lic}"><img alt="" src="assets/${pieceDir(p.id)}/wn.svg"><img alt="" src="assets/${pieceDir(p.id)}/bq.svg"><span>${p.name}</span></button>`).join('')}</div>
    <div style="margin-top:12px">${tog('coords','Show coordinates')}${tog('highlight','Highlight last move')}${tog('dots','Show legal moves')}${tog('autoQueen','Auto-queen promotions')}${tog('confirmResign','Confirm resign')}</div></div>
   <div class="card pad sec" data-s="anim" hidden><h3>Animation</h3><div class="pills" id="an">${Object.entries(ANIM).map(([k,v])=>`<button data-a="${k}" class="${st.anim===k?'on':''}" title="${v.hint}">${v.label}</button>`).join('')}</div>
    <p class="note2" id="anh">${ANIM[st.anim].hint}</p>${tog('animate','Animate pieces')}${tog('effects','Capture &amp; check effects')}
    ${rng('animSpeed','Movement speed',.5,2,.1,v=>(+v).toFixed(1)+'×')}${rng('hlIntensity','Highlight intensity',0,1.6,.1,v=>Math.round(v*100)+'%')}<button class="btn sm" id="anTry" style="margin-top:12px">Preview animation</button><div class="miniboard" id="mb2" style="margin-top:14px"></div></div>
   <div class="card pad sec" data-s="sound" hidden><h3>Sound</h3>${tog('sound','Sound effects')}${rng_master()}${Object.entries(CATS).map(([k,l])=>vrow(k,l)).join('')}
    <div class="lbl" style="margin:12px 0 6px">Previews</div><div class="pills" id="pv">${Object.entries(SOUND_DEFS).map(([k,v])=>`<button data-s="${k}">${v.label}</button>`).join('')}</div></div>
   <div class="card pad sec" data-s="coach" hidden><h3>Opening Coach</h3><div class="lbl" style="margin:4px 0 6px">Coach language · لغة المدرب</div><div class="pills" id="cl2"><button data-l="ar" class="${s.coach.lang==='ar'?'on':''}">العربية</button><button data-l="en" class="${s.coach.lang==='en'?'on':''}">English</button></div>
    <div style="margin-top:12px"><div class="tog"><span>Speak explanations<small>Uses a voice installed on your device</small></span><button id="cvv" class="${s.coach.voice?'on':''}" role="switch" aria-label="Speak explanations"></button></div><div class="tog"><span>Auto-speak while learning</span><button id="cva" class="${s.coach.auto?'on':''}" role="switch" aria-label="Auto-speak"></button></div>
    <div class="rng"><label for="crate">Speech speed</label><input type="range" id="crate" min="0.6" max="1.3" step="0.05" value="${s.coach.rate}"><output>${(+s.coach.rate).toFixed(2)}×</output></div></div></div>
   <div class="card pad sec" data-s="engine" hidden><h3>Engine</h3><div id="eg"></div></div>
   <div class="card pad sec" data-s="data" hidden><h3>Data</h3><p class="chk" style="margin:0 0 12px">Your rating, history, saved openings and progress live in this browser. Export a backup to move devices.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="ex">Export</button><button class="btn sm" id="im">Import</button><button class="btn sm danger" id="rs">Reset all</button></div><textarea id="io" hidden style="margin-top:12px"></textarea></div></div>`;
  function rng_master(){return `<div class="rng"><label for="v-master">Master volume</label><input type="range" id="v-master" data-v="master" min="0" max="1" step="0.05" value="${st.vol.master}"><output>${Math.round(st.vol.master*100)}%</output></div>`;}
  const mb=new Board($('#mb',root),{interactive:false,coords:false});mb.load('r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',{from:'g1',to:'f3'});
  $('#mb2',root).dataset.board=st.board;const mb2=new Board($('#mb2',root),{interactive:false,coords:false});mb2.load('r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4');
  const refresh=()=>{$('#mb',root).dataset.board=st.board;$('#mb2',root).dataset.board=st.board;mb.render(false);mb2.render(false);};
  $$('#sw button',root).forEach(b=>b.onclick=()=>{st.board=b.dataset.b;store.save();$$('#sw button',root).forEach(x=>x.classList.toggle('on',x===b));refresh();});
  $$('#pc button',root).forEach(b=>b.onclick=()=>{st.pieces=b.dataset.p;store.save();$$('#pc button',root).forEach(x=>x.classList.toggle('on',x===b));mb.render(false);});
  $$('.tog button',root).forEach(b=>b.onclick=()=>{st[b.dataset.k]=!st[b.dataset.k];b.classList.toggle('on');b.setAttribute('aria-checked',st[b.dataset.k]);store.save();if(b.dataset.k==='coords')mb.setCoords(st.coords);});
  $$('#an button',root).forEach(b=>b.onclick=()=>{st.anim=b.dataset.a;store.save();$$('#an button',root).forEach(x=>x.classList.toggle('on',x===b));$('#anh',root).textContent=ANIM[st.anim].hint;mb.applyLook();mb2.applyLook();});
  $$('input[data-k]',root).forEach(r=>r.oninput=()=>{st[r.dataset.k]=+r.value;r.nextElementSibling.value=r.dataset.k==='animSpeed'?(+r.value).toFixed(1)+'×':Math.round(r.value*100)+'%';store.save();mb.applyLook();mb2.applyLook();});
  $$('input[data-v]',root).forEach(r=>{r.oninput=()=>{st.vol[r.dataset.v]=+r.value;r.nextElementSibling.value=Math.round(r.value*100)+'%';};r.onchange=()=>{store.save();sfx.play('move');};});
  $$('#pv button',root).forEach(b=>b.onclick=()=>{sfx.resume();sfx.play(b.dataset.s);});
  $('#anTry',root).onclick=()=>{const c=new Chess('r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4');mb2.load(c.fen());const seq=['Bxf7+','Kxf7','Nxe5+'];let i=0;const step=()=>{if(i>=seq.length||!root.isConnected)return;const m=c.move(seq[i++]);mb2.setPosition(c,{from:m.from,to:m.to},true);sfx.forMove(m,c);setTimeout(step,Math.max(450,mb2.anim().dur+300));};step();};
  enginePanel($('#eg',root));
  $$('#stabs button',root).forEach(b=>b.onclick=()=>{$$('#stabs button',root).forEach(x=>x.classList.toggle('on',x===b));$$('.sec',root).forEach(x=>x.hidden=x.dataset.s!==b.dataset.t);if(b.dataset.t==='anim'&&!$('#mb2',root).dataset.ok){$('#mb2',root).dataset.ok=1;}});
  $$('#cl2 button',root).forEach(b=>b.onclick=()=>{s.coach.lang=b.dataset.l;store.save();$$('#cl2 button',root).forEach(x=>x.classList.toggle('on',x===b));});
  $('#cvv',root).onclick=e=>{s.coach.voice=!s.coach.voice;e.currentTarget.classList.toggle('on');store.save();};$('#cva',root).onclick=e=>{s.coach.auto=!s.coach.auto;e.currentTarget.classList.toggle('on');store.save();};
  $('#crate',root).oninput=e=>{s.coach.rate=+e.target.value;e.target.nextElementSibling.value=(+e.target.value).toFixed(2)+'×';store.save();};
  $('#ex',root).onclick=()=>{const t=$('#io',root);t.hidden=false;t.value=store.export();t.select();navigator.clipboard&&navigator.clipboard.writeText(t.value);toast('Backup copied');};
  $('#im',root).onclick=()=>{const t=$('#io',root);if(t.hidden){t.hidden=false;t.value='';t.placeholder='Paste backup JSON then press Import again';return;}try{store.import(t.value);toast('Imported');location.reload();}catch(e){toast('Invalid backup');}};
  $('#rs',root).onclick=()=>{const m=modal('<h2>Reset everything?</h2><p style="color:var(--tx2)">Rating, history and settings will be erased.</p><div class="row"><button class="btn danger" id="y">Reset</button><button class="btn" id="n">Cancel</button></div>');m.el.querySelector('#y').onclick=()=>{store.reset();location.reload();};m.el.querySelector('#n').onclick=m.close;};
}
