// Threat Vision: pure, read-only analysis of a position. Never mutates the game: works on a private Chess copy.
import {Chess} from 'chess.js';
const FILES='abcdefgh';
const VAL={p:1,n:3,b:3,r:5,q:9,k:100};
const sqName=(r,f)=>FILES[f]+(8-r);
// all squares attacked by `color`, pinned/legal-agnostic (pseudo attacks), returns [{from,to,piece,target}]
export function attacks(fen,color){
  const c=new Chess(fen);const out=[];const B=c.board();
  const dirs={n:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],k:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],
    b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};dirs.q=[...dirs.b,...dirs.r];
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=B[r][f];if(!p||p.color!==color)continue;const from=sqName(r,f);
    const hit=(rr,ff)=>{const t=B[rr][ff];out.push({from,to:sqName(rr,ff),piece:p.type,target:t});return !!t;};
    if(p.type==='p'){const dr=color==='w'?-1:1;for(const df of[-1,1]){const rr=r+dr,ff=f+df;if(rr>=0&&rr<8&&ff>=0&&ff<8)hit(rr,ff);}}
    else if(p.type==='n'||p.type==='k'){for(const[dr,df]of dirs[p.type]){const rr=r+dr,ff=f+df;if(rr>=0&&rr<8&&ff>=0&&ff<8)hit(rr,ff);}}
    else for(const[dr,df]of dirs[p.type]){let rr=r+dr,ff=f+df;while(rr>=0&&rr<8&&ff>=0&&ff<8){if(hit(rr,ff))break;rr+=dr;ff+=df;}}}
  return out;
}
const countAtt=(att,sq,color)=>att.filter(a=>a.to===sq).length;
// full threat report for `me` (the side whose pieces we protect)
export function threatReport(fen,me){
  const opp=me==='w'?'b':'w';const eAtt=attacks(fen,opp),mAtt=attacks(fen,me);
  const c=new Chess(fen);const B=c.board();const items=[];
  const hanging=(sq,color,att,def)=>{};
  // enemy attacks on my pieces
  const mine=[],theirs=[];
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=B[r][f];if(!p)continue;const sq=sqName(r,f);
    if(p.color===me){const as=eAtt.filter(a=>a.to===sq);if(as.length){const defenders=mAtt.filter(a=>a.to===sq).length;
      const cheapest=Math.min(...as.map(a=>VAL[a.piece]));const undefended=defenders===0;
      const winning=undefended||cheapest<VAL[p.type];
      if(p.type!=='k'||true)mine.push({sq,piece:p.type,attackers:as.map(a=>({from:a.from,piece:a.piece})),defenders,undefended,winning,value:VAL[p.type]});}}
    else{const as=mAtt.filter(a=>a.to===sq);if(as.length){const defenders=eAtt.filter(a=>a.to===sq).length;const cheapest=Math.min(...as.map(a=>VAL[a.piece]));
      theirs.push({sq,piece:p.type,attackers:as.map(a=>({from:a.from,piece:a.piece})),defenders,undefended:defenders===0,winning:defenders===0||cheapest<VAL[p.type],value:VAL[p.type]});}}}
  // empty squares controlled by the enemy (for the "attacked squares" overlay)
  const squares=new Set(eAtt.filter(a=>!a.target||a.target.color===me).map(a=>a.to));
  const critical=mine.filter(t=>t.piece!=='k'&&t.winning&&t.value>=3||t.piece==='k');
  return {me,opp,mine,theirs,squares:[...squares],critical,arrows:{
    all:eAtt.filter(a=>a.target&&a.target.color===me).map(a=>({from:a.from,to:a.to,piece:a.piece,target:a.target.type})),
    mine:mine.flatMap(t=>t.attackers.map(a=>({from:a.from,to:t.sq,piece:a.piece,target:t.piece}))),
    theirs:theirs.flatMap(t=>t.attackers.map(a=>({from:a.from,to:t.sq,piece:a.piece,target:t.piece}))),
    critical:critical.flatMap(t=>t.attackers.map(a=>({from:a.from,to:t.sq,piece:a.piece,target:t.piece})))}};
}
// tactical motifs from the current position (for Threat Inspector)
export function motifs(fen,me){
  const opp=me==='w'?'b':'w';const rep=threatReport(fen,me);const out=[];
  for(const t of rep.mine)if(t.undefended&&t.piece!=='k')out.push({type:'hanging',sq:t.sq,text:`Your ${NAME[t.piece]} on ${t.sq} is undefended and attacked`});
  for(const t of rep.theirs)if(t.undefended&&t.piece!=='k')out.push({type:'target',sq:t.sq,text:`Enemy ${NAME[t.piece]} on ${t.sq} is undefended and attacked`});
  // forks: one enemy piece attacking >=2 of my valuable pieces
  const byAtt={};for(const t of rep.mine)for(const a of t.attackers){(byAtt[a.from]=byAtt[a.from]||{piece:a.piece,tg:[]}).tg.push(t);}
  for(const[from,v]of Object.entries(byAtt)){const val=v.tg.filter(t=>t.value>VAL[v.piece]||t.undefended||t.piece==='k');if(val.length>=2)out.push({type:'fork',sq:from,text:`Fork: enemy ${NAME[v.piece]} on ${from} attacks ${val.map(t=>NAME[t.piece]+' '+t.sq).join(' and ')}`});}
  // pins against king: slider -> one piece -> my king
  const c=new Chess(fen);const B=c.board();let ksq=null;for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=B[r][f];if(p&&p.type==='k'&&p.color===me)ksq=[r,f];}
  if(ksq){const dirs=[[1,0,'r'],[-1,0,'r'],[0,1,'r'],[0,-1,'r'],[1,1,'b'],[1,-1,'b'],[-1,1,'b'],[-1,-1,'b']];
    for(const[dr,df,kind]of dirs){let r=ksq[0]+dr,f=ksq[1]+df,pinned=null;while(r>=0&&r<8&&f>=0&&f<8){const p=B[r][f];if(p){if(!pinned){if(p.color===me)pinned=[r,f,p];else break;}else{if(p.color===opp&&(p.type==='q'||p.type===kind))out.push({type:'pin',sq:sqName(pinned[0],pinned[1]),text:`Your ${NAME[pinned[2].type]} on ${sqName(pinned[0],pinned[1])} is pinned to the king by ${NAME[p.type]} on ${sqName(r,f)}`});break;}}r+=dr;f+=df;}}}
  // mate threat: does the opponent have a mate-in-1 if it were their move?
  try{const parts=fen.split(' ');parts[1]=opp;parts[3]='-';const t=new Chess(parts.join(' '));if(!t.inCheck()||true){for(const m of t.moves({verbose:true})){t.move(m);const mate=t.isCheckmate();t.undo();if(mate){out.push({type:'mate',sq:m.to,text:`Mating threat: ${m.san}`});break;}}}}catch(e){}
  if(c.turn()===me&&c.inCheck())out.push({type:'check',sq:ksq?sqName(ksq[0],ksq[1]):'',text:'Your king is in check'});
  return out;
}
export const NAME={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
