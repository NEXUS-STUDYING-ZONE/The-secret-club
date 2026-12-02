const KEY='nexus.v1';
const def={name:'Player',elo:1200,xp:0,puzzleRating:1000,puzzlesSolved:0,streak:0,bestStreak:0,wins:0,losses:0,draws:0,games:[],solved:{},lessons:{},ladder:0,
  ratingHist:[],ach:{},saved:[],brilliants:0,rep:{},custom:[],coach:{lang:'ar',voice:true,rate:.9,auto:true},vision:{best:0},rush:{best3:0,best5:0,bestS:0},
  settings:{theme:'dark',board:'obsidian',pieces:'cburnett',sound:true,highlight:true,dots:true,animate:true,autoQueen:false,confirmResign:true,coords:true,
    anim:'smooth',animSpeed:1,hlIntensity:1,effects:true,sidebar:'expanded',threatMode:'all',
    vol:{master:.8,move:1,alert:1,result:1,ui:1}},
  engine:{id:'stockfish',depth:14,movetime:1200,multipv:3,hash:32,threads:1},
  opening:{}, peers:{}};
let st;
try{const raw=JSON.parse(localStorage.getItem(KEY)||'{}');st=Object.assign(structuredClone(def),raw);
  st.settings=Object.assign({},def.settings,raw.settings||{});st.settings.vol=Object.assign({},def.settings.vol,(raw.settings||{}).vol||{});st.engine=Object.assign({},def.engine,raw.engine||{});st.coach=Object.assign({},def.coach,raw.coach||{});st.vision=Object.assign({},def.vision,raw.vision||{});st.rush=Object.assign({},def.rush,raw.rush||{});}catch(e){st=structuredClone(def);}
const subs=new Set();
export const store={get:()=>st,save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}subs.forEach(f=>f(st));},on(f){subs.add(f);return()=>subs.delete(f);},
  reset(){st=structuredClone(def);this.save();},export(){return JSON.stringify(st);},import(j){const raw=JSON.parse(j);st=Object.assign(structuredClone(def),raw);st.settings=Object.assign({},def.settings,raw.settings||{});this.save();}};
export const LEVELS=[[0,'Novice'],[1000,'Club'],[1300,'Advanced'],[1600,'Expert'],[1900,'Master'],[2200,'Grandmaster']];
export const rankOf=e=>{let r=LEVELS[0][1];for(const [m,n] of LEVELS)if(e>=m)r=n;return r;};
export const xpLevel=xp=>Math.floor(Math.sqrt(xp/50))+1;
export function eloUpdate(r,opp,score,k=32){const e=1/(1+Math.pow(10,(opp-r)/400));return Math.round(k*(score-e));}
import {pieceDir,injectThemes} from './themes.js';
injectThemes();
export const pieceUrl=(c,t)=>`assets/${pieceDir(store.get().settings.pieces)}/${c}${t}.svg`;
