import {bonuses,bag} from './gear.js';
import { ambienceBus, ambientVolume, muted } from './audio.js';
import { S } from './state.js';
import { el, soundContext, ui } from './ui.js';

// Filtered noise supplies wind, surf or a low industrial rumble.
// Each village adds short notes with its own envelope and rhythm.
const voices = {
  thornhollow: [780, 0.45, [1450, 1910, 1680], 'bird'],
  kingsgate: [170, 0.8, [220, 330, 440], 'bell'],
  ironvault: [120, 1.5, [147, 294, 220], 'forge'],
  deepdelve: [240, 2.1, [610, 830, 554], 'drip'],
  mirefen: [390, 0.7, [125, 103, 132], 'frog'],
  lumenspire: [1200, 0.5, [659, 988, 1318, 1175], 'bell'],
  stormwatch: [510, 0.3, [670, 890, 720], 'surf'],
  mummers: [320, 0.6, [330, 392, 494, 587, 494, 392], 'lute'],
};

function ambience(scene) {
  const [freq, resonance, notes, kind] = voices[scene.id];
  let ctx, mix, noise, swell, timer, beat = 0;
  function tone(hz, offset, length, strength, ratio = 1) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    const start = ctx.currentTime + offset;
    osc.type = kind === 'lute' || kind === 'forge' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.exponentialRampToValueAtTime(hz * ratio, start + length);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(strength, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(mix);
    osc.start(start); osc.stop(start + length + 0.03);
  }
  function accent() {
    if (document.hidden || ui.busy || muted() || !mix?.gain.value) return;
    const f = notes[beat++ % notes.length];
    switch (kind) {
      case 'bird': tone(f, 0, .2, .045, 1.26); tone(f * 1.2, .26, .22, .03, .8); break;
      case 'frog': tone(f, 0, .35, .085, .55); tone(f, .38, .2, .04, .6); break;
      case 'surf': tone(f, 0, .65, .025, .65); break;
      case 'forge': tone(f, 0, .38, .08); tone(f * 3.6, .03, .23, .04); break;
      case 'drip': tone(f, 0, .19, .07, 1.6); tone(f, .31, .38, .024, 1.6); break;
      case 'lute': tone(f, 0, .65, .05); tone(165, 0, .72, .025); break;
      default: tone(f, 0, 2.3, .045); tone(f * 2.01, .03, 1.7, .022);
    }
  }
  function sync() {
    const volume = muted() || document.hidden ? 0 : ambientVolume();
    if (!mix && volume) {
      ctx = soundContext();
      if (!ctx) return;
      mix = ctx.createGain();
      mix.gain.value = 0;
      mix.connect(ambienceBus());
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noise = ctx.createBufferSource(); noise.buffer = buffer; noise.loop = true;
      const filter = ctx.createBiquadFilter(), wash = ctx.createGain(), depth = ctx.createGain();
      filter.type = 'lowpass'; filter.frequency.value = freq; filter.Q.value = resonance;
      wash.gain.value = kind === 'surf' ? .37 : .16;
      swell = ctx.createOscillator(); swell.frequency.value = kind === 'surf' ? .16 : .085;
      depth.gain.value = wash.gain.value * .65;
      swell.connect(depth).connect(wash.gain);
      noise.connect(filter).connect(wash).connect(mix);
      noise.start(); swell.start();
      timer = window.setInterval(accent, kind === 'lute' ? 730 : kind === 'forge' ? 1750 : 3700);
    }
    if (mix) mix.gain.setTargetAtTime(volume, ctx.currentTime, .045);
  }
  const resume = () => { if (ctx?.state === 'suspended' && !muted()) ctx.resume().catch(() => {}); };
  sync();
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('crown-settings', sync);
  window.addEventListener('pointerdown', resume);
  window.addEventListener('keydown', resume);
  scene.events.once('shutdown', () => {
    clearInterval(timer);
    noise?.stop(); swell?.stop(); mix?.disconnect();
    document.removeEventListener('visibilitychange', sync);
    window.removeEventListener('crown-settings', sync);
    window.removeEventListener('pointerdown', resume);
    window.removeEventListener('keydown', resume);
  });
}

