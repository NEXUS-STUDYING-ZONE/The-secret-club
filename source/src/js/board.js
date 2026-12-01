import { Chess } from 'chess.js';
const FILES='abcdefgh';
export const PIECE_URL=(c,t)=>`assets/pieces/${c}${t}.svg`;
export class Board{
  constructor(el,opts={}){
    this.el=el; this.o=Object.assign({interactive:true,orientation:'w',onMove:null,canMove:null,coords:true,highlight:true,legalDots:true,animate:true},opts);
    this.chess=new Chess(); this.sel=null; this.last=null; this.arrows=[]; this.hintSq=null; this.drag=null;
    el.classList.add('board'); el.innerHTML='<div class="sq-layer"></div><div class="hl-layer"></div><div class="pc-layer"></div><svg class="arrow-layer" viewBox="0 0 800 800"></svg><div class="promo" hidden></div>';
    this.sqL=el.querySelector('.sq-layer');this.hlL=el.querySelector('.hl-layer');this.pcL=el.querySelector('.pc-layer');this.arL=el.querySelector('.arrow-layer');this.promo=el.querySelector('.promo');
    this.buildSquares();
    el.addEventListener('pointerdown',e=>this.down(e));
    addEventListener('pointermove',this._mv=e=>this.move(e));
    addEventListener('pointerup',this._up=e=>this.up(e));
    this.render();
  }
  destroy(){removeEventListener('pointermove',this._mv);removeEventListener('pointerup',this._up);}
  buildSquares(){this.sqL.innerHTML='';for(let r=0;r<8;r++)for(let f=0;f<8;f++){const d=document.createElement('div');d.className='sq '+((r+f)%2?'dk':'lt');this.sqL.appendChild(d);}
    if(this.o.coords){this.sqL.querySelectorAll('.sq').forEach((d,i)=>{const r=i>>3,f=i&7;const flip=this.o.orientation==='b';if(f===(flip?7:0)){const s=document.createElement('i');s.className='cr';s.textContent=flip?r+1:8-r;d.appendChild(s);}if(r===(flip?0:7)){const s=document.createElement('i');s.className='cf';s.textContent=FILES[flip?7-f:f];d.appendChild(s);}});}}
  flip(){this.o.orientation=this.o.orientation==='w'?'b':'w';this.buildSquares();this.render(false);}
  setOrientation(o){if(this.o.orientation!==o){this.o.orientation=o;this.buildSquares();this.render(false);}}
  pos(sq){const f=FILES.indexOf(sq[0]),r=8-+sq[1];const fl=this.o.orientation==='b';return {x:(fl?7-f:f),y:(fl?7-r:r)};}
  sqAt(e){const b=this.el.getBoundingClientRect();let x=Math.floor((e.clientX-b.left)/b.width*8),y=Math.floor((e.clientY-b.top)/b.height*8);if(x<0||y<0||x>7||y>7)return null;const fl=this.o.orientation==='b';const f=fl?7-x:x,r=fl?7-y:y;return FILES[f]+(8-r);}
  load(fen,last=null,animate=false){this.chess=new Chess(fen);this.last=last;this.sel=null;this.arrows=[];this.render(animate);}
  setPosition(chess,last,animate=true){this.chess=chess;this.last=last;this.sel=null;this.render(animate);}
  render(animate=false){
    const prev=this._prevMap||{}; this.pcL.innerHTML=''; const map={};
    const b=this.chess.board();
    for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(!p)continue;const sq=FILES[f]+(8-r);map[sq]=p.color+p.type;
      const d=document.createElement('div');d.className='pc';d.dataset.sq=sq;const {x,y}=this.pos(sq);d.style.transform=`translate(${x*100}%,${y*100}%)`;d.style.backgroundImage=`url(${PIECE_URL(p.color,p.type)})`;this.pcL.appendChild(d);
      if(animate&&this.o.animate&&this.last&&sq===this.last.to&&this.last.from&&this.last.from!==sq){const a=this.pos(this.last.from);d.animate([{transform:`translate(${a.x*100}%,${a.y*100}%)`},{transform:`translate(${x*100}%,${y*100}%)`}],{duration:160,easing:'cubic-bezier(.2,.7,.3,1)'});d.style.zIndex=3;}}
    this._prevMap=map; this.drawHL(); this.drawArrows();
  }
  drawHL(){this.hlL.innerHTML='';const add=(sq,cls)=>{const {x,y}=this.pos(sq);const d=document.createElement('div');d.className='hl '+cls;d.style.transform=`translate(${x*100}%,${y*100}%)`;this.hlL.appendChild(d);};
    if(this.o.highlight&&this.last){add(this.last.from,'last');add(this.last.to,'last');}
    if(this.chess.inCheck()){const t=this.chess.turn();const b=this.chess.board();for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(p&&p.type==='k'&&p.color===t)add(FILES[f]+(8-r),'check');}}
    if(this.hintSq)for(const s of this.hintSq)add(s,'hint');
    if(this.sel){add(this.sel,'sel');if(this.o.legalDots)for(const m of this.chess.moves({square:this.sel,verbose:true}))add(m.to,m.captured||m.flags.includes('e')?'cap':'dot');}}
  drawArrows(){this.arL.innerHTML='<defs><marker id="ah" markerWidth="4" markerHeight="4" refX="2.4" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4z" fill="currentColor"/></marker></defs>';
    for(const a of this.arrows){const p=this.pos(a.from),q=this.pos(a.to);const x1=p.x*100+50,y1=p.y*100+50;let x2=q.x*100+50,y2=q.y*100+50;const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1;x2-=dx/L*18;y2-=dy/L*18;
      const l=document.createElementNS('http://www.w3.org/2000/svg','line');l.setAttribute('x1',x1);l.setAttribute('y1',y1);l.setAttribute('x2',x2);l.setAttribute('y2',y2);l.setAttribute('stroke','currentColor');l.setAttribute('stroke-width',a.w||14);l.setAttribute('stroke-linecap','round');l.setAttribute('marker-end','url(#ah)');l.style.color=a.color||'rgba(255,255,255,.75)';l.setAttribute('opacity',a.o||.85);this.arL.appendChild(l);}}
  setArrows(a){this.arrows=a;this.drawArrows();}
  setHint(sqs){this.hintSq=sqs;this.drawHL();}
  canInteract(){return this.o.interactive&&(!this.o.canMove||this.o.canMove(this.chess));}
  down(e){if(!this.canInteract()||this.promo.hidden===false&&!e.target.closest('.promo'))return;if(e.target.closest('.promo'))return;const sq=this.sqAt(e);if(!sq)return;
    const p=this.chess.get(sq);
    if(this.sel&&this.sel!==sq){const m=this.chess.moves({square:this.sel,verbose:true}).find(m=>m.to===sq);if(m){this.tryMove(this.sel,sq);return;}}
    if(p&&p.color===this.chess.turn()&&(!this.o.canMove||this.o.canMove(this.chess))){this.sel=sq;this.drag={sq,id:e.pointerId,moved:false,x:e.clientX,y:e.clientY};const pc=this.pcL.querySelector(`[data-sq="${sq}"]`);if(pc){this.drag.el=pc;}this.drawHL();e.preventDefault();}
    else{this.sel=null;this.drawHL();}}
  move(e){const d=this.drag;if(!d||!d.el)return;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;d.moved=true;const b=this.el.getBoundingClientRect();const s=b.width/8;d.el.classList.add('drag');d.el.style.transform=`translate(${e.clientX-b.left-s/2}px,${e.clientY-b.top-s/2}px)`;d.el.style.width=d.el.style.height=s+'px';d.el.style.left=d.el.style.top='0';}
  up(e){const d=this.drag;if(!d)return;this.drag=null;if(!d.moved){return;}const to=this.sqAt(e);if(to&&to!==d.sq){const m=this.chess.moves({square:d.sq,verbose:true}).find(m=>m.to===to);if(m){this.tryMove(d.sq,to);return;}}this.sel=d.sq;this.render(false);}
  tryMove(from,to){const ms=this.chess.moves({square:from,verbose:true}).filter(m=>m.to===to);if(!ms.length)return;
    if(ms.some(m=>m.promotion)){this.askPromo(from,to,ms[0].color);return;}
    this.commit(from,to);}
  askPromo(from,to,color){const p=this.promo;p.hidden=false;p.innerHTML='';const {x}=this.pos(to);const top=(this.pos(to).y<4);p.style.left=(x*12.5)+'%';p.style[top?'top':'bottom']='0';p.style[top?'bottom':'top']='auto';
    for(const t of ['q','n','r','b']){const b=document.createElement('button');b.style.backgroundImage=`url(${PIECE_URL(color,t)})`;b.onclick=ev=>{ev.stopPropagation();p.hidden=true;this.commit(from,to,t);};p.appendChild(b);}
    const cancel=ev=>{if(!p.contains(ev.target)){p.hidden=true;this.sel=null;this.render(false);removeEventListener('pointerdown',cancel,true);}};setTimeout(()=>addEventListener('pointerdown',cancel,true),0);}
  commit(from,to,promotion){this.sel=null;this.o.onMove&&this.o.onMove({from,to,promotion});}
}
