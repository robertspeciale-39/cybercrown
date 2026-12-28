import { canvas, artist, rng, shade } from './art.js';

const ink='#100e25', brass='#bd8543', sun='#ffdc86', cream='#fff3c4';
function studio() {
  const [cv,g]=canvas(640,360), [r,p,o]=artist(g), random=rng(502);
  function glow(x,y,size,color) {
    const a=g.createRadialGradient(x,y,0,x,y,size);
    a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');
    r(x-size,y-size,size*2,size*2,a);
  }
  function block(x,y,w,h,c) {
    r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c);
    r(x+1,y+1,w-2,1,shade(c,.3));r(x+w-3,y+2,2,h-3,shade(c,-.4));
  }
  function jewel(x,y,s,c) {
    p(ink,x-s-2,y,x,y-s-3,x+s+2,y,x,y+s+3);
    p(c,x-s,y,x,y-s,x+s,y,x,y+s);
    p(cream,x-s,y,x,y-s,x,y);
  }
  return {cv,g,r,p,o,random,glow,block,jewel};
}

export function skyline(approach=false) {
  const {cv,g,r,p,o,random,glow,block,jewel}=studio();
  const sky=g.createLinearGradient(0,0,0,290);
  ['#100f2d','#262052','#5f407a','#e58575','#f7ba74'].forEach((v,i)=>sky.addColorStop(i/4,v));
  r(0,0,640,360,sky);
  for(let i=0;i<360;i++)r(random()*640,random()*182,1,1,i%3?cream:'#b9b9ff');
  const mx=approach?368:510,my=approach?99:159;
  glow(mx,my,89,'#ffcf8077');o(mx,my,34,34,'#ffdf9d');o(mx-2,my-2,32,32,cream);
  for(let i=0;i<56;i++){
    const x=random()*640,y=95+random()*123;
    for(let j=0;j<6;j++)r(x+random()*37,y+j*2,random()*64+8,2,'#ffd2bc28');
  }
  for(let k=0;k<3;k++)for(let x=0;x<640;x++){
    const y=Math.floor(185+31*k+22*Math.sin(x/44+k)+9*Math.cos(x/12)+random()*4);
    r(x,y,1,360-y,['#805079','#493962','#242348'][k]);
  }
  function tower(x,y,w,h){
    const left=x-w/2;
    block(left,y,w,h,'#494777');r(x,y+2,w/2-2,h-4,'#302759');
    for(let i=0;i<h-6;i+=6)r(left+random()*(w-6),y+i,5,2,'#8d82a952');
    for(let j=9;j<h-7;j+=18)for(let dx=-w/4;dx<w/2;dx+=w/2){
      r(x+dx-2,y+j,5,9,ink);r(x+dx-1,y+j+1,2,6,random()>.25?sun:'#665080');
    }
    block(left-3,y-3,w+6,5,'#69648a');
    p(ink,left-4,y-3,x,y-w*1.45,x+w/2+4,y-3);
    p('#582448',left-1,y-5,x,y-w*1.3,x+w/2+1,y-5);
    p('#a74152',left-1,y-5,x,y-w*1.3,x-2,y-5);
    r(x,y-w*1.45-12,1,16,brass);
    p('#db4c54',x+1,y-w*1.45-11,x+17,y-w*1.45-8,x+1,y-w*1.45-5);
  }
  const cx=approach?320:121;
  g.save();g.translate(cx,approach?-12:43);
  tower(0,109,34,126);tower(-32,139,22,95);tower(32,134,22,101);
  block(-59,169,118,70,'#383354');
  for(let x=-57;x<58;x+=9)block(x,163,6,8,'#625881');
  tower(-57,155,20,87);tower(57,155,20,87);
  tower(-23,178,18,66);tower(23,178,18,66);
  o(0,213,14,17,ink);r(-14,213,29,32,ink);
  for(let x=-10;x<12;x+=4)r(x,207,2,31,brass);
  jewel(0,183,6,'#69ffc5');g.restore();
  for(let i=0;i<88;i++){
    const x=Math.floor(random()*640),y=248+Math.floor(random()*48);
    if(approach && Math.abs(x-320)<100)continue;
    block(x-10,y,21,23,'#392642');p('#221934',x-14,y,x,y-12,x+14,y);
    for(let j=0;j<3;j++)r(x-7+j*6,y+4,3,5,random()<.6?'#ef995c':ink);
  }
  if(approach){
    r(0,293,640,67,ink);
    p('#39334f',299,224,342,224,525,360,115,360);
    for(let y=228;y<360;y+=Math.ceil((y-207)/7)){
      const d=Math.round(23+(y-224)*1.34);
      r(320-d,y,d*2,2,ink);r(320-d,y+2,d*2,1,'#78678a');
      for(const x of [320-d,320+d]){block(x-5,y-14,11,16,'#494777');glow(x,y-17,22,'#ff9944aa');o(x,y-18,2,5,sun);}
    }
    return cv;
  }
  for(let i=0;i<2;i++){
    g.save();if(i){g.translate(640,0);g.scale(-1,1);}
    for(let y=0;y<310;y+=18)block(-2,y,36+Math.round(random()*4),18,'#373051');
    for(let j=0;j<10;j++)block(22+j*13,Math.round(69*(1-j/10)**2)-24,16,29,'#443b59');
    for(const y of [5,78,261,279])block(0,y,46,14,'#65546c');
    for(let x=0;x<38;x+=6)r(x,92,2,169,x===36?brass:'#211930');
    for(let j=0;j<30;j++){
      const x=random()*54,y=random()*145;
      p(j%2?'#21505a':'#3b7970',x,y,x+9,y+3,x+3,y+13);
    }
    g.restore();
  }
  for(let y=299;y<360;y+=15){
    block(0,y,640,15,'#512c38');
    for(let j=0;j<45;j++)r(random()*640,y+random()*12,random()*42,1,'#d68a573a');
  }
  for(const [x,y,w,c] of [[34,304,96,'#962e48'],[27,291,87,'#285356'],[505,304,110,'#77344a'],[518,290,101,'#493564']]){
    block(x,y,w,15,c);r(x+12,y+3,w-16,9,'#ce9969');r(x+14,y+7,w-19,1,'#976045');r(x+5,y+1,3,12,sun);
  }
  // The watchtower cat and the Warden's candles.
  glow(550,268,46,"#ffa65166");
  o(561,278,34,12,ink);o(540,270,15,13,ink);
  for(const x of [526,545])p(ink,x,266,x+1,250,x+10,262);
  for(const x of [532,543])r(x,270,5,1,'#edb782');
  for(let j=0;j<36;j++)o(582+j,279+Math.round(Math.sin(j/9)*9),3,3,ink);
  for(const [x,y,h] of [[66,291,29],[82,291,17],[481,311,32],[497,311,21]]){
    block(x-6,y-4,14,5,brass);r(x-3,y-h,8,h-4,'#e2b37c');r(x-3,y-h,3,h-6,cream);
    glow(x,y-h,38,'#ff852c99');o(x,y-h-6,3,6,'#ffa53b');o(x,y-h-5,1,4,cream);
  }
  return cv;
}

