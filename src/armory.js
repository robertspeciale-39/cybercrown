import {modal,trial,toast,renderHud,drinkElixir,sfx} from './ui.js';
import {S,save,derived,record} from './state.js';
import {QUESTIONS} from './questions.js';
import * as G from './gear.js';
import {icon,locations,objectArt} from './gearArt.js';
import {buildCharSheet} from './art.js';

function commit(){
 const medals=G.achievements(S.hero);
 save();renderHud();window.dispatchEvent(new Event('gear-change'));
 if(medals.length){sfx('medal');toast(medals.join(' · '))}
}
function button(parent,label,fn,disabled=false){
 const e=document.createElement('button');e.type='button';e.textContent=label;e.disabled=disabled;
 e.onclick=fn;parent.append(e);return e;
}
function show(title,message){
 const m=modal('<h2>'+title+'</h2><p>'+message+'</p>','armory reward'+(S.settings.still?' still':''));
 return m;
}
function confirmTrial(title,text){
 return new Promise(resolve=>{
  const m=show(title,text);
  for(const value of [true,false])button(m.box,value?'Begin':'Back',()=>{m.close();resolve(value)});
 })
}
async function test(scene,n,title){
 if(!n)return true;
 const b=G.bag(S.hero),id=scene.id,need=n===5?4:n;
 const pool=QUESTIONS.filter(q=>q.topic===scene.D.topic);
 if(pool.length<n){toast('Too few questions for this trial.');return false}
 if(!await confirmTrial(title,'Answer '+need+' of '+n+' correctly on the first try. No retries or hints within a trial. Missed questions enter your Tome. No HP or gold lost.'))return false;
 let score=0;
 for(let j=0;j<n;j++){
  const choices=pool.filter(q=>q.id!==b.last[id]||pool.length===1);
  const q=choices[Math.floor(Math.random()*choices.length)];
  pool.splice(pool.indexOf(q),1);b.last[id]=q.id;
  const r=await trial({title:title+' · '+(j+1)+' / '+n,q,practice:true,noInsight:true});
  record(q,r.firstTry);score+=Number(r.firstTry);
 }
 if(score<need)toast(score+'/'+n+' · Try again when ready.');
 return score>=need;
}
function reveal(u,message){
 const it=G.items[u.id],m=show(G.rarity[it.tier],message),box=m.box;
 box.style.setProperty('--metal',G.colors[it.tier]);
 const c=icon(it);box.prepend(c);
 box.querySelector('h2').textContent=G.rarity[it.tier]+' · '+it.name;
 const p=document.createElement('p');p.textContent=G.effect(u)+' · '+it.lore;box.append(p);
 button(box,'Equip now',()=>{G.equip(S,u);sfx('wear');commit();m.close()});
 button(box,'Keep in satchel',m.close);
 sfx('loot'+it.tier);
}
export async function interact(scene,t){
 const id=scene.id,i=G.villages.indexOf(id),b=G.bag(S.hero);
 if(t===4)return armory(scene,'Forge');
 if(t===5){
  if(b.shrines[id])return toast('Mastery earned · '+G.artifacts[i]);
  if(!scene.st.complete)return toast('Restore this village to awaken its shrine.');
  if(!await test(scene,5,G.artifacts[i])||b.shrines[id])return;
  b.shrines[id]=true;const u=G.grant(S.hero,'a'+i);commit();sfx('shrine');reveal(u,'Mastery of '+scene.D.name);return;
 }
 if(b.chests[id+t])return toast('Already collected · '+G.items[b.chests[id+t]].name);
 if(t===3&&!scene.st.complete)return toast('Restore the village to unlock the royal chest.');
 if(!await test(scene,[0,1,2,0][t],G.chestNames[t]+' chest'))return;
 const reward=G.claim(S,id,t);if(!reward)return;
 commit();sfx('lid'+t);
 const m=show(G.chestNames[t]+' chest','✦　 ✧　 ✦');
 m.box.prepend(objectArt(i,t,true));
 setTimeout(()=>{m.close();reveal(reward.u,'+'+reward.coins+' gold'+[' · 1 healing elixir','',' · 1 rare ore',' · 1 epic ore'][t])},S.settings.still?0:560);
}
export function extraSpots(scene){
 const id=scene.id,i=G.villages.indexOf(id),b=G.bag(S.hero);
 locations[id].forEach(([x,y],t)=>{
  const label=t<4?G.chestNames[t]+' chest':t===4?G.smiths[i]:'Mastery shrine';
  scene.spots.push({x,y,label,r:23,fn:()=>interact(scene,t)});
  const key=f=>{
   const open=!!(t===5?b.shrines[id]:b.chests[id+t]),name=['arm',id,t,+open,f].join('-');
   if(!scene.textures.exists(name))scene.textures.addCanvas(name,objectArt(i,t,open,f));
   return name;
  };
  const sprite=scene.add.image(x,y,key(0)).setOrigin(.5,1).setScale(t<4?.72:1).setDepth(y+1);
  let frame=0;
  scene.time.addEvent({delay:480,loop:true,callback:()=>sprite.setTexture(key(S.settings.still||matchMedia('(prefers-reduced-motion: reduce)').matches?0:frame^=1))});
 });
}
export function armory(scene=null,tab='Equipment',selected=null){
 const h=S.hero,b=G.bag(h),m=modal('','armory'),box=m.box,i=scene?G.villages.indexOf(scene.id):-1;
 let order='Rarity',filter='All',focus=selected;
 sfx('pack');
 const tabs=['Equipment','Supplies','Materials','Quest items','Codex'];if(scene)tabs.unshift('Forge');
 const redraw=()=>{commit();draw()};
 function draw(){
  const stats=G.bonuses(h),d=derived(h);
  box.innerHTML='<header><div><small>ELDMOOR　 /　 WARDEN’S ARMORY</small><h2></h2></div><strong>'+S.hp+'/'+S.maxHp+' HP　·　'+S.gold+' gold</strong></header><div class="tabs"></div><section></section>';
  const q=s=>box.querySelector(s),area=q('section');
  q('h2').textContent=h.name;
  button(q('header'),'Close',m.close).focus();
  for(const t of tabs)button(q('.tabs'),t,()=>{tab=t;draw()}).classList.toggle('lit',tab===t);
  if(tab==='Supplies'){
   area.innerHTML='<h3>Healing elixirs × '+S.elixirs+'</h3><p>Restore up to '+((h.cls==='mender'?16:8)+stats.heal)+' HP each.</p><p>Insight × '+G.available(S,'insight')+' · Second Chance × '+G.available(S,'second')+'</p><p>Equipment charges are spent once per adventure.</p>';
   button(area,'Drink elixir',()=>{drinkElixir();draw()},!S.elixirs||S.hp>=S.maxHp);return;
  }
  if(tab==='Materials'){
   area.innerHTML='<h3>Rare ore × '+b.rare+'　·　Epic ore × '+b.epic+'</h3><p>Arcane chests supply rare ore for +4. Royal chests supply epic ore for +5. Salvage duplicates at a forge for more.</p><p>Upgrades completed · '+b.upgrades+'</p>';return;
  }
  if(tab==='Quest items'){
   area.innerHTML='<h3>Cursed Tome · '+S.tome.length+' missed trials</h3><p>Visit a restored village’s shrine and score 4/5 to earn its artifact.</p>'+G.artifacts.map((a,j)=>'<p>'+(b.shrines[G.villages[j]]?'✓ ':'◇ ')+a+' · '+G.villages[j]+'</p>').join('');return;
  }
  if(tab==='Codex'){
   area.innerHTML='<h3>'+Object.keys(b.seen).length+'/133 designs　·　'+Object.keys(b.chests).length+'/32 chests　·　'+b.won.length+'/7 honors</h3><div class="honors">'+G.goals.map((g,j)=>'<span>'+(b.won.includes(j)?'★ ':'◇ ')+g+' · '+G.rules[j]+'</span>').join('')+'</div><div class="gallery"></div><p>Other classes’ weapons appear as silhouettes. Discoveries belong to this Warden.</p>';
   for(const it of G.catalog){
    const c=icon(it,!b.seen[it.id]);c.title=b.seen[it.id]?it.name:'Unknown '+G.slots[it.slot];c.setAttribute('aria-label',c.title);q('.gallery').append(c);
   }
   return;
  }
  const smith=tab==='Forge';
  area.innerHTML='<div class="columns"><aside></aside><div class="packlist"><div class="tools"></div><div class="tiles"></div></div><article></article></div>';
  const left=q('aside'),detail=q('article');
  if(smith){
   left.innerHTML='<h3>'+G.smiths[i]+'</h3><small>'+G.specialties[i]+'</small><p>Rare '+b.rare+' · Epic '+b.epic+'</p>';
   left.prepend(objectArt(i,4));
   const cls=G.classes.indexOf(h.cls);
   for(const id of new Set(['w'+cls+'0','g'+cls+'0'+'0',['g010','g021','w'+cls+'2','g141','rare','g122','w32','g441'][i]])){
    const it=G.items[id];if(it?.cls&&it.cls!==h.cls)continue;
    const cost=Math.round((it?.price||95)*(1-d.discount/100));
    button(left,(it?.name||'Rare ore')+' · '+cost+'g',()=>{if(S.gold<cost)return;S.gold-=cost;if(it){filter='All';focus=G.grant(h,id)}else b.rare++;sfx('coin');redraw()},S.gold<cost);
   }
  }else{
   const c=document.createElement('canvas');c.width=32;c.height=48;c.getContext('2d').drawImage(buildCharSheet(h),0,0);left.append(c);
   for(let j=0;j<6;j++){
    const u=G.worn(h,j);
    button(left,G.slots[j]+' · '+(u?G.items[u.id].name:'—'),()=>{focus=u;filter=u?'All':G.slots[j];draw()});
   }
   button(left,b.hide?'Show helm':'Hide helm',()=>{b.hide=!b.hide;redraw()});
  }
  function select(options,current,onchange){
   const s=document.createElement('select');s.ariaLabel=options===sorts?'Sort':'Filter';
   for(const name of options)s.add(new Option(name,name,false,name===current));
   s.onchange=()=>{onchange(s.value);draw()};q('.tools').append(s);
  }
  const sorts=['Rarity','Type','Value'];
  select(['All','Favorites',...G.slots],filter,v=>{filter=v;focus=null});select(sorts,order,v=>order=v);
  const list=b.list.filter(u=>filter==='All'||(filter==='Favorites'?u.fav:G.slots[G.items[u.id].slot]===filter)).sort((a,z)=>{
   const x=G.items[a.id],y=G.items[z.id];return order==='Type'?x.slot-y.slot:order==='Value'?y.price-x.price:y.tier-x.tier||z.plus-a.plus;
  });
  if(!list.includes(focus))focus=list[0];
  if(focus)q('.tiles .lit')?.scrollIntoView({block:'nearest'});
  if(!focus)detail.textContent='No matching gear. Look for gold dots on the village map or visit a smith.';
  for(const u of list){
   const it=G.items[u.id],active=b.worn[it.slot]===u.key;
   const tile=button(q('.tiles'),(active?'✓ ':'')+(u.fav?'★ ':'')+it.name+(u.plus?' +'+u.plus:''),()=>{focus=u;draw()});
   tile.prepend(icon(it));tile.style.color=G.colors[it.tier];tile.classList.toggle('lit',focus===u);
  }
  if(focus){
   const u=focus,it=G.items[u.id],old=G.worn(h,it.slot),active=old===u;
   detail.style.setProperty('--metal',G.colors[it.tier]);
   detail.innerHTML='<small>'+G.rarity[it.tier]+' · '+G.slots[it.slot]+'</small><h3>'+it.name+' +'+u.plus+'</h3><strong>'+G.effect(u)+'</strong><p>'+it.lore+'</p><p>'+(active?'Equipped':old?'Wearing '+G.items[old.id].name+' · '+G.effect(old):'Empty slot')+'</p>';
   detail.prepend(icon(it));
   button(detail,active?'Remove':'Equip',()=>{G.equip(S,u);sfx(active?'removeGear':'wear');redraw()});
   button(detail,u.fav?'★ Unfavorite':'☆ Favorite',()=>{u.fav=!u.fav;sfx('star');redraw()});
   if(smith&&!it.relic){
    const cost=G.costs[u.plus],mat=['','','','rare','epic'][u.plus],n=[0,1,2,2,5][u.plus];
    if(cost)button(detail,'Forge +'+(u.plus+1)+' · '+cost+'g'+(mat?' + '+mat+' ore':'')+(n?' · '+n+' Q':''),async()=>{
     m.close();if(await test(scene,n,'Forge +'+(u.plus+1))&&G.forge(S,u)){sfx('hammer');commit()}
     armory(scene,'Forge',u);
    },S.gold<cost||!!mat&&!b[mat]);
    const discard=salvage=>{
     if((it.tier>=3||u.plus)&&!confirm((salvage?'Salvage ':'Sell ')+it.name+' +'+u.plus+'? This is permanent.'))return;
     if(G.dispose(S,u,salvage)){sfx(salvage?'smelt':'coin');redraw()}
    };
    button(detail,'Sell · '+Math.floor(it.price/4)+'g',()=>discard(false),active||u.fav);
    button(detail,'Salvage duplicate',()=>discard(true),active||u.fav||b.list.filter(x=>x.id===u.id).length<2);
   }
  }
  const line=document.createElement('p');line.textContent='Boss strike '+d.damage+' · '+Object.keys(G.labels).filter(k=>stats[k]).map(k=>'+'+stats[k]+G.labels[k]).join(' · ');area.append(line);
  stats.counts.forEach((count,j)=>{
   if(!count)return;const [stat,a,z]=G.setEffects[j],p=document.createElement('small');p.textContent=G.sets[j]+' × '+count+'　 2 pieces +'+a+G.labels[stat]+' / 4 pieces +'+z+G.labels[stat];area.append(p);
  });
 }
 box.onkeydown=e=>{if(e.key==='Escape')m.close()};draw();
}