import { artist as art, canvas, shade, blightCrystal, boardCanvas, signCanvas, fenceCanvas } from './art.js';

export const realmIds = ["kingsgate","ironvault","deepdelve","lumenspire","mummers"];
export const beats=[['The Great Gate','Reinforce the locks','Kingsgate stands secure'],['The Great Vault','Align the three rings','The seals are restored'],['The root cavern','Trace the branching paths','The deep lamps burn again'],['The Rune Spire','Reconnect the eight stones','The constellation awakens'],['The market of masks','Light the festival lanterns','The fountain flows again']]
const ink='#231d32',gold='#f9c75c',ivory='#fff2b4';
const clamp=a=>Math.max(0,Math.min(1,a)),ease=a=>.5-.5*Math.cos(Math.PI*clamp(a))
const theme=['#ffe09d','#64ffc8','#ffd061','#68ffff','#ffbc64']
// Shared drawing and collision helpers come from the same map builder as Thornhollow.
export function buildRealm(town,stage,helpers){
 const {resetTrees,bg,G,scene,solids,fires,pick,choose,block,place,lamp,house,tree4}=helpers
 const sigils=['.....y ..yyyg .ygggg .gbbby .gbbby .gbyyy .gbbby .gbbby ..gbby ...gbb ....gg .....g','....yy ...ygg ..ygkk ..ygky ..ygkk .ggggg .gyyyy .ggggk .gggkk .ggggk .ggggk ..yyyy','..yyyy .gyyyy .g...g .....g .....g .....g .....g .....g .....g .....g .....g .....g','.....w ....wc ...wcc ..wccw .wccww wccwwc wccwwc .wccww ..wccw ...wcc ....wc .....w','y..... yy...y gyyygg gggggy .gkkgy .gkkgy ..gggy ..gbgy ...ggg ....gk .....g ......']
function crest(g,x,y,z=1,id=town){
 let palette={y:'#ffea9b',g:'#d79736',b:'#344e91',c:'#6cf8ec',w:'#faffed',k:'#20172b'}
 sigils[id].split(' ').forEach((l,j)=>[...l].forEach((v,i)=>{if(v!=='.'){g.fillStyle=palette[v];for(let d of [i,11-i])g.fillRect(Math.round(x+(d-6)*z),Math.round(y+(j-6)*z),z,z)}}))
}
function line(g,x,y,X,Y,c,w=1){
 let steps=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)))||1;g.fillStyle=c
 for(let i=0;i<=steps;i++)g.fillRect(Math.round(x+(X-x)*i/steps),Math.round(y+(Y-y)*i/steps),w,w)
}
function panel(g,x,y,w,h,col){
 let [r]=art(g)
 r(x-1,y-1,w+2,h+2,ink);r(x,y,w,h,col);r(x,y,w,2,shade(col,.38));r(x,y+2,2,h-2,shade(col,.14));r(x+w-2,y+2,2,h-2,shade(col,-.34));r(x,y+h-2,w,2,shade(col,-.35))
}
function bricks(g,x,y,w,h,col){
 let [r]=art(g);r(x,y,w,h,shade(col,-.5))
 for(let j=0;j<h;j+=7)for(let i=-((j/7)%2)*7;i<w;i+=14){
 let L=Math.max(0,i),R=Math.min(w,i+13);if(L>=R)continue
 let color=shade(col,choose([.02,.14,-.09,-.04]))
 r(x+L,y+j,R-L,Math.min(6,h-j),color);r(x+L,y+j,R-L,1,shade(color,.23));r(x+L+1,y+j+4,3,1,shade(color,-.16))
 }}
