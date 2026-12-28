import {items,worn,colors} from './gear.js';
function regalia(o,r,portrait=false){
 for(let j=0;j<6;j++){
  const u=worn(o,j);if(!u)continue;
  const it=items[u.id],metal=colors[it.tier],cloth=['#386195','#8f58c9','#763952','#287665','#d1ad66'][it.set]||'#b17825',shine=u.plus===5?'#ffdf69':metal;
  if(j===2&&!o.gear.hide){
   const x=portrait?10:8,y=portrait?6:4,w=portrait?28:16;
   r(x+3,y-2,w-6,4,cloth);r(x,y,w,4,cloth);r(x,y+3,w,2,metal);
   r(x+w/2-2,y+1,4,5,shine);r(x+w/2-1,y+1,2,2,'#fff');
   for(const a of [x,x+w-2])r(a,y+2,2,7,metal);
  }
  if(portrait){if(j===3)for(const a of [3,33]){r(a,39,12,9,cloth);r(a,39,12,2,metal)}continue}
  if(j===3){for(const a of [6,20]){r(a,22,6,6,cloth);r(a,22,6,2,metal)}r(10,33,12,2,metal)}
  if(j===5){r(14,26,4,4,shine);r(15,26,2,2,'#fff')}
  if(j===4)for(const a of [10,18])r(a,38,4,2,metal);
  if(j===0){r(25,24,2,9,metal);r(24,23,4,3,shine)}
  if(j===1){r(5,28,5,7,cloth);r(5,28,5,2,metal);r(7,31,2,2,shine)}
 }
}
// Procedural pixel art: every sprite in the game is drawn here in code.
export const OUT = '#1b1420';

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
}

export function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

// ---------- Character options ----------
export const SKIN_TONES = ['#fbe3d0', '#f3cfb3', '#e8b896', '#d9a07a', '#c68863', '#a96e4b', '#8d5a3b', '#6f442b', '#55321f', '#3b2216',
  '#8fae7a', '#7a9bc0', '#9a9aa6', '#b39bc8'];
export const HAIR_COLORS = ['#1f1a1a', '#4a2f1d', '#7a4f2a', '#8c3b22', '#d8b25a', '#e8e2cc', '#9a9a9a', '#b8392b', '#3d5fb0', '#3f8f5a', '#7b4fb0'];
export const EYE_COLORS = ['#3b2414', '#3a6fc4', '#3f8f4a', '#8a6a2f', '#6b7380', '#7b4fb0', '#c88a1e'];
export const HAIR_STYLES = ['short', 'long', 'ponytail', 'curly', 'braids', 'mohawk', 'topknot', 'twin buns', 'bald'];
export const FRAMES = ['slim', 'standard', 'broad'];

export const CLASS_LOOK = {
  shieldwarden: { main: '#8a93a6', trim: '#2f5fa8', pants: '#4a4f5c', boots: '#3a2a1e', tabard: true },
  ciphermage: { main: '#5b3a8c', trim: '#d4a017', pants: '#3d2760', boots: '#2a1e2e', robe: true },
  pathfinder: { main: '#3f6b3a', trim: '#7a4f2a', pants: '#5a4630', boots: '#3a2a1e', cloak: true },
  mender: { main: '#e8e2d0', trim: '#c9a227', pants: '#bdb59f', boots: '#6b4a2a', robe: true },
  shadowblade: { main: '#3a3a46', trim: '#7b2d4f', pants: '#2a2a33', boots: '#1e1e24', hood: true },
};

