// Procedural pixel art: every sprite in the game is drawn here in code.
export const OUT = '#1b1420';

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
}

export function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

// ---------- Character options ----------
export const SKIN_TONES = ['#fbe3d0', '#f3cfb3', '#e8b896', '#d9a07a', '#c68863', '#a96e4b', '#8d5a3b', '#6f442b', '#55321f', '#3b2216',
  '#8fae7a', '#7a9bc0', '#9a9aa6', '#b39bc8'];
export const HAIR_COLORS = ['#1f1a1a', '#4a2f1d', '#7a4f2a', '#8c3b22', '#d8b25a', '#e8e2cc', '#9a9a9a', '#b8392b', '#3d5fb0', '#3f8f5a', '#7b4fb0'];
export const EYE_COLORS = ['#3b2414', '#3a6fc4', '#3f8f4a', '#8a6a2f', '#6b7380', '#7b4fb0', '#c88a1e'];
export const HAIR_STYLES = ['short', 'long', 'ponytail', 'curly', 'braids', 'mohawk', 'bald'];
export const FRAMES = ['slim', 'standard', 'broad'];

export const CLASS_LOOK = {
  shieldwarden: { main: '#8a93a6', trim: '#2f5fa8', pants: '#4a4f5c', boots: '#3a2a1e', tabard: true },
  ciphermage: { main: '#5b3a8c', trim: '#d4a017', pants: '#3d2760', boots: '#2a1e2e', robe: true },
  pathfinder: { main: '#3f6b3a', trim: '#7a4f2a', pants: '#5a4630', boots: '#3a2a1e', cloak: true },
  mender: { main: '#e8e2d0', trim: '#c9a227', pants: '#bdb59f', boots: '#6b4a2a', robe: true },
  shadowblade: { main: '#3a3a46', trim: '#7b2d4f', pants: '#2a2a33', boots: '#1e1e24', hood: true },
};

