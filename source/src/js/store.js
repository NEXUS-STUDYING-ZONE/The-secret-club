const KEY='nexus.v1';
const def={name:'Player',elo:1200,xp:0,puzzleRating:1000,puzzlesSolved:0,streak:0,bestStreak:0,wins:0,losses:0,draws:0,games:[],solved:{},lessons:{},ladder:0,
  settings:{theme:'dark',board:'obsidian',sound:true,highlight:true,dots:true,animate:true,autoQueen:false,confirmResign:true},opening:{}, peers:{}};
let st;try{st=Object.assign(structuredClone(def),JSON.parse(localStorage.getItem(KEY)||'{}'));st.settings=Object.assign({},def.settings,st.settings);}catch(e){st=structuredClone(def);}
const subs=new Set();
export const store={get:()=>st,save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}subs.forEach(f=>f(st));},on(f){subs.add(f);return()=>subs.delete(f);},
  reset(){st=structuredClone(def);this.save();},export(){return JSON.stringify(st);},import(j){st=Object.assign(structuredClone(def),JSON.parse(j));this.save();}};
export const LEVELS=[[0,'Novice'],[1000,'Club'],[1300,'Advanced'],[1600,'Expert'],[1900,'Master'],[2200,'Grandmaster']];
export const rankOf=e=>{let r=LEVELS[0][1];for(const [m,n] of LEVELS)if(e>=m)r=n;return r;};
export const xpLevel=xp=>Math.floor(Math.sqrt(xp/50))+1;
export function eloUpdate(r,opp,score,k=32){const e=1/(1+Math.pow(10,(opp-r)/400));return Math.round(k*(score-e));}
