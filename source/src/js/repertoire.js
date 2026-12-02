// Opening repertoire: curated lines with Arabic + English coaching notes. Moves without a curated note get a generated explanation (see coach.js).
// Each note: [plyIndex, arabic, english]. plyIndex is 0-based (0 = White's first move).
const L=(id,ar,en,moves,notes=[])=>({id,ar,en,moves,notes});
export const REP=[
 {id:'italian',side:'w',eco:'C50',lvl:1,ar:'اللعبة الإيطالية',en:'Italian Game',
  idea:{ar:['طوّر قطعك بسرعة نحو المركز.','الفيل على c4 يستهدف f7، أضعف نقطة عند الأسود في بداية اللعب.','بعد التطوير بيّض مبكراً ثم تقدّم في المركز بـ c3 و d4.'],en:['Develop quickly toward the center.','The bishop on c4 targets f7, Black\'s weakest point early on.','Castle early, then expand in the center with c3 and d4.']},
  lines:[
   L('italian-piano','الخط الهادئ (جيوكو بيانو)','Giuoco Piano (quiet main line)','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O',[
     [0,'نبدأ بـ e4: نحتل المركز ونفتح الطريق للفيل والوزير.','We start with e4: claim the center and open lines for the bishop and queen.'],
     [4,'الفيل إلى c4 يضغط على f7 ويستعد للتبييت.','Bc4 pressures f7 and prepares castling.'],
     [6,'c3 يجهّز d4 لبناء مركز قوي من بيدقين.','c3 prepares d4 to build a strong two-pawn center.'],
     [8,'d3: خطة هادئة وآمنة تُبقي الفيل نشطاً وتجهّز التبييت.','d3: a calm, safe setup that keeps the bishop active and prepares castling.']]),
   L('italian-evans','غامبيت إيفانز','Evans Gambit','e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O',[
     [6,'b4! تضحية ببيدق لكسب الوقت: نريد c3 ثم d4 بمركز عريض وتطوير سريع.','b4! A pawn sacrifice to gain time: c3 and d4 will give a big center and fast development.'],
     [10,'d4 يهاجم المركز ويفتح خطوطاً لقطعنا مقابل البيدق المضحّى به.','d4 strikes the center and opens lines for our pieces in return for the pawn.']]),
   L('italian-twoknights','هجوم الحصان بعد الحصانين','Two Knights: Ng5 attack','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6',[
     [6,'Ng5 يهدد f7 مباشرة مع الفيل: تهديد حاد على الأسود.','Ng5 hits f7 together with the bishop: a sharp threat.'],
     [9,'Na5: أفضل رد للأسود، فالأكل على d5 بالحصان يسمح بـ Nxf7 الخطيرة.','Na5 is Black\'s best reply; taking d5 with the knight allows the dangerous Nxf7.']])]},
 {id:'ruy',side:'w',eco:'C60',lvl:2,ar:'روي لوبيز',en:'Ruy Lopez',
  idea:{ar:['الفيل على b5 يضغط على الحصان المدافع عن e5.','لا نتعجّل بأكل c6؛ نبني المركز ببطء ونضغط تدريجياً.','خطط طويلة المدى: c3 و d4 ثم الضغط على e5.'],en:['The bishop on b5 pressures the knight defending e5.','No hurry to take on c6: build the center slowly and squeeze.','Long-term plan: c3, d4, then pressure on e5.']},
  lines:[
   L('ruy-closed','روي لوبيز المغلق','Closed Ruy Lopez','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O',[
     [4,'Bb5 يضغط على Nc6 المدافع عن بيدق e5 بشكل غير مباشر.','Bb5 indirectly pressures e5 through the knight on c6.'],
     [8,'التبييت المبكر: الملك آمن ونحن نترك Nxe4 لمصلحتنا بعد Re1.','Early castling: the king is safe, and Re1 answers Nxe4 tactics.'],
     [14,'c3 يحضّر d4 وهي الفكرة المركزية في كل خطوط روي لوبيز.','c3 prepares d4, the central idea in nearly all Ruy Lopez lines.']]),
   L('ruy-berlin','دفاع برلين','Berlin Defence','e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8',[
     [10,'Bxc6 يُضعف بيادق الأسود (c6 مزدوجة) مقابل زوج الأفيال.','Bxc6 damages Black\'s pawn structure (doubled c-pawns).'],
     [14,'تبادل الوزراء: نصل لنهاية لعبة يكون فيها الأسود بلا حق التبييت.','Queens are traded, and Black can no longer castle.']])]},
 {id:'scotch',side:'w',eco:'C45',lvl:2,ar:'لعبة سكوتش',en:'Scotch Game',
  idea:{ar:['نفتح المركز فوراً بـ d4 لتنشيط القطع.','حصان d4 مركزي وقوي ويضغط على المركز.','نسعى لتطوير سريع وخطوط مفتوحة.'],en:['Open the center immediately with d4 to activate the pieces.','The knight on d4 is strong and central.','We aim for fast development and open lines.']},
  lines:[L('scotch-main','الخط الرئيسي','Main line','e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6',[
     [4,'d4! نكسر المركز ونفتح الخطوط بدل الانتظار.','d4! We break the center and open lines instead of waiting.'],
     [8,'Nxc6 يُفسد بيادق الأسود قبل أن يتطور.','Nxc6 damages Black\'s pawn structure.'],
     [10,'e5 يطرد الحصان ويكسب وقتاً بالتهديد.','e5 kicks the knight and gains tempo.']])]},
 {id:'london',side:'w',eco:'D02',lvl:1,ar:'نظام لندن',en:'London System',
  idea:{ar:['نظام ثابت يمكن لعبه ضد أغلب الردود بنفس الترتيب.','الفيل يخرج إلى f4 قبل e3.','القطع: Nf3 و e3 و Bd3 و c3 و Nbd2 ثم التبييت.'],en:['A reliable setup you can use against almost anything.','The bishop comes out to f4 before e3.','Pieces: Nf3, e3, Bd3, c3, Nbd2, then castle.']},
  lines:[L('london-main','الخط الأساسي','Main setup','d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Nbd2 c5 c3 Nc6 Bd3 b6',[
     [2,'الفيل إلى f4 قبل e3: هذه سمة نظام لندن، الفيل خارج السلسلة.','Bf4 before e3: the hallmark of the London, the bishop stays outside the pawn chain.'],
     [8,'Bg3 يبادل الفيل الخصم أو يحافظ على فيلنا مع الاحتفاظ بالمبادرة.','Bg3 keeps our bishop safe and the structure solid.']])]},
 {id:'qg',side:'w',eco:'D06',lvl:1,ar:'غامبيت الوزير',en:'Queen\'s Gambit',
  idea:{ar:['نعرض بيدق c لنكسب السيطرة على المركز.','إن أكل الأسود c4 نستعيد البيدق ونحصل على مركز أفضل.','الأسود غالباً يدافع بـ e6 (مرفوض) أو c6 (سلاف).'],en:['We offer the c-pawn to win central control.','If Black takes on c4, we regain it with a better center.','Black usually defends with e6 (declined) or c6 (Slav).']},
  lines:[
   L('qg-declined','غامبيت الوزير المرفوض','Queen\'s Gambit Declined','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6',[
     [2,'c4: ليس غامبيت حقيقياً؛ لو أكل الأسود نستعيد البيدق بسهولة.','c4: not a true gambit; if Black takes, we regain the pawn easily.'],
     [6,'Bg5 يضغط على Nf6 المدافع عن d5 ويربط الحصان.','Bg5 pins the knight that guards d5.']]),
   L('qg-accepted','غامبيت الوزير المقبول','Queen\'s Gambit Accepted','d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6',[
     [3,'بعد dxc4 لا نستعجل باستعادة البيدق؛ نطوّر أولاً.','After dxc4 we do not rush to regain the pawn; we develop first.'],
     [8,'Bxc4: استعدنا البيدق وصار لدينا تطوير أفضل.','Bxc4: pawn regained with better development.']])]},
 {id:'catalan',side:'w',eco:'E00',lvl:3,ar:'الكتالان',en:'Catalan',
  idea:{ar:['فيل على g2 يضغط على الجناح الملكي بعيد المدى.','ضغط هادئ ومستمر على قطر a8–h1.','نادراً ما يستطيع الأسود التخلص من هذا الضغط.'],en:['A bishop on g2 exerts long-range pressure.','Quiet but lasting pressure on the long diagonal.','Black rarely gets rid of this pressure.']},
  lines:[L('catalan-open','الكتالان المفتوح','Open Catalan','d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 Qxc4 b5',[
     [4,'g3 و Bg2: فكرة الكتالان، فيل يضغط على d5 و b7.','g3 and Bg2: the Catalan idea, a bishop pressing d5 and b7.']])]},
 {id:'english',side:'w',eco:'A20',lvl:2,ar:'الافتتاح الإنجليزي',en:'English Opening',
  idea:{ar:['نتحكّم بالمركز من الأطراف بـ c4.','نمط يشبه الصقلي لكن بألوان معكوسة.','مرونة كبيرة في الانتقال لأنظمة أخرى.'],en:['Control the center from the flank with c4.','Like a Sicilian with colors reversed.','Very flexible: easy to transpose.']},
  lines:[L('english-reversed','الصقلي المعكوس','Reversed Sicilian','c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7',[
     [0,'c4: نسيطر على d5 من الجناح بدل احتلال المركز مباشرة.','c4: control d5 from the flank instead of occupying the center directly.']])]},
 {id:'kg',side:'w',eco:'C30',lvl:3,ar:'غامبيت الملك',en:'King\'s Gambit',
  idea:{ar:['نضحّي ببيدق f لفتح عمود f وهدم مركز الأسود.','لعب هجومي حاد ومخاطرة محسوبة.','الأمان الملكي مهم: لا تتأخر عن التبييت.'],en:['We sacrifice the f-pawn to open the f-file and break Black\'s center.','Sharp attacking play with calculated risk.','King safety matters: do not delay castling.']},
  lines:[L('kg-accepted','غامبيت الملك المقبول','King\'s Gambit Accepted','e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6',[
     [2,'f4: نعرض بيدقاً لنفتح الخطوط ونتحكم بالمركز.','f4: we offer a pawn to open lines and take the center.']])]},
 {id:'sicilian',side:'b',eco:'B90',lvl:2,ar:'الدفاع الصقلي',en:'Sicilian Defence',
  idea:{ar:['ردّ غير متماثل: نقاتل على المركز من الجناح بـ c5.','نخلق عدم توازن ونلعب للفوز.','الخطط: …a6 و …e5 (ناجدورف) أو …g6 (التنين).'],en:['An asymmetrical reply: we fight for the center with c5.','We create imbalance and play for a win.','Plans: …a6 and …e5 (Najdorf) or …g6 (Dragon).']},
  lines:[
   L('sicilian-najdorf','ناجدورف','Najdorf','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O',[
     [1,'c5: نردّ بدل التقليد، ونبدأ معركة غير متماثلة.','c5: we answer asymmetrically and start an uneven fight.'],
     [9,'a6: حركة ناجدورف المميزة تمنع Nb5 وتجهّز b5.','a6: the Najdorf move stops Nb5 and prepares b5.'],
     [11,'e5 يطرد حصان d4 ويكسب السيطرة على d5.','e5 kicks the d4 knight and takes control of d5.']]),
   L('sicilian-dragon','التنين','Dragon','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6',[
     [9,'g6 ثم Bg7: الفيل التنين على القطر الطويل نحو b2.','g6 then Bg7: the "Dragon" bishop on the long diagonal.']])]},
 {id:'french',side:'b',eco:'C11',lvl:1,ar:'الدفاع الفرنسي',en:'French Defence',
  idea:{ar:['سلسلة بيادق صلبة مع …e6 و …d5.','نهاجم قاعدة سلسلة الخصم بـ …c5.','الفيل الأبيض على c8 يحتاج لتحريره.'],en:['A solid pawn chain with …e6 and …d5.','Attack the base of White\'s chain with …c5.','The light-squared bishop on c8 needs freeing.']},
  lines:[
   L('french-classical','الخط الكلاسيكي','Classical','e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5',[
     [1,'e6: نجهّز d5 ببنية صلبة.','e6: we prepare d5 with a solid structure.'],
     [15,'c5: ضربة الأسود الأساسية ضد مركز الأبيض.','c5: Black\'s key counter-strike against White\'s center.']]),
   L('french-advance','خط التقدم','Advance','e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nge7',[
     [5,'c5! نضرب قاعدة سلسلة البيادق في d4.','c5! We hit the base of the pawn chain on d4.']])]},
 {id:'caro',side:'b',eco:'B12',lvl:1,ar:'دفاع كارو-كان',en:'Caro-Kann',
  idea:{ar:['صلب جداً: بيدق c6 يدعم d5.','نُخرج الفيل قبل …e6.','نادراً ما ينتهي الأسود في موقف ضعيف.'],en:['Very solid: the c6 pawn supports d5.','We bring the bishop out before …e6.','Black seldom ends up in a bad position.']},
  lines:[
   L('caro-classical','الخط الكلاسيكي','Classical','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7',[
     [1,'c6: ندعم d5 بدون سد طريق الفيل.','c6: we support d5 without blocking the bishop.'],
     [7,'Bf5: نُخرج الفيل خارج سلسلة البيادق قبل e6.','Bf5: the bishop comes out before …e6.']]),
   L('caro-advance','خط التقدم','Advance','e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7',[
     [5,'Bf5: ننقل الفيل خارج السلسلة قبل أن يسدّها e6.','Bf5: bring the bishop out before …e6 locks it in.']])]},
 {id:'scandi',side:'b',eco:'B01',lvl:1,ar:'الدفاع الإسكندنافي',en:'Scandinavian',
  idea:{ar:['نضرب e4 فوراً بـ …d5.','الوزير يخرج مبكراً لكن مع تطوير منظم.','نجهّز …c6 و …Bf5 لموقف مريح.'],en:['Hit e4 immediately with …d5.','The queen comes out early but with organised development.','…c6 and …Bf5 give a comfortable position.']},
  lines:[L('scandi-main','الخط الرئيسي','Main line','e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6',[
     [1,'d5: نسأل المركز سؤالاً مباشراً بدل اللعب بصبر.','d5: asking the center a direct question.'],
     [5,'Qa5: الوزير يتراجع بعد أن يطرده Nc3 ويبقى نشطاً.','Qa5: the queen retreats after Nc3 but remains active.']])]},
 {id:'slav',side:'b',eco:'D10',lvl:2,ar:'الدفاع السلافي',en:'Slav Defence',
  idea:{ar:['ندعم d5 بـ c6 ونُبقي الفيل الأبيض حراً.','نتفادى ضعف e6 الشائع في الرفض.','حركة …dxc4 ثم …b5 للاحتفاظ بالبيدق أحياناً.'],en:['Support d5 with c6 and keep the light bishop free.','We avoid the passive …e6 structure.','…dxc4 followed by …Bf5 keeps development smooth.']},
  lines:[L('slav-main','الخط الرئيسي','Main line','d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O Nbd7',[
     [3,'c6: دعم d5 بشكل صلب مع الاحتفاظ بقطر الفيل.','c6: solid support of d5 while the bishop stays free.'],
     [9,'Bf5: الفيل خارج السلسلة قبل e6، فكرة الدفاع السلافي.','Bf5: the bishop out before …e6, the Slav idea.']])]},
 {id:'kid',side:'b',eco:'E70',lvl:3,ar:'الهندي الملكي',en:'King\'s Indian',
  idea:{ar:['نسمح للأبيض بمركز واسع ثم نهاجمه.','فيل g7 قوي على القطر الطويل.','الهجوم على الجناح الملكي بـ …f5 بعد …e5.'],en:['Let White build a big center, then attack it.','The g7 bishop is strong on the long diagonal.','Kingside attack with …f5 after …e5.']},
  lines:[L('kid-classical','الخط الكلاسيكي','Classical','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7',[
     [3,'g6: نجهّز Bg7 ونتبع نهج الهجوم المضاد.','g6: preparing Bg7 and a counter-attacking setup.'],
     [11,'e5: الضربة المركزية الأساسية في الهندي الملكي.','e5: the main central strike in the King\'s Indian.']])]},
 {id:'nimzo',side:'b',eco:'E20',lvl:3,ar:'نيمزو-الهندي',en:'Nimzo-Indian',
  idea:{ar:['Bb4 يربط Nc3 ويمنع e4.','قد نتخلّى عن الفيل مقابل بيادق الخصم المزدوجة.','نقاتل على e4 والمركز من دون بيدق d مبكر.'],en:['Bb4 pins Nc3 and fights for e4.','We may give up the bishop for doubled pawns.','We fight for e4 and the center without an early d-pawn.']},
  lines:[L('nimzo-main','الخط الرئيسي','Main line','d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3 bxc3 dxc4 Bxc4 Qc7',[
     [5,'Bb4: نربط الحصان الذي يتحكم بـ e4 ونمنع بيدق e4.','Bb4: pinning the knight that controls e4.'],
     [15,'Bxc3 يتخلى عن الفيل لإفساد بيادق الأبيض.','Bxc3 gives up the bishop to damage White\'s pawns.']])]},
 {id:'petrov',side:'b',eco:'C42',lvl:2,ar:'دفاع بتروف',en:'Petrov\'s Defence',
  idea:{ar:['نردّ بالمثل ونهاجم e4 فوراً.','دفاع صلب ومتماثل نسبياً.','نحذر من فخ Nxe5 مبكراً بدون تحضير.'],en:['Mirror the attack and hit e4 immediately.','A solid, relatively symmetrical defense.','Beware of premature tactics on e5.']},
  lines:[L('petrov-main','الخط الرئيسي','Main line','e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4 Nb4',[
     [3,'Nf6: نهاجم e4 بدل الدفاع عن e5.','Nf6: counter-attacking e4 instead of defending e5.'],
     [5,'d6! أولاً نطرد الحصان قبل أن نأخذ e4، وإلا Qe2 تفاجئنا.','d6! First kick the knight; otherwise Nxe5? runs into tactics.']])]},
 {id:'pirc',side:'b',eco:'B07',lvl:2,ar:'دفاع بيرك',en:'Pirc Defence',
  idea:{ar:['نسمح بالمركز ونهاجمه لاحقاً بالأفيال والبيادق.','خطة مرنة: …g6 و …Bg7 و …c5.','انتبه لهجوم الأبيض على الجناح الملكي.'],en:['We allow the center and attack it later.','Flexible plan: …g6, …Bg7, …c5.','Watch out for White\'s kingside attacks.']},
  lines:[L('pirc-main','الخط الكلاسيكي','Classical','e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O c6 a4 Nbd7',[
     [1,'d6: نكتفي بالدفاع الآن ونهاجم المركز لاحقاً.','d6: a patient setup; we will attack the center later.']])]},
];
export const allLines=(custom=[])=>{const out=[];for(const o of REP)for(const l of o.lines)out.push({...l,op:o.id,opAr:o.ar,opEn:o.en,side:o.side,eco:o.eco,lvl:o.lvl,builtin:true});
  for(const c of custom)out.push({...c,op:'custom',opAr:'خطوطي',opEn:'My lines',builtin:false});return out;};
