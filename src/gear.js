// Character-owned equipment. No account state or separate save file.
export const slots=['Weapon','Off-hand','Head','Armor','Boots','Accessory'];
export const rarity=['Common','Uncommon','Rare','Epic','Legendary'];
export const colors=['#e6edf3','#76df9c','#68befb','#d296ff','#ffac50'];
export const classes=['shieldwarden','ciphermage','shadowblade','pathfinder','mender'];
export const sets=['Firewall Guardian','Cipher Scholar','Shadow Protocol','Network Ranger','Restoration Order'];
export const setEffects=[['guard',4,10],['insight',1,2],['gold',10,25],['hint',1,2],['heal',2,5]];
export const labels={power:'% attack',guard:'% protection',hp:' max HP',gold:'% gold',heal:' potion HP',insight:' Insight',second:' Second Chance',discount:'% merchant savings',hint:' treasure sense',crit:'% critical chance',find:'% chest gold'};
export const limits={hp:20,guard:30,power:50,gold:50,discount:30,insight:3,second:2};
export const villages=['thornhollow','kingsgate','ironvault','mirefen','deepdelve','lumenspire','stormwatch','mummers'];
export const smiths=['Bram Ironwood','Sir Garrick','Thora Emberforge','Nessa Fenroot','Borin Deepstone','Elara Starweaver','Captain Flint','Patch the Tinkerer'];
export const specialties=['Apprentice outfitter','Heavy armor','Weapon upgrades','Enchantment','Rare materials','Magical equipment','Ranged weapons','Accessories'];
export const artifacts=['Amulet of the CIA Triad','Ring of the Unbreakable Password','Seal of Authentication','Pendant of Malware Immunity',"Rootkeeper’s Key",'Crown of Eight Bits','Compass of the Seven Layers','Mask of True Intent'];
const weapons=[
 ["Recruit’s Sword","Iron Defender","Firewall Greatsword","Bastion of Zero Trust","Aegis of the Unbroken Network"],
 ["Apprentice’s Staff","Runecarved Wand","Encryption Scepter","Staff of the Ancient Cipher","The Quantum Codex"],
 ["Rusted Daggers","Silent Fang","Phantom Blades","Daggers of the Zero Day","The Rootkit Twins"],
 ["Hunter’s Bow","Tracker’s Longbow","Packet Seeker","Bow of the Hidden Route","The Eternal Traceroute"],
 ["Wooden Rod","Healing Branch","Recovery Scepter","Staff of System Restoration","The Last Known Good"]
];
const parts=[['Buckler','Helm','Cuirass','Sabatons','Signet'],['Grimoire','Circlet','Robes','Slippers','Lens'],['Parrying Knife','Cowl','Jerkin','Treads','Token'],['Quiver','Hood','Mail','Greaves','Medallion'],['Lantern','Diadem','Mantle','Sandals','Rosary']];
const lore=['Hammered beneath the gates that watch every road.','A cipher runs along the silver edge.','Only moonlight reveals the maker’s mark.','A trail of seven stars points home.','A green thread binds each fracture shut.'];
export const items={};
function add(id,name,slot,tier,set,stat,value,extra={}){
  items[id]={id,name,slot,tier,set,stat,value,price:[24,54,115,230,460][tier],lore:lore[set],...extra};
}
classes.forEach((cls,i)=>{
  weapons[i].forEach((name,tier)=>add('w'+i+tier,name,0,tier,i,'power',5+7*tier,{cls}));
  parts[i].forEach((name,j)=>['Field','Tempered','Runed','Sovereign'].forEach((prefix,tier)=>{
    add('g'+i+j+tier,prefix+' '+sets[i].split(' ')[0]+' '+name,j+1,tier,i,
      ['guard','hp','guard','hp','gold'][j],[2,2,3,1,4][j]*(tier+1));
  }));
});
artifacts.forEach((name,i)=>add('a'+i,name,[5,5,5,5,5,2,5,2][i],4,null,
  ['hp','second','insight','guard','hint','crit','find','discount'][i],[5,1,1,12,2,5,30,15][i],
  {relic:true,lore:'Awarded at the '+villages[i]+' shrine for mastery of its trials.'}));
