// Coach: Arabic (default) or English explanations + optional speech. Curated notes win; otherwise a rule-based explanation is generated from the real position.
import {Chess} from 'chess.js';
import {store} from './store.js';
const PN={ar:{p:'البيدق',n:'الحصان',b:'الفيل',r:'القلعة',q:'الوزير',k:'الملك'},en:{p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}};
const PNA={ar:{p:'بيدق',n:'حصان',b:'فيل',r:'قلعة',q:'وزير',k:'ملك'},en:{p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}};
export const coachLang=()=>store.get().coach.lang;
const CENTER=['d4','e4','d5','e5'],EXT=['c4','c5','f4','f5','c3','c6','d3','d6','e3','e6'];
export function autoExplain(lang,fenBefore,san){
  const c=new Chess(fenBefore);let m;try{m=c.move(san);}catch(e){return '';}const side=m.color==='w'?(lang==='ar'?'الأبيض':'White'):(lang==='ar'?'الأسود':'Black');
  const p=PN[lang][m.piece],cap=m.captured?PNA[lang][m.captured]:'';const chk=c.isCheckmate()?(lang==='ar'?' كش مات!':' Checkmate!'):c.inCheck()?(lang==='ar'?' مع كش!':' with check!'):'';
  const back=m.color==='w'?'1':'8';
  if(m.flags.includes('k'))return lang==='ar'?`${side} يبيّض قصيراً: الملك يذهب إلى الأمان خلف البيادق والقلعة تصبح نشطة في المركز.${chk}`:`${side} castles kingside: the king gets safe behind the pawns and the rook becomes active.${chk}`;
  if(m.flags.includes('q'))return lang==='ar'?`${side} يبيّض طويلاً: الملك آمن والقلعة تقترب من المركز.${chk}`:`${side} castles queenside: the king is safe and the rook comes toward the center.${chk}`;
  if(m.promotion)return lang==='ar'?`ترقية البيدق إلى ${PNA.ar[m.promotion]} على ${m.to}.${chk}`:`The pawn promotes to a ${PNA.en[m.promotion]} on ${m.to}.${chk}`;
  if(m.captured)return lang==='ar'?`${p} يأكل ${cap} على ${m.to}${chk?'':': تبادل مهم لتغيير بنية المركز أو كسب الأفضلية.'}${chk}`:`The ${PNA.en[m.piece]} captures the ${cap} on ${m.to}${chk?'':': an important exchange that changes the center or wins an advantage.'}${chk}`;
  if(m.piece==='p'&&CENTER.includes(m.to))return lang==='ar'?`${p} إلى ${m.to}: احتلال المركز وفتح الطريق للفيل والوزير.${chk}`:`The pawn goes to ${m.to}: it claims the center and opens lines for the bishop and queen.${chk}`;
  if(m.piece==='p')return lang==='ar'?`${p} إلى ${m.to}: ${EXT.includes(m.to)?'يدعم المركز ويجهّز تطوير القطع.':'يحسّن بنية البيادق ويخلق مساحة.'}${chk}`:`The pawn to ${m.to}: ${EXT.includes(m.to)?'it supports the center and prepares development.':'it improves the pawn structure and gains space.'}${chk}`;
  if((m.piece==='n'||m.piece==='b')&&m.from[1]===back)return lang==='ar'?`تطوير ${p} إلى ${m.to}: نُخرج القطعة من صفها الأول لتصبح نشطة وتراقب المركز.${chk}`:`Developing the ${PNA.en[m.piece]} to ${m.to}: bringing a piece out so it becomes active and eyes the center.${chk}`;
  if(m.piece==='r')return lang==='ar'?`${p} إلى ${m.to}: نضع القلعة على خط مفيد لدعم الخطة.${chk}`:`The rook goes to ${m.to}: placing it on a useful file to support the plan.${chk}`;
  if(m.piece==='q')return lang==='ar'?`${p} إلى ${m.to}: الوزير يشارك في الخطة بحذر.${chk}`:`The queen goes to ${m.to}, joining the plan carefully.${chk}`;
  if(m.piece==='k')return lang==='ar'?`${p} إلى ${m.to}.${chk}`:`The king goes to ${m.to}.${chk}`;
  return lang==='ar'?`${p} إلى ${m.to}: تحسين موضع القطعة نحو خطة الافتتاح.${chk}`:`The ${PNA.en[m.piece]} goes to ${m.to}, improving its placement for the opening plan.${chk}`;
}
export function noteFor(line,ply,lang,fenBefore,san){const n=(line.notes||[]).find(x=>x[0]===ply);if(n)return {text:n[lang==='ar'?1:2],curated:true};return {text:autoExplain(lang,fenBefore,san),curated:false};}
// ---- speech (Web Speech API). Availability of an Arabic voice depends on the device. ----
let voices=[];const loadVoices=()=>{try{voices=speechSynthesis.getVoices()||[];}catch(e){voices=[];}};if(typeof speechSynthesis!=='undefined'){loadVoices();speechSynthesis.onvoiceschanged=loadVoices;}
export const speechOK=()=>typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined';
export const hasVoice=lang=>{loadVoices();return voices.some(v=>v.lang&&v.lang.toLowerCase().startsWith(lang));};
export function speak(text,lang){if(!speechOK()||!store.get().coach.voice)return false;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang==='ar'?'ar-SA':'en-US';const v=voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith(lang));if(v)u.voice=v;u.rate=store.get().coach.rate||.9;speechSynthesis.speak(u);return true;}catch(e){return false;}}
export const stopSpeak=()=>{try{speechSynthesis.cancel();}catch(e){}};
// ---- spaced repetition: save + schedule ----
export const INTERVALS=[0,1,3,7,14,30,60];
const DAY=864e5;
export const srs={
  get:id=>store.get().rep[id]||null,
  learned(id){const s=store.get();const r=s.rep[id]||(s.rep[id]={box:0,due:Date.now(),seen:0,runs:0,perfect:0,mistakes:0,last:0,saved:true});r.last=Date.now();r.seen++;store.save();return r;},
  record(id,mistakes,hints){const s=store.get();const r=s.rep[id]||(s.rep[id]={box:0,due:Date.now(),seen:0,runs:0,perfect:0,mistakes:0,last:0,saved:true});r.runs++;r.mistakes+=mistakes;r.last=Date.now();
    const perfect=mistakes===0&&hints===0;if(perfect){r.perfect++;r.box=Math.min(INTERVALS.length-1,r.box+1);}else r.box=mistakes>2?1:Math.max(1,r.box-1);
    r.due=Date.now()+INTERVALS[r.box]*DAY;store.save();return {perfect,days:INTERVALS[r.box],box:r.box};},
  dueIds(){const n=Date.now();return Object.entries(store.get().rep).filter(([id,r])=>r.runs>0&&r.due<=n).map(([id])=>id);},
  mastery(id){const r=store.get().rep[id];return r?Math.round(r.box/(INTERVALS.length-1)*100):0;}};
