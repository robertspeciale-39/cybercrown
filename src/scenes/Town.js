import Phaser from 'phaser';
import { groundCanvas, treeCanvas, houseCanvas, guildHallCanvas, wellCanvas, blightCrystal, boardCanvas, signCanvas, fenceCanvas, addCharTexture, portrait, canvas, OUT, rng } from '../art.js';
import { ui, el, say, trial, toast, sfx, modal, showHud, renderHud } from '../ui.js';
import { S, save, drawQuestion, record, pr, derived } from '../state.js';

const W = 48, H = 30, T = 16;

const NPCS = {
  elowen: { name: 'Guild Master Elowen', o: { gender: 'female', ancestry: 'elf', skin: '#c68863', frame: 'slim', hair: 'long', hairColor: '#9a9a9a', eyes: '#3a6fc4', look: { main: '#2f5fa8', trim: '#d4a017', pants: '#22406f', boots: '#2a1e2e', robe: true } } },
  bram: { name: 'Elder Bram', o: { gender: 'male', ancestry: 'human', skin: '#f3cfb3', frame: 'standard', hair: 'bald', hairColor: '#e8e2cc', eyes: '#3b2414', beard: true, look: { main: '#7a4f2a', trim: '#3a2416', pants: '#5a4630', boots: '#3a2a1e' } } },
  mira: { name: 'Mira the Apothecary', o: { gender: 'female', ancestry: 'halfling', skin: '#6f442b', frame: 'standard', hair: 'curly', hairColor: '#1f1a1a', eyes: '#3b2414', look: { main: '#4f7a3a', trim: '#e8e2d0', pants: '#5a4630', boots: '#3a2a1e' } } },
  tam: { name: 'Tam, Guild Apprentice', o: { gender: 'nonbinary', ancestry: 'human', skin: '#a96e4b', frame: 'slim', hair: 'ponytail', hairColor: '#4a2f1d', eyes: '#3f8f4a', look: { main: '#8c3b22', trim: '#d4a017', pants: '#4a3326', boots: '#3a2a1e' } } },
  farmer: { name: 'Farmer Oswin', o: { gender: 'male', ancestry: 'dwarf', skin: '#8d5a3b', frame: 'broad', hair: 'short', hairColor: '#b8392b', eyes: '#3b2414', beard: true, look: { main: '#a08a5a', trim: '#5a3c22', pants: '#4a5a3a', boots: '#3a2a1e' } } },
};

function buildGrid() {
  const r = rng(11);
  const g = [];
  for (let y = 0; y < H; y++) {
    let row = '';
    for (let x = 0; x < W; x++) {
      let c = r() < 0.06 ? ',' : '.';
      if ((y === 14 || y === 15)) c = '=';
      if ((x === 23 || x === 24) && y >= 4 && y <= 27) c = '=';
      if (x >= 19 && x <= 28 && y >= 11 && y <= 18) c = 'o';
      if (x >= 4 && x <= 10 && y >= 21 && y <= 26) c = 'w';
      row += c;
    }
    g.push(row);
  }
  return g;
}

export default class Town extends Phaser.Scene {
  constructor() { super('Town'); }

