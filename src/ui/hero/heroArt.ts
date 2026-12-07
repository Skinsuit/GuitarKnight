// The four heroes who joined the knight in Lance I (the rock star, the civilian pilot, the naval aviator
// and the Roman legionary), drawn as SVG markup: a paper doll in the knight's 240 × 240 frame with the
// same five slots, one layer after another from back to front. `has(slot, levels, item)` says whether a
// layer shows: on the whole hero, the slot levels that show it; drawn alone, the item it belongs to.
// The rank badge (backstage pass, pilot wings, rank devices, Roman awards) is drawn whatever he wears.
//
// Ported from the Lance hero gallery, where each hero was designed; keep the two in step. Plain strings,
// so a picture costs one innerHTML and no component tree: ui/hero/HeroView.svelte shows it. The one
// text that comes from the player, the call sign, is escaped (Ctx.cs). Not run through Prettier: one
// layer per line reads better than one attribute per line (see .prettierignore).
import { HERO_KINDS, type Profession } from '../../rewards/heroes';
import type { KnightColors as Colors, Look, Slot } from '../../rewards/knight';

/** A fill or stroke: a color, or 0 / nothing for none. */
type Paint = string | 0 | undefined;
interface GuitarParts {
  neck?: string;
  head?: string;
  fill?: string;
  edge?: string;
  inner?: string;
  top?: string;
  guard?: string;
  over?: string;
}
/** What a hero's drawing gets. */
interface Ctx {
  C: Colors;
  L: Look;
  /** Rank index, 0–8. */
  R: number;
  /** Drawing one item alone (cropped to it by HeroView). */
  only?: { slot: Slot; level: number };
  /** The hero himself (skin, face, clothes no item covers), not one item. */
  whole: boolean;
  /** The full picture: stage lights, fireworks and the carrier deck only show here. */
  full: boolean;
  /** Drawn as a silhouette (no glows). */
  sil: boolean;
  /** Prefix for this picture's pattern and gradient ids. */
  uid: string;
  /** The call sign, escaped for markup. */
  cs: string;
  has: (slot: Slot, levels: number[], item: number) => boolean;
}

