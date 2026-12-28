import {colors,items,worn} from './gear.js';
import {buildCharSheet} from './art.js';
import {S} from './state.js';
export const locations={"kingsgate":[[152,356],[588,284],[616,392],[352,376],[168,308],[520,296]],"ironvault":[[152,372],[588,284],[620,392],[352,376],[160,312],[504,324]],"deepdelve":[[176,360],[588,284],[608,392],[352,376],[140,328],[524,320]],"lumenspire":[[144,364],[588,260],[624,392],[352,376],[160,200],[488,356]],"mummers":[[172,340],[588,264],[620,392],[352,376],[164,196],[524,288]],"thornhollow":[[160,320],[588,284],[604,348],[352,352],[236,312],[468,320]],"mirefen":[[204,280],[588,280],[544,352],[352,348],[184,340],[488,280]],"stormwatch":[[132,316],[600,300],[604,372],[364,336],[172,288],[500,320]]};
const chest=["....########....","..##gggggggg##..",".#gyyyggggyyyg#.",".#gbbdbbbbdbbg#.",".#gddbddddbddg#.",".#####gggg#####.",".#yyyyg##gyyyy#.",".#gbbdg##gdbbg#.",".#gdbdggggdbdg#.",".#gbbdddddbbbg#.",".#gggggggggggg#.","..############.."];
const metals=[['#470411','#802216','#ab6635','#c5ac7b','#dcdac5'],['#1e1741','#3b437c','#7287a5','#a5b5be','#d3dbdc'],['#140852','#3b209d','#925ac6','#c29acf','#e2d0e2'],['#550003','#a73309','#da9131','#d8c884','#e4e1c8'],['#00263f','#07656e','#1c9078','#58c796','#b8dbc3']];
function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 return [c,(x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(x,y,a,b)},g];
}
export function icon(it,unknown=false){
 const [c,r,g]=canvas(24,24),[k,d,b,l,y]=metals[it.set??3],gem=colors[it.tier];
 const bar=(x,z,w,h)=>{r(x-1,z-1,w+2,h+2,k);r(x,z,w,h,b);r(x,z,w,1,y);r(x,z,1,h,l)};
 if(it.relic){
  const shape=['◆','○','✦','♥','⚷','♛','✥','◈'][+it.id[1]];
  g.font='bold 18px serif';g.fillStyle=gem;g.textAlign='center';g.fillText(shape,12,18);
 }else if(!it.slot){
  if(it.set===3){for(let i=0;i<17;i++){r(7+Math.round(Math.sin(i*Math.PI/16)*8),3+i,3,2,l);r(7,3+i,1,1,y)}r(3,11,18,1,y);r(18,10,3,3,gem)}
  else if(it.set===1||it.set===4){bar(11,7,3,14);bar(8,4,9,5);bar(10,2,5,9);r(11,4,3,4,gem)}
  else for(const x of it.set===2?[7,16]:[11]){bar(x,12,2,9);bar(x-1,4,4,11);r(x,2,2,12,y);bar(x-4,14,10,2);r(x,14,2,2,gem)}
 }else{
  if(it.slot===1){bar(6,4,12,14);bar(9,16,6,5);r(11,5,2,14,l)}
  if(it.slot===2){bar(5,7,14,12);bar(8,4,8,6);r(7,12,10,7,k);r(11,12,2,5,l)}
  if(it.slot===3){bar(6,6,12,14);bar(3,5,6,6);bar(15,5,6,6);r(7,16,10,2,d)}
  if(it.slot===4)for(const x of [4,13]){bar(x,6,5,11);bar(x,16,7,3);bar(x-1,5,7,3)}
  if(it.slot===5){bar(6,5,12,12);r(8,7,8,8,k);bar(9,10,6,10)}
  r(10,8,4,4,gem);r(11,8,2,1,'white');
 }
 if(unknown){g.globalCompositeOperation='source-in';r(0,0,24,24,'#566077')}
 return c;
}
export function objectArt(i,t,open=false,f=0){
 const [c,r,g]=canvas(56,48),[k,d,b,l,y]=metals[t<4?t:i%5];
 r(10,44,36,4,'#130e2566');
 if(t<4){
  chest.forEach((line,j)=>[...line].forEach((v,x)=>{
   if(v!=='.')r(12+x*2,22+j*2-(open&&j<5?5:0),2,2,[k,d,b,l,y]['#dbgy'.indexOf(v)]);
  }));
  if(open)r(16,27,24,6,k);else{r(26,34,4,4,y);r(27,35,2,3,k);r(18+14*f,25,2,4,y)}
 }else if(t===4){
  r(4,13,48,30,k);r(7,15,42,27,d);r(36,1,7,12,b);
  for(let j=0;j<6;j++){r(12-2*j,3+2*j,32+j*4,3,j%2?b:d);r(12-2*j,3+2*j,2,3,l)}
  r(1,15,54,2,l);r(29,21,17,17,k);
  for(let j=0;j<5;j++){let h=4+(j*7+f*5)%10;r(30+3*j,37-h,3,h,'#f7581e');r(30+3*j,39-h/2,3,h/2,'#ffdc64')}
  r(12,24,11,18,b);r(11,19,12,10,'#ffc383');r(10,18,14,4,l);r(12,26,11,5,k);r(18,23,2,2,k);r(24,26-f*4,2,11,l);r(21,25-f*4,10,5,'#bbc6d2');
  r(14,37,28,5,'#8a8597');r(18,42,18,4,'#423c55');r(16,37,23,1,y)
 }else{
  for(const x of [13,37]){r(x,16,6,28,d);r(x,14,6,25,b);r(x,14,2,25,l)}
  r(10,40,36,6,d);r(14,37,28,4,l);
  for(let j=-8;j<=8;j++){const w=8-Math.abs(j);r(28-w,23+j-f*2,2*w,1,open?'#ffd477':'#58c796');r(28-w,23+j-f*2,w,1,y)}
 }
 return c;
}
export function watchGear(scene,sprite){
 const star=scene.add.rectangle(0,0,3,3,0xffdf83).setDepth(9990).setVisible(false);
 function refresh(){
  const t=scene.textures.get('hero'),g=t.getSourceImage().getContext('2d');
  g.clearRect(0,0,96,240);g.drawImage(buildCharSheet(S.hero),0,0);t.refresh();
 }
 window.addEventListener('gear-change',refresh);
 scene.events.once('shutdown',()=>window.removeEventListener('gear-change',refresh));
 scene.time.addEvent({delay:250,loop:true,callback:()=>{
  const glow=[0,1,2,3,4,5].some(j=>{const u=worn(S.hero,j);return u&&(items[u.id].tier===4||u.plus===5)});
  star.setVisible(glow&&!S.settings.still&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&Math.random()<.45).setPosition(sprite.x+Math.random()*20-10,sprite.y-8-Math.random()*16)
 }});
}