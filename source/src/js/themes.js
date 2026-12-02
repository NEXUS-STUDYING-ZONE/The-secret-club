// Board colour themes and piece sets. Colour schemes are our own implementations inspired by common chess-site looks;
// piece sets are open-licensed artwork (see README credits).
const wood=(lt,dk,g1,g2)=>({lt:{c:lt,img:`repeating-linear-gradient(92deg,${g1} 0 1px,transparent 1px 6px),repeating-linear-gradient(88deg,${g2} 0 2px,transparent 2px 13px),linear-gradient(180deg,rgba(255,255,255,.12),rgba(0,0,0,.08))`},dk:{c:dk,img:`repeating-linear-gradient(92deg,${g1} 0 1px,transparent 1px 6px),repeating-linear-gradient(88deg,${g2} 0 2px,transparent 2px 13px),linear-gradient(180deg,rgba(255,255,255,.07),rgba(0,0,0,.14))`}});
export const BOARDS=[
 {id:'green',name:'Green',lt:'#eeeed2',dk:'#769656'},{id:'brown',name:'Brown',lt:'#f0d9b5',dk:'#b58863'},{id:'blue',name:'Blue',lt:'#dee3e6',dk:'#8ca2ad'},
 {id:'purple',name:'Purple',lt:'#efefef',dk:'#8877b7'},{id:'icy',name:'Icy Sea',lt:'#e3edf2',dk:'#7a9bb3'},{id:'sand',name:'Sand',lt:'#ecdcb4',dk:'#c9a56a'},
 {id:'tournament',name:'Tournament',lt:'#ecece8',dk:'#2f7a4f'},{id:'orange',name:'Orange',lt:'#f6e8d4',dk:'#d98b3a'},{id:'bubblegum',name:'Bubblegum',lt:'#fbe3ec',dk:'#e58fb0'},
 {id:'walnut',name:'Walnut',lt:'#d6b27c',dk:'#7a4a28',tex:wood('#d6b27c','#7a4a28','rgba(110,60,15,.10)','rgba(255,235,190,.07)')},
 {id:'darkwood',name:'Dark Wood',lt:'#b98a58',dk:'#4a2c17',tex:wood('#b98a58','#4a2c17','rgba(60,30,8,.14)','rgba(255,220,170,.05)')},
 {id:'maple',name:'Light Wood',lt:'#ecd4a4',dk:'#b8864f',tex:wood('#ecd4a4','#b8864f','rgba(150,90,30,.09)','rgba(255,255,255,.12)')},
 {id:'burled',name:'Burled Wood',lt:'#e0b878',dk:'#8f5a2c',tex:{lt:{c:'#e0b878',img:'radial-gradient(ellipse at 30% 40%,rgba(120,60,10,.18) 0 6%,transparent 22%),radial-gradient(ellipse at 72% 68%,rgba(120,60,10,.15) 0 5%,transparent 20%),repeating-linear-gradient(75deg,rgba(110,55,10,.08) 0 2px,transparent 2px 9px)'},dk:{c:'#8f5a2c',img:'radial-gradient(ellipse at 60% 35%,rgba(40,15,0,.3) 0 6%,transparent 24%),radial-gradient(ellipse at 25% 72%,rgba(40,15,0,.25) 0 5%,transparent 20%),repeating-linear-gradient(75deg,rgba(40,15,0,.12) 0 2px,transparent 2px 9px)'}}},
 {id:'marble',name:'Marble',lt:'#dcdce0',dk:'#4a4a52',tex:{lt:{c:'#dcdce0',img:'linear-gradient(118deg,rgba(255,255,255,.55),transparent 38%),radial-gradient(circle at 72% 28%,rgba(80,80,90,.16),transparent 42%),linear-gradient(62deg,transparent 55%,rgba(90,90,100,.14) 57%,transparent 60%)'},dk:{c:'#4a4a52',img:'linear-gradient(118deg,rgba(255,255,255,.14),transparent 40%),radial-gradient(circle at 30% 70%,rgba(0,0,0,.3),transparent 45%),linear-gradient(62deg,transparent 52%,rgba(255,255,255,.09) 54%,transparent 57%)'}}},
 {id:'stone',name:'Stone',lt:'#d9d6cf',dk:'#7a766e',tex:{lt:{c:'#d9d6cf',img:'radial-gradient(circle at 20% 30%,rgba(0,0,0,.05) 0 8%,transparent 30%),radial-gradient(circle at 80% 70%,rgba(0,0,0,.06) 0 6%,transparent 26%)'},dk:{c:'#7a766e',img:'radial-gradient(circle at 70% 25%,rgba(255,255,255,.08) 0 8%,transparent 30%),radial-gradient(circle at 25% 75%,rgba(0,0,0,.12) 0 6%,transparent 26%)'}}},
 {id:'metal',name:'Metal',lt:'#c9ced4',dk:'#6b7380',tex:{lt:{c:'#c9ced4',img:'repeating-linear-gradient(90deg,rgba(255,255,255,.18) 0 1px,transparent 1px 3px),linear-gradient(135deg,rgba(255,255,255,.3),transparent 50%)'},dk:{c:'#6b7380',img:'repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 1px,transparent 1px 3px),linear-gradient(135deg,rgba(255,255,255,.14),transparent 50%)'}}},
 {id:'glass',name:'Glass',lt:'#bcd3e4',dk:'#3a5a78',tex:{lt:{c:'#bcd3e4',img:'linear-gradient(135deg,rgba(255,255,255,.55),rgba(255,255,255,.05) 55%)'},dk:{c:'#3a5a78',img:'linear-gradient(135deg,rgba(255,255,255,.3),rgba(255,255,255,0) 55%)'}}},
 {id:'neon',name:'Neon',lt:'#1c2233',dk:'#0b0f1a',tex:{lt:{c:'#1c2233',img:'linear-gradient(rgba(0,255,230,.12),rgba(0,255,230,.12)) inset'},dk:{c:'#0b0f1a',img:'none'}},ring:'#27e6d3'},
 {id:'newspaper',name:'Newspaper',lt:'#e9e7e0',dk:'#a9a69c',tex:{lt:{c:'#e9e7e0',img:'radial-gradient(rgba(0,0,0,.07) 1px,transparent 1.4px) 0 0/5px 5px'},dk:{c:'#a9a69c',img:'radial-gradient(rgba(0,0,0,.12) 1px,transparent 1.4px) 0 0/5px 5px'}}},
 {id:'parchment',name:'Parchment',lt:'#efe3c4',dk:'#b9a273',tex:{lt:{c:'#efe3c4',img:'radial-gradient(ellipse at 40% 40%,rgba(160,120,50,.12),transparent 70%)'},dk:{c:'#b9a273',img:'radial-gradient(ellipse at 60% 60%,rgba(90,60,10,.18),transparent 70%)'}}},
 {id:'obsidian',name:'Obsidian',lt:'#b7b7bc',dk:'#3b3b42'},{id:'classic',name:'Classic',lt:'#ecd9b6',dk:'#a9794a'},{id:'ice',name:'Ice',lt:'#dbe5ef',dk:'#6f8cab'},
 {id:'emerald',name:'Emerald',lt:'#e7ecd3',dk:'#6a8f5c'},{id:'royal',name:'Royal',lt:'#d9d0ea',dk:'#6a5a99'},{id:'midnight',name:'Midnight',lt:'#8a90a6',dk:'#262b3d'}];