// Draw one 16x24 character frame. dir: 'down' | 'up' | 'left'. frame: 0 stand, 1/2 walk.
function drawChar(ctx, ox, oy, o, dir, frame) {
  const p = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };
  const look = o.look || CLASS_LOOK[o.cls];
  const short = o.ancestry === 'dwarf' || o.ancestry === 'halfling';
  const top = short ? 2 : 0;
  let tw = { slim: 6, standard: 8, broad: 10 }[o.frame] || 8;
  if (o.ancestry === 'dwarf') tw = Math.min(10, tw + 2);
  const tx = 8 - tw / 2;
  const skin = o.skin, sk2 = shade(skin, -0.18);
  const hair = o.hairColor, h2 = shade(hair, -0.3);
  const main = look.main, m2 = shade(main, -0.25);
  const side = dir === 'left';
  const hy = 2 + top, ty = 11 + top, ly = 18 + top;
  const hidden = look.hood;

  // --- back hair (behind body) ---
  if (!hidden && dir === 'down' && (o.hair === 'long' || o.hair === 'braids')) {
    p(3, hy + 2, 10, 9, OUT); p(4, hy + 3, 8, 7, hair);
  }
  if (!hidden && side && o.hair === 'long') { p(8, hy + 2, 5, 9, OUT); p(9, hy + 3, 3, 7, hair); }
  if (!hidden && side && o.hair === 'ponytail') { p(10, hy + 3, 3, 6, OUT); p(11, hy + 4, 1, 4, hair); }

  // --- legs ---
  const leg = (x, lift, col) => {
    const bootY = 22 - lift;
    p(x - 1, ly, 4, bootY + 2 - ly + 1, OUT);
    p(x, ly, 2, bootY - ly, col); p(x, bootY, 2, 2, look.boots);
  };
  if (!side) {
    const l = frame === 2 ? 1 : 0, r = frame === 1 ? 1 : 0;
    leg(6, l, look.pants); leg(8, r, shade(look.pants, -0.15));
  } else {
    if (frame === 0) leg(7, 0, look.pants);
    else { leg(frame === 1 ? 9 : 5, 1, shade(look.pants, -0.15)); leg(frame === 1 ? 5 : 9, 0, look.pants); }
  }

  // --- torso & arms ---
  const stw = side ? Math.max(6, tw - 2) : tw;
  const stx = 8 - stw / 2;
  p(stx - 1, ty - 1, stw + 2, 8, OUT);
  p(stx, ty, stw, 7, main);
  p(stx + stw - 1, ty, 1, 7, m2);
  if (look.robe) { p(stx - 1, ty + 6, stw + 2, 22 - ty - 6 + 1, OUT); p(stx, ty + 6, stw, 22 - ty - 6, main); p(stx + stw - 1, ty + 6, 1, 22 - ty - 6, m2); }
  p(stx, ty + 5, stw, 1, look.trim);
  if (look.tabard && !side) p(7, ty, 2, 7, look.trim);
  if (look.cloak) p(stx, ty, stw, 2, m2);
  if (look.robe && !side) p(7, ty, 2, 1, look.trim);
  if (!side) {
    const swing = frame === 0 ? 0 : 1;
    p(stx - 3, ty - 1, 3, 7, OUT); p(stx - 2, ty + (frame === 1 ? swing : 0), 2, 5, m2); p(stx - 2, ty + 5, 2, 1, skin);
    p(stx + stw, ty - 1, 3, 7, OUT); p(stx + stw, ty + (frame === 2 ? swing : 0), 2, 5, m2); p(stx + stw, ty + 5, 2, 1, skin);
  } else {
    p(7, ty, 3, 6, OUT); p(7, ty + 1, 2, 4, m2); p(7, ty + 5, 2, 1, skin);
  }

  // --- head ---
  p(5, hy, 6, 1, OUT); p(4, hy + 1, 1, 7, OUT); p(11, hy + 1, 1, 7, OUT); p(5, hy + 8, 6, 1, OUT);
  p(5, hy + 1, 6, 7, skin); p(5, hy + 7, 6, 1, sk2);
  if (dir === 'down') {
    p(6, hy + 4, 1, 2, o.eyes); p(9, hy + 4, 1, 2, o.eyes);
    p(7, hy + 6, 2, 1, sk2);
    if (o.ancestry === 'elf') { p(3, hy + 3, 1, 2, skin); p(2, hy + 2, 1, 1, skin); p(12, hy + 3, 1, 2, skin); p(13, hy + 2, 1, 1, skin); }
    if (o.ancestry === 'orcblood') { p(6, hy + 7, 1, 1, '#f4ecd4'); p(9, hy + 7, 1, 1, '#f4ecd4'); }
    if (o.beard) { p(5, hy + 6, 6, 3, hair); p(4, hy + 6, 1, 2, hair); p(11, hy + 6, 1, 2, hair); p(7, hy + 6, 2, 1, sk2); p(6, hy + 9, 4, 1, h2); }
  } else if (side) {
    p(5, hy + 4, 1, 2, o.eyes); p(4, hy + 5, 1, 1, skin);
    if (o.ancestry === 'elf') { p(9, hy + 3, 1, 2, skin); p(10, hy + 2, 1, 1, skin); }
    if (o.ancestry === 'orcblood') p(5, hy + 7, 1, 1, '#f4ecd4');
    if (o.beard) { p(4, hy + 5, 5, 4, OUT); p(5, hy + 5, 4, 3, hair); }
  }

  // --- front hair / hood ---
  if (hidden) {
    p(3, hy - 1, 10, 1, OUT); p(2, hy, 1, 9, OUT); p(13, hy, 1, 9, OUT);
    p(3, hy, 10, dir === 'up' ? 9 : 3, main); p(3, hy + 3, 2, 6, main); p(11, hy + 3, 2, 6, main);
    if (side) p(7, hy, 6, 9, main);
    p(3, hy, 10, 1, shade(main, 0.15));
    return;
  }
  if (o.hair === 'bald') {
    if (dir !== 'up') p(6, hy + 1, 2, 1, shade(skin, 0.25));
    return;
  }
  if (o.hair === 'mohawk') {
    p(6, hy - 3, 4, 4, OUT); p(7, hy - 2, 2, 4, hair);
    if (dir === 'up') p(7, hy, 2, 8, hair);
    return;
  }
  const big = o.hair === 'curly';
  if (big) { p(3, hy - 2, 10, 1, OUT); p(2, hy - 1, 1, 4, OUT); p(13, hy - 1, 1, 4, OUT); p(3, hy - 1, 10, 4, hair); p(4, hy - 2, 2, 1, hair); p(9, hy - 2, 2, 1, hair); }
  else { p(5, hy - 1, 6, 1, OUT); p(3, hy, 1, 3, OUT); p(12, hy, 1, 3, OUT); p(4, hy, 8, 3, hair); }
  p(4, hy + 2, 8, 1, h2);
  if (dir === 'down') p(5, hy + 2, 2, 1, hair);
  if (side) { p(7, hy + 1, 5, 6, hair); p(11, hy + 1, 1, 6, OUT); }
  if (dir === 'up') {
    p(4, hy + 1, 8, 7, hair);
    if (o.hair === 'long') { p(3, hy + 8, 10, 5, OUT); p(4, hy + 8, 8, 4, hair); }
    if (o.hair === 'ponytail') { p(6, hy + 8, 4, 6, OUT); p(7, hy + 8, 2, 5, hair); }
    if (o.hair === 'braids') { p(4, hy + 8, 2, 5, hair); p(10, hy + 8, 2, 5, hair); p(4, hy + 10, 2, 1, h2); p(10, hy + 10, 2, 1, h2); }
  }
  if (dir === 'down' && o.hair === 'braids') { p(3, hy + 3, 2, 8, hair); p(11, hy + 3, 2, 8, hair); p(3, hy + 6, 2, 1, h2); p(11, hy + 6, 2, 1, h2); p(3, hy + 9, 2, 1, h2); p(11, hy + 9, 2, 1, h2); }
  if (dir === 'down' && o.hair === 'long') { p(4, hy + 3, 1, 6, hair); p(11, hy + 3, 1, 6, hair); }
}