const relics={"props":[".....yy.....","..yyyggyyy..",".yggggggggy.",".gbvvwwvvbg.",".gbvvwwvvbg.",".gbwwwwwwbg.",".gbvvwwvvbg.",".gbvvwwvvbg.",".gbbvwwvbbg.","..gbvvvvbg..","..gbbbbbbg..","...ggbbgg...","....yggy....",".....gg.....",".....w......","....wcq.....","...wcqcq....","..wcqcqqq...","..cqcqqqq...",".y.qqqqq.y..",".gy.qqq.yg..","..gy.q.yg...","...gyyyg....","....gbg.....","....ybg.....",".....g......",".....b......",".....b......","..........w.",".........ws.","........wsd.",".......wsd..","......wsd...",".....wsd....","....wsd.....",".g.wsd......","..ggd.......","..dgg.......",".db..g......","db..........","............","............",".....yy.....","....yggy....","...ygwwgy...","..ygwccwgy..","..ggcqqcgg..","...ggccgg...","....yggy....",".....gg.....","....g..g....","...g....g...","..y......y..","............","............","............",".....ggg....","....gyyyg...","...yg...b...","...gb..yg...","...gb..g....","....gb......",".....gb.....",".....gb.....","....yyg.....","....gb......","....gb......","....gb......","....gb......","....gb......"],"legend":{"y":"#fff5a4","g":"#e3a849","b":"#85412e","w":"#fbfff1","v":"#3768ba","c":"#78ffff","q":"#8659e0","d":"#464968","s":"#9bc4d8"}}
export function artist(ctx,unit=1,X=0,Y=0){
 function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(X+Math.round(unit*x),Y+Math.round(unit*y),Math.max(1,Math.round(w*unit)),Math.max(1,Math.round(h*unit)))}
 function poly(c,...pts){
 let ys=pts.filter((_,i)=>i%2),lo=Math.min(...ys),hi=Math.max(...ys)
 for(let y=Math.round(lo*unit);y<hi*unit;y++){
 let edges=[],v=(y+.5)/unit
 for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
 let a=pts[i+1],b=pts[j+1];if((v>=a)!=(v>=b))edges.push(Math.round((pts[i]+(pts[j]-pts[i])*(v-a)/(b-a))*unit))}
 edges.sort((a,b)=>a-b);ctx.fillStyle=c
 for(let i=0;i<edges.length;i+=2)ctx.fillRect(X+edges[i],Y+y,edges[i+1]-edges[i],1)
 }}
 function oval(x,y,w,h,c){for(let j=-Math.floor(h*unit);j<=h*unit;j++){let d=Math.round(w*unit*Math.sqrt(1-(j/(h*unit))**2));ctx.fillStyle=c;ctx.fillRect(X+Math.round(x*unit)-d,Y+Math.round(y*unit)+j,d*2+1,1)}}
 function item(i,x,y,z=1,flip=false){relics.props.slice(i*14,i*14+14).forEach((row,j)=>[...row].forEach((k,l)=>{if(k!=='.')r(x+(flip?11-l:l)*z,y+j*z,z,z,relics.legend[k])}))}
 return [r,poly,oval,item]
}
// The same palette and equipment drive every view of a saved Warden.
function character(o) {
 const i = ({shieldwarden:0,ciphermage:1,shadowblade:2,pathfinder:5,mender:6})[o.cls] ??
   (o.look?.regalia === 'guild' ? 3 : o.look?.regalia === 'elder' ? 4 : 7);
 const base = (/^#[0-9a-f]{6}$/i.test(o.dye) ? o.dye : null) ?? ['#3160ac','#743db4','#494359','#285097','#87502d','#34734c','#ebdbb8',o.look?.main][i];
 const glow = ['#84bfff','#70f6fd','#ff6d75','#7cc6ff','#ffbe68','#bce789','#34c894',o.look?.trim][i];
 const hair = i===3 ? '#c9c8db' : o.hairColor;
 const palette = ['#21172b',base,shade(base,-.46),shade(base,.35),'#f2b952','#fff1ac',o.skin,shade(o.skin,-.25),shade(o.skin,.26),hair,shade(hair,-.42),shade(hair,.27),glow];
 return {i,palette,elf:o.ancestry==='elf',br:!!o.beard,hood:(i===2 && o.hood!=='down')||!!o.look?.hood};
}

function drawPortrait(ctx,o,exp){
 const {i,palette,elf,br,hood}=character(o);
 const happy=exp===1||exp===4;
 const [k,m,d,l,g,y,f,u,a,h,b,v,c]=palette
 const [r,p,e,item]=artist(ctx)
 const left=o.frame==='broad'?9:o.frame==='slim'?11:10,right=48-left,eye=5
 r(0,0,48,48,'#191c32'); e(24,24,24,24,d); e(24,24,21,21,m)
 for(let z=0;z<18;z++)r(z*7%48,z*17%42,1,1,'#ffe293')
 const side=i===0?'#9dbada':i===3?'#8d9abd':l
 p(k,0,48,0,39,14,32,34,32,48,39,48,48)
 p(m,0,48,0,40,16,32,32,32,48,40,48,48)
 p(d,20,48,32,33,48,40,48,48)
 if(o.hair==="long"){e(24,21,18,19,b);r(8,16,32,21,b)}
 r(18,28,12,11,u)
 for(let j of [0,1]){
 ctx.save();if(j){ctx.translate(ctx.canvas.width,0);ctx.scale(-1,1)}
 p(k,0,46,1,38,12,32,20,38,16,43,11,48,0,48)
 p(side,0,44,2,38,12,33,19,38,14,43,7,44)
 p(i===0||i===3?'#dae7f8':shade(l,.25),2,39,11,34,15,36,8,37)
 p(d,0,46,11,43,17,38,13,47,4,48)
 p(g,0,44,10,42,16,38,11,44,0,47)

 p(d,11,31,24,38,24,48,15,41)
 p(g,12,32,24,39,24,41,15,36)
 if(elf){p(k,1,15,16,21,16,28,7,24);p(f,3,17,16,22,14,27,7,23);p(u,6,20,14,22,13,25);r(8,24,2,3,g);r(8,27,1,2,y)}
 else{e(left,22,3,4,k);e(left,22,2,3,u)}
 ctx.restore()}
 const chin=36
 p(k,left-1,12,16,5,32,5,right+1,12,right+1,25,32,32,26,chin+1,21,chin+1,14,32,left-1,25)
 p(u,left,12,16,6,32,6,right,12,right,25,31,32,26,chin,21,chin,14,31,left,25)
 p(f,left,13,16,7,29,7,right-2,13,right-3,25,27,chin-2,21,chin-1,14,30,left,24)
 p(a,left+1,14,16,10,21,13,17,17,left+1,19)
 if(o.hair==='bald'&&!br&&!hood){
 e(24,13,13,10,u);e(23,13,12,10,f);e(19,8,4,2,a)
 }else if(!hood&&o.hair!=='bald'){
 e(24,11,26-left,10,b)
 p(b,left-2,21,left-3,9,13,3,22,1,33,3,right+2,11,right,23,31,13,24,9,17,16,14,15)
 p(h,left-2,19,left-2,8,14,3,25,1,35,5,right+1,12,right,18,29,10,24,8,17,14,16,12)
 p(v,left,10,16,4,26,3,17,6,left,13)
 p(v,26,4,33,6,right,12,32,9)
 p(h,18,6,25,6,21,13,18,15,19,11,12,16)
 if(i===0){p(h,12,8,10,1,19,6,25,0,27,5,34,1,33,9);p(v,11,2,18,6,14,6)}
 if(o.hair==="long"){p(h,10,11,15,10,11,20,13,33,8,38,10,29,8,21);p(v,11,13,12,15,10,24,9,19);p(h,32,8,38,13,38,28,42,37,36,33,34,18)}
 if(i===3){p(g,10,9,24,12,38,8,25,15,23,15);p(y,20,11,24,8,28,11,24,16);p(m,22,11,24,9,26,11,24,14)}
 }else if(br){
 e(24,14,14,11,k);e(24,14,13,10,u);e(23,14,12,10,f);e(19,8,4,2,a)
 r(17,11,12,1,u);r(19,13,9,1,u)
 for(let x of [left-2,right-2]){e(x+2,17,4,7,b);e(x+2,16,3,6,h)}
 }else{
 p(k,3,36,5,12,13,4,25,0,37,5,43,14,46,37,36,29,33,18,23,13,14,17,11,29)
 p(m,4,34,6,12,14,5,25,1,37,6,42,15,45,35,38,27,34,16,23,11,13,16,9,29)
 p(l,6,25,8,11,19,5,28,4,13,10)
 p('#b94d59',6,31,11,16,23,10,35,15,40,29,34,17,23,12,12,17)
 }
 for(let j of [0,1]){
 ctx.save();if(j){ctx.translate(ctx.canvas.width,0);ctx.scale(-1,1)}
 let x=17,ex=x-eye/2
 if(exp===2||exp===3)p(k,ex-2,18,21,15,21,17,ex-2,20);else p(br?b:k,ex-2,happy?17:16,ex+1,16,21,18,21,19,ex-2,18)
 if(i===4)r(ex-2,16,7,2,h)
 if(exp===3){r(ex,22,eye+1,1,k)}else{
 r(ex-1,20,eye+2,1,k);r(ex,21,eye+1,4,'#fff9dc')
 r(ex+1,21,eye-1,4,o.eyes);r(ex+2,21,Math.max(1,eye-3),3,k)
 r(ex+1,21,1,1,'#fff');r(ex+2,25,2,1,u)
 }
 {
 r(ex-1,26,4,1,shade(u,.12));r(ex-2,25,2,1,'#ce766b')
 if(exp!==3){r(ex-1,19,5,1,k);r(ex-2,19,2,1,k);r(ex+1,21,2,2,'#fff');r(ex+2,24,2,1,c)}
 }
 ctx.restore()}
 {p(u,24,21,26,27,22,27);r(23,26,2,1,a)}
 r(21,30,6,1,'#793f3f');if(exp===2)e(24,30,2,1,k);if(happy){r(20,29,2,1,k);r(26,29,2,1,k);r(22,30,4,1,'#fff')}
 if(br){p(b,10,22,17,28,24,27,31,28,38,21,37,33,29,44,23,48,15,41,10,34)
 p(h,11,24,16,29,22,31,32,28,37,23,35,34,27,43,23,47,15,38)
 p(v,12,26,18,31,17,35,23,42,16,37)
 p(b,24,32,32,29,26,40);e(24,31,5,2,k);p(v,24,27,34,32,29,32,24,30,15,33,18,29);r(20,41,8,2,g)}
 if(hood){p('#411831',7,24,24,28,40,23,35,37,26,42,12,36);p('#ae304b',7,24,24,28,40,23,34,29,20,32);p('#822444',10,30,25,34,37,28,27,38,12,34);r(17,29,9,1,'#eb6367')}
 {
 if(!hood&&!br&&o.hair!=='bald'){
 p(v,13,7,21,3,18,7,14,10,16,7);p(b,22,9,32,7,39,14,32,11,27,12,30,9,23,14)
 if(i===3){p(y,19,11,24,7,29,11,24,16);p(c,21,11,24,9,27,11,24,14)}
 if(i===0){r(15,26,1,1,'#905343');r(12,25,1,1,'#905343');r(33,26,1,1,'#905343')}
 if(elf){r(7,25,2,4,g);r(7,28,2,2,c);r(39,25,2,5,g);r(39,29,2,2,c)}
 }
 if(hood)p('#e46465',8,25,21,28,34,26,24,30,16,29)
 for(let j of [3,40]){r(j,39,4,4,k);r(j,39,3,3,g);r(j,39,2,1,y)}
 }

 if(!hood){
 if(o.hair==='curly')for(let x=9;x<=39;x+=5){e(x,6+Math.abs(24-x)/3,5,5,b);e(x,5+Math.abs(24-x)/3,4,4,h)}
 if(o.hair==='braids')for(let x of [9,38])for(let n=0;n<7;n++){e(x+n%2,13+n*4,2,3,n===6?g:h);r(x,12+n*4,1,2,v)}
 if(o.hair==='topknot'){e(24,5,8,5,b);e(23,4,6,4,h);r(19,8,11,2,g);r(20,2,5,1,v)}
 if(o.hair==='twin buns')for(const x of [8,40]){e(x,9,7,7,b);e(x,8,6,6,h);r(x-3,5,5,2,v);r(x-3,14,6,2,g)}
 if(o.hair==='mohawk'){p(h,18,13,20,1,29,0,27,14);r(22,1,2,10,v)}
 if(o.hair==='ponytail'){e(38,10,6,7,b);r(34,6,3,6,g);p(h,38,7,45,8,47,29,41,21)}
 if(o.ancestry==='orcblood')for(let x of [18,28])p('#fff5ce',x,32,x,27,x+3,32)
 }
 if(!br&&!hood)item(3,18,37)
 if(i===5){p('#194c38',0,32,16,39,24,48,13,48);r(6,38,3,3,g)}
 if(i===6){e(24,42,4,5,g);e(24,42,3,4,'#12855b');r(23,39,2,2,'#afffd6')}
 if(i===0)item(0,2,35);if(i===1)item(1,1,25);if(i===2)item(2,32,33);if(i===4)item(4,0,32)
}

function spriteFrame(o,dir,frame){
 const {i,palette,elf,br,hood}=character(o)
 const step=[0,3,-3,0,0][frame], lift=+(frame===1||frame===2||frame===3)
 const [sheet,ctx]=canvas(32,48),[r,p,e,item]=artist(ctx)
 const [k,m,d,l,g,y,f,u,a,h,b,v,c]=palette

 const top=19,wide=o.frame==='broad'?9:o.frame==='slim'?7:8
 const side=dir===1||dir===2
 if(dir===2){ctx.translate(32,0);ctx.scale(-1,1)}
  for(let j of [-1,1]){
 let x=16+j*(side?2+step:4)+Math.round(step/2),foot=45-Math.max(0,j*step)
 r(x-3,34,6,foot-32,k);r(x-2,35,4,foot-35,d);r(x-3,foot-3,7,5,k);r(x-2,foot-3,5,3,'#653833');r(x-2,foot-3,5,1,g)}
 ctx.translate(0,-lift)
 p(k,9,top-4,22,top-4,27,38,29,42,19,41,16,43,4,42)
 p(d,10,top-4,21,top-4,26,38,27,41,14,39,6,41)
 p(m,11,top-1,21,top-1,25,39,21,38,17,34,10,39,7,40)
 r(8,top,16,17,k);r(9,top,14,16,m)
 if(i===0||i===3){r(9,top,14,12,'#a4b2cb');r(10,top+2,11,6,'#ddeafb');p(m,11,top,21,top,19,36,13,37);r(15,top+3,2,8,y);r(13,top+5,6,1,y)}
 if(i===1||i===6||o.look?.robe||i===4||i===3){p(k,10,30,22,30,26,43,6,43);p(m,11,30,21,30,25,42,7,42);r(14,32,4,10,d);r(13,32,1,10,g);r(18,32,1,10,g);r(8,40,16,1,g)}
 r(9,31,14,3,'#492833');r(14,31,4,3,g);r(15,32,2,1,k)
 for(let j of [-1,1]){
 let x=16+9*j,hand=31+Math.round(j*step/2)
 r(x-3,top+1,7,hand-top,k);r(x-2,top+1,5,hand-top-1,d)
 e(x,top+3,4,3,k);e(x,top+3,3,2,i===0||i===3?'#94aacc':m);r(x-2,top+1,4,1,i===0||i===3?'#e7ffff':l);r(x-3,top+5,6,1,g)
 r(x-2,hand-3,5,2,g);r(x-2,hand-1,5,4,k);r(x-1,hand,3,2,f)}
 let cy=top-8
 if(dir===3){
   p(d,8,18,24,18,26,40,16,42,6,40);p(m,10,19,22,19,24,38,16,40,8,38)
   p(g,16,23,20,28,16,34,12,28);p(d,16,25,18,28,16,32,14,28)
   e(16,cy,wide+1,9,k);e(16,cy,wide,8,hood?m:o.hair==='bald'?u:h)
   if(!hood&&o.hair!=="bald"){r(11,6,9,1,v);p(b,10,14,15,16,21,12,21,17,15,19)}
   if(hood)p(l,9,10,11,5,16,3,22,6,15,5)
   if(elf){r(4,11,4,2,f);r(25,11,4,2,f)}
 }else if(side){
   e(15,cy,wide+1,9,k);e(15,cy,wide,8,f)
   if(hood||o.hair!=='bald'){
     p(hood?m:h,6,10,8,5,14,2,21,3,25,9,24,18,17,19,14,9)
     if(hood){p(m,7,10,12,4,18,3,22,6,15,7,10,11);r(11,5,7,1,l)}
     else r(11,5,8,1,v)
   }
   r(6,cy+3,3,2,f);r(10,cy,3,3,k);r(10,cy,1,1,'#fff');r(11,cy+2,2,1,o.eyes)
   if(elf)p(f,17,12,26,9,19,15)
   if(br)p(h,6,15,15,17,12,27,8,24)
   if(hood)p('#b42d4e',6,14,23,16,21,21,8,20)
   r(13+step,22,6,10,d);r(13+step,29,6,2,g);r(14+step,31,4,3,f)
 }else{
 e(16,cy,wide+1,8,k);e(16,cy,wide,7,u);e(15,cy,wide-1,6,f)
 if(elf){for(let j of [-1,1]){p(k,16+j*5,cy,16+j*14,cy-3,16+j*9,cy+3,16+j*5,cy+3);p(f,16+j*6,cy+1,16+j*13,cy-2,16+j*9,cy+2);r(16+j*10,cy+2,1,2,g)}}
 for(let j of [-1,1]){let x=16+j*(3);r(x-1,cy,2,frame===4?1:3,k);if(frame!==4){r(x-1,cy,1,1,'#fff');r(x,cy+2,1,1,o.eyes)}}
 r(15,cy+5,3,1,'#93483a')
 if(hood){p(k,3,top+3,6,cy-5,15,cy-9,24,cy-6,29,top+3,22,top,22,cy,16,cy-3,10,cy,10,top)
 p(m,5,top,7,cy-5,15,cy-8,23,cy-5,27,top,23,cy,16,cy-4,9,cy)
 p(l,7,cy-2,9,cy-5,17,cy-7,12,cy-4)
 p('#b42d4e',7,cy+3,16,cy+5,25,cy+3,22,top+2,12,top+3);r(11,cy+5,7,1,'#f2606d')
 }else if(br){
 if(o.hair!=="bald"){e(16,cy-5,wide,4,h);r(12,cy-7,6,1,v)}
 e(16,cy+7,wide,5,b);p(h,8,cy+1,12,cy+5,16,cy+4,20,cy+5,24,cy+1,22,cy+11,16,cy+17,10,cy+11)
 r(14,cy+6,4,1,b);r(14,cy+13,4,2,g);r(11,cy-2,4,1,h);r(18,cy-2,4,1,h)
 }else if(o.hair!=="bald"){
 p(k,15-wide,cy+1,15-wide,cy-6,13,cy-9,20,cy-9,17+wide,cy-5,17+wide,cy+2,19,cy-3,15,cy-2,13,cy-3)
 p(h,16-wide,cy,16-wide,cy-5,14,cy-8,19,cy-8,16+wide,cy-5,16+wide,cy+1,18,cy-4,14,cy-2,14,cy-4)
 r(18-wide,cy-5,wide,1,v)
 if(i===0)p(h,10,cy-5,8,cy-10,15,cy-7,20,cy-10,21,cy-6)
 if(o.hair==="long"){r(16-wide,cy-2,2,14,h);r(15+wide,cy-2,2,13,b)}
 if(i===3){r(9,cy-4,15,1,g);r(15,cy-5,3,3,y);r(16,cy-4,1,1,m)}
 }
 {
 r(10,33,2,3,'#834234');r(10,33,2,1,g)
 if(i===4||i===1){p(l,9,top+3,16,top+8,23,top+3,19,top+10,16,top+11,12,top+8);r(15,top+8,3,3,g);r(16,top+8,1,2,c)}
 if(hood){p('#ad314c',10,24,24,29,22,32,12,28);r(18,28,2,2,g)}
 if(!i||i===3){r(7,top+2,3,1,y);r(22,top+2,3,1,y);r(7,top+7,3,1,'#95bacf');r(22,top+7,3,1,'#95bacf')}
 }
 {r(12,cy+3,2,1,'#d78072');r(19,cy+3,2,1,'#d78072')}
 }
 if(!hood){
   if(o.hair==='long'&&dir!==0){r(side?19:9,10,side?5:15,15,h);r(20,11,1,13,v)}
   if(o.hair==='ponytail'){e(22,6,4,4,b);r(22,8,4,13,h);r(22,9,4,2,g)}
   if(o.hair==='braids')for(let x of side?[22]:[8,24])for(let q=0;q<6;q++)e(x+q%2,10+3*q,2,2,q===5?g:h)
   if(o.hair==='curly')for(let x=8;x<=24;x+=4){e(x,5+Math.abs(x-16)/3,3,3,b);e(x,4+Math.abs(x-16)/3,2,2,h)}
   if(o.hair==='topknot'){e(16,3,5,3,b);e(16,2,4,2,h);r(13,5,7,1,g)}
   if(o.hair==='twin buns')for(const x of side?[23]:[7,25]){e(x,6,4,4,b);e(x,5,3,3,h);r(x-2,9,5,1,g)}
   if(o.hair==='mohawk'){r(14,1,5,7,h);r(15,1,1,6,v);r(12,1,9,2,h)}
   if(o.ancestry==='orcblood'&&dir!==3)for(let x of side?[9]:[12,19])r(x,15,2,3,'#fff3cd')
 }
 if(!i)item(0,0,25-Math.round(step/2))
 if(i===1||i===4){r(26,20,2,25,k);r(26,20,1,24,g);item(i===4?4:1,21,9);if(i===1)r(24+frame%5,6+frame%3,2,2,c)}
 if(hood){item(2,0,26,1,true);item(2,20,26)}
 if(i===3&&dir===0)item(3,10,top-1)
 if(i===5){
   p('#643a28',5,20,8,19,25,34,23,36);r(14,27,3,3,g)
   for(let j=0;j<11;j++){let x=25+Math.round(4*Math.sin(j*Math.PI/10));r(x,20+2*j,2,3,'#c67a36');r(25,20+2*j,1,2,y)}
 }
 if(i===6){r(13,22,6,6,g);r(14,23,4,4,'#138464');r(15,23,1,1,'#fff');r(22,30,3,3,g);e(23,35,3,3,'#138464');r(22,34,2,1,y)}
 regalia(o,r)
 return sheet
}
// Preserve the original three frame indices per direction and feet anchor.
export function buildCharSheet(o) {
 const [sheet,ctx]=canvas(96,240)
 const short=o.ancestry==='dwarf'||o.ancestry==='halfling'
 const height=short?40:48
 const width=o.frame==='slim'?28:o.frame==='broad'||o.ancestry==='dwarf'?32:30
 for(let dir=0;dir<4;dir++)for(let f=0;f<3;f++){
   const frame=spriteFrame(o,dir,f)
   ctx.drawImage(frame,32*f+(32-width)/2,48*dir+48-height,width,height)
 }
 for(let f=0;f<2;f++)ctx.drawImage(spriteFrame(o,0,3+f),32*f+(32-width)/2,240-height,width,height)
 return sheet
}

export function portrait(o,size=96) {
 const [src,pen]=canvas(48,48),[out,ctx]=canvas(size,size)
 out.setExpression=(expression=0)=>{
   drawPortrait(pen,o,expression || ({cheerful:1,stern:2})[o.mood] || 0)
   regalia(o,artist(pen)[0],true)
   const trim=({sun:'#ffd37a',jade:'#75bc9d',violet:'#d5a8ff'})[o.trim]
   if(trim){
     const [r]=artist(pen)
     for(const x of [0,40])for(const y of [0,40]){
       r(x,y?46:0,8,2,trim);r(x?46:0,y,2,8,trim);r(x?42:4,y?42:4,2,2,'#fff6ce')
     }
   }
   ctx.drawImage(src,0,0,size,size)
 }
 out.setExpression()
 return out
}

// Register a character sheet as a Phaser spritesheet texture
export function addCharTexture(scene, key, o) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.addCanvas(key, buildCharSheet(o));
  for (let r = 0; r < 4; r++) for (let f = 0; f < 3; f++) tex.add(r * 3 + f, 0, f * 32, r * 48, 32, 48);
  tex.add(12, 0, 0, 192, 32, 48);
  tex.add(13, 0, 32, 192, 32, 48);
  ['down', 'left', 'right', 'up'].forEach((d, r) => {
    const ak = `${key}-${d}`;
    if (scene.anims.exists(ak)) scene.anims.remove(ak);
    scene.anims.create({ key: ak, frames: [1, 0, 2, 0].map((f) => ({ key, frame: r * 3 + f })), frameRate: 8, repeat: -1 });
  });
}

