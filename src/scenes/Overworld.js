import Phaser from 'phaser';
import { parchmentMap, townIcon, addCharTexture } from '../art.js';
import { el, say, showHud, toast, ui } from '../ui.js';
import { S, save } from '../state.js';
import { TOPICS } from '../questions.js';
import { ROADS, TOWN_IDS } from '../towns.js';

export const TOWNS = {
  thornhollow: { name: 'Thornhollow', topic: 'protect', x: 120, y: 250, kind: 'town' },
  kingsgate: { name: 'Kingsgate', topic: 'pwattack', x: 200, y: 160, kind: 'town' },
  ironvault: { name: 'Ironvault', topic: 'auth', x: 270, y: 92, kind: 'town' },
  mirefen: { name: 'Mirefen', topic: 'malware', x: 320, y: 262, kind: 'town' },
  deepdelve: { name: 'Deepdelve Tunnels', topic: 'linux', x: 395, y: 112, kind: 'town' },
  lumenspire: { name: 'Lumenspire', topic: 'binary', x: 455, y: 200, kind: 'town' },
  stormwatch: { name: 'Stormwatch Harbor', topic: 'network', x: 520, y: 290, kind: 'town' },
  mummers: { name: "Mummer's Crossing", topic: 'social', x: 545, y: 160, kind: 'town' },
  citadel: { name: 'The Hollow Citadel', topic: null, x: 592, y: 74, kind: 'citadel' },
};
const done = (id) => !!S.town[id]?.complete;
// Thornhollow is always open. Other towns open when a neighboring town on the road is cleansed.
// The Citadel opens only when ALL eight towns are cleansed.
export const isOpen = (id) => {
  if (id === 'thornhollow') return true;
  if (id === 'citadel') return TOWN_IDS.every(done);
  return ROADS.some(([a, b]) => (a === id && done(b)) || (b === id && done(a)));
};
const lockedMsg = (id) => id === 'citadel'
  ? `A wall of Blight fog bars the way. Cleanse all eight towns first (${TOWN_IDS.filter(done).length}/8 done).`
  : 'The road there is choked with Blight fog. Cleanse a town next to it on the map to open the way.';

export default class Overworld extends Phaser.Scene {
  constructor() { super('Overworld'); }

  create() {
    if (!this.textures.exists('map')) this.textures.addCanvas('map', parchmentMap(640, 360, TOWNS, ROADS));
    this.add.image(320, 180, 'map');
    addCharTexture(this, 'hero', S.hero);
    showHud();
    ui.objectives = [
      ...TOWN_IDS.map((id) => ({ text: `Lift the Blight from ${TOWNS[id].name}`, done: done(id) })),
      { text: 'Storm the Hollow Citadel and reclaim the Cyber Crown', done: S.victory },
    ];

    Object.entries(TOWNS).forEach(([id, t]) => {
      const open = isOpen(id);
      const key = `icon-${t.kind}-${open}`;
      if (!this.textures.exists(key)) this.textures.addCanvas(key, townIcon(t.kind, !open));
      const icon = this.add.image(t.x, t.y, key).setInteractive({ useHandCursor: true });
      icon.on('pointerdown', () => this.travel(id));
      icon.on('pointerover', () => icon.setScale(1.2));
      icon.on('pointerout', () => icon.setScale(1));
      this.add.text(t.x, t.y + 16, t.name, { fontFamily: '"Jacquard 12"', fontSize: '15px', color: open ? '#3a2416' : '#7d7060', resolution: 4 }).setOrigin(0.5, 0);
      if (done(id)) this.add.text(t.x + 12, t.y - 18, '✔', { fontSize: '14px', color: '#2e7d32', resolution: 4 });
    });

    const at = TOWNS[S.mapAt || 'thornhollow'];
    this.hero = this.add.sprite(at.x - 14, at.y + 2, 'hero', 0).setScale(0.75);
    this.add.text(320, 16, 'The Realm of Eldmoor', { fontFamily: '"Jacquard 12"', fontSize: '26px', color: '#3a2416', resolution: 4 }).setOrigin(0.5, 0);

    this.list();
    this.events.once('shutdown', () => this.dom?.remove());
    if (!S.introSeen) this.time.delayedCall(300, () => this.intro());
  }

  async intro() {
    S.introSeen = true; save();
    await say('The Guild Chronicler', null, `Long ago, the Cyber Crown kept every ward in Eldmoor strong: locks held, secrets stayed secret, and messages arrived unchanged.`);
    await say('The Guild Chronicler', null, `Then the Hollow King stole it. Now his Blight creeps from town to town, twisting what people know into what they fear.`);
    await say('The Guild Chronicler', null, `${S.hero.name}, you are the newest Warden. Begin in Thornhollow, where the Blight first struck. Each town you cleanse opens the roads beyond it. Free all eight towns, and the way to the Hollow Citadel will open.`);
  }

  list() {
    this.dom = el('div', 'dest closed');
    this.dom.innerHTML = `<button class="btn desttoggle" aria-expanded="false">🗺 Destinations</button><div class="destlist">` + Object.entries(TOWNS).map(([id, t]) => {
      const open = isOpen(id);
      const status = open ? (done(id) ? '✔ Cleansed' : 'Open') : (id === 'citadel' ? `Sealed: ${TOWN_IDS.filter(done).length}/8 towns cleansed` : 'Sealed by fog');
      return `<button class="destbtn ${open ? '' : 'locked'}" data-id="${id}"><b>${t.name}</b><span>${t.topic ? TOPICS[t.topic] : 'Final battle'} · ${status}</span></button>`;
    }).join('') + '</div>';
    document.getElementById('ui').appendChild(this.dom);
    this.dom.querySelectorAll('.destbtn').forEach((b) => b.onclick = () => this.travel(b.dataset.id));
    const tg = this.dom.querySelector('.desttoggle');
    tg.onclick = () => { const open = this.dom.classList.toggle('closed') === false; tg.setAttribute('aria-expanded', open); };
  }

  travel(id) {
    if (ui.busy || this.moving) return;
    const t = TOWNS[id];
    if (!isOpen(id)) {
      toast(lockedMsg(id));
      return;
    }
    this.moving = true;
    const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y, t.x - 14, t.y + 2);
    this.hero.play(this.hero.x < t.x ? 'hero-right' : 'hero-left');
    this.tweens.add({
      targets: this.hero, x: t.x - 14, y: t.y + 2, duration: Math.max(200, dist * 12),
      onComplete: async () => {
        this.hero.stop(); this.hero.setFrame(0); this.moving = false;
        S.mapAt = id; save();
        const go = await say(t.name, null, id === 'citadel' ? 'Black towers rise from the ash. Somewhere inside, the Hollow King waits with the Cyber Crown. Enter?' : `You arrive at the gates of ${t.name}. Enter the town?`, ['Enter', 'Stay on the map']);
        if (go === 0) this.scene.start(id === 'citadel' ? 'Boss' : 'Town', { id });
      },
    });
  }
}
