import { score } from '../audio.js';
import { badge, skills, paintAction } from '../actions.js';
import Phaser from 'phaser';
import { portrait, buildCharSheet, SKIN_TONES, HAIR_COLORS, EYE_COLORS, HAIR_STYLES, FRAMES } from '../art.js';
import { el, sfx } from '../ui.js';
import { ANCESTRIES, CLASSES, STATS, STAT_INFO, PRONOUNS, roll4d6, mod, finalStats, derived, startHero } from '../state.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const NAMES = ['Aric', 'Brynn', 'Caelan', 'Dara', 'Eryn', 'Fenwick', 'Galen', 'Hollis', 'Isolde', 'Jory', 'Kael', 'Lyra', 'Marek', 'Nia', 'Orin', 'Perrin', 'Quill', 'Rowan', 'Sable', 'Tamsin', 'Vesper', 'Wren'];

function randomHero() {
  return {
    mood:'calm',trim:'sun',hood:'up',name: pick(NAMES), gender: pick(Object.keys(PRONOUNS)), ancestry: pick(Object.keys(ANCESTRIES)), cls: pick(Object.keys(CLASSES)),
    skin: pick(SKIN_TONES.slice(0, 10)), frame: pick(FRAMES), hair: pick(HAIR_STYLES), hairColor: pick(HAIR_COLORS), eyes: pick(EYE_COLORS),
    beard: Math.random() < 0.25,
    stats: Object.fromEntries(STATS.map((s) => [s, roll4d6()])),
  };
}

export default class Creator extends Phaser.Scene {
  constructor() { super('Creator'); }

  create() {
    score('creator');
    this.add.image(320, 180, 'night').setAlpha(0.5);
    this.idle = 0;
    this.h = randomHero();
    this.rerolls = 3; this.swap = null; this.frameN = 0; this.dirN = 0;
    this.dom = el('div', 'creator');
    document.getElementById('ui').appendChild(this.dom);
    this.render();
    this.timer = setInterval(() => {
      if(this.performing) this.performing();
      else if(!matchMedia('(prefers-reduced-motion: reduce)').matches && ++this.idle % 5===0) this.drawPreview();
    },36);
    this.events.once('shutdown', () => { clearInterval(this.timer); this.dom.remove(); });
  }

  drawPreview() {
    const cv = this.dom.querySelector('#preview');
    if (!cv) return;
    const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    this.frameN = (this.frameN + 1) % 4;
    if (this.frameN === 0) this.dirN = (this.dirN + 1) % 16;
    const row = [0, 0, 0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 3, 3, 0, 0][this.dirN];
    const f = [1, 0, 2, 0][this.frameN];
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(this.sheet, f * 32, row * 48, 32, 48, 0, 0, cv.width, cv.height);
  }