// Full sheet: rows = down, left, right, up; cols = 3 frames. 48x96.
export function buildCharSheet(o) {
  const [c, ctx] = canvas(48, 96);
  ['down', 'left', null, 'up'].forEach((d, row) => {
    if (!d) return;
    for (let f = 0; f < 3; f++) drawChar(ctx, f * 16, row * 24, o, d, f);
  });
  ctx.save(); ctx.translate(48, 0); ctx.scale(-1, 1);
  for (let f = 0; f < 3; f++) ctx.drawImage(c, f * 16, 24, 16, 24, 48 - (f + 1) * 16, 48, 16, 24);
  ctx.restore();
  return c;
}

// Portrait canvas (head close-up) for dialogue boxes / HUD
export function portrait(o, size = 96) {
  const [c, ctx] = canvas(size, size);
  const [s] = canvas(16, 24);
  drawChar(s.getContext('2d'), 0, 0, o, 'down', 0);
  ctx.fillStyle = '#2b2236'; ctx.fillRect(0, 0, size, size);
  const top = (o.ancestry === 'dwarf' || o.ancestry === 'halfling') ? 2 : 0;
  ctx.drawImage(s, 1, top - 2, 14, 14, 0, 0, size, size);
  return c;
}

// Register a character sheet as a Phaser spritesheet texture
export function addCharTexture(scene, key, o) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.addCanvas(key, buildCharSheet(o));
  for (let r = 0; r < 4; r++) for (let f = 0; f < 3; f++) tex.add(r * 3 + f, 0, f * 16, r * 24, 16, 24);
  ['down', 'left', 'right', 'up'].forEach((d, r) => {
    const ak = `${key}-${d}`;
    if (scene.anims.exists(ak)) scene.anims.remove(ak);
    scene.anims.create({ key: ak, frames: [1, 0, 2, 0].map((f) => ({ key, frame: r * 3 + f })), frameRate: 8, repeat: -1 });
  });
}

// ---------- Tiles & props ----------
function speckle(ctx, x, y, w, h, base, cols, n, r) {
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < n; i++) { ctx.fillStyle = cols[Math.floor(r() * cols.length)]; ctx.fillRect(x + Math.floor(r() * w), y + Math.floor(r() * h), 1, 1); }
}

// Town ground from a grid of chars: '.' grass ',' flowers '=' path 'o' cobble 'w' water
export function groundCanvas(grid, palette = {}) {
  const T = 16, H = grid.length, W = grid[0].length;
  const [c, ctx] = canvas(W * T, H * T);
  const r = rng(42);
  const g = palette.grass || '#5b8c3a';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = grid[y][x], px = x * T, py = y * T;
    if (ch === '=') speckle(ctx, px, py, T, T, '#b08a55', ['#9c7746', '#c29a63', '#a7814f'], 18, r);
    else if (ch === 'o') {
      speckle(ctx, px, py, T, T, '#7d786e', ['#8e8a80'], 4, r);
      ctx.fillStyle = '#948f84';
      [[1, 1, 6, 5], [9, 1, 6, 4], [1, 8, 4, 6], [6, 7, 9, 4], [6, 12, 9, 3]].forEach(([a, b, w, h]) => ctx.fillRect(px + a, py + b, w, h));
    } else if (ch === 'w') {
      speckle(ctx, px, py, T, T, '#3b6fb6', ['#4a80c4', '#335f9e'], 10, r);
      ctx.fillStyle = '#8fb6e6'; ctx.fillRect(px + 2 + Math.floor(r() * 8), py + 4 + Math.floor(r() * 8), 4, 1);
    } else {
      speckle(ctx, px, py, T, T, g, [shade(g, 0.12), shade(g, -0.12)], 14, r);
      if (r() < 0.25) { ctx.fillStyle = shade(g, -0.2); ctx.fillRect(px + Math.floor(r() * 13), py + Math.floor(r() * 13), 1, 2); }
      if (ch === ',') ['#e8d24a', '#e26a6a', '#f2f2f2', '#b48ee0'].forEach((col) => { ctx.fillStyle = col; ctx.fillRect(px + Math.floor(r() * 14), py + Math.floor(r() * 14), 2, 2); });
    }
  }
  // soft edges where water meets land
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] === 'w') {
    ctx.fillStyle = '#d9c79a';
    if (grid[y - 1]?.[x] !== 'w') ctx.fillRect(x * T, y * T, T, 2);
    if (grid[y + 1]?.[x] !== 'w') ctx.fillRect(x * T, y * T + 14, T, 2);
    if (grid[y][x - 1] !== 'w') ctx.fillRect(x * T, y * T, 2, T);
    if (grid[y][x + 1] !== 'w') ctx.fillRect(x * T + 14, y * T, 2, T);
  }
  return c;
}