export const catalog=Object.values(items);
export const chestNames=['Wooden','Reinforced','Arcane','Royal'];
// Cumulative cutoffs in 10,000. Minimum tiers remain guaranteed.
const odds=[[6000,8900,9800,9975,10000],[0,8100,9760,9950,10000],[0,0,8950,9900,10000],[0,0,0,9700,10000]];
export const rollTier=(kind,n=Math.random())=>odds[kind].findIndex(c=>n*10000<c);
export const costs=[25,50,100,175,250];
export const goals=['Treasure Hunter','Master Collector','Fully Equipped','Legendary Warden','Master Smith','The Archivist','Guardian of Eldmoor'];
export const rules=['Open 10 chests','Discover 25 designs','Fill all six slots','Own a legendary item','Forge a +5 item','Collect eight artifacts','Master all eight shrines'];
export function bag(h){
  return h.gear??={seq:0,list:[],worn:{},seen:{},chests:{},shrines:{},last:{},rare:0,epic:0,upgrades:0,won:[],spent:{insight:0,second:0}};
}
export function grant(h,id){
  const b=bag(h),u={id,key:++b.seq,plus:0};
  b.list.push(u);b.seen[id]=true;return u;
}
export function worn(h,slot){
  const b=h.gear;
  return b?.list.find(u=>u.key===b.worn[slot]);
}
export function strength(u){
  const it=items[u.id];
  return it.value+u.plus*({power:3,hp:1,guard:1,gold:2}[it.stat]||0);
}
export function effect(u){return '+'+strength(u)+labels[items[u.id].stat];}
export function bonuses(h){
  const out=Object.fromEntries(Object.keys(labels).map(k=>[k,0]));
  const counts=sets.map(()=>0);
  for(let i=0;i<6;i++){
    const u=worn(h,i);if(!u)continue;
    const it=items[u.id];out[it.stat]+=strength(u);
    if(it.set!=null)counts[it.set]++;
  }
  counts.forEach((n,i)=>{const [k,v,w]=setEffects[i];out[k]+=n>=4?w:n>=2?v:0;});
  for(const k in limits)out[k]=Math.min(out[k],limits[k]);
  return {...out,counts};
}
export function available(s,k){
  return s[k]+Math.max(0,bonuses(s.hero)[k]-(s.hero.gear?.spent[k]||0));
}
export function spend(s,k){
  if(available(s,k)>s[k])bag(s.hero).spent[k]++;
  else if(s[k]>0)s[k]--;
}
export function mitigate(h,n){const b=bag(h),points=(b.guardCarry||0)+n*bonuses(h).guard;
  b.guardCarry=points%100;
  return Math.max(1,n-Math.floor(points/100));}
export function achievements(h){
  const b=bag(h),all=Object.keys(b.seen),before=b.won.length;
  [Object.keys(b.chests).length>=10,all.length>=25,Object.keys(b.worn).length===6,
    all.some(id=>items[id].tier===4),b.list.some(u=>u.plus===5),
    artifacts.every((_,i)=>b.seen['a'+i]),Object.keys(b.shrines).length===8].forEach((test,i)=>{
    if(test&&!b.won.includes(i))b.won.push(i);
  });
  return b.won.slice(before).map(i=>goals[i]);
}
export function equip(s,u){
  const h=s.hero,b=bag(h),it=items[u.id];
  if(!b.list.includes(u)||(it.cls&&it.cls!==h.cls))return false;
  const old=bonuses(h).hp;
  if(b.worn[it.slot]===u.key)delete b.worn[it.slot];else b.worn[it.slot]=u.key;
  s.maxHp+=bonuses(h).hp-old;
  s.hp=Math.min(s.hp,s.maxHp);
  return true;
}
export function claim(s,village,kind){
  const h=s.hero,b=bag(h),key=village+kind;
  if(b.chests[key]||kind===3&&!s.town[village]?.complete)return null;
  const tier=rollTier(kind),pool=catalog.filter(i=>!i.relic&&i.tier===tier&&(!i.cls||i.cls===h.cls));
  const choose=a=>a[Math.floor(Math.random()*a.length)];
  const it=choose(pool.filter(i=>i.cls))||choose(pool);
  const pick=tier===4||Math.random()<.23?it:choose(pool);
  const coins=Math.round([10,18,30,44][kind]*(1+bonuses(h).find/100));
  s.gold+=coins;b.chests[key]=pick.id;
  if(kind===0)s.elixirs++;
  if(kind===2)b.rare++;
  if(kind===3)b.epic++;
  return {u:grant(h,pick.id),coins};
}
export function dispose(s,u,salvage){
  const b=bag(s.hero),i=items[u.id];
  if(!b.list.includes(u)||u.fav||i.relic||b.worn[i.slot]===u.key)return false;
  if(salvage){
    if(b.list.filter(x=>x.id===u.id).length<2)return false;
    b[i.tier>=3?'epic':'rare']++;
  }else s.gold+=Math.floor(i.price/4);
  b.list.splice(b.list.indexOf(u),1);
  return true;
}
export function forge(s,u){
  const b=bag(s.hero),cost=costs[u.plus],material=['','','','rare','epic'][u.plus];
  if(!b.list.includes(u)||items[u.id].relic||!cost||cost>s.gold||material&&!b[material])return false;
  const old=bonuses(s.hero).hp;
  s.gold-=cost;if(material)b[material]--;
  u.plus++;b.upgrades++;
  s.maxHp+=bonuses(s.hero).hp-old;
  return true;
}