  create() {
    S.town.thornhollow = S.town.thornhollow || {};
    this.st = S.town.thornhollow;
    this.tex();
    this.physics.world.setBounds(0, 0, W * T, H * T);
    this.add.image(0, 0, 'th-ground').setOrigin(0);
    this.solid = this.physics.add.staticGroup();
    this.things = [];

    // buildings & props
    this.prop('guildhall', 384, 176, 0.55);
    this.prop('house-red', 152, 192, 0.55);
    this.prop('house-blue', 248, 190, 0.55);
    this.prop('apothecary', 536, 192, 0.55);
    this.prop('house-brown', 296, 400, 0.55);
    this.prop('house-red', 520, 410, 0.55);
    this.prop('house-blue', 648, 410, 0.55);
    this.well = this.prop(this.st.complete ? 'well-clean' : 'well-cursed', 384, 256, 0.45);
    this.prop('board', 286, 236, 0.4);
    this.prop('sign', 40, 214, 0.3);
    for (let x = 104; x < 200; x += 16) this.prop('fence', x, 214, 1);
    for (let x = 456; x < 600; x += 16) this.prop('fence', x, 436, 1);
    this.crystals = [];
    if (!this.st.complete) [[352, 266], [420, 236], [354, 232], [414, 272], [384, 280]].forEach(([x, y]) => this.crystals.push(this.add.image(x, y, 'crystal').setOrigin(0.5, 1).setDepth(y)));

    // trees around the edges, leaving the road open
    const r = rng(5);
    for (let x = 8; x < W * T; x += 22) { this.tree(x, 22 + r() * 6); if (x < 360 || x > 410) this.tree(x, H * T - 2 - r() * 6); }
    for (let y = 40; y < H * T; y += 22) { if (y < 200 || y > 270) { this.tree(10 + r() * 6, y); this.tree(W * T - 10 - r() * 6, y); } }
    [[600, 300], [624, 316], [650, 296], [90, 120], [116, 108], [700, 120], [720, 140], [200, 300], [460, 320]].forEach(([x, y]) => this.tree(x, y));

    // NPCs
    this.npc('elowen', 356, 196);
    this.npc('bram', 424, 262);
    this.npc('mira', 560, 210);
    this.npc('tam', 410, 196);
    this.npc('farmer', 120, 290);

    // player
    addCharTexture(this, 'hero', S.hero);
    this.player = this.physics.add.sprite(40, 244, 'hero', 6).setOrigin(0.5, 1);
    this.player.body.setSize(10, 6).setOffset(3, 18);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.solid);
    this.dir = 'right';

    const cam = this.cameras.main;
    cam.setBounds(0, 0, W * T, H * T); cam.setZoom(2); cam.startFollow(this.player, true, 0.15, 0.15); cam.setRoundPixels(true);

    // interactables
    this.spots = [
      { x: 356, y: 196, label: 'Talk to Guild Master Elowen', fn: () => this.elowen(), marker: () => !this.st.guild },
      { x: 424, y: 262, label: 'Talk to Elder Bram', fn: () => this.bram(), marker: () => this.st.guild && !this.st.elder },
      { x: 384, y: 262, label: 'Inspect the well', fn: () => this.ritual(), marker: () => this.st.elder && !this.st.complete, r: 30 },
      { x: 560, y: 210, label: 'Shop at the apothecary', fn: () => this.shop() },
      { x: 410, y: 196, label: 'Talk to Tam', fn: () => this.tam() },
      { x: 120, y: 290, label: 'Talk to Farmer Oswin', fn: () => this.farmer() },
      { x: 286, y: 240, label: 'Read the notice board', fn: () => this.board(), marker: () => S.hero.cls === 'pathfinder' && !this.st.board },
      { x: 40, y: 220, label: 'Return to the realm map', fn: () => this.leave() },
    ];
    this.spots.forEach((s) => { s.mk = this.add.image(s.x, s.y - 34, 'mark').setDepth(9999).setVisible(false); this.tweens.add({ targets: s.mk, y: s.y - 38, duration: 500, yoyo: true, repeat: -1 }); });

    // input
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE,ENTER');
    ['E', 'SPACE', 'ENTER'].forEach((k) => this.keys[k].on('down', () => { if (!ui.busy && this.near) this.near.fn(); }));
    this.input.on('pointerdown', (p) => {
      if (ui.busy) return;
      const hit = this.spots.find((s) => Phaser.Math.Distance.Between(p.worldX, p.worldY, s.x, s.y - 10) < 18);
      if (hit && hit === this.near) { hit.fn(); return; }
      this.target = { x: p.worldX, y: p.worldY + 4 };
    });
    this.input.keyboard.disableGlobalCapture();

    this.prompt = el('button', 'interact'); this.prompt.style.display = 'none';
    this.prompt.onclick = () => this.near && !ui.busy && this.near.fn();
    document.getElementById('ui').appendChild(this.prompt);
    this.events.once('shutdown', () => this.prompt.remove());

