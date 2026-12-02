// Centralised sound manager. All sounds are synthesised (WebAudio) so nothing is downloaded.
// Categories: move (piece sounds), alert (check/notify), result (start/end/achievement), ui. Master + per-category volume, mute, persistent via store.
import {store} from './store.js';
let ctx,master;
const A=()=>{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);}return ctx;};
const S=()=>store.get().settings;
const vol=cat=>{const s=S();return s.sound?(s.vol.master*(s.vol[cat]??1)):0;};
function tone(cat,f,d,type='sine',v=.15,when=0,slide=0){const k=vol(cat);if(!k)return;try{const c=A(),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,c.currentTime+when);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),c.currentTime+when+d);
  g.gain.setValueAtTime(v*k,c.currentTime+when);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+when+d);o.connect(g).connect(master);o.start(c.currentTime+when);o.stop(c.currentTime+when+d+.02);}catch(e){}}
function noise(cat,d,v=.2,hp=1200,when=0){const k=vol(cat);if(!k)return;try{const c=A(),n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
  const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=c.createGain();g.gain.value=v*k;s.connect(f).connect(g).connect(master);s.start(c.currentTime+when);}catch(e){}}
export const SOUND_DEFS={
  move:{cat:'move',label:'Piece move',play(){tone('move',220,.07,'triangle',.18,0,.6);noise('move',.05,.12,2500);}},
  capture:{cat:'move',label:'Capture',play(){tone('move',160,.12,'triangle',.25,0,.5);noise('move',.09,.3,900);}},
  castle:{cat:'move',label:'Castling',play(){SOUND_DEFS.move.play();setTimeout(()=>SOUND_DEFS.move.play(),90);}},
  promotion:{cat:'move',label:'Promotion',play(){[523,659,880].forEach((f,i)=>tone('move',f,.16,'triangle',.12,i*.07));noise('move',.06,.15,3000);}},
  check:{cat:'alert',label:'Check',play(){tone('alert',660,.12,'square',.07);tone('alert',880,.15,'square',.06,.08);}},
  checkmate:{cat:'alert',label:'Checkmate',play(){[880,660,440,330].forEach((f,i)=>tone('alert',f,.2,'square',.07,i*.1));}},
  start:{cat:'result',label:'Game start',play(){tone('result',392,.18,'sine',.12);tone('result',523,.25,'sine',.12,.12);}},
  win:{cat:'result',label:'Victory',play(){[523,659,784,1046].forEach((f,i)=>tone('result',f,.28,'sine',.14,i*.11));}},
  lose:{cat:'result',label:'Defeat',play(){[392,330,262].forEach((f,i)=>tone('result',f,.35,'sine',.12,i*.15));}},
  draw:{cat:'result',label:'Draw',play(){tone('result',440,.25,'sine',.1);tone('result',440,.25,'sine',.1,.2);}},
  brilliant:{cat:'alert',label:'Brilliant move',play(){[784,988,1318,1568].forEach((f,i)=>tone('alert',f,.35,'sine',.11,i*.07));tone('alert',2093,.5,'triangle',.05,.3);}},
  achievement:{cat:'result',label:'Achievement',play(){[659,784,988,1318].forEach((f,i)=>tone('result',f,.3,'triangle',.12,i*.09));tone('result',1568,.6,'sine',.08,.4);}},
  notify:{cat:'ui',label:'Notification',play(){tone('ui',880,.1,'sine',.1);tone('ui',1174,.14,'sine',.09,.09);}},
  ok:{cat:'ui',label:'Correct',play(){tone('ui',784,.12,'sine',.12);tone('ui',1046,.2,'sine',.12,.08);}},
  bad:{cat:'ui',label:'Wrong',play(){tone('ui',180,.2,'sawtooth',.08,0,.7);}},
  tick:{cat:'ui',label:'Tick',play(){tone('ui',900,.03,'square',.04);}}};
export const CATS={move:'Piece sounds',alert:'Check & alerts',result:'Game start / end',ui:'Interface'};
export const sfx={
  play(n){const d=SOUND_DEFS[n];if(d)d.play();},
  move(){this.play('move');},capture(){this.play('capture');},check(){this.play('check');},castle(){this.play('castle');},start(){this.play('start');},
  win(){this.play('win');},lose(){this.play('lose');},draw(){this.play('draw');},ok(){this.play('ok');},bad(){this.play('bad');},tick(){this.play('tick');},
  resume(){try{A().resume();}catch(e){}},
  forMove(m,chess){if(chess.isCheckmate())return this.play('checkmate');if(chess.inCheck())return this.play('check');if(m.promotion)return this.play('promotion');
    if(m.flags.includes('k')||m.flags.includes('q'))return this.play('castle');if(m.captured)return this.play('capture');return this.play('move');}};