// ---------- Tiles & props ----------
function speckle(ctx, x, y, w, h, base, cols, n, r) {
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < n; i++) { ctx.fillStyle = cols[Math.floor(r() * cols.length)]; ctx.fillRect(x + Math.floor(r() * w), y + Math.floor(r() * h), 1, 1); }
}

// Town ground from a grid of chars: '.' grass ',' flowers '=' path 'o' cobble 'w' water
export function groundCanvas(grid, palette = {}) {
  const T = 16, H = grid.length, W = grid[0].length;
  const [c, ctx] = canvas(W * T, H * T);
  const r = rng(42);
  const g = palette.grass || '#5b8c3a';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = grid[y][x], px = x * T, py = y * T;
    if (ch === '=') speckle(ctx, px, py, T, T, '#b08a55', ['#9c7746', '#c29a63', '#a7814f'], 18, r);
    else if (ch === 'o') {
      speckle(ctx, px, py, T, T, '#7d786e', ['#8e8a80'], 4, r);
      ctx.fillStyle = '#948f84';
      [[1, 1, 6, 5], [9, 1, 6, 4], [1, 8, 4, 6], [6, 7, 9, 4], [6, 12, 9, 3]].forEach(([a, b, w, h]) => ctx.fillRect(px + a, py + b, w, h));
    } else if (ch === 'w') {
      speckle(ctx, px, py, T, T, '#3b6fb6', ['#4a80c4', '#335f9e'], 10, r);
      ctx.fillStyle = '#8fb6e6'; ctx.fillRect(px + 2 + Math.floor(r() * 8), py + 4 + Math.floor(r() * 8), 4, 1);
    } else {
      speckle(ctx, px, py, T, T, g, [shade(g, 0.12), shade(g, -0.12)], 14, r);
      if (r() < 0.25) { ctx.fillStyle = shade(g, -0.2); ctx.fillRect(px + Math.floor(r() * 13), py + Math.floor(r() * 13), 1, 2); }
      if (ch === ',') ['#e8d24a', '#e26a6a', '#f2f2f2', '#b48ee0'].forEach((col) => { ctx.fillStyle = col; ctx.fillRect(px + Math.floor(r() * 14), py + Math.floor(r() * 14), 2, 2); });
    }
  }
  // soft edges where water meets land
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] === 'w') {
    ctx.fillStyle = '#d9c79a';
    if (grid[y - 1]?.[x] !== 'w') ctx.fillRect(x * T, y * T, T, 2);
    if (grid[y + 1]?.[x] !== 'w') ctx.fillRect(x * T, y * T + 14, T, 2);
    if (grid[y][x - 1] !== 'w') ctx.fillRect(x * T, y * T, 2, T);
    if (grid[y][x + 1] !== 'w') ctx.fillRect(x * T + 14, y * T, 2, T);
  }
  return c;
}

