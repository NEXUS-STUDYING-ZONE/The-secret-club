import {store} from './store.js';
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export function h(html){const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild;}
const S=(p,extra='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
export const I={
 home:S('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
 chess:S('<path d="M8 21h9M9 21c0-4 2-5 2-8-2-1-4-3-4-6 0-3 3-5 6-5 0 3 3 3 3 8s-3 6-3 11"/>'),
 online:S('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14c3 0 5 1.8 5 5"/>'),
 analysis:S('<path d="M5 21V10M12 21V4M19 21v-8"/>'),
 academy:S('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/>'),
 trophy:S('<path d="M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 14v4M8 21h8M9 18h6"/>'),
 puzzle:S('<path d="M10 3h4v3a2 2 0 104 0h3v5h-3a2 2 0 100 4h3v5h-5v-3a2 2 0 10-4 0v3H4v-5h3a2 2 0 100-4H4V6h6z"/>'),
 profile:S('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>'),
 settings:S('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
 more:S('<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>'),
 bolt:S('<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor" fill-opacity=".85"/>'),
 users:S('<circle cx="9" cy="8" r="3.5" fill="currentColor" fill-opacity=".8"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6z" fill="currentColor" fill-opacity=".8"/><circle cx="17.5" cy="9" r="2.5" fill="currentColor" fill-opacity=".8"/><path d="M17 14c3 0 5 1.8 5 5h-4.5" fill="currentColor" fill-opacity=".8"/>'),
 bot:S('<rect x="4" y="7" width="16" height="12" rx="4" fill="currentColor" fill-opacity=".85"/><circle cx="9" cy="13" r="1.6" fill="#000"/><circle cx="15" cy="13" r="1.6" fill="#000"/><path d="M12 7V4M10 4h4"/>'),
 palette:S('<path d="M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2s0-2 1.5-2h2a3 3 0 003-3c0-6-4-11-8-11z" fill="currentColor" fill-opacity=".85"/><circle cx="8" cy="10" r="1.2" fill="#000"/><circle cx="12" cy="7.5" r="1.2" fill="#000"/><circle cx="16" cy="10" r="1.2" fill="#000"/>'),
 arrow:S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
 chart:S('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
 hist:S('<path d="M3 12a9 9 0 109-9 9 9 0 00-7 3.5"/><path d="M3 4v4h4M12 8v5l3 2"/>'),
 flip:S('<path d="M7 4v14M3 14l4 4 4-4M17 20V6M13 10l4-4 4 4"/>'),
 undo:S('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'),
 flag:S('<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>'),
 bulb:S('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z"/>'),
 x:S('<path d="M6 6l12 12M18 6L6 18"/>'),
 draw:S('<path d="M5 9h14M5 15h14"/>'),
 star:S('<path d="M12 2l3 6.5 7 .9-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.9z" fill="currentColor"/>'),
 link:S('<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'),
};
export function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('on'),2400);}
export function modal(html,{onClose}={}){const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="card mbox">${html}</div>`;const close=()=>{m.hidden=true;m.innerHTML='';onClose&&onClose();};m.onclick=e=>{if(e.target===m&&!m.dataset.lock)close();};delete m.dataset.lock;return {el:m.firstElementChild,close,lock(){m.dataset.lock=1;}};}
const PIECE_FOR={pip:'bp',nova:'bn',sable:'bb',vesper:'br',onyx:'bq',cipher:'wn',warden:'wr',prime:'bk'};
export function botAvatar(b,sz){const p=PIECE_FOR[b.id]||'bp';return `<div class="av" style="${sz?`width:${sz}px;height:${sz}px;border-radius:50%;flex:none;`:'width:100%;height:100%;border-radius:50%;'}background:radial-gradient(circle at 50% 35%,hsl(${b.hue} 45% 28%),#050505 75%)"><img src="assets/pieces/${p}.svg" alt="" style="width:78%;height:78%;margin:auto;filter:drop-shadow(0 2px 4px #000)"></div>`;}
export const youAvatar=`<svg viewBox="0 0 100 100"><defs><radialGradient id="ag" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#3a3a40"/><stop offset="1" stop-color="#050506"/></radialGradient></defs><rect width="100" height="100" fill="url(#ag)"/><path d="M50 10c-18 0-30 14-30 34 0 8 2 14 6 18l-14 28h76L74 62c4-4 6-10 6-18C80 24 68 10 50 10z" fill="#0a0a0c" stroke="#555" stroke-width="1.2"/><path d="M50 22c-12 0-20 9-20 22 0 9 5 15 12 18h16c7-3 12-9 12-18 0-13-8-22-20-22z" fill="#030304"/><ellipse cx="42" cy="44" rx="4" ry="2.2" fill="#e8e8ee"/><ellipse cx="58" cy="44" rx="4" ry="2.2" fill="#e8e8ee"/></svg>`;
export const trophySvg=`<svg viewBox="0 0 120 150" width="100%"><defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#8a6a25"/><stop offset=".35" stop-color="#f4d889"/><stop offset=".7" stop-color="#c79a3a"/><stop offset="1" stop-color="#6e5018"/></linearGradient></defs><path d="M32 18h56v30c0 22-12 36-28 36S32 70 32 48z" fill="url(#tg)"/><path d="M32 26H14c0 22 8 32 22 36M88 26h18c0 22-8 32-22 36" fill="none" stroke="url(#tg)" stroke-width="6"/><rect x="54" y="82" width="12" height="22" fill="url(#tg)"/><path d="M40 104h40l6 12H34z" fill="url(#tg)"/><rect x="26" y="118" width="68" height="10" rx="2" fill="#1c1c20" stroke="#555"/><rect x="20" y="128" width="80" height="12" rx="2" fill="#26262b" stroke="#555"/><path d="M46 30c0 14 4 28 14 38" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none"/></svg>`;
export function rankBadge(label){return `<svg viewBox="0 0 130 130" width="100%"><defs><linearGradient id="rg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f7e3a1"/><stop offset=".5" stop-color="#b98c35"/><stop offset="1" stop-color="#5d4515"/></linearGradient></defs><g fill="none" stroke="url(#rg)" stroke-width="5" stroke-linecap="round"><path d="M30 105C10 85 8 50 28 28"/><path d="M100 105C120 85 122 50 102 28"/></g><g fill="#c79a3a">${[0,1,2,3,4].map(i=>`<ellipse cx="${14+i*1.5}" cy="${84-i*14}" rx="3" ry="6" transform="rotate(${-40+i*8} ${14+i*1.5} ${84-i*14})"/><ellipse cx="${116-i*1.5}" cy="${84-i*14}" rx="3" ry="6" transform="rotate(${40-i*8} ${116-i*1.5} ${84-i*14})"/>`).join('')}</g><circle cx="65" cy="60" r="34" fill="#0b0b0d" stroke="url(#rg)" stroke-width="3"/><path d="M45 72l-3-20 10 8 13-16 13 16 10-8-3 20z" fill="url(#rg)"/><path d="M15 100h100l-8 16H23z" fill="url(#rg)"/><text x="65" y="112" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="13" fill="#2a1d05">${label}</text></svg>`;}
export const fmtTime=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
export const ago=t=>{const s=(Date.now()-t)/1000;if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';return Math.floor(s/86400)+' d ago';};
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// ---- extended icon set (single stroke style, consistent with the rest) ----
Object.assign(I,{
 eye:S('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
 list:S('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor"/><circle cx="3.5" cy="12" r="1" fill="currentColor"/><circle cx="3.5" cy="18" r="1" fill="currentColor"/>'),
 cpu:S('<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>'),
 search:S('<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>'),
 save:S('<path d="M5 3h11l4 4v14H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>'),
 download:S('<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>'),
 upload:S('<path d="M12 15V3M7 8l5-5 5 5M4 20h16"/>'),
 redo:S('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>'),
 first:S('<path d="M6 5v14M19 5L9 12l10 7z"/>'),prev:S('<path d="M18 5L8 12l10 7z"/>'),next:S('<path d="M6 5l10 7-10 7z"/>'),last:S('<path d="M18 5v14M5 5l10 7-10 7z"/>'),
 play:S('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'),
 bell:S('<path d="M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 004 0"/>'),
 volume:S('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>'),
 mute:S('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M16 9l5 6M21 9l-5 6"/>'),
 panel:S('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>'),
 chevL:S('<path d="M15 6l-6 6 6 6"/>'),chevR:S('<path d="M9 6l6 6-6 6"/>'),chevD:S('<path d="M6 9l6 6 6-6"/>'),
 crown:S('<path d="M3 18l-1-10 6 5 4-8 4 8 6-5-1 10z"/><path d="M4 21h16"/>'),
 shield:S('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'),
 target:S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
 sparkle:S('<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'),
 swords:S('<path d="M4 4l9 9M7 3L3 7M20 4l-9 9M17 3l4 4M9 15l-4 4M15 15l4 4"/>'),
 globe:S('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
 medal:S('<circle cx="12" cy="15" r="5"/><path d="M8.5 2l3.5 7M15.5 2L12 9"/>'),
 book:S('<path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6"/>'),
 sun:S('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>'),
 moon:S('<path d="M20 14A8 8 0 0110 4a8 8 0 1010 10z"/>'),
 menu:S('<path d="M4 6h16M4 12h16M4 18h16"/>'),
 check:S('<path d="M5 12l5 5 9-10"/>'),
 info:S('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
 trash:S('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
});