export const PIECE_SETS=[
 {id:'cburnett',name:'Classic (Cburnett)',dir:'pieces',lic:'GPLv2+'},{id:'merida',name:'Merida',lic:'GPLv2+'},{id:'chessnut',name:'Chessnut',lic:'Apache 2.0'},
 {id:'letter',name:'Letter',lic:'AGPLv3+'},{id:'pirouetti',name:'Pirouetti',lic:'AGPLv3+'},{id:'shapes',name:'Shapes',lic:'CC BY-SA 4.0'},{id:'pixel',name:'Pixel',lic:'AGPLv3+'},
 {id:'rhosgfx',name:'Rhos',lic:'CC0'},{id:'fantasy',name:'Fantasy',lic:'MIT'},{id:'spatial',name:'Spatial',lic:'MIT'},{id:'celtic',name:'Celtic',lic:'MIT'},
 {id:'kiwen-suwi',name:'Kiwen Suwi',lic:'CC BY 4.0'},{id:'mpchess',name:'MP Chess',lic:'GPLv3+'},{id:'totoy',name:'Totoy',lic:'CC BY 4.0'},{id:'papercut',name:'Papercut',lic:'CC BY 4.0'}];
export const pieceDir=id=>{const p=PIECE_SETS.find(x=>x.id===id)||PIECE_SETS[0];return p.dir||'pieces-'+p.id;};
let injected=false;
export function injectThemes(){if(injected||typeof document==='undefined')return;injected=true;let css='';
  for(const b of BOARDS){css+=`[data-board=${b.id}]{--lt:${b.lt};--dk:${b.dk}}`;
    if(b.tex){const t=b.tex;css+=`.board[data-board=${b.id}] .sq.lt{background-color:${t.lt.c};background-image:${t.lt.img}}.board[data-board=${b.id}] .sq.dk{background-color:${t.dk.c};background-image:${t.dk.img}}`;}
    if(b.ring)css+=`.board[data-board=${b.id}]{box-shadow:0 0 0 1px ${b.ring},0 0 40px ${b.ring}55}`;}
  const st=document.createElement('style');st.id='nexus-themes';st.textContent=css;document.head.appendChild(st);}
