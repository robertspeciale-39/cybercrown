import Phaser from 'phaser';
import { canvas, bossCanvas, phaseLights, addCharTexture, rng } from '../art.js';
import { ui, el, say, trial, sfx, showHud, renderHud } from '../ui.js';
import { S, save, drawQuestion, record, derived, roll } from '../state.js';
import { QUESTIONS } from '../questions.js';
import { TOWN_IDS } from '../towns.js';
import { showCertificate } from '../certificate.js';

const BOSS_MAX = 100;

function throneRoom() {
  const [c, ctx] = canvas(640, 360);
  const g = ctx.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, '#120a1c'); g.addColorStop(1, '#2a1424');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 360);
  const r = rng(21);
  // stone wall bricks
  for (let y = 0; y < 250; y += 12) for (let x = (y / 12) % 2 ? -12 : 0; x < 640; x += 24) {
    ctx.fillStyle = `rgba(80,60,100,${0.15 + r() * 0.15})`; ctx.fillRect(x + 1, y + 1, 22, 10);
  }
  // pillars
  [60, 180, 460, 580].forEach((x) => { ctx.fillStyle = '#1a1226'; ctx.fillRect(x - 18, 20, 36, 240); ctx.fillStyle = '#2e2240'; ctx.fillRect(x - 14, 20, 6, 240); });
  // floor
  ctx.fillStyle = '#1c1220'; ctx.fillRect(0, 250, 640, 110);
  for (let x = 0; x < 640; x += 32) { ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(x, 250, 1, 110); }
  // lava cracks
  ctx.strokeStyle = '#ff6a2a'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) { let x = r() * 640, y = 260 + r() * 90; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 4; j++) { x += 10 + r() * 20; y += (r() - 0.5) * 12; ctx.lineTo(x, y); } ctx.stroke(); }
  // banners with the Blight sigil
  [120, 520].forEach((x) => { ctx.fillStyle = '#3b1f45'; ctx.fillRect(x - 14, 30, 28, 70); ctx.fillStyle = '#39ff88'; ctx.fillRect(x - 4, 50, 8, 8); ctx.fillRect(x - 1, 58, 2, 20); });
  return c;
}

export default class Boss extends Phaser.Scene {
  constructor() { super('Boss'); }

