import {storage,slot,queueSave} from './cloud.js';
import {bonuses} from './gear.js';
import { QUESTIONS } from './questions.js';



export const ANCESTRIES = {
  human: { name: 'Human', bonus: { CHA: 1, CON: 1 }, blurb: 'Adaptable and steady. +1 CHA, +1 CON' },
  elf: { name: 'Elf', bonus: { DEX: 1, INT: 1 }, blurb: 'Keen-eyed and old in wisdom. +1 DEX, +1 INT' },
  dwarf: { name: 'Dwarf', bonus: { CON: 2 }, blurb: 'Hardy as mountain stone. +2 CON' },
  halfling: { name: 'Halfling', bonus: { DEX: 1, WIS: 1 }, blurb: 'Small, quick and lucky. +1 DEX, +1 WIS' },
  orcblood: { name: 'Orcblood', bonus: { STR: 2 }, blurb: 'Fierce and strong-willed. +2 STR' },
};

export const CLASSES = {
  shieldwarden: { name: 'Shieldwarden', role: 'Network Defender', perk: '+6 max HP. Guards the realm like a firewall guards a network.' },
  ciphermage: { name: 'Cipher Mage', role: 'Cryptographer', perk: '+1 Insight in every town (remove a wrong answer).' },
  pathfinder: { name: 'Pathfinder', role: 'Network Analyst', perk: 'Hidden side quests are marked on the map for you.' },
  mender: { name: 'Mender', role: 'Incident Responder', perk: 'Elixirs heal twice as much.' },
  shadowblade: { name: 'Shadowblade', role: 'Ethical Hacker', perk: '+50% gold from every success.' },
};

export const STATS = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
export const STAT_INFO = {
  STR: 'Damage you deal in the boss battle',
  DEX: 'Reduces damage the Blight deals to you',
  CON: 'Maximum hit points (HP)',
  INT: 'Insight: remove one wrong answer',
  WIS: 'Second Chance: retry a missed question',
  CHA: 'Discounts at the apothecary',
};

export const PRONOUNS = {
  male: { sub: 'he', obj: 'him', pos: 'his', label: 'Male (he/him)' },
  female: { sub: 'she', obj: 'her', pos: 'her', label: 'Female (she/her)' },
  nonbinary: { sub: 'they', obj: 'them', pos: 'their', label: 'Nonbinary (they/them)' },
};

export const mod = (score) => Math.floor((score - 10) / 2);
export const roll = (n) => 1 + Math.floor(Math.random() * n);
export const roll4d6 = () => { const d = [roll(6), roll(6), roll(6), roll(6)].sort((a, b) => a - b); return d[1] + d[2] + d[3]; };

export let S = null;

export function newState(student) {
  S = {
    student, hero: null,
    hp: 20, maxHp: 20, gold: 20, elixirs: 1, insight: 0, second: 0,
    town: {}, results: {}, tome: [], asked: [],
    bossHp: null, bossPhase: 1, victory: false,
    settings: S?.settings || { mute: false, big: false },
  };
  return S;
}

export function finalStats(hero) {
  const out = { ...hero.stats };
  Object.entries(ANCESTRIES[hero.ancestry].bonus).forEach(([k, v]) => { out[k] += v; });
  return out;
}

export function derived(hero) {
  const st = finalStats(hero),gear=bonuses(hero);
  return {
    maxHp: Math.max(14, 20 + 3 * mod(st.CON) + (hero.cls === 'shieldwarden' ? 6 : 0)),
    insight: Math.max(0, mod(st.INT)) + 1,
    second: Math.max(1, mod(st.WIS)),
    discount: Math.min(30,Math.max(0, mod(st.CHA))*10+gear.discount),
    damage: Math.round((10+2*Math.max(0,mod(st.STR)))*(1+gear.power/100)),
    armor: Math.max(0, mod(st.DEX)),
  };
}

export function startHero(hero) {
  S.hero = hero;
  const d = derived(hero);
  S.maxHp = S.hp = d.maxHp; S.insight = d.insight; S.second = d.second;
  save();
}

export const pr = () => PRONOUNS[S.hero.gender];

export function save() { queueSave(S);try { storage().setItem(slot(), JSON.stringify(S)); } catch (e) { /* storage may be blocked */ } }
export function load() {
  try { const raw = storage().getItem(slot()); if (raw) { S = JSON.parse(raw); return S; } } catch (e) { /* ignore */ }
  return null;
}
export function hasSave() { try { const s = JSON.parse(storage().getItem(slot())); return !!(s && s.hero); } catch (e) { return false; } }
export function clearSave() { try { storage().removeItem(slot()); } catch (e) { /* ignore */ } }

// Pick an unasked question for a topic. Original quiz questions come first.
// When a town's pool runs out, its questions come back (missed ones first), never the one just asked.
export function drawQuestion(topic, type) {
  let pool = QUESTIONS.filter((q) => (!topic || q.topic === topic) && !S.asked.includes(q.id));
  if (!pool.length && topic) {
    const last = S.asked[S.asked.length - 1];
    const all = QUESTIONS.filter((q) => q.topic === topic && q.id !== last);
    const missed = all.filter((q) => S.tome.includes(q.id));
    pool = missed.length ? missed : all;
  }
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const typed = type ? pool.filter((q) => q.type === type) : [];
  const q = typed.length ? pick(typed) : (pool.filter((x) => x.core).length ? pick(pool.filter((x) => x.core)) : pick(pool));
  if (q) S.asked.push(q.id);
  return q;
}

export function record(q, firstTry) {
  const a=(S.attempts??={})[q.id]??={count:0,passes:0};
  a.count++;if(firstTry)a.passes++;
  if (!(q.id in S.results)) S.results[q.id] = { first: firstTry, topic: q.topic };
  if (!firstTry && !S.tome.includes(q.id)) S.tome.push(q.id);
  save();
}

export function savedQuest(){
  try {return JSON.parse(storage().getItem(slot()));}catch{return null;}
}
