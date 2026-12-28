import {challenge,markGuardian,nameOf} from '../guardians.js';
import {watchGear} from '../gearArt.js';
import {extraSpots} from '../armory.js';
import { score } from '../audio.js';
import { burst } from '../actions.js';
import { landscape, still, stroll } from '../landscape.js';
import { equipTown, introduce } from '../world.js';
import { realmIds, beats } from '../realms.js';
import { routes, buildVillage } from '../villages.js';
import Phaser from 'phaser';
import { groundCanvas, treeCanvas, houseCanvas, guildHallCanvas, landmarkCanvas, blightCrystal, boardCanvas, signCanvas, fenceCanvas, addCharTexture, portrait, canvas, OUT, rng } from '../art.js';
import { ui, el, say, trial, toast, sfx, modal, showHud, renderHud } from '../ui.js';
import { S, save, drawQuestion, record, pr, derived } from '../state.js';
import { TOWN_DATA, ROADS, TOWN_IDS } from '../towns.js';
import { isOpen } from './Overworld.js';

const W = 48, H = 30, T = 16;
// The special puzzle used for each town's first ritual rune
const RUNE1 = { protect: 'order', pwattack: 'match', auth: 'match', malware: 'match', linux: 'typed', binary: 'bits', network: 'order', social: 'match' };

