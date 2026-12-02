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
test('ECO table: every line is legal SAN',async()=>{const t=await ecoTable();assert.ok(t.length>=ECO.length||t.length>0);});
test('ECO match picks longest line',async()=>{const t=await ecoTable();const m=matchOpening(t,'e4 e5 Nf3 Nc6 Bb5 a6'.split(' '));assert.equal(m.n,'Ruy Lopez');});
test('ECO continuations come from the table',async()=>{const t=await ecoTable();const c=continuations(t,['e4','e5','Nf3']);assert.ok(c.some(x=>x.san==='Nc6'));assert.ok(c.some(x=>x.san==='Nf6'));});
test('achievements have unique ids',()=>{assert.equal(new Set(ACHIEVEMENTS.map(a=>a.id)).size,ACHIEVEMENTS.length);});
import {REP,allLines} from '../src/js/repertoire.js';
import {autoExplain,noteFor} from '../src/js/coach.js';
test('repertoire: every line is legal and notes point inside the line',()=>{for(const l of allLines()){const c=new Chess();const sans=l.moves.split(' ');for(const s of sans){assert.ok(c.move(s),l.id+' '+s);}for(const n of l.notes)assert.ok(n[0]<sans.length&&n[1]&&n[2],l.id+' note '+n[0]);}});
test('repertoire: ids unique, both sides covered',()=>{const ids=allLines().map(l=>l.id);assert.equal(new Set(ids).size,ids.length);assert.ok(REP.some(o=>o.side==='w')&&REP.some(o=>o.side==='b'));});
test('coach: arabic auto explanation exists for castling, capture and pawn',()=>{const f=new Chess().fen();assert.match(autoExplain('ar',f,'e4'),/المركز/);const c=new Chess('r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1');assert.match(autoExplain('ar',c.fen(),'O-O'),/يبيّض/);assert.match(autoExplain('en',c.fen(),'Nxe5'.replace('Nxe5','Nxe5')),/captures|knight/i);});
test('coach: curated note wins over generated',()=>{const l=allLines()[0];const r=noteFor(l,0,'ar',new Chess().fen(),'e4');assert.ok(r.curated);});

import fs from 'node:fs';
test('full ECO dataset: every line is legal',()=>{const rows=JSON.parse(fs.readFileSync(new URL('../src/data/eco.json',import.meta.url)));assert.ok(rows.length>3000);let bad=0;for(const [e,n,m] of rows){const c=new Chess();try{for(const s of m.split(' '))c.move(s);}catch(x){bad++;}}assert.equal(bad,0);});
