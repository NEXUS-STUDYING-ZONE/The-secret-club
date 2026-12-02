// Shared UI panels used by both the live game and Analysis Studio.
import {Chess} from 'chess.js';
import {store} from './store.js';
import {ENGINES,getEngine} from './engine.js';
import {motifs,threatReport} from './threats.js';
import {CLASSES} from './classify.js';
import {ecoTable,matchOpening,continuations} from './data.js';
import {$,$$,I,esc,toast} from './ui.js';
export function pvToSan(fen,pv,n=8){const t=new Chess(fen);const out=[];try{for(const u of pv.slice(0,n)){const m=t.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});out.push(m.san);}}catch(e){}return out;}
export function pvText(fen,pv,n=8){const t=new Chess(fen);let num=+fen.split(' ')[5]||1,white=fen.split(' ')[1]==='w';let s='';try{pv.slice(0,n).forEach((u,i)=>{const m=t.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(white)s+=num+'. ';else if(i===0)s+=num+'… ';s+=m.san+' ';if(!white)num++;white=!white;});}catch(e){}return s.trim();}
export const fmtEval=l=>!l?'—':l.mate!=null?(l.mate>0?'+':'−')+'M'+Math.abs(l.mate):(l.cp>=0?'+':'−')+(Math.abs(l.cp)/100).toFixed(2);
export const clsBadge=c=>c&&CLASSES[c]?`<span class="cb" style="--c:${CLASSES[c].color}" title="${CLASSES[c].label}">${CLASSES[c].sym}</span>`:'';
export const clsPill=c=>c&&CLASSES[c]?`<span class="cpill" style="--c:${CLASSES[c].color}">${CLASSES[c].sym} ${CLASSES[c].label}</span>`:'';
// ---------------- Engines tab ----------------
export function enginePanel(el){
  const cfg=store.get().engine;const eng=ENGINES.find(e=>e.id===cfg.id)||ENGINES[0];
  const row=(k,l,[lo,hi],step=1,unit='')=>`<div class="rng"><label for="eg-${k}">${l}</label><input type="range" id="eg-${k}" data-k="${k}" min="${lo}" max="${hi}" step="${step}" value="${cfg[k]}" ${lo===hi?'disabled':''}><output id="eo-${k}">${cfg[k]}${unit}</output></div>`;
  el.innerHTML=`<div class="eng-card"><div class="eng-h">${I.cpu}<div><b>Engine</b><small>Only engines that run in this build are listed</small></div></div>
    <div class="elist">${ENGINES.map(e=>`<button class="eitem ${e.id===cfg.id?'on':''}" data-e="${e.id}"><b>${e.name}</b><small>${e.kind} · ${e.desc}</small></button>`).join('')}</div></div>
    <div class="eng-card"><div class="eng-h">${I.settings}<div><b>Settings</b><small>Saved on this device</small></div></div>
    ${row('depth','Depth',eng.options.depth)}${row('movetime','Thinking time',eng.options.movetime,100,' ms')}${row('multipv','Lines (Multi-PV)',eng.options.multipv)}${row('hash','Hash memory',eng.options.hash,16,' MB')}${row('threads','Threads',eng.options.threads)}
    <p class="note2">Threads is fixed at 1: the WebAssembly build is single-threaded, which also keeps tablets cool. Only one engine instance runs at a time.</p></div>
    <div class="eng-card"><div class="eng-h">${I.info}<div><b>Other engines</b><small>Leela Chess Zero and others</small></div></div><p class="note2">No second engine is bundled in this build (Lc0 needs large neural-network weights), so none is offered. The engine list above is the registry: anything added to it shows up here with its own settings and enables side-by-side comparison automatically.</p></div>`;
  $$('.eitem',el).forEach(b=>b.onclick=()=>{cfg.id=b.dataset.e;store.save();toast('Engine: '+eng.name);});
  $$('input[type=range]',el).forEach(r=>{r.oninput=()=>{$('#eo-'+r.dataset.k,el).value=r.value;};r.onchange=async()=>{cfg[r.dataset.k]=+r.value;store.save();if(r.dataset.k==='hash')await getEngine().setHash(cfg.hash);};});
}
// ---------------- Insights: threat inspector + opening ----------------
export async function insightsPanel(el,fen,me,sans,{onSquare,games}={}){
  const ms=motifs(fen,me);const rep=threatReport(fen,me);
  const table=await ecoTable();const op=matchOpening(table,sans);const cont=continuations(table,sans.slice(0,op?Math.max(op.len,sans.length):sans.length));
  const mine=(games||[]).filter(g=>{if(!op)return false;try{const c=new Chess();c.loadPgn(g.pgn);return c.history().slice(0,op.len).join(' ')===op.sans.join(' ');}catch(e){return false;}});
  const w=mine.filter(g=>g.myRes===1).length,l=mine.filter(g=>g.myRes===0).length,d=mine.length-w-l;
  const ICON={hanging:'⚠',target:'🎯',fork:'⑂',pin:'📌',mate:'☠',check:'♚'};
  el.innerHTML=`<div class="eng-card"><div class="eng-h">${I.book}<div><b>Opening Explorer</b><small>${op?op.eco:'—'}</small></div></div>
    <div class="opn">${op?`<b>${esc(op.n)}</b><span class="eco">${op.eco}</span>`:'<span class="note2">No known opening for this position.</span>'}</div>
    ${cont.length?`<div class="cont"><small>Known continuations</small>${cont.map(c=>`<div class="ct"><b>${c.san}</b><span>${c.names.map(esc).join(' · ')}</span></div>`).join('')}</div>`:''}
    <p class="note2">${mine.length?`Your games in this line: ${w}W ${d}D ${l}L (${mine.length}).`:'Statistics show only your own saved games in this line — there is no external database in this build.'}</p></div>
  <div class="eng-card"><div class="eng-h">${I.eye}<div><b>Threat Inspector</b><small>Computed from the current position</small></div></div>
    ${ms.length?ms.map((m,i)=>`<button class="mot ${m.type}" data-sq="${m.sq}"><i>${ICON[m.type]||'•'}</i><span>${esc(m.text)}</span></button>`).join(''):'<p class="note2">No hanging pieces, forks, pins or mating threats against you right now.</p>'}
    <div class="kvs"><div><small>Your pieces attacked</small><b>${rep.mine.length}</b></div><div><small>Undefended &amp; attacked</small><b>${rep.mine.filter(t=>t.undefended&&t.piece!=='k').length}</b></div><div><small>Enemy pieces attacked</small><b>${rep.theirs.length}</b></div></div></div>`;
  $$('.mot',el).forEach(b=>b.onclick=()=>onSquare&&onSquare(b.dataset.sq));
  return {op};
}
export const TIPS={opening:['Develop your pieces and control the center.','Castle early to protect your king.','Avoid moving the same piece twice in the opening.','Do not bring your queen out too early.'],middle:['Look for loose pieces: undefended pieces are tactical targets.','Improve your worst-placed piece.','Before every move, ask what your opponent threatens.','Rooks belong on open files.'],end:['Activate your king: it is a strong piece in the endgame.','Passed pawns must be pushed — and stopped.','Keep your rooks active, behind passed pawns.','Count pawn races carefully.']};
export const tipFor=(fen)=>{const c=new Chess(fen);let m=0;for(const r of c.board())for(const p of r)if(p&&p.type!=='k'&&p.type!=='p')m+=({q:9,r:5,b:3,n:3})[p.type];const mv=+fen.split(' ')[5]||1;const k=mv<=10?'opening':m<=26?'end':'middle';const a=TIPS[k];return a[(mv+m)%a.length];};
export function evalGraph(svg,wps,cur,onPick){const N=wps.length;if(N<2){svg.innerHTML='<text x="200" y="55" text-anchor="middle" fill="#777" font-size="11">Graph appears as moves are evaluated</text>';svg.onclick=null;return;}
  const X=i=>i/(N-1)*400;const pts=wps.map((v,i)=>`${X(i)},${100-(v??50)}`);const fill=`M0,100 L${pts.join(' L')} L400,100Z`;
  svg.innerHTML=`<defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#37d67a" stop-opacity=".55"/><stop offset="1" stop-color="#37d67a" stop-opacity=".05"/></linearGradient></defs><rect width="400" height="100" fill="rgba(255,255,255,.03)"/><path d="${fill}" fill="url(#gg)"/><polyline points="${pts.join(' ')}" fill="none" stroke="#37d67a" stroke-width="1.6" vector-effect="non-scaling-stroke"/><line x1="0" x2="400" y1="50" y2="50" stroke="rgba(255,255,255,.25)" stroke-width=".6" stroke-dasharray="3 3"/><line x1="${X(cur)}" x2="${X(cur)}" y1="0" y2="100" stroke="#d9b25a" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`;
  svg.onclick=e=>{const b=svg.getBoundingClientRect();onPick&&onPick(Math.round((e.clientX-b.left)/b.width*(N-1)));};}
