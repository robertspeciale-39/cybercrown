import { buildRealm, realmIds } from './realms.js';
import { canvas, rng, shade, artist, landmarkCanvas, blightCrystal, boardCanvas, signCanvas, fenceCanvas } from './art.js';

// Guild, elder, shop, two townsfolk, notice board and realm exit.
// Interaction coordinates and world sprites share these anchors.
export const routes = {
  kingsgate: [[263,219],[429,259],[537,221],[300,288],[470,288],[201,252],[63,261]],
  ironvault: [[271,220],[433,260],[548,237],[224,297],[459,302],[201,252],[63,261]],
  deepdelve: [[306,225],[427,249],[546,256],[203,308],[474,318],[201,252],[63,261]],
  lumenspire: [[243,216],[440,280],[551,222],[210,310],[519,305],[201,252],[63,261]],
  mummers: [[281,223],[434,260],[538,229],[198,277],[471,296],[201,252],[63,261]],
  thornhollow: [[345,195],[424,269],[520,222],[233,231],[132,272],[264,253],[80,257]],
  mirefen: [[345,195],[424,269],[520,222],[233,231],[155,271],[264,257],[80,257]],
  stormwatch: [[241,235],[424,269],[508,260],[382,183],[316,340],[293,253],[80,257]],
};

const {tiles,legend}={"tiles":[["....yy......","...yggy.....","...yggy.....","....yy......","...kkkk.....","..kgyygk....","..kywwyk....","..kywwyk....","..kgyygk....","...kkkk.....","....kk......","....kk......"],["....rrrr....","...rwwrrr...","..rwwrrrrr..",".rwrrrrrwwr.",".rrrrwwrrwr.","rrrrrrrrrrrr",".bbbbbbbbbb.","...bwyyb....","....byyb....","....byyb....","...bwywb....","..bbbbbbb..."],[".....yy.....","....yggy....","...ygwwgy...","...ygwwgy...","....yggy....",".....gg.....","...gggggg...",".g...gg...g.",".gg..gg..gg.","..gggggggg..","....gggg....",".....gg....."]],"legend":{"k":"#342536","y":"#ffdc71","g":"#cf8839","w":"#fffadd","b":"#663533","r":"#ef5e43"}}