  create() {
    // Guard: the boss can only be fought once every town is cleansed
    if (!TOWN_IDS.every((t) => S.town[t]?.complete)) { this.scene.start('Overworld'); return; }
    if (!this.textures.exists('throne')) this.textures.addCanvas('throne', throneRoom());
    if (S.bossHp == null) S.bossHp = BOSS_MAX;
    for (const phase of [1, 2, 3]) for (const frame of [0, 1]) {
      const key = `king-${phase}-${frame}`;
      if (!this.textures.exists(key)) this.textures.addCanvas(key, bossCanvas(frame, phase));
    }
    this.add.image(320, 180, 'throne');
    this.aura = this.add.circle(440, 168, 103, 0x55ffaf, 0.10);
    this.magic = this.add.graphics();
    this.tick = 0;
    this.boss = this.add.image(440, 178, `king-${this.phase()}-0`).setScale(5);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.tweens.add({ targets: [this.boss, this.aura], y: '-=8', duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.magicTimer = this.time.addEvent({ delay: 90, loop: true, callback: () => {
        this.tick++;
        this.drawMagic();
      } });
    } else this.magicTimer = null;
    addCharTexture(this, 'hero', S.hero);
    this.hero = this.add.sprite(170, 252, 'hero', 6).setScale(2).setOrigin(0.5, 1);

    showHud();
    ui.objectives = [{ text: 'Defeat the Hollow King and reclaim the Cyber Crown', done: false }];
    this.bar = el('div', 'bossbar');
    document.getElementById('ui').appendChild(this.bar);
    this.events.once('shutdown', () => this.bar.remove());
    this.drawBar();
    this.usedTome = [];
    this.time.delayedCall(300, () => this.fight());
  }

  drawMagic() {
    const ph = this.phase(), light = phaseLights[ph - 1], t = this.tick;
    const g = this.magic.clear();
    this.boss.setTexture(`king-${ph}-${Math.floor(t / 5) % 2}`);
    this.aura.setFillStyle(light, 0.12);
    for (let i = 0; i < 36; i++) {
      const a = i * Math.PI / 18 + t / 90;
      g.fillStyle(light, 0.84).fillRect(Math.round(438 + 110 * Math.sin(a)), Math.round(166 + 110 * Math.cos(a)), 4, 4);
    }
    for (const x of [295, 580]) {
      g.fillStyle(0x997047).fillRect(x, 209, 9, 60);
      g.fillStyle(0xeeb65b).fillRect(x - 10, 204, 29, 9);
      g.fillStyle(light, 0.14).fillCircle(x + 4, 191, 24);
      for (let j = 0; j < 8; j++) {
        g.fillStyle(j < 4 ? 0xfff5aa : light).fillRect(Math.round(x - 8 + j * 1.5 + Math.sin(t / 3 + j) * 3), 200 - j * 4, 22 - j * 2, 5);
      }
    }
    if (ph === 2 && S.tome.length) {
      g.fillStyle(0x744439).fillRect(230, 116, 86, 54);
      for (const x of [235, 275]) {
        g.fillStyle(0xffe0ac).fillRect(x, 110, 37, 52);
        for (let j = 0; j < 5; j++) g.fillStyle(0x73348e).fillRect(x + 5, 120 + j * 7, 26 - j * 2, 3);
      }
    }
    if (ph === 3) for (let i = 0; i < 48; i++) {
      g.fillStyle(light).fillRect(280 + i * 7, 280 - (i * 33 + t * 3) % 205, 3, 6);
    }
  }

  drawBar() {
    this.drawMagic();
    this.bar.innerHTML = `<div class="bossname">The Hollow King</div><div class="bosshp"><div style="width:${(S.bossHp / BOSS_MAX) * 100}%"></div></div>`;
  }

  phase() { return S.bossHp > 66 ? 1 : S.bossHp > 33 ? 2 : 3; }

  nextQuestion() {
    if (this.phase() >= 2) {
      const id = S.tome.find((t) => !this.usedTome.includes(t));
      if (id) { this.usedTome.push(id); return { q: QUESTIONS.find((x) => x.id === id), tome: true }; }
    }
    let q = drawQuestion(null);
    if (!q) { S.asked = []; q = drawQuestion(null); } // every question used: start the pool over
    return { q, tome: false };
  }

  async fight() {
    const king = 'The Hollow King';
    await say(king, null, `So, the Warden who freed all eight towns comes for my crown. Every secret, every password, every packet in this realm bends to me now. Answer my riddles, or be hollowed!`);
    let lastPhase = this.phase();
    const d = derived(S.hero);
    while (S.bossHp > 0) {
      const ph = this.phase();
      if (ph !== lastPhase) {
        lastPhase = ph;
        this.cameras.main.shake(400, 0.01);
        if (ph === 2) await say(king, null, S.tome.length ? 'Enough! I call upon your own failures. Every riddle you missed is bound in your Cursed Tome, and now it turns against you!' : 'Enough! Rise, my Blight! ...What? Your Cursed Tome is empty? Then face my sharpest riddles!');
        if (ph === 3) { await say(king, null, 'NO! The Crown slips... I will not fall to a Warden! Feel my full wrath!'); }
      }
      const { q, tome } = this.nextQuestion();
      const title = ph === 1 ? 'The Hollow King\'s Riddle' : ph === 2 ? (tome ? 'From your Cursed Tome' : 'The Blight\'s Riddle') : 'Final Wrath';
      const dmgTaken = Math.max(3, 6 + ph * 2 - d.armor);
      const r = await trial({ title, intro: tome ? 'A page tears free from your Cursed Tome. You missed this one before. Now prove you have learned it.' : null, q, damage: dmgTaken, bossMode: true });
      if (!tome) record(q, r.firstTry);
      else if (r.correct) S.tome = S.tome.filter((t) => t !== q.id); // redeemed!
      if (r.correct) await this.heroHit(d.damage * (r.crit ? 2 : 1) + roll(4));
      else await this.bossHit(dmgTaken);
      save();
      if (S.hp <= 0) {
        await say('Guild Healers', null, 'You fall... but a Guild sigil flares on your armor and pulls you back to the citadel gate, healed. The Hollow King is still wounded. Charge back in!');
        S.hp = S.maxHp; save(); renderHud();
      }
    }
    await this.victory();
  }

  heroHit(dmg) {
    return new Promise((res) => {
      sfx('hit');
      this.tweens.add({
        targets: this.hero, x: 360, duration: 180, yoyo: true, ease: 'Quad.in',
        onYoyo: () => {
          this.boss.setTintFill(0xffffff);
          this.time.delayedCall(90, () => this.boss.clearTint());
          this.pop(440, 90, `-${dmg}`, '#ffe066');
          S.bossHp = Math.max(0, S.bossHp - dmg); this.drawBar();
        },
        onComplete: () => this.time.delayedCall(350, res),
      });
    });
  }

  bossHit(dmg) {
    return new Promise((res) => {
      sfx('bad');
      const bolt = this.add.circle(400, 150, 10, phaseLights[this.phase() - 1]);
      this.tweens.add({
        targets: bolt, x: this.hero.x, y: this.hero.y - 50, duration: 300,
        onComplete: () => {
          bolt.destroy();
          if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.cameras.main.shake(250, 0.012);
          this.hero.setTint(0xff6666); this.time.delayedCall(150, () => this.hero.clearTint());
          S.hp = Math.max(0, S.hp - dmg); renderHud();
          this.pop(this.hero.x, this.hero.y - 110, `-${dmg} HP`, '#ff6b6b');
          this.time.delayedCall(400, res);
        },
      });
    });
  }

  pop(x, y, text, color) {
    const t = this.add.text(x, y, text, { fontFamily: '"Pixelify Sans"', fontSize: '28px', color, stroke: '#000', strokeThickness: 4, resolution: 2 }).setOrigin(0.5);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }

  async victory() {
    this.magicTimer?.remove();
    this.magic.clear();
    sfx('win');
    this.cameras.main.flash(800, 255, 255, 255);
    this.tweens.killTweensOf([this.boss, this.aura]);
    this.tweens.add({ targets: [this.boss, this.aura], alpha: 0, scale: 0.5, angle: 20, duration: 1200 });
    const crown = this.add.image(440, 120, 'crownIcon').setScale(4).setAlpha(0);
    this.tweens.add({ targets: crown, alpha: 1, y: 200, duration: 1400, delay: 600 });
    await new Promise((r) => this.time.delayedCall(2000, r));
    await say('The Hollow King', null, 'Impossible... The Crown... was... mine...');
    await say('Narrator', null, `The Hollow King crumbles to ash. ${S.hero.name} lifts the Cyber Crown, and its green light washes across the realm. Locks hold. Secrets stay secret. Messages arrive true. Eldmoor is saved!`);
    S.victory = true; save();
    showCertificate();
  }
}