export function treeCanvas(seed = 1, leaf = '#2f6b2e') {
  const [c, ctx] = canvas(24, 32);
  const r = rng(seed);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(4, 28, 16, 3);
  ctx.fillStyle = OUT; ctx.fillRect(9, 18, 6, 12);
  ctx.fillStyle = '#6b4526'; ctx.fillRect(10, 18, 4, 11);
  const blob = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2); };
  blob(1, 2, 22, 19, OUT); blob(2, 3, 20, 17, leaf); blob(4, 4, 12, 9, shade(leaf, 0.18));
  for (let i = 0; i < 30; i++) { ctx.fillStyle = r() < 0.5 ? shade(leaf, -0.2) : shade(leaf, 0.3); ctx.fillRect(3 + Math.floor(r() * 18), 4 + Math.floor(r() * 15), 1, 1); }
  return c;
}

export function houseCanvas(roof = '#9c3b2c', w = 48, sign = null) {
  const h = 52;
  const [c, ctx] = canvas(w, h);
  const p = (x, y, ww, hh, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, ww, hh); };
  p(2, h - 4, w - 4, 4, 'rgba(0,0,0,0.25)');
  // walls
  p(3, 22, w - 6, h - 25, OUT); p(4, 23, w - 8, h - 27, '#d9c8a0');
  p(4, 23, 2, h - 27, '#5a3c22'); p(w - 6, 23, 2, h - 27, '#5a3c22'); p(4, 32, w - 8, 2, '#5a3c22');
  // door
  const dx = Math.floor(w / 2) - 5;
  p(dx - 1, h - 18, 12, 15, OUT); p(dx, h - 17, 10, 14, '#6b4526'); p(dx + 7, h - 10, 2, 2, '#d4a017');
  // windows
  [[8, 25], [w - 16, 25]].forEach(([x, y]) => { p(x - 1, y - 1, 10, 8, OUT); p(x, y, 8, 6, '#f2d47a'); p(x + 3, y, 2, 6, '#5a3c22'); });
  // roof
  for (let i = 0; i < 20; i++) { const inset = Math.max(0, 10 - i); p(inset, 2 + i, w - inset * 2, 1, i % 4 === 3 ? shade(roof, -0.25) : roof); }
  p(10, 1, w - 20, 1, OUT); p(0, 22, w, 1, OUT);
  p(w - 14, 0, 6, 8, OUT); p(w - 13, 1, 4, 7, '#7d786e');
  if (sign) { p(w - 13, 34, 11, 9, OUT); p(w - 12, 35, 9, 7, '#c9a46a'); p(w - 9, 36, 3, 5, sign); }
  return c;
}

