import { Chess } from 'chess.js';
import {store,pieceUrl} from './store.js';
const FILES='abcdefgh';
export const PIECE_URL=(c,t)=>pieceUrl(c,t);
export const ANIM={
  smooth:{label:'Smooth',dur:230,ease:'cubic-bezier(.22,.8,.3,1)',capture:'wood',check:true,hint:'Gentle glide, captured piece tips over like a wooden one'},
  dynamic:{label:'Dynamic',dur:320,ease:'cubic-bezier(.34,1.45,.5,1)',capture:'wood',check:true,hint:'Springy, with a wooden capture impact'},
  classic:{label:'Classic',dur:130,ease:'ease-out',capture:'none',check:false,hint:'Quick and traditional'},
  minimal:{label:'Minimal',dur:0,ease:'linear',capture:'none',check:false,hint:'Instant, no effects'}};
export class Board{
  constructor(el,opts={}){
    const S=store.get().settings;
    this.el=el; this.o=Object.assign({interactive:true,orientation:'w',onMove:null,canMove:null,coords:S.coords,highlight:true,legalDots:true,animate:true,autoQueen:S.autoQueen},opts);
    this.chess=new Chess(); this.sel=null; this.last=null; this.arrows=[]; this.hintSq=null; this.drag=null; this.badge=null; this.threat=null; this._prevMap={};
    el.classList.add('board');
    el.innerHTML='<div class="sq-layer"></div><div class="hl-layer"></div><div class="tv-layer"></div><div class="pc-layer"></div><svg class="arrow-layer" viewBox="0 0 800 800"></svg><svg class="tv-arrows" viewBox="0 0 800 800"></svg><div class="badge-layer"></div><div class="promo" hidden></div>';
    const q=s=>el.querySelector(s);this.sqL=q('.sq-layer');this.hlL=q('.hl-layer');this.tvL=q('.tv-layer');this.pcL=q('.pc-layer');this.arL=q('.arrow-layer');this.tvA=q('.tv-arrows');this.bgL=q('.badge-layer');this.promo=q('.promo');
    this.applyLook();this.buildSquares();
    el.addEventListener('pointerdown',e=>this.down(e));
    addEventListener('pointermove',this._mv=e=>this.move(e));
    addEventListener('pointerup',this._up=e=>this.up(e));
    addEventListener('pointercancel',this._up);
    this.render();
  }
  applyLook(){const S=store.get().settings;this.el.style.setProperty('--hl',S.hlIntensity);this.el.dataset.anim=S.anim;}
  anim(){const S=store.get().settings;const p=ANIM[S.anim]||ANIM.smooth;return {...p,dur:S.animate?p.dur/(S.animSpeed||1):0,fx:S.effects};}
  destroy(){removeEventListener('pointermove',this._mv);removeEventListener('pointerup',this._up);removeEventListener('pointercancel',this._up);}
  buildSquares(){this.sqL.innerHTML='';for(let r=0;r<8;r++)for(let f=0;f<8;f++){const d=document.createElement('div');d.className='sq '+((r+f)%2?'dk':'lt');this.sqL.appendChild(d);}
    if(this.o.coords){this.sqL.querySelectorAll('.sq').forEach((d,i)=>{const r=i>>3,f=i&7;const flip=this.o.orientation==='b';if(f===(flip?7:0)){const s=document.createElement('i');s.className='cr';s.textContent=flip?r+1:8-r;d.appendChild(s);}if(r===(flip?0:7)){const s=document.createElement('i');s.className='cf';s.textContent=FILES[flip?7-f:f];d.appendChild(s);}});}}
  setCoords(on){this.o.coords=on;this.buildSquares();}
  flip(){this.o.orientation=this.o.orientation==='w'?'b':'w';this.buildSquares();this.render(false);}
  setOrientation(o){if(this.o.orientation!==o){this.o.orientation=o;this.buildSquares();this.render(false);}}
  pos(sq){const f=FILES.indexOf(sq[0]),r=8-+sq[1];const fl=this.o.orientation==='b';return {x:(fl?7-f:f),y:(fl?7-r:r)};}
  sqAt(e){const b=this.el.getBoundingClientRect();let x=Math.floor((e.clientX-b.left)/b.width*8),y=Math.floor((e.clientY-b.top)/b.height*8);if(x<0||y<0||x>7||y>7)return null;const fl=this.o.orientation==='b';const f=fl?7-x:x,r=fl?7-y:y;return FILES[f]+(8-r);}
  load(fen,last=null,animate=false){this.chess=new Chess(fen);this.last=last;this.sel=null;this.arrows=[];this.render(animate);}
  setPosition(chess,last,animate=true){this.chess=chess;this.last=last;this.sel=null;this.render(animate);}
  render(animate=false){
    const prev=this._prevMap; this.pcL.innerHTML=''; const map={}; const A=this.anim();
    const b=this.chess.board(); const els={};
    for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(!p)continue;const sq=FILES[f]+(8-r);map[sq]=p.color+p.type;
      const d=document.createElement('div');d.className='pc';d.dataset.sq=sq;d.dataset.p=p.color+p.type;const {x,y}=this.pos(sq);d.style.transform=`translate(${x*100}%,${y*100}%)`;d.style.backgroundImage=`url(${PIECE_URL(p.color,p.type)})`;this.pcL.appendChild(d);els[sq]=d;}
    if(animate&&A.dur>0&&this.last&&this.last.from&&Object.keys(prev).length){
      const mover=(from,to)=>{const d=els[to];if(!d||from===to)return;const a=this.pos(from),z=this.pos(to);d.style.zIndex=3;
        const an=d.animate([{transform:`translate(${a.x*100}%,${a.y*100}%)`},{transform:`translate(${z.x*100}%,${z.y*100}%)`}],{duration:A.dur,easing:A.ease});an.onfinish=()=>{d.style.zIndex='';if(A.fx&&A.dur>150){const T=`translate(${z.x*100}%,${z.y*100}%)`;d.animate([{transform:`${T} scale(1.07,.93)`},{transform:`${T} scale(1)`}],{duration:110,easing:'ease-out'});}};};
      mover(this.last.from,this.last.to);
      const mp=prev[this.last.from];
      if(mp&&mp[1]==='k'&&Math.abs(FILES.indexOf(this.last.to[0])-FILES.indexOf(this.last.from[0]))===2){const rk=this.last.to[1],kside=this.last.to[0]==='g';mover((kside?'h':'a')+rk,(kside?'f':'d')+rk);}
      // capture ghosts: any piece that existed before, is gone now, and wasn't the mover
      for(const sq in prev){if(sq===this.last.from)continue;if(prev[sq]!==map[sq]&&(!map[sq]||map[sq]!==prev[sq])){const wasCaptured=!map[sq]||prev[sq][0]!==map[sq][0];if(!wasCaptured)continue;
        if(map[sq]&&sq!==this.last.to)continue;const g=document.createElement('div');g.className='pc ghost';const {x,y}=this.pos(sq);g.style.transform=`translate(${x*100}%,${y*100}%)`;g.style.backgroundImage=`url(${PIECE_URL(prev[sq][0],prev[sq][1])})`;g.style.zIndex=1;this.pcL.appendChild(g);
        const tip=x<4?-1:1;const T=`translate(${x*100}%,${y*100}%)`;const frames=A.capture==='wood'&&A.fx?[{opacity:1,transform:`${T} rotate(0) scale(1)`},{opacity:1,transform:`translate(${x*100+tip*14}%,${y*100-6}%) rotate(${tip*28}deg) scale(1.02)`,offset:.3},{opacity:.9,transform:`translate(${x*100+tip*34}%,${y*100+22}%) rotate(${tip*82}deg) scale(.92)`,offset:.65},{opacity:0,transform:`translate(${x*100+tip*46}%,${y*100+40}%) rotate(${tip*96}deg) scale(.7)`}]
          :[{opacity:1,transform:`${T} scale(1)`},{opacity:0,transform:`${T} scale(.8)`}];
        const an=g.animate(frames,{duration:A.capture==='none'?Math.min(120,A.dur):A.dur+(A.capture==='wood'?260:80),easing:'cubic-bezier(.3,.1,.5,1)',delay:A.dur*.5});an.onfinish=()=>g.remove();g.style.opacity=0;setTimeout(()=>g.remove(),A.dur*2+300);
        if(A.capture==='wood'&&A.fx){const t=this.last.to;this.el.classList.remove('shake');void this.el.offsetWidth;this.el.classList.add('shake');setTimeout(()=>this.el.classList.remove('shake'),260);}}}
    }
    this._prevMap=map; this.drawHL(); this.drawArrows(); this.drawThreat(); this.drawBadge();
  }
  drawHL(){this.hlL.innerHTML='';const A=this.anim();const add=(sq,cls)=>{const {x,y}=this.pos(sq);const d=document.createElement('div');d.className='hl '+cls;d.style.transform=`translate(${x*100}%,${y*100}%)`;this.hlL.appendChild(d);};
    if(this.o.highlight&&this.last){add(this.last.from,'last');add(this.last.to,'last');}
    if(this.chess.inCheck()){const t=this.chess.turn();const b=this.chess.board();for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(p&&p.type==='k'&&p.color===t)add(FILES[f]+(8-r),'check'+(A.check&&A.fx?' pulse':''));}}
    if(this.hintSq)for(const s of this.hintSq)add(s,'hint');
    if(this.sel){add(this.sel,'sel');if(this.o.legalDots)for(const m of this.chess.moves({square:this.sel,verbose:true}))add(m.to,m.captured||m.flags.includes('e')?'cap':'dot');}}
  arrowSvg(layer,list,defaults){const ns='http://www.w3.org/2000/svg';
    const ids=[...new Set(list.map(a=>a.color||defaults.color))];
    let defs='<defs>'+ids.map((c,i)=>`<marker id="${defaults.id}${i}" markerWidth="4" markerHeight="4" refX="2.6" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4z" fill="${c}"/></marker>`).join('')+'</defs>';layer.innerHTML=defs;
    for(const a of list){const p=this.pos(a.from),q=this.pos(a.to);const x1=p.x*100+50,y1=p.y*100+50;let x2=q.x*100+50,y2=q.y*100+50;const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1;x2-=dx/L*(a.w?a.w*1.25:20);y2-=dy/L*(a.w?a.w*1.25:20);
      const l=document.createElementNS(ns,'line');l.setAttribute('x1',x1);l.setAttribute('y1',y1);l.setAttribute('x2',x2);l.setAttribute('y2',y2);const col=a.color||defaults.color;l.setAttribute('stroke',col);l.setAttribute('stroke-width',a.w||defaults.w);l.setAttribute('stroke-linecap','round');l.setAttribute('marker-end',`url(#${defaults.id}${ids.indexOf(col)})`);l.setAttribute('opacity',a.o||defaults.o);if(a.dash)l.setAttribute('stroke-dasharray',a.dash);layer.appendChild(l);}}
  drawArrows(){this.arrowSvg(this.arL,this.arrows,{id:'ah',color:'rgba(255,255,255,.75)',w:14,o:.85});}
  setArrows(a){this.arrows=a;this.drawArrows();}
  setHint(sqs){this.hintSq=sqs;this.drawHL();}
  // Threat Vision overlay: purely visual, lives in its own layers, never touches this.chess or onMove.
  setThreat(t){this.threat=t;this.drawThreat();}
  drawThreat(){this.tvL.innerHTML='';const t=this.threat;if(!t){this.tvA.innerHTML='';return;}
    const add=(sq,cls)=>{const {x,y}=this.pos(sq);const d=document.createElement('div');d.className='tv '+cls;d.style.transform=`translate(${x*100}%,${y*100}%)`;this.tvL.appendChild(d);};
    (t.squares||[]).forEach(s=>add(s,'att'));(t.pieces||[]).forEach(s=>add(s,'under'));(t.targets||[]).forEach(s=>add(s,'tgt'));
    this.arrowSvg(this.tvA,t.arrows||[],{id:'tv',color:'rgba(230,57,70,.78)',w:11,o:.9});}
  setBadge(sq,cls){this.badge=sq&&cls?{sq,cls}:null;this.drawBadge();}
  drawBadge(){this.bgL.innerHTML='';if(!this.badge)return;const {x,y}=this.pos(this.badge.sq);const d=document.createElement('div');d.className='mbadge';d.style.left=(x*12.5+9.2)+'%';d.style.top=(y*12.5-1)+'%';d.style.background=this.badge.cls.color;d.textContent=this.badge.cls.sym;d.title=this.badge.cls.label;this.bgL.appendChild(d);}
  canInteract(){return this.o.interactive&&(!this.o.canMove||this.o.canMove(this.chess));}
  down(e){if(!this.canInteract()||this.promo.hidden===false&&!e.target.closest('.promo'))return;if(e.target.closest('.promo'))return;const sq=this.sqAt(e);if(!sq)return;
    const p=this.chess.get(sq);
    if(this.sel&&this.sel!==sq){const m=this.chess.moves({square:this.sel,verbose:true}).find(m=>m.to===sq);if(m){this.tryMove(this.sel,sq);return;}}
    if(p&&p.color===this.chess.turn()&&(!this.o.canMove||this.o.canMove(this.chess))){this.sel=sq;this.drag={sq,id:e.pointerId,moved:false,x:e.clientX,y:e.clientY};const pc=this.pcL.querySelector(`[data-sq="${sq}"]`);if(pc){this.drag.el=pc;}this.drawHL();e.preventDefault();}
    else{this.sel=null;this.drawHL();}}
  move(e){const d=this.drag;if(!d||!d.el)return;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;d.moved=true;const b=this.el.getBoundingClientRect();const s=b.width/8;d.el.classList.add('drag');d.el.style.transform=`translate(${e.clientX-b.left-s/2}px,${e.clientY-b.top-s/2}px)`;d.el.style.width=d.el.style.height=s+'px';d.el.style.left=d.el.style.top='0';}
  up(e){const d=this.drag;if(!d)return;this.drag=null;if(!d.moved){return;}const to=this.sqAt(e);if(to&&to!==d.sq){const m=this.chess.moves({square:d.sq,verbose:true}).find(m=>m.to===to);if(m){this.tryMove(d.sq,to,true);return;}}this.sel=d.sq;this.render(false);}
  tryMove(from,to,dropped){const ms=this.chess.moves({square:from,verbose:true}).filter(m=>m.to===to);if(!ms.length)return;
    if(ms.some(m=>m.promotion)){if(this.o.autoQueen){this.commit(from,to,'q',dropped);return;}this.askPromo(from,to,ms[0].color);return;}
    this.commit(from,to,undefined,dropped);}
  askPromo(from,to,color){const p=this.promo;p.hidden=false;p.innerHTML='';const {x}=this.pos(to);const top=(this.pos(to).y<4);p.style.left=(x*12.5)+'%';p.style[top?'top':'bottom']='0';p.style[top?'bottom':'top']='auto';
    for(const t of ['q','n','r','b']){const b=document.createElement('button');b.setAttribute('aria-label','Promote to '+t);b.style.backgroundImage=`url(${PIECE_URL(color,t)})`;b.onclick=ev=>{ev.stopPropagation();p.hidden=true;this.commit(from,to,t);};p.appendChild(b);}
    const cancel=ev=>{if(!p.contains(ev.target)){p.hidden=true;this.sel=null;this.render(false);removeEventListener('pointerdown',cancel,true);}};setTimeout(()=>addEventListener('pointerdown',cancel,true),0);}
  commit(from,to,promotion,dropped){this.sel=null;this._dropped=!!dropped;this.o.onMove&&this.o.onMove({from,to,promotion,dropped:!!dropped});}
}
