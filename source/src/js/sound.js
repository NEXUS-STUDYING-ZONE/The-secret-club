// Centralised sound manager. All sounds are synthesised (WebAudio) so nothing is downloaded.
// Categories: move (piece sounds), alert (check/notify), result (start/end/achievement), ui. Master + per-category volume, mute, persistent via store.
import {store} from './store.js';
let ctx,master;
const A=()=>{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);}return ctx;};
const S=()=>store.get().settings;
const vol=cat=>{const s=S();return s.sound?(s.vol.master*(s.vol[cat]??1)):0;};
function tone(cat,f,d,type='sine',v=.15,when=0,slide=0){const k=vol(cat);if(!k)return;try{const c=A(),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,c.currentTime+when);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),c.currentTime+when+d);
  g.gain.setValueAtTime(0.0001,c.currentTime+when);g.gain.exponentialRampToValueAtTime(v*k,c.currentTime+when+.006);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+when+d);o.connect(g).connect(master);o.start(c.currentTime+when);o.stop(c.currentTime+when+d+.02);}catch(e){}}
let _nb=null;const noiseBuf=()=>{const c=A();if(!_nb){const n=c.sampleRate*.05|0;_nb=c.createBuffer(1,n,c.sampleRate);const a=_nb.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);}return _nb;};
// Wooden "knock": a short noise impulse excites a few resonant modes (like a wooden block), plus a low body thump.
// strength 0..1 (capture is heavier), pitch is randomised slightly each time so it never sounds machine-gun repetitive.
function knock(cat,{f=330,strength=.6,when=0,modes=[1,2.35,4.1],decay=[.075,.045,.028]}={}){const k=vol(cat);if(!k)return;try{const c=A(),t=c.currentTime+when;const j=f*(1+(Math.random()-.5)*.1);
  const src=c.createBufferSource();src.buffer=noiseBuf();const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3800;const out=c.createGain();out.gain.value=strength*k*1.5;src.connect(lp);
  modes.forEach((m,i)=>{const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=j*m;bp.Q.value=9+i*5;const g=c.createGain();g.gain.setValueAtTime(1/(i+1),t);g.gain.exponentialRampToValueAtTime(.0001,t+decay[i]*(0.7+strength*.6));lp.connect(bp);bp.connect(g);g.connect(out);});
  out.connect(master);src.start(t);
  const o=c.createOscillator(),g2=c.createGain();o.type='sine';o.frequency.setValueAtTime(j*.55,t);o.frequency.exponentialRampToValueAtTime(j*.32,t+.05);g2.gain.setValueAtTime(.0001,t);g2.gain.exponentialRampToValueAtTime(.35*strength*k,t+.004);g2.gain.exponentialRampToValueAtTime(.0001,t+.07);o.connect(g2).connect(master);o.start(t);o.stop(t+.09);}catch(e){}}
// soft marimba-like bell (sine + octave partial, fast attack, gentle decay) for non-piece sounds
function bell(cat,f,d=.5,v=.1,when=0){tone(cat,f,d,'sine',v,when);tone(cat,f*2.76,d*.35,'sine',v*.25,when);}
export const SOUND_DEFS={
  move:{cat:'move',label:'Piece move',play(){knock('move',{f:300,strength:.55});}},
  capture:{cat:'move',label:'Capture',play(){knock('move',{f:250,strength:.95});knock('move',{f:340,strength:.5,when:.055});}},
  castle:{cat:'move',label:'Castling',play(){knock('move',{f:310,strength:.6});knock('move',{f:270,strength:.7,when:.12});}},
  promotion:{cat:'move',label:'Promotion',play(){knock('move',{f:320,strength:.7});bell('move',880,.45,.08,.08);bell('move',1175,.5,.07,.16);}},
  check:{cat:'alert',label:'Check',play(){knock('alert',{f:380,strength:.8});knock('alert',{f:460,strength:.7,when:.09});bell('alert',660,.35,.05,.1);}},
  checkmate:{cat:'alert',label:'Checkmate',play(){knock('alert',{f:210,strength:1});knock('alert',{f:210,strength:.85,when:.16});bell('alert',330,1,.09,.2);bell('alert',247,1.2,.08,.2);}},
  start:{cat:'result',label:'Game start',play(){knock('result',{f:300,strength:.5});bell('result',523,.5,.07,.05);bell('result',784,.6,.06,.17);}},
  win:{cat:'result',label:'Victory',play(){[523,659,784,1046].forEach((f,i)=>bell('result',f,.7,.09,i*.12));}},
  lose:{cat:'result',label:'Defeat',play(){[392,330,262].forEach((f,i)=>bell('result',f,.8,.08,i*.2));}},
  draw:{cat:'result',label:'Draw',play(){bell('result',440,.6,.08);bell('result',440,.6,.07,.22);}},
  brilliant:{cat:'alert',label:'Brilliant move',play(){[784,988,1318,1568].forEach((f,i)=>bell('alert',f,.7,.08,i*.08));}},
  achievement:{cat:'result',label:'Achievement',play(){[659,784,988,1318].forEach((f,i)=>bell('result',f,.7,.08,i*.09));}},
  notify:{cat:'ui',label:'Notification',play(){bell('ui',880,.3,.07);bell('ui',1174,.35,.06,.09);}},
  ok:{cat:'ui',label:'Correct',play(){bell('ui',784,.35,.08);bell('ui',1046,.45,.07,.08);}},
  bad:{cat:'ui',label:'Wrong',play(){knock('ui',{f:150,strength:.6,modes:[1,1.7],decay:[.12,.08]});}},
  tick:{cat:'ui',label:'Tick',play(){knock('ui',{f:900,strength:.25,modes:[1,2],decay:[.02,.012]});}}};
export const CATS={move:'Piece sounds',alert:'Check & alerts',result:'Game start / end',ui:'Interface'};
export const sfx={
  play(n){const d=SOUND_DEFS[n];if(d)d.play();},
  move(){this.play('move');},capture(){this.play('capture');},check(){this.play('check');},castle(){this.play('castle');},start(){this.play('start');},
  win(){this.play('win');},lose(){this.play('lose');},draw(){this.play('draw');},ok(){this.play('ok');},bad(){this.play('bad');},tick(){this.play('tick');},
  resume(){try{A().resume();}catch(e){}},
  forMove(m,chess){if(chess.isCheckmate())return this.play('checkmate');if(chess.inCheck())return this.play('check');if(m.promotion)return this.play('promotion');
    if(m.flags.includes('k')||m.flags.includes('q'))return this.play('castle');if(m.captured)return this.play('capture');return this.play('move');}};