export function treeCanvas(seed = 1, leaf = '#2f6b2e') {
  const [c, ctx] = canvas(24, 32);
  const r = rng(seed);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(4, 28, 16, 3);
  ctx.fillStyle = OUT; ctx.fillRect(9, 18, 6, 12);
  ctx.fillStyle = '#6b4526'; ctx.fillRect(10, 18, 4, 11);
  const blob = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2); };
  blob(1, 2, 22, 19, OUT); blob(2, 3, 20, 17, leaf); blob(4, 4, 12, 9, shade(leaf, 0.18));
  for (let i = 0; i < 30; i++) { ctx.fillStyle = r() < 0.5 ? shade(leaf, -0.2) : shade(leaf, 0.3); ctx.fillRect(3 + Math.floor(r() * 18), 4 + Math.floor(r() * 15), 1, 1); }
  return c;
}

export function houseCanvas(roof = '#9c3b2c', w = 48, sign = null) {
  const h = 52;
  const [c, ctx] = canvas(w, h);
  const p = (x, y, ww, hh, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, ww, hh); };
  p(2, h - 4, w - 4, 4, 'rgba(0,0,0,0.25)');
  // walls
  p(3, 22, w - 6, h - 25, OUT); p(4, 23, w - 8, h - 27, '#d9c8a0');
  p(4, 23, 2, h - 27, '#5a3c22'); p(w - 6, 23, 2, h - 27, '#5a3c22'); p(4, 32, w - 8, 2, '#5a3c22');
  // door
  const dx = Math.floor(w / 2) - 5;
  p(dx - 1, h - 18, 12, 15, OUT); p(dx, h - 17, 10, 14, '#6b4526'); p(dx + 7, h - 10, 2, 2, '#d4a017');
  // windows
  [[8, 25], [w - 16, 25]].forEach(([x, y]) => { p(x - 1, y - 1, 10, 8, OUT); p(x, y, 8, 6, '#f2d47a'); p(x + 3, y, 2, 6, '#5a3c22'); });
  // roof
  for (let i = 0; i < 20; i++) { const inset = Math.max(0, 10 - i); p(inset, 2 + i, w - inset * 2, 1, i % 4 === 3 ? shade(roof, -0.25) : roof); }
  p(10, 1, w - 20, 1, OUT); p(0, 22, w, 1, OUT);
  p(w - 14, 0, 6, 8, OUT); p(w - 13, 1, 4, 7, '#7d786e');
  if (sign) { p(w - 13, 34, 11, 9, OUT); p(w - 12, 35, 9, 7, '#c9a46a'); p(w - 9, 36, 3, 5, sign); }
  return c;
}

export function guildHallCanvas() {
  const w = 96, h = 72;
  const [c, ctx] = canvas(w, h);
  const p = (x, y, ww, hh, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, ww, hh); };
  p(2, h - 4, w - 4, 4, 'rgba(0,0,0,0.25)');
  p(4, 26, w - 8, h - 29, OUT); p(5, 27, w - 10, h - 31, '#a39c8c');
  for (let y = 30; y < h - 4; y += 6) for (let x = 6 + ((y / 6) % 2) * 6; x < w - 8; x += 12) p(x, y, 11, 1, '#8a8476');
  // big door
  p(w / 2 - 9, h - 26, 18, 23, OUT); p(w / 2 - 8, h - 25, 16, 22, '#5a3c22'); p(w / 2 - 1, h - 25, 2, 22, OUT);
  // banners
  [[12, 30], [w - 22, 30]].forEach(([x, y]) => { p(x - 1, y - 1, 12, 22, OUT); p(x, y, 10, 18, '#2f5fa8'); p(x + 3, y + 5, 4, 4, '#d4a017'); p(x + 4, y + 9, 2, 5, '#d4a017'); p(x, y + 18, 5, 2, '#2f5fa8'); p(x + 6, y + 18, 4, 2, '#2f5fa8'); });
  // roof
  for (let i = 0; i < 24; i++) { const inset = Math.max(0, 12 - Math.floor(i / 2)); p(inset, 2 + i, w - inset * 2, 1, i % 4 === 3 ? '#3a4a6a' : '#4b5d84'); }
  p(0, 26, w, 1, OUT);
  // sign
  p(w / 2 - 16, 8, 32, 11, OUT); p(w / 2 - 15, 9, 30, 9, '#c9a46a');
  ctx.fillStyle = '#3a2416'; ctx.font = '8px monospace'; ctx.fillText('GUILD', w / 2 - 12, 17);
  return c;
}