export function guildHallCanvas() {
  const w = 96, h = 72;
  const [c, ctx] = canvas(w, h);
  const p = (x, y, ww, hh, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, ww, hh); };
  p(2, h - 4, w - 4, 4, 'rgba(0,0,0,0.25)');
  p(4, 26, w - 8, h - 29, OUT); p(5, 27, w - 10, h - 31, '#a39c8c');
  for (let y = 30; y < h - 4; y += 6) for (let x = 6 + ((y / 6) % 2) * 6; x < w - 8; x += 12) p(x, y, 11, 1, '#8a8476');
  // big door
  p(w / 2 - 9, h - 26, 18, 23, OUT); p(w / 2 - 8, h - 25, 16, 22, '#5a3c22'); p(w / 2 - 1, h - 25, 2, 22, OUT);
  // banners
  [[12, 30], [w - 22, 30]].forEach(([x, y]) => { p(x - 1, y - 1, 12, 22, OUT); p(x, y, 10, 18, '#2f5fa8'); p(x + 3, y + 5, 4, 4, '#d4a017'); p(x + 4, y + 9, 2, 5, '#d4a017'); p(x, y + 18, 5, 2, '#2f5fa8'); p(x + 6, y + 18, 4, 2, '#2f5fa8'); });
  // roof
  for (let i = 0; i < 24; i++) { const inset = Math.max(0, 12 - Math.floor(i / 2)); p(inset, 2 + i, w - inset * 2, 1, i % 4 === 3 ? '#3a4a6a' : '#4b5d84'); }
  p(0, 26, w, 1, OUT);
  // sign
  p(w / 2 - 16, 8, 32, 11, OUT); p(w / 2 - 15, 9, 30, 9, '#c9a46a');
  ctx.fillStyle = '#3a2416'; ctx.font = '8px monospace'; ctx.fillText('GUILD', w / 2 - 12, 17);
  return c;
}

