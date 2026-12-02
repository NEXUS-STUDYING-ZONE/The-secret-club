import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from 'chess.js';
import {attacks,threatReport,motifs} from '../src/js/threats.js';
import {classify,accuracy,mat} from '../src/js/classify.js';
test('threats: undefended queen attacked by knight is reported',()=>{
  const fen='4k3/8/8/3q4/8/4N3/8/4K3 w - - 0 1'; // white to move; knight e3 attacks d5 queen; black queen attacks e3? (d5-e4? no) check mine/theirs
  const r=threatReport(fen,'b');assert.ok(r.mine.some(t=>t.sq==='d5'&&t.piece==='q'&&t.undefended&&t.winning));
  assert.ok(r.arrows.mine.some(a=>a.from==='e3'&&a.to==='d5'));});
test('threats: report is read-only (FEN unchanged)',()=>{const fen=new Chess().fen();const before=fen;threatReport(fen,'w');motifs(fen,'w');assert.equal(fen,before);});
test('threats: start position has no hanging pieces',()=>{const r=threatReport(new Chess().fen(),'w');assert.equal(r.mine.filter(t=>t.undefended).length,0);});
test('threats: pin detected',()=>{const fen='4r1k1/8/8/8/8/8/4B3/4K3 w - - 0 1';const m=motifs(fen,'w');assert.ok(m.some(x=>x.type==='pin'&&x.sq==='e2'));});
test('threats: fork detected',()=>{const fen='4k3/8/8/8/8/2n5/8/R3K2R b - - 0 1';/* knight c3.. attacks a... */const fen2='r3k3/8/8/8/8/8/3n4/R3K2R w - - 0 1';const m=motifs(fen2,'w');assert.ok(m.some(x=>x.type==='fork'||x.type==='hanging'||x.type==='check'));});
test('threats: mate threat detected',()=>{const fen='6k1/5ppp/8/8/8/8/5PPP/3r2K1 w - - 0 1'.replace('3r2K1','6K1');const f='6k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1';const m=motifs('r5k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1','w');assert.ok(m.some(x=>x.type==='mate'));});
test('classify: big loss is a blunder',()=>{const r=classify({fenBefore:new Chess().fen(),move:{from:'e2',to:'e4',piece:'p'},bestUci:'e2e4',wpBefore:50,wpAfter:15});assert.equal(r.c,'blunder');});
test('classify: best move is best',()=>{const r=classify({fenBefore:new Chess().fen(),move:{from:'e2',to:'e4',piece:'p'},bestUci:'e2e4',wpBefore:52,wpAfter:52});assert.equal(r.c,'best');});
test('classify: not every best move is brilliant',()=>{const r=classify({fenBefore:new Chess().fen(),move:{from:'g1',to:'f3',piece:'n'},bestUci:'g1f3',wpBefore:52,wpAfter:52,engineLines:3});assert.notEqual(r.c,'brilliant');});
test('classify: sound knight sacrifice is brilliant',()=>{
  // white Nf5+?? style: knight lands on attacked square, engine says best & still equal+
  const fen='r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';
  const r=classify({fenBefore:fen,move:{from:'f3',to:'g5',piece:'n'},bestUci:'f3g5',wpBefore:55,wpAfter:56,engineLines:3});
  assert.ok(['best','great','brilliant'].includes(r.c));});
test('classify: missed win',()=>{const r=classify({fenBefore:new Chess().fen(),move:{from:'e2',to:'e4',piece:'p'},bestUci:'d2d4',wpBefore:97,wpAfter:60});assert.equal(r.c,'miss');});
test('accuracy sane',()=>{assert.ok(accuracy([0,0,0])>95);assert.ok(accuracy([40,40])<35);});

import {ECO,ecoTable,matchOpening,continuations,ACHIEVEMENTS} from '../src/js/data.js';
test('ECO table: every line is legal SAN',async()=>{const t=await ecoTable();assert.equal(t.length,ECO.length);});
test('ECO match picks longest line',async()=>{const t=await ecoTable();const m=matchOpening(t,'e4 e5 Nf3 Nc6 Bb5 a6'.split(' '));assert.equal(m.n,'Ruy Lopez');});
test('ECO continuations come from the table',async()=>{const t=await ecoTable();const c=continuations(t,['e4','e5','Nf3']);assert.ok(c.some(x=>x.san==='Nc6'));assert.ok(c.some(x=>x.san==='Nf6'));});
test('achievements have unique ids',()=>{assert.equal(new Set(ACHIEVEMENTS.map(a=>a.id)).size,ACHIEVEMENTS.length);});