// Hand-authored sprite grids. Transparent pixels leave the scene visible.
const spriteInk = {"l":"#e4ffce","e":"#55ffaf","k":"#160f21","d":"#281737","p":"#503074","r":"#8754ac","g":"#e3a841","y":"#fff09c","b":"#81462d","w":"#fff0cd","a":"#ad97a0","s":"#59506a","h":"#ffc080","o":"#573129"};
function stamp(ctx, rows, colors) {
  rows.forEach((row, y) => [...row].forEach((key, x) => {
    if (key === '.') return;
    ctx.fillStyle = colors[key];
    ctx.fillRect(x, y, 1, 1);
  }));
}

const wellRows = [
  '...............yy...............',
  '..............gggg..............',
  '.............brrrrb.............',
  '...........brrhhhhrrb...........',
  '.........brrhhrrrrhhrrb.........',
  '.......brrhhrrbbbbrrhhrrb.......',
  '.....brrhhrrbboooobbrrhhrrb.....',
  '...brrhhrrbbooggggoobbrrhhrrb...',
  '.brrhhrrbbooggboobggoobbrrhhrrb.',
  'brrrrrbbooobboooooobbooobbrrrrrb',
  '..boogbbbbbbbbbbbbbbbbbbbbgoob..',
  '...ogbo........oo........obgo...',
  '...ogbo........oo........obgo...',
  '...ogbo........oo........obgo...',
  '...ogbo........oo........obgo...',
  '..bggggggggggggggggggggggggggb..',
  '...ogbo........oo........obgo...',
  '...ogbo........oo........obgo...',
  '...ogbo........oo........obgo...',
  '...ogbo...aaaaaaaaaaaa...obgo...',
  '...ogboaaawwwwwwwwwwwwaaaobgo...',
  '...aaaawwwkkkkkkkkkkkkwwwaaaa...',
  '..awwwkkkppppprrrrpppppkkkwwwa..',
  '.akkppprrrhhhhhhhhhhhhrrrpppkka.',
  '.awwaaaaaaaaaaaaaaaaaaaaaaaawwa.',
  '.aaakwwwwkaaakwwwwkaaakwwwwkaaa.',
  '..sskassskaaskaaaaksaaksssakss..',
  '..ssssssssssssssssssssssssssss..',
  '..aakaasssskaaakkaaakssssaakaa..',
  '..sskssaaaaksassssaskaaaasskss..',
  '...ssssssssssssssssssssssssss...',
  '.....kkkkkkkkkkkkkkkkkkkkkk.....',
];
export function wellCanvas(cursed) {
  const [c, ctx] = canvas(32, 34);
  const water = cursed ? '#ca7bff' : '#7ff0db';
  ctx.translate(0, 2);
  stamp(ctx, wellRows, { ...spriteInk, r: '#a44132', h: '#eb8350', p: water });
  ctx.fillStyle = water;
  ctx.fillRect(10, 23, 12, 1);
  ctx.fillStyle = cursed ? '#f5ceff' : '#efffff';
  ctx.fillRect(12, 23, 4, 1);
  return c;
}

export function blightCrystal() {
  const [c, ctx] = canvas(12, 16);
  const p = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  p(4, 1, 4, 14, OUT); p(2, 6, 8, 9, OUT); p(5, 2, 2, 12, '#9b4dff'); p(3, 7, 2, 7, '#6a2bbf'); p(7, 7, 2, 7, '#7b3be0'); p(5, 3, 1, 4, '#e2c6ff');
  return c;
}

export function boardCanvas() {
  const [c, ctx] = canvas(20, 22);
  const p = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  p(3, 8, 3, 14, OUT); p(14, 8, 3, 14, OUT); p(4, 8, 1, 13, '#6b4526'); p(15, 8, 1, 13, '#6b4526');
  p(0, 1, 20, 12, OUT); p(1, 2, 18, 10, '#8a5a32'); p(3, 3, 6, 7, '#efe3c4'); p(11, 4, 6, 6, '#efe3c4'); p(4, 5, 4, 1, '#888'); p(12, 6, 4, 1, '#888');
  return c;
}

export function signCanvas() {
  const [c, ctx] = canvas(18, 20);
  const p = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  p(7, 6, 4, 14, OUT); p(8, 6, 2, 13, '#6b4526');
  p(1, 1, 16, 8, OUT); p(2, 2, 13, 6, '#c9a46a'); p(15, 3, 2, 4, '#c9a46a');
  p(4, 4, 8, 1, '#5a3c22');
  return c;
}