// Hand-authored sprite grids. Transparent pixels leave the scene visible.
const spriteInk = {"l":"#e4ffce","e":"#55ffaf","k":"#160f21","d":"#281737","p":"#503074","r":"#8754ac","g":"#e3a841","y":"#fff09c","b":"#81462d","w":"#fff0cd","a":"#ad97a0","s":"#59506a","h":"#ffc080","o":"#573129"};
function stamp(ctx, rows, colors) {
  rows.forEach((row, y) => [...row].forEach((key, x) => {
    if (key === '.') return;
    ctx.fillStyle = colors[key];
    ctx.fillRect(x, y, 1, 1);
  }));
}

const wellRows = [
  '...............yy...............',
  '..............gggg..............',
  '.............brrrrb.............',
  '...........brrhhhhrrb...........',
  '.........brrhhrrrrhhrrb.........',
  '.......brrhhrrbbbbrrhhrrb.......',
  '.....brrhhrrbboooobbrrhhrrb.....',
  '...brrhhrrbbooggggoobbrrhhrrb...',
  '.brrhhrrbbooggboobggoobbrrhhrrb.',
  'brrrrrbbooobboooooobbooobbrrrrrb',
  '..boogbbbbbbbbbbbbbbbbbbbbgoob..',
  '...ogbo........oo........obgo...',
  '...ogbo........oo........obgo...',
  '...ogbo........oo........obgo...',
  '...ogbo........oo........obgo...',
  '..bggggggggggggggggggggggggggb..',
  '...ogbo........oo........obgo...',
  '...ogbo........oo........obgo...',
  '...ogbo........oo........obgo...',
  '...ogbo...aaaaaaaaaaaa...obgo...',
  '...ogboaaawwwwwwwwwwwwaaaobgo...',
  '...aaaawwwkkkkkkkkkkkkwwwaaaa...',
  '..awwwkkkppppprrrrpppppkkkwwwa..',
  '.akkppprrrhhhhhhhhhhhhrrrpppkka.',
  '.awwaaaaaaaaaaaaaaaaaaaaaaaawwa.',
  '.aaakwwwwkaaakwwwwkaaakwwwwkaaa.',
  '..sskassskaaskaaaaksaaksssakss..',
  '..ssssssssssssssssssssssssssss..',
  '..aakaasssskaaakkaaakssssaakaa..',
  '..sskssaaaaksassssaskaaaasskss..',
  '...ssssssssssssssssssssssssss...',
  '.....kkkkkkkkkkkkkkkkkkkkkk.....',
];
export function wellCanvas(cursed) {
  const [c, ctx] = canvas(32, 34);
  const water = cursed ? '#ca7bff' : '#7ff0db';
  ctx.translate(0, 2);
  stamp(ctx, wellRows, { ...spriteInk, r: '#a44132', h: '#eb8350', p: water });
  ctx.fillStyle = water;
  ctx.fillRect(10, 23, 12, 1);
  ctx.fillStyle = cursed ? '#f5ceff' : '#efffff';
  ctx.fillRect(12, 23, 4, 1);
  return c;
}

export function blightCrystal() {
  const [c, ctx] = canvas(12, 16);
  const p = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  p(4, 1, 4, 14, OUT); p(2, 6, 8, 9, OUT); p(5, 2, 2, 12, '#9b4dff'); p(3, 7, 2, 7, '#6a2bbf'); p(7, 7, 2, 7, '#7b3be0'); p(5, 3, 1, 4, '#e2c6ff');
  return c;
}

export function boardCanvas() {
  const [c, ctx] = canvas(20, 22);
  const p = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  p(3, 8, 3, 14, OUT); p(14, 8, 3, 14, OUT); p(4, 8, 1, 13, '#6b4526'); p(15, 8, 1, 13, '#6b4526');
  p(0, 1, 20, 12, OUT); p(1, 2, 18, 10, '#8a5a32'); p(3, 3, 6, 7, '#efe3c4'); p(11, 4, 6, 6, '#efe3c4'); p(4, 5, 4, 1, '#888'); p(12, 6, 4, 1, '#888');
  return c;
}

export function signCanvas() {
  const [c, ctx] = canvas(18, 20);
  const p = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  p(7, 6, 4, 14, OUT); p(8, 6, 2, 13, '#6b4526');
  p(1, 1, 16, 8, OUT); p(2, 2, 13, 6, '#c9a46a'); p(15, 3, 2, 4, '#c9a46a');
  p(4, 4, 8, 1, '#5a3c22');
  return c;
}

export function fenceCanvas() {
  const [c, ctx] = canvas(16, 12);
  const p = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  p(0, 3, 16, 3, OUT); p(0, 4, 16, 1, '#8a5a32'); p(0, 7, 16, 3, OUT); p(0, 8, 16, 1, '#8a5a32');
  p(1, 0, 4, 12, OUT); p(2, 1, 2, 10, '#a06a3a'); p(11, 0, 4, 12, OUT); p(12, 1, 2, 10, '#a06a3a');
  return c;
}

