import {store,rankOf,xpLevel} from './store.js';
import {BOTS,TIMES} from './data.js';
import {$,$$,h,I,toast,modal,botAvatar,rankBadge,trophySvg,ago,esc} from './ui.js';
import {GameScreen} from './game.js';
let pending=null;
export const startGame=cfg=>{pending=cfg;location.hash='#/game';};
const bgPos=['92% 72%/430%','17% 58%/330%','84% 56%/330%'];
export function Home(root){
  const s=store.get();const rank=rankOf(s.elo);const total=s.wins+s.losses+s.draws;const wr=total?Math.round(s.wins/total*100):0;
  const recent=s.games.slice(0,3);
  const ladderNext=BOTS[Math.min(s.ladder,BOTS.length-1)];
  const near=[...BOTS].sort((a,b)=>Math.abs(a.elo-s.elo)-Math.abs(b.elo-s.elo)).slice(0,5).sort((a,b)=>a.elo-b.elo);
  root.innerHTML=`<div class="home">
  <section class="card hero"><div class="hero-bg"></div><div class="hero-smoke"></div><div class="hero-c"><small>Welcome to</small><h1>NEXUS</h1><div class="tg">The Private Chess Club</div><div class="tt">Think &nbsp;•&nbsp; Plan &nbsp;•&nbsp; Win</div><a class="btn" href="#/play"><svg width="16" height="16" viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg>Enter the Club</a></div></section>
  <section class="card pad qa"><div class="card-h">${I.bolt}<h3>Quick Access</h3></div><div class="grid">
    <a class="tile" href="#/friends">${I.users}<span>Play a Friend</span></a><a class="tile" href="#/play">${I.bot}<span>Play AI</span></a>
    <a class="tile" href="#/analysis">${I.analysis.replace('stroke-width="1.7"','stroke-width="3"')}<span>Analysis</span></a><a class="tile" href="#/settings">${I.palette}<span>Customize</span></a></div></section>
  <section class="card pad stats"><div class="card-h">${I.chart}<h3>Your Stats</h3><a class="more" href="#/profile">View Details ${I.arrow.replace('<svg','<svg width="14" height="14"')}</a></div>
    <div class="rankrow"><div class="badge">${rankBadge(rank)}</div><div style="display:flex;gap:26px"><div><div class="lbl">ELO</div><div class="big">${s.elo}</div><div class="${s.games[0]&&s.games[0].change<0?'l':'up'}" style="font-size:13px">${s.games[0]?(s.games[0].change>=0?'▲ +':'▼ ')+s.games[0].change:'—'}</div></div><div><div class="lbl">XP</div><div class="big">${s.xp.toLocaleString()}</div><div class="up">▲ Lv ${xpLevel(s.xp)}</div></div></div></div>
    <div style="margin-top:14px" class="lbl">Win Rate <span style="color:var(--tx3)">${wr}%</span></div><div class="bar"><i style="width:${wr}%"></i></div>
    <div class="wld"><span>${I.trophy} ${s.wins} Wins</span><span>${I.x} ${s.losses} Losses</span><span>${I.draw} ${s.draws} Draws</span></div></section>
  <section class="card pad play"><div class="card-h">${I.chess.replace('<svg','<svg style="width:30px;height:30px"')}<div><h3>Play Now</h3><div class="sub">Choose your mode</div></div></div><div class="cards">
    <button class="pcard" data-a="quick"><div class="bgi" style="background-position:${bgPos[0].split('/')[0]};background-size:${bgPos[0].split('/')[1]} auto"></div>${I.bolt.replace('<svg','<svg class="ic"')}<b>Quick Match</b><span class="s">Instant game vs a bot near your level</span><div class="go">${I.arrow.replace('<svg','<svg width="16" height="16"')}</div></button>
    <button class="pcard" data-a="friend"><div class="bgi" style="background-position:${bgPos[1].split('/')[0]};background-size:${bgPos[1].split('/')[1]} auto"></div>${I.users.replace('<svg','<svg class="ic"')}<b>Play a Friend</b><span class="s">Private link, peer-to-peer</span><div class="go">${I.arrow.replace('<svg','<svg width="16" height="16"')}</div></button>
    <button class="pcard" data-a="ai"><div class="bgi" style="background-position:${bgPos[2].split('/')[0]};background-size:${bgPos[2].split('/')[1]} auto"></div>${I.bot.replace('<svg','<svg class="ic"')}<b>Play vs AI</b><span class="s">8 Stockfish opponents, 400–2700</span><div class="go">${I.arrow.replace('<svg','<svg width="16" height="16"')}</div></button></div></section>
  <section class="card pad opp"><div class="card-h"><svg viewBox="0 0 24 24" width="14" height="14"><circle cx="12" cy="12" r="6" fill="#37d67a"/></svg><h3>Opponents</h3><a class="more" href="#/play">See All ${I.arrow.replace('<svg','<svg width="14" height="14"')}</a></div><div class="opps">
    ${near.map(b=>`<div class="orow">${botAvatar(b,40)}<div class="nm"><b>${b.name}</b><i>Ready</i></div><span class="el">${b.elo}</span><button class="btn sm" data-bot="${b.id}">Play</button></div>`).join('')}</div></section>
  <section class="card pad rec"><div class="card-h">${I.hist}<h3>Recent Games</h3><a class="more" href="#/profile">View All ${I.arrow.replace('<svg','<svg width="14" height="14"')}</a></div>
    ${recent.length?recent.map(g=>`<div class="grow" data-g="${g.id}"><div class="res ${g.myRes===1?'w':g.myRes===0?'l':'d'}"><i>${g.myRes===1?'W':g.myRes===0?'L':'½'}</i>${g.myRes===1?'Win':g.myRes===0?'Loss':'Draw'}</div><span style="flex:1">${esc(g.opp)}</span><span>${g.res.replace('1/2-1/2','½ - ½').replace('-',' - ')}</span><span style="color:var(--tx3);width:84px;text-align:right">${ago(g.t)}</span></div>`).join(''):`<div class="empty">No games yet. Play your first game and it will show up here.</div>`}</section>
  <section class="card pad lad"><div class="card-h">${I.trophy}<h3>Bot Ladder</h3><a class="more" href="#/ladder">View All ${I.arrow.replace('<svg','<svg width="14" height="14"')}</a></div><div class="row"><div class="trophy">${trophySvg}</div><div style="flex:1"><div style="font-size:17px;font-weight:500">${s.ladder>=BOTS.length?'Champion of NEXUS':'Next: '+ladderNext.name+' ('+ladderNext.elo+')'}</div><div class="lbl" style="margin:3px 0 10px">Beat all eight opponents in order. Progress is saved.</div><div class="bar" style="margin:6px 0 12px"><i style="width:${s.ladder/BOTS.length*100}%"></i></div><button class="btn sm" id="ladGo">${s.ladder>=BOTS.length?'Replay the ladder':'Challenge now'}</button></div></div></section>
  <section class="card acad"><div class="bgi"></div><div style="display:flex;gap:14px;align-items:center;font-size:24px"><span style="width:42px">${I.academy}</span><div class="cz" style="font-size:22px;font-weight:500;font-family:Inter">Chess Academy</div></div><div class="lbl" style="margin:6px 0 16px 56px">Learn. Improve. Master.</div><a class="btn" style="align-self:flex-start;margin-left:20px" href="#/academy">Start Learning ${I.arrow.replace('<svg','<svg width="14" height="14"')}</a></section></div>`;
  const quick=()=>{const c=BOTS.filter(b=>Math.abs(b.elo-s.elo)<=300);const b=c[Math.floor(Math.random()*c.length)]||near[0];startGame({mode:'bot',bot:b,color:Math.random()<.5?'w':'b',time:TIMES[4]});};
  $$('.pcard',root).forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='quick')quick();else if(a==='friend')location.hash='#/friends';else location.hash='#/play';});
  $$('[data-bot]',root).forEach(b=>b.onclick=()=>startGame({mode:'bot',bot:BOTS.find(x=>x.id===b.dataset.bot),color:'w',time:TIMES[0]}));
  $$('.grow',root).forEach(g=>g.onclick=()=>{const gm=s.games.find(x=>String(x.id)===g.dataset.g);sessionStorage.setItem('nexus.review',gm.pgn);location.hash='#/analysis';});
  $('#ladGo',root).onclick=()=>location.hash='#/ladder';
}
export function PlaySetup(root){
  const s=store.get();let bot=BOTS.find(b=>b.id===(s.lastBot||'vesper'))||BOTS[3],color='w',time=TIMES[0];
  root.innerHTML=`<div class="ph"><div><h2>Play vs AI</h2><p>Real Stockfish running in your browser — nothing is faked, nothing leaves your device.</p></div></div>
  <div class="setup"><div><div class="grid2" id="bots"></div></div>
  <div class="card pad"><div class="field"><label>Opponent</label><div id="sel" style="display:flex;gap:12px;align-items:center"></div></div>
   <div class="field"><label>Play as</label><div class="pills" id="col"><button data-c="w" class="on">White</button><button data-c="b">Black</button><button data-c="r">Random</button></div></div>
   <div class="field"><label>Time control</label><div class="pills" id="tm">${TIMES.map((t,i)=>`<button data-i="${i}" class="${i===0?'on':''}">${t.l}</button>`).join('')}</div></div>
   <button class="btn pri" id="go" style="width:100%;margin-top:10px;padding:14px">Start game</button></div></div>`;
  const draw=()=>{$('#bots',root).innerHTML=BOTS.map(b=>`<div class="card botc ${b.id===bot.id?'on':''}" data-id="${b.id}">${botAvatar(b,56)}<div><b>${b.name}</b> <span class="lbl">· ${b.elo}</span><small>${b.tag}</small></div></div>`).join('');
    $('#sel',root).innerHTML=`<div style="width:46px;height:46px;border-radius:50%;overflow:hidden;flex:none">${botAvatar(bot)}</div><div><b>${bot.name}</b><div class="lbl">ELO ${bot.elo}</div></div>`;
    $$('.botc',root).forEach(c=>c.onclick=()=>{bot=BOTS.find(b=>b.id===c.dataset.id);draw();});};
  draw();
  $$('#col button',root).forEach(b=>b.onclick=()=>{$$('#col button',root).forEach(x=>x.classList.remove('on'));b.classList.add('on');color=b.dataset.c;});
  $$('#tm button',root).forEach(b=>b.onclick=()=>{$$('#tm button',root).forEach(x=>x.classList.remove('on'));b.classList.add('on');time=TIMES[+b.dataset.i];});
  $('#go',root).onclick=()=>{s.lastBot=bot.id;store.save();startGame({mode:'bot',bot,color:color==='r'?(Math.random()<.5?'w':'b'):color,time});};
}
export function GameRoute(root){
  if(!pending){location.hash='#/play';return;}
  const cfg=pending;pending=null;return GameScreen(root,cfg);
}
export function Ladder(root){
  const s=store.get();
  root.innerHTML=`<div class="ph"><div><h2>Bot Ladder</h2><p>Defeat each opponent in order. Win to unlock the next rung — your progress is saved on this device.</p></div></div>
  <div style="display:grid;gap:12px;max-width:760px">${BOTS.map((b,i)=>`<div class="card pad" style="display:flex;gap:16px;align-items:center;${i>s.ladder?'opacity:.45':''}"><div style="width:56px;height:56px;border-radius:50%;overflow:hidden;flex:none">${botAvatar(b)}</div><div style="flex:1"><b>${i+1}. ${b.name}</b> <span class="lbl">ELO ${b.elo}</span><div class="lbl">${b.tag}</div></div>${i<s.ladder?'<span class="up">✓ Defeated</span>':''}<button class="btn sm ${i===s.ladder?'pri':''}" data-i="${i}" ${i>s.ladder?'disabled':''}>${i<s.ladder?'Rematch':i===s.ladder?'Challenge':'Locked'}</button></div>`).join('')}</div>`;
  $$('button[data-i]',root).forEach(b=>b.onclick=()=>startGame({mode:'ladder',bot:BOTS[+b.dataset.i],color:Math.random()<.5?'w':'b',time:TIMES[3]}));
}
