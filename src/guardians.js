import {S,derived,save,record} from './state.js';
import {modal,trial,sfx,renderHud} from './ui.js';
import {QUESTIONS} from './questions.js';
import {bag,bonuses,villages} from './gear.js';
import {still} from './landscape.js';

const hues=[["#012d46","#0f757b","#29a385","#6dc79b","#c0dcc8"],["#540002","#a0370e","#d39034","#d4c685","#e2e0c9"],["#110357","#1828a6","#5386cf","#96bed4","#cfe1e3"],["#134b07","#518a1c","#a0bb40","#c8c789","#dedcca"],["#540223","#9d1623","#cc6044","#d1ac8e","#e2dbcc"],["#100060","#3e12bc","#a560db","#cf9edc","#e7d2e6"],["#00064d","#0c3e8d","#298ebd","#76c7ce","#c3dfdb"],["#5a0053","#ab1372","#d44e79","#d69499","#e4d1ce"]];
export const roster=[
 ['Briar Sentinel','Threefold Ward','order',[3,4,5],'Three roots hold the forest together. Break one and the canopy falls.'],
 ['The Lockjaw','Iron Bite','match',[5,3,4],'A hundred stolen keys hang from my belt. Which one opens your gate?'],
 ['Argus of the Vault','Watchful Eye','match',[3,6,3],'A name is a claim. Show me the proof behind it.'],
 ['Mirewing','Spore Cloud','multi',[2,4,7],'My wings carry a blight no village wall can stop.'],
 ['Rootbound Drake','Stone Breath','typed',[6,2,5],'Every tunnel has a name. Every door has an owner.'],
 ['Prism Oracle','Bit Shift','bits',[2,6,6],'Eight lights. Two states. A different fate with every flicker.'],
 ['Tempest Kraken','Tidal Surge','order',[4,3,7],'A message crosses seven depths before it reaches shore.'],
 ['The False Herald','Masquerade','match',[5,5,4],'The king demands your trust. Surely you recognize his seal?']
];
const index=scene=>villages.indexOf(scene.id);
export const nameOf=scene=>roster[index(scene)][0];
const count=()=>villages.filter(v=>S.town[v]?.guardian).length;
export function portrait(i){
 const c=document.createElement('canvas');c.width=c.height=48;c.setAttribute('aria-label',roster[i][0]);
 const g=c.getContext('2d'),[k,d,b,l,y]=hues[i],ink='#0d0b22',gold='#ffd37a';
 const r=(x,z,w,h,color)=>{g.fillStyle=color;g.fillRect(x,z,w,h)};
 const pair=(x,z,w,h,color)=>{r(x,z,w,h,color);r(48-x-w,z,w,h,color)};
 const gem=(x,z,n,color)=>{for(let j=-n;j<=n;j++){const a=n-Math.abs(j);r(x-a,z+j,2*a+1,1,color)}};
 const draw=exp=>{
 g.clearRect(0,0,48,48);
 const eye=exp===1?'#fff':exp===2?'#ff503c':gold;
 // Each silhouette has separate back, head and foreground details.
 if(i===0)for(let j=0;j<6;j++){pair(11-j,14-j*2,4,5,d);pair(8-j,12-j*2,4,2,l);if(j===2)pair(3,4,2,7,b)}
 if(i===1){pair(12,7,5,13,d);pair(13,6,2,12,l);r(15,3,18,6,b);r(16,3,16,2,y)}
 if(i===2||i===5){gem(24,21,20,k);gem(24,21,18,l);gem(24,21,16,d);for(let x of [5,42])gem(x,21,4,y)}
 if(i===3||i===4)for(let j=0;j<12;j++){
  pair(1+j,5+j,2,21-j%4,d);pair(1+j,5+j,2,3,l);pair(1+j,10+j,2,3,b)
 }
 if(i===6)for(let j=0;j<4;j++){pair(3+j*4,30-j*2,4,12+j%2*4,d);pair(4+j*4,32-j*2,2,9,l);pair(1+j*4,40+j%2*3,6,3,b)}
 if(i===7)for(let j=0;j<10;j++){pair(2+j,9-j%5,4,5+j,d);pair(2+j,8-j%5,3,2,l);pair(1,10,3,4,gold)}
 if(i!==6){pair(5,32,12,10,ink);pair(7,30,12,10,d);pair(8,30,10,3,l);r(13,32,22,13,k);r(16,34,16,9,b)}
 for(let j=0;j<24;j++){
  let a=[13,15,12,10,12,9,15,14][i]-Math.max(0,4-j,Math.floor((j-14)*.8));
  r(23-a,11+j,2*a+2,1,ink);r(24-a,11+j,2*a,1,d);r(25-a,11+j,a,1,b);r(25-a,11+j,2,1,l)
 }
 pair(12,19,12,8,ink);pair(15,22,6,exp===1?1:3,eye);pair(14,18,6,2,y);pair(19,20,4,2,l);
 if(i===0){pair(14,27,3,10,b);pair(18,29,2,11,l);gem(24,13,4,gold)}
 if(i===1){r(14,28,20,6,k);for(let x=15;x<34;x+=4)r(x,28,2,4,y);gem(24,15,3,ink);r(23,15,3,5,ink)}
 if(i===2){gem(24,21,10,ink);gem(24,21,8,y);gem(24,21,5,eye);r(23,16,3,11,k)}
 if(i===3){pair(11,18,9,10,l);pair(12,20,6,6,eye);pair(18,28,3,8,y);pair(15,7,2,8,b);pair(13,6,4,4,gold)}
 if(i===4){pair(10,7,4,11,l);pair(8,5,4,6,y);r(16,26,16,7,b);pair(18,27,3,2,k);pair(16,32,3,5,y)}
 if(i===5){gem(24,11,9,ink);gem(24,11,7,l);gem(24,11,4,y);for(let j=0;j<8;j++)r(9+j*4,37,2,j%2?5:2,eye)}
 if(i===6){for(let j=0;j<7;j++){pair(17-j,27+2*j,5,4,b);pair(17-j,27+2*j,2,3,l)}gem(24,29,4,gold)}
 if(i===7){pair(11,15,10,4,y);pair(13,25,7,3,y);pair(18,27,4,3,y);r(20,30,8,2,gold);gem(24,11,4,eye)}
 if(i!==5)gem(24,39,3,eye);
 };
 c.setExpression=draw;draw(0);return c;
}
export function markGuardian(scene){
 const spot=scene.spots[2],i=index(scene),key='guardian-'+i;
 if(!scene.textures.exists(key))scene.textures.addCanvas(key,portrait(i));
 const badge=scene.add.image(spot.x+19,spot.y-40,key).setScale(.66).setDepth(9997);
 const sync=()=>{
  badge.setVisible(!!scene.st.complete&&!scene.st.guardian);
  if(scene.st.complete)spot.label=scene.st.guardian?'Guardian rematch · Landmark':nameOf(scene)+' · Landmark';
 };
 sync();return sync;
}
function panel(scene,state,copy,actions){
 const i=index(scene),[name,move,,pattern]=roster[i];
 return new Promise(resolve=>{
  const m=modal('<small></small><h2></h2><div class="g-stage"></div><div class="g-meter"></div><p></p><div class="g-actions"></div>','guardian'+(still()?' quiet':''));
  const q=x=>m.box.querySelector(x);
  m.box.style.setProperty('--aura',hues[i][3]);
  q('small').textContent=scene.D.name+'　◆　'+count()+'/8 guardian seals';
  q('h2').textContent=name;
  q('.g-stage').append(portrait(i));
  q('.g-meter').innerHTML='<b>Guardian '+state.hp+' / 36</b><meter max="36" value="'+state.hp+'"></meter><b>Your resolve '+state.energy+' / '+state.max+'</b><meter max="'+state.max+'" value="'+state.energy+'"></meter>';
  q('p').textContent=copy;
  if(state.energy&&state.hp){
   const p=document.createElement('p');p.className='g-tell';p.textContent=move+' · '+pattern.join(' → ')+' (repeats) · Next miss costs '+pattern[state.turn%3];q('p').after(p);
  }
  actions.forEach((label,j)=>{
   const btn=document.createElement('button');btn.className='btn';btn.textContent=label;
   btn.onclick=()=>{m.close();resolve(j)};q('.g-actions').append(btn);if(!j)btn.focus();
  });
 });
}
export function deck(topic,type,last,used){
 const all=QUESTIONS.filter(q=>q.topic===topic);
 let choices=all.filter(q=>!used.has(q.id)&&q.id!==last);
 if(!choices.length){used.clear();choices=all.filter(q=>q.id!==last)}
 const preferred=choices.filter(q=>q.type===type);
 const pool=preferred.length?preferred:choices;
 const q=pool[Math.floor(Math.random()*pool.length)];used.add(q.id);return q;
}
export async function challenge(scene){
 const st=scene.st;if(!st.complete)return;
 const i=index(scene),[name,,type,pattern,line]=roster[i],practice=!!st.guardian;
 const max=12+Math.floor(derived(S.hero).armor/2)+Math.floor(bonuses(S.hero).guard/8);
 const a={max,energy:max,hp:36,turn:0},used=new Set();
 let message='“'+line+'” '+(practice?'Practice only. No loot or recorded results.':'Win a seal, 25 gold and one rare ore. Missed first attempts enter your Tome.')+' Your adventure HP is safe.';
 sfx('rune');
 while(a.hp&&a.energy){
  const choice=await panel(scene,a,message,[a.turn?'Next strike':practice?'Practice duel':'Challenge', 'Leave']);
  if(choice)return;
  const q=deck(scene.D.topic,a.turn===0?type:null,st.lastGuardian,used);
  if(!practice){st.lastGuardian=q.id;save()}
  const loss=pattern[a.turn%3];
  const result=await trial({q,title:name+' · '+a.hp+' HP',intro:'Resolve '+a.energy+' · Miss costs '+loss,face:portrait(i),bossMode:true,damage:loss,practice,noInsight:practice});
  if(!practice)record(q,result.firstTry);
  a.turn++;
  if(result.correct){
   const hit=derived(S.hero).damage*(result.crit?2:1);
   a.hp=Math.max(0,a.hp-hit);message='Your strike deals '+hit+' damage.';sfx('hit');
  }else{a.energy=Math.max(0,a.energy-loss);message=name+' drains '+loss+' resolve.';sfx('bad')}
 }
 if(!a.hp){
  if(!st.guardian){
   st.guardian=true;S.gold+=25;bag(S.hero).rare++;save();renderHud();scene.syncGuardian();scene.objectives();
  }
  sfx('fanfare');
  message=practice?'Practice victory. Your seal is already safe.':'Seal earned! +25 gold · +1 rare ore.'+(count()===8?' All eight guardians now stand beside you.':'');
 }else message='Your resolve broke. Return with full resolve whenever you are ready.';
 await panel(scene,a,message,['Return to village']);
}