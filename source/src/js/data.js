export const BOTS=[
 {id:'pip',name:'Pip',elo:400,skill:0,depth:1,temp:260,tag:'Just learned the rules',hue:200},
 {id:'nova',name:'Nova',elo:800,skill:2,depth:2,temp:140,tag:'Plays fast, thinks later',hue:280},
 {id:'sable',name:'Sable',elo:1050,skill:4,depth:3,temp:70,tag:'Solid but careless',hue:30},
 {id:'vesper',name:'Vesper',elo:1320,elo2:1320,tag:'Tactical club player',hue:160},
 {id:'onyx',name:'Onyx',elo:1550,elo2:1550,tag:'Patient and positional',hue:0},
 {id:'cipher',name:'Cipher',elo:1850,elo2:1850,tag:'Calculates deeply',hue:220},
 {id:'warden',name:'Warden',elo:2150,elo2:2150,tag:'Master-level defender',hue:340},
 {id:'prime',name:'Nexus Prime',elo:2700,elo2:2700,tag:'Near full strength',hue:50},
];
export const TIMES=[{id:'untimed',l:'Untimed',m:0,i:0},{id:'1+0',l:'Bullet 1+0',m:60,i:0},{id:'3+2',l:'Blitz 3+2',m:180,i:2},{id:'5+0',l:'Blitz 5+0',m:300,i:0},{id:'10+0',l:'Rapid 10+0',m:600,i:0},{id:'15+10',l:'Rapid 15+10',m:900,i:10}];
export const OPENINGS=[
 {n:'Italian Game',m:'e4 e5 Nf3 Nc6 Bc4',d:'Develop quickly and aim at f7. A classical choice for first plans.'},
 {n:'Ruy Lopez',m:'e4 e5 Nf3 Nc6 Bb5',d:'Pressure the knight that defends e5. Rich, strategic play.'},
 {n:'Scotch Game',m:'e4 e5 Nf3 Nc6 d4 exd4 Nxd4',d:'Open the centre immediately for active pieces.'},
 {n:'Sicilian Defence',m:'e4 c5',d:'Black\'s sharpest reply: unbalance the position from move one.'},
 {n:'French Defence',m:'e4 e6 d4 d5',d:'Solid pawn chain; counter-attack the centre later.'},
 {n:'Caro-Kann',m:'e4 c6 d4 d5',d:'Rock-solid structure with a healthy bishop.'},
 {n:'Queen\'s Gambit',m:'d4 d5 c4',d:'Offer a pawn to take central control.'},
 {n:'Slav Defence',m:'d4 d5 c4 c6',d:'Hold the centre while keeping the light bishop free.'},
 {n:'King\'s Indian',m:'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6',d:'Let White build a centre, then strike at it.'},
 {n:'London System',m:'d4 d5 Bf4 Nf6 e3 e6 Nf3',d:'A reliable setup you can play against almost anything.'},
 {n:'English Opening',m:'c4 e5 Nc3 Nf6',d:'Flexible flank opening with a reversed Sicilian feel.'},
 {n:'Evans Gambit',m:'e4 e5 Nf3 Nc6 Bc4 Bc5 b4',d:'Sacrifice a pawn for rapid development and attack.'},
 {n:'Vienna Game',m:'e4 e5 Nc3 Nf6 f4',d:'Prepare f4 with an early knight.'},
 {n:'Pirc Defence',m:'e4 d6 d4 Nf6 Nc3 g6',d:'Hypermodern: allow the centre, then attack it.'},
 {n:'Dutch Defence',m:'d4 f5',d:'Fight for e4 immediately and seek kingside play.'},
 {n:'Nimzo-Indian',m:'d4 Nf6 c4 e6 Nc3 Bb4',d:'Pin the knight and fight for e4.'},
];
// Lessons: fen shown on a board; arrows optional; each has a quick quiz (fen + correct uci) where practical.
export const LESSONS=[
 {id:'moves',t:'How the pieces move',lv:'Beginner',body:['The rook slides along ranks and files. The bishop slides on diagonals and stays on one colour. The queen combines both. The knight jumps in an L and is the only piece that can hop over others.','The king steps one square in any direction but can never step into check. Pawns move forward one square (two from their start), capture diagonally, and promote on the last rank.'],fen:'8/8/3q4/8/2N5/8/8/4K2k w - - 0 1',q:{p:'Knights jump in an L. Move the knight to capture the queen.',fen:'8/8/3q4/8/2N5/8/8/4K2k w - - 0 1',a:['c4d6']}},
 {id:'check',t:'Check, checkmate & stalemate',lv:'Beginner',body:['A king is in check when it is attacked. You must escape: move away, block, or capture the attacker. If none is possible it is checkmate and the game ends.','Stalemate happens when the side to move has no legal move but is not in check. It is a draw, so avoid it when you are winning.'],fen:'6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1',q:{p:'Deliver back-rank checkmate.',fen:'6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1',a:['a1a8']}},
 {id:'open',t:'Opening principles',lv:'Beginner',body:['Control the centre with pawns, develop knights and bishops before moving anything twice, castle early to protect your king, and connect your rooks.','Do not bring the queen out too early, and do not move the same piece repeatedly without a reason.'],fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',q:{p:'Develop a knight toward the centre.',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',a:['g1f3','b1c3']}},
 {id:'fork',t:'Tactic: the fork',lv:'Beginner',body:['A fork attacks two or more targets with a single piece. Knights are famous for it because their jump cannot be blocked or answered by capturing the attacker with the same piece type.'],fen:'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',q:{p:'Find the knight fork of king and rook.',fen:'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',a:['d5c7']}},
 {id:'pin',t:'Tactic: pins & skewers',lv:'Intermediate',body:['A pin freezes a piece because moving it would expose something more valuable behind it. A skewer is the reverse: the valuable piece is in front and must move, exposing the piece behind.'],fen:'q3k3/8/8/8/8/8/8/4K2R w - - 0 1',q:{p:'Skewer: check the king so the queen behind it falls.',fen:'q3k3/8/8/8/8/8/8/4K2R w - - 0 1',a:['h1h8']}},
 {id:'mate1',t:'Back-rank mates',lv:'Intermediate',body:['If a king is boxed in by its own pawns, a rook or queen landing on the back rank can be mate. Always make luft (an escape square) in your own position.'],fen:'3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',q:{p:'Trade into a won ending: capture the rook with check.',fen:'3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',a:['d1d8']}},
 {id:'endgame',t:'Endgame: king and pawn',lv:'Intermediate',body:['Kings are strong pieces in the endgame. Opposition, when kings face each other with one square between, decides many pawn endings: the side NOT to move holds it.'],fen:'8/8/8/4k3/8/4K3/4P3/8 w - - 0 1',q:{p:'Take the opposition by moving your king in front of the pawn.',fen:'8/8/8/4k3/8/4K3/4P3/8 w - - 0 1',a:['e3d3','e3f3']}},
 {id:'strategy',t:'Strategy: pawn structure',lv:'Advanced',body:['Isolated, doubled and backward pawns are long-term weaknesses; passed pawns and outposts for knights are long-term strengths. Plan around them.','Trade pieces when ahead, keep them when behind, and place your rooks on open files.'],fen:'r1bq1rk1/pp2bppp/2n1pn2/2pp4/2PP4/2N1PN2/PP2BPPP/R1BQ1RK1 w - - 0 8'},
];
