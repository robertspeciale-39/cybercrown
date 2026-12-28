import assert from 'node:assert/strict';
import * as G from '../src/gear.js';
assert.equal(G.catalog.length,133);
for(const cls of G.classes){
 const s={hero:{cls},hp:20,maxHp:20,insight:0,second:0,gold:900,elixirs:0,town:{}},h=s.hero;
 assert.equal(G.bonuses(h).hp,0);
 const b=G.bag(h);
 for(const id of G.villages){
  assert.equal(G.claim(s,id,3),null);s.town[id]={complete:true};
  for(let t=0;t<4;t++){
   const {u}=G.claim(s,id,t),it=G.items[u.id];assert(it.tier>=t);assert(!it.cls||it.cls===cls);
   assert.equal(G.claim(s,id,t),null);
  }
 }
 const relic=G.grant(h,'a1');G.equip(s,relic);assert.equal(G.available(s,'second'),1);G.spend(s,'second');G.equip(s,relic);G.equip(s,relic);
 assert.equal(G.available(s,'second'),0);assert(!G.dispose(s,relic,false));
 const u=G.grant(h,'g010');G.equip(s,u);assert(!G.dispose(s,u,false));for(let j=0;j<5;j++)assert(G.forge(s,u));assert(!G.forge(s,u));assert.equal(s.maxHp,27);G.equip(s,u);assert.equal(s.maxHp,20);assert.equal(s.hp,20);
 u.fav=true;assert(!G.dispose(s,u,false));u.fav=false;G.grant(h,u.id);assert(G.dispose(s,u,true));assert(!G.dispose(s,u,true));
 const copy=JSON.parse(JSON.stringify(s));assert.equal(G.available(copy,'second'),0);assert.equal(Object.keys(copy.hero.gear.chests).length,32);assert.equal(G.bag({cls}).list.length,0);
}
for(let i=0;i<4;i++)assert.equal(Array.from({length:10000},(_,j)=>G.rollTier(i,j/10000)).filter(t=>t===4).length,[25,50,100,300][i]);
console.log('Gear checks passed')