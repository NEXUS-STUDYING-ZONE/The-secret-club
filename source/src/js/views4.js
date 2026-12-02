import {Chess} from 'chess.js';
import {Board} from './board.js';
import {store} from './store.js';
import {sfx} from './sound.js';
import {REP,allLines} from './repertoire.js';
import {noteFor,speak,stopSpeak,speechOK,hasVoice,srs,INTERVALS} from './coach.js';
import {$,$$,I,toast,modal,esc} from './ui.js';
const bset=()=>store.get().settings;
const ic=(n,sz=18)=>I[n].replace('<svg',`<svg width="${sz}" height="${sz}"`);
const TR={ar:{
  title:'مدرب الافتتاحيات',sub:'تعلّم الخطوط خطوة بخطوة مع شرح بالعربية، ثم احفظها بالتدريب والمراجعة المتباعدة.',due:n=>n?`لديك ${n} ${n===1?'خط':'خطوط'} للمراجعة اليوم`:'لا توجد خطوط للمراجعة الآن 🎉',startReview:'ابدأ المراجعة',all:'الكل',white:'الأبيض',black:'الأسود',saved:'المحفوظة',dueF:'للمراجعة',
  lines:'خطوط',lvl:['','مبتدئ','متوسط','متقدم'],learn:'تعلّم',practice:'تدرّب',back:'رجوع',idea:'الأفكار الرئيسية',addLine:'إضافة خط خاص',myLines:'خطوطي',
  youWhite:'أنت تلعب بالأبيض',youBlack:'أنت تلعب بالأسود',next:'التالي',prev:'السابق',auto:'تشغيل تلقائي',pause:'إيقاف',listen:'اسمع',hint:'تلميح',restart:'من البداية',
  yourMove:'دورك: العب الحركة الصحيحة من الخط',correct:'أحسنت! حركة صحيحة',wrong:'ليست حركة الخط. الحركة الصحيحة:',done:'أكملت الخط!',perfect:'خط مثالي بلا أخطاء',mist:n=>`أخطاء: ${n}`,
  nextReview:d=>d===0?'سيعود للمراجعة قريباً':`سيعود للمراجعة بعد ${d} ${d===1?'يوم':'أيام'}`,practiceNow:'تدرّب الآن',mastery:'الإتقان',reviewDone:'انتهت مراجعة اليوم',noDue:'لا توجد خطوط مستحقة. تدرّب على خطوط جديدة لتظهر هنا.',
  coach:'المدرب',voice:'الصوت',voiceNone:'لا يوجد صوت عربي في جهازك؛ سيظهر الشرح مكتوباً فقط.',lang:'لغة المدرب',curated:'شرح المدرب',auto2:'شرح تلقائي',
  addTitle:'إضافة خط خاص',name:'اسم الخط',moves:'الحركات (مثال: e4 e5 Nf3 Nc6 Bb5)',save:'حفظ',cancel:'إلغاء',bad:'الحركات غير صحيحة أو غير قانونية',delete:'حذف',moveNo:'الحركة',start:'بداية الخط',reviewQ:'المراجعة',eco:'الكود'},
 en:{title:'Opening Coach',sub:'Learn lines step by step with explanations, then memorise them with practice and spaced repetition.',due:n=>n?`${n} line${n===1?'':'s'} due for review today`:'Nothing due right now 🎉',startReview:'Start review',all:'All',white:'White',black:'Black',saved:'Saved',dueF:'Due',
  lines:'lines',lvl:['','Beginner','Intermediate','Advanced'],learn:'Learn',practice:'Practice',back:'Back',idea:'Key ideas',addLine:'Add my own line',myLines:'My lines',
  youWhite:'You play White',youBlack:'You play Black',next:'Next',prev:'Back',auto:'Auto-play',pause:'Pause',listen:'Listen',hint:'Hint',restart:'Restart',
  yourMove:'Your move: play the line move from memory',correct:'Well done! Correct move',wrong:'Not the line move. Correct move:',done:'Line complete!',perfect:'Perfect run, no mistakes',mist:n=>`Mistakes: ${n}`,
  nextReview:d=>d===0?'Back for review soon':`Back for review in ${d} day${d===1?'':'s'}`,practiceNow:'Practice now',mastery:'Mastery',reviewDone:'Today\'s review is complete',noDue:'Nothing due. Practice new lines and they will appear here.',
  coach:'Coach',voice:'Voice',voiceNone:'No Arabic voice found on this device; explanations will be shown as text only.',lang:'Coach language',curated:'Coach note',auto2:'Auto explanation',
  addTitle:'Add my own line',name:'Line name',moves:'Moves (e.g. e4 e5 Nf3 Nc6 Bb5)',save:'Save',cancel:'Cancel',bad:'Moves are illegal or unreadable',delete:'Delete',moveNo:'Move',start:'Start of line',reviewQ:'Review',eco:'ECO'}};