function buildGrid(seed) {
  const r = rng(seed);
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

  init(data) { this.id = data.id || 'thornhollow'; }

  create() {
    // Guard: a town still sealed by fog can't be entered
    if (!TOWN_DATA[this.id] || !isOpen(this.id)) { this.scene.start('Overworld'); return; }
    const id = this.id, D = this.D = TOWN_DATA[id];
    S.town[id] = S.town[id] || {};
    this.st = S.town[id];
    this.tex();
    this.physics.world.setBounds(0, 0, W * T, H * T);
    this.solid = this.physics.add.staticGroup();
    this.route = routes[id];
    this.realm = realmIds.indexOf(id);
    this.fraction = this.practiceValue = null;
    this.target = this.near = null;
    if (this.route) this.createVillage();
    else this.createClassic(id, D);

    // player
    addCharTexture(this, 'hero', S.hero);
    this.player = this.physics.add.sprite(this.route ? 107 : 40, this.route ? 273 : 244, 'hero', 6).setScale(0.5).setOrigin(0.5, 1);
    this.player.body.setSize(20, 12).setOffset(6, 36);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.solid);
    this.dir = 'right';

    const cam = this.cameras.main;
    cam.setBounds(0, 0, W * T, H * T); cam.setZoom(this.route ? 1.5 : 2); cam.startFollow(this.player, true, 0.15, 0.15); cam.setRoundPixels(true);

    // interactables
    this.spots = [
      { x: 356, y: 196, label: `Talk to ${D.guild.name}`, fn: () => this.guild(), marker: () => !this.st.guild },
      { x: 424, y: 262, label: `Talk to ${D.elder.name}`, fn: () => this.elder(), marker: () => this.st.guild && !this.st.elder },
      { x: 384, y: 262, label: `Inspect ${D.landmarkName}`, fn: () => this.ritual(), marker: () => this.st.elder && !this.st.complete, r: 30 },
      { x: 560, y: 210, label: `Shop with ${D.shop.name}`, fn: () => this.shop() },
      { x: 410, y: 196, label: `Talk to ${D.amb[0].name}`, fn: () => this.ambient(0) },
      { x: 120, y: 290, label: `Talk to ${D.amb[1].name}`, fn: () => this.ambient(1) },
      { x: 286, y: 240, label: 'Read the notice board', fn: () => this.board(), marker: () => S.hero.cls === 'pathfinder' && !this.st.board },
      { x: 40, y: 220, label: 'Return to the realm map', fn: () => this.leave() },
    ];
    if (this.route) {
      const [guild, elder, shop, visitor, local, board, exit] = this.route;
      [guild, elder, [384, 249], shop, visitor, local, board, exit].forEach(([x, y], i) => {
        Object.assign(this.spots[i], { x, y });
      });
      this.spots[7].marker = () => this.st.complete;
    }
    if (this.realm >= 0) {
      this.spots[2].y = [226, 232, 216, 250, 240][this.realm];
      this.spots[2].r = 36;
    }
    extraSpots(this);
    this.syncGuardian=markGuardian(this);
    this.spots.forEach((s) => { s.mk = this.add.image(s.x, s.y - 34, 'mark').setDepth(9999).setVisible(false); s.bob = this.tweens.add({ targets: s.mk, y: s.y - 38, duration: 500, yoyo: true, repeat: -1 }); });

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
    score(this.id+(this.st.complete?'-free':''));
    this.lastStep=null;
    equipTown(this); watchGear(this,this.player);
    const heal=()=>{if(!still())burst(this,this.player,'heal');};
    window.addEventListener('warden-heal',heal);
    this.events.once('shutdown',()=>window.removeEventListener('warden-heal',heal));
    const exit = this.spots[7];
    this.add.text(exit.x,exit.y-50,'← Map',{
      fontFamily:'Arial',fontSize:'9px',fontStyle:'bold',color:'#ffe9ae',
      backgroundColor:'#302233',padding:{x:3,y:1}
    }).setOrigin(.5,1).setDepth(950);
    this.lastGoal = this.goal();
    if (!this.st.entered) {
      this.st.entered = true;
      if (S.hero.cls === 'ciphermage') { S.insight++; renderHud(); }
      save();
      const greet = () => say(D.name, null, D.intro);
      if (S.settings.intro === false || still()) greet();
      else introduce(this).then(active => { if (active) greet(); });
    }
  }

  createClassic(id, D) {
    this.terrain = this.add.image(0, 0, `${id}-ground`).setOrigin(0);

    // buildings & props
    const [r0, r1, r2] = D.roofs.map((_, i) => `${id}-house${i}`);
    this.prop('guildhall', 384, 176, 0.55);
    this.prop(r0, 152, 192, 0.55);
    this.prop(r1, 248, 190, 0.55);
    this.prop('apothecary', 536, 192, 0.55);
    this.prop(r2, 296, 400, 0.55);
    this.prop(r0, 520, 410, 0.55);
    this.prop(r1, 648, 410, 0.55);
    this.landmark = this.prop(`${id}-lm-${this.st.complete ? 'clean' : 'cursed'}`, 384, 256, 0.45);
    this.prop('board', 286, 236, 0.4);
    this.prop('sign', 40, 214, 0.3);
    for (let x = 104; x < 200; x += 16) this.prop('fence', x, 214, 1);
    for (let x = 456; x < 600; x += 16) this.prop('fence', x, 436, 1);
    this.ritualArt = this.add.graphics().setDepth(257);
    this.terrainStage = -1;
    this.ritualTick = 0;
    this.drawRitual();
    if (!still()) {
      this.time.addEvent({ delay: 110, loop: true, callback: () => {
        this.ritualTick++;
        this.drawRitual();
      } });
    }
    this.crystals = [];
    if (!this.st.complete) [[344, 266], [426, 236], [346, 230], [420, 272], [384, 284]].forEach(([x, y]) => this.crystals.push(this.add.image(x, y, 'crystal').setOrigin(0.5, 1).setDepth(y)));

    // trees around the edges, leaving the road open
    const r = rng(5);
    for (let x = 8; x < W * T; x += 22) { this.tree(x, 22 + r() * 6); if (x < 360 || x > 410) this.tree(x, H * T - 2 - r() * 6); }
    for (let y = 40; y < H * T; y += 22) { if (y < 200 || y > 270) { this.tree(10 + r() * 6, y); this.tree(W * T - 10 - r() * 6, y); } }
    [[600, 300], [624, 316], [650, 296], [90, 120], [116, 108], [700, 120], [720, 140], [200, 300], [460, 320]].forEach(([x, y]) => this.tree(x, y));

    // people
    this.npc('guild', D.guild.o, 356, 196);
    this.npc('elder', D.elder.o, 424, 262);
    this.npc('shop', D.shop.o, 560, 210);
    this.npc('amb0', D.amb[0].o, 410, 196);
    this.npc('amb1', D.amb[1].o, 120, 290);

  }

  createVillage() {
    this.villageAssets = [];
    this.paintVillage();
    for (const [x, y, w, h] of this.village.solids) {
      this.solid.add(this.add.zone(x + w / 2, y + h / 2, w, h));
    }
    const people = [this.D.guild, this.D.elder, this.D.shop, ...this.D.amb];
    people.forEach((person, i) => this.npc(['guild','elder','shop','amb0','amb1'][i], person.o, ...this.route[i]));
    {
      let last = -Infinity;
      this.time.addEvent({ delay: 50, loop: true, callback: () => {
        if (still()) return;
        const interval = { low: 300, enhanced: 50 }[S.settings.quality] ?? 100;
        if (this.time.now - last < interval - 4) return;
        last = this.time.now;
        this.animateVillage(last / 1000);
      } });
    }
    const refresh = () => this.animateVillage(this.time.now/1000);
    window.addEventListener('crown-settings',refresh);
    this.events.once('shutdown', () => {
      window.removeEventListener('crown-settings',refresh);
      this.releaseVillage();
      this.village = null;
    });
  }

  releaseVillage() {
    for (const { image, key } of this.villageAssets) {
      if (image.scene) image.destroy();
      if (this.textures.exists(key)) this.textures.remove(key);
    }
    this.villageAssets = [];
  }

  paintVillage(override) {
    this.releaseVillage();
    const stage = override ?? (this.st.complete ? 2 : this.st.r1 ? 1 : 0);
    const map = this.village = buildVillage(this.id, this.D, stage);
    const draw = (canvas, x, y, z) => {
      const key = 'village-art-' + this.villageAssets.length;
      const texture = this.textures.addCanvas(key, canvas);
      const image = this.add.image(x, y, key).setOrigin(0).setDepth(z);
      this.villageAssets.push({ image, key });
      return { image, texture };
    };
    draw(map.bg, 0, 0, -1);
    for (const prop of map.scene) prop.image = draw(prop.im, prop.x, prop.y, prop.z).image;
    const [effects, ctx] = canvas(W * T, H * T);
    map.context = ctx;
    map.overlay = draw(effects, 0, 0, 900).texture;
    this.animateVillage(0);
  }

  animateVillage(t) {
    if (still()) t = 0;
    const map = this.village;
    map.effects(map.context, t, {
      fraction: this.fraction, binary: this.practiceValue ?? this.st.binary ?? 65,
      px: this.player?.x ?? 384, py: this.player?.y ?? 276
    });
    landscape(this,t);
    map.overlay.refresh();
    for (const prop of map.scene) {
      if (prop.boat) prop.image.y = prop.y + Math.round(Math.sin(t * 2 + prop.x) * 2);
    }
  }

  tex() {
    const id = this.id, D = this.D;
    const add = (k, c) => { if (!this.textures.exists(k)) this.textures.addCanvas(k, c); };
    add(`${id}-ground`, groundCanvas(buildGrid(11 + TOWN_IDS.indexOf(id)), { grass: D.grass }));
    D.roofs.forEach((roof, i) => add(`${id}-house${i}`, houseCanvas(roof)));
    add(`${id}-lm-cursed`, landmarkCanvas(D.landmark, true)); add(`${id}-lm-clean`, landmarkCanvas(D.landmark, false));
    for (let i = 0; i < 4; i++) add(`${id}-tree${i}`, treeCanvas(i + 1, [D.leaf, '#3a7a34', '#2a5e33', '#456f2a'][i]));
    add('guildhall', guildHallCanvas());
    add('apothecary', houseCanvas('#3f7a4a', 48, '#7b3be0'));
    add('crystal', blightCrystal()); add('board', boardCanvas()); add('sign', signCanvas()); add('fence', fenceCanvas());
    const [m, mx] = canvas(6, 12);
    mx.fillStyle = OUT; mx.fillRect(1, 0, 4, 8); mx.fillRect(1, 9, 4, 3);
    mx.fillStyle = '#f2d047'; mx.fillRect(2, 1, 2, 6); mx.fillRect(2, 10, 2, 1);
    add('mark', m);
  }

  prop(key, x, y, solidFrac) {
    const img = this.add.image(x, y, key).setOrigin(0.5, 1).setDepth(y);
    const w = img.width - 6, h = Math.max(6, Math.round(img.height * solidFrac));
    this.solid.add(this.add.zone(x, y - h / 2, w, h));
    return img;
  }

  tree(x, y) {
    const k = `${this.id}-tree${Math.floor(Math.abs(Math.sin(x * 7 + y)) * 4)}`;
    this.add.image(x, y, k).setOrigin(0.5, 1).setDepth(y);
    this.solid.add(this.add.zone(x, y - 4, 8, 6));
  }

  npc(role, o, x, y) {
    const key = `npc-${this.id}-${role}`;
    addCharTexture(this, key, o);
    const zone = this.add.zone(x,y-3,10,6);
    this.solid.add(zone);
    const actor = this.add.sprite(x, y, key, 0).setScale(0.5).setOrigin(0.5, 1).setDepth(y);
    if (this.route && role.startsWith('amb')) {
      stroll(this,actor,zone,role==='amb0'?4:5);
    } else if (!still()) {
      let tick = Math.floor(x / 8);
      this.time.addEvent({ delay: 140, loop: true, callback: () => {
        if (still()) return actor.setFrame(0);
        tick++;
        actor.setFrame(tick % 31 === 0 ? 13 : tick % 16 < 8 ? 0 : 12);
      } });
    }

  }

  face(o) { return portrait(o, 96); }

  // Fill in {name} and pronoun tokens
  fmt(t) { const p = pr(); return t.replace(/\{name\}/g, S.hero.name).replace(/\{sub\}/g, p.sub).replace(/\{obj\}/g, p.obj).replace(/\{pos\}/g, p.pos); }

  goal() {
    const s = this.st;
    return this.spots[s.complete ? 7 : !s.guild ? 0 : !s.elder ? 1 : 2];
  }

  objectives() {
    const D = this.D, st = this.st;
    ui.objectives = [
      { text: `Report to ${D.guild.name} at the Guild Hall`, done: !!st.guild },
      { text: `Speak with ${D.elder.name} by ${D.landmarkName}`, done: !!st.elder },
      { text: `Perform the ${D.ritual} at ${D.landmarkName} (${(st.r1 ? 1 : 0) + (st.r2 ? 1 : 0)}/2 runes)`, done: !!st.complete },
      { text: '(Optional) Defeat '+nameOf(this)+' at the restored landmark', done: !!st.guardian },
      { text: '(Optional) Answer the notice board riddle', done: !!st.board },
      { text: `(Anytime) Buy elixirs from ${D.shop.name}`, done: false },
    ];
  }

  // One trial. Returns true only for a correct answer.
  async quiz(title, o, intro, type) {
    const q = drawQuestion(this.D.topic, type) || drawQuestion(null);
    const r = await trial({ title, face: o ? this.face(o) : null, intro, q, damage: 4 });
    if (this.id === 'lumenspire' && q.type === 'bits' && r.correct) {
      this.st.binary = q.answer;
    }
    if(!still()) burst(this,this.player,r.correct?S.hero.cls:'hurt');
    record(q, r.firstTry);
    if (S.hp <= 0) {
      await say('Guild Healers', null, 'The Blight overwhelms you and the world goes dark... You wake in the Guild Hall, patched up by the healers. They take a few coins for their trouble.');
      S.hp = Math.ceil(S.maxHp / 2); S.gold = Math.max(0, S.gold - 10); save(); renderHud();
    }
    return r.correct;
  }

  // ---------- Encounters (each step only succeeds with a correct answer) ----------
  async guild() {
    const D = this.D, g = D.guild, f = this.face(g.o);
    if (this.st.guild) { await say(g.name, f, this.st.complete ? `${D.name} is safe because of you, Warden. The road goes on.` : `${D.elder.name} is waiting by ${D.landmarkName}. Go, and may the Oath guide you.`); return; }
    if (!this.st.greeted) { await say(g.name, f, this.fmt(g.greet)); this.st.greeted = true; save(); }
    await say(g.name, this.face(g.o), g.ask);
    const ok = await this.quiz('The Guild\'s Test', g.o, `${g.name} asks:`);
    if (ok) {
      sfx('quest');this.st.guild = true; save(); this.objectives();
      await say(g.name, this.face(g.o), `Well answered. ${D.elder.name} is waiting by ${D.landmarkName}. Go.`);
    } else await say(g.name, this.face(g.o), 'Not quite. Read that explanation carefully, then come back and I\'ll test you again. A Warden doesn\'t leave a question unanswered.');
  }

  async elder() {
    const D = this.D, e = D.elder;
    if (!this.st.guild) { await say(e.name, this.face(e.o), `A Warden? Good. But ${D.guild.name} will want to see you first. The Guild Hall is ${this.realm >= 0 || this.id === 'stormwatch' ? 'northwest' : 'just north'} of here.`); return; }
    if (this.st.elder) { await say(e.name, this.face(e.o), this.st.complete ? e.done : `Only the ${D.ritual} can break the curse. Stand before ${D.landmarkName} when you are ready.`); return; }
    await say(e.name, this.face(e.o), e.story);
    const ok = await this.quiz('A Plea for Help', e.o, `${e.name} asks:`);
    if (ok) {
      this.st.elder = true; save(); this.objectives();
      await say(e.name, this.face(e.o), `Yes, that's exactly it! Now only the ${D.ritual} can break the curse on ${D.landmarkName}. Stand before it, Warden.`);
    } else await say(e.name, this.face(e.o), 'Hmm, that\'s not right, and I can\'t trust the ritual to someone who doesn\'t understand. Think it over and talk to me again.');
  }

  // Rebuild from saved flags on entry as well as after each success.
  drawRitual() {
    if (this.route) return this.paintVillage();
    const g = this.ritualArt.clear();
    const stage = this.st.complete ? 2 : this.st.r1 ? 1 : 0;
    const light = [0xca7bff, 0x8de9ff, 0xa2ffc8][stage];
    if (this.terrainStage !== stage) {
      this.terrain.setTint([0xc8b7e5, 0xe6def7, 0xffffff][stage]);
      this.terrainStage = stage;
    }
    const tick = this.ritualTick;
    for (const [i, x] of [352, 416].entries()) {
      const color = i < stage ? 0x91ffce : 0xdf94ff;
      g.fillStyle(color, 0.22).fillCircle(x, 246, 8);
      for (let y = -4; y <= 4; y++) {
        const w = 4 - Math.abs(y);
        g.fillStyle(color).fillRect(x - w, 246 + y, 2 * w + 1, 1);
      }
      g.fillStyle(0x341f42).fillRect(x, 244, 1, 5);
      if (i < stage) g.fillRect(x - 2, 246, 5, 1);
    }
    for (let i = 0; i < 16; i++) {
      const age = (tick + i * 7) % 47;
      g.fillStyle(light, 1 - age / 50).fillRect(356 + (i * 17) % 57, 252 - age, 2, 2);
    }
    if (stage === 2) {
      g.fillStyle(0xffea9b, 0.08).fillCircle(384, 235, 50);
      for (let i = 0; i < 18; i++) {
        const x = (i % 2 ? 310 : 439) + (i * 11) % 21;
        const y = 205 + (i * 23) % 80;
        g.fillStyle(0x367643).fillRect(x, y, 1, 4);
        g.fillStyle(i % 3 ? 0xfff1c0 : 0xff9b75).fillRect(x - 1, y, 3, 2);
      }
    }
  }

  // Replaying the scene never writes quest flags, inventory or rewards.
  playRestoration() {
    const camera = this.cameras.main;
    const zoom = camera.zoom;
    const reduced = still();
    const lines = beats[this.realm] ?? {
      thornhollow: ['The poisoned well','Clean water rises','Thornhollow blooms again'],
      mirefen: ['The sunken shrine','Fireflies pierce the mist','The marsh awakens'],
      stormwatch: ['The darkened beacon','Rekindle the lantern','A safe passage home']
    }[this.id];
    const layer = el('div', 'restoration');
    const caption = el('div', 'restoration-caption');
    const skip = el('button', 'btn', 'Skip');
    layer.append(caption, skip);
    const root = document.getElementById('ui');
    root.appendChild(layer);
    root.classList.add('show-restoration');
    ui.busy++;
    this.player.setVelocity(0);
    this.player.setVisible(false);
    this.spots.forEach(s => s.mk.setVisible(false));
    camera.stopFollow();
    const started = this.time.now;
    return new Promise(resolve => {
      let timer, last = -1, finished = false;
      const onExit = () => finish(true);
      const onKey = e => {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (!e.repeat) finish(false);
        }
      };
      const finish = aborted => {
        if (finished) return;
        finished = true;
        timer?.remove();
        this.events.off('shutdown', onExit);
        document.removeEventListener('keydown', onKey, true);
        layer.remove();
        root.classList.remove('show-restoration');
        this.fraction = null;
        ui.busy--;
        if (!aborted) {
          if (last !== 2) {this.paintVillage();score(this.id+'-free');}
          else this.animateVillage(this.time.now / 1000);
          this.player.setVisible(true);
          camera.setZoom(zoom).centerOn(this.player.x, this.player.y);
          camera.startFollow(this.player, true, 0.15, 0.15);
        }
        resolve(!aborted);
      };
      const tick = () => {
        const t = (this.time.now - started) / 1000;
        if (t >= 7) return finish(false);
        this.fraction = Phaser.Math.Clamp((t - 1) / 5, 0, 1);
        const stage = this.fraction < 0.34 ? 0 : this.fraction < 0.88 ? 1 : 2;
        if (stage !== last) {
          if(stage===0)score(this.id);
          if(stage===2)score(this.id+'-free');
          last = stage;
          this.paintVillage(stage);
          caption.textContent = lines[stage];
        }
        const focus = reduced ? 0 : Math.sin(Math.PI * t / 7);
        camera.setZoom(1.4 + focus * (this.realm === 3 ? 0.04 : 0.18));
        camera.centerOn(384, this.realm === 2 ? 216 : 176 - 9 * focus);
        if (reduced) this.animateVillage(0);
      };
      this.events.once('shutdown', onExit);
      document.addEventListener('keydown', onKey, true);
      skip.onclick = () => finish(false);
      skip.focus();
      timer = this.time.addEvent({ delay: 50, loop: true, callback: tick });
      tick();
    });
  }

  practiceBinary() {
    const m = modal('<h2>Rune Spire</h2><p>Experiment with the eight place values. Practice does not affect your score or saved answer.</p><div class="runes"></div><p aria-live="polite" class="practice-total"></p><button class="btn" data-close>Done</button>');
    const row = m.box.querySelector('.runes');
    const total = m.box.querySelector('.practice-total');
    this.practiceValue = this.st.binary ?? 65;
    const redraw = () => {
      const value = this.practiceValue;
      [...row.children].forEach((key, i) => {
        const weight = 128 >> i;
        const on = !!(value & weight);
        key.classList.toggle('lit', on);
        key.setAttribute('aria-pressed', String(on));
        key.innerHTML = '<small>' + weight + '</small>' + Number(on);
      });
      total.textContent = value.toString(2).padStart(8, '0') + ' = ' + value +
        (value >= 32 && value < 127 ? ' · ASCII ' + String.fromCharCode(value) : '');
      this.animateVillage(this.time.now / 1000);
    };
    for (let i = 0; i < 8; i++) {
      const key = el('button', 'rune');
      key.onclick = () => { this.practiceValue ^= 128 >> i; redraw(); };
      row.appendChild(key);
    }
    redraw();
    m.box.querySelector('[data-close]').onclick = () => {
      this.practiceValue = null;
      this.animateVillage(this.time.now / 1000);
      m.close();
    };
  }

  async ritual() {
    const D = this.D, st = this.st;
    if(st.complete){
      const pick=await say(D.name,null,'The guardian of '+D.landmarkName+' awaits. A duel uses resolve and leaves your HP intact.',[st.guardian?'Practice against '+nameOf(this):'Face '+nameOf(this),'Inspect landmark','Leave']);
      if(pick===0)return challenge(this);
      if(pick!==1)return;
    }
    if (st.complete && this.route) {
      const choices = ['Continue', 'Replay restoration'];
      if (this.id === 'lumenspire') choices.push('Practice binary');
      const choice = await say(D.name, null, D.cleanse, choices);
      if (choice === 1) await this.playRestoration();
      if (choice === 2) this.practiceBinary();
      return;
    }
    if (st.complete) { await say(D.name, null, `${D.landmarkName[0].toUpperCase() + D.landmarkName.slice(1)} stands clean and quiet now.`); return; }
    if (!st.elder) { await say(D.name, null, `Violet runes swirl across ${D.landmarkName}. You should learn more before you touch it. Perhaps someone in town knows what happened.`); return; }
    const left = 2 - (st.r1 ? 1 : 0) - (st.r2 ? 1 : 0);
    const go = await say(D.ritual, null, `Violet runes hiss across ${D.landmarkName}. ${left === 2 ? 'Two runes must be broken.' : 'One rune remains.'} Answer correctly to break each one. Begin?`, ['Begin the ritual', 'Not yet']);
    if (go !== 0) return;
    if (!st.r1) {
      if (!(await this.quiz(`${D.ritual}: First Rune`, null, 'The first rune blazes and demands an answer.', RUNE1[D.topic]))) return this.repelled();
      sfx('rune');st.r1 = true; save(); this.objectives();
      this.drawRitual();
    }
    if (!st.r2) {
      if (!(await this.quiz(`${D.ritual}: Second Rune`, null, 'The second rune pulses. Answer to shatter it.'))) return this.repelled();
      st.r2 = true; save();
    }
    await this.cleanse();
  }

  async repelled() {
    this.objectives();
    await say(this.D.ritual, null, 'The rune flares and throws you back! Study the answer, then return to the ritual and try again. Any rune you already broke stays broken.');
  }

  async cleanse() {
    const D = this.D;
    sfx('fanfare');
    if (!this.route && !still()) {
      this.cameras.main.flash(600, 220, 200, 255);
    }
    if (!this.route) this.landmark.setTexture(`${this.id}-lm-clean`);
    if (!this.route) this.crystals.forEach((c, i) => this.tweens.add({ targets: c, y: c.y - 30, alpha: 0, angle: 90, duration: 700, delay: i * 80, onComplete: () => c.destroy() }));
    this.st.complete = true; this.syncGuardian();
    S.gold += 30; S.elixirs += 1; save(); renderHud(); this.objectives();
    if (!this.route) this.drawRitual();
    else if (still()) this.paintVillage();
    else if (!(await this.playRestoration())) return;
    score(this.id+'-free');
    await say(D.name, null, D.cleanse);
    const allDone = TOWN_IDS.every((t) => S.town[t]?.complete);
    const opened = ROADS.filter((rd) => rd.includes(this.id)).map((rd) => rd[0] === this.id ? rd[1] : rd[0])
      .filter((t) => t !== 'citadel' && !S.town[t]?.complete).map((t) => TOWN_DATA[t].name);
    const next = allDone ? 'All eight towns are free! The fog around the Hollow Citadel has lifted. It is time to face the Hollow King.'
      : opened.length ? `The roads to ${opened.join(' and ')} are open now.` : 'Return to the map. Other towns still need you.';
    await say(D.elder.name, this.face(D.elder.o), `You did it! Take this: 30 gold and an elixir. ${next} Return to the landmark for an optional guardian duel.`);
    toast(allDone ? '🏆 All towns cleansed! The Hollow Citadel is open.' : `🏆 ${D.name} cleansed!`);
  }

  async shop() {
    const D = this.D, d = derived(S.hero);
    const price = (base) => Math.round(base * (1 - d.discount / 100));
    const items = [
      { name: 'Healing Elixir', desc: `Restores ${S.hero.cls === 'mender' ? 16 : 8} HP. Use it from the 🧪 button.`, cost: price(15), buy: () => { S.elixirs++; } },
      { name: 'Scroll of Insight', desc: 'Gain 1 Insight (remove a wrong answer).', cost: price(25), buy: () => { S.insight++; } },
    ];
    await say(D.shop.name, this.face(D.shop.o), 'Welcome, welcome! Mind the bubbling jars. What can I brew for you today?');
    const draw = () => {
      const m = modal(`<h2>${D.shop.name}</h2><p class="sub">Your gold: 🪙 ${S.gold}${d.discount ? ` · Merchant discount ${d.discount}%` : ''}</p>
        <div class="shop">${items.map((it, i) => `<div class="shopitem"><div><b>${it.name}</b><p>${it.desc}</p></div><button class="btn" data-i="${i}" ${S.gold < it.cost ? 'disabled' : ''}>🪙 ${it.cost}</button></div>`).join('')}</div>
        <button class="btn ghost" data-x>Leave the shop</button>`);
      m.box.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => { const it = items[+b.dataset.i]; S.gold -= it.cost; it.buy(); save(); renderHud(); sfx('coin'); m.close(); draw(); });
      m.box.querySelector('[data-x]').onclick = m.close;
      m.box.querySelector('button:not([disabled])')?.focus();
    };
    draw();
  }

  async ambient(i) {
    const a = this.D.amb[i];
    await say(a.name, this.face(a.o), this.st.complete ? a.after : a.before);
  }

  async board() {
    if (this.st.board) { await say('Notice Board', null, 'Your answer is pinned up for the whole town. Someone drew a little crown next to it.'); return; }
    const go = await say('Notice Board', null, 'A parchment reads: "REWARD! Gold and an elixir to anyone who can answer the riddle below." Try the riddle?', ['Try the riddle', 'Walk away']);
    if (go !== 0) return;
    const ok = await this.quiz('The Notice Board Riddle', null, 'The riddle is scrawled in shaky ink:');
    if (ok) { sfx('secret');this.st.board = true; S.gold += 20; S.elixirs++; toast('Side quest complete: +20 gold and an elixir!'); }
    else toast('The ink shifts into a new riddle. Come back and try again.');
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
    const goal = this.goal();
    if (this.lastGoal !== goal) {
      toast('Next  ·  ' + goal.label);
      this.lastGoal = goal;
    }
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
    if(!this.lastStep)this.lastStep=[p.x,p.y];
    if(Math.hypot(p.x-this.lastStep[0],p.y-this.lastStep[1])>=19){
      const bridge=this.id==='mirefen'||this.id==='stormwatch'||
        (this.id==='lumenspire'&&[294,474].some(x=>Math.abs(p.x-x)<22));
      sfx(bridge?'bridge':'step');this.lastStep=[p.x,p.y];
    }
    this.lx = p.x; this.ly = p.y;
    p.setDepth(p.y);
    if (this.route) {
      for (const o of this.village.scene) {
        if (o.im.height < 30) continue;
        const behind = p.y < o.z && p.y > o.y && p.x > o.x && p.x < o.x + o.im.width;
        o.image.setAlpha(behind ? 0.45 : 1);
      }
    }

    const freeze = still();
    let best = null, bd = 1e9;
    this.spots.forEach((s) => {
      if (s.bob) s.bob.timeScale = freeze ? 0 : 1;
      s.mk.setScale(s === goal ? 1.2 : 1);
      s.mk.setVisible(!!(s.marker && s.marker()));
      const d = Phaser.Math.Distance.Between(p.x, p.y, s.x, s.y);
      if (d < (s.r || 26) && d < bd) { best = s; bd = d; }
    });
    if (best !== this.near || (best && this.prompt.style.display === 'none')) {
      this.near = best;
      this.prompt.style.display = best ? 'block' : 'none';
      if (best) this.prompt.innerHTML = `<kbd>E</kbd> ${best.label}`;
    }
  }
}