export function buildVillage(id, D, stage) {
 const town=['thornhollow','mirefen','stormwatch'].indexOf(id);
 const [bg,G]=canvas(768,480);
 const solids=[],scene=[],wet=[],fires=[],smokes=[];
 let seed=rng(454+(town < 0 ? realmIds.indexOf(id) : town));
 const pick=n=>Math.floor(seed()*n),choose=a=>a[pick(a.length)],ink='#231d32',gold='#f9c75c',ivory='#fff2b4'
function art(g){return artist(g)}
function icon(g,n,x,y){tiles[n].forEach((row,j)=>[...row].forEach((k,i)=>{if(k!=='.'){g.fillStyle=legend[k];g.fillRect(x+i,y+j,1,1)}}))}
function block(x,y,w,h){solids.push([x,y,w,h])}
function place(im,x,y,solid=0){scene.push({im,x:Math.floor(x-im.width/2),y:Math.floor(y-im.height),z:y});if(solid)block(x-im.width*.42,y-solid,im.width*.84,solid)}
function lamp(x,y){fires.push([x,y]);const [cv,g]=canvas(14,26),[r]=art(g);r(5,9,4,17,ink);r(6,10,1,16,'#9d694e');icon(g,0,1,0);place(cv,x,y+20,4)}
function house(x,y,roof,guild=false){
 let [cv,g]=canvas(106,106),[r,p,e]=art(g),a=guild?7:17,b=106-a,mid=53,wood='#613437',trim='#99563d',base=town===1?'#926747':town===2?'#e7cc9d':'#f3ce90'
 if(!stage)roof=shade(roof,-.35)
 e(52,101,50,4,'#23182c55')
 r(a,47,b-a,56,ink);r(a+3,50,b-a-6,48,base)
 for(let j=0;j<5;j++){r(a+3,53+j*9,b-a-6,2,shade(base,-.13));r(a+3+pick(20),54+j*9,8,1,shade(base,.22))}
 for(let i of [a+3,mid-14,mid+12,b-6]){r(i,49,4,50,wood);r(i,50,1,49,trim)}
 r(a,95,b-a,7,'#564459')
 for(let j=a+1;j<b-6;j+=8)r(j,96,7,3,'#958181')
 r(a,54,b-a,5,wood)
 for(let j of [a+9,b-21]){
 r(j-2,68,17,19,wood);r(j,69,13,15,ink)
 for(let q=0;q<4;q++)r(j+1+q%2*6,70+Math.floor(q/2)*7,5,6,stage===0?'#473e56':q%2?gold:ivory)
 if(!stage)p(trim,j-2,72,j+15,80,j+15,84,j-2,76)
 r(j-3,85,19,3,trim);r(j-2,88,17,2,wood)
 if(stage)for(let u=0;u<9;u++){let w=j+pick(14);r(w,83,2,3,'#476238');r(w,82-pick(3),2,2,choose(['#e85a62','#ffe48b','#fff8e2']))}
 }
 e(mid,79,10,10,ink);r(43,79,21,21,ink);e(mid,79,8,8,wood);r(45,79,17,19,wood)
 for(let j=46;j<62;j+=4)r(j,77,2,20,trim)
 r(45,83,17,2,ink);r(45,94,17,2,ink);r(58,87,2,2,gold);r(40,99,26,3,'#ba9678');r(37,102,32,3,'#785c5b')
 r(b-18,16,11,30,ink);r(b-16,16,7,27,'#a96250');r(b-20,13,15,5,wood);r(b-19,13,13,2,'#de9a68')
 if(stage)smokes.push([x+b-66,y-94])
 function roofPart(L,R,Y,h,col){
 for(let row=0;row<h;row++){
 let inset=Math.round((h-row)*.49),u=L+inset,v=R-inset
 r(u-2,Y+row,v-u+4,1,ink);r(u,Y+row,v-u,1,shade(col,row%6===5?-.34:row%6===0?.23:0))
 for(let j=u+((row>>2)%2)*3;j<v-4;j+=9)r(j,Y+row,1,1,shade(col,-.24))
 }
 r(L-1,Y+h,R-L+2,3,wood);r(L,Y+h,R-L,1,'#dc8650')
 }
 roofPart(a-6,b+6,guild?13:23,guild?43:33,roof)
 p(ink,26,64,53,22,80,64);p(base,31,61,53,28,75,61)
 for(let j of [-1,1]){p(wood,53,19,53+j*31,62,53+j*26,65,53,29);p('#efb058',53,19,53+j*31,62,53+j*28,62,53,23)}
 r(29,60,49,4,wood);r(51,31,4,30,wood);e(53,49,9,9,wood);e(53,49,7,7,ink)
 if(guild){icon(g,2,47,43);for(let j of [a+1,b-8]){r(j,55,8,24,'#912e3c');r(j,56,2,23,gold);r(j+3,61,3,6,ivory)}}
 else{e(53,49,5,5,stage?gold:'#51435c');r(52,43,2,12,wood);r(47,48,12,2,wood)}
 if(town===1){
 for(let j=0;j<25;j++)r(a+pick(b-a),57,2,3+pick(11),'#546235')
 for(let j of [a+1,b-3]){r(j,89,5,17,wood);r(j,90,2,16,trim)}
 for(let j=0;j<6;j++){let xx=a+pick(b-a);r(xx,24+pick(19),3,6,'#778337')}
 }
 if(town===2){r(a+5,58,13,19,'#214269');icon(g,2,a+6,61)}
 place(cv,x,y);block(x+a-53,y-39,b-a,37)
}
function tree4(x,y,scale=1){
 let [cv,g]=canvas(64,82),[r,p,e]=art(g)
 e(32,77,24,4,'#16192b55');p('#3b2631',17,80,27,67,25,23,39,23,37,68,47,80,32,76)
 p('#815038',24,76,29,64,28,38,33,42,32,70);p('#462c34',32,65,7,33,12,34,32,55)
 let pal=town===1?['#112d35','#225048','#3b7757','#81a64d']:town===2?['#173144','#205347','#498057','#a7b459']:['#1d3740','#305943','#609239','#a7bd49']
 if(!stage)pal=['#291f40','#453055','#764468','#a36389']
 for(let j of [[18,44],[43,43],[31,32],[47,31],[14,31],[33,18]]){
 let [u,v]=j
 e(u,v,14,13,pal[0]);e(u-2,v-3,13,12,pal[1]);e(u-3,v-7,10,8,pal[2])
 for(let q=0;q<26;q++){let xx=u-12+pick(22),yy=v-14+pick(14);r(xx,yy,2+pick(4),2,choose([pal[1],pal[2],pal[3]]))}
 if(town===1)for(let q=0;q<6;q++)r(u+pick(19)-9,v+7,1+pick(2),8+pick(24),pal[1])
 }
 let [img,ct]=canvas(Math.floor(64*scale),Math.floor(82*scale));ct.drawImage(cv,0,0,img.width,img.height);place(img,x,y);block(x-7,y-10,14,10)
}
function river(y){return 293+Math.round(9*Math.sin(y/24)+9*Math.sin(y/46))}
const deck=[[61,256,638,28],[366,139,36,282],[192,157,90,119],[331,130,106,123],[477,151,98,117],[140,327,415,28],[140,272,27,81],[530,278,25,77],[91,187,76,86],[554,182,105,90]]
const piers=[[409,248,293,33],[485,148,30,225],[589,206,29,169],[240,312,166,30],[302,306,29,104]]
function inside(x,y,rects){return rects.some(([u,v,w,h])=>x>=u&&y>=v&&x<u+w&&y<v+h)}
function shore(y){return 441+Math.round(12*Math.cos(y/19))}
function water(x,y){
 if(!town)return Math.abs(x-river(y))<17&&!(y>=252&&y<283||y>=337&&y<358)
 if(town===1)return !inside(x,y,deck)
 return (x>shore(y)||y>318)&&!inside(x,y,piers)
}
function planks([x,y,w,h]){
 const [r]=art(G);r(x-2,y-2,w+4,h+5,'#302431')
 for(let j=0;j<h;j+=7)for(let i=0;i<w;i+=24){
 let a=Math.min(w-i,23),b=Math.min(h-j,6)
 r(x+i,y+j,a,b,choose(['#946041','#ad7650','#835136','#ab7451']));r(x+i,y+j,a,1,'#d59764');r(x+i+1,y+j+1,1,1,ink);r(x+i+4,y+j+3,7,1,'#72432f')}
}

function beacon(){
 const [cv,g]=canvas(62,112),[r,p,e]=art(g)
 p(ink,9,108,20,27,42,27,54,108);p('#f7d6a2',12,106,22,27,40,27,51,106)
 p('#bc9e83',36,30,40,28,51,106,41,106)
 for(let y of [42,71]){let w=Math.floor((y-25)/7)+10;r(31-w,y,w*2+1,13,'#b83b39');r(32-w,y,5,13,'#f0714d');r(30,y+2,5,8,ink);r(31,y+3,2,6,gold)}
 r(12,26,39,5,ink);r(18,8,27,18,ink);r(21,12,21,13,stage?gold:'#4d4660')
 for(let x of [24,36])r(x,12,2,13,'#755248')
 p('#822f3c',12,12,31,0,51,12);p('#ee6246',14,11,31,1,27,11)
 r(25,90,13,17,ink);r(27,92,9,15,'#783e34');r(6,106,51,5,'#4f3d44')
 place(cv,384,244);block(361,215,46,28)
}
function boat(x,y,big){
 const [cv,g]=canvas(90,94),[r,p,e]=art(g)
 p(ink,3,70,88,66,73,86,24,86);p('#a14d30',8,71,83,69,72,82,23,82)
 r(13,73,65,2,gold);r(39,9,3,61,'#4d2b32');r(42,11,14,6,'#d64b36')
 p('#fff0c6',37,15,37,64,5,64,17,54);p('#d7b480',37,15,37,64,30,64)
 p('#cd413c',45,22,45,60,82,60,70,49);p('#ffddae',45,26,45,51,69,51)
 for(let j=24;j<71;j+=11)r(j,76,4,3,ink)
 let [im,ct]=canvas(big?90:54,big?94:57);ct.drawImage(cv,0,0,im.width,im.height)
 scene.push({im,x:x-im.width/2,y:y-im.height,z:y,boat:true})
}

 const realm = realmIds.indexOf(id);
 if (realm >= 0) return buildRealm(realm, stage, {
   resetTrees: () => { seed = rng(721 + realm); }, bg, G, scene, solids, fires, pick, choose, block, place, lamp, house, tree4
 });

 function drawMap(){
 const [r,p,e]=art(G);
 const land=stage===0?'#575063':town===2?'#9ba259':stage===1?'#697953':'#7fa446'
 const sea=stage===0?'#44305f':town===1?'#204d50':town===2?'#166584':'#248fa1'
 r(0,0,768,480,land)
 for(let j=0;j<7800;j++){let x=pick(768),y=pick(480);r(x,y,2+pick(6),1+pick(3),shade(land,choose([-.12,.17,-.2,.08])))}
 for(let y=0;y<480;y++){
 let x=town===0?river(y)-17:town===1||y>318?0:shore(y),w=town?768:35
 if(x){r(x-4,y,w+8,1,'#5a533c');r(x-2,y,w+4,1,'#7db99c');}r(x,y,w,1,sea)
 if(town===2&&x)r(x,y,5,1,'#8fddd8')
 }
 for(let j=0;j<5200;j++){
 let x=pick(768),y=pick(480)
 if(water(x,y)){r(x,y,2+pick(10),1,shade(sea,choose([.09,.16,-.16])));if(j%5===0)wet.push([x,y])
 if(town===1&&j%9===0){e(x,y,5,2,'#426e48');r(x-4,y-1,5,1,'#84ae50');if(j%2)r(x,y-2,2,2,'#f8a6c6')}}
 }
 if(town!==1){
 function path(x,y,w,h){r(x,y,w,h,'#a47553');r(x+2,y+2,w-4,h-4,'#c99764');for(let j=0;j<w*h/48;j++)r(x+pick(w),y+pick(h),2+pick(6),2,choose(['#aa764e','#d8b77b','#e5bf87']))}
 path(22,253,town===2?410:720,29);path(364,80,40,town===2?234:358);path(218,184,20,80)
 if(!town){path(497,184,22,97);path(76,338,594,19)}
 for(let y=181;y<287;y+=7)for(let x=323;x<435;x+=12)if(Math.hypot((x-379)/1.1,y-235)<54){r(x,y,11,6,'#7c6761');r(x,y,11,5,choose(['#b69d84','#bda18f','#a48a7e','#cfb291']))}
 }
 if(!town){
 planks([264,252,62,31]);planks([258,337,74,21])
 for(let y of [249,282,334,358]){r(262,y,66,3,'#503335');r(262,y,66,1,'#e4ac68');for(let x of [263,324])r(x,y-5,4,10,'#664030')}
 }else (town===1?deck:piers).forEach(planks)
 for(let j=0;j<1050;j++){let x=pick(768),y=pick(480);if(water(x,y)||town===1||Math.abs(x-384)<66||Math.abs(y-265)<21||Math.abs(y-348)<13||town===2&&inside(x,y,piers))continue
 r(x,y,1,3,'#425735');r(x-1,y+2,3,1,'#567033');if(stage===2&&j%2)r(x-1,y,3,2,choose(['#ffe9a3','#ff9281','#fff7e6']))}
 if(town===2){
 house(229,204,'#33678c',true);house(125,197,'#ae4e38');house(351,106,'#3d6476')
 boat(551,240,true);boat(668,163,false);boat(560,368,false);boat(407,423,false);beacon()
 for(let [x,y] of [[456,253],[590,278],[489,187],[321,338]]){icon(G,2,x-6,y-5);lamp(x,y-20)}
 for(let i=0;i<7;i++){let x=425+pick(16),y=189+pick(42);r(x,y,12,12,ink);r(x+1,y+1,10,10,'#b37847');r(x+2,y+5,9,1,'#66452d')}
 }else{
 house(384,173,town?'#586441':'#3b6589',true)
 house(231,202,town?'#89524b':'#b3442b')
 house(516,198,town?'#425e53':'#44805c')
 if(!town){house(152,362,'#906143');house(538,402,'#c65437');house(661,202,'#7c5040')}
 if(town){house(125,210,'#524656');house(611,211,'#845346')}
 let lm=landmarkCanvas(D.landmark,stage!==2)
 if(town){let [cv,g]=canvas(36,72);g.drawImage(lm,0,0,36,72);lm=cv}
 place(lm,384,244,15)
 }
 seed=rng(212+town); // Keep tree footprints stable as the Blight recedes.
 for(let j=0;j<3;j++)for(let x=0;x<(town===2?433:780);x+=34){
 tree4(x+pick(20),34+j*27+pick(19),.8+pick(4)/10)
 if(town!==2 && (j===0 || (x<472 || x>600)))tree4(x+pick(12),480-j*26+pick(16),1)}
 for(let [x,y] of [[193,127],[265,125],[315,122],[442,119],[528,108],[555,132],[177,168],[185,228],[116,359],[265,138],[313,141],[454,158],[575,201],[653,343],[122,130],[82,203],[24,235],[32,335],[683,109],[704,344],[760,158],[738,418],[255,414],[480,419]]){
 if(town===2&&(x>430||y>310||x===315))continue
 tree4(x,y,1+pick(3)/10)
 if(town===1&&y>200)icon(G,1,x+10,y-3)}
 if(town===1)for(let x of [64,198,338,433,529,614]){r(x,252,5,35,'#51352e');icon(G,1,x-3,244)}
 if(!town)for(let x of [111,461,563])for(let j=0;j<4;j++)place(fenceCanvas(),x+16*j,305,5)
 for(let [x,y] of [[334,239],[432,239],[198,230],[265,230],[366,303],[402,303]])lamp(x,y-12)
 if(town!==2){lamp(484,216);lamp(550,216)}
 if(stage!==2)for(let [x,y] of [[351,250],[410,245],[369,212],[402,211],[355,232]])place(blightCrystal(),x,y)
 }

 const board=routes[id][5], exit=routes[id][6];
 place(boardCanvas(),...board,7);
 place(signCanvas(),...exit,5);
 drawMap();

 // Merge matching horizontal water runs into static collision rectangles.
 // A four-pixel grid tracks the curved bank without spawning a body per tile.
 let previous=new Map();
 for(let y=0;y<480;y+=4){
   const row=new Map();
   for(let x=0;x<768;){
     if(!water(x+2,y+2)){x+=4;continue;}
     const start=x;
     while(x<768 && water(x+2,y+2)) x+=4;
     const key=start+':'+x;
     let rect=previous.get(key);
     if(rect) rect[3]+=4;
     else {rect=[start,y,x-start,4];solids.push(rect);}
     row.set(key,rect);
   }
   previous=row;
 }
 function effects(C,n){
 const [r,p,e]=art(C),waterTime=n,air=n;
 C.clearRect(0,0,768,480);
 function glow(x,y,z,color){let gradient=C.createRadialGradient(x,y,1,x,y,z);gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');C.fillStyle=gradient;C.fillRect(x-z,y-z,z*2,z*2)}
 for(let [x,y] of wet){let k=Math.sin(waterTime*2+y*.41+x);if(k>.1)r(x+3*k,y,k*7,1,'#bfffff99')}

 for(let [x,y] of smokes)for(let i=0;i<6;i++){
 let k=(n*10+i*6)%36;C.globalAlpha=.4*(1-k/36);e(Math.floor(x+k*.37+2*Math.sin(k/5)),Math.floor(y-k),2+Math.floor(k/8),3+Math.floor(k/10),'#fff2d6');C.globalAlpha=1}
 {
 for(let j=0;j<3;j++){let x=390+(air*23+j*73)%260,y=117+Math.sin(air+j)*6+j*7
 if(town===2&&stage){r(x,y,3,1,ivory);r(x+3,y+1,2,1,ivory);r(x+5,y,3,1,ivory)}
 else if(stage){let u=220+j*118+Math.sin(n+j)*20,v=225+Math.cos(air*1.6+j)*11;r(u,v,2,3,ink);r(u-2,v,2,2,ivory);r(u+2,v,2,2,gold)}
 }
 if(town===0&&stage){let x=242+Math.round(10*Math.sin(air)),y=245;e(x,y,4,3,'#fff3ca');r(x+2,y-5,3,4,'#fff');r(x+2,y-6,3,2,'#d13432');r(x+5,y-3,2,1,gold);r(x-2,y+3,1,2,gold);r(x+1,y+3,1,2,gold)}
 }
 if((town===1||stage!==2)){
 for(let j=0;j<15;j++){let x=-90+((n*6+j*86)%990),y=30+j*31;C.save();C.translate(x,y);C.scale(1,.13);glow(0,0,130,town===1?'#c4ede949':'#be88ed54');C.restore()}}

 if(stage<2)r(0,0,768,480,stage?'#54276616':'#2d154458')
 {
 for(let [x,y] of fires)glow(x,y,20+2*Math.sin(n*4+x),stage?'#ffbd4890':'#a47bf8ab')
 if(town===2&&stage){
 let reach=stage===2?270:120,y=151+Math.sin(n*.87)*70
 p('#fff1a946',384,150,384+reach,y-38,384+reach,y+36,384,154);glow(384,151,39,'#fff5adce')
 }
 if(town===1)for(let j=0;j<50;j++){let x=(j*137)%720+Math.cos(n+j)*5,y=j*39%471+Math.sin(n+j)*5;glow(x,y,7,'#eaff7888');r(x,y,1,1,ivory)}
 }
 {
 let color=['#d598ff','#91e1f6','#86ffd3'][stage]
 for(let j=0;j<26;j++){let x=351+j*47%69,y=250-(n*16+j*3)%71;r(x,y,1,2,color)}
 for(let j=0;j<2;j++){let x=358+52*j,y=242;glow(x,y,12,j<stage?'#51ffc5aa':'#9b50ffb8');p(j<stage?'#7ffbc9':'#ce8bff',x-4,y,x,y-6,x+4,y,x,y+6);r(x,y-2,1,5,ink)}
 }

 }
 return {bg,scene,solids,effects};
}