export function fenceCanvas() {
  const [c, ctx] = canvas(16, 12);
  const p = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  p(0, 3, 16, 3, OUT); p(0, 4, 16, 1, '#8a5a32'); p(0, 7, 16, 3, OUT); p(0, 8, 16, 1, '#8a5a32');
  p(1, 0, 4, 12, OUT); p(2, 1, 2, 10, '#a06a3a'); p(11, 0, 4, 12, OUT); p(12, 1, 2, 10, '#a06a3a');
  return c;
}

// ---------- The Hollow King (40x40) ----------
const kingRows = [
  '...................ll...................',
  '............y......gg......y............',
  '............yg..y..gg..y..gy............',
  '............yg..g.gggg.g..gy............',
  '............ggggyggeeggygggg............',
  '.............bygggellegggyb.............',
  '.............ggbbggggggbbgg.............',
  '............pdbwwwwwwwwwwbdp............',
  '...........pddawwwwwwwwwwaddp...........',
  '..........ppdkaawwwwwwwwaakdpp..........',
  '.........pppdkakkkawwakkkakdppp.........',
  '........pprpdkkelekkkkelekkdprpp........',
  '.....y..prrppkaeeekkkkeeeakpprrp..y.....',
  '.....gyprrpddkwaaawkkwaaawkddprrpyg.....',
  '......ggppdddkkaawwwwwwaakkdddppgg......',
  '.....ppgyyddpdkakwkwwkwkakdpddyygpp.....',
  '....prrpbgggddkaaaaaaaaaakddgggbprrp....',
  '...prrpppdbygggkkkkkkkkkkgggybdppprrp...',
  '..prpppdddddbgggyggggggygggbdddddppprp..',
  '..pdddbbbbdpppdbgygllgygbdpppdbbbbdddp..',
  '..bbggggggbdrpppbggeeggbppprdbggggggbb..',
  '..gpppppppgdrppppbggggbpppprdgpppppppg..',
  '..ppdddddppdrpdpppbggbpppdprdppdddddpp..',
  '...ddkaakkpdrpddppbggbppddprdpkkaakdd...',
  '....kwawwkddppddppbggbppddppddkwwawk....',
  '...kwwawwkddppddppbggbppddppddkwwawwk...',
  '...kakakakdprpddppbggbppddprpdkakakak...',
  '......kkkdprrpdppdbggbdppdprrpdkkk......',
  '........dprpppdppdbggbdppdppprpd........',
  '.......dprpppddppdbggbdppddppprpd.......',
  '......dprppdpddppdbggbdppddpdpprpd......',
  '.....dprppdpdddppdbggbdppdddpdpprpd.....',
  '....dprppddpddpppdbggbdpppddpddpprpd....',
  '...dprppddppddppdbggggbdppddppddpprpd...',
  '..dprppddppddppdbggddggbdppddppddpprpd..',
  '.dprpddpppddppdbggddddggbdppddpppddprpd.',
  '.ppdddpppddppdbggddppddggbdppddpppdddpp.',
  '.pd..ppdd.ppdbgd..pppp..dgbdpp.ddpp..dp.',
  '.d...pd...pdbd....pddp....dbdp...dp...d.',
  '.....d....pd.......dd.......dp....d.....',
];
export const phaseLights = [0x55ffaf, 0xcb81ff, 0xff6655];
export function bossCanvas(frame = 0, phase = 1) {
  const [c, ctx] = canvas(40, 40);
  const i = phase - 1;
  stamp(ctx, kingRows, {
    ...spriteInk, e: '#' + phaseLights[i].toString(16),
    l: frame ? '#ffffff' : spriteInk.l,
    p: ['#503074', '#703eb0', '#872941'][i],
    r: ['#8754ac', '#c180ff', '#ed6347'][i],
  });
  return c;
}