// ---------- The Hollow King (40x40) ----------
const kingRows = [
  '...................ll...................',
  '............y......gg......y............',
  '............yg..y..gg..y..gy............',
  '............yg..g.gggg.g..gy............',
  '............ggggyggeeggygggg............',
  '.............bygggellegggyb.............',
  '.............ggbbggggggbbgg.............',
  '............pdbwwwwwwwwwwbdp............',
  '...........pddawwwwwwwwwwaddp...........',
  '..........ppdkaawwwwwwwwaakdpp..........',
  '.........pppdkakkkawwakkkakdppp.........',
  '........pprpdkkelekkkkelekkdprpp........',
  '.....y..prrppkaeeekkkkeeeakpprrp..y.....',
  '.....gyprrpddkwaaawkkwaaawkddprrpyg.....',
  '......ggppdddkkaawwwwwwaakkdddppgg......',
  '.....ppgyyddpdkakwkwwkwkakdpddyygpp.....',
  '....prrpbgggddkaaaaaaaaaakddgggbprrp....',
  '...prrpppdbygggkkkkkkkkkkgggybdppprrp...',
  '..prpppdddddbgggyggggggygggbdddddppprp..',
  '..pdddbbbbdpppdbgygllgygbdpppdbbbbdddp..',
  '..bbggggggbdrpppbggeeggbppprdbggggggbb..',
  '..gpppppppgdrppppbggggbpppprdgpppppppg..',
  '..ppdddddppdrpdpppbggbpppdprdppdddddpp..',
  '...ddkaakkpdrpddppbggbppddprdpkkaakdd...',
  '....kwawwkddppddppbggbppddppddkwwawk....',
  '...kwwawwkddppddppbggbppddppddkwwawwk...',
  '...kakakakdprpddppbggbppddprpdkakakak...',
  '......kkkdprrpdppdbggbdppdprrpdkkk......',
  '........dprpppdppdbggbdppdppprpd........',
  '.......dprpppddppdbggbdppddppprpd.......',
  '......dprppdpddppdbggbdppddpdpprpd......',
  '.....dprppdpdddppdbggbdppdddpdpprpd.....',
  '....dprppddpddpppdbggbdpppddpddpprpd....',
  '...dprppddppddppdbggggbdppddppddpprpd...',
  '..dprppddppddppdbggddggbdppddppddpprpd..',
  '.dprpddpppddppdbggddddggbdppddpppddprpd.',
  '.ppdddpppddppdbggddppddggbdppddpppdddpp.',
  '.pd..ppdd.ppdbgd..pppp..dgbdpp.ddpp..dp.',
  '.d...pd...pdbd....pddp....dbdp...dp...d.',
  '.....d....pd.......dd.......dp....d.....',
];
export const phaseLights = [0x55ffaf, 0xcb81ff, 0xff6655];
export function bossCanvas(frame = 0, phase = 1) {
  const [c, ctx] = canvas(40, 40);
  const i = phase - 1;
  stamp(ctx, kingRows, {
    ...spriteInk, e: '#' + phaseLights[i].toString(16),
    l: frame ? '#ffffff' : spriteInk.l,
    p: ['#503074', '#703eb0', '#872941'][i],
    r: ['#8754ac', '#c180ff', '#ed6347'][i],
  });
  return c;
}

// ---------- Parchment world map ----------
export function parchmentMap(w, h, towns, roads) {
  const [c, ctx] = canvas(w, h);
  const r = rng(7);
  ctx.fillStyle = '#e8d5a6'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 6000; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(120,90,40,0.06)' : 'rgba(255,255,255,0.08)'; ctx.fillRect(Math.floor(r() * w), Math.floor(r() * h), 2, 2); }
  // sea along west + south coast
  ctx.fillStyle = '#9fb7b0';
  for (let y = 0; y < h; y += 2) { const edge = 40 + Math.sin(y / 17) * 12 + Math.sin(y / 5) * 3; ctx.fillRect(0, y, edge, 2); }
  for (let x = 0; x < w; x += 2) { const edge = h - 26 - Math.sin(x / 23) * 8 - Math.sin(x / 7) * 2; if (x > 380) ctx.fillRect(x, edge, 2, h - edge); }
  ctx.strokeStyle = 'rgba(60,80,80,0.5)';
  for (let i = 0; i < 26; i++) { const x = 6 + r() * 30, y = r() * h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y); ctx.stroke(); }
  // mountains in the north
  const mountain = (x, y, s) => {
    ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 1.3); ctx.lineTo(x + s, y); ctx.fill();
    ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 1.3); ctx.lineTo(x + s, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - s * 1.3); ctx.lineTo(x + s * 0.3, y - s * 0.4); ctx.stroke();
  };
  [[230, 60, 14], [255, 50, 18], [285, 62, 13], [360, 70, 12], [380, 58, 16], [410, 72, 11], [330, 40, 10], [200, 50, 10], [470, 50, 12]].forEach((m) => mountain(...m));
  // forests
  const tree = (x, y) => { ctx.fillStyle = '#6f8a4a'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); ctx.strokeStyle = '#3e4f2a'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#5a4630'; ctx.fillRect(x - 0.5, y + 3, 1, 3); };
  for (let i = 0; i < 70; i++) tree(90 + r() * 110, 190 + r() * 120);
  for (let i = 0; i < 40; i++) tree(420 + r() * 80, 210 + r() * 50);
  // swamp marks
  ctx.fillStyle = '#6a7a52';
  for (let i = 0; i < 60; i++) ctx.fillRect(290 + r() * 70, 255 + r() * 40, 3, 1);
  // volcano near citadel
  ctx.fillStyle = '#6b3a2e'; ctx.beginPath(); ctx.moveTo(560, 95); ctx.lineTo(590, 30); ctx.lineTo(625, 95); ctx.fill();
  ctx.fillStyle = '#c0442b'; ctx.fillRect(585, 30, 10, 6);
  // roads
  ctx.setLineDash([4, 4]); ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 2;
  roads.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(towns[a].x, towns[a].y); ctx.quadraticCurveTo((towns[a].x + towns[b].x) / 2 + 15, (towns[a].y + towns[b].y) / 2 - 15, towns[b].x, towns[b].y); ctx.stroke(); });
  ctx.setLineDash([]);
  // compass rose
  ctx.strokeStyle = '#5a4630'; ctx.fillStyle = '#5a4630'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(70, 60, 18, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(70, 36); ctx.lineTo(74, 60); ctx.lineTo(70, 84); ctx.lineTo(66, 60); ctx.fill();
  ctx.beginPath(); ctx.moveTo(46, 60); ctx.lineTo(70, 56); ctx.lineTo(94, 60); ctx.lineTo(70, 64); ctx.fill();
  // vignette border
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,60,20,0.45)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 3; ctx.strokeRect(5, 5, w - 10, h - 10);
  return c;
}

