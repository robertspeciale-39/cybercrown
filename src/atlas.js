import { artist, canvas, rng, shade } from './art.js';

const ink = '#19172c', gold = '#ffe19a';
export function atlas(towns, roads, open, done) {
  const [cv,g] = canvas(640,360), [r,p,o] = artist(g), rand = rng(414);
  const sin = Math.sin, land = [];
  // Contour bands around an irregular island, from deep water to highland.
  for (let y=0;y<360;y++) for (let x=0;x<640;x++) {
    const h = 1 - ((x-342)/309)**2 - ((y-176+.19*(x-335))/155)**2
      + .088*sin(x/19+y/23)+.045*sin(y/8-x/11)+.026*sin(x/4+y/4)+.014*sin(y*1.7+x*.6);
    const river = Math.abs(x-310-31*sin(y/49)-11*sin(y/17));
    const u=x+12*sin(y/13)+6*sin(y/5), v=y+11*sin(x/19)+5*sin(x/6);
    const green = (u-575)**2+(v-61)**2<9200 ? '#80679d' : v<115 ? '#84a495' :
      (u-311)**2+(v-290)**2<6500 ? '#497d72' : u>400 ? '#aeaa66' : '#76a05c';
    const c = h<-.17 ? '#154568' : h<-.08 ? '#236485' : h<-.03 ? '#369697' :
      h<0 ? '#bad8d4' : h<.04 ? '#e7c389' : h<.08 ? '#bda36e' :
      river<4 && y>98 ? '#418eaa' : river<6 && y>98 ? '#bad8d4' : green;
    r(x,y,1,1,c);
    if (h>.12 && river>10 && rand()<.03) land.push([x,y]);
    if (h<-.09 && rand()<.009) r(x,y,2+rand()*7,1,'#5eb6bf70');
  }
  for(const [x,y] of land) {
    o(x,y,1+rand()*4,1,rand()<.6?'#193e3924':'#fff5a328');
    if(y<65 || rand()>.21 || sin(x/27)+sin(y/13)<-.2) continue;
    const h=5+Math.floor(rand()*7);
    o(x,y,5,2,'#0f383159'); r(x,y-3,2,4,'#513935');
    p('#0f3831',x,y-h,x-5,y-1,x+6,y-1);
    p('#276347',x,y-h-3,x-4,y-4,x+4,y-4);
    p('#84b084',x,y-h-3,x-3,y-5,x,y-6);
  }
  for(let i=0;i<30;i++) {
    const x=144+i*12,y=Math.round(87+sin(i*.5)*14+rand()*14),h=12+Math.round(rand()*23);
    p('#374457',x-21,y,x,y-h,x+20,y);
    p('#778293',x-19,y-1,x,y-h,x+5,y-7,x,y-10,x-6,y-4,x-7,y-7);
    p('#f4eeda',x-8,y-h*.58,x,y-h,x+8,y-h*.58,x+2,y-h*.72,x,y-h*.53,x-3,y-h*.69);
  }
  for (const [a,b] of roads) {
    const A=towns[a], B=towns[b], lit=open(a)&&open(b);
    for(const size of [3,2,1]) for(let i=0;i<=160;i++) {
      const f=i/160, x=Math.round(A.x+(B.x-A.x)*f), y=Math.round(A.y+(B.y-A.y)*f+5*sin(f*6.28));
      if(!lit && size<3 && i%14>7) continue;
      o(x,y,size,size,size===3?'#302435aa':lit?(size===2?'#b67339':gold):'#b9b1bb');
    }
  }
  for(const [id,{x,y}] of Object.entries(towns)) {
    if(!open(id)) for(let i=0;i<48;i++) {
      const a=rand()*6.28,d=rand()*32;
      o(Math.round(x+Math.cos(a)*d),Math.round(y+sin(a)*d*.52),6+rand()*11,3+rand()*4,i%4?'#42387455':'#b19eb955');
    }
    o(x,y+9,23,7,ink); o(x,y+8,22,6,done(id)?'#57dec0':open(id)?gold:'#80679d');
    o(x,y+7,20,5,'#4a3b49');
  }
  // Coastal compass and merchant sail.
  for (let i=0;i<4;i++) {
    g.save();g.translate(49,104);g.rotate(i*Math.PI/2);
    p(gold,0,-22,-5,0,0,5);p('#b47844',0,-22,5,0,0,5);g.restore();
  }
  o(49,104,3,3,ink);o(49,104,2,2,gold);
  g.save(); g.translate(-75,9);
  p(ink,166,323,198,323,190,330,173,330); r(181,301,2,23,ink);
  p('#fff0c5',180,302,180,321,167,321);p('#de8b61',184,305,195,320,184,320);
  r(168,331,29,1,'#5eb6bf');
  g.restore();
  for(const d of [3,6]) {
    r(d,d,640-2*d,1,gold);r(d,359-d,640-2*d,1,gold);
    r(d,d,1,360-2*d,gold);r(639-d,d,1,360-2*d,gold);
  }
  return cv;
}

