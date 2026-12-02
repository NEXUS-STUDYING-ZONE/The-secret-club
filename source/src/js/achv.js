import {store} from './store.js';
import {ACHIEVEMENTS} from './data.js';
import {toast} from './ui.js';
import {sfx} from './sound.js';
export function notify(msg,kind='info'){const s=store.get();(s.notes=s.notes||[]).unshift({t:Date.now(),msg,kind,read:false});s.notes=s.notes.slice(0,40);}
export function checkAch(){const s=store.get();let n=0;for(const a of ACHIEVEMENTS){if(!s.ach[a.id]&&a.chk(s)){s.ach[a.id]=Date.now();n++;notify('Achievement unlocked: '+a.t,'ach');toast('🏆 '+a.t);}}
  if(n){sfx.play('achievement');store.save();}}