function gem(g,x,y,h,c){
 let [r,p]=art(g),w=Math.ceil(h*.38)
 p(ink,x-w-2,y-h/2,x,y-h-3,x+w+2,y-h/2,x,y+3)
 p(c,x-w,y-h/2,x,y-h,x+w,y-h/2,x,y)
 p(shade(c,-.45),x,y-h,x+w,y-h/2,x,y);p(shade(c,.67),x-w,y-h/2,x,y-h,x-1,y-h/2)
 line(g,x,y-h,x,y-2,shade(c,.43))
}
function pole(g,x,y,height,col){
 let [r,p,e]=art(g);r(x,y-height,2,height,'#422337');e(x+1,y-height,2,2,gold)
 p(col,x+2,y-height+3,x+24,y-height+6,x+18,y-height+11,x+24,y-height+15,x+2,y-height+13)
 r(x+3,y-height+4,2,9,gold)
}

function write(g,str,x,y,col='#ffebad'){g.font='bold 10px monospace';g.fillStyle=col;g.textAlign='center';g.fillText(str,x,y)}
const branches=[['/',384,253],['/home',243,200],['/etc',522,202],['/usr/bin',179,296],['/var/log',586,309],['/tmp',376,387]]

function insideWater(x,y){return !(y>=193&&y<220||y>=257&&y<292||y>=346&&y<376)}