export function townIcon(kind, locked) {
  const [c, ctx] = canvas(24, 24);
  const p = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const wall = locked ? '#8f8778' : '#c8b28a', roof = locked ? '#6d665b' : (kind === 'citadel' ? '#3b1f45' : '#9c3b2c');
  if (kind === 'citadel') {
    p(3, 6, 18, 17, OUT); p(4, 7, 16, 15, locked ? '#5a5560' : '#4a3a56');
    p(2, 2, 6, 6, OUT); p(16, 2, 6, 6, OUT); p(3, 3, 4, 5, roof); p(17, 3, 4, 5, roof);
    p(10, 14, 4, 8, OUT); p(9, 9, 6, 3, locked ? '#777' : '#39ff88');
  } else {
    p(2, 10, 20, 13, OUT); p(3, 11, 18, 11, wall);
    for (let i = 0; i < 8; i++) p(2 + i, 10 - i, 20 - i * 2, 1, roof);
    p(10, 16, 4, 6, OUT);
    p(15, 1, 4, 6, OUT); p(16, 2, 2, 4, locked ? '#777' : '#d4a017');
  }
  if (locked) { p(8, 12, 8, 7, OUT); p(9, 13, 6, 5, '#b0a89a'); p(9, 8, 6, 5, OUT); p(10, 9, 4, 3, '#b0a89a'); p(11, 14, 2, 2, OUT); }
  return c;
}

// ---------- Town landmarks (cursed = violet Blight, clean = normal) ----------
export function landmarkCanvas(kind, cursed) {
  if (kind === 'well') return wellCanvas(cursed);
  const glow = cursed ? '#9b4dff' : null;
  const S = { gate: [56, 52], vault: [44, 44], obelisk: [24, 48], mine: [48, 40], lighthouse: [28, 60], fountain: [40, 30] }[kind];
  const [c, ctx] = canvas(S[0], S[1]);
  const w = S[0], h = S[1];
  const p = (x, y, ww, hh, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, ww, hh); };
  if (cursed) p(0, h - 12, w, 12, 'rgba(140,60,200,0.35)');
  p(2, h - 3, w - 4, 3, 'rgba(0,0,0,0.25)');
  const accent = glow || '#f2d47a';
  if (kind === 'gate') {
    p(0, 6, 16, h - 8, OUT); p(1, 7, 14, h - 10, '#8e8a80'); p(w - 16, 6, 16, h - 8, OUT); p(w - 15, 7, 14, h - 10, '#8e8a80');
    for (let x = 0; x < 16; x += 5) { p(x, 2, 4, 5, OUT); p(x + 1, 3, 2, 4, '#9e9a90'); p(w - 16 + x, 2, 4, 5, OUT); p(w - 15 + x, 3, 2, 4, '#9e9a90'); }
    p(14, 14, w - 28, 8, OUT); p(15, 15, w - 30, 6, '#7d786e');
    p(16, 22, w - 32, h - 24, cursed ? '#2a1838' : '#3a2a1e');
    for (let x = 17; x < w - 16; x += 4) p(x, 22, 1, h - 24, '#5a5560');
    p(4, 16, 6, 6, accent); p(w - 10, 16, 6, 6, accent);
  } else if (kind === 'vault') {
    p(0, 0, w, h - 2, OUT); p(1, 1, w - 2, h - 4, '#6e6a62');
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(w / 2, h / 2 - 1, 17, 0, 7); ctx.fill();
    ctx.fillStyle = cursed ? '#6a5a7a' : '#c9a227'; ctx.beginPath(); ctx.arc(w / 2, h / 2 - 1, 15, 0, 7); ctx.fill();
    ctx.fillStyle = cursed ? '#4a3a56' : '#8c6d12'; ctx.beginPath(); ctx.arc(w / 2, h / 2 - 1, 7, 0, 7); ctx.fill();
    for (let a = 0; a < 6; a++) p(Math.round(w / 2 + Math.cos(a) * 11) - 1, Math.round(h / 2 - 1 + Math.sin(a) * 11) - 1, 3, 3, OUT);
    p(w / 2 - 1, h / 2 - 2, 3, 3, accent);
  } else if (kind === 'obelisk') {
    for (let y = 0; y < h - 4; y++) { const half = 4 + Math.floor(y / 8); p(w / 2 - half - 1, y + 2, half * 2 + 2, 1, OUT); p(w / 2 - half, y + 2, half * 2, 1, y % 9 === 0 ? '#9e9a90' : '#b8b2a4'); }
    p(w / 2 - 2, 0, 4, 3, OUT);
    [[12, 3], [22, 4], [32, 3]].forEach(([y, s]) => p(w / 2 - s / 2 - 0.5, y, s, s, accent));
    p(2, h - 6, w - 4, 4, OUT); p(3, h - 5, w - 6, 2, '#8e8a80');
  } else if (kind === 'mine') {
    p(4, 6, w - 8, h - 8, OUT); p(6, 8, w - 12, h - 10, cursed ? '#1a0f24' : '#141014');
    p(2, 4, 6, h - 6, OUT); p(3, 5, 4, h - 8, '#6b4526'); p(w - 8, 4, 6, h - 6, OUT); p(w - 7, 5, 4, h - 8, '#6b4526');
    p(0, 2, w, 6, OUT); p(1, 3, w - 2, 4, '#7a5030');
    p(w / 2 - 3, 14, 6, 6, accent); p(w / 2 - 6, h - 6, 12, 2, '#5a5560');
    for (let x = 8; x < w - 8; x += 6) p(x, h - 3, 4, 1, '#8a8476');
  } else if (kind === 'lighthouse') {
    for (let y = 14; y < h - 2; y++) { const half = 6 + Math.floor((y - 14) / 8); p(w / 2 - half - 1, y, half * 2 + 2, 1, OUT); p(w / 2 - half, y, half * 2, 1, Math.floor((y - 14) / 8) % 2 ? '#e8e2d0' : '#b3261e'); }
    p(w / 2 - 8, 6, 16, 9, OUT); p(w / 2 - 7, 7, 14, 7, cursed ? glow : '#ffe066');
    p(w / 2 - 9, 2, 18, 5, OUT); p(w / 2 - 8, 3, 16, 3, '#3a3340');
    p(w / 2 - 3, h - 12, 6, 10, OUT); p(w / 2 - 2, h - 11, 4, 9, '#5a3c22');
  } else if (kind === 'fountain') {
    p(0, 12, w, h - 14, OUT); p(1, 13, w - 2, h - 16, '#a8a294'); p(3, 14, w - 6, 6, cursed ? '#7b2fd0' : '#4a80c4');
    p(w / 2 - 3, 0, 6, 14, OUT); p(w / 2 - 2, 1, 4, 12, '#b8b2a4'); p(w / 2 - 1, 0, 2, 2, accent);
    p(w / 2 - 6, 4, 2, 6, cursed ? '#c58cff' : '#8fb6e6'); p(w / 2 + 4, 4, 2, 6, cursed ? '#c58cff' : '#8fb6e6');
  }
  return c;
}
