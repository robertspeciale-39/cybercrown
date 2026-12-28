import { badge } from './actions.js';
// DOM overlay UI: HUD, dialogue, question cards, dice, sound.
import { S, save, roll, mod, finalStats, derived } from './state.js';
import { TOPICS } from './questions.js';
import { portrait } from './art.js';

export const ui = { busy: 0, objectives: [] };
const root = () => document.getElementById('ui');
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ---------- Sound (tiny WebAudio blips, no files) ----------
let actx = null;

// One audio context for the game. Browsers may require a user gesture to resume it.
export function soundContext() {
  try {
    actx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  } catch { return null; }
}

function worldSettings() {
  const m = modal(`<h2>World settings</h2>
    <label>Village graphics<select name="quality">
      <option value="low">Low · fewer animations</option>
      <option value="standard">Standard</option>
      <option value="enhanced">Enhanced · smoother effects</option>
    </select></label>
    <label>Lighting<select name="sky">
      <option value="day">Day</option><option value="night">Night</option>
      <option value="cycle">Day and night · 3 minutes</option>
    </select></label>
    <p><label><input type="checkbox" name="weather"> Local weather and particles</label></p>
    <p><label><input type="checkbox" name="still"> Reduce village motion</label></p>
    <p><label><input type="checkbox" name="map"> Show town minimap</label></p>
    <p><label><input type="checkbox" name="intro"> Show first-visit introductions</label></p>
    <label>Ambient volume <output></output><input type="range" name="ambient" min="0" max="100" step="5"></label>
    <p class="note">Zero silences the surroundings. The speaker button mutes all game audio.</p>
    <button class="btn" data-close>Done</button>`, 'world-settings');
  const settings = S.settings;
  const changed = () => { save(); window.dispatchEvent(new Event('crown-settings')); };
  const quality = m.box.querySelector('select');
  quality.value = settings.quality ?? 'standard';
  quality.onchange = () => { settings.quality = quality.value; changed(); };
  const sky = m.box.querySelector('[name=sky]');
  sky.value = settings.sky ?? 'day';
  sky.onchange = () => { settings.sky = sky.value; changed(); };
  for (const input of m.box.querySelectorAll('[type=checkbox]')) {
    input.checked = input.name === 'still' ? !!settings.still : settings[input.name] !== false;
    input.onchange = () => { settings[input.name] = input.checked; changed(); };
  }
  const vol = m.box.querySelector('[type=range]');
  const label = m.box.querySelector('output');
  vol.value = settings.ambient ?? 25;
  label.value = vol.value + '%';
  vol.oninput = () => {
    settings.ambient = Number(vol.value);
    label.value = vol.value + '%';
    if (settings.ambient && !settings.mute) soundContext();
    changed();
  };
  m.box.querySelector('[data-close]').onclick = () => m.close();
  quality.focus();
}

export function sfx(kind) {
  if (S?.settings?.mute) return;
  try {
    if (!soundContext()) return;
    const notes = {
      blip: [[660, 0.04]], coin: [[988, 0.06], [1319, 0.1]], good: [[523, 0.08], [659, 0.08], [784, 0.14]],
      bad: [[220, 0.12], [165, 0.2]], dice: [[400, 0.02], [520, 0.02], [460, 0.02], [600, 0.02]], hit: [[180, 0.06], [90, 0.1]],
      fanfare: [[392,.11],[523,.11],[659,.13],[784,.22],[659,.11],[1047,.44]],
      win: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3]], heal: [[440, 0.08], [554, 0.08], [880, 0.12]],
    }[kind] || [[440, 0.05]];
    let t = actx.currentTime;
    notes.forEach(([f, d]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = kind === 'bad' || kind === 'hit' ? 'sawtooth' : 'square';
      o.frequency.value = f; g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d); t += d;
    });
  } catch (e) { /* audio not available */ }
}

// ---------- Generic modal ----------
export function modal(html, cls = '') {
  ui.busy++;
  const back = el('div', 'backdrop');
  const box = el('div', 'panel ' + cls, html);
  back.appendChild(box); root().appendChild(back);
  return { back, box, close() { back.remove(); ui.busy--; } };
}