export function miniature(id,open) {
  const [cv,g]=canvas(48,44),[r,p,o]=artist(g);
  const stone='#b9acc0',light=open?gold:'#ba98ef';
  function tower(x,y,w,c,roof) {
    const l=x-w/2;
    r(l-1,y-1,w+2,34-y,ink);r(l,y,w,31-y,c);r(x+1,y,w/2-1,31-y,shade(c,-.34));
    r(l,y,2,31-y,shade(c,.36));r(x-2,y+3,4,6,ink);r(x-1,y+4,2,4,light);
    if(roof) {
      p(ink,l-4,y+1,x,y-13,l+w+4,y+1);p(roof,l-2,y,x,y-10,l+w+2,y);
      p(shade(roof,.38),l-2,y,x,y-10,x-1,y-2);
    } else for(let i=l;i<l+w;i+=4) r(i,y-3,3,4,c);
  }
  switch(id) {
    case 'thornhollow': tower(31,15,12,'#e0b07a','#ab3e30');tower(17,21,16,'#ffd189','#cb5531');break;
    case 'kingsgate': r(12,17,24,15,stone);for(const x of [12,36])tower(x,12,10,stone);r(20,4,2,14,ink);r(22,4,10,6,'#cb4833');break;
    case 'ironvault': tower(24,12,30,'#7b849c');o(24,22,12,12,ink);o(24,22,10,10,'#ce8349');o(24,22,7,7,'#545374');r(17,21,15,2,light);r(23,15,2,14,light);return cv;
    case 'deepdelve': p(ink,2,32,15,7,21,14,30,3,46,32);p('#686980',5,30,15,10,20,22,30,6,41,30);r(13,17,22,16,'#ad7044');r(11,16,26,3,gold);break;
    case 'mirefen': for(const x of [12,34])tower(x,22,8,'#589387','#2a5f63');tower(23,15,12,'#a4b78b','#346c70');break;
    case 'lumenspire': for(const x of [12,36])tower(x,23,8,stone,'#6387db');tower(24,13,12,'#ebe5ce','#4ccbdd');o(24,5,2,3,'#e0ffff');break;
    case 'stormwatch': tower(24,13,12,'#faf4db','#ce4a36');r(18,22,12,5,'#b74135');r(16,20,16,2,ink);r(21,15,6,4,gold);return cv;
    case 'mummers': for(const x of [11,35,23])tower(x,x===23?15:22,12,'#fff3cb',x===23?'#d53d68':'#983c89');break;
    case 'citadel': for(const x of [10,38,24])tower(x,x===24?13:20,12,'#51426b','#8e42b9');break;
  }
  o(24,26,5,5,ink);r(19,26,11,7,ink);r(21,26,2,5,light);
  return cv;
}
