import {store,rankOf,xpLevel} from './store.js';
import {BOTS,TIMES,ACHIEVEMENTS} from './data.js';
import {dueCount} from './views4.js';
import {$,$$,h,I,toast,modal,botAvatar,rankBadge,trophySvg,ago,esc} from './ui.js';
import {GameScreen} from './game.js';
let pending=null;
export const startGame=cfg=>{pending=cfg;location.hash='#/game';};
const bgPos=['92% 72%/430%','17% 58%/330%','84% 56%/330%'];
export function Home(root){
  const s=store.get();const rank=rankOf(s.elo);const total=s.wins+s.losses+s.draws;const wr=total?Math.round(s.wins/total*100):0;
  const recent=s.games.slice(0,4);const ladderNext=BOTS[Math.min(s.ladder,BOTS.length-1)];
  const near=[...BOTS].sort((a,b)=>Math.abs(a.elo-s.elo)-Math.abs(b.elo-s.elo)).slice(0,5).sort((a,b)=>a.elo-b.elo);
  const unlocked=Object.keys(s.ach).length;const hist=(s.ratingHist||[]).map(x=>x.e);const pts=hist.length>1?hist.slice(-24):[s.elo,s.elo];
  const lo=Math.min(...pts),hi=Math.max(...pts),span=Math.max(10,hi-lo);const spark=pts.map((v,i)=>`${i/(pts.length-1)*200},${46-(v-lo)/span*40}`).join(' ');
  const R=46,C=2*Math.PI*R;const A=n=>I.arrow.replace('<svg','<svg width="15" height="15"');
  root.innerHTML=`<div class="home2">
  <section class="card hero2"><div class="hero-bg"></div><div class="hero-smoke"></div><div class="hero-c"><small>Welcome back, ${esc(s.name)}</small><h1>NEXUS</h1><div class="tg">The Private Chess Club</div>
    <div class="hbtn"><a class="btn gold" id="hNow" href="#/game">${I.swords.replace('<svg','<svg width="18" height="18"')}Play now</a><a class="btn" href="#/play">${I.play.replace('<svg','<svg width="16" height="16"')}Choose opponent</a></div></div></section>
  <section class="card prog"><div class="card-h">${I.crown}<h3>Your Progress</h3></div><div class="ring-row"><svg viewBox="0 0 120 120" class="ring"><circle cx="60" cy="60" r="${R}" class="rbg"/><circle cx="60" cy="60" r="${R}" class="rfg" stroke-dasharray="${C*wr/100} ${C}" transform="rotate(-90 60 60)"/><text x="60" y="68" text-anchor="middle">${wr}%</text></svg>
    <div class="wl"><div><span>${I.trophy}Wins</span><b>${s.wins}</b></div><div><span>${I.x}Losses</span><b>${s.losses}</b></div><div><span>${I.draw}Draws</span><b>${s.draws}</b></div></div></div><a class="btn wide" href="#/profile">${rank} · ${s.elo} ${A()}</a></section>
  <div class="strip"><div class="strip-h"><h3>Today</h3><span class="lbl">Pick up where it matters most</span></div>
   <div class="strip-g">
    <a class="card wide3 dp" href="#/puzzles/daily"><div class="bgi" style="background-image:url(assets/img/ui/puzzle.webp)"></div><div class="tc">${I.puzzle}<div><b>Daily Puzzle</b><span>Same for everyone · new at midnight</span></div></div></a>
    <a class="card wide3 oc" href="#/openings"><div class="bgi" style="background-image:url(assets/img/ui/academy.webp)"></div><div class="tc">${I.book}<div><b>مدرب الافتتاحيات · Openings Coach</b><span>${dueCount()?dueCount()+' due for review':'Learn lines with an Arabic coach'}</span></div>${dueCount()?`<i class="nb" style="margin-inline-start:auto">${dueCount()}</i>`:''}</div></a>
    <a class="card wide3 lad" href="#/tournaments"><div class="bgi" style="background-image:url(assets/img/ui/trophy.webp)"></div><div class="tc">${I.trophy}<div><b>${s.ladder>=BOTS.length?'Ladder complete':'Bot Ladder · next: '+ladderNext.name}</b><span>${s.ladder}/${BOTS.length} defeated · ELO ${ladderNext.elo}</span></div></div></a>
   </div></div>
  <section class="card pad qp"><div class="card-h">${I.bolt}<h3>Quick Play</h3></div><div class="qgrid">
    ${[['quick','swords','Quick Match','Find an opponent','q-quick'],['friend','globe','Play a Friend','Online, peer-to-peer','q-online'],['ai','bot','Play vs AI','Choose your opponent','q-ai'],['analyze','analysis','Analyze a Game','Review with the engine','q-analyze']].map(([a,ic,t,sub,bg])=>`<button class="qcard" data-a="${a}"><div class="bgi" style="background-image:url(assets/img/ui/${bg}.webp)"></div>${I[ic].replace('<svg','<svg class="ic"')}<b>${t}</b><span>${sub}</span><div class="go">${A()}</div></button>`).join('')}</div></section>
  <section class="card pad opp2"><div class="card-h"><i class="live"></i><h3>Opponents</h3><a class="more" href="#/play">See All ${A()}</a></div><div class="opps">
    ${near.map(b=>`<div class="orow">${botAvatar(b,38)}<div class="nm"><b>${b.name}</b><i>Ready</i></div><span class="el">${b.elo}</span><button class="btn sm" data-bot="${b.id}">Challenge</button></div>`).join('')}</div></section>
  <section class="card pad rec2"><div class="card-h">${I.hist}<h3>Recent Games</h3><a class="more" href="#/history">View All ${A()}</a></div>
    ${recent.length?recent.map(g=>`<div class="grow" data-g="${g.id}"><div class="res ${g.myRes===1?'w':g.myRes===0?'l':'d'}"><i>${g.myRes===1?'W':g.myRes===0?'L':'½'}</i>${g.myRes===1?'Win':g.myRes===0?'Loss':'Draw'}</div><span style="flex:1">${esc(g.opp)}</span><span>${g.res.replace('1/2-1/2','½ - ½').replace('-',' - ')}</span><span class="ago">${ago(g.t)}</span></div>`).join(''):`<div class="empty"><p>No games yet. Play your first game and it shows up here.</p><a class="btn gold sm" href="#/game" id="emptyPlay">Play now</a></div>`}</section>
  <a class="card wide3 st st2" href="#/profile"><div class="bgi" style="background-image:url(assets/img/ui/stats.webp)"></div><div class="tc">${I.analysis}<div><b>Your Stats</b><span>${rank} · ELO ${s.elo} · ${total} games</span></div><svg class="spark" viewBox="0 0 200 50" preserveAspectRatio="none"><polyline points="${spark}" fill="none" stroke="var(--gold)" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg></div></a>
  <a class="card wide3 ac ac2" href="#/profile"><div class="bgi" style="background-image:url(assets/img/ui/achv.webp)"></div><div class="tc">${I.medal}<div><b>Achievements</b><span>${unlocked} of ${ACHIEVEMENTS.length} unlocked</span></div></div></a>
  <section class="card acad2 acad3"><div class="bgi" style="background-image:url(assets/img/ui/academy.webp)"></div><div class="tc">${I.academy.replace('<svg','<svg class="aic"')}<b>Chess Academy</b><span>Lessons, tactics &amp; endgames</span><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm" href="#/academy">Start Learning ${A()}</a><a class="btn sm" href="#/vision">Vision trainer</a></div></div></section>
  </div>`;
  const quick=()=>{const c=BOTS.filter(b=>Math.abs(b.elo-s.elo)<=300);const b=c[Math.floor(Math.random()*c.length)]||near[0];startGame({mode:'bot',bot:b,color:Math.random()<.5?'w':'b',time:TIMES[4]});};
  $$('.qcard',root).forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='quick')quick();else if(a==='friend')location.hash='#/friends';else if(a==='analyze')location.hash='#/analysis';else location.hash='#/play';});
  $('#hNow',root).onclick=e=>{e.preventDefault();quick();};const ep=$('#emptyPlay',root);if(ep)ep.onclick=e=>{e.preventDefault();quick();};
  $$('[data-bot]',root).forEach(b=>b.onclick=()=>startGame({mode:'bot',bot:BOTS.find(x=>x.id===b.dataset.bot),color:'w',time:TIMES[0]}));
  $$('.grow',root).forEach(g=>g.onclick=()=>{const gm=s.games.find(x=>String(x.id)===g.dataset.g);sessionStorage.setItem('nexus.review',gm.pgn);location.hash='#/analysis';});
  
}
export function PlaySetup(root){
  const s=store.get();let bot=BOTS.find(b=>b.id===(s.lastBot||'vesper'))||BOTS[3],color='w',time=TIMES[0];
  root.innerHTML=`<div class="ph"><div><h2>Play vs AI</h2><p>Real Stockfish running in your browser — nothing is faked, nothing leaves your device.</p></div></div>
  <div class="setup"><div class="card pad setcard"><div class="field"><label>Opponent</label><div id="sel" style="display:flex;gap:12px;align-items:center"></div></div>
   <div class="field"><label>Play as</label><div class="pills" id="col"><button data-c="w" class="on">White</button><button data-c="b">Black</button><button data-c="r">Random</button></div></div>
   <div class="field"><label>Time control</label><div class="pills" id="tm">${TIMES.map((t,i)=>`<button data-i="${i}" class="${i===0?'on':''}">${t.l}</button>`).join('')}</div></div>
   <button class="btn gold" id="go" style="width:100%;margin-top:10px;padding:15px;font-size:16px">Start game</button></div>
  <div><div class="lbl" style="margin:0 0 10px">Choose your opponent</div><div class="grid2" id="bots"></div></div></div>`;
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
  root.innerHTML=`<div class="ph"><div><h2>Tournaments · Bot Ladder</h2><p>Defeat each opponent in order. Win to unlock the next rung — your progress is saved on this device.</p></div></div>
  <div style="display:grid;gap:12px;max-width:760px">${BOTS.map((b,i)=>`<div class="card pad" style="display:flex;gap:16px;align-items:center;${i>s.ladder?'opacity:.45':''}"><div style="width:56px;height:56px;border-radius:50%;overflow:hidden;flex:none">${botAvatar(b)}</div><div style="flex:1"><b>${i+1}. ${b.name}</b> <span class="lbl">ELO ${b.elo}</span><div class="lbl">${b.tag}</div></div>${i<s.ladder?'<span class="up">✓ Defeated</span>':''}<button class="btn sm ${i===s.ladder?'pri':''}" data-i="${i}" ${i>s.ladder?'disabled':''}>${i<s.ladder?'Rematch':i===s.ladder?'Challenge':'Locked'}</button></div>`).join('')}</div>`;
  $$('button[data-i]',root).forEach(b=>b.onclick=()=>startGame({mode:'ladder',bot:BOTS[+b.dataset.i],color:Math.random()<.5?'w':'b',time:TIMES[3]}));
}