export function equipTown(scene) {
  ambience(scene);
  const box = el('div', 'town-map');
  const map = el('canvas');
  map.width = 192; map.height = 120;
  const ctx = map.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const legend = el('div', 'map-key');
  legend.setAttribute('aria-live','polite');
  const toggle = el('button', 'map-toggle', '−');
  toggle.setAttribute('aria-label', 'Collapse or expand map');
  box.append(el('strong', '', scene.D.name), toggle, map, legend);
  toggle.onclick = () => {
    const closed = box.classList.toggle('collapsed');
    toggle.textContent = closed ? '+' : '−';
    toggle.setAttribute('aria-expanded', String(!closed));
  };
  document.getElementById('ui').appendChild(box);
  let previous;
  function draw() {
    box.hidden = S.settings.map === false || ui.busy > 0;
    if (box.hidden || box.classList.contains('collapsed')) return;
    ctx.drawImage(scene.village.bg, 0, 0, 192, 120);
    for (const item of scene.village.scene) ctx.drawImage(item.im, item.x / 4, item.y / 4, item.im.width / 4, item.im.height / 4);
    ctx.fillStyle = '#13182966'; ctx.fillRect(0, 0, 192, 120);
    const active = scene.spots.indexOf(scene.goal());
    const gear=bag(S.hero),sense=bonuses(S.hero).hint;
    scene.spots.slice(8).forEach(({x,y},t)=>{
      if(t<4&&gear.chests[scene.id+t])return;
      ctx.fillStyle=t===4?'#ff8855':t===5?'#64ffca':'#ffda69';
      const w=t>=4?5:sense?4+sense:2;
      ctx.fillRect(Math.round(x/4)-2,Math.round(y/4)-2,w,w);
    });
    const spots = [[7,'⇦'],[3,'+'],[6,'?'],[active,'!']];
    for (const [i,symbol] of spots) {
      const spot = scene.spots[i], x = Math.round(spot.x / 4), y = Math.round(spot.y / 4);
      ctx.fillStyle = i === active ? '#ffe18a' : '#faf0d9'; ctx.fillRect(x-5,y-6,11,12);
      ctx.fillStyle = '#161329'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(symbol,x,y+4);
    }
    const x = Math.round(scene.player.x/4), y = Math.round(scene.player.y/4);
    ctx.fillStyle = '#0c1630'; ctx.fillRect(x-4,y-4,9,9);
    ctx.fillStyle = '#58fff0'; ctx.fillRect(x-2,y-2,5,5);
    const marker = scene.spots[active];
    const dx = marker.x-scene.player.x, dy = marker.y-scene.player.y;
    const arrow = Math.hypot(dx,dy)<(marker.r||26) ? 'E' :
      ['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8];
    const label = arrow + '  ' + marker.label;
    const step = active + ':' + !!scene.st.r1;
    if (previous && previous !== step) {
      legend.style.color = '#78ffe1';
      scene.time.delayedCall(3500,()=>{legend.style.color='';});
    }
    previous = step;
    if (legend.textContent !== label) legend.textContent = label;
  }
  draw();
  scene.time.addEvent({ delay: 160, loop: true, callback: draw });
  scene.events.once('shutdown', () => box.remove());
}

export function introduce(scene) {
  const camera = scene.cameras.main, zoom = camera.zoom;
  const layer = el('div', 'restoration town-intro');
  const card = el('div', 'restoration-caption');
  card.append(el('strong', '', scene.D.name), el('small', '', scene.D.ritual));
  const skip = el('button','btn','Skip');
  const root = document.getElementById('ui');
  layer.append(card,skip); root.append(layer); root.classList.add('show-restoration');
  ui.busy++; camera.stopFollow();
  const start = scene.time.now;
  return new Promise(resolve => {
    let timer, finished = false;
    const exit = () => finish(true);
    const onKey = e => {
      if (['Escape','Enter',' '].includes(e.key)) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (!e.repeat) finish(false);
      }
    };
    function finish(abort) {
      if (finished) return;
      finished = true;
      timer?.remove();
      scene.events.off('shutdown', exit);
      document.removeEventListener('keydown', onKey, true);
      layer.remove(); root.classList.remove('show-restoration'); ui.busy--;
      if (!abort) {
        camera.setZoom(zoom).centerOn(scene.player.x,scene.player.y);
        camera.startFollow(scene.player,true,.15,.15);
      }
      resolve(!abort);
    }
    function move() {
      const t = (scene.time.now-start)/1000;
      if (t >= 5.6) return finish(false);
      const travel = .5-.5*Math.cos(Math.PI * Math.min(1,Math.max(0,(t-3.4)/2.2)));
      const x = 346 + Math.min(t,3.4)*15;
      camera.setZoom(1.65-.15*travel);
      camera.centerOn(x+(scene.player.x-x)*travel,184+(scene.player.y-184)*travel);
      card.style.opacity = String(Math.min(1,t*2,1-travel));
    }
    scene.events.once('shutdown',exit);
    document.addEventListener('keydown',onKey,true);
    skip.onclick = () => finish(false);
    timer = scene.time.addEvent({delay: 32,loop:true,callback:move});
    move();
  });
}