// ---------- Parchment world map ----------
export function parchmentMap(w, h, towns, roads) {
  const [c, ctx] = canvas(w, h);
  const r = rng(7);
  ctx.fillStyle = '#e8d5a6'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 6000; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(120,90,40,0.06)' : 'rgba(255,255,255,0.08)'; ctx.fillRect(Math.floor(r() * w), Math.floor(r() * h), 2, 2); }
  // sea along west + south coast
  ctx.fillStyle = '#9fb7b0';
  for (let y = 0; y < h; y += 2) { const edge = 40 + Math.sin(y / 17) * 12 + Math.sin(y / 5) * 3; ctx.fillRect(0, y, edge, 2); }
  for (let x = 0; x < w; x += 2) { const edge = h - 26 - Math.sin(x / 23) * 8 - Math.sin(x / 7) * 2; if (x > 380) ctx.fillRect(x, edge, 2, h - edge); }
  ctx.strokeStyle = 'rgba(60,80,80,0.5)';
  for (let i = 0; i < 26; i++) { const x = 6 + r() * 30, y = r() * h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y); ctx.stroke(); }
  // mountains in the north
  const mountain = (x, y, s) => {
    ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 1.3); ctx.lineTo(x + s, y); ctx.fill();
    ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 1.3); ctx.lineTo(x + s, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - s * 1.3); ctx.lineTo(x + s * 0.3, y - s * 0.4); ctx.stroke();
  };
  [[230, 60, 14], [255, 50, 18], [285, 62, 13], [360, 70, 12], [380, 58, 16], [410, 72, 11], [330, 40, 10], [200, 50, 10], [470, 50, 12]].forEach((m) => mountain(...m));
  // forests
  const tree = (x, y) => { ctx.fillStyle = '#6f8a4a'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); ctx.strokeStyle = '#3e4f2a'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#5a4630'; ctx.fillRect(x - 0.5, y + 3, 1, 3); };
  for (let i = 0; i < 70; i++) tree(90 + r() * 110, 190 + r() * 120);
  for (let i = 0; i < 40; i++) tree(420 + r() * 80, 210 + r() * 50);
  // swamp marks
  ctx.fillStyle = '#6a7a52';
  for (let i = 0; i < 60; i++) ctx.fillRect(290 + r() * 70, 255 + r() * 40, 3, 1);
  // volcano near citadel
  ctx.fillStyle = '#6b3a2e'; ctx.beginPath(); ctx.moveTo(560, 95); ctx.lineTo(590, 30); ctx.lineTo(625, 95); ctx.fill();
  ctx.fillStyle = '#c0442b'; ctx.fillRect(585, 30, 10, 6);
  // roads
  ctx.setLineDash([4, 4]); ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 2;
  roads.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(towns[a].x, towns[a].y); ctx.quadraticCurveTo((towns[a].x + towns[b].x) / 2 + 15, (towns[a].y + towns[b].y) / 2 - 15, towns[b].x, towns[b].y); ctx.stroke(); });
  ctx.setLineDash([]);
  // compass rose
  ctx.strokeStyle = '#5a4630'; ctx.fillStyle = '#5a4630'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(70, 60, 18, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(70, 36); ctx.lineTo(74, 60); ctx.lineTo(70, 84); ctx.lineTo(66, 60); ctx.fill();
  ctx.beginPath(); ctx.moveTo(46, 60); ctx.lineTo(70, 56); ctx.lineTo(94, 60); ctx.lineTo(70, 64); ctx.fill();
  // vignette border
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,60,20,0.45)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 3; ctx.strokeRect(5, 5, w - 10, h - 10);
  return c;
}

export function townIcon(kind, locked) {
  const [c, ctx] = canvas(24, 24);
  const p = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const wall = locked ? '#8f8778' : '#c8b28a', roof = locked ? '#6d665b' : (kind === 'citadel' ? '#3b1f45' : '#9c3b2c');
  if (kind === 'citadel') {
    p(3, 6, 18, 17, OUT); p(4, 7, 16, 15, locked ? '#5a5560' : '#4a3a56');
    p(2, 2, 6, 6, OUT); p(16, 2, 6, 6, OUT); p(3, 3, 4, 5, roof); p(17, 3, 4, 5, roof);
    p(10, 14, 4, 8, OUT); p(9, 9, 6, 3, locked ? '#777' : '#39ff88');
  } else {
    p(2, 10, 20, 13, OUT); p(3, 11, 18, 11, wall);
    for (let i = 0; i < 8; i++) p(2 + i, 10 - i, 20 - i * 2, 1, roof);
    p(10, 16, 4, 6, OUT);
    p(15, 1, 4, 6, OUT); p(16, 2, 2, 4, locked ? '#777' : '#d4a017');
  }
  if (locked) { p(8, 12, 8, 7, OUT); p(9, 13, 6, 5, '#b0a89a'); p(9, 8, 6, 5, OUT); p(10, 9, 4, 3, '#b0a89a'); p(11, 14, 2, 2, OUT); }
  return c;
}

