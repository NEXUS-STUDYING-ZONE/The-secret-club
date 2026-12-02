// Stockfish.js (lite, single-thread WASM) in a Web Worker, UCI over postMessage.
import {store} from './store.js';
let _eng=null;
// Registry of engines that are actually shipped and operational in this build. Only these are shown in the UI.
export const ENGINES=[{id:'stockfish',name:'Stockfish 19 (lite)',kind:'NNUE',desc:'Default engine, WebAssembly, single-thread.',options:{depth:[1,30],movetime:[100,10000],multipv:[1,5],hash:[16,256],threads:[1,1]}}];
export const engineCfg=()=>store.get().engine;
export function getEngine(){return _eng||(_eng=new Engine());}
class Engine{
  constructor(){this.w=null;this.listeners=new Set();this.ready=null;this.busy=null;this.start();}
  start(){
    this.w=new Worker('assets/stockfish-19-lite-single.js');
    this.w.onmessage=e=>{const l=typeof e.data==='string'?e.data:'';for(const f of [...this.listeners])f(l);};
    this.ready=new Promise(res=>{const f=l=>{if(l==='uciok'){this.listeners.delete(f);this.send('setoption name Hash value '+engineCfg().hash);this.send('isready');const g=m=>{if(m==='readyok'){this.listeners.delete(g);res();}};this.listeners.add(g);}};this.listeners.add(f);this.send('uci');});
  }
  send(c){this.w.postMessage(c);}
  async setHash(mb){await this.ready;await this.stop();this.send('setoption name Hash value '+mb);}
  async newGame(){await this.ready;await this.stop();this.send('ucinewgame');}
  async stop(){if(this.busy){this.send('stop');try{await this.busy;}catch(e){}}}
  // opts: fen, movetime, depth, multipv, elo (null = full strength), skill
  async search({fen,movetime,depth,multipv=1,elo=null,skill=null,onInfo}){
    await this.ready;await this.stop();
    const run=new Promise(resolve=>{
      const lines={};let best=null;
      const f=l=>{
        if(l.startsWith('info ')&&l.includes(' pv ')){
          const m=l.match(/depth (\d+)/),mp=l.match(/multipv (\d+)/),cp=l.match(/score cp (-?\d+)/),mt=l.match(/score mate (-?\d+)/),pv=l.match(/ pv (.+)$/);
          if(!m||!pv)return;const k=mp?+mp[1]:1;
          const turn=fen.split(' ')[1];const sg=turn==='w'?1:-1; // normalise to white POV
          lines[k]={depth:+m[1],multipv:k,cp:cp?+cp[1]*sg:null,mate:mt?+mt[1]*sg:null,pv:pv[1].split(' '),stm:+(cp?cp[1]:mt[1])};
          onInfo&&onInfo(lines);
        }else if(l.startsWith('bestmove')){this.listeners.delete(f);best=l.split(' ')[1];resolve({best,lines:Object.values(lines).sort((a,b)=>a.multipv-b.multipv)});}
      };
      this.listeners.add(f);
      this.send('setoption name MultiPV value '+multipv);
      if(elo&&elo>=1320){this.send('setoption name UCI_LimitStrength value true');this.send('setoption name UCI_Elo value '+Math.min(3190,elo));}
      else this.send('setoption name UCI_LimitStrength value false');
      this.send('setoption name Skill Level value '+(skill==null?20:skill));
      this.send('position fen '+fen);
      this.send('go '+(depth?'depth '+depth:'movetime '+(movetime||500)));
    });
    this.busy=run;const r=await run;if(this.busy===run)this.busy=null;return r;
  }
}
export const cpToWin=cp=>50+50*(2/(1+Math.exp(-0.00368208*cp))-1); // lichess win% from centipawns (white POV)
export function lineScore(l){ if(!l)return 0; if(l.mate!=null){return l.mate>0?100000-l.mate:-100000-l.mate;} return l.cp; }