export function toast(msg) {
  const t = el('div', 'toast', msg); root().appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

// ---------- HUD ----------
let hudEl = null;
export function showHud(show = true) {
  if (!show) { hudEl?.remove(); hudEl = null; return; }
  if (!hudEl) {
    hudEl = el('div', 'hud');
    root().appendChild(hudEl);
  }
  renderHud();
}
export function renderHud() {
  if (!hudEl || !S?.hero) return;
  const pct = Math.max(0, S.hp / S.maxHp) * 100;
  hudEl.innerHTML = `
    <div class="hud-left">
      <div class="hud-portrait"></div>
      <div>
        <div class="hud-name">${esc(S.hero.name)}</div>
        <div class="hpbar" role="img" aria-label="Health ${S.hp} of ${S.maxHp}"><div style="width:${pct}%"></div><span>${S.hp} / ${S.maxHp} HP</span></div>
        <div class="hud-stats"><span title="Gold">🪙 ${S.gold}</span><span title="Insight (INT): remove a wrong answer">👁 ${S.insight}</span><span title="Second Chance (WIS): retry a missed question">↺ ${S.second}</span></div>
      </div>
    </div>
    <div class="hud-right">
      <button class="hbtn" data-a="elixir" title="Drink an elixir" ${S.elixirs && S.hp < S.maxHp ? '' : 'disabled'}>🧪 ${S.elixirs}</button>
      <button class="hbtn" data-a="pack" title="Open inventory">Satchel</button>
      <button class="hbtn" data-a="journal" title="Journal">📜 Journal</button>
      <button class="hbtn" data-a="sheet" title="Character sheet">🛡 Sheet</button>
      <button class="hbtn" data-a="mute" title="Sound on/off" aria-label="Toggle sound">${S.settings.mute ? '🔇' : '🔊'}</button>
      <button class="hbtn" data-a="world" aria-label="World settings" title="World settings">⚙</button>
      <button class="hbtn" data-a="big" title="Text size" aria-label="Toggle large text">A+</button>
    </div>`;
  hudEl.querySelector('.hud-portrait').appendChild(portrait(S.hero, 44));
  hudEl.querySelectorAll('button').forEach((b) => b.onclick = () => hudAction(b.dataset.a));
}
export function drinkElixir() {
  if (!S.elixirs || S.hp >= S.maxHp) return;
  const amt = Math.min(S.maxHp-S.hp,S.hero.cls === 'mender' ? 16 : 8);
  S.elixirs--; S.hp = Math.min(S.maxHp, S.hp + amt); save(); sfx('heal'); window.dispatchEvent(new Event('warden-heal')); toast(`You drink an elixir. +${amt} HP`); renderHud();
}
function satchel() {
  const amount=S.hero.cls==='mender'?16:8;
  const items=[
    ['elixir','Healing elixirs',S.elixirs,'Restore up to '+amount+' HP each.'],
    ['gold','Gold',S.gold,'Buy elixirs or scrolls in village shops.'],
    ['insight','Insight',S.insight,'Remove a wrong choice when offered.'],
    ['second','Second Chances',S.second,'Retry a missed question when offered.'],
    ['tome','Cursed Tome',S.tome.length,'Missed trials can return in the Citadel.']
  ];
  const m=modal(`<header class="pack-head"><div><small>WARDEN’S SATCHEL</small><h2>${esc(S.hero.name)}</h2><strong>${S.hp} / ${S.maxHp} HP</strong></div></header>
    <div class="inventory">${items.map(([id,title,count,desc])=>`<div data-item="${id}"><div><b>${title}</b><small>${desc}</small></div><strong>${count}</strong></div>`).join('')}</div>
    <div class="row"><button class="btn" data-use ${S.hp>=S.maxHp||!S.elixirs?'disabled':''}>${!S.elixirs?'No elixirs':S.hp>=S.maxHp?'Full health':'Drink elixir (+'+Math.min(S.maxHp-S.hp,amount)+' HP)'}</button><button class="btn ghost" data-close>Close</button></div>`,'pack');
  m.box.querySelector('header').prepend(portrait(S.hero,72));
  m.box.querySelectorAll('[data-item]').forEach(row=>row.prepend(badge(row.dataset.item)));
  m.box.querySelector('[data-use]').onclick=()=>{m.close();drinkElixir();};
  const close=m.box.querySelector('[data-close]');
  close.onclick=()=>{m.close();hudEl.querySelector('[data-a=pack]')?.focus();};
  m.box.onkeydown=e=>{if(e.key==='Escape')close.click();};
  close.focus();
}

function hudAction(a) {
  if (a === 'pack') satchel();
  if (a === 'elixir') drinkElixir();
  if (a === 'world') worldSettings();
  if (a === 'mute') {
    S.settings.mute = !S.settings.mute;
    if (!S.settings.mute) soundContext();
    save(); renderHud(); window.dispatchEvent(new Event('crown-settings'));
  }
  if (a === 'big') { S.settings.big = !S.settings.big; document.body.classList.toggle('big', S.settings.big); save(); }
  if (a === 'journal') journal();
  if (a === 'sheet') sheet();
}
function journal() {
  const objs = ui.objectives.map((o) => `<li class="${o.done ? 'done' : ''}">${o.done ? '✔' : '◆'} ${esc(o.text)}</li>`).join('') || '<li>Travel the realm and lift the Blight.</li>';
  const tome = S.tome.length ? `<p>${S.tome.length} trial(s) are bound in your Cursed Tome. They will return in the final battle, so review them!</p>` : '<p>Your Cursed Tome is empty. Well done.</p>';
  const m = modal(`<h2>Warden's Journal</h2><h3>Quests</h3><ul class="objectives">${objs}</ul><h3>Cursed Tome</h3>${tome}<button class="btn" data-x>Close</button>`);
  m.box.querySelector('[data-x]').onclick = m.close;
}
function sheet() {
  const h = S.hero, st = finalStats(h), d = derived(h);
  const rows = Object.entries(st).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td><td>${mod(v) >= 0 ? '+' : ''}${mod(v)}</td></tr>`).join('');
  const m = modal(`<h2>${esc(h.name)}</h2><p class="sub">${esc(h.ancestryName)} ${esc(h.className)}</p>
    <table class="stattable">${rows}</table>
    <p>Max HP ${S.maxHp} · Boss damage ${d.damage} · Armor ${d.armor}</p><button class="btn" data-x>Close</button>`);
  m.box.querySelector('[data-x]').onclick = m.close;
}

// ---------- Dialogue ----------
export function say(speaker, face, text, choices = ['Continue']) {
  return new Promise((resolve) => {
    ui.busy++;
    const box = el('div', 'dialog');
    box.innerHTML = `<div class="dlg-face"></div><div class="dlg-body"><div class="dlg-name">${esc(speaker)}</div><div class="dlg-text" aria-live="polite"></div><div class="dlg-choices"></div></div>`;
    if (face) box.querySelector('.dlg-face').appendChild(face);
    root().appendChild(box);
    const tEl = box.querySelector('.dlg-text'), cEl = box.querySelector('.dlg-choices');
    let i = 0, done = false, timer;
    const finish = () => {
      if (done) return; done = true; clearInterval(timer); tEl.textContent = text;
      choices.forEach((c, n) => {
        const b = el('button', 'btn', esc(c));
        b.onclick = () => { cleanup(); resolve(n); };
        cEl.appendChild(b);
      });
      cEl.querySelector('button')?.focus();
    };
    const onKey = (e) => { if (!done && (e.key === 'Enter' || e.key === ' ' || e.key === 'e')) { e.preventDefault(); finish(); } };
    const cleanup = () => { box.remove(); document.removeEventListener('keydown', onKey); ui.busy--; };
    document.addEventListener('keydown', onKey);
    box.addEventListener('click', (e) => { if (e.target.tagName !== 'BUTTON') finish(); });
    if (reduced()) finish();
    else timer = setInterval(() => { i += 2; tEl.textContent = text.slice(0, i); if (i % 6 === 0) sfx('blip'); if (i >= text.length) finish(); }, 22);
  });
}

// ---------- d20 ----------
function rollD20(where) {
  return new Promise((resolve) => {
    const final = roll(20);
    const d = el('div', 'd20', '?'); where.appendChild(d);
    if (reduced()) { d.textContent = final; return resolve(final); }
    let n = 0;
    const t = setInterval(() => {
      d.textContent = roll(20); n++; if (n % 3 === 0) sfx('dice');
      if (n > 14) { clearInterval(t); d.textContent = final; d.classList.add('settle'); if (final === 20) d.classList.add('crit'); resolve(final); }
    }, 45);
  });
}

// ---------- Question card ----------
// opts: { title, speaker, face, intro, q, damage, bossMode }
export function trial(opts) {
  const { q } = opts;
  return new Promise((resolve) => {
    const m = modal('', 'trial');
    let firstTry = true;
    let removed = [];
    const order = q.type === 'order' ? shuffle(q.choices.map((_, i) => i)) : null;
    const mcOrder = q.choices && q.type !== 'order' ? shuffle(q.choices.map((_, i) => i)) : null;
    let picked = new Set();
    const rights = q.type === 'match' ? shuffle(q.pairs.map((_, i) => i)) : null;
    let matchSel = q.type === 'match' ? q.pairs.map(() => '') : null;
    let bits = [0, 0, 0, 0, 0, 0, 0, 0];
    const PLACES = [128, 64, 32, 16, 8, 4, 2, 1];

    const mode = {mc:'Choose one',multi:'Select all',typed:'Type an answer',order:'Put in order',match:'Match pairs',bits:'Binary runes'}[q.type];
    const head = () => `
      <div class="trial-head"><div class="trial-face"></div><div><div class="trial-title">${esc(opts.title)}</div>
      ${opts.intro ? `<div class="trial-intro">${esc(opts.intro)}</div>` : ''}</div></div>
      <div class="trial-meta"><span class="topic-tag">${esc(TOPICS[q.topic])}</span><span>${mode}</span></div>
      <p class="prompt">${esc(q.prompt)}</p>`;

    function render() {
      let body = head();
      if (q.type === 'mc') {
        body += `<div class="choices">${mcOrder.map((ci, n) => `<button class="choice" data-i="${ci}" ${removed.includes(ci) ? 'disabled' : ''}><b>${n + 1}</b> ${esc(q.choices[ci])}</button>`).join('')}</div>`;
        if (S.insight > 0 && !opts.noInsight) body += `<button class="btn ghost" data-insight>👁 Use Insight (${S.insight}) to remove a wrong answer</button>`;
      } else if (q.type === 'multi') {
        body += `<p class="hint">Select ALL that apply, then seal your answer.</p><div class="choices">${mcOrder.map((ci) => `<button class="choice check ${picked.has(ci) ? 'on' : ''}" data-i="${ci}" aria-pressed="${picked.has(ci)}"><b>${picked.has(ci) ? '☑' : '☐'}</b> ${esc(q.choices[ci])}</button>`).join('')}</div><button class="btn" data-seal>Seal Answer</button>`;
      } else if (q.type === 'order') {
        body += `<p class="hint">Use the arrows to put these in the correct order (top = first).</p><ol class="orderlist">${order.map((ci, n) => `<li><span>${esc(q.choices[ci])}</span><button class="mini" data-up="${n}" aria-label="Move up" ${n === 0 ? 'disabled' : ''}>▲</button><button class="mini" data-down="${n}" aria-label="Move down" ${n === order.length - 1 ? 'disabled' : ''}>▼</button></li>`).join('')}</ol><button class="btn" data-seal>Seal Answer</button>`;
      } else if (q.type === 'typed') {
        body += `<div class="typed"><input type="text" maxlength="40" aria-label="Your answer" placeholder="${q.topic === 'linux' ? 'Type the command...' : 'Type one word...'}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" data-seal>Seal Answer</button></div>`;
      } else if (q.type === 'match') {
        body += `<p class="hint">Choose the matching description for each item, then seal your answer.</p><div class="matchlist">${q.pairs.map((pr, i) => `<label class="matchrow"><span>${esc(pr[0])}</span><select data-m="${i}"><option value="">Choose...</option>${rights.map((ri) => `<option value="${ri}" ${matchSel[i] === String(ri) ? 'selected' : ''}>${esc(q.pairs[ri][1])}</option>`).join('')}</select><small class="match-detail"></small></label>`).join('')}</div><button class="btn" data-seal>Seal Answer</button>`;
      } else if (q.type === 'bits') {
        body += `<p class="hint">Click a rune to light it (1) or darken it (0). Place values are shown above each rune.</p><div class="runes">${PLACES.map((pv, i) => `<button class="rune ${bits[i] ? 'lit' : ''}" data-b="${i}" aria-pressed="${!!bits[i]}" aria-label="Place value ${pv}, ${bits[i] ? 'lit, 1' : 'dark, 0'}"><small>${pv}</small><b>${bits[i]}</b></button>`).join('')}</div><button class="btn" data-seal>Seal Answer</button>`;
      }
      m.box.innerHTML = body;
      if (!firstTry) m.box.scrollTop = 0;
      if (opts.face) m.box.querySelector('.trial-face').appendChild(opts.face);
      wire();
      if(!m.box.querySelector("input")) m.box.querySelector("button:not(:disabled),select")?.focus({preventScroll:true});
    }

    function wire() {
      const b = m.box;
      b.querySelectorAll('.choice:not(.check)').forEach((c) => c.onclick = () => check(+c.dataset.i));
      b.querySelectorAll('.choice.check').forEach((c) => c.onclick = () => { const i = +c.dataset.i; picked.has(i) ? picked.delete(i) : picked.add(i); render(); b.querySelector('[data-i="'+i+'"]')?.focus(); });
      b.querySelectorAll('[data-up]').forEach((x) => x.onclick = () => { const n = +x.dataset.up; [order[n - 1], order[n]] = [order[n], order[n - 1]]; render(); m.box.querySelector(`[data-up="${n - 1}"]`)?.focus(); });
      b.querySelectorAll('[data-down]').forEach((x) => x.onclick = () => { const n = +x.dataset.down; [order[n + 1], order[n]] = [order[n], order[n + 1]]; render(); m.box.querySelector(`[data-down="${n + 1}"]`)?.focus(); });
      b.querySelectorAll('[data-m]').forEach((x) => {
        const sync = () => {
          matchSel[+x.dataset.m] = x.value;
          x.nextElementSibling.textContent = x.value ? q.pairs[Number(x.value)][1] : '';
        };
        x.onchange = sync;
        sync();
      });
      b.querySelectorAll('[data-b]').forEach((x) => x.onclick = () => { const i = +x.dataset.b; bits[i] = bits[i] ? 0 : 1; sfx('blip'); render(); m.box.querySelector(`[data-b="${i}"]`)?.focus(); });
      const seal = b.querySelector('[data-seal]');
      if (seal) seal.onclick = () => check();
      const inp = b.querySelector('input');
      if (inp) { inp.focus(); inp.onkeydown = (e) => { if (e.key === 'Enter') check(); }; }
      const ins = b.querySelector('[data-insight]');
      if (ins) ins.onclick = () => {
        const wrong = q.choices.map((_, i) => i).filter((i) => i !== q.answer && !removed.includes(i));
        if (wrong.length > 1) { removed.push(wrong[Math.floor(Math.random() * wrong.length)]); S.insight--; save(); renderHud(); sfx('blip'); render(); }
      };
      b.onkeydown = (e) => {
        if (q.type === 'mc' && /^[1-9]$/.test(e.key)) { const btn = b.querySelectorAll('.choice')[+e.key - 1]; if (btn && !btn.disabled) btn.click(); }
      };
      b.querySelector('.choice:not([disabled]), input, [data-seal]')?.focus();
    }

    function isRight(pick) {
      if (q.type === 'mc') return pick === q.answer;
      if (q.type === 'multi') return picked.size === q.answer.length && q.answer.every((i) => picked.has(i));
      if (q.type === 'order') return order.every((ci, n) => ci === n);
      if (q.type === 'typed') return q.answer.includes(m.box.querySelector('input').value.trim().toLowerCase().replace(/\s+/g, ' '));
      if (q.type === 'match') return matchSel.every((v, i) => v === String(i));
      if (q.type === 'bits') return bits.reduce((n, bit, i) => n + bit * PLACES[i], 0) === q.answer;
      return false;
    }

    function rightText() {
      if (q.type === 'mc') return q.choices[q.answer];
      if (q.type === 'multi') return q.answer.map((i) => q.choices[i]).join(' · ');
      if (q.type === 'order') return q.choices.map((c, i) => `${i + 1}. ${c}`).join('  ');
      if (q.type === 'match') return q.pairs.map((p) => `${p[0]} → ${p[1]}`).join(' · ');
      if (q.type === 'bits') return `${q.answer.toString(2).padStart(8, '0')} (${q.answer})`;
      return q.answer[0];
    }

    function check(pick) {
      if (q.type === 'typed' && !m.box.querySelector('input').value.trim()) return;
      if (q.type === 'match' && matchSel.some((v) => !v)) { toast('Choose a match for every item first.'); return; }
      const ok = isRight(pick);
      if (!ok && firstTry && S.second > 0) {
        sfx('bad'); firstTry = false;
        if (q.type === 'mc') removed.push(pick);
        const box = el('div', 'second', `<p>✖ Not quite. Use a <b>Second Chance</b> (WIS)? You have ${S.second}.</p>`);
        const yes = el('button', 'btn', '↺ Try again'), no = el('button', 'btn ghost', 'Accept the result');
        yes.onclick = () => { S.second--; save(); renderHud(); picked = new Set(); render(); };
        no.onclick = () => outcome(false);
        box.append(yes, no); m.box.innerHTML = ''; m.box.appendChild(box); yes.focus();
        return;
      }
      if (!ok) firstTry = false;
      outcome(ok);
    }

    async function outcome(ok) {
      opts.face?.setExpression?.(ok ? 1 : 2);
      m.box.innerHTML = head();
      m.box.scrollTop = 0;
      if (opts.face) m.box.querySelector('.trial-face').appendChild(opts.face);
      const res = el('div', 'result ' + (ok ? 'good' : 'bad'));
      res.setAttribute('aria-live','polite');
      m.box.appendChild(res);
      let crit = false, gold = 0, dmg = 0;
      if (ok) {
        sfx('good');
        res.innerHTML = `<div class="verdict">✔ Correct!</div><div class="rollrow"><span>Fate's roll:</span></div>`;
        const r = await rollD20(res.querySelector('.rollrow'));
        crit = r === 20;
        if (!opts.bossMode) {
          gold = 8 + Math.ceil(r / 2); if (crit) gold *= 2;
          if (S.hero.cls === 'shadowblade') gold = Math.round(gold * 1.5);
          S.gold += gold; sfx('coin');
        }
        res.insertAdjacentHTML('beforeend', `<p class="rolltext">${crit ? '⭐ CRITICAL! ' : ''}${opts.bossMode ? (crit ? 'Your strike lands with double force!' : 'Your strike lands true!') : `You earn ${gold} gold.`}</p>`);
      } else {
        sfx('bad');
        dmg = opts.damage ?? 4;
        if (!opts.bossMode) { S.hp = Math.max(0, S.hp - dmg); }
        res.innerHTML = `<div class="verdict">✖ The Blight strikes!</div>
          <p>The correct answer: <b>${esc(rightText())}</b></p>
          ${!opts.bossMode ? `<p class="rolltext">You lose ${dmg} HP. This trial is bound into your Cursed Tome.</p>` : ''}`;
      }
      res.insertAdjacentHTML('beforeend', `<p class="explain">📖 ${esc(q.explain)}</p>`);
      const c = el('button', 'btn', 'Continue'); res.appendChild(c); c.focus();
      renderHud(); save();
      c.onclick = () => { m.close(); resolve({ correct: ok, firstTry: ok && firstTry, crit }); };
    }

    render();
  });
}
