import {Peer} from 'peerjs';
import {store,rankOf,xpLevel} from './store.js';
import {TIMES} from './data.js';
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
export function Profile(root){
  const s=store.get();const total=s.wins+s.losses+s.draws;
  root.innerHTML=`<div class="ph"><div><h2>Profile</h2><p>Everything here is stored on this device only.</p></div></div>
  <div class="card pad" style="display:flex;gap:24px;align-items:center;flex-wrap:wrap;margin-bottom:18px"><div class="avatar" style="flex:none">${youAvatar}</div><div style="flex:1;min-width:200px"><div class="field" style="margin:0"><label>Display name</label><input type="text" id="nm" maxlength="16" value="${esc(s.name)}"></div><div class="lbl" style="margin-top:10px">${rankOf(s.elo)} · Level ${xpLevel(s.xp)}</div></div><div style="width:110px">${rankBadge(rankOf(s.elo))}</div></div>
  <div class="kv" style="margin-bottom:22px"><div class="card"><small class="lbl">Rating</small><b>${s.elo}</b></div><div class="card"><small class="lbl">XP</small><b>${s.xp}</b></div><div class="card"><small class="lbl">Puzzle rating</small><b>${s.puzzleRating}</b></div><div class="card"><small class="lbl">Puzzles solved</small><b>${s.puzzlesSolved}</b></div><div class="card"><small class="lbl">Best streak</small><b>${s.bestStreak}</b></div><div class="card"><small class="lbl">Games</small><b>${total}</b></div></div>
  <div class="card pad"><div class="card-h">${I.hist}<h3>Game history</h3></div>${s.games.length?s.games.map(g=>`<div class="grow" data-g="${g.id}"><div class="res ${g.myRes===1?'w':g.myRes===0?'l':'d'}"><i>${g.myRes===1?'W':g.myRes===0?'L':'½'}</i>${g.myRes===1?'Win':g.myRes===0?'Loss':'Draw'}</div><span style="flex:1">vs ${esc(g.opp)}${g.oppElo?' ('+g.oppElo+')':''}</span><span class="lbl">${g.moves} moves</span><span class="${g.change>=0?'up':'l'}" style="width:48px">${g.rated?(g.change>=0?'+':'')+g.change:''}</span><span style="color:var(--tx3);width:90px;text-align:right">${ago(g.t)}</span></div>`).join(''):'<div class="empty">No games yet.</div>'}</div>`;
  $('#nm',root).onchange=e=>{s.name=e.target.value.trim()||'Player';store.save();$('#meName').textContent=s.name;toast('Saved');};
  $$('.grow',root).forEach(g=>g.onclick=()=>{const gm=s.games.find(x=>String(x.id)===g.dataset.g);sessionStorage.setItem('nexus.review',gm.pgn);location.hash='#/analysis';});
}
/* ---------------- Settings ---------------- */
export function Settings(root,applyTheme){
  const s=store.get(),st=s.settings;
  const tog=(k,l)=>`<div class="tog"><span>${l}</span><button data-k="${k}" class="${st[k]?'on':''}" aria-label="${l}"></button></div>`;
  root.innerHTML=`<div class="ph"><div><h2>Settings</h2><p>Make NEXUS yours.</p></div></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:18px;max-width:900px"><div class="card pad"><h3 style="margin-bottom:12px">Board</h3><div class="sw" id="sw">${['obsidian','classic','ice','emerald','royal'].map(b=>`<button data-b="${b}" data-board="${b}" class="${st.board===b?'on':''}" title="${b}"></button>`).join('')}</div>
   <div style="margin-top:12px">${tog('highlight','Highlight last move')}${tog('dots','Show legal moves')}${tog('animate','Animate pieces')}${tog('sound','Sound effects')}${tog('confirmResign','Confirm resign')}</div></div>
   <div class="card pad"><h3 style="margin-bottom:12px">Data</h3><p class="chk" style="margin:0 0 12px">Your rating, history and progress live in this browser. Export a backup to move devices.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="ex">Export</button><button class="btn sm" id="im">Import</button><button class="btn sm danger" id="rs">Reset all</button></div><textarea id="io" hidden style="margin-top:12px"></textarea></div></div>`;
  $$('#sw button',root).forEach(b=>b.onclick=()=>{st.board=b.dataset.b;store.save();$$('#sw button',root).forEach(x=>x.classList.toggle('on',x===b));});
  $$('.tog button',root).forEach(b=>b.onclick=()=>{st[b.dataset.k]=!st[b.dataset.k];b.classList.toggle('on');store.save();});
  $('#ex',root).onclick=()=>{const t=$('#io',root);t.hidden=false;t.value=store.export();t.select();navigator.clipboard&&navigator.clipboard.writeText(t.value);toast('Backup copied');};
  $('#im',root).onclick=()=>{const t=$('#io',root);if(t.hidden){t.hidden=false;t.value='';t.placeholder='Paste backup JSON then press Import again';return;}try{store.import(t.value);toast('Imported');location.reload();}catch(e){toast('Invalid backup');}};
  $('#rs',root).onclick=()=>{const m=modal('<h2>Reset everything?</h2><p style="color:var(--tx2)">Rating, history and settings will be erased.</p><div class="row"><button class="btn danger" id="y">Reset</button><button class="btn" id="n">Cancel</button></div>');m.el.querySelector('#y').onclick=()=>{store.reset();location.reload();};m.el.querySelector('#n').onclick=m.close;};
}