// ---------- Town landmarks (cursed = violet Blight, clean = normal) ----------
export function landmarkCanvas(kind, cursed) {
  if (kind === 'well') return wellCanvas(cursed);
  const glow = cursed ? '#9b4dff' : null;
  const S = { gate: [56, 52], vault: [44, 44], obelisk: [24, 48], mine: [48, 40], lighthouse: [28, 60], fountain: [40, 30] }[kind];
  const [c, ctx] = canvas(S[0], S[1]);
  const w = S[0], h = S[1];
  const p = (x, y, ww, hh, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, ww, hh); };
  if (cursed) p(0, h - 12, w, 12, 'rgba(140,60,200,0.35)');
  p(2, h - 3, w - 4, 3, 'rgba(0,0,0,0.25)');
  const accent = glow || '#f2d47a';
  if (kind === 'gate') {
    p(0, 6, 16, h - 8, OUT); p(1, 7, 14, h - 10, '#8e8a80'); p(w - 16, 6, 16, h - 8, OUT); p(w - 15, 7, 14, h - 10, '#8e8a80');
    for (let x = 0; x < 16; x += 5) { p(x, 2, 4, 5, OUT); p(x + 1, 3, 2, 4, '#9e9a90'); p(w - 16 + x, 2, 4, 5, OUT); p(w - 15 + x, 3, 2, 4, '#9e9a90'); }
    p(14, 14, w - 28, 8, OUT); p(15, 15, w - 30, 6, '#7d786e');
    p(16, 22, w - 32, h - 24, cursed ? '#2a1838' : '#3a2a1e');
    for (let x = 17; x < w - 16; x += 4) p(x, 22, 1, h - 24, '#5a5560');
    p(4, 16, 6, 6, accent); p(w - 10, 16, 6, 6, accent);
  } else if (kind === 'vault') {
    p(0, 0, w, h - 2, OUT); p(1, 1, w - 2, h - 4, '#6e6a62');
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(w / 2, h / 2 - 1, 17, 0, 7); ctx.fill();
    ctx.fillStyle = cursed ? '#6a5a7a' : '#c9a227'; ctx.beginPath(); ctx.arc(w / 2, h / 2 - 1, 15, 0, 7); ctx.fill();
    ctx.fillStyle = cursed ? '#4a3a56' : '#8c6d12'; ctx.beginPath(); ctx.arc(w / 2, h / 2 - 1, 7, 0, 7); ctx.fill();
    for (let a = 0; a < 6; a++) p(Math.round(w / 2 + Math.cos(a) * 11) - 1, Math.round(h / 2 - 1 + Math.sin(a) * 11) - 1, 3, 3, OUT);
    p(w / 2 - 1, h / 2 - 2, 3, 3, accent);
  } else if (kind === 'obelisk') {
    for (let y = 0; y < h - 4; y++) { const half = 4 + Math.floor(y / 8); p(w / 2 - half - 1, y + 2, half * 2 + 2, 1, OUT); p(w / 2 - half, y + 2, half * 2, 1, y % 9 === 0 ? '#9e9a90' : '#b8b2a4'); }
    p(w / 2 - 2, 0, 4, 3, OUT);
    [[12, 3], [22, 4], [32, 3]].forEach(([y, s]) => p(w / 2 - s / 2 - 0.5, y, s, s, accent));
    p(2, h - 6, w - 4, 4, OUT); p(3, h - 5, w - 6, 2, '#8e8a80');
  } else if (kind === 'mine') {
    p(4, 6, w - 8, h - 8, OUT); p(6, 8, w - 12, h - 10, cursed ? '#1a0f24' : '#141014');
    p(2, 4, 6, h - 6, OUT); p(3, 5, 4, h - 8, '#6b4526'); p(w - 8, 4, 6, h - 6, OUT); p(w - 7, 5, 4, h - 8, '#6b4526');
    p(0, 2, w, 6, OUT); p(1, 3, w - 2, 4, '#7a5030');
    p(w / 2 - 3, 14, 6, 6, accent); p(w / 2 - 6, h - 6, 12, 2, '#5a5560');
    for (let x = 8; x < w - 8; x += 6) p(x, h - 3, 4, 1, '#8a8476');
  } else if (kind === 'lighthouse') {
    for (let y = 14; y < h - 2; y++) { const half = 6 + Math.floor((y - 14) / 8); p(w / 2 - half - 1, y, half * 2 + 2, 1, OUT); p(w / 2 - half, y, half * 2, 1, Math.floor((y - 14) / 8) % 2 ? '#e8e2d0' : '#b3261e'); }
    p(w / 2 - 8, 6, 16, 9, OUT); p(w / 2 - 7, 7, 14, 7, cursed ? glow : '#ffe066');
    p(w / 2 - 9, 2, 18, 5, OUT); p(w / 2 - 8, 3, 16, 3, '#3a3340');
    p(w / 2 - 3, h - 12, 6, 10, OUT); p(w / 2 - 2, h - 11, 4, 9, '#5a3c22');
  } else if (kind === 'fountain') {
    p(0, 12, w, h - 14, OUT); p(1, 13, w - 2, h - 16, '#a8a294'); p(3, 14, w - 6, 6, cursed ? '#7b2fd0' : '#4a80c4');
    p(w / 2 - 3, 0, 6, 14, OUT); p(w / 2 - 2, 1, 4, 12, '#b8b2a4'); p(w / 2 - 1, 0, 2, 2, accent);
    p(w / 2 - 6, 4, 2, 6, cursed ? '#c58cff' : '#8fb6e6'); p(w / 2 + 4, 4, 2, 6, cursed ? '#c58cff' : '#8fb6e6');
  }
  return c;
}