export function hall(phase) {
  const {cv,r,p,o,random,glow,block,jewel}=studio();
  const color=['#59efba','#c693ff','#ff6845','#ffe08d'][phase-1];
  r(0,0,640,360,ink);
  for(let x=0;x<680;x+=80){
    for(let y=0;y<242;y+=12)block(x-40,y,80,12,random()>.5?'#23203d':'#282344');
    for(let j=0;j<3;j++){
      const w=33-j*4;
      p(['#514673',ink,shade(color,-.68)][j],x-w,226,x-w,87,x,34+j*8,x+w,87,x+w,226);
    }
    for(let i=0;i<4;i++)jewel(x,92+i*32,12,i%2?shade(color,-.48):color);
    for(const dx of [-18,18])r(x+dx,90,3,136,ink);
    block(x+30,0,20,245,'#383451');
    for(const y of [16,61,72,210,225,237])block(x+25,y,30,8,'#66506a');
    glow(x,151,63,color+'32');
  }
  for(let y=244;y<360;y+=12)for(let x=-(y%24)*3;x<640;x+=68)block(x,y,68,12,'#343049');
  p('#631f40',359,245,521,245,623,360,257,360);
  for(const side of [-1,1])for(let y=245;y<360;y++)r(440+side*(78+(y-245)*.87),y,4,1,brass);
  for(let j=0;j<5;j++)block(343-j*6,228+j*9,194+j*12,10,'#514960');
  for(const rad of [116,114,106,103,98])o(440,150,rad,rad,({116:ink,114:brass,106:ink,103:color,98:'#171329'})[rad]);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    jewel(Math.round(440+108*Math.sin(a)),Math.round(150+108*Math.cos(a)),5,color);
  }
  glow(440,150,104,color+'85');
  for(let i=0;i<phase*12;i++){
    const x=10+random()*610,y=276+random()*79;
    r(x,y,7,2,color);r(x+6,y-2,4,2,color);
  }
  return cv;
}

export function wordmark(){
  const glyphs={
    C:[15,17,16,16,16,17,15],Y:[17,17,10,4,4,4,14],B:[30,17,17,30,17,17,30],
    E:[31,17,16,30,16,17,31],R:[30,17,17,30,20,18,17],O:[14,17,17,17,17,17,14],
    W:[17,17,17,21,21,21,10],N:[17,25,25,21,19,19,17]
  };
  const [cv,g]=canvas(262,38);
  for(const offset of [6,4,2,0]){
    let x=4;
    for(const letter of 'CYBER CROWN'){
      if(letter===' '){x+=16;continue;}
      glyphs[letter].forEach((bits,y)=>{
        for(let j=0;j<5;j++)if(bits&(16>>j)){
          g.fillStyle=offset>=4?ink:offset===2?'#8c381d':[cream,'#ffdf85','#ffca5c','#e69035','#ffc85c','#f8ac42','#ce762d'][y];
          if(offset===6) g.fillRect(x+j*4-1,1+y*4,6,9);
          else g.fillRect(x+j*4,2+y*4+offset,4,4);
        }
      });
      x+=24;
    }
  }
  return cv;
}