function castle(x,y,main=false){
 let [cv,g]=canvas(160,156),[r,p,e]=art(g),stone='#88899b',red=stage?'#b4314b':'#5e3063'
 e(80,149,78,6,'#21192b66')
 for(let X of [28,132]){
  let u=main?32:59
  pole(g,X,u,29,red);bricks(g,X-20,u+22,40,94-u+31,stone)
  p(ink,X-27,u+28,X,u-9,X+27,u+28)
  for(let j=0;j<33;j++){let d=Math.floor(j*.72);r(X-d,u-7+j,2*d+1,1,j%5?'#334666':'#536587');r(X,u-7+j,d,1,j%5?'#233652':'#364965')}
  panel(g,X-24,u+25,48,6,'#ada5a0')
  for(let n of [-9,7]){r(X+n,u+38,5,15,ink);r(X+n+1,u+40,2,10,stage?gold:'#b675df')}
  panel(g,X-23,139,46,11,'#665e6b')
  p(red,X-10,110,X+10,110,X+10,130,X,137,X-10,130);r(X-10,110,20,2,gold);crest(g,X,122)
 }
 bricks(g,44,68,72,81,stone)
 for(let j=0;j<6;j++)panel(g,43+j*13,58,9,14,'#9695a4')
 panel(g,41,74,78,6,'#756f85')
 e(80,115,30,30,'#555068');e(80,115,26,26,ink);r(54,115,53,35,ink)
 for(let j=-3;j<=3;j++){let t=j*.4;panel(g,75+Math.round(29*Math.sin(t)),109-Math.round(28*Math.cos(t)),9,9,'#beb6af')}
 for(let j=-22;j<=22;j+=5){let v=Math.floor(Math.sqrt(24**2-j*j));r(80+j,116-v,4,33+v,'#774039');r(80+j,116-v,1,33+v,'#b76a48')}
 r(79,92,2,58,ink)
 for(let j=0;j<3;j++)panel(g,55,112+j*13,50,4,'#595666')
 place(cv,x,y);block(x-72,y-49,144,46)
}
function forge(x,y,main){
 let [cv,g]=canvas(162,148),[r,p,e]=art(g)
 e(81,140,80,8,'#16142790');bricks(g,17,42,128,96,'#544858')
 for(let j=0;j<4;j++)panel(g,12+j*11,39-j*8,138-j*22,10,'#875036')
 for(let u of [20,142]){
 panel(g,u-12,33,24,108,'#413a4a');panel(g,u-7,46,14,83,'#945231');r(u-3,49,5,76,'#472631')
 for(let v of [39,68,102,132]){panel(g,u-14,v,28,8,'#cc7742');r(u-11,v+3,3,2,ivory);r(u+8,v+3,3,2,ivory)}
 }
 for(let j=0;j<5;j++){let radius=49-j*4;e(81,92,radius,radius,['#201828','#bc7142','#603829','#201c30','#795041'][j])}
 for(let j=0;j<16;j++){let q=j*Math.PI/8;e(Math.round(81+42*Math.cos(q)),Math.round(92+42*Math.sin(q)),2,2,'#ffce74')}
 if(!main){r(54,85,54,52,'#301d29');e(81,106,21,20,'#f35524');r(58,109,46,26,'#ffb12f');for(let j=58;j<109;j+=9)r(j,79,3,57,ink);fires.push([x,y-37])}
 panel(g,65,20,32,23,'#5c3040');crest(g,81,31)
 place(cv,x,y);block(x-72,y-60,144,58)
}
function cave(x,y,w,h){
 let [cv,g]=canvas(w,h),[r,p,e]=art(g)
 for(let j=0;j<24;j++){
 let X=pick(w),v=pick(h-15);e(X,v,w/5,16,'#171526');e(X,v-5,w/5,14,choose(['#312942','#43364e','#2d2a46']));r(X-6,v-15,14,2,'#574360')}
 place(cv,x,y);block(x-w*.42,y-12,w*.84,12)
}
function mine(x,y){
 let [cv,g]=canvas(142,120),[r,p,e]=art(g)
 for(let j=0;j<3;j++){e(71,78,67-j*9,64-j*9,['#443445','#624a4c','#151321'][j])}
 r(29,70,84,48,'#130f21')
 for(let j of [24,107]){panel(g,j,49,12,70,'#8f4a30');for(let k of [56,95])panel(g,j-2,k,16,8,'#514557')}
 for(let j of [-1,1])line(g,71+j*34,83,71+j*14,52,'#b46a3e',5)
 panel(g,17,41,108,13,'#9d5532');panel(g,59,34,26,22,'#5a3533');crest(g,72,45)
 for(let j=0;j<14;j++){let X=44+pick(55);p('#433648',X,56,X+6,56,X+3,61+pick(15))}
 for(let j=0;j<7;j++){let v=80+j*6;r(61-j*2,v,20+j*4,3,'#674039')}
 for(let j of [-1,1])line(g,71+j*7,80,71+j*19,118,'#b6a098',2)
 for(let j of [11,130])gem(g,j,114,24,'#47bfc4')
 place(cv,x,y);block(x-58,y-28,116,27)
}
function spire(x,y,h,c){
 let [cv,g]=canvas(86,h+12),[r,p,e]=art(g)
 e(43,h+5,41,6,'#26154677')
 for(let j of [-1,1]){
 let X=43+26*j
 p('#c5dcff',X-8,h,X,h-71,X+8,h)
 gem(g,X,h-43,25,c)
 }
 for(let i=0;i<3;i++)panel(g,6+i*6,h-i*6,74-i*12,6,'#778dc2')
 p('#f2f6fb',20,h-12,43,19,66,h-12)
 p('#7b75b8',43,19,66,h-12,43,h-12)
 p('#334780',30,h-12,43,46,56,h-12)
 r(42,41,3,h-55,c);gem(g,43,54,46,c);crest(g,43,h-32)
 place(cv,x,y);block(x-35,y-18,70,17)
}
function stall(x,y,col){
 let [cv,g]=canvas(84,88),[r,p,e]=art(g)
 e(42,82,41,6,'#36213277');r(10,35,64,45,'#472634')
 for(let j of [8,72])panel(g,j,31,5,52,'#935235')
 for(let j=0;j<8;j++){
 let X=2+j*10,q=j%2?'#ffe3a4':col
 p(q,X,36,42+(j-4)*6,7,42+(j-3)*6,7,X+10,36)
 e(X+5,36,5,6,shade(q,-.18))}
 panel(g,6,66,72,16,'#b06744')
 for(let j=0;j<4;j++){panel(g,9+j*17,61,15,9,'#824334');for(let z=0;z<5;z++)e(12+j*17+pick(10),59-pick(4),2,3,['#ffba3a','#d24b49','#adbc46','#b084d1'][j])}
 crest(g,42,29);pole(g,42,9,8,col);place(cv,x,y);block(x-35,y-24,70,22)
}

 function track(x,y,X,Y){let horizontal=y===Y
 for(let j=0;j<Math.abs(X-x)+Math.abs(Y-y);j+=8){G.fillStyle='#80543d';G.fillRect(x+(horizontal?j:-12),y+(horizontal?-12:j),horizontal?4:25,horizontal?25:4)}
 for(let j of [-8,8]){let a=horizontal?0:j,b=horizontal?j:0;line(G,x+a,y+b,X+a,Y+b,'#161420',4);line(G,x+a,y+b,X+a,Y+b,'#ac9083',2)}
}


 function drawMap(){
 const [r,p,e]=art(G)
  const base=['#847b72','#48343a','#30283a','#426480','#8b725c'][town]
 r(0,0,768,480,base)
 if(town!==2)for(let y=0;y<480;y+=10)for(let x=y%20?-10:0;x<768;x+=20){
 let q=shade(base,choose([.02,.06,-.03,-.09]));r(x,y,19,9,q);r(x,y,19,1,shade(q,.1))}
 for(let i=0;i<4400;i++){let x=pick(768),y=pick(480);r(x,y,pick(5)+1,1,choose(['#ffe18f1b','#140e2933']))}
 const stairs=(x,y,w)=>{for(let i=0;i<4;i++)panel(G,x-i*3,y+i*5,w+6*i,4,shade(base,.12))}
 if(town!==2){
 for(let j=0;j<1800;j++){let x=pick(768),y=pick(480);if(y<253||Math.abs(x-384)<56||town===3&&x>263&&x<505)continue
 let stripe=(x+Math.round(y/2))%53
 if(stripe<14)r(x,y,3,1,'#0f121c29')
 if(j%17===0){r(x,y,3,2,shade(base,-.33));r(x,y-1,2,1,shade(base,.22))}
 }}
 if(town===0){
 for(let y of [252,333]){r(0,y,768,5,'#6d5344');r(0,y,768,2,'#d5b580')}
 for(let x of [328,437])r(x,224,3,240,'#c6a570')
 bricks(G,0,98,768,83,'#6e7588');r(0,112,768,4,'#444559')
 for(let x=0;x<768;x+=20)panel(G,x,85,13,17,'#858fa2')
 for(let x of [64,224,544,704]){castle(x,191);stairs(x-25,190,50)}
 castle(384,224,true);stairs(345,222,78)
 for(let x of [86,257,511,682]){house(x,404,x<384?'#814242':'#354e63');lamp(x-31,360)}
 for(let x of [175,290,475,596])lamp(x,215);for(let x of [224,482])for(let j=0;j<4;j++)place(fenceCanvas(),x+16*j,318,4)
 for(let x of [84,654])for(let j=0;j<3;j++){e(x+j*20,276,9,10,ink);e(x+j*20,276,8,9,ivory);e(x+j*20,276,5,6,'#c34934');e(x+j*20,276,2,2,ivory)}
 }else if(town===1){
 for(let y of [104,335]){r(0,y-4,768,35,ink);r(0,y,768,26,'#c23922');r(0,y+6,768,13,'#ef7227')
 for(let j=0;j<420;j++)r(pick(766),y+pick(24),3+pick(14),2,choose(['#fcd057','#d54b24']))
 for(let [x,w] of [[0,205],[261,90],[417,90],[563,205]])block(x,y,w,26)
 for(let x of [205,351,507]){for(let k=0;k<6;k++)panel(G,x,y-6+k*7,x===351?66:56,6,'#815349')}}
 for(let x of [77,245,523,691])forge(x,202,false)
 for(let x of [188,530]){
 for(let i=0;i<3;i++)panel(G,x+14*i,305,14,12,'#985538')
 for(let i=0;i<22;i++){let xx=x+pick(42),yy=302-pick(6);e(xx,yy,3,2,gold);r(xx,yy-1,2,1,ivory)}
 }
 forge(384,228,true);stairs(345,228,78)
 for(let x of [161,303,465,607]){panel(G,x-8,70,16,155,'#5f4651');for(let k=0;k<5;k++)panel(G,x-10,90+k*29,20,7,'#a56d42');block(x-10,100,20,122)}
 for(let x of [80,283,476,682]){for(let i=0;i<3;i++)panel(G,x+i*18,388,16,20,'#aa6836');for(let i=0;i<20;i++)e(x+pick(53),385+pick(6),3,2,gold)}
 }else if(town===2){
 for(let x=0;x<770;x+=70){cave(x,113,86,110);cave(x,478,85,57)}
 for(let x of [100,272,501,664]){cave(x,182,105,76);cave(x,408,83,60)}
 track(40,278,730,278);track(379,193,379,428)
 for(let x of [240,520])track(x,196,x,278)
 mine(384,209);mine(112,245);mine(661,244)
 for(let j=0;j<55;j++){let x=pick(760),y=choose([89,140,398,423])+pick(20);gem(G,x,y,10+pick(24),choose(['#328ea5','#845eb8','#75d8ce']))}
 for(let [str,x,y] of branches){panel(G,x-4,y,7,15,'#794432');panel(G,x-31,y-11,62,16,'#3b2530');write(G,str,x,y+1);block(x-5,y+10,10,5)}
 }else if(town===3){
 for(let x of [275,455]){
 r(x-6,0,50,480,'#cfe6ee');r(x,0,38,480,'#277c9a')
 for(let k=0;k<140;k++)r(x+pick(35),pick(480),2,pick(15)+2,'#7cdae2')
 for(let [y,h] of [[0,193],[220,37],[292,54],[376,104]])block(x,y,38,h)
 for(let y of [193,257,346]){r(x-6,y,50,y===257?35:30,'#8598bb');for(let j=0;j<8;j++)r(x-5+j*6,y,2,30,'#bccfe2')}}
 for(let j=0;j<5;j++){e(384,215,67-j*6,40-j*4,['#2d365e','#82bad4','#425179','#90cadd','#383361'][j])}
 for(let [x,y,h] of [[88,210,124],[212,188,112],[384,209,144],[557,188,112],[694,209,144],[201,397,108],[567,390,116]])spire(x,y,h,stage?'#5ce7de':'#814cbd')
 for(let x of [120,240,540,690])for(let y of [135,342])tree4(x,y,.74)
 for(let x of [210,532])for(let j=0;j<14;j++)gem(G,x+pick(30),305+pick(10),6+pick(13),'#66c8ee')
 for(let i=0;i<8;i++){let x=300+i*24;panel(G,x-10,234,19,18,'#223255');panel(G,x-10,220,20,12,'#18263d');write(G,String(128>>i),x,230,'#fff4bd')}
 }else{
 for(let [x,y] of [[92,176],[180,186],[269,202],[376,139],[477,181],[563,195],[663,183],[118,365],[232,384],[484,379],[618,355]]){
 stall(x,y,choose(['#bc3841','#5262ac','#248477','#a66099']))}
 for(let x of [140,309,450,634])for(let j=0;j<4;j++){panel(G,x-12+pick(25),325+pick(20),12,12,'#935e40')}
 for(let x of [64,185,302,463,579,705])lamp(x,214)
 for(let j=0;j<4;j++){e(384,216,62-j*5,29-j*3,['#493654','#b29375','#e5c793',stage?'#328eab':'#663786'][j])}
 panel(G,375,174,18,44,'#b79576');e(384,174,24,7,'#e4c39b');e(384,171,21,5,stage?'#53b8c8':'#a674d5');crest(G,384,198)
 block(334,188,100,49)
 }
 resetTrees();
 if(town!==2)for(let x=12;x<775;x+=32){
 if(town===0||town===4)tree4(x,91+pick(19),.9)
 if(town!==1)tree4(x,472+pick(10),.8)}
 if(stage!==2)for(let x of [314,448,365,404])place(blightCrystal(),x,246+pick(6),0)
 place(signCanvas(),63,261,5);place(boardCanvas(),201,252,6)
 }

 drawMap()

 function effects(C,n,{fraction=null,binary=65,px=384,py=276}={}){
 C.clearRect(0,0,768,480)
 const [r,p,e]=art(C)
 function glow(x,y,z,color){let gradient=C.createRadialGradient(x,y,1,x,y,z);gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');C.fillStyle=gradient;C.fillRect(x-z,y-z,z*2,z*2)}
  const movie=fraction!==null,prog=movie?fraction:stage/2,lit=true,color=stage?theme[town]:'#ce83ff'
 function halo(x,y,z,c){if(lit)glow(x,y,z,c)}
 function cog(x,y,radius,q,metal){
 for(let j=0;j<12;j++){let a=q+j*Math.PI/6;r(x+Math.cos(a)*radius-3,y+Math.sin(a)*radius-3,7,7,metal)}
 for(let j=0;j<3;j++)e(x,y,radius-j*3,radius-j*3,[ink,metal,ink][j])
 for(let j=0;j<6;j++){let a=q+j*Math.PI/3;line(C,x,y,x+Math.cos(a)*(radius-4),y+Math.sin(a)*(radius-4),metal,3)}
 e(x,y,5,5,gold)
 }
 const spin=n
 {
 if(town===0){
 for(let x of [96,255,512,672]){
 r(x,116,3,72,ink)
 for(let j=0;j<29;j++){
 let y=120+j,dx=Math.round(2*Math.sin(spin*4+j/6))
 if(stage||j<20){r(x+dx,y,18,1,stage===2?'#c53947':'#642d53');r(x+dx+2,y,2,1,gold)}}
 crest(C,x+10,132)
 }
 for(let j=0;j<3;j++){
 let f=ease((prog-.08-j*.23)*6),y=182+j*13
 panel(C,337+Math.floor(30*f),y,34,5,f===1?'#e9a64b':'#93919b')
 r(341+Math.floor(30*f),y+2,4,2,ivory)
 if(f===1)halo(387,y,12,'#ffcd7380')
 }
 if(prog>.78){halo(384,149,52,'#ffd540ab');crest(C,384,150,2)}
 for(let x of [307,454]){let y=222+Math.round(Math.sin(spin*.9)*14);r(x-4,y-14,9,15,'#455784');r(x-3,y-18,7,6,'#c3bfbe');r(x-2,y-16,6,2,ink);r(x+6,y-22,1,23,gold);crest(C,x,y-5)}
 }else if(town===1){
 for(let x of [161,302,467,607]){cog(x,142,20,spin*.36,'#c27e43');cog(x-12,175,12,-spin*.6,'#875238')}
 for(let j=0;j<3;j++){
 let rad=36-j*10,f=ease((prog-j*.21)*2),q=(1-f)*(j%2?-1:1)*4.35
 e(384,172,rad,rad,ink);e(384,172,rad-2,rad-2,['#b66b43','#d59750','#e8bb69'][j]);e(384,172,rad-5,rad-5,'#43313a')
 for(let h=0;h<10;h++){let angle=q+h*Math.PI/5,x=384+Math.sin(angle)*(rad-4),y=172-Math.cos(angle)*(rad-4)
 r(x-2,y-2,4,4,h===0?'#fff5c0':f===1?'#58ffb6':'#79373d')}
 }
 halo(384,172,24,stage===2?'#27ffbfbb':'#ff57556a');crest(C,384,172)
 for(let x of [77,245,523,691])halo(x,173,42,'#ff89227a')
 }else if(town===2){
 for(let [str,x,y] of branches){
 let f=clamp((prog-.04)*1.1),xx=379+(x-379)*f
 line(C,379,276,xx,276,stage?gold:'#754596',2)
 if(f>.55)line(C,xx,276,xx,276+(y-255)*((f-.55)/.45),gold,2)
 }
 for(let j=0;j<18;j++){let x=384+(j%2?1:-1)*(j>>1)*37,y=297
 r(x-1,y-10,3,15,ink)
 if(prog>j/20){r(x-2,y-14,5,6,ivory);halo(x,y-11,28,'#ffb3389e')}else r(x-2,y-14,5,6,'#9360ad')}
 for(let [str,x,y] of branches){panel(C,x-31,y-11,62,16,'#352437');write(C,str,x,y+1,prog>.9?ivory:'#e3cff9')}
 if(stage===2){let x=191+(spin*27)%375;p(ink,x-13,263,x+13,263,x+8,275,x-8,275);panel(C,x-10,264,20,7,'#865441');for(let k of [-6,6])e(Math.round(x+k),275,3,3,ink)}
 }else if(town===3){
 for(let i=0;i<8;i++){
 let x=300+i*24,bit=(binary>>(7-i))&1,live=movie?prog>(i+1)*.092:stage===2||stage===1&&i<4
 let tint=live?(bit?'#66ffe3':'#5087b0'):'#734682'
 if(live&&bit||movie&&live)halo(x,234,16,'#77ffeeb9')
 gem(C,x,250,17,tint);write(C,live?String(bit):'·',x,242,bit?'#141f39':'#fff')
 }
 if(prog>.7){let w=movie?2+Math.floor(6*Math.sin(prog*20)**2):2;r(384-w,0,w*2,97,'#8fffff88');r(383,0,2,97,'#ffffff');halo(384,91,58,'#59fffaaa')
 let prev
 for(let j=0;j<7;j++){let x=302+27*j,y=105+Math.sin(j*2)*16;if(prev)line(C,...prev,x,y,'#b5fafa88');e(x,Math.round(y),2,2,ivory);prev=[x,y]}}
 for(let j=0;j<50;j++){let x=(j%2?455:275)+(j*13)%36,y=(j*39+spin*23)%475;if(insideWater(x,y))r(x,y,1,6,'#92fff589')}
 }else{
 for(let j=0;j<22;j++){let x=135+j*24,y=Math.round(112+17*Math.cos(j*.61+spin*.2));if(j)line(C,x-24,112+17*Math.cos((j-1)*.61+spin*.2),x,y,ink)
 let active=prog>Math.abs(j-10)/12;e(x,y+6,4,6,active?['#ffa745','#ee4c66','#ffcf74'][j%3]:'#62354a');if(active){r(x-1,y+2,2,8,ivory);halo(x,y+6,19,'#ffb644bb')}}
 for(let j=0;j<5;j++){let x=202+88*j;if(prog<.9)crest(C,x,201+Math.sin(spin+j)*4)}
 if(prog>0)for(let j=-4;j<=4;j++)for(let k=0;k<31;k++){
 let q=k/30,x=384+j*q*10,y=172+39*q-4*q*(1-q)*(35+Math.sin(spin*3+j)*5)*prog
 if((j+k+Math.floor(spin*11))%5)r(x,y,2,3,'#9cf7ff')}
 }
 }
 if((stage===0||town===2))for(let j=0;j<13;j++){C.save();C.translate(-70+((n*8+j*113)%990),46*j);C.scale(1,.16);halo(0,0,134,'#b388d342');C.restore()}

 if(!stage)r(0,0,768,480,'#40235946')
 {
 for(let [x,y] of fires){r(x-2,y-4,5,8,'#fd7236');r(x,y-3+Math.sin(n*9+x),2,5,ivory);halo(x,y,25,'#ffb84399')}
 if(town===1)for(let i=0;i<67;i++){let x=190+(i*71)%393,y=181-(i*17+n*18)%58;r(x,y,1,2,gold)}
 for(let j=0;j<18;j++)r(326+j*19%115,239-(n*13+j*7)%93,2,2,color)
 for(let j=0;j<42;j++){
 let x=185+(j*97+n*6)%390,y=76+(j*73+n*(town===4?28:7))%225
 if(stage===2&&town===4)r(x,y,3,4,['#ff5369','#7effe9','#ffee63'][j%3])
 else if(town===3||!stage||town===2)r(x,y,1,2,color)}
 if(lit&&town===2)glow(px,py,60,'#ffba5e66')
 }
 if(movie&&prog>.79&&prog<1){
 let radius=(prog-.79)*1100;C.globalAlpha=clamp((1-prog)*6)
 for(let j=0;j<140;j++){let a=j*.045;r(384+Math.cos(a)*radius,185+Math.sin(a)*radius*.59,3,3,color)}C.globalAlpha=1}

 C.globalAlpha=1
 }
 return {bg,scene,solids,effects}
}
