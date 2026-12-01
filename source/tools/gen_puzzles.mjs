// Generates engine-verified tactical puzzles. Usage: node gen_puzzles.mjs <seed> <minutes> <out.json>
import { Chess } from 'chess.js';
import { UCI } from './uci.mjs';
import fs from 'node:fs';
const [seed = '1', minutes = '10', out = 'puzzles_1.json'] = process.argv.slice(2);
let s = +seed * 2654435761 >>> 0; const rnd = () => ((s = (s ^ (s << 13)) >>> 0, s = (s ^ (s >>> 17)) >>> 0, s = (s ^ (s << 5)) >>> 0) / 4294967296);
const e = new UCI(); await e.init({ MultiPV: 4, Hash: 32 });
const score = l => l.mate !== undefined ? (l.mate > 0 ? 100000 - l.mate : -100000 - l.mate) : l.cp;
const toUci = m => m.from + m.to + (m.promotion || '');
const puzzles = []; const seen = new Set(); const end = Date.now() + (+minutes) * 60000;
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const mat = c => { let w = 0, b = 0; for (const r of c.board()) for (const p of r) if (p) (p.color === 'w' ? (w += VAL[p.type]) : (b += VAL[p.type])); return [w, b]; };
async function pickMove(ch, ply) {
  const legal = ch.moves({ verbose: true }); if (!legal.length) return null;
  if (ply >= 8 && rnd() < 0.07) return legal[Math.floor(rnd() * legal.length)]; // random "blunder"
  await e.setopt('MultiPV', 4);
  const r = await e.analyse(ch.fen(), { depth: 5, multipv: 4 });
  const ls = r.lines; if (!ls.length) return legal[0];
  const top = score(ls[0]); const cands = ls.filter(l => top - score(l) < (ply < 10 ? 60 : 120));
  const pick = rnd() < 0.6 ? cands[0] : cands[Math.floor(rnd() * cands.length)];
  const u = pick.pv[0]; return legal.find(m => toUci(m) === u) || legal[0];
}
let games = 0;
while (Date.now() < end) {
  const ch = new Chess(); games++;
  let prev = null; // {fen, uci, evalForMover}
  for (let ply = 0; ply < 90 && !ch.isGameOver() && Date.now() < end; ply++) {
    const preFen = ch.fen(); const m = await pickMove(ch, ply); if (!m) break; ch.move(m);
    if (ply < 14 || ch.isGameOver()) continue;
    const fen = ch.fen(); if (seen.has(fen.split(' ').slice(0, 4).join(' '))) continue;
    const legalN = ch.moves().length; if (legalN < 4) continue;
    const [w, b] = mat(ch); const stmIsW = ch.turn() === 'w'; const stmMat = stmIsW ? w - b : b - w; if (stmMat < -4) continue; // already up a lot for the mover? skip hopeless
    await e.setopt('MultiPV', 2);
    const r = await e.analyse(fen, { depth: 9, multipv: 2 }); const l = r.lines; if (l.length < 2) continue;
    const b1 = score(l[0]), b2 = score(l[1]);
    const isMate = l[0].mate > 0 && l[0].mate <= 4;
    if (!(isMate || b1 >= 280)) continue; if (isMate) { if (l[1].mate > 0 && l[1].mate <= l[0].mate + 1) continue; } else if (b2 > b1 - 220) continue;
    // the previous move (opponent's) must have been what created the chance
    const pr = await e.analyse(preFen, { depth: 9, multipv: 1 }); const pe = score(pr.lines[0]); // eval for the one who just moved, before moving
    if (-b1 < pe - 180 === false) { /* swing = (pe) - (-b1) = pe + b1 */ }
    if (pe + b1 < 250 && !isMate) continue;
    // verify at higher depth
    await e.setopt('MultiPV', 2);
    const v = await e.analyse(fen, { depth: 14, multipv: 2 }); const vl = v.lines; if (vl.length < 2) continue;
    const v1 = score(vl[0]), v2 = score(vl[1]); const vMate = vl[0].mate > 0 && vl[0].mate <= 4;
    if (!(vMate || v1 >= 250)) continue; if (vMate) { if (vl[1].mate > 0 && vl[1].mate <= vl[0].mate + 1) continue; } else if (v2 > v1 - 200) continue;
    if (vl[0].pv[0] !== l[0].pv[0]) continue;
    // build solution from PV (user, opp, user, ...) while the user's later moves are unique
    const sol = [vl[0].pv[0]]; const sim = new Chess(fen); sim.move({ from: sol[0].slice(0, 2), to: sol[0].slice(2, 4), promotion: sol[0][4] });
    const mateN = vMate ? vl[0].mate : 0;
    let pvI = 1;
    while (pvI + 1 < vl[0].pv.length && sol.length < (vMate ? 2 * mateN - 1 : 3) && !sim.isGameOver()) {
      const opp = vl[0].pv[pvI], usr = vl[0].pv[pvI + 1];
      try { sim.move({ from: opp.slice(0, 2), to: opp.slice(2, 4), promotion: opp[4] }); } catch { break; }
      const chk = await e.analyse(sim.fen(), { depth: 12, multipv: 2 }); const cl = chk.lines; if (!cl.length) break;
      const c1 = score(cl[0]); const ok = cl[0].pv[0] === usr && (cl.length < 2 || (cl[0].mate > 0 ? !(cl[1].mate > 0 && cl[1].mate <= cl[0].mate + 1) : score(cl[1]) < c1 - 200));
      if (!ok) { sim.undo(); break; }
      sol.push(opp, usr); try { sim.move({ from: usr.slice(0, 2), to: usr.slice(2, 4), promotion: usr[4] }); } catch { break; } pvI += 2;
    }
    // difficulty: shallowest depth whose bestmove equals the solution's first move (and stays)
    let dstar = 14; await e.setopt('MultiPV', 1);
    for (const d of [1, 2, 3, 4, 5, 6, 8, 10]) { const q = await e.analyse(fen, { depth: d, multipv: 1 }); if (q.lines[0].pv[0] === sol[0]) { dstar = d; break; } }
    let rating = 500 + dstar * 95 + (mateN > 1 ? (mateN - 1) * 110 : 0) + (sol.length > 1 ? 120 : 0) + Math.min(250, Math.max(0, Math.round((v1 > 90000 ? 0 : (v1 - 300) / 4))) * 0);
    rating = Math.max(450, Math.min(2300, Math.round(rating / 10) * 10));
    const stm = ch.turn(); const theme = mateN ? `mateIn${mateN}` : (sol.some(m => m.length === 5) ? 'promotion' : 'winMaterial');
    seen.add(fen.split(' ').slice(0, 4).join(' '));
    puzzles.push({ pre: preFen, lm: toUci(m), sol, r: rating, t: theme, m: mateN, c: stm });
    fs.writeFileSync(out, JSON.stringify(puzzles));
    console.log(`[${seed}] games ${games} puzzles ${puzzles.length} last r=${rating} ${theme} sol=${sol.length}`);
  }
}
console.log('done', puzzles.length); e.quit(); process.exit(0);
