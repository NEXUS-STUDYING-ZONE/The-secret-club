import {store} from './store.js';
let ctx;const A=()=>ctx||(ctx=new (window.AudioContext||window.webkitAudioContext)());
function tone(f,d,type='sine',v=.15,when=0,slide=0){if(!store.get().settings.sound)return;try{const c=A(),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,c.currentTime+when);if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,c.currentTime+when+d);g.gain.setValueAtTime(v,c.currentTime+when);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+when+d);o.connect(g).connect(c.destination);o.start(c.currentTime+when);o.stop(c.currentTime+when+d+.02);}catch(e){}}
function noise(d,v=.2,hp=1200,when=0){if(!store.get().settings.sound)return;try{const c=A(),n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=c.createGain();g.gain.value=v;s.connect(f).connect(g).connect(c.destination);s.start(c.currentTime+when);}catch(e){}}
export const sfx={
  move(){tone(220,.07,'triangle',.18,0,.6);noise(.05,.12,2500);},
  capture(){tone(160,.12,'triangle',.25,0,.5);noise(.09,.3,900);},
  check(){tone(660,.12,'square',.07);tone(880,.15,'square',.06,.08);},
  castle(){this.move();setTimeout(()=>this.move(),90);},
  start(){tone(392,.18,'sine',.12);tone(523,.25,'sine',.12,.12);},
  win(){[523,659,784,1046].forEach((f,i)=>tone(f,.28,'sine',.14,i*.11));},
  lose(){[392,330,262].forEach((f,i)=>tone(f,.35,'sine',.12,i*.15));},
  draw(){tone(440,.25,'sine',.1);tone(440,.25,'sine',.1,.2);},
  ok(){tone(784,.12,'sine',.12);tone(1046,.2,'sine',.12,.08);},
  bad(){tone(180,.2,'sawtooth',.08,0,.7);},
  tick(){tone(900,.03,'square',.04);},
  resume(){try{A().resume();}catch(e){}},
  forMove(m,chess){if(chess.isCheckmate()||chess.inCheck())return this.check();if(m.flags.includes('k')||m.flags.includes('q'))return this.castle();if(m.captured)return this.capture();return this.move();}
};