  render() {
    const h = this.h;
    this.performing = null;
    this.sheet = buildCharSheet(h);
    const st = finalStats(h), d = derived(h);
    const opts = (obj, key) => Object.entries(obj).map(([k, v]) => `<button class="opt ${h[key] === k ? 'on' : ''}" data-k="${key}" data-v="${k}" aria-pressed="${h[key] === k}">${v.name || v.label}</button>`).join('');
    const sw = (list, key, label) => list.map((c, i) => `<button class="swatch ${h[key] === c ? 'on' : ''}" style="background:${c}" data-k="${key}" data-v="${c}" aria-label="${label} ${i + 1}" aria-pressed="${h[key] === c}"></button>`).join('');
    const words = (list, key) => list.map((v) => `<button class="opt ${h[key] === v ? 'on' : ''}" data-k="${key}" data-v="${v}" aria-pressed="${h[key] === v}">${v}</button>`).join('');
    const statRows = STATS.map((s) => {
      const bonus = st[s] - h.stats[s];
      return `<button class="statbox ${this.swap === s ? 'sel' : ''}" data-stat="${s}" title="${STAT_INFO[s]}">
        <span class="sk">${s}</span><span class="sv">${st[s]}</span><span class="sm">${mod(st[s]) >= 0 ? '+' : ''}${mod(st[s])}${bonus ? ` <i>(+${bonus})</i>` : ''}</span><span class="si">${STAT_INFO[s]}</span></button>`;
    }).join('');

    this.dom.innerHTML = `
      <div class="sheet-page">
        <h2 class="sheet-title">Character Sheet</h2>
        <div class="sheet-grid">
          <div class="sheet-col">
            <div class="preview-box"><canvas id="preview" width="96" height="144" aria-label="Your character preview"></canvas></div>
            <button class="btn skill-demo" data-skill>Preview ${skills[h.cls]}</button>
            <button class="btn ghost" data-random>🎲 Random Hero</button>
            <label class="fld">Hero name<input id="hname" maxlength="16"  autocomplete="off"></label>
            <div class="fld"><span>Gender &amp; pronouns</span><div class="opts">${opts(PRONOUNS, 'gender')}</div></div>
            <div class="derived">
              <div>❤ Max HP <b>${d.maxHp}</b></div><div>👁 Insight <b>${d.insight}</b></div>
              <div>↺ Second Chances <b>${d.second}</b></div><div>🪙 Shop discount <b>${d.discount}%</b></div>
            </div>
          </div>
          <div class="sheet-col">
            <div class="fld"><span>Ancestry</span><div class="opts">${opts(ANCESTRIES, 'ancestry')}</div><p class="note">${ANCESTRIES[h.ancestry].blurb}</p></div>
            <div class="fld"><span>Class</span><div class="opts">${opts(CLASSES, 'cls')}</div><p class="note"><b>${CLASSES[h.cls].role}.</b> ${CLASSES[h.cls].perk}</p></div>
            <div class="fld"><span>Armor dye</span><div class="swatches">${sw(['#305eab','#743db4','#ab3849','#359280','#c48836','#484557','#e6d7ac'],'dye','Armor dye')}<button class="opt" data-k="dye" data-v="">Class default</button></div></div>
            <div class="fld"><span>Portrait frame</span><div class="opts">${words(['sun','jade','violet','plain'],'trim')}</div></div>
            <div class="fld"><span>Expression</span><div class="opts">${words(['calm','cheerful','stern'],'mood')}</div></div>
            ${h.cls==='shadowblade'?'<div class="fld"><span>Hood</span><div class="opts">'+words(['up','down'],'hood')+'</div></div>':''}
            <div class="fld"><span>Skin tone</span><div class="swatches">${sw(SKIN_TONES, 'skin', 'Skin tone')}</div></div>
            <div class="fld"><span>Body frame</span><div class="opts">${words(FRAMES, 'frame')}</div></div>
            <div class="fld"><span>Hair</span><div class="opts">${words(HAIR_STYLES, 'hair')}</div><div class="swatches">${sw(HAIR_COLORS, 'hairColor', 'Hair color')}</div></div>
            <div class="fld"><span>Eyes</span><div class="swatches">${sw(EYE_COLORS, 'eyes', 'Eye color')}</div>
              <button class="opt ${h.beard ? 'on' : ''}" data-beard aria-pressed="${h.beard}">Beard: ${h.beard ? 'yes' : 'no'}</button></div>
          </div>
          <div class="sheet-col">
            <div class="fld"><span>Attributes</span>
              <p class="note">Rolled with 4d6, dropping the lowest die. Click two attributes to swap them.</p>
              <div class="stats">${statRows}</div>
              <button class="btn ghost" data-reroll ${this.rerolls ? '' : 'disabled'}>🎲 Reroll attributes (${this.rerolls} left)</button>
            </div>
            <button class="btn big begin" data-begin>Begin the Quest ⚔</button>
          </div>
        </div>
      </div>`;
    this.dom.querySelector('#hname').value = h.name;
    for(const b of this.dom.querySelectorAll('[data-k="cls"]'))b.prepend(badge(b.dataset.v));
    const face = portrait(h, 80);
    face.style.cssText = 'image-rendering:pixelated;border:2px solid #e6c580';
    this.dom.querySelector('.preview-box').prepend(face);
    this.wire();
    this.drawPreview();
  }

  wire() {
    const d = this.dom;
    d.querySelector('[data-skill]').onclick=()=>{
      sfx(this.h.cls);
      const cv=d.querySelector('#preview'),g=cv.getContext('2d'),start=performance.now();
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.performing=()=>{
        const t=(performance.now()-start)/950;
        if(t>=1){this.performing=null;this.drawPreview();return;}
        g.clearRect(0,0,96,144);
        g.drawImage(this.sheet,0,96,32,48,0,32,48,72);
        g.save();g.translate(-19,20);g.scale(1.25,1.4);
        paintAction(g,this.h.cls,reduced ? 0.5 : t);
        g.restore();
      };
    };
    d.querySelector('#hname').oninput = (e) => { this.h.name = e.target.value; };
    d.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { this.h[b.dataset.k] = b.dataset.v; sfx('blip'); this.rerender(b); });
    d.querySelector('[data-beard]').onclick = (e) => { this.h.beard = !this.h.beard; this.rerender(e.currentTarget); };
    d.querySelector('[data-random]').onclick = () => { this.h = randomHero(); this.rerolls = 3; sfx('dice'); this.render(); };
    d.querySelector('[data-reroll]').onclick = () => { this.rerolls--; this.h.stats = Object.fromEntries(STATS.map((s) => [s, roll4d6()])); sfx('dice'); this.render(); };
    d.querySelectorAll('[data-stat]').forEach((b) => b.onclick = () => {
      const s = b.dataset.stat;
      if (!this.swap) this.swap = s;
      else { const t = this.h.stats[this.swap]; this.h.stats[this.swap] = this.h.stats[s]; this.h.stats[s] = t; this.swap = null; sfx('blip'); }
      this.rerender(b);
    });
    d.querySelector('[data-begin]').onclick = () => this.begin();
  }

  // Re-render but keep keyboard focus in roughly the same spot
  rerender(btn) {
    const sel = btn.dataset.k ? `[data-k="${btn.dataset.k}"][data-v="${btn.dataset.v}"]` : btn.dataset.stat ? `[data-stat="${btn.dataset.stat}"]` : '[data-beard]';
    this.render();
    this.dom.querySelector(sel)?.focus();
  }

  begin() {
    const inp = this.dom.querySelector('#hname');
    const name = inp.value.trim();
    if (!name) { inp.classList.add('err'); inp.focus(); return; }
    const h = { ...this.h, name, ancestryName: ANCESTRIES[this.h.ancestry].name, className: CLASSES[this.h.cls].name };
    startHero(h);
    sfx('good');
    this.scene.start('Overworld');
  }
}
