import {join} from '../cloud.js';
import * as gameState from '../state.js';
import { score, mixer, jukebox } from '../audio.js';
import Phaser from 'phaser';
import { canvas, rng, OUT } from '../art.js';
import { skyline, wordmark } from '../citadel.js';
import { modal, el, sfx } from '../ui.js';
import { hasSave, load, newState, clearSave, S } from '../state.js';
import { showCertificate } from '../certificate.js';

export const nightBackdrop = skyline;

export default class Title extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    score('title');
    if (!this.textures.exists('night')) this.textures.addCanvas('night', nightBackdrop());
    this.add.image(320, 180, 'night');
    const r = rng(9);
    const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (let i = 0; motion && i < 70; i++) {
      const s = this.add.rectangle(r() * 640, r() * 170, 1, 1, 0xffffff, 0.8);
      this.tweens.add({ targets: s, alpha: 0.15, duration: 800 + r() * 2000, yoyo: true, repeat: -1, delay: r() * 2000 });
    }
    // glowing crown above the castle
    const [cc, cx] = canvas(20, 12);
    cx.fillStyle = OUT; cx.fillRect(0, 2, 20, 10);
    cx.fillStyle = '#d4a017'; cx.fillRect(1, 6, 18, 5); cx.fillRect(1, 3, 3, 3); cx.fillRect(8, 2, 4, 4); cx.fillRect(16, 3, 3, 3);
    cx.fillStyle = '#39ff88'; cx.fillRect(9, 7, 2, 2);
    if (!this.textures.exists('crownIcon')) this.textures.addCanvas('crownIcon', cc);
    this.menu();
    this.events.once('shutdown', () => this.dom?.remove());
  }

  menu() {
    const ui = document.getElementById('ui');
    this.dom = el('div', 'title-menu');
    this.dom.innerHTML = `
      <h1 aria-label="The Cyber Crown"></h1>
      <p class="tagline">Eight towns. One stolen crown.</p>
      <div class="menu-btns"><small>◆ &nbsp; CYBER 1 MIDTERM QUEST &nbsp; ◆</small>
        ${hasSave() ? '<button class="btn big" data-a="continue">Continue Quest</button>' : ''}
        <div class="sound-row"><button class="btn" data-a="new">New Quest</button><button class="btn" data-a="class">Join Class</button></div>
        <button class="btn" data-a="how">How to Play</button>
        <button class="btn" data-a="songs">♫ The Bard’s Jukebox</button>
        <div class="sound-row"><button class="btn" data-a="mix">Audio</button><button class="btn" data-a="credits">Credits</button></div>
      </div>`;
    this.dom.querySelector('h1').append(wordmark());
    ui.appendChild(this.dom);
    this.dom.querySelectorAll('button').forEach((b) => b.onclick = () => { sfx('blip'); this.action(b.dataset.a); });
    this.dom.querySelector('button').focus();
  }

  action(a) {
    if(a==='class')return join(modal,this,gameState);
    if(a==='mix')return mixer(modal);
    if(a==='songs')return jukebox(modal);
    if (a === 'continue') {
      load();
      document.body.classList.toggle('big', !!S.settings?.big);
      if (S.victory) { showCertificate(); return; }
      this.scene.start('Overworld');
    }
    if (a === 'new') {
      if (hasSave()) {
        const m = modal(`<h2>Begin a new quest?</h2><p>Your saved Warden will be lost.</p><div class="row"><button class="btn" data-y>Yes, start over</button><button class="btn ghost" data-n>Cancel</button></div>`);
        m.box.querySelector('[data-y]').onclick = () => { m.close(); clearSave(); this.roll(); };
        m.box.querySelector('[data-n]').onclick = m.close;
      } else this.roll();
    }
    if (a === 'how') {
      const m = modal(`<h2>How to Play</h2>
        <ul class="howto">
          <li><b>Move:</b> arrow keys or WASD, or tap/click where you want to walk.</li>
          <li><b>Talk / interact:</b> walk up to someone and press <b>E</b>, Space or Enter, or tap the prompt.</li>
          <li><b>Trials:</b> you must answer correctly to complete each quest step. A d20 is rolled for bonus gold, but luck never fails a right answer.</li>
          <li><b>Travel:</b> start in Thornhollow. Each town you cleanse opens the roads to its neighbors. Free all 8 towns to reach the Hollow Citadel.</li>
          <li><b>Wrong answers</b> cost HP and go into your <b>Cursed Tome</b>. Read the explanation, then try again with a new question. Missed trials come back in the final battle.</li>
          <li><b>Insight</b> (INT) removes a wrong choice. <b>Second Chance</b> (WIS) lets you retry once.</li>
          <li>Your game saves automatically in this browser.</li>
        </ul><button class="btn" data-x>Got it</button>`);
      m.box.querySelector('[data-x]').onclick = m.close;
    }
    if (a === 'credits') {
      const m = modal(`<h2>Credits</h2>
        <p>Questions and course content: Cybersecurity 1, West Career &amp; Technical Academy.</p>
        <p>Engine: Phaser 3 (MIT License).</p>
        <p>Fonts: Pixelify Sans and Jacquard 12 (SIL Open Font License).</p>
        <p>Original score for Eldmoor. Instrument samples from FluidR3 GM by Frank Wen, rendered by <a href="https://github.com/gleitz/midi-js-soundfonts" target="_blank" rel="noopener">gleitz / MIDI.js Soundfonts</a> (<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>). Samples sequenced and pitch shifted in game.</p>
        <button class="btn" data-x>Close</button>`);
      m.box.querySelector('[data-x]').onclick = m.close;
    }
  }

  roll() {
    const periods = [1, 2, 3, 4, 5, 6, 7, 8].map((p) => `<option>${p}</option>`).join('');
    const m = modal(`<h2>Sign the Warden's Roll</h2>
      <p>Your real name goes only on your certificate at the end. It is saved in this browser and nowhere else.</p>
      <label>Your name<input id="sname" maxlength="40" autocomplete="off"></label>
      <label>Class period<select id="speriod">${periods}</select></label>
      <div class="row"><button class="btn" data-go>Continue</button><button class="btn ghost" data-n>Back</button></div>`);
    const inp = m.box.querySelector('#sname'); inp.focus();
    m.box.querySelector('[data-n]').onclick = m.close;
    const go = () => {
      const name = inp.value.trim();
      if (!name) { inp.classList.add('err'); inp.focus(); return; }
      newState({ name, period: m.box.querySelector('#speriod').value });
      m.close(); this.scene.start('Creator');
    };
    m.box.querySelector('[data-go]').onclick = go;
    inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
  }
}