const t=()=>TR[store.get().coach.lang];
const L=()=>store.get().coach.lang;
const nm=o=>L()==='ar'?o.ar||o.opAr:o.en||o.opEn;
const dir=()=>L()==='ar'?'rtl':'ltr';
const lines=()=>allLines(store.get().custom);
const byId=id=>lines().find(l=>l.id===id);
const mastery=ls=>ls.length?Math.round(ls.reduce((a,l)=>a+srs.mastery(l.id),0)/ls.length):0;
export const dueCount=()=>srs.dueIds().filter(id=>byId(id)).length;
function coachBar(root,rerender){const c=store.get().coach;
  const w=h=>h;return `<div class="coachbar"><div class="seg" id="cl"><button data-l="ar" class="${c.lang==='ar'?'on':''}">العربية</button><button data-l="en" class="${c.lang==='en'?'on':''}">English</button></div>
   <button class="btn sm ${c.voice?'on':''}" id="cv" ${speechOK()?'':'disabled'}>${ic(c.voice?'volume':'mute',16)} ${t().voice}</button></div>${speechOK()&&c.voice&&!hasVoice(c.lang)?`<p class="note2">${c.lang==='ar'?TR.ar.voiceNone:'No English voice found on this device.'}</p>`:''}`;}
function bindCoachBar(root,rerender){const c=store.get().coach;$$('#cl button',root).forEach(b=>b.onclick=()=>{c.lang=b.dataset.l;store.save();rerender();});const v=$('#cv',root);if(v)v.onclick=()=>{c.voice=!c.voice;if(!c.voice)stopSpeak();store.save();rerender();};}
/* ---------------- Trainer home ---------------- */
export function Trainer(root,param){
  if(param){if(param==='review')return Review(root);if(param.startsWith('op:'))return OpeningPage(root,param.slice(3));return LineTrainer(root,...param.split(':'));}
  let f='all';const s=store.get();
  const draw=()=>{const T=t();const due=dueCount();const ids=new Set(Object.keys(s.rep).filter(id=>s.rep[id].runs>0));
    const ops=REP.filter(o=>f==='all'||(f==='w'&&o.side==='w')||(f==='b'&&o.side==='b')||(f==='saved'&&o.lines.some(l=>s.rep[l.id]))||(f==='due'&&o.lines.some(l=>srs.dueIds().includes(l.id))));
    const imgs=['q-quick','q-online','q-ai','q-analyze','hist','prof'];
    root.innerHTML=`<div class="trn" dir="${dir()}"><div class="ph"><div><h2>${T.title}</h2><p>${T.sub}</p></div>${coachBar(root)}</div>
     <div class="card pad dueb"><div class="duet">${ic('target',28)}<div><b>${T.due(due)}</b><small>${ids.size?`${ids.size} / ${lines().length}`:''} ${ids.size?T.saved:''}</small></div></div><button class="btn gold" id="rv" ${due?'':'disabled'}>${T.startReview}</button></div>
     <div class="pills trf" id="trf">${[['all',T.all],['w',T.white],['b',T.black],['saved',T.saved],['due',T.dueF]].map(([k,l])=>`<button data-f="${k}" class="${f===k?'on':''}">${l}</button>`).join('')}</div>
     <div class="opgrid">${ops.map((o,i)=>`<a class="card opc" href="#/openings/op:${o.id}"><div class="bgi" style="background-image:url(assets/img/ui/${imgs[i%imgs.length]}.webp)"></div><div class="opc-in"><span class="sd ${o.side}">${o.side==='w'?T.white:T.black}</span><b>${nm(o)}</b><small>${o.eco} · ${T.lvl[o.lvl]} · ${o.lines.length} ${T.lines}</small><div class="bar"><i style="width:${mastery(o.lines)}%"></i></div></div></a>`).join('')}</div>
     <div class="card pad" style="margin-top:18px"><div class="card-h">${ic('book',22)}<h3>${T.myLines}</h3><button class="btn sm" id="addL" style="margin-inline-start:auto">${ic('save',14)} ${T.addLine}</button></div>
      ${s.custom.length?s.custom.map(c=>`<div class="grow" data-c="${c.id}"><span style="flex:1">${esc(c.ar)} <small class="lbl">· ${c.side==='w'?T.white:T.black} · ${c.moves.split(' ').length} ${T.moveNo}</small></span><a class="btn sm" href="#/openings/${c.id}:learn">${T.learn}</a><a class="btn sm" href="#/openings/${c.id}:practice">${T.practice}</a><button class="btn sm danger" data-del="${c.id}" aria-label="${T.delete}">${ic('trash',14)}</button></div>`).join(''):`<p class="note2">${L()==='ar'?'احفظ خطوطك المفضلة هنا لتدرّب عليها وتراجعها.':'Save your own favourite lines here to practise and review them.'}</p>`}</div></div>`;
    bindCoachBar(root,draw);$$('#trf button',root).forEach(b=>b.onclick=()=>{f=b.dataset.f;draw();});
    $('#rv',root).onclick=()=>location.hash='#/openings/review';
    $('#addL',root).onclick=addLineModal;
    $$('[data-del]',root).forEach(b=>b.onclick=()=>{s.custom=s.custom.filter(c=>c.id!==b.dataset.del);delete s.rep[b.dataset.del];store.save();draw();});};
  function addLineModal(){const T=t();const m=modal(`<div dir="${dir()}" style="text-align:start"><h2 style="font-size:22px">${T.addTitle}</h2><div class="field"><label>${T.name}</label><input type="text" id="cn" maxlength="40"></div><div class="field"><label>${T.youWhite} / ${T.youBlack}</label><div class="pills" id="cs"><button data-s="w" class="on">${T.white}</button><button data-s="b">${T.black}</button></div></div><div class="field"><label>${T.moves}</label><textarea id="cm" placeholder="e4 e5 Nf3 Nc6 Bb5"></textarea></div><p class="note2" id="ce" style="color:var(--bad)"></p><div class="row"><button class="btn gold" id="cok">${T.save}</button><button class="btn" id="cx">${T.cancel}</button></div></div>`);
    let side='w';$$('#cs button',m.el).forEach(b=>b.onclick=()=>{side=b.dataset.s;$$('#cs button',m.el).forEach(x=>x.classList.toggle('on',x===b));});
    $('#cx',m.el).onclick=m.close;$('#cok',m.el).onclick=()=>{const name=$('#cn',m.el).value.trim()||'Line';const txt=$('#cm',m.el).value.replace(/\d+\.(\.\.)?/g,' ').replace(/[\r\n]+/g,' ').trim();const c=new Chess();const sans=[];
      try{for(const x of txt.split(/\s+/).filter(Boolean)){const mv=c.move(x);if(!mv)throw 0;sans.push(mv.san);}if(sans.length<2)throw 0;}catch(e){$('#ce',m.el).textContent=T.bad;return;}
      s.custom.push({id:'custom-'+Date.now(),ar:name,en:name,moves:sans.join(' '),notes:[],side});store.save();m.close();draw();toast('✓');};}
  draw();return()=>stopSpeak();
}
function OpeningPage(root,id){
  const o=REP.find(x=>x.id===id);if(!o){location.hash='#/openings';return;}const T=t();
  const draw=()=>{const T=t();root.innerHTML=`<div class="trn" dir="${dir()}"><a class="btn sm" href="#/openings">${L()==='ar'?'→':'←'} ${T.back}</a><div class="ph" style="margin-top:12px"><div><h2>${nm(o)}</h2><p>${o.eco} · ${o.side==='w'?T.youWhite:T.youBlack} · ${T.lvl[o.lvl]}</p></div>${coachBar(root)}</div>
   <div class="card pad"><div class="card-h">${ic('bulb',22)}<h3>${T.idea}</h3></div><ul class="ideas">${o.idea[L()].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
   <div class="card pad" style="margin-top:16px">${o.lines.map(l=>{const r=store.get().rep[l.id];const mm=srs.mastery(l.id);return `<div class="lrow"><div class="lmain"><b>${nm(l)}</b><small class="mono">${l.moves.split(' ').slice(0,8).join(' ')} …</small><div class="bar"><i style="width:${mm}%"></i></div><small class="lbl">${T.mastery}: ${mm}%${r&&r.runs?` · ${T.reviewQ}: ${r.due<=Date.now()?(L()==='ar'?'الآن':'now'):new Date(r.due).toLocaleDateString(L()==='ar'?'ar':'en')}`:''}</small></div><div class="lbtn"><a class="btn sm" href="#/openings/${l.id}:learn">${ic('book',14)} ${T.learn}</a><a class="btn sm gold" href="#/openings/${l.id}:practice">${ic('target',14)} ${T.practice}</a></div></div>`;}).join('')}</div></div>`;bindCoachBar(root,draw);};
  draw();return()=>stopSpeak();
}
/* ---------------- Line trainer (learn + practice) ---------------- */
function LineTrainer(root,lineId,mode0,queue){
  const line=byId(lineId);if(!line){location.hash='#/openings';return;}
  let mode=mode0==='practice'?'practice':'learn';const sans=line.moves.split(' ');const me=line.side;
  const fens=[new Chess().fen()];const mv=[];{const c=new Chess();for(const s of sans){const m=c.move(s);mv.push({from:m.from,to:m.to,san:m.san});fens.push(c.fen());}}
  let ply=0,board,autoT=null,mistakes=0,hints=0,finished=false,waiting=false,destroyed=false;const q=queue?queue.split(',').filter(Boolean):null;
  const draw=()=>{const T=t();stopAuto();root.innerHTML=`<div class="trn" dir="${dir()}"><div class="trh"><a class="btn sm" href="${q?'#/openings/review':'#/openings/'+(line.builtin?'op:'+line.op:'')}">${L()==='ar'?'→':'←'} ${T.back}</a><div class="trt"><h2>${nm({ar:line.opAr,en:line.opEn})}</h2><p>${nm(line)} · ${me==='w'?T.youWhite:T.youBlack}${q?` · ${T.reviewQ} (${q.length})`:''}</p></div>${q?'':`<div class="seg"><button data-m="learn" class="${mode==='learn'?'on':''}">${T.learn}</button><button data-m="practice" class="${mode==='practice'?'on':''}">${T.practice}</button></div>`}</div>
   <div class="trgrid"><div class="trboard"><div class="bwrap" style="grid-template-columns:minmax(0,1fr)"><div id="bd" data-board="${bset().board}"></div></div>
     <div class="nav4 sn" id="tc">${mode==='learn'?`<button id="t0" aria-label="${T.start}">${ic('first',20)}</button><button id="t1" aria-label="${T.prev}">${ic(L()==='ar'?'next':'prev',20)}</button><button id="tp" aria-label="${T.auto}">${ic('play',20)}</button><button id="t2" aria-label="${T.next}">${ic(L()==='ar'?'prev':'next',20)}</button><button id="t3">${ic('last',20)}</button>`:`<button id="th" aria-label="${T.hint}">${ic('bulb',20)}<span class="sp">${T.hint}</span></button><button id="tr" aria-label="${T.restart}">${ic('undo',20)}<span class="sp">${T.restart}</span></button>`}</div></div>
    <div class="trpanel"><div class="card coach"><div class="coachh"><div class="cav">${ic('academy',26)}</div><b>${T.coach}</b><button class="btn sm" id="tl" style="margin-inline-start:auto" ${speechOK()?'':'disabled'}>${ic('volume',14)} ${T.listen}</button></div><div class="bubble" id="bb"></div></div>
     <div class="card pad"><div class="mchips" id="mc"></div></div>${mode==='learn'?`<div class="card pad"><b>${T.idea}</b><ul class="ideas">${(REP.find(o=>o.id===line.op)||{idea:{ar:[],en:[]}}).idea[L()].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
     ${coachBar(root)}</div></div></div>`;
    board=new Board($('#bd',root),{orientation:me,interactive:mode==='practice',highlight:true,legalDots:bset().dots,animate:true,canMove:c=>mode==='practice'&&!finished&&!waiting&&c.turn()===me&&ply<sans.length&&(ply%2===0)===(me==='w'),onMove:userMove});
    bindCoachBar(root,()=>{const keep=ply;draw();goto(keep,false);});$$('.trh .seg button',root).forEach(b=>b.onclick=()=>{mode=b.dataset.m;mistakes=0;hints=0;finished=false;ply=0;draw();start();});
    if(mode==='learn'){$('#t0',root).onclick=()=>goto(0);$('#t1',root).onclick=()=>goto(ply-1);$('#t2',root).onclick=()=>goto(ply+1);$('#t3',root).onclick=()=>goto(sans.length);$('#tp',root).onclick=toggleAuto;}
    else{$('#th',root).onclick=hint;$('#tr',root).onclick=()=>{mistakes=0;hints=0;finished=false;ply=0;start();};}
    $('#tl',root).onclick=()=>speak($('#bb',root).textContent,L());};
  const chips=()=>{const el=$('#mc',root);if(!el)return;el.innerHTML=sans.map((s,i)=>{const hide=mode==='practice'&&i>=ply&&!finished;return `<button class="chip2 ${i===ply-1?'cur':''} ${hide?'hid':''}" data-i="${i+1}">${i%2===0?`<i>${i/2+1}.</i>`:''}${hide?'•••':s}</button>`;}).join('');if(mode==='learn')$$('.chip2',el).forEach(b=>b.onclick=()=>goto(+b.dataset.i));};
  const say=(text,kind='')=>{const b=$('#bb',root);if(!b)return;b.className='bubble '+kind;b.textContent=text;};
  function goto(p,sound=true,speakIt=true){ply=Math.max(0,Math.min(sans.length,p));board.setPosition(new Chess(fens[ply]),ply?{from:mv[ply-1].from,to:mv[ply-1].to}:null,sound);if(sound&&ply){const m=new Chess(fens[ply-1]).move(sans[ply-1]);sfx.forMove(m,new Chess(fens[ply]));}chips();
    if(mode==='learn'){if(ply===0){say(L()==='ar'?`مرحباً! سنتعلم معاً «${nm(line)}». اضغط «التالي» لنبدأ، وسأشرح لك كل حركة.`:`Welcome! Let's learn “${nm(line)}” together. Press Next and I'll explain each move.`);}
      else{const n=noteFor(line,ply-1,L(),fens[ply-1],sans[ply-1]);const who=(ply-1)%2===0?(L()==='ar'?'الأبيض':'White'):(L()==='ar'?'الأسود':'Black');const num=Math.floor((ply-1)/2)+1;say(`${t().moveNo} ${num}: ${sans[ply-1]}\n${n.text}`,n.curated?'cur':'');if(speakIt&&store.get().coach.auto&&store.get().coach.voice)speak(`${sans[ply-1]}. ${n.text}`,L());}
      if(ply===sans.length){srs.learned(line.id);const b=$('#bb',root);b.insertAdjacentHTML('beforeend',`<div class="done-act"><a class="btn gold sm" href="#/openings/${line.id}:practice">${ic('target',14)} ${t().practiceNow}</a></div>`);}}
  }
  function toggleAuto(){if(autoT){stopAuto();return;}$('#tp',root).innerHTML=ic('mute',20);if(ply>=sans.length)goto(0,false,false);autoT=setInterval(()=>{if(ply>=sans.length){stopAuto();return;}goto(ply+1,true,true);},store.get().coach.voice?5200:3200);goto(ply+1);}
  function stopAuto(){if(autoT){clearInterval(autoT);autoT=null;}const b=root&&root.querySelector('#tp');if(b)b.innerHTML=ic('play',20);}
  /* practice */
  function start(){ply=0;finished=false;waiting=false;board.setPosition(new Chess(),null,false);chips();say(t().yourMove+'\n'+(me==='w'?t().youWhite:t().youBlack));if(me==='b')oppMove();else board.setArrows([]);}
  async function oppMove(){waiting=true;await new Promise(r=>setTimeout(r,550));if(destroyed)return;waiting=false;advance(true);}
  function advance(auto){const m=new Chess(fens[ply]).move(sans[ply]);ply++;board.setPosition(new Chess(fens[ply]),{from:m.from,to:m.to},true);sfx.forMove(m,new Chess(fens[ply]));board.setArrows([]);chips();
    if(ply>=sans.length)return complete();if(auto&&(ply%2===0)!==(me==='w')){return oppMove();}
    if(auto)say(t().yourMove);}
  function userMove(m){const exp=sans[ply];const c=new Chess(fens[ply]);let got;try{got=c.move({from:m.from,to:m.to,promotion:m.promotion});}catch(e){board.setPosition(new Chess(fens[ply]),ply?{from:mv[ply-1].from,to:mv[ply-1].to}:null,false);return;}
    if(got.san.replace(/[+#]/g,'')===exp.replace(/[+#]/g,'')){ply++;board.setPosition(c,{from:got.from,to:got.to},!m.dropped);sfx.forMove(got,c);board.setArrows([]);const n=noteFor(line,ply-1,L(),fens[ply-1],exp);say(`✓ ${t().correct}: ${exp}\n${n.text}`,'ok');chips();if(store.get().coach.voice&&store.get().coach.auto)speak(n.text,L());
      if(ply>=sans.length)return setTimeout(complete,400);if((ply%2===0)!==(me==='w'))oppMove();}
    else{mistakes++;sfx.bad();board.setPosition(new Chess(fens[ply]),ply?{from:mv[ply-1].from,to:mv[ply-1].to}:null,false);const n=noteFor(line,ply,L(),fens[ply],exp);say(`✗ ${t().wrong} ${exp}\n${n.text}`,'bad');board.setArrows([{from:mv[ply].from,to:mv[ply].to,color:'rgba(55,214,122,.85)'}]);if(store.get().coach.voice)speak(`${t().wrong} ${exp}. ${n.text}`,L());}}
  function hint(){if(finished||waiting||ply>=sans.length)return;hints++;board.setArrows([{from:mv[ply].from,to:mv[ply].to,color:'rgba(106,168,255,.9)'}]);}
  function complete(){finished=true;const r=srs.record(line.id,mistakes,hints);chips();const T=t();sfx.play(r.perfect?'ok':'notify');
    const nextId=q?q[0]:null;const rest=q?q.slice(1):null;
    const b=$('#bb',root);b.className='bubble '+(r.perfect?'ok':'');b.innerHTML=`<b>${r.perfect?'🎉 '+T.perfect:T.done}</b><br>${T.mist(mistakes)}${hints?` · ${T.hint}: ${hints}`:''}<br>${T.nextReview(r.days)}<div class="done-act"><button class="btn sm" id="rpt">${T.restart}</button>${nextId?`<a class="btn gold sm" href="#/openings/${nextId}:practice:${rest.join(',')}">${T.next}</a>`:`<a class="btn gold sm" href="#/openings">${T.back}</a>`}</div>`;
    $('#rpt',root).onclick=()=>{mistakes=0;hints=0;finished=false;start();};if(store.get().coach.voice)speak(r.perfect?T.perfect:T.done,L());}
  draw();if(mode==='learn')goto(0,false,false);else start();
  return()=>{destroyed=true;stopAuto();stopSpeak();board&&board.destroy();};
}
function Review(root){const ids=srs.dueIds().filter(id=>byId(id));if(!ids.length){root.innerHTML=`<div class="trn" dir="${dir()}"><div class="card pad" style="text-align:center"><h2>${t().reviewDone}</h2><p class="note2">${t().noDue}</p><a class="btn gold" href="#/openings">${t().back}</a></div></div>`;return;}
  return LineTrainer(root,ids[0],'practice',ids.slice(1).join(','));}
/* ---------------- Vision (coordinate trainer) ---------------- */
export function Vision(root){
  const s=store.get();let board,target=null,score=0,miss=0,end=0,run=false,timer=null,orient='w',destroyed=false;const FILES='abcdefgh';
  root.innerHTML=`<div class="ph"><div><h2>Vision</h2><p>Find the square as fast as you can. Trains board visualisation — the skill behind seeing tactics.</p></div></div>
  <div class="visg"><div class="boardcol" style="width:min(100%,calc(100vh - 230px))"><div class="bwrap" style="grid-template-columns:minmax(0,1fr)"><div id="bd" data-board="${bset().board}"></div></div></div>
  <div class="card pad vispan"><div class="vtarget" id="vt">—</div><div class="kv" style="grid-template-columns:1fr 1fr 1fr"><div class="card"><small class="lbl">Score</small><b id="vs">0</b></div><div class="card"><small class="lbl">Time</small><b id="vm">30</b></div><div class="card"><small class="lbl">Best</small><b id="vb">${s.vision.best}</b></div></div>
   <div class="field"><label>Play as</label><div class="pills" id="vo"><button data-o="w" class="on">White</button><button data-o="b">Black</button></div></div><div class="field"><label>Coordinates</label><div class="pills" id="vc"><button data-c="1" class="on">Shown</button><button data-c="0">Hidden</button></div></div><button class="btn gold" id="vgo" style="width:100%;padding:14px">Start (30s)</button><p class="note2" id="vmsg">Click the square the prompt names. A wrong click costs a mistake.</p></div></div>`;
  board=new Board($('#bd',root),{interactive:false,coords:true,highlight:false});{const e=new Chess();e.clear();board.setPosition(e,null,false);}
  const bd=$('#bd',root);const flash=(sq,color)=>{board.hlL.innerHTML='';const {x,y}=board.pos(sq);const d=document.createElement('div');d.className='hl';d.style.transform=`translate(${x*100}%,${y*100}%)`;d.style.background=color;board.hlL.appendChild(d);setTimeout(()=>{if(!destroyed)board.hlL.innerHTML='';},350);};
  const next=()=>{let sq;do{sq=FILES[Math.floor(Math.random()*8)]+(1+Math.floor(Math.random()*8));}while(sq===target);target=sq;$('#vt',root).textContent=sq;};
  const stop=()=>{run=false;clearInterval(timer);const best=score>s.vision.best;if(best){s.vision.best=score;store.save();}$('#vb',root).textContent=s.vision.best;$('#vgo',root).disabled=false;$('#vt',root).textContent='—';$('#vmsg',root).textContent=`Finished: ${score} correct, ${miss} mistakes.${best?' New best!':''}`;sfx.play(best?'achievement':'notify');};
  bd.addEventListener('pointerdown',e=>{if(!run)return;const sq=board.sqAt(e);if(!sq)return;if(sq===target){score++;$('#vs',root).textContent=score;flash(sq,'rgba(55,214,122,.55)');sfx.play('move');next();}else{miss++;flash(sq,'rgba(230,57,70,.55)');sfx.play('bad');}});
  $$('#vo button',root).forEach(b=>b.onclick=()=>{orient=b.dataset.o;board.setOrientation(orient);$$('#vo button',root).forEach(x=>x.classList.toggle('on',x===b));});
  $$('#vc button',root).forEach(b=>b.onclick=()=>{board.setCoords(b.dataset.c==='1');$$('#vc button',root).forEach(x=>x.classList.toggle('on',x===b));});
  $('#vgo',root).onclick=()=>{score=0;miss=0;run=true;end=Date.now()+30000;$('#vs',root).textContent=0;$('#vgo',root).disabled=true;$('#vmsg',root).textContent='Go!';next();timer=setInterval(()=>{const left=Math.max(0,Math.ceil((end-Date.now())/1000));$('#vm',root).textContent=left;if(left<=0)stop();},200);};
  return()=>{destroyed=true;clearInterval(timer);board.destroy();};
}