    showHud();
    this.objectives();
    if (!this.st.entered) {
      this.st.entered = true;
      if (S.hero.cls === 'ciphermage') { S.insight++; renderHud(); }
      save();
      this.time.delayedCall(250, () => say('Thornhollow', null, 'Smoke curls from cottage chimneys, but the village well glows a sickly violet. The Blight has come to Thornhollow. The Guild Hall stands just north of the square.'));
    }
  }

  tex() {
    const add = (k, c) => { if (!this.textures.exists(k)) this.textures.addCanvas(k, c); };
    add('th-ground', groundCanvas(buildGrid()));
    add('guildhall', guildHallCanvas());
    add('house-red', houseCanvas('#9c3b2c'));
    add('house-blue', houseCanvas('#3b5f8c'));
    add('house-brown', houseCanvas('#6b4526'));
    add('apothecary', houseCanvas('#3f7a4a', 48, '#7b3be0'));
    add('well-cursed', wellCanvas(true)); add('well-clean', wellCanvas(false));
    add('crystal', blightCrystal()); add('board', boardCanvas()); add('sign', signCanvas()); add('fence', fenceCanvas());
    for (let i = 0; i < 4; i++) add('tree' + i, treeCanvas(i + 1, ['#2f6b2e', '#3a7a34', '#2a5e33', '#456f2a'][i]));
    const [m, mx] = canvas(6, 12);
    mx.fillStyle = OUT; mx.fillRect(1, 0, 4, 8); mx.fillRect(1, 9, 4, 3);
    mx.fillStyle = '#f2d047'; mx.fillRect(2, 1, 2, 6); mx.fillRect(2, 10, 2, 1);
    add('mark', m);
  }

  prop(key, x, y, solidFrac) {
    const img = this.add.image(x, y, key).setOrigin(0.5, 1).setDepth(y);
    const w = img.width - 6, h = Math.max(6, Math.round(img.height * solidFrac));
    const z = this.add.zone(x, y - h / 2, w, h);
    this.solid.add(z);
    return img;
  }

  tree(x, y) {
    const k = 'tree' + Math.floor(Math.abs(Math.sin(x * 7 + y)) * 4);
    this.add.image(x, y, k).setOrigin(0.5, 1).setDepth(y);
    this.solid.add(this.add.zone(x, y - 4, 8, 6));
  }

  npc(id, x, y) {
    const key = 'npc-' + id;
    addCharTexture(this, key, NPCS[id].o);
    this.add.sprite(x, y, key, 0).setOrigin(0.5, 1).setDepth(y);
    this.solid.add(this.add.zone(x, y - 3, 10, 6));
  }

  face(id) { return portrait(NPCS[id].o, 64); }

  objectives() {
    ui.objectives = [
      { text: 'Report to Guild Master Elowen at the Guild Hall', done: !!this.st.guild },
      { text: 'Speak with Elder Bram by the well', done: !!this.st.elder },
      { text: 'Perform the Ritual of Restoration at the cursed well', done: !!this.st.complete },
      { text: '(Optional) Answer the notice board riddle', done: !!this.st.board },
      { text: '(Anytime) Buy elixirs from Mira the Apothecary', done: false },
    ];
  }

  async quiz(title, who, intro, type) {
    const q = drawQuestion('protect', type) || drawQuestion(null);
    const r = await trial({ title, face: who ? this.face(who) : null, intro, q, damage: 4 });
    record(q, r.firstTry);
    if (S.hp <= 0) {
      await say('Guild Healers', null, 'The Blight overwhelms you and the world goes dark... You wake in the Guild Hall, patched up by the healers. They take a few coins for their trouble.');
      S.hp = Math.ceil(S.maxHp / 2); S.gold = Math.max(0, S.gold - 10); save(); renderHud();
    }
    return r;
  }

  // ---------- Encounters ----------
  async elowen() {
    if (this.st.guild) { await say(NPCS.elowen.name, this.face('elowen'), this.st.complete ? 'Thornhollow is safe because of you, Warden. The Hollow Citadel awaits.' : 'Elder Bram waits by the well in the square. Go, and may the Oath guide you.'); return; }
    await say(NPCS.elowen.name, this.face('elowen'), `Welcome, Warden ${S.hero.name}. The Guild has been expecting you. Tam! Fetch the Warden's satchel and make sure the strap fits ${pr().obj}.`);
    await say(NPCS.elowen.name, this.face('elowen'), 'Before I send you into the field, prove you remember the Warden\'s Oath: the pillars we protect and the way we protect them.');
    const r = await this.quiz('The Warden\'s Oath', 'elowen', 'Guild Master Elowen folds her hands and asks:');
    this.st.guild = true; save(); this.objectives();
    await say(NPCS.elowen.name, this.face('elowen'), r.correct ? 'Well spoken. You will do. Elder Bram is waiting by the well in the square.' : 'Hm. Study that one again; it will matter. Still, the village needs you. Elder Bram waits by the well.');
  }

  async bram() {
    if (!this.st.guild) { await say(NPCS.bram.name, this.face('bram'), 'A Warden? Good, good. But the Guild Master will want to see you first. Her hall is just north of here.'); return; }
    if (this.st.elder) { await say(NPCS.bram.name, this.face('bram'), this.st.complete ? 'The water runs clear again! Thornhollow will sing your name for years.' : 'Only the Ritual of Restoration can cleanse the well. Stand before it when you are ready.'); return; }
    await say(NPCS.bram.name, this.face('bram'), 'Three nights ago the well began to glow. Then the grain counts in the ledgers changed on their own, and the village gate stopped opening for anyone at all!');
    const r = await this.quiz('The Elder\'s Worry', 'bram', 'Elder Bram strokes his beard and asks:');
    this.st.elder = true; save(); this.objectives();
    await say(NPCS.bram.name, this.face('bram'), `${r.correct ? 'Yes, that is exactly it!' : 'Ah, not quite, but I see you will learn.'} Now, only the Ritual of Restoration can cleanse the well. Stand before it, Warden.`);
  }

  async ritual() {
    if (this.st.complete) { await say('The Well', null, 'Clear, cool water. You can see your reflection: a Warden.'); return; }
    if (!this.st.elder) { await say('The Well', null, 'Violet runes swirl across the water. You should learn more before you touch it. Perhaps someone in the village knows what happened.'); return; }
    const go = await say('The Cursed Well', null, 'The well hisses. Two violet runes rise from the water. The ritual requires both to be broken. Begin?', ['Begin the ritual', 'Not yet']);
    if (go !== 0) return;
    await this.quiz('Ritual of Restoration: First Rune', null, 'The first rune flickers with the order of the Warden\'s defenses.', 'order');
    await this.quiz('Ritual of Restoration: Second Rune', null, 'The second rune pulses. Answer to shatter it.');
    // cleanse!
    sfx('win');
    this.cameras.main.flash(600, 220, 200, 255);
    this.well.setTexture('well-clean');
    this.crystals.forEach((c, i) => this.tweens.add({ targets: c, y: c.y - 30, alpha: 0, angle: 90, duration: 700, delay: i * 80, onComplete: () => c.destroy() }));
    this.st.complete = true; S.gold += 30; S.elixirs += 1; save(); renderHud(); this.objectives();
    await say('Thornhollow', null, 'The violet light shrinks to a spark and winks out. Clean water bubbles up. Across the square, villagers step out of their doors and cheer!');
    await say(NPCS.bram.name, this.face('bram'), 'You did it! Take this: 30 gold and one of Mira\'s best elixirs. And Warden... the Blight came from the northeast, from the Hollow Citadel. The other towns are still lost in its fog, but the road to the Citadel has opened.');
    toast('🏆 Thornhollow cleansed! The Hollow Citadel is now open on the map.');
  }

  async shop() {
    const d = derived(S.hero);
    const price = (base) => Math.round(base * (1 - d.discount / 100));
    const items = [
      { name: 'Healing Elixir', desc: `Restores ${S.hero.cls === 'mender' ? 16 : 8} HP. Use it from the 🧪 button.`, cost: price(15), buy: () => { S.elixirs++; } },
      { name: 'Scroll of Insight', desc: 'Gain 1 Insight (remove a wrong answer).', cost: price(25), buy: () => { S.insight++; } },
    ];
    await say(NPCS.mira.name, this.face('mira'), 'Welcome, welcome! Mind the bubbling jars. What can I brew for you today?');
    const draw = () => {
      const m = modal(`<h2>Mira's Apothecary</h2><p class="sub">Your gold: 🪙 ${S.gold}${d.discount ? ` · CHA discount ${d.discount}%` : ''}</p>
        <div class="shop">${items.map((it, i) => `<div class="shopitem"><div><b>${it.name}</b><p>${it.desc}</p></div><button class="btn" data-i="${i}" ${S.gold < it.cost ? 'disabled' : ''}>🪙 ${it.cost}</button></div>`).join('')}</div>
        <button class="btn ghost" data-x>Leave the shop</button>`);
      m.box.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => { const it = items[+b.dataset.i]; S.gold -= it.cost; it.buy(); save(); renderHud(); sfx('coin'); m.close(); draw(); });
      m.box.querySelector('[data-x]').onclick = m.close;
      m.box.querySelector('button:not([disabled])')?.focus();
    };
    draw();
  }

  async tam() {
    await say(NPCS.tam.name, this.face('tam'), this.st.complete ? 'I watched the whole ritual from the Guild steps! Someday I want to be a Warden too.' : 'Did you know Wardens swear to protect three pillars? Confidentiality, Integrity and Availability. The Guild Master makes us recite them every morning!');
  }

  async farmer() {
    await say(NPCS.farmer.name, this.face('farmer'), this.st.complete ? 'My grain counts are right again! Nobody\'s been fiddling with the ledger since you broke that curse.' : 'Someone changed my grain ledger! I counted forty sacks, and now it says four. If you can\'t trust your own records, what can you trust?');
  }

  async board() {
    if (this.st.board) { await say('Notice Board', null, 'Your answer is pinned up for the whole village. Someone drew a little crown next to it.'); return; }
    const go = await say('Notice Board', null, 'A parchment reads: "REWARD! The miller offers gold and an elixir to anyone who can answer the riddle below." Try the riddle?', ['Try the riddle', 'Walk away']);
    if (go !== 0) return;
    const r = await this.quiz('The Miller\'s Riddle', null, 'The riddle is scrawled in shaky ink:');
    this.st.board = true;
    if (r.correct) { S.gold += 20; S.elixirs++; toast('Side quest complete: +20 gold and an elixir!'); }
    save(); renderHud(); this.objectives();
  }

  async leave() {
    const go = await say('Signpost', null, 'The road leads back out to the realm. Return to the map?', ['Return to the map', 'Stay in town']);
    if (go === 0) this.scene.start('Overworld');
  }

  // ---------- Movement ----------
  update() {
    const p = this.player, k = this.keys;
    if (ui.busy) { p.setVelocity(0); p.anims.stop(); this.target = null; this.prompt.style.display = 'none'; return; }
    let vx = (k.LEFT.isDown || k.A.isDown ? -1 : 0) + (k.RIGHT.isDown || k.D.isDown ? 1 : 0);
    let vy = (k.UP.isDown || k.W.isDown ? -1 : 0) + (k.DOWN.isDown || k.S.isDown ? 1 : 0);
    if (vx || vy) this.target = null;
    else if (this.target) {
      const dx = this.target.x - p.x, dy = this.target.y - p.y, d = Math.hypot(dx, dy);
      if (d < 3) this.target = null; else { vx = dx / d; vy = dy / d; }
    }
    const len = Math.hypot(vx, vy) || 1, speed = 80;
    p.setVelocity((vx / len) * speed, (vy / len) * speed);
    if (vx || vy) {
      this.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
      p.anims.play('hero-' + this.dir, true);
      // stop click-to-walk if blocked
      const moved = Math.hypot(p.x - (this.lx ?? p.x), p.y - (this.ly ?? p.y));
      this.stuck = moved < 0.3 ? (this.stuck || 0) + 1 : 0;
      if (this.stuck > 12) this.target = null;
    } else { p.anims.stop(); p.setFrame(['down', 'left', 'right', 'up'].indexOf(this.dir) * 3); }
    this.lx = p.x; this.ly = p.y;
    p.setDepth(p.y);

    let best = null, bd = 1e9;
    this.spots.forEach((s) => {
      s.mk.setVisible(!!(s.marker && s.marker()));
      const d = Phaser.Math.Distance.Between(p.x, p.y, s.x, s.y);
      if (d < (s.r || 26) && d < bd) { best = s; bd = d; }
    });
    if (best !== this.near) {
      this.near = best;
      this.prompt.style.display = best ? 'block' : 'none';
      if (best) this.prompt.innerHTML = `<kbd>E</kbd> ${best.label}`;
    }
  }
}
