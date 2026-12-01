// Minimal UCI wrapper around the stockfish.js engine running as a child process (for tooling/tests).
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const enginePath = require('stockfish').findEngine('lite-single');
export class UCI {
  constructor() {
    this.p = spawn(process.execPath, [enginePath], { stdio: 'pipe' });
    this.buf = ''; this.waiters = [];
    this.p.stdout.on('data', d => {
      this.buf += d.toString();
      let i; while ((i = this.buf.indexOf('\n')) >= 0) {
        const line = this.buf.slice(0, i).trim(); this.buf = this.buf.slice(i + 1);
        this.waiters = this.waiters.filter(w => !w(line));
      }
    });
  }
  send(c) { this.p.stdin.write(c + '\n'); }
  until(test, onLine) { // resolves when test(line) true
    return new Promise(res => { this.waiters.push(line => { onLine && onLine(line); if (test(line)) { res(line); return true; } return false; }); });
  }
  async init(opts = {}) {
    this.send('uci'); await this.until(l => l === 'uciok');
    for (const [k, v] of Object.entries(opts)) this.send(`setoption name ${k} value ${v}`);
    this.send('isready'); await this.until(l => l === 'readyok');
  }
  async setopt(k, v) { this.send(`setoption name ${k} value ${v}`); this.send('isready'); await this.until(l => l === 'readyok'); }
  // returns array of {multipv, depth, cp|mate, pv[]} for the final depth + bestmove
  async analyse(fen, { depth = 12, multipv = 1, movetime } = {}) {
    this.send('ucinewgame'); this.send(`position fen ${fen}`);
    const lines = {};
    this.send(movetime ? `go movetime ${movetime}` : `go depth ${depth}`);
    let best;
    await this.until(l => l.startsWith('bestmove'), l => {
      if (l.startsWith('info') && l.includes(' pv ') && l.includes('score')) {
        const m = l.match(/depth (\d+).*?multipv (\d+) score (cp|mate) (-?\d+).*? pv (.+)$/);
        if (m) lines[+m[2]] = { depth: +m[1], multipv: +m[2], [m[3]]: +m[4], pv: m[5].split(' ') };
      }
      if (l.startsWith('bestmove')) best = l.split(' ')[1];
    });
    return { lines: Object.values(lines).sort((a, b) => a.multipv - b.multipv), best };
  }
  quit() { try { this.send('quit'); } catch {} this.p.kill(); }
}