const at=(s?:Paint,w?:number,x?:string)=>(s?` stroke="${s}" stroke-width="${w||1}"`:'')+(x?' '+x:'');
const p=(d:string,f?:Paint,s?:Paint,w?:number,x?:string)=>`<path d="${d}" fill="${f||'none'}"${at(s,w,x)}/>`;
const r=(x:number,y:number,w:number,h:number,rx:number,f:string,s?:Paint,sw?:number,ex?:string)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx||0}" fill="${f}"${at(s,sw,ex)}/>`;
const c=(x:number,y:number,rr:number,f?:Paint,s?:Paint,sw?:number,ex?:string)=>`<circle cx="${x}" cy="${y}" r="${rr}" fill="${f||'none'}"${at(s,sw,ex)}/>`;
const e=(x:number,y:number,rx:number,ry:number,f?:Paint,s?:Paint,sw?:number,ex?:string)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f||'none'}"${at(s,sw,ex)}/>`;
const ln=(d:string,s:string,w:number,x?:string)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x?' '+x:''}/>`;
const g=(t:string,inner:string,x?:string)=>`<g transform="${t}"${x?' '+x:''}>${inner}</g>`;
const tx=(x:number,y:number,s:number,f:string,t:string,ex?:string)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="Fredoka,Nunito Sans,system-ui,sans-serif" font-weight="700"${ex?' '+ex:''}>${t}</text>`;
const hx=(s:string)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const mix=(a:string,b:string,t:number)=>'#'+hx(a).map((v,i)=>Math.round(v+(hx(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
const dk=(a:string,t=.3)=>mix(a,'#000000',t), lt=(a:string,t=.3)=>mix(a,'#ffffff',t);
const starD=(cx:number,cy:number,R:number,q=.45)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?R*q:R;d+=(i?'L':'M')+(cx+rr*Math.cos(a)).toFixed(1)+' '+(cy+rr*Math.sin(a)).toFixed(1)+' ';}return d+'Z';};
const burst=(cx:number,cy:number,R:number,col:string)=>{let d='';for(let i=0;i<12;i++){const a=i*Math.PI/6;d+=`M${(cx+R*.35*Math.cos(a)).toFixed(1)} ${(cy+R*.35*Math.sin(a)).toFixed(1)} L${(cx+R*Math.cos(a)).toFixed(1)} ${(cy+R*Math.sin(a)).toFixed(1)} `;}return ln(d,col,1.6)+c(cx,cy,R*.2,'#fff');};

// ---------- fixed colors ----------
const INK='#2b1d14',GOLD='#f2c14e',GOLD_D='#b8860b',SILVER='#dde3ea',SILVER_D='#8d97a3',WHITE='#f4f6f8',GLASS='#9fd3ef',GLASS_D='#5b8fb0',TIRE='#1d1d22';
const BOLT='M2 -10 L-5 1 L0 1 L-3 10 L6 -2 L1 -2 L4 -10 Z';
const WINGD='M0 -2 C-6 -6 -14 -7 -21 -5 C-15 -3 -12 -2 -7 -1 C-12 0 -15 1 -18 3 C-11 3 -6 2 0 2 C6 2 11 3 18 3 C15 1 12 0 7 -1 C12 -2 15 -3 21 -5 C14 -7 6 -6 0 -2 Z';
const wings=(x:number,y:number,s:number,col:string,disc?:string)=>g(`translate(${x} ${y}) scale(${s})`,p(WINGD,col,dk(col,.4),.8)+ln('M-17 -4 L-8 -1.5 M17 -4 L8 -1.5 M-14 1.5 L-6 1 M14 1.5 L6 1',dk(col,.35),.6)+c(0,0,4,disc||col,dk(col,.4),.8));

// ---------- the shared body (the knight's frame) ----------
const HAIR_D='M74 66 Q70 36 100 35 Q130 36 126 66 L121 55 Q113 44 100 47 Q88 44 79 55 Z';
const EYES=c(91,63,3,INK)+c(109,63,3,INK)+c(92,62,1,'#fff')+c(110,62,1,'#fff');
const CHEEKS=c(85,71,4,'#ff8a80',0,0,'opacity=".35"')+c(115,71,4,'#ff8a80',0,0,'opacity=".35"');
const MOUTH=ln('M93 73 Q100 79 107 73',INK,2);
const torsoD=(H:number,w=0)=>{const k=(H-90)/72*6;return `M${78-w} 90 Q100 84 ${122+w} 90 L${(122+k+w).toFixed(1)} ${H} Q100 ${H+6} ${(78-k-w).toFixed(1)} ${H} Z`;};
const B={
  shadow:(x=100,rx=42)=>e(x,229,rx,7,'#0000002e'),
  head:(C:Colors)=>r(93,80,14,14,0,C.skin)+c(100,62,25,C.skin),
  face:(eyes=true,mouth=true)=>(eyes?EYES+CHEEKS:'')+(mouth?MOUTH:''),
  hair:(C:Colors)=>p(HAIR_D,C.hair)+ln('M86 40 q4 -8 10 -4 q2 -6 8 -2',C.hair,4),
  legs:(col:string)=>r(84,150,14,68,5,col)+r(102,150,14,68,5,col),
  arms:(col:string)=>ln('M80 96 L68 142 M120 96 L132 142',col,14),
  short:(col:string)=>ln('M80 96 L76 113 M120 96 L124 113',col,15.5),
  hands:(C:Colors)=>c(67,148,7.5,C.skin)+c(133,148,7.5,C.skin),
  boots:(col:string,edge:string)=>p('M82 200 h17 v20 q6 1 6 6 v2 h-24 Z',col,edge,1.2)+p('M101 200 h17 v28 h-24 v-2 q0 -5 7 -6 Z',col,edge,1.2),
};
const sling=(h:Ctx,inner:string)=>h.only?inner:g('translate(54 180) rotate(34)',inner);
const STR=(y1:number,y2:number,col='#f4ecd8')=>ln(`M-2 ${y1} L-2 ${y2} M2 ${y1} L2 ${y2}`,col,.8);
const AC='M0 -36 C14 -36 18 -28 16 -18 C14 -10 26 -4 26 12 C26 28 14 34 0 34 C-14 34 -26 28 -26 12 C-26 -4 -14 -10 -16 -18 C-18 -28 -14 -36 0 -36 Z';
const acoustic=(o:GuitarParts)=>r(-3.5,-124,7,104,2,o.neck||'#6b4226')+p('M-6 -140 h12 l-1 18 h-10 Z',o.head||'#4a2e18')+p(AC,o.fill||'#d9a35b',o.edge||'#8b5a2b',2.5)+(o.inner||'')+c(0,-6,7,INK,o.edge||'#8b5a2b',1.5)+r(-8,10,16,3.5,1,'#3a2414')+STR(12,-136)+(o.top||'');
const EL='M-6 -26 Q-10 -40 -20 -38 Q-27 -30 -18 -16 Q-30 -8 -28 12 Q-26 32 0 32 Q26 32 28 12 Q30 -6 19 -14 Q25 -28 18 -36 Q10 -41 6 -26 Z';
const electric=(o:GuitarParts&{body:string})=>r(-3,-128,6,104,2,o.neck||'#e2c48c')+ln('M-3 -116 h6 M-3 -104 h6 M-3 -92 h6 M-3 -80 h6 M-3 -68 h6 M-3 -56 h6','#9b7b4a',.6)+p('M-4 -128 L-7 -152 Q-1 -158 5 -152 L4 -128 Z',o.head||o.body,dk(o.head||o.body,.35),1)+p(EL,o.body,o.edge||'#00000066',2)+(o.inner||'')+p('M-15 -14 Q-21 2 -15 20 L7 20 Q13 4 6 -12 Z',o.guard||'#f4f1ea')+(o.over||'')+r(-7,-8,14,4,1,'#1c1c1c')+r(-7,4,14,4,1,'#1c1c1c')+r(-8,16,16,3,1,'#9aa3ad')+c(16,12,2.4,'#e6e6e6')+c(20,5,2.4,'#e6e6e6')+STR(18,-150,'#f7f7f7');
const toyGuitar=(body:string,neck:string,btn:string[])=>r(-3.5,-112,7,86,2,neck)+r(-6,-124,12,14,3,neck)+p('M0 -30 C16 -30 20 -20 18 -12 C24 -6 24 22 0 26 C-24 22 -24 -6 -18 -12 C-20 -20 -16 -30 0 -30 Z',body,dk(body,.35),2)+c(0,-2,6,dk(body,.45))+p(starD(-10,12,4),'#fff')+c(0,-92,2.2,btn[0])+c(0,-78,2.2,btn[1])+c(0,-64,2.2,btn[2])+c(0,-50,2.2,btn[3])+STR(14,-120,'#ffffff');
const scaled=(s:number,inner:string)=>g(`scale(${s})`,inner);

// ---------- horses, used by the Roman rides ----------
const horse=(x:number,y:number,s:number,col:string,mane:string,extra='')=>{const d=dk(col,.2);return g(`translate(${x} ${y}) scale(${s})`,
  ln('M-38 -6 Q-52 4 -46 28',mane,7)+r(-30,8,9,36,3,d)+r(14,10,9,34,3,d)+r(-18,10,9,34,3,col)+r(26,8,9,36,3,col)+ln('M-30 42 h9 M-18 42 h9 M14 42 h9 M26 42 h9',INK,4)+
  e(0,0,40,22,col)+ln('M24 -8 Q32 -30 40 -44',col,20)+ln('M20 -14 Q28 -36 36 -50',mane,6)+
  p('M34 -50 Q42 -60 52 -52 L64 -30 Q64 -22 56 -22 Q48 -24 40 -36 Z',col,d,1.2)+p('M38 -52 l2 -10 l6 9 Z',col,d,1)+c(46,-44,2.2,INK)+c(60,-26,1.4,d)+extra);};

// ---------- ROCK STAR ----------
function drawRock(h:Ctx):string{
  const {C,L,R,has,whole}=h,u=h.uid; let s='';
  const DEN='#4a78b0',DEN_D='#2f5584',BLK='#2a2a30',BLK_D='#121216';
  const body=h.only?(h.only.slot==='body'?h.only.level:-1):L.body;
  const tee=mix(C.livery,'#b9b2a6',.45);
  if(whole) s+=B.shadow();
  // back of the stage: banner, lights, fireworks
  if(has('hands',[4,5],4)) s+=r(6,38,52,4,1,'#8a8a94')+r(9,42,46,180,2,C.livery,GOLD,2)+g('translate(32 96) scale(2.6)',p(BOLT,GOLD,GOLD_D,.6))+p(starD(19,58,4.5),'#fff')+p(starD(45,58,4.5),'#fff')+p(starD(32,148,5.5),'#fff')+r(4,222,56,5,2,'#6b6b76');
  if(has('guitar',[4,5],4)){
    if(h.full) s+=p('M58 14 L74 12 L142 228 L56 228 Z','#fff6c8',0,0,'opacity=".13"')+p('M168 12 L184 14 L146 228 L60 228 Z','#ffd0f0',0,0,'opacity=".11"')+g('rotate(-28 66 8)',r(57,0,18,14,3,'#2b2b33','#111',1)+e(66,14,8,3,'#fff6c8'))+g('rotate(28 176 8)',r(167,0,18,14,3,'#2b2b33','#111',1)+e(176,14,8,3,'#ffd0f0'));
  }
  if(has('guitar',[5],5)&&h.full) s+=`<g class="spark">${burst(26,22,15,GOLD)+burst(212,26,17,'#ff7bb5')+burst(124,12,9,'#7ee0ff')}</g>`;
  // ride: van, motorbike, tour bus, private jet
  if(has('ride',[2],2)) s+=p('M134 206 V160 Q134 132 150 124 L162 118 H234 Q242 118 242 126 V206 Z',C.cape,'#00000040',1.2)+p('M150 124 L162 118 H234 Q242 118 242 126 V160 H136 Q138 134 150 124 Z','#f3efe6')+p('M140 156 Q142 136 152 128 L164 124 V156 Z',GLASS,GLASS_D,1)+r(170,128,24,24,3,GLASS,GLASS_D,1)+r(200,128,24,24,3,GLASS,GLASS_D,1)+p('M200 128 h9 q-3 12 0 24 h-9 Z',C.livery)+p('M224 128 h-9 q3 12 0 24 h9 Z',C.livery)+r(134,162,108,4,0,'#ffffff77')+ln('M166 160 V204','#00000040',1.2)+c(140,182,5,'#fff6c8','#999',1)+r(130,196,24,6,2,'#c9c9c9')+e(228,190,6,4,'#9a5b2a')+e(232,186,3,2,'#9a5b2a')+c(162,208,13,TIRE)+c(162,208,6,'#c9c9c9')+c(220,208,13,TIRE)+c(220,208,6,'#c9c9c9')+p(starD(184,182,5),'#ffd166');
  if(has('ride',[3],3)) s+=c(152,206,17,TIRE)+c(152,206,10,'#3b3b44')+c(152,206,3,'#ccc')+c(222,206,17,TIRE)+c(222,206,10,'#3b3b44')+c(222,206,3,'#ccc')+ln('M152 206 L164 154','#c9c9c9',4)+ln('M170 166 L206 172 L222 206 M182 194 L206 172 M172 168 L182 194','#9aa3ad',4)+r(176,178,26,20,4,'#6b7280','#3b3f47',1)+ln('M180 184 h18 M180 190 h18','#3b3f47',1)+ln('M188 202 L238 196','#d9dee5',4)+p('M166 160 Q186 146 208 160 L206 172 Q186 166 170 172 Z',C.livery,'#00000055',1)+p('M206 160 Q218 156 230 164 L228 172 L206 170 Z',TIRE)+ln('M164 156 L156 134 M148 132 L166 138','#c9c9c9',3)+c(158,152,6,'#fff6c8','#888',1.5)+p('M206 196 Q222 184 236 192','none','#3b3b44',3);
  if(has('ride',[4],4)) s+=r(128,70,124,140,12,'#f3efe6','#00000040',1.2)+r(128,150,124,14,0,C.livery)+[150,176,202,228].map(x=>p(starD(x,157,4.5),'#ffd166')).join('')+r(132,88,30,42,4,'#2b3346')+[168,196,224].map(x=>r(x,92,22,26,3,'#2b3346')).join('')+r(136,134,16,64,2,'#d9dee5','#9aa3ad',1)+r(134,74,44,10,2,'#111')+tx(156,81.8,7,'#ffb703','ON TOUR')+r(128,196,124,8,0,'#9aa3ad')+c(160,210,14,TIRE)+c(160,210,6,'#c9c9c9')+c(228,210,14,TIRE)+c(228,210,6,'#c9c9c9')+c(136,186,4,'#fff6c8','#999',1);
  if(has('ride',[5],5)) s+=p('M224 142 L236 90 L250 90 L248 142 Z','#e9edf2','#9aa3ad',1.2)+r(224,86,32,6,2,'#e9edf2','#9aa3ad',1)+p('M231 124 L240 96 L246 96 L239 124 Z',C.livery)+p('M130 166 Q134 146 160 142 L236 140 Q252 144 252 158 L242 176 L158 180 Q134 180 130 166 Z',WHITE,'#9aa3ad',1.5)+p('M140 154 Q146 147 156 146 L157 153 Z','#2b3346')+[168,180,192,204,216].map(x=>e(x,155,2.6,3.6,'#2b3346')).join('')+ln('M134 166 L248 162',GOLD,2.5)+r(204,128,34,14,7,'#d9dee5','#9aa3ad',1)+ln('M216 140 v4','#9aa3ad',3)+p('M178 172 L214 198 L228 198 L210 172 Z','#d9dee5','#9aa3ad',1)+ln('M146 178 V220','#555',2.5)+c(146,222,4.5,TIRE)+ln('M202 180 V218','#555',3)+c(202,221,6,TIRE)+p('M152 222 L240 222 L246 230 L146 230 Z','#c1121f');
  // the amp: a practice amp, then a full stack
  if(has('guitar',[1,2],1)) s+=r(14,190,40,36,4,'#26262b','#0d0d0f',1.5)+r(17,192,34,6,1,'#cfcfcf')+c(23,195,1.5,'#222')+c(30,195,1.5,'#222')+c(37,195,1.5,'#222')+r(18,201,32,22,2,'#3b3b44')+ln('M20 205 h28 M20 210 h28 M20 215 h28 M20 220 h28','#2b2b33',.8)+r(30,212,8,3,1,GOLD)+p('M26 190 v-5 h16 v5','none','#111',2.5);
  if(has('guitar',[3,4,5],3)) s+=[[146,38],[186,40]].map(([y,hh])=>r(8,y,52,hh,3,'#26262b','#0d0d0f',1.5)+r(12,y+4,44,hh-8,2,'#3b3b44')+c(24,y+hh/2-7,6,'#2f2f37')+c(44,y+hh/2-7,6,'#2f2f37')+c(24,y+hh/2+7,6,'#2f2f37')+c(44,y+hh/2+7,6,'#2f2f37')+r(28,y+hh-9,12,3,1,GOLD)).join('')+r(10,128,48,17,3,'#26262b','#0d0d0f',1.5)+r(13,131,42,6,1,GOLD)+[18,25,32,39,46].map(x=>c(x,134,1.4,'#222')).join('')+c(51,140,2,'#ff4d4d');
  // long coat: the tails behind him
  if(has('body',[4],4)) s+=p('M74 96 L62 206 Q100 213 138 206 L126 96 Z',dk(C.cape,.15));
  // guitar slung across his back
  if(has('guitar',[0,1],0)) s+=sling(h,acoustic({fill:'#c98b4b',edge:'#7a4f24',inner:r(-24,6,14,6,1,'#c0c6cc','#8a9199',.5,'transform="rotate(-24 -17 9)"')+p(starD(12,-20,6),C.livery)+ln('M-20 22 l7 -6 l-1 6 l6 -5','#5a3a1a',1.2)}));
  if(has('guitar',[2,3],2)) s+=sling(h,electric({body:C.livery}));
  if(has('guitar',[4],4)) s+=sling(h,electric({body:'#c9d3df',head:'#c9d3df',guard:'#ffffff',inner:p(EL,`url(#${u}-seq)`),over:''})+(h.only?g('translate(26 -60)',r(-8,-6,16,13,3,'#2b2b33','#111',1)+e(0,8,7,2.5,'#fff6c8')+p('M-7 10 L-16 40 L16 40 L7 10 Z','#fff6c8',0,0,'opacity=".3"')):''));
  if(has('guitar',[5],5)) s+=sling(h,r(-3,-128,6,110,2,'#2b1d14')+p('M-4 -128 L-10 -156 L0 -150 L10 -156 L4 -128 Z',GOLD,GOLD_D,1)+p('M-4 -26 L-32 30 L-18 36 L0 4 L18 36 L32 30 L4 -26 Z',GOLD,GOLD_D,2)+p('M-3 -18 L-24 26 L-19 28 L0 -4 L19 28 L24 26 L3 -18 Z',C.livery)+r(-7,-10,14,4,1,'#1c1c1c')+r(-7,0,14,4,1,'#1c1c1c')+p(starD(0,14,5),'#fff')+STR(12,-150,'#ffffff')+(h.only?burst(26,-40,12,'#ff7bb5'):''));
  // legs: jeans, black from the leather jacket on
  if(whole){ s+=B.legs(body>=3?BLK:DEN); if(body===0) s+=r(86,182,10,3,1.5,C.skin)+r(104,196,8,2.5,1.2,C.skin); s+=ln('M91 156 V214 M109 156 V214','#00000022',1.2); }
  // sneakers, always
  if(has('ride',[0,1,2,3,4,5],0)) s+=p('M98 212 V222 Q98 227 93 227 H76 Q71 227 72 222 Q73 216 80 215 Q86 214 88 211 Z',WHITE,'#9aa3ad',1)+p('M102 212 V222 Q102 227 107 227 H124 Q129 227 128 222 Q127 216 120 215 Q114 214 112 211 Z',WHITE,'#9aa3ad',1)+ln('M72 224 H98 M102 224 H128','#9aa3ad',1.5)+ln('M80 220 L92 215.5 M120 220 L108 215.5',C.livery,2.5);
  if(has('ride',[1],1)) s+=p('M58 230 Q60 227 66 227 H134 Q140 227 142 230 Q140 233 134 233 H66 Q60 233 58 230 Z',C.livery,'#222',1.2)+r(70,233,8,2,1,'#888')+r(122,233,8,2,1,'#888')+c(72,236,3.5,'#f2c14e')+c(78,236,3.5,'#f2c14e')+c(122,236,3.5,'#f2c14e')+c(128,236,3.5,'#f2c14e');
  // body: tees under, jackets over
  if(has('body',[0,1],0)) s+=p(torsoD(150),tee)+e(113,129,3,2,'#5a3d2b')+r(80,114,10,10,1,'#c9b48a','#7a6a4a',.8,'transform="rotate(-8 85 119)"')+(h.only?ln('M80 96 L76 113 M120 96 L124 113',tee,15.5):'');
  if(has('body',[2,3,4,5],2)) s+=p(torsoD(150),BLK)+g('translate(100 120) scale(1.5)',p(BOLT,GOLD))+(h.only?ln('M80 96 L76 113 M120 96 L124 113',BLK,15.5):'');
  if(has('body',[1,2],1)) s+=p('M76 90 Q88 86 93 89 L92 154 Q84 155 73 152 Z',DEN,DEN_D,1.2)+p('M124 90 Q112 86 107 89 L108 154 Q116 155 127 152 Z',DEN,DEN_D,1.2)+p('M86 87 L95 104 L99 90 Z M114 87 L105 104 L101 90 Z',DEN_D)+r(79,106,11,10,1.5,DEN_D)+r(110,106,11,10,1.5,DEN_D)+ln('M74 146 L92 148 M126 146 L108 148',DEN_D,2.5)+c(90,126,1.5,'#c9c9c9')+c(90,138,1.5,'#c9c9c9');
  if(has('body',[3],3)) s+=p('M76 90 Q88 86 95 89 L94 154 Q84 155 73 152 Z',BLK,BLK_D,1.2)+p('M124 90 Q112 86 105 89 L106 154 Q116 155 127 152 Z',BLK,BLK_D,1.2)+p('M84 88 L96 116 L99 92 Z M116 88 L104 116 L101 92 Z',BLK_D)+ln('M106 96 L103 150','#c9c9c9',1.5)+ln('M76 146 H124','#111',5)+r(96,143,8,6,1,'none','#c9c9c9',1.4)+c(81,96,1.4,'#d9d9d9')+c(85,94,1.4,'#d9d9d9')+c(119,96,1.4,'#d9d9d9')+c(115,94,1.4,'#d9d9d9');
  if(has('body',[4],4)) s+=p('M76 90 Q88 86 93 89 L90 204 Q78 206 64 204 Z',C.cape,dk(C.cape),1.2)+p('M124 90 Q112 86 107 89 L110 204 Q122 206 136 204 Z',C.cape,dk(C.cape),1.2)+p('M84 88 L95 112 L99 92 Z M116 88 L105 112 L101 92 Z',dk(C.cape,.25))+g('translate(80 130) scale(.9)',p(BOLT,GOLD))+c(91,140,1.6,GOLD)+c(91,156,1.6,GOLD);
  if(has('body',[5],5)) s+=[ 'M76 90 Q88 86 93 89 L92 154 Q84 155 73 152 Z','M124 90 Q112 86 107 89 L108 154 Q116 155 127 152 Z'].map(d=>p(d,C.livery)+p(d,`url(#${u}-seq)`)+p(d,'none',GOLD,2)).join('')+p('M84 88 L95 108 L99 92 Z M116 88 L105 108 L101 92 Z',GOLD);
  // rank: the backstage pass
  if(whole&&R>=1) s+=ln('M92 90 L101 121 M108 90 L103 121',RK_ROCK[R].col,1.6)+g('translate(102 129) scale(.32)',passCard(R));
  // arms and sleeves
  if(whole){ const sl=['',DEN,DEN,BLK,dk(C.cape,.05),C.livery][body]; if(body===0) s+=B.arms(C.skin)+B.short(tee); else s+=B.arms(sl)+(body===5?ln('M80 96 L68 142 M120 96 L132 142',`url(#${u}-seq)`,14):''); }
  else if(body===1) s+=B.arms(DEN); else if(body===3) s+=B.arms(BLK); else if(body===4) s+=B.arms(C.cape); else if(body===5) s+=B.arms(C.livery)+ln('M80 96 L68 142 M120 96 L132 142',`url(#${u}-seq)`,14);
  // hands: the mic in his left (our left), picks in his right
  if(has('hands',[2,3,4],2)) s+=ln('M67 160 Q58 200 34 214 Q24 220 14 228','#1d1d22',2)+r(63.5,132,7,28,3,'#2b2b33')+c(67,126,7.5,'#c9ced6','#6b6b6b',1)+ln('M61 123 h12 M60 127 h14 M61 131 h12','#7a7f88',.7);
  if(has('hands',[5],5)) s+=ln('M67 160 Q58 200 34 214 Q24 220 14 228','#1d1d22',2)+r(63.5,132,7,28,3,GOLD,GOLD_D,1)+c(67,126,7.5,'#ffe08a',GOLD_D,1)+ln('M61 123 h12 M60 127 h14 M61 131 h12',GOLD_D,.7)+(h.sil?'':`<g class="spark">${p('M80 112 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z','#fff6c8')}</g>`);
  if(whole) s+=B.hands(C);
  if(has('hands',[1,2,3,4,5],1)) s+=g('translate(136 140)',g('rotate(-24)',p('M-5 -5 Q0 -8 5 -5 Q4 2 0 7 Q-4 2 -5 -5 Z','#ffd166','#00000055',.6))+g('rotate(4)',p('M-5 -5 Q0 -8 5 -5 Q4 2 0 7 Q-4 2 -5 -5 Z','#2ec4b6','#00000055',.6))+g('rotate(30)',p('M-5 -5 Q0 -8 5 -5 Q4 2 0 7 Q-4 2 -5 -5 Z',C.livery,'#00000055',.6)));
  if(has('hands',[3,4,5],3)) s+=r(130,214,18,13,2,'#e63946','#7a1d24',1)+c(135,218,1.6,'#fff')+c(143,218,1.6,'#fff')+r(135,222,8,3,1,'#c9c9c9')+r(152,215,18,12,2,'#2a9d8f','#155a52',1)+c(157,219,1.6,'#fff')+c(165,219,1.6,'#fff')+r(157,222,8,3,1,'#c9c9c9')+ln('M148 220 h4','#111',1.5);
  if(has('hands',[0],0)) s+=p('M24 214 Q24 228 40 228 Q56 228 56 214 Z','#4a4a55')+e(40,214,20,5,'#5a5a66','#2e2e36',1)+e(40,213,13,3,'#1d1d22')+e(36,212,3,1.4,GOLD)+e(44,211.5,3,1.4,'#d9d9d9')+e(62,227,3,1.4,GOLD);
  // head
  if(whole){ s+=B.head(C)+B.face(true,true); if(L.head<4) s+=B.hair(C); }
  if(has('head',[0,1],0)) s+=p('M74 58 Q72 28 100 28 Q128 28 126 58 Z',C.cape)+ln('M84 34 V56 M92 30 V56 M100 29 V56 M108 30 V56 M116 34 V56','#00000026',2)+r(72,50,56,10,4,dk(C.cape,.2));
  if(has('head',[2,3],2)) s+=p('M74 58 Q72 30 100 30 Q128 30 126 58 Q100 50 74 58 Z',C.livery)+[[86,40],[98,36],[110,40],[92,48],[106,47],[118,50]].map(([x,y])=>c(x,y,1.6,'#ffffffcc')).join('')+p('M124 50 l11 -5 l-2 9 Z M124 53 l8 9 l-9 0 Z',dk(C.livery,.2));
  if(has('head',[3],3)) s+=ln('M76 60 Q74 26 100 26 Q126 26 124 60','#1d1d22',5)+r(66,54,13,22,6,'#1d1d22')+r(121,54,13,22,6,'#1d1d22')+r(69,58,7,14,3,C.livery)+r(124,58,7,14,3,C.livery);
  if(has('head',[4,5],4)) s+=p('M72 68 L62 50 L76 50 L66 30 L86 38 L88 14 L102 34 L114 12 L118 36 L136 26 L128 46 L140 52 L127 64 Q124 46 100 46 Q76 46 73 64 Z',C.hair,dk(C.hair),1.5)+ln('M100 34 L104 46 M88 22 L92 40',C.livery,3);
  if(has('head',[1,2,3,4,5],1)) s+=r(80,57,17,10,4,'#15151a','#000',1)+r(103,57,17,10,4,'#15151a','#000',1)+ln('M97 61 h6','#15151a',2)+ln('M80 60 L75 58 M120 60 L125 58','#15151a',2)+ln('M83 61 l4 -2 M106 61 l4 -2','#ffffff88',1.2);
  if(has('head',[5],5)) s+=ln('M78 50 Q100 34 122 50','#1d1d22',2.5)+c(124,64,5,'#1d1d22')+ln('M124 68 Q123 81 108 81','#1d1d22',2)+e(106,81,3.4,2.5,'#333');
  return s;
}
const RK_ROCK=[{col:'#8d6e4a'},{col:'#8d99ae'},{col:'#2a9d8f'},{col:'#3a86ff'},{col:'#8338ec'},{col:'#e63946'},{col:'#fb8500'},{col:'#06aed5'},{col:'#f2c14e'}];
function passCard(R:number):string{const col=RK_ROCK[R].col;let gl='';
  if(R===1) gl=g('rotate(-40 20 28)',r(18,20,4,16,1.5,'#556')+c(20,20,4,'#556')+r(18.5,15,3,5,0,'#fff'));
  if(R===2) gl=p('M10 34 V24 L20 18 L30 24 V34 Z','#556')+ln('M14 28 h12 M14 31 h12','#fff',1);
  if(R===3) gl=r(18,20,5,10,2.5,'#556')+ln('M15 26 q5 7 11 0 M20.5 32 v3','#556',1.4);
  if(R===4) gl=p('M-5 -5 Q0 -8 5 -5 Q4 2 0 7 Q-4 2 -5 -5 Z','#556','',0,'transform="translate(20 27) scale(1.4)"');
  if(R===5) gl=g('translate(20 27) scale(.9)',p(BOLT,'#556'));
  if(R===6) gl=p(starD(20,27,8),'#556');
  if(R===7) gl=c(20,27,7,'none','#556',1.6)+e(20,27,3,7,'none','#556',1.2)+ln('M13 27 h14','#556',1.2);
  if(R===8) gl=p('M11 32 L11 21 L15.5 26 L20 18 L24.5 26 L29 21 L29 32 Z',GOLD_D);
  return r(8,10,24,30,3,'#ffffff','#00000055',1)+r(8,10,24,8,3,col)+r(8,14,24,4,0,col)+r(17,6,6,6,1.5,'#9aa3ad')+gl;}
function emblemRock(R:number):string{
  if(R===0) return p('M8 22 Q8 34 20 34 Q32 34 32 22 Z','#4a4a55')+e(20,22,15,4.5,'#5a5a66','#2e2e36',1)+e(20,21,10,2.8,'#1d1d22')+e(16,20.5,2.6,1.2,GOLD)+e(24,20,2.6,1.2,'#d9d9d9');
  return ln('M10 1 L17 10 M30 1 L23 10',RK_ROCK[R].col,2)+passCard(R);
}

// ---------- CIVILIAN PILOT ----------
function drawCivil(h:Ctx):string{
  const {C,L,R,has,whole}=h,u=h.uid; let s='';
  const OVR='#62788c',OVR_D='#465a6b',KHAKI='#c9b48c',NAVY='#1f2d4d',BRN='#7a4a26',BRN_D='#4e2f17';
  const body=h.only?(h.only.slot==='body'?h.only.level:-1):L.body;
  if(whole) s+=B.shadow();
  // ride: bicycle, glider, bush plane, cargo twin, biplane, 747
  if(has('ride',[0],0)) s+=c(158,206,17,'none','#2b2b33',3)+c(222,206,17,'none','#2b2b33',3)+ln('M158 189 V223 M141 206 H175 M222 189 V223 M205 206 H239','#9aa3ad',.8)+ln('M222 206 L192 206 L198 174 L222 206 M192 206 L170 180 L198 174 M170 180 L158 206 M168 170 L170 180',C.livery,3.2)+p('M190 170 h16 q2 3 -4 4 h-10 Z',TIRE)+ln('M168 170 L162 162 M156 164 L168 160','#888',2.5)+r(144,168,17,12,2,'#c8a165','#8b6a3a',1)+ln('M146 172 h13 M146 176 h13','#8b6a3a',.8)+c(192,206,4,'#888');
  if(has('ride',[1],1)) s+=p('M168 172 L242 116 L244 121 L172 178 Z',WHITE,'#9aa3ad',1)+p('M128 176 Q132 164 150 162 L232 166 L238 172 L232 176 L150 184 Q132 186 128 176 Z',WHITE,'#9aa3ad',1.2)+p('M140 166 Q146 154 166 156 L170 165 Z',GLASS,GLASS_D,1)+p('M222 166 L230 128 L240 128 L238 170 Z',WHITE,'#9aa3ad',1.2)+r(218,126,26,3.5,1.5,WHITE,'#9aa3ad',.8)+ln('M152 173 L230 171',C.livery,2.2)+c(176,189,5,TIRE)+tx(196,181,6,'#9aa3ad','GLIDER');
  if(has('ride',[2],2)) s+=p('M216 152 L226 120 L238 122 L240 176 Z','#f2c230','#b8901a',1.2)+p('M136 166 Q134 148 150 144 L214 150 L240 176 L228 182 L150 184 Q138 182 136 166 Z','#f2c230','#b8901a',1.2)+p('M136 166 Q134 148 150 144 L156 144 L156 184 L150 184 Q138 182 136 166 Z','#d9a400')+p('M162 150 L192 151 L192 166 L162 166 Z',GLASS,GLASS_D,1)+ln('M156 172 L232 178',C.livery,3)+p('M148 132 L238 136 L238 143 L148 140 Z','#f2c230','#b8901a',1)+ln('M172 170 L198 141','#888',2)+e(134,167,3,30,'#2b2b33',0,0,'opacity=".3"')+e(135,167,2.5,4,'#c1121f')+ln('M166 184 L166 196','#555',3)+c(166,206,16,TIRE)+c(166,206,7,'#888')+c(232,190,4,TIRE);
  if(has('ride',[3],3)) s+=p('M222 146 L230 98 L240 98 L240 146 Z',WHITE,'#9aa3ad',1.2)+p('M226 120 L232 100 L238 100 L236 120 Z',C.livery)+p('M134 172 Q134 150 152 146 L226 146 L242 140 L242 182 L150 186 Q134 186 134 172 Z',WHITE,'#9aa3ad',1.2)+r(136,166,106,6,0,C.livery)+p('M140 156 Q144 148 156 148 L157 158 Z','#2b3346')+[168,180].map(x=>r(x,152,7,7,2,'#2b3346')).join('')+r(192,150,28,30,2,'none','#9aa3ad',1.2)+tx(206,162,6,'#9aa3ad','CARGO')+p('M156 134 L242 134 L242 141 L156 141 Z','#e9edf2','#9aa3ad',1)+p('M150 140 L192 140 L194 153 L152 153 Z','#d9dee5','#9aa3ad',1)+e(149,146,3,17,'#2b2b33',0,0,'opacity=".45"')+e(149,146,2.5,3.5,'#c1121f')+ln('M146 184 V214','#555',2.5)+c(146,216,5,TIRE)+ln('M198 184 V212','#555',3)+c(198,215,6.5,TIRE);
  if(has('ride',[4],4)) s+=p('M214 160 L222 130 L238 132 L240 168 Z','#d62828','#8b1414',1.2)+ln('M222 140 L238 141 M220 150 L239 151','#fff',2)+p('M136 170 Q136 156 150 154 L224 160 L240 168 L226 174 L150 182 Q136 182 136 170 Z','#d62828','#8b1414',1.2)+ln('M158 158 L176 178 M174 158 L192 178 M190 160 L206 176','#fff',2)+e(178,155,10,4,'#2b3346')+p('M146 132 L216 134 L216 141 L146 139 Z','#d62828','#8b1414',1)+ln('M150 135 h62','#fff',1.6)+p('M148 180 L214 182 L214 189 L148 187 Z','#d62828','#8b1414',1)+ln('M160 139 L158 181 M200 140 L198 183','#2b2b33',1.5)+ln('M160 139 L198 183 M200 140 L158 181','#2b2b33',.6)+ln('M133 140 L133 200','#2b2b33',3)+e(134,170,4,6,GOLD)+e(168,204,9,10,'#d62828','#8b1414',1)+c(168,210,5,TIRE)+c(234,186,4,TIRE);
  if(has('ride',[5],5)) s+=p('M170 172 L252 204 L252 210 L176 184 Z','#e9edf2','#9aa3ad',1)+p('M118 160 Q118 132 138 118 Q150 100 176 99 L204 100 Q216 106 226 120 L262 120 L262 184 L150 184 Q120 182 118 160 Z',WHITE,'#9aa3ad',1.5)+p('M128 122 Q136 110 150 108 L150 116 Z','#2b3346')+[160,170,180,190,200].map(x=>e(x,109,2.2,3,'#2b3346')).join('')+[150,159,168,177,186,195,204,213,222,231,240].map(x=>e(x,140,2,2.8,'#2b3346')).join('')+ln('M120 152 L262 152',C.cape,3.5)+ln('M121 158 L262 158',C.livery,2.5)+r(156,186,36,16,8,'#d9dee5','#9aa3ad',1)+e(158,194,3,7,'#2b3346')+r(208,194,36,16,8,'#d9dee5','#9aa3ad',1)+e(210,202,3,7,'#2b3346')+ln('M136 184 V220','#555',3)+c(136,223,4.5,TIRE)+ln('M214 196 V216','#555',4)+c(206,221,6,TIRE)+c(220,221,6,TIRE);
  // guitar slung across his back
  if(has('guitar',[0],0)) s+=sling(h,toyGuitar('#e63946','#ffd166',['#06d6a0','#118ab2','#ef476f','#ffd166']));
  if(has('guitar',[1],1)) s+=sling(h,g('translate(0 -30)',scaled(.66,acoustic({fill:'#b5651d',edge:'#6b3410'}))));
  if(has('guitar',[2],2)) s+=sling(h,r(-3.5,-112,7,90,2,'#6b4226')+p('M-6 -126 h12 l-1 16 h-10 Z','#4a2e18')+p('M0 -30 C10 -30 12 -24 11 -12 C13 0 16 10 14 22 C12 30 6 32 0 32 C-6 32 -12 30 -14 22 C-16 10 -13 0 -11 -12 C-12 -24 -10 -30 0 -30 Z','#d9a35b','#8b5a2b',2)+c(0,-4,5,INK,'#8b5a2b',1.2)+r(-6,14,12,3,1,'#3a2414')+STR(16,-124));
  if(has('guitar',[3],3)) s+=sling(h,p('M0 -140 Q8 -140 8 -128 L10 -50 Q30 -46 30 -10 Q32 20 22 34 Q12 40 0 40 Q-12 40 -22 34 Q-32 20 -30 -10 Q-30 -46 -10 -50 L-8 -128 Q-8 -140 0 -140 Z','#1d1d22','#000',1.5)+ln('M0 -136 V36','#2e2e36',1)+r(-24,-6,4,8,1,'#c9c9c9')+r(20,-6,4,8,1,'#c9c9c9')+r(-14,4,16,10,2,C.livery,0,0,'transform="rotate(-12 -6 9)"')+c(12,18,7,'#4ea8de')+wings(12,18,.28,'#ffffff')+ln('M-2 -40 L-12 -26','#888',1)+r(-20,-28,12,16,2,'#ffb703','#b07c00',1)+tx(-14,-17,5,'#5a3a00','JFK'));
  if(has('guitar',[4],4)) s+=sling(h,electric({body:WHITE,head:WHITE,guard:'#1d1d22',inner:wings(0,24,.62,GOLD),edge:'#9aa3ad'}));
  if(has('guitar',[5],5)) s+=sling(h,acoustic({fill:`url(#${u}-burst)`,edge:GOLD,head:GOLD,inner:wings(0,18,.7,GOLD)+ln('M-24 -2 h48','none',0),top:ln('M-3.5 -112 h7 M-3.5 -108 h7 M-3.5 -104 h7 M-3.5 -100 h7',GOLD,1.4)}));
  // legs and shoes
  if(whole){ s+=B.legs(body===0?OVR:body<=3?KHAKI:NAVY); s+=body<=3?B.boots(BRN,BRN_D):B.boots('#1d1d22','#000'); }
  // body
  if(has('body',[0],0)) s+=p(torsoD(150),C.livery)+p('M74 128 Q100 132 126 128 L128 162 Q100 168 72 162 Z',OVR)+r(86,104,28,28,3,OVR)+ln('M88 106 L83 91 M112 106 L117 91',OVR,5)+c(88,107,1.8,GOLD)+c(112,107,1.8,GOLD)+r(93,110,14,10,1.5,OVR_D)+ln('M96 110 v-6',GOLD,1.5)+ln('M100 134 V160',OVR_D,1)+(h.only?ln('M80 96 L76 113 M120 96 L124 113',C.livery,15.5):'');
  if(has('body',[1,2,3],1)&&!(whole&&body>=2)||(whole&&body>=2&&body<=3)) s+=p(torsoD(152),C.livery)+p('M86 87 L100 99 L114 87 L110 85 L100 93 L90 85 Z','#ffffff')+r(98,93,4,14,1,dk(C.livery,.15))+c(100,97,1,'#fff')+c(100,102,1,'#fff')+wings(86,106,.24,GOLD)+ln('M73 147 Q100 151 127 147',BRN_D,5)+r(96,144,8,6,1,'none',GOLD,1.4)+(h.only&&body===1?ln('M80 96 L76 113 M120 96 L124 113',C.livery,15.5):'');
  if(has('body',[2,3],2)) s+=p('M76 90 Q88 86 97 90 L96 150 Q84 151 73 148 Z',BRN,BRN_D,1.2)+p('M124 90 Q112 86 103 90 L104 150 Q116 151 127 148 Z',BRN,BRN_D,1.2)+r(73,144,24,8,3,'#5a3a22')+r(103,144,24,8,3,'#5a3a22')+ln('M76 146 v5 M80 146 v5 M84 146 v5 M88 146 v5 M92 146 v5 M108 146 v5 M112 146 v5 M116 146 v5 M120 146 v5 M124 146 v5','#3d2614',.8)+p('M78 88 Q90 84 99 98 L92 108 Q84 100 78 88 Z M122 88 Q110 84 101 98 L108 108 Q116 100 122 88 Z','#efe2c8','#cdbb98',1)+ln('M97 108 V144','#d9d0bb',1.4)+ln('M80 120 l8 8 M120 120 l-8 8',BRN_D,2);
  if(has('body',[3],3)) s+=c(84,114,7,NAVY,GOLD,1.5)+p('M77.5 114 a6.5 6.5 0 0 1 13 0 Z','#4ea8de')+p('M77.5 114 a6.5 6.5 0 0 0 13 0 Z','#a0642d')+ln('M79 114 h10',WHITE,1.2)+p('M84 111 l-3 3 h6 Z',GOLD);
  if(has('body',[4,5],4)||has('body',[],5)) {const n=(h.only?h.only.level:body)===5?4:2;
    s+=p(torsoD(152),WHITE,'#c9ced6',1)+p('M98 92 L102 92 L104 98 L102 134 L100 138 L98 134 L96 98 Z',NAVY)+p('M90 87 L98 96 L100 90 Z M110 87 L102 96 L100 90 Z','#ffffff','#c9ced6',1)+r(106,104,12,10,1.5,'none','#c9ced6',1)+ln('M73 147 Q100 151 127 147','#1d1d22',4)+r(98,94,4,2,0,GOLD)+r(97,118,6,2,1,GOLD);
    const ep=(sx:number)=>{let st='';for(let i=0;i<n;i++) st+=ln(`M${sx>0?80.5+1.7*i:119.5-1.7*i} 89.6 v4.8`,GOLD,1.05);return st;};
    s+=g('rotate(-14 85 92)',r(78,89,15,6,1.5,NAVY)+ep(1))+g('rotate(14 115 92)',r(107,89,15,6,1.5,NAVY)+ep(-1)); }
  // rank: wings over his heart
  if(whole&&R>=2) s+=wings(113,105,.36,R>=7?GOLD:SILVER,RK_CIV[R].disc);
  // arms
  if(whole){ if(body<=1) s+=B.arms(C.skin)+B.short(C.livery); else if(body<=3) s+=B.arms(BRN)+ln('M69.5 136 L68 142 M130.5 136 L132 142','#5a3a22',14); else s+=B.arms(WHITE)+ln('M69.5 137 L68 142 M130.5 137 L132 142','#e3e7ec',14); }
  else if(body===2) s+=B.arms(BRN)+ln('M69.5 136 L68 142 M130.5 136 L132 142','#5a3a22',14);
  else if(body===4||body===5) s+=B.arms(WHITE);
  // hands
  if(has('hands',[1,2,3,4,5],1)) s+=r(80,166,22,26,2,'#3b3b44')+r(83,169,16,20,1,'#ffffff')+ln('M85 174 h12 M85 178 h12 M85 182 h9','#9aa3ad',1)+r(87,164,8,4,1,'#c9c9c9')+ln('M80 192 h22 M80 165 h-0','#2b2b33',3);
  if(has('hands',[2,3,4],2)) s+=r(126,128,16,20,2,'#1f3b6e','#0f1f3a',1)+r(129,132,10,4,1,GOLD)+r(140,129,2,18,0,'#f4ecd8');
  if(has('hands',[3],3)) s+=p('M52 116 L18 66 L44 58 L60 112 Z','#ff5a5a',0,0,'opacity=".28"')+ln('M67 152 L59 128','#3b3b44',9)+ln('M59 128 L56.5 121','#888',12)+c(55.5,118.5,4.6,'#ff6b6b','#c1121f',1);
  if(has('hands',[4,5],4)) s+=([[60,112,7,'#f1f1f1'],[52,96,9,C.livery],[45,76,10,'#f1f1f1'],[38,54,11,C.cape],[33,32,12,'#f1f1f1']] as [number,number,number,string][]).map(([x,y,rr,f])=>c(x,y,rr,f,0,0,'opacity=".85"')).join('')+ln('M67 154 L64 126','#c1121f',9)+ln('M64 126 L63.4 122','#2b2b33',7)+r(60,138,10,4,1,'#fff',0,0,'transform="rotate(-6 65 140)"');
  if(whole) s+=B.hands(C);
  if(has('hands',[5],5)) s+=p('M127 149 Q133 139 139 149','none','#1d1d22',2.6)+r(120,152,34,32,4,'#1d1d22','#000',1)+r(120,152,34,7,3,'#2e2e36')+r(126,155,4,3,1,GOLD)+r(144,155,4,3,1,GOLD)+r(140,166,10,7,1,'#ffffff')+wings(145,169.5,.18,NAVY);
  // head
  const mask=(h.only?h.only.level:L.head)===4;
  if(whole){ s+=B.head(C)+B.face(true,true); if(!mask) s+=B.hair(C); }
  if(has('head',[0],0)) s+=p('M75 58 Q74 32 100 32 Q126 32 125 58 Z',C.livery)+ln('M100 32 V56 M88 35 Q86 46 86 56 M112 35 Q114 46 114 56','#00000026',1.2)+c(100,32,2.4,dk(C.livery,.2))+p('M76 57 Q100 67 124 57 Q122 52 100 54 Q78 52 76 57 Z',dk(C.livery,.25))+wings(100,46,.32,GOLD);
  if(has('head',[1,2],1)) s+=ln('M76 64 Q74 30 100 30 Q126 30 124 64','#2b2b33',4)+r(64,54,14,24,6,'#4f6b3a','#2e3f22',1)+r(122,54,14,24,6,'#4f6b3a','#2e3f22',1)+ln('M70 76 Q74 86 90 82','#2b2b33',2)+e(92,82,3.5,2.5,'#111')+ln('M130 78 Q136 100 126 120','#2b2b33',1.5);
  if(has('head',[3],3)) s+=ln('M78 60 Q76 30 100 30 Q124 30 122 60','#1d1d22',3)+e(71,65,8,12,'#1d1d22','#555',1)+e(129,65,8,12,'#1d1d22','#555',1)+e(71,65,4,7,'#2e2e36')+ln('M70 76 Q76 84 91 82','#1d1d22',1.5)+e(92,82,2.5,1.8,'#111');
  if(has('head',[4],4)) s+=p('M70 72 Q66 30 100 28 Q134 30 130 72 Q128 82 120 84 L120 62 Q100 54 80 62 L80 84 Q72 82 70 72 Z',WHITE,'#9aa3ad',1.5)+p('M94 29 L106 29 L109 56 L91 56 Z',C.livery)+p('M84 34 L88 31 L90 56 L86 57 Z M116 34 L112 31 L110 56 L114 57 Z',C.cape)+p('M78 50 Q100 40 122 50 L121 58 Q100 50 79 58 Z',GOLD,GOLD_D,1)+ln('M76 78 Q80 86 92 82','#2b2b33',2)+e(93,82,3,2.2,'#111');
  if(has('head',[2,3,4,5],2)) s+=p('M80 58 h16 q2 0 1 3 q-2 8 -9 8 q-8 0 -9 -8 q0 -3 1 -3 Z','#3d4a5a',GOLD,1.2)+p('M104 58 h16 q1 0 1 3 q-1 8 -9 8 q-7 0 -9 -8 q-1 -3 1 -3 Z','#3d4a5a',GOLD,1.2)+ln('M96 59 h8',GOLD,1.2)+ln('M80 59 L75 58 M120 59 L125 58',GOLD,1.2)+ln('M84 61 l4 -2 M108 61 l4 -2','#ffffff99',1.2);
  if(has('head',[5],5)) {s+=p('M70 46 Q72 30 100 30 Q128 30 130 46 Q100 52 70 46 Z',NAVY,'#0f1a33',1)+r(76,46,48,8,2,'#111')+wings(100,42,.42,GOLD,NAVY)+p('M78 54 Q100 64 122 54 L120 52 Q100 58 80 52 Z','#111')+ln('M78 47 Q100 51 122 47',SILVER,1);
    if(whole&&R>=8) s+=ln('M82 56.5 Q100 63 118 56.5',GOLD,2.2)+ln('M84 58 l3 -2 l3 2 l3 -2 l3 2 l3 -2 l3 2 l3 -2 l3 2 l3 -2 l3 2',GOLD_D,1);}
  return s;
}
const RK_CIV=[{},{},{disc:'#8d97a3'},{disc:'#4ea8de'},{disc:'#2e7d4f'},{disc:'#a0642d'},{disc:'#d62828'},{disc:GOLD},{disc:'#1f2d4d'}];
function emblemCiv(R:number):string{
  if(R===0) return g('rotate(-40 20 20)',r(17,10,6,24,2,'#c9ced6','#8d97a3',1)+c(20,10,7,'#c9ced6','#8d97a3',1)+r(17.5,1,5,8,0,'#141d36'));
  if(R===1) return p('M7 7 H33 V25 L29 31 L25 25 L20 31 L15 25 L11 31 L7 25 Z','#f4f6f8','#9aa3ad',1)+tx(20,18,7,'#1f2d4d','SOLO')+ln('M12 22 h16','#c1121f',1.2);
  const col=R>=7?GOLD:SILVER; let x='';
  if(R===4) x=p('M15 33 L20 26 L25 33 Z','#2e7d4f')+p('M18.5 28 L20 26 L21.5 28 Z','#fff');
  if(R===5) x=r(15,27,10,7,1,'#a0642d');
  if(R===6) x=p(starD(20,30,5),'#d62828');
  if(R===7) x=ln('M10 31 h20 M10 35 h20',GOLD,1.8);
  if(R===8) x=p('M8 34 Q8 26 20 26 Q32 26 32 34 Z','#1f2d4d')+r(8,33,24,3,1,'#111')+ln('M10 35.5 Q20 39 30 35.5',GOLD,1.6);
  return wings(20,16,R===2?.62:.86,col,RK_CIV[R].disc)+x;
}

// ---------- NAVAL AVIATOR ----------
function drawNaval(h:Ctx):string{
  const {C,L,R,has,whole}=h,u=h.uid; let s='';
  const FS='#717852',FS_D='#545a3c',GS='#8a8460',GS_D='#615c3f',VEST='#4f5636',VEST_D='#373c25',NAVY='#1b2a49',GLOVE='#8f9479',GRAY='#8d97a3',GRAY_D='#5f6873';
  const body=h.only?(h.only.slot==='body'?h.only.level:-1):L.body;
  const hd=h.only?(h.only.slot==='head'?h.only.level:-1):L.head;
  // the carrier deck under him, from the tailhook landing on
  if(has('ride',[4,5],4)) s+=h.full?r(0,210,240,30,0,'#4b5058')+r(0,210,240,30,0,`url(#${u}-skid)`)+ln('M0 222 H240','#f4f6f8',1.5,'stroke-dasharray="10 8"')+ln('M0 234 H240','#ffd166',2)+ln('M0 210 H240','#2b2f36',1.5):r(116,206,128,16,2,'#4b5058')+ln('M120 214 H240','#f4f6f8',1.2,'stroke-dasharray="8 6"');
  if(whole) s+=B.shadow();
  if(has('ride',[5],5)) s+=[[148,30],[168,20],[168,40],[188,30]].map(([x,y])=>ln(`M${x+22} ${y} H244`,'#ffffff',1.4,'opacity=".55"')+g(`translate(${x} ${y})`,p('M0 0 L7 -2.5 L18 -2.5 L22 -8 L25 -8 L24 -1 L20 1.5 L7 2 Z',GRAY_D)+p('M9 1 L16 5 L19 5 L15 0 Z',GRAY_D)+e(9,-2.4,3,1.4,'#7fb3d5'))).join('');
  // aircraft behind him
  if(has('ride',[1],1)) s+=p('M214 158 L226 126 L238 126 L238 164 Z',WHITE,'#9aa3ad',1.2)+ln('M222 140 L236 140',NAVY,3)+p('M134 172 Q134 158 150 156 L212 156 L238 162 L238 170 L150 184 Q134 184 134 172 Z',WHITE,'#9aa3ad',1.2)+p('M134 172 Q134 158 150 156 L162 156 L162 182 L150 184 Q134 184 134 172 Z',NAVY)+ln('M162 170 L236 166',C.livery,2.5)+p('M166 156 Q176 140 196 140 Q210 142 214 156 Z',GLASS,GLASS_D,1)+ln('M190 141 V156','#5b8fb0',1.5)+p('M160 176 L214 172 L216 180 L162 184 Z','#d9dee5','#9aa3ad',1)+e(131,170,3,22,'#2b2b33',0,0,'opacity=".35"')+e(132,170,4,6,'#ffb703')+ln('M152 184 V214','#555',2.5)+c(152,216,5,TIRE)+ln('M190 182 V212','#555',3)+c(190,214,6,TIRE);
  if(has('ride',[2],2)) s+=p('M210 160 L228 124 L238 124 L238 162 Z','#e85d04','#9b3d02',1)+p('M130 172 L150 162 L214 158 L240 160 L240 172 L152 182 Z',WHITE,'#9aa3ad',1.2)+p('M130 172 L150 162 L156 162 L156 181 L152 182 Z','#e85d04')+p('M156 162 Q166 146 184 146 Q198 148 202 160 Z',GLASS,GLASS_D,1)+ln('M180 147 V160','#5b8fb0',1.5)+p('M170 166 L186 164 L186 176 L172 176 Z','#2b2b33')+p('M180 176 L222 182 L224 186 L182 182 Z','#d9dee5','#9aa3ad',1)+ln('M148 180 V214','#555',2.5)+c(148,216,5,TIRE)+ln('M200 180 V212','#555',3)+c(200,214,6,TIRE);
  if(has('ride',[3,4,5],3)||has('ride',[],4)){ s+=p('M216 156 L230 120 L240 120 L238 156 Z','#7b8591',GRAY_D,1)+p('M208 156 L220 116 L230 116 L226 156 Z',GRAY,GRAY_D,1.2)+p('M214 140 L220 120 L228 120 L224 140 Z',C.livery)+p(starD(221,131,3),'#fff')+p('M126 168 L148 160 L176 156 L222 156 L240 150 L240 172 L150 180 Z',GRAY,GRAY_D,1.2)+p('M126 168 L148 160 L150 160 L150 178 Z','#6b7480')+p('M150 158 Q160 144 176 146 Q184 150 186 156 Z','#7fb3d5','#4a6f8a',1)+p('M178 162 L196 162 L196 174 L182 174 Z','#3b4149')+p('M180 170 L226 176 L230 182 L182 178 Z','#7b8591',GRAY_D,.8)+tx(165,173,7,'#2b2f36','100')+ln('M146 178 V214','#555',2.5)+c(146,216,5,TIRE)+ln('M202 176 V212','#555',3)+c(202,214,6.5,TIRE);
    if(has('ride',[4,5],4)) s+=ln('M226 168 L238 208',TIRE,3)+ln('M226 168 L238 208','#ffd166',3,'stroke-dasharray="3 3"')+p('M236 206 l4 4 l-6 1 Z',TIRE)+(whole?ln('M120 211 Q180 213 240 209','#1d1d22',1.6):''); }
  // guitar slung across his back
  if(has('guitar',[0],0)) s+=sling(h,toyGuitar(NAVY,'#ffd166',['#e63946','#ffffff','#4ea8de','#e63946']));
  if(has('guitar',[1],1)) s+=sling(h,p('M0 -140 Q8 -140 8 -128 L10 -50 Q30 -46 30 -10 Q32 20 22 34 Q12 40 0 40 Q-12 40 -22 34 Q-32 20 -30 -10 Q-30 -46 -10 -50 L-8 -128 Q-8 -140 0 -140 Z',VEST,VEST_D,1.5)+ln('M0 -136 V36',VEST_D,1)+r(-24,-6,4,8,1,'#c9c9c9')+r(20,-6,4,8,1,'#c9c9c9')+c(-8,16,10,C.livery,GOLD,1.5)+g('translate(-8 16) scale(.8)',p(BOLT,GOLD))+p(starD(12,-24,5),'#fff'));
  if(has('guitar',[2],2)) s+=sling(h,acoustic({fill:'#e0b878',edge:'#8b5a2b',inner:p('M6 2 Q16 0 17 10 Q12 18 4 13 Z','#2b1d14')}));
  if(has('guitar',[3],3)) s+=sling(h,acoustic({fill:'#e0b878',edge:'#8b5a2b',inner:p('M6 2 Q16 0 17 10 Q12 18 4 13 Z','#2b1d14'),top:tx(0,28,8,C.livery,h.cs)}));
  if(has('guitar',[4],4)) s+=sling(h,electric({body:NAVY,head:NAVY,guard:'#c9ced6'}));
  if(has('guitar',[5],5)) s+=sling(h,electric({body:GRAY,head:GRAY,guard:'#3b4149',edge:GRAY_D,inner:p('M-28 4 L28 -10 L28 0 L-28 14 Z',C.livery)+p(starD(-14,22,5),'#fff'),over:g('translate(16 -24) scale(.7)',p(BOLT,GOLD))}));
  // legs, G-suit, boots
  if(whole) s+=B.legs(FS)+r(86,168,10,12,2,FS_D)+r(104,168,10,12,2,FS_D)+B.boots(TIRE,'#000');
  if(has('body',[2,3,4,5],2)) s+=r(82,154,16,50,5,GS,GS_D,1)+r(102,154,16,50,5,GS,GS_D,1)+ln('M84 158 V200 M116 158 V200','#c9c9c9',1)+p('M72 134 Q100 140 128 134 L128 147 Q100 153 72 147 Z',GS,GS_D,1)+p('M73 141 Q62 148 64 162','none','#2b2b33',3.5);
  // the flight suit
  if(whole) s+=p(torsoD(156),FS)+(body>=2?p('M72 134 Q100 140 128 134 L128 147 Q100 153 72 147 Z',GS,GS_D,1):'')+p('M88 88 L100 102 L112 88 L114 92 L100 107 L86 92 Z',FS_D)+ln('M100 104 V'+(body>=2?'134':'154'),'#c9c9c9',1.4)+ln('M80 106 L92 100 M120 106 L108 100','#c9c9c9',1);
  else if(body===0) s+=p(torsoD(156),FS)+p('M88 88 L100 102 L112 88 L114 92 L100 107 L86 92 Z',FS_D)+ln('M100 104 V154','#c9c9c9',1.4)+ln('M80 96 L68 142 M120 96 L132 142',FS,14);
  if(has('body',[4,5],4)) s+=p('M76 92 Q100 86 124 92 L126 146 Q100 152 74 146 Z',VEST,VEST_D,1.5)+ln('M100 94 V148',VEST_D,2)+r(78,120,14,13,2,VEST_D)+r(108,120,14,13,2,VEST_D)+ln('M76 114 H124','#2b2b33',3)+r(96,111,8,6,1,'#9aa3ad')+ln('M78 148 Q84 166 98 160 M122 148 Q116 166 102 160','#2b2b33',3)+c(84,97,3,'none','#c9c9c9',1.5)+c(116,97,3,'none','#c9c9c9',1.5);
  if(has('body',[1,2,3,4,5],1)) s+=r(106,100,18,10,1.5,'#5a3a22','#3a2414',.8)+(R>=3?wings(115,103.2,.2,GOLD):'')+ln(R>=3?'M109 107.5 h12':'M109 105 h12 M109 107.5 h8',GOLD,1);
  if(has('body',[3,4,5],3)) s+=c(86,106,8,C.livery,GOLD,1.5)+g('translate(86 106) scale(.62)',p(BOLT,GOLD))+p(starD(81,102,1.8),'#fff')+p(starD(91,110,1.8),'#fff');
  if(has('body',[5],5)) s+=p('M84 88 Q100 100 116 88 L118 94 Q100 108 82 94 Z',C.livery,dk(C.livery),1)+p('M98 102 L91 126 L97 124 L100 104 Z M102 102 L110 124 L104 126 L100 104 Z',C.livery,dk(C.livery),1)+c(100,101,5,dk(C.livery,.15))+p(starD(106,118,2.6),'#fff');
  // arms, with his rank on the shoulders
  if(whole) s+=B.arms(FS)+g('translate(82 94) scale(.3)',navIns(R,true))+g('translate(118 94) scale(.3)',navIns(R,true));
  // hands
  const gloves=has('hands',[1,2,3,4,5],1);
  if(has('hands',[4,5],4)) s+=p('M58 124 L29 75 L54 66 Z','#7dff9a',0,0,'opacity=".22"')+(h.sil?'':c(58,124,11,`url(#${u}-gglow)`))+ln('M67.5 158 L58.6 126.5','#2f3338',5.2)+ln('M66 152 L59.8 130','#4a4f57',1.4)+ln('M60.4 133.5 L59.6 130.6','#c9ced6',5.6)+ln('M61.5 136 L64.5 147','#c9ced6',1.2)+c(58.3,125.3,3,'#7dff9a','#2b2b33',1)+c(57.8,124.6,1,'#ffffff');
  if(has('hands',[5],5)) s+=g('translate(133 150) rotate(24)',r(-3,10,6,9,1,'#5f6873')+e(0,19,7,2.4,'#1d1d22')+p('M-6.5 10 L-6.5 -24 Q-7.5 -34 0 -38 Q9.5 -40 10.5 -30 L7.5 10 Z','#2b2b33','#111',1)+ln('M-6 -10 h13 M-6 -5 h13 M-6 0 h13 M-6 5 h13','#3e434b',1.2)+p('M-6.5 -16 q-6 2 -5 10 l3.5 -1 q-1 -5 1.5 -6 Z','#6b7480','#2b2b33',.6)+c(-2,-31,2,'#9aa3ad','#2b2b33',.6)+p('M2 -38.5 Q6 -44.5 11.5 -40 Q12 -35.5 9.5 -34 L3.5 -35 Z','#e63946','#7a1d24',1)+c(6,-40,1.3,'#ffffffaa'));
  if(whole&&!gloves) s+=B.hands(C);
  if(gloves) s+=[67,133].map(x=>r(x-7,136,14,7,2,GLOVE,'#5d614b',.8)+c(x,148,8,GLOVE,'#5d614b',1)+p(`M${x-5} 152 q5 4 10 0`,'none','#b08a5a',2)).join('');
  if(has('hands',[2,3,4,5],2)) s+=r(100,166,22,26,2,'#2b2b33')+r(103,169,16,20,1,'#ffffff')+[173,178,183].map(y=>r(105,y-1.6,3,3,.5,'none','#9aa3ad',.8)+ln(`M110 ${y} h7`,'#9aa3ad',1)).join('')+ln('M100 192 h22','#2b2b33',3);
  if(has('hands',[3,4,5],3)) s+=ln('M124 136 L138 132','#2b2b33',4)+c(131,134,4.6,'#111','#c9c9c9',1.5)+ln('M131 134 v-2.6 M131 134 h2','#ffffff',.8);
  // head
  if(whole){ s+=B.head(C)+B.face(L.head<5,L.head===0); if(L.head<=1) s+=B.hair(C); }
  if(has('head',[0,1],0)) s+=p('M75 58 Q74 32 100 32 Q126 32 125 58 Z',NAVY)+ln('M100 32 V56','#00000040',1.2)+c(100,32,2.4,'#0f1a33')+p('M76 57 Q100 67 124 57 Q122 52 100 54 Q78 52 76 57 Z','#0f1a33')+wings(100,46,.34,GOLD);
  if(has('head',[2,3,4],2)||has('head',[],3)) s+=p('M70 72 Q66 28 100 26 Q134 28 130 72 Q128 82 120 84 L120 62 Q100 54 80 62 L80 84 Q72 82 70 72 Z',WHITE,'#9aa3ad',1.5)+p('M76 44 Q100 30 124 44 L124 54 Q100 42 76 54 Z',hd>=3?C.livery:'#3a4152')+(hd>=3?tx(100,49,7,'#ffffff',h.cs):'')+c(75,64,3,'#c9ced6')+c(125,64,3,'#c9ced6');
  if(has('head',[1,2,3,4],1)) s+=ln('M88 70 L76 64 M112 70 L124 64','#2b2b33',2)+p('M90 66 Q100 62 110 66 L112 78 Q100 90 88 78 Z','#5d6650','#3b4130',1.2)+c(100,80,3.5,'#2b2b33')+p('M100 84 Q102 100 112 108 Q120 114 118 126','none','#3b4130',4,'stroke-dasharray="2 1.2"');
  if(has('head',[4],4)) s+=r(94,30,12,10,2,'#2b2b33')+r(88,13,9,19,3,'#2b2b33')+r(103,13,9,19,3,'#2b2b33')+e(92.5,13.5,3.5,2,'#6bff8a')+e(107.5,13.5,3.5,2,'#6bff8a');
  if(has('head',[5],5)) s+=p('M68 74 Q62 24 100 22 Q138 24 132 74 Q132 90 118 92 L82 92 Q68 90 68 74 Z','#3b3f47','#1d1f24',1.5)+p('M96 22 L104 22 L106 42 L94 42 Z',C.livery)+p('M76 50 Q100 40 124 50 Q128 70 118 86 Q100 92 82 86 Q72 70 76 50 Z',`url(#${u}-visor)`,'#1d1f24',1)+p('M82 54 Q92 48 104 48 Q90 54 86 66 Z','#ffffff55');
  return s;
}
function navIns(R:number,small:boolean):string{
  const bar=(x:number,col:string)=>r(x,8,small?12:10,24,2,col,dk(col,.35),1)+ln(`M${x+2} 12 V28`,'#ffffff88',1.2);
  const leaf=(col:string)=>p('M20 4 C26 8 32 12 30 18 C34 20 34 26 28 26 C30 32 24 34 20 30 C16 34 10 32 12 26 C6 26 6 20 10 18 C8 12 14 8 20 4 Z',col,dk(col,.35),1)+ln('M20 8 V36 M20 16 L14 12 M20 16 L26 12 M20 23 L13 21 M20 23 L27 21',dk(col,.3),1);
  if(R===0) return ln('M20 7 V33',GOLD,3)+c(20,6,3.5,'none',GOLD,2)+ln('M13 13 H27',GOLD,2.5)+p('M8 24 Q10 34 20 34 Q30 34 32 24','none',GOLD,3)+p('M5 21 l5 5 l2 -6 Z M35 21 l-5 5 l-2 -6 Z',GOLD);
  if(R===1) return bar(small?14:15,GOLD);
  if(R===2) return bar(small?14:15,SILVER);
  if(R===3) return bar(small?5:8,SILVER)+bar(small?23:22,SILVER);
  if(R===4) return leaf(GOLD);
  if(R===5) return leaf(SILVER);
  if(R===6) return p('M20 16 C14 6 6 4 1 8 C6 10 8 14 12 17 C8 19 6 23 8 25 C12 23 16 23 18 25 L16 35 L20 31 L24 35 L22 25 C24 23 28 23 32 25 C34 23 32 19 28 17 C32 14 34 10 39 8 C34 4 26 6 20 16 Z',SILVER,SILVER_D,1)+c(18,13,3.2,SILVER,SILVER_D,1)+p('M15 13 l-3 1 l3 1 Z',GOLD);
  if(R===7) return p(starD(11,20,9),SILVER,SILVER_D,.8)+p(starD(29,20,9),SILVER,SILVER_D,.8);
  return [[11,11],[29,11],[11,29],[29,29]].map(([x,y])=>p(starD(x,y,8.5),SILVER,SILVER_D,.8)).join('');
}
const emblemNaval=(R:number)=>navIns(R,false)+(R===3?wings(20,37,.62,GOLD):'');

// ---------- ROMAN LEGIONARY ----------
function drawRoman(h:Ctx):string{
  const {C,L,R,has,whole}=h,u=h.uid; let s='';
  const BRZ='#c58b3a',BRZ_L='#e7b46a',BRZ_D='#8a5a1e',IRON='#a3acb7',IRON_D='#5f6873',LTH='#8b5a2b',LTH_D='#5e3a1a',CREAM='#efe6d8',PLUME='#c1121f',WOODR='#a8743f';
  const body=h.only?(h.only.slot==='body'?h.only.level:-1):L.body;
  const hd=h.only?(h.only.slot==='head'?h.only.level:-1):L.head;
  if(whole) s+=B.shadow(L.ride>=2?150:100,L.ride>=2?88:42);
  // ride: mule, horse, chariots
  if(has('ride',[2],2)) s+=ln('M150 168 Q142 182 146 200','#5c4e40',3)+r(158,180,7,40,3,'#6b5a4a')+r(170,182,7,38,3,'#7d6b5a')+r(196,182,7,38,3,'#6b5a4a')+r(208,180,7,40,3,'#7d6b5a')+ln('M157 220 h9 M169 220 h9 M195 220 h9 M207 220 h9',INK,4)+e(186,174,36,20,'#7d6b5a')+ln('M208 166 Q214 150 220 140','#7d6b5a',16)+p('M214 134 Q222 126 230 134 L236 150 Q236 156 228 154 Q220 150 216 142 Z','#7d6b5a','#5c4e40',1.2)+e(232,151,5,4,'#b8a898')+p('M216 134 l-5 -20 l8 16 Z M222 132 l2 -20 l4 19 Z','#7d6b5a','#5c4e40',1)+c(224,140,2,INK)+ln('M206 160 Q212 146 218 134','#3d3329',3)+r(164,160,24,24,3,'#c8a165','#8b7a55',1)+r(198,162,14,18,3,'#c8a165','#8b7a55',1)+e(186,153,18,6,C.cape)+c(204,154,5,'#9a9a9a','#666',1)+ln('M176 150 L196 150','#5e3a1a',2);
  if(has('ride',[3],3)) s+=horse(178,182,1,'#8b5a2b','#3d2614',p('M-22 -26 Q0 -36 22 -26 L22 -2 Q0 4 -22 -2 Z',C.livery,'#00000033',1)+p('M-16 -30 Q0 -38 16 -30 L14 -22 Q0 -28 -14 -22 Z',LTH_D)+c(-15,-33,3,LTH)+c(15,-33,3,LTH)+c(34,-20,3,BRZ)+c(40,-30,3,BRZ));
  if(has('ride',[4],4)) s+=ln('M170 190 L204 178','#6b4226',3)+horse(198,192,.62,'#6b4a2e','#2b1a10')+horse(206,186,.62,'#e9e5dc','#8a8174')+p('M126 196 V160 Q126 154 132 154 H154 Q166 152 168 138 Q176 138 176 152 L172 196 Z',BRZ,BRZ_D,1.5)+r(128,172,46,7,0,C.livery)+c(150,200,22,'none','#6b4226',4)+ln('M150 178 V222 M128 200 H172 M134 184 L166 216 M166 184 L134 216','#6b4226',2.5)+c(150,200,4,BRZ);
  if(has('ride',[5],5)) s+=ln('M170 192 L200 178','#6b4226',3)+([[190,198,'#e9e5dc','#8a8174'],[193,191,'#3d3d3d','#111'],[196,184,'#e9e5dc','#8a8174'],[199,177,'#8b5a2b','#3d2614']] as [number,number,string,string][]).map(([x,y,col,m])=>horse(x,y,.56,col,m,p('M-8 -18 Q0 -22 8 -18 L6 -12 Q0 -16 -6 -12 Z',PLUME))).join('')+p('M126 196 V156 Q126 148 134 148 H154 Q168 146 170 132 Q180 132 180 150 L174 196 Z',GOLD,GOLD_D,1.5)+p('M132 168 Q150 156 168 168 Q150 162 132 168 Z',dk(GOLD,.25))+[136,146,156,166].map(x=>e(x,184,3,5,'#5a8a3a')).join('')+c(150,200,22,'none',GOLD_D,4)+ln('M150 178 V222 M128 200 H172 M134 184 L166 216 M166 184 L134 216',GOLD_D,2.5)+c(150,200,5,GOLD);
  // cloaks behind
  if(has('body',[3,5],3)||has('body',[],5)) s+=p('M72 92 Q100 84 128 92 L148 210 Q100 222 52 210 Z',C.cape,dk(C.cape),1);
  if(has('body',[4],4)) s+=p('M70 90 Q100 82 130 90 L146 206 Q100 216 54 206 Z','#6b4a2e','#3d2614',1)+ln('M58 200 l4 6 l4 -6 l4 6 l4 -6 M126 200 l4 6 l4 -6 l4 6 l4 -6','#d9c7a8',2);
  // the pack on a pole
  if(has('hands',[0,1],0)) s+=ln('M67 152 L34 36','#8b5a2b',3.5)+ln('M27 52 L47 46','#8b5a2b',3)+e(32,62,10,13,'#c8b48a','#8b7a55',1)+c(45,66,6,'#9a9a9a','#666',1)+r(22,34,22,8,4,C.cape)+r(40,50,10,12,2,LTH);
  // guitar slung across his back
  const lyreG=(o:{wood:string;body:string;edge:string;neck?:string;inner?:string;str?:string})=>p('M-14 -28 Q-28 -60 -16 -98 Q-14 -106 -6 -106','none',o.wood,5)+p('M14 -28 Q28 -60 16 -98 Q14 -106 6 -106','none',o.wood,5)+ln('M-12 -104 H12',o.wood,4)+r(-3,-120,6,92,2,o.neck||'#4a2e18')+r(-5,-132,10,14,2,o.wood)+p('M0 -32 C14 -32 18 -24 16 -14 C14 -6 26 -2 26 12 C26 28 14 34 0 34 C-14 34 -26 28 -26 12 C-26 -2 -14 -6 -16 -14 C-18 -24 -14 -32 0 -32 Z',o.body,o.edge,2.5)+(o.inner||'')+c(0,-2,6,INK,o.edge,1.5)+r(-7,12,14,3,1,'#3a2414')+STR(14,-128,o.str||'#f4ecd8');
  const lyreStr=(y1:number,y2:number)=>[-9,-6,-3,0,3,6,9].map(x=>`M${x} ${y1} L${x*1.15} ${y2}`).join(' ');
  if(has('guitar',[0],0)) s+=sling(h,lyreG({wood:'#8b5a2b',body:'#d9a35b',edge:'#8b5a2b'}));
  if(has('guitar',[1],1)) s+=sling(h,p('M-16 14 Q-32 -40 -18 -82 Q-14 -92 -22 -98','none','#8b5a2b',5)+p('M16 14 Q32 -40 18 -82 Q14 -92 22 -98','none','#8b5a2b',5)+ln('M-24 -86 H24','#5e3a1a',4)+p('M-20 8 Q-22 32 0 34 Q22 32 20 8 Z','#c98b4b','#7a4f24',2)+ln(lyreStr(18,-86),'#f4ecd8',.8)+r(-12,18,24,3,1,'#5e3a1a'));
  if(has('guitar',[2],2)) s+=sling(h,p('M-26 -4 Q-36 -44 -26 -86 L-16 -86 Q-24 -44 -14 -4 Z','#a8743f','#5e3a1a',1.5)+p('M26 -4 Q36 -44 26 -86 L16 -86 Q24 -44 14 -4 Z','#a8743f','#5e3a1a',1.5)+r(-30,-94,60,9,3,'#5e3a1a')+p('M-26 -6 L26 -6 L23 34 L-23 34 Z','#c98b4b','#5e3a1a',2)+c(-21,-8,4,GOLD)+c(21,-8,4,GOLD)+ln(lyreStr(22,-86),'#f4ecd8',.8)+r(-14,22,28,3,1,'#5e3a1a')+ln('M-20 4 h40',GOLD,1.4));
  if(has('guitar',[3],3)) s+=sling(h,p('M-12 0 Q-36 -30 -20 -72 Q-16 -82 -26 -90','none','#e8d8b0',4.5)+p('M12 0 Q36 -30 20 -72 Q16 -82 26 -90','none','#e8d8b0',4.5)+ln('M-26 -78 H26','#8b5a2b',4)+e(0,14,22,20,'#6b4a2e','#3a2414',2)+p('M-8 4 L0 -2 L8 4 L8 14 L0 20 L-8 14 Z M-8 4 L-18 2 M8 4 L18 2 M-8 14 L-18 18 M8 14 L18 18 M0 20 V32 M0 -2 V-6','none','#d9b07a',1.2)+ln(lyreStr(24,-78),'#f4ecd8',.8)+r(-12,24,24,3,1,'#3a2414'));
  if(has('guitar',[4],4)) s+=sling(h,lyreG({wood:'#4a2e18',body:'#5e3a1a',edge:'#f4ecd8',inner:[[-14,4],[14,4],[-18,18],[18,18],[0,26]].map(([x,y])=>c(x,y,2.2,'#f4ecd8')).join('')+c(0,-2,9,'none','#f4ecd8',1.5)+[-90,-70,-50].map(y=>c(-19,y,1.8,'#f4ecd8')+c(19,y,1.8,'#f4ecd8')).join('')}));
  if(has('guitar',[5],5)) s+=sling(h,(h.sil?'':c(0,-30,56,`url(#${u}-glow)`))+lyreG({wood:GOLD,body:GOLD,edge:'#fff6c8',neck:'#d9a400',inner:[[-10,26,-30],[10,26,30]].map(([x,y,a])=>g(`rotate(${a} ${x} ${y})`,e(x-6,y,4,2,'#5a8a3a')+e(x,y-3,4,2,'#5a8a3a')+e(x+6,y,4,2,'#5a8a3a'))).join(''),str:'#fffbe8'})+`<g class="spark">${p('M32 -66 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z','#fff6c8')}</g>`);
  // bare legs, then sandals or caligae
  if(whole) s+=B.legs(C.skin);
  if(has('ride',[0],0)) s+=e(90,224,11,4,LTH_D)+e(110,224,11,4,LTH_D)+(whole?'':e(90,221,9,5,'#e8b48f')+e(110,221,9,5,'#e8b48f'))+ln('M83 216 L97 222 M97 216 L83 222 M103 216 L117 222 M117 216 L103 222 M86 212 h8 M106 212 h8',LTH,2);
  if(has('ride',[1,2,3,4,5],1)) s+=B.boots(LTH,LTH_D)+ln('M84 204 l12 6 M84 210 l12 -6 M84 216 l12 4 M104 204 l12 6 M104 210 l12 -6 M104 216 l12 4','#3a2414',1.2)+[78,83,88,93,98,103,108,113,118].map(x=>c(x,228.6,.9,'#c9ced6')).join('');
  // the tunic
  if(has('body',[0,1,2,3,4,5],0)&&(whole||body===0)) s+=p(torsoD(176),C.livery)+p('M70 170 Q100 182 130 170 L131 176 Q100 188 69 176 Z',dk(C.livery,.2))+ln('M90 88 Q100 96 110 88',dk(C.livery,.3),2)+(body===0?ln('M74 136 Q100 140 126 136','#c8a165',3):'')+(h.only?B.short(C.livery):'');
  // armor
  if(has('body',[2],2)) s+=p('M76 90 Q100 85 124 90 L130 158 Q100 164 70 158 Z',IRON)+p('M76 90 Q100 85 124 90 L130 158 Q100 164 70 158 Z',`url(#${u}-mail)`)+p('M74 92 Q86 86 98 92 L96 112 Q84 108 74 110 Z',IRON_D,'#4a525c',1)+p('M126 92 Q114 86 102 92 L104 112 Q116 108 126 110 Z',IRON_D,'#4a525c',1)+ln('M95 104 h10',GOLD,2)+(h.only?ln('M80 96 L76 113 M120 96 L124 113',IRON,15.5):'');
  if(has('body',[3],3)) s+=p(torsoD(150,1),IRON,IRON_D,1.5)+[104,111,118,125,132,139,146].map(y=>ln(`M73 ${y} Q100 ${y+5} 127 ${y}`,IRON_D,1.4)).join('')+[106,120,134].map(y=>r(97,y,6,4,1,BRZ)).join('')+p('M70 98 Q78 84 96 88 L94 97 Q82 94 75 105 Z',IRON,IRON_D,1.2)+p('M130 98 Q122 84 104 88 L106 97 Q118 94 125 105 Z',IRON,IRON_D,1.2)+ln('M72 103 Q80 92 94 93 M128 103 Q120 92 106 93',IRON_D,1)+c(116,92,4,GOLD,BRZ_D,1);
  if(has('body',[4],4)) s+=p(torsoD(152),BRZ)+p(torsoD(152),`url(#${u}-scale)`)+p('M72 90 Q100 104 128 90 Q126 80 100 80 Q74 80 72 90 Z','#d9c7a8')+ln('M76 92 l3 4 l3 -4 l3 5 l3 -5 M112 92 l3 5 l3 -5 l3 4 l3 -4','#bfae8c',1.5);
  if(has('body',[5],5)) s+=[74,80,86,92,98,104,110,116,122].map(x=>r(x,144,5.5,24,1.5,CREAM,'#b8a888',.6)+ln(`M${x+.5} 168 v3 M${x+2.7} 168 v3 M${x+5} 168 v3`,'#b8a888',.8)).join('')+p('M76 90 Q100 84 124 90 L126 146 Q100 154 74 146 Z',BRZ,BRZ_D,1.5)+p('M80 104 Q90 113 99 104 M101 104 Q110 113 120 104','none',BRZ_D,1.8)+ln('M100 112 V142 M90 124 h20 M91 134 h18',BRZ_D,1.2)+p('M86 90 Q100 98 114 90','none',GOLD,2.2)+p('M84 96 Q90 92 96 98','none','#ffffff88',2)+c(100,142,1.5,BRZ_D);
  // belt with its apron of studded straps
  if(has('body',[1,2,3,4],1)) s+=p('M72 132 Q100 138 128 132 L128 140 Q100 146 72 140 Z',LTH,LTH_D,1)+[76,86,108,118].map(x=>r(x,134,6,5,1,BRZ)).join('')+r(96,134,8,7,1.5,BRZ_L,BRZ_D,1)+[91,95.5,100,104.5].map(x=>r(x,142,3.5,28,1,LTH)+[148,154,160,166].map(y=>c(x+1.75,y,1,BRZ_L)).join('')+r(x-.5,169,4.5,4,1,BRZ)).join('');
  // rank on his chest
  if(whole){
    if(R===1||R===2) s+=ln('M92 90 Q100 106 108 90',LTH_D,1)+r(97,104,6,8,1,'#8d8d8d','#5f5f5f',.6);
    if(R>=2) s+=p('M88 88 Q100 100 112 88','none',GOLD,3)+c(88,88,2.4,GOLD)+c(112,88,2.4,GOLD);
    if(R>=3){ const n=R===3?3:R===4?5:6, col=R>=5?GOLD:SILVER; s+=ln('M84 102 H116 M84 102 V130 M116 102 V130 M84 130 H116 M84 116 H116',LTH_D,1.5)+[[88,108],[100,108],[112,108],[88,122],[112,122],[100,122]].slice(0,n).map(([x,y])=>c(x,y,4,col,dk(col,.35),1)+c(x-1,y-1,1.2,'#ffffffaa')).join(''); }
    if(R>=7) s+=p('M76 132 Q100 138 124 132 L124 138 Q100 144 76 138 Z','#f4f1ea','#cfc8b8',.8)+c(100,138,3.5,'#f4f1ea','#cfc8b8',.8)+p('M98 140 l-4 12 l4 0 Z M102 140 l4 12 l-4 0 Z','#f4f1ea','#cfc8b8',.8);
  }
  // sword on his right hip once his hands are full, vine staff from Centurio
  if(whole&&R>=4) s+=ln('M58 124 L86 174','#7a5230',3.5)+[[64,135],[72,149],[80,163]].map(([x,y])=>c(x,y,2,'#5e3a1a')).join('');
  if(has('hands',[3,4,5],-1)) s+=ln('M73 134 L65 172',LTH_D,6)+ln('M71.6 141 L71 145 M67.6 159 L67 163',BRZ,7)+c(74,130,3.5,BRZ)+r(68,131,12,3,1,BRZ,0,0,'transform="rotate(12 74 132)"');
  // arms
  if(whole){ s+=B.arms(C.skin)+(body===2?B.short(IRON):B.short(C.livery))+(body===5?ln('M80 96 L77 108 M120 96 L123 108',CREAM,15):''); if(R>=6) s+=ln('M69.6 108 L83.2 111.6 M116.8 111.6 L130.4 108',GOLD,3); }
  // what he holds
  if(has('hands',[2],2)) s+=g('rotate(-10 67 148)',p('M64 140 L64 98 L67 88 L70 98 L70 140 Z','#e6ecf2',SILVER_D,1)+ln('M67 96 V138',SILVER_D,.8)+r(59,138,16,5,2,BRZ)+r(64,143,6,10,1,CREAM)+c(67,155,4,BRZ));
  if(has('hands',[3],3)) s+=g('rotate(-12 67 148)',ln('M60 216 L72 92',WOODR,3.5)+ln('M72 92 L73 84',BRZ,5.5)+ln('M73 84 L76.5 32',IRON_D,1.8)+p('M74.5 33 L77 20 L79.5 33 Z',IRON,IRON_D,.8));
  if(has('hands',[4],4)) s+=g('rotate(-14 67 148)',ln('M62 216 L73 34',WOODR,3)+p('M66 24 L66 14 L68 14 L68 22 L69.5 22 L69.5 11 L71.5 11 L71.5 22 L73 22 L73 12 L75 12 L75 22 L76.5 22 L76.5 15 L78.5 15 L78.5 26 Q78 32 72 32 Q66 32 66 24 Z',SILVER,SILVER_D,.8)+ln('M63 40 H83',GOLD,2)+ln('M63 40 v14 M83 40 v14',PLUME,2.4)+[56,68,80,92,104].map((y,i)=>c(70.9-(i*.7),y,5,i%2?GOLD:SILVER,SILVER_D,1)).join('')+p('M60 114 Q68 124 76 114 Q68 120 60 114 Z',SILVER,SILVER_D,.8));
  if(has('hands',[5],5)) s+=g('rotate(-14 67 148)',(h.sil?'':c(73,30,22,`url(#${u}-glow)`))+ln('M62 216 L73 44',WOODR,3)+e(73,48,9,4,'none','#5a8a3a',2.5)+p('M73 30 C66 22 58 18 50 20 C56 24 59 28 63 32 C59 34 57 36 59 38 C63 36 67 36 69 38 L71 44 L75 44 L77 38 C79 36 83 36 87 38 C89 36 87 34 83 32 C87 28 90 24 96 20 C88 18 80 22 73 30 Z',GOLD,GOLD_D,1)+c(73,27,3.2,GOLD,GOLD_D,.8)+p('M75 27 l4 1 l-4 1.5 Z',GOLD_D)+ln('M64 44 l6 -2 l-3 3 l8 -2',GOLD_D,1.4));
  if(whole) s+=B.hands(C);
  if(has('hands',[1,2,3,4,5],1)) s+=p('M112 98 Q137 92 162 98 L162 192 Q137 198 112 192 Z',C.livery,'#00000040',1.5)+p('M112 98 Q116 96 121 95.5 L121 195 Q116 194 112 192 Z','#00000026')+p('M162 98 Q158 96 153 95.5 L153 195 Q158 194 162 192 Z','#00000026')+p('M112 98 Q137 92 162 98 L162 192 Q137 198 112 192 Z','none',BRZ,3)+p('M120 116 Q128 106 137 113 Q146 106 154 116 Q146 112 137 120 Q128 112 120 116 Z',GOLD)+p('M120 176 Q128 186 137 179 Q146 186 154 176 Q146 180 137 172 Q128 180 120 176 Z',GOLD)+ln('M137 100 V134 M137 156 V190',GOLD,1.5)+ln('M118 104 l4 4 l-3 2 l4 4 M156 104 l-4 4 l3 2 l-4 4 M118 188 l4 -4 l-3 -2 l4 -4 M156 188 l-4 -4 l3 -2 l-4 -4',GOLD,1.3)+c(137,146,9,BRZ_L,BRZ_D,1.5)+c(134,143,3,'#ffffff88');
  // head: face hidden behind the cavalry mask
  if(whole){ s+=B.head(C)+B.face(L.head!==4,L.head!==4); if(L.head===0) s+=B.hair(C); }
  const crossCrest=whole&&R>=4&&L.head>=1;
  if(has('head',[1],1)) s+=p('M72 60 Q72 28 100 26 Q128 28 128 60 Z',BRZ,BRZ_D,1.5)+p('M68 60 Q100 66 132 60 L132 64 Q100 70 68 64 Z',BRZ_D)+c(100,24,4,BRZ_L,BRZ_D,1)+p('M72 62 L84 62 L86 84 Q80 90 74 84 Z',BRZ,BRZ_D,1)+p('M128 62 L116 62 L114 84 Q120 90 126 84 Z',BRZ,BRZ_D,1)+p('M84 34 Q92 29 100 29','none','#ffffff88',2);
  if(has('head',[2,3],2)||has('head',[],3)) s+=p('M72 58 Q72 26 100 24 Q128 26 128 58 Z',IRON,IRON_D,1.5)+ln('M100 24 V54 M74 40 Q100 34 126 40',IRON_D,2.2)+p('M70 54 Q100 46 130 54 L130 59 Q100 51 70 59 Z',BRZ)+r(97,19,6,6,1,BRZ)+p('M70 58 L86 60 L88 86 Q80 94 72 88 Z',IRON,IRON_D,1.2)+p('M130 58 L114 60 L112 86 Q120 94 128 88 Z',IRON,IRON_D,1.2)+c(79,74,2.4,BRZ)+c(121,74,2.4,BRZ);
  if(has('head',[4],4)) s+=p('M70 64 Q68 24 100 22 Q132 24 130 64 Z',BRZ,BRZ_D,1.5)+[[82,34],[92,29],[104,29],[116,34],[78,46],[122,46],[90,40],[110,40]].map(([x,y])=>p(`M${x-4} ${y} q4 -5 8 0`,'none',BRZ_D,1.4)).join('')+p('M76 50 Q100 44 124 50 Q126 76 112 88 Q100 94 88 88 Q74 76 76 50 Z','#dfe4ea','#9aa3ad',1.5)+p('M84 62 Q90 58 96 62 Q90 65 84 62 Z M104 62 Q110 58 116 62 Q110 65 104 62 Z','#1c1c1c')+ln('M100 62 L98 74 L102 74 M94 80 Q100 83 106 80','#9aa3ad',1.4)+c(86,72,3,'#ffffff55');
  if(has('head',[5],5)) s+=p('M72 60 Q72 26 100 24 Q128 26 128 60 Z','#d4a24a',BRZ_D,1.5)+p('M70 54 Q100 44 130 54 L130 60 Q100 51 70 60 Z',GOLD,GOLD_D,1)+p('M70 58 L86 60 L88 86 Q80 94 72 88 Z','#d4a24a',BRZ_D,1.2)+p('M130 58 L114 60 L112 86 Q120 94 128 88 Z','#d4a24a',BRZ_D,1.2)+p('M76 66 l4 -6 l3 6 Z M124 66 l-4 -6 l-3 6 Z',BRZ_D)+r(97,8,6,18,1,BRZ);
  // crests: front to back (narrow from the front), crosswise for a centurion (wide)
  if(crossCrest) s+=p(L.head===5?'M58 40 Q100 -22 142 40 Q100 6 58 40 Z':'M62 44 Q100 -6 138 44 Q100 18 62 44 Z',PLUME,'#7a0b14',1)+ln(L.head===5?'M70 28 L76 34 M84 14 L88 24 M100 8 V20 M116 14 L112 24 M130 28 L124 34':'M74 32 L79 37 M86 22 L89 29 M100 18 V26 M114 22 L111 29 M126 32 L121 37','#7a0b14',1.2);
  else{ if(has('head',[3],3)) s+=p('M94 22 Q91 0 100 -4 Q109 0 106 22 Z',PLUME,'#7a0b14',1)+ln('M97 18 L96 4 M100 18 V0 M103 18 L104 4','#7a0b14',1);
    if(has('head',[5],5)) s+=p('M95 10 Q86 -18 100 -32 Q114 -18 105 10 Z','#ffd166','#b8860b',1)+ln('M98 6 L94 -14 M100 6 V-26 M102 6 L106 -14','#b8860b',1); }
  if(whole&&R>=8) s+=[[-1,1],[1,1]].map(([sx])=>[0,1,2,3,4].map(i=>{const x=100+sx*(26-i*5),y=49+i*1.5;return e(x,y-2,4.5,2.2,'#5a8a3a','#3d6b27',.6,`transform="rotate(${sx*(20-i*8)} ${x} ${y-2})"`)+e(x+sx*2,y+2,4.5,2.2,'#6fa44a','#3d6b27',.6,`transform="rotate(${-sx*(10+i*6)} ${x+sx*2} ${y+2})"`);}).join('')).join('')+c(100,53,2.2,'#d4a24a');
  return s;
}
function emblemRoman(R:number):string{
  const BRZ='#c58b3a',BRZ_D='#8a5a1e';
  if(R===0) return g('rotate(-35 20 20)',r(17,3,6,24,2,'#a8743f','#6b4226',1)+r(12,26,16,4,1,'#6b4226')+r(18,30,4,7,1,'#6b4226'));
  if(R===1) return p('M9 3 Q20 22 31 3','none','#5e3a1a',1.5)+r(13,17,14,18,2,'#8d8d8d','#5f5f5f',1)+ln('M16 23 h8 M16 27 h8 M16 31 h5','#5f5f5f',1);
  if(R===2) return p('M8 12 Q20 40 32 12','none',GOLD,5)+ln('M10 18 l2 -2 M13 24 l2 -2 M17 28 l2 -1 M22 28 l1 -2 M26 25 l1 -2 M29 19 l1 -2',GOLD_D,1)+c(8,12,4,GOLD,GOLD_D,1)+c(32,12,4,GOLD,GOLD_D,1);
  if(R===3) return c(20,20,13,SILVER,SILVER_D,2)+c(20,20,8,'none',SILVER_D,1)+c(17,17,3,'#ffffffaa');
  if(R===4) return ln('M6 36 L34 8','#7a5230',3)+p('M10 30 Q10 14 20 13 Q30 14 30 30 Z',BRZ,BRZ_D,1)+p('M2 18 Q20 -6 38 18 Q20 6 2 18 Z','#c1121f','#7a0b14',1);
  if(R===5) return [[12,14],[28,14],[20,28]].map(([x,y])=>c(x,y,8,GOLD,GOLD_D,1.2)+c(x-2,y-2,2,'#ffffffaa')).join('');
  if(R===6) return e(20,20,15,9,'none',GOLD,5)+e(20,20,15,9,'none',GOLD_D,1)+ln('M8 16 l3 -2 M14 12 l3 -1 M24 12 l3 1 M30 15 l3 2',GOLD_D,1);
  if(R===7) return p('M4 14 Q20 22 36 14 L36 20 Q20 28 4 20 Z','#f4f1ea','#cfc8b8',1)+c(20,22,4,'#f4f1ea','#cfc8b8',1)+p('M17 25 l-5 12 l5 0 Z M23 25 l5 12 l-5 0 Z','#f4f1ea','#cfc8b8',1);
  return [-1,1].map(sx=>[0,1,2,3,4].map(i=>{const a=(200+i*30)*Math.PI/180,x=20+sx*Math.cos(a)*-14,y=24+Math.sin(a)*-14;return e(x,y,4.5,2.2,'#5a8a3a','#3d6b27',.6,`transform="rotate(${sx*(i*30-60)} ${x} ${y})"`);}).join('')).join('')+c(20,36,2.4,GOLD);
}

// ---------- each hero's home ground ----------
function scene(id:Profession,u:string):string{
  const sky=(a:string,b:string)=>`<defs><linearGradient id="${u}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`+r(0,0,240,240,0,`url(#${u}-sky)`);
  if(id==='rock') return sky('#2d1446','#140b22')+[10,34,58,82,106,130,154,178,202,226].map(x=>ln(`M${x} 8 Q${x+7} 100 ${x} 206`,'#ffffff0d',10)).join('')+ln('M0 6 H240','#4a4a55',4)+r(0,206,240,34,0,'#3a2a20')+ln('M0 216 H240 M0 226 H240','#00000040',1)+ln('M0 206 H240','#5a4030',2);
  if(id==='civil') return sky('#7fc4ea','#dff2fb')+e(40,40,22,8,'#ffffffcc')+e(56,34,14,8,'#ffffffcc')+e(190,58,24,7,'#ffffffaa')+p('M0 198 Q40 186 80 194 Q130 182 180 192 Q214 186 240 192 V206 H0 Z','#8fbf8c')+ln('M18 206 V150','#888',2)+p('M18 150 L42 154 L42 160 L18 164 Z','#ff7b00')+ln('M26 151.5 V162.5 M34 153 V161','#ffffff',2.5)+r(0,206,240,34,0,'#7d838b')+ln('M0 228 Q120 214 240 222','#ffd166',2);
  if(id==='naval') return sky('#7fbbe3','#d6ecf7')+e(196,40,26,7,'#ffffffaa')+r(0,170,240,36,0,'#2f6f9f')+ln('M10 180 h16 M60 186 h20 M120 178 h14 M170 192 h18 M210 182 h14','#ffffff55',1.4)+p('M8 170 L52 170 L48 176 L12 176 Z','#5f6873')+r(26,160,8,10,0,'#5f6873')+ln('M30 160 V150','#5f6873',1.5)+r(0,206,240,34,0,'#6b7078')+ln('M0 222 H240','#ffffff55',1.4,'stroke-dasharray="12 10"');
  return sky('#f0b878','#fbe7c6')+c(196,52,14,'#fff3d0')+p('M0 186 Q60 160 120 180 Q180 162 240 178 V206 H0 Z','#b9a26a')+ln('M150 176 v-8 M156 175 v-8 M162 174 v-8 M168 173 v-8 M174 172 v-8 M180 171 v-8 M186 170 v-8','#7a6040',2)+p('M6 206 L26 172 L46 206 Z','#e8d8b0','#b8a070',1)+p('M36 206 L54 178 L72 206 Z','#ddc99c','#b8a070',1)+ln('M26 172 V206 M54 178 V206','#b8a070',1)+r(0,206,240,34,0,'#b8956a')+[[20,218],[60,230],[150,222],[200,234],[226,216]].map(([x,y])=>e(x,y,5,2,'#a07e55')).join('');
}

const defs=(u:string)=>`<defs><pattern id="${u}-mail" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0 2.4 a2.5 2 0 0 1 5 0" fill="none" stroke="#6d7680" stroke-width=".9"/></pattern><pattern id="${u}-scale" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M0 0 Q3.5 7 7 0" fill="none" stroke="#8a5a1e" stroke-width="1.2"/></pattern><pattern id="${u}-seq" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="#ffffff" fill-opacity=".65"/><circle cx="4" cy="4" r=".9" fill="#f2c14e"/></pattern><pattern id="${u}-skid" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#ffffff" fill-opacity=".12"/></pattern><radialGradient id="${u}-glow"><stop offset="0" stop-color="#fff6c8" stop-opacity=".9"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient><radialGradient id="${u}-gglow"><stop offset="0" stop-color="#8dffa8" stop-opacity=".9"/><stop offset="1" stop-color="#8dffa8" stop-opacity="0"/></radialGradient><radialGradient id="${u}-burst" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#f6c66b"/><stop offset=".6" stop-color="#b5651d"/><stop offset="1" stop-color="#3a1d0c"/></radialGradient><linearGradient id="${u}-visor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset=".5" stop-color="#9a6b2a"/><stop offset="1" stop-color="#3b2a4a"/></linearGradient><filter id="${u}-sil"><feFlood flood-color="#8a93a6"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>`;
const palm=(x:number,C:Colors)=>c(x,154,8,C.skin)+ln(`M${x-5} 150 V140 M${x-1.7} 149 V137 M${x+1.7} 149 V137 M${x+5} 150 V141`,C.skin,3.4)+ln(`M${x-7} 156 L${x-11} 150`,C.skin,3.4);
const EMPTY:Record<Slot,(C:Colors)=>string>={head:C=>B.head(C)+B.face()+B.hair(C),hands:C=>palm(86,C)+palm(114,C),ride:()=>B.boots('#1d1d22','#000'),body:C=>p(torsoD(150),C.livery),guitar:()=>''};
// ---------- drawing a hero ----------
export type ArtHero = Exclude<Profession, 'knight'>;
const DRAW: Record<ArtHero, (h: Ctx) => string> = { rock: drawRock, civil: drawCivil, naval: drawNaval, roman: drawRoman };
const EMBLEM: Record<ArtHero, (R: number) => string> = { rock: emblemRock, civil: emblemCiv, naval: emblemNaval, roman: emblemRoman };

/** Text from the player, made safe to put in markup. */
export const esc = (s: string): string => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

export interface ArtOptions {
  kind: ArtHero;
  look: Look;
  colors: Colors;
  rank: number;
  /** The naval aviator's call sign (painted on his helmet and guitar). */
  callSign: string;
  /** Unique per picture on the page (pattern and gradient ids). */
  uid: string;
  only?: { slot: Slot; level: number };
  silhouette?: boolean;
  /** full: with his vehicle or animal; standing: without it; portrait: head and shoulders. */
  view?: 'full' | 'standing' | 'portrait';
  /** Draw his home ground behind him. */
  scene?: boolean;
}

/**
 * Only the patterns, gradients and filters a picture uses: the armory shows 31 pictures at once, and
 * each would otherwise carry all of them (about 25 extra nodes apiece).
 */
function usedDefs(u: string, markup: string): string {
  const all = defs(u).match(/<(pattern|radialGradient|linearGradient|filter)\b[\s\S]*?<\/\1>/g) ?? [];
  const used = all.filter((d) => markup.includes(`url(#${/id="([^"]+)"/.exec(d)![1]})`));
  return used.length ? `<defs>${used.join('')}</defs>` : '';
}

/** The inside of a hero's <svg>: defs, then him (or one of his items). */
export function heroSVG(o: ArtOptions): string {
  const { kind, only } = o;
  const view = only ? 'full' : (o.view ?? 'full');
  // Standing or in a portrait, rides that stand beside him (vans, planes, horses) stay out of the picture.
  const L: Look = view === 'full' ? o.look : { ...o.look, ride: Math.min(o.look.ride, HERO_KINDS[kind].rideFrom - 1) };
  const has = (slot: Slot, levels: number[], item: number): boolean => {
    if (only) return only.slot === slot && only.level === item;
    if (view === 'portrait' && slot !== 'head' && slot !== 'body') return false;
    return levels.includes(L[slot]);
  };
  const u = o.uid;
  const h: Ctx = { C: o.colors, L, R: o.rank, only, whole: !only, full: !only && view === 'full', sil: !!o.silhouette, uid: u, cs: esc(o.callSign), has };
  const art = DRAW[kind](h);
  const drawn = only && !art ? EMPTY[only.slot](o.colors) : art;
  const body = (o.scene ? scene(kind, u) : '') + (o.silhouette ? `<g filter="url(#${u}-sil)">${drawn}</g>` : drawn);
  return usedDefs(u, body) + body;
}

/** His rank badge on its own, in a -4 -4 48 48 box. */
export const heroEmblem = (kind: ArtHero, rank: number): string => EMBLEM[kind](rank);
