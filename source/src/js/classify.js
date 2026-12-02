// Move classification driven by real engine evaluations (win-% model, same family as Chess.com / Lichess).
import {Chess} from 'chess.js';
import {cpToWin} from './engine.js';
export const CLASSES={
  brilliant:{label:'Brilliant',sym:'!!',color:'#1bbcb0',rank:9},great:{label:'Great',sym:'!',color:'#5b8bf0',rank:8},best:{label:'Best',sym:'★',color:'#37d67a',rank:7},
  excellent:{label:'Excellent',sym:'✦',color:'#7bd04f',rank:6},good:{label:'Good',sym:'•',color:'#9bc47a',rank:5},book:{label:'Book',sym:'≡',color:'#b58f64',rank:4},
  inaccuracy:{label:'Inaccuracy',sym:'?!',color:'#f0c64a',rank:3},mistake:{label:'Mistake',sym:'?',color:'#f08a3c',rank:2},blunder:{label:'Blunder',sym:'??',color:'#ff5b5b',rank:1},miss:{label:'Missed Win',sym:'✕',color:'#ff8a5b',rank:2}};
export const winPct=(l)=>l.mate!=null?(l.mate>0?100:0):cpToWin(l.cp);
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
export const mat=(fen,col)=>{let s=0;for(const r of new Chess(fen).board())for(const p of r)if(p&&p.color===col)s+=VAL[p.type];return s;};
// info: {fenBefore, move:{from,to,promotion,san,piece,captured}, bestUci, wpBefore (white POV, best line), wpAfter (white POV after played), wpBestAfter (win% after best move, white POV), second:(win% of 2nd best line before, white POV)|null, inBook}
export function classify(info){
  const white=info.fenBefore.split(' ')[1]==='w';const pov=x=>white?x:100-x;
  const before=pov(info.wpBefore),after=pov(info.wpAfter);const loss=Math.max(0,before-after);
  const uci=info.move.from+info.move.to+(info.move.promotion||'');const isBest=uci===(info.bestUci||'').slice(0,uci.length)||loss<=0.3;
  if(info.inBook&&loss<5)return {c:'book',loss};
  let c;
  if(loss>=30)c='blunder';else if(loss>=20)c='mistake';else if(loss>=10)c='inaccuracy';else if(loss>=5)c='good';else if(loss>=2)c='excellent';else c='best';
  // Missed win: was clearly winning, no longer is, but did not throw the game outright
  if((c==='blunder'||c==='mistake'||c==='inaccuracy')&&before>=90&&after<80&&after>=30)c='miss';
  // Great: the only good move (2nd best line is much worse) and the player found it, position not already decided
  if(isBest&&info.second!=null){const gap=pov(info.wpBefore)-pov(info.second);if(gap>=15&&before<85&&before>20)c='great';}
  // Brilliant: sound piece sacrifice (net material given up) that keeps/gets a good position, not already winning, not a pure recapture
  if(loss<=2&&after>=45&&before<92){
    const col=white?'w':'b',opp=white?'b':'w';
    try{const g=new Chess(info.fenBefore);const m=g.move({from:info.move.from,to:info.move.to,promotion:info.move.promotion});
      const gain=info.move.captured?VAL[info.move.captured]:0;const risk=VAL[info.move.promotion?'p':info.move.piece];
      // is the moved piece capturable by a lower or equal-value piece after the move (a real sacrifice)?
      const recapt=g.moves({verbose:true}).filter(x=>x.to===info.move.to&&x.captured);
      const cheapestAtt=recapt.length?Math.min(...recapt.map(x=>VAL[x.piece])):99;
      const sac=info.move.piece!=='p'&&info.move.piece!=='k'&&recapt.length&&(risk-gain>=2)&&cheapestAtt<=risk;
      const balanceBefore=mat(info.fenBefore,col)-mat(info.fenBefore,opp);
      const balanceAfter=mat(g.fen(),col)-mat(g.fen(),opp);
      if(sac&&isBest&&balanceAfter<balanceBefore-1&&info.engineLines>=1)c='brilliant';
    }catch(e){}
  }
  return {c,loss};
}
export function explain(info,res,sanBest,evBefore,evAfter,pvSan){
  const L=CLASSES[res.c].label;const d=(res.loss).toFixed(1);const fmt=e=>e.mate!=null?'M'+Math.abs(e.mate):(e.cp>0?'+':'')+(e.cp/100).toFixed(2);
  const base={brilliant:'A sound sacrifice: you give up material, yet the engine confirms the position stays strong.',great:'The only move that keeps the advantage — most alternatives lose significant ground.',best:'Matches the engine\'s top choice.',
   excellent:'Almost as good as the engine\'s top choice.',good:'A reasonable move that keeps the balance.',book:'A known opening move.',
   inaccuracy:`This gives away about ${d}% win probability.`,mistake:`This loses about ${d}% win probability and changes the character of the position.`,blunder:`A serious error: about ${d}% win probability lost.`,miss:'You had a winning continuation and did not play it.'}[res.c];
  const tail=['inaccuracy','mistake','blunder','miss'].includes(res.c)&&sanBest?` Better was ${sanBest}${pvSan?` (engine line: ${pvSan})`:''}.`:'';
  return {title:L,text:base+tail,before:fmt(evBefore),after:fmt(evAfter)};
}
export function accuracy(losses){ if(!losses.length)return 0; const a=losses.map(l=>Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*l)-3.1669)));return Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10; }
