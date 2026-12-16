// Layang & Lentera — seeded scene generator + mutation engine.
// Five procedural themes, 15 levels, 147 programmed differences total.
// Pure module (no DOM): the same seed always builds the same scene, so the
// Daily mode is identical for everyone and tests can verify every level.

export const PANEL_W = 620;
export const PANEL_H = 560;

export const THEMES = [
  { id: 'pasar',    name: 'Pasar Apung Pagi',        icon: '🛶', stamp: '🛶',
    kinds: ['boat','crate','fruit','umbrella','lantern','fish','sign','basket','bird','pot','flag','cup'] },
  { id: 'kereta',   name: 'Stasiun Pegunungan',       icon: '🚂', stamp: '🚂',
    kinds: ['train','signal','clock','bench','sign','suitcase','lamp','flag','bird','crate','ticket','pine'] },
  { id: 'kebun',    name: 'Rumah Kaca Kebun Raya',    icon: '🌿', stamp: '🦋',
    kinds: ['flower','butterfly','pot','tree','bird','lantern','sign','basket','mushroom','bee','leaf','cup'] },
  { id: 'perpus',   name: 'Perpustakaan Ajaib',       icon: '📚', stamp: '🕯️',
    kinds: ['book','candle','globe','lantern','sign','owl','cup','key','scroll','clock','cat','star'] },
  { id: 'layang',   name: 'Festival Layang-Layang',   icon: '🪁', stamp: '🪁',
    kinds: ['kite','flag','tent','crab','shell','bucket','balloon','bird','sign','umbrella','star','fish'] },
];

// 15 levels (3 per theme), differences climb 5 -> 14. Total = 147.
export const LEVEL_DIFFS = [5, 6, 7, 7, 8, 9, 9, 10, 11, 11, 12, 13, 12, 13, 14];
export const TOTAL_DIFFS = LEVEL_DIFFS.reduce((a, b) => a + b, 0);
export const LEVELS = LEVEL_DIFFS.map((diffs, i) => ({
  index: i,
  theme: Math.floor(i / 3),
  diffs,
  time: 75 + diffs * 14,          // seconds on the clock
  slack: Math.max(30, 52 - i),    // tap tolerance radius, shrinks per level
  hints: 3,
}));

export const MUTATIONS = {
  vanish:  { label: 'Hilang',          icon: '👻' },
  recolor: { label: 'Ganti warna',     icon: '🎨' },
  flip:    { label: 'Balik arah',      icon: '🔄' },
  move:    { label: 'Geser',           icon: '↔️' },
  recount: { label: 'Jumlah berubah',  icon: '🔢' },
  retext:  { label: 'Teks berubah',    icon: '✏️' },
  resize:  { label: 'Ukuran berubah',  icon: '📏' },
  rotate:  { label: 'Putar',           icon: '🌀' },
  pattern: { label: 'Pola berubah',    icon: '🧩' },
  lit:     { label: 'Lampu berubah',   icon: '💡' },
};

// Which mutation types each kind can visibly carry (besides the universal
// vanish / recolor / move / resize).
const EXTRA = {
  boat: ['flip','pattern'], crate: ['retext','recount'], fruit: ['recount'],
  umbrella: ['pattern','rotate'], lantern: ['lit','recount'], fish: ['flip','recount'],
  sign: ['retext','flip','rotate'], basket: ['recount','pattern'], bird: ['flip'],
  pot: ['pattern','recount'], flag: ['flip','pattern','rotate'], cup: ['pattern','recount'],
  train: ['flip','retext'], signal: ['lit'], clock: ['retext'], bench: ['pattern'],
  suitcase: ['pattern','retext'], lamp: ['lit'], ticket: ['retext','rotate'], pine: ['recount'],
  flower: ['recount'], butterfly: ['flip','pattern'], tree: ['recount'], mushroom: ['recount','pattern'],
  bee: ['flip'], leaf: ['flip','rotate'], book: ['retext','recount','rotate'], candle: ['lit','recount'],
  globe: ['rotate'], owl: ['flip'], key: ['rotate','flip'], scroll: ['retext','rotate'],
  cat: ['flip'], star: ['rotate','lit'], kite: ['flip','pattern','rotate'], tent: ['pattern','flip'],
  crab: ['flip'], shell: ['recount','pattern'], bucket: ['pattern','recount'], balloon: ['pattern'],
};
const TEXTS = ['KOPI','SATE','BUKU','TEH','IKAN','BUNGA','ROTI','SUSU','MADU','KUE','JAMU','ES','NASI','GULA','LADA','TIKET','A1','B7','07','12','3B','OK'];
export const PALETTE = ['#e07a5f','#f2cc8f','#81b29a','#3d7ea6','#e63946','#f4a261','#2a9d8f','#9b5de5','#f15bb5','#00bbf9','#fee440','#606c38'];

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function shuffled(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Build one scene: left objects, right objects (mutated copy) and the
 * difference list. Deterministic in (seed, levelIndex).
 */
export function buildScene(seed, levelIndex) {
  const level = LEVELS[levelIndex];
  const theme = THEMES[level.theme];
  const rng = mulberry32((seed ^ Math.imul(levelIndex + 1, 0x9e3779b1)) >>> 0);

  // --- place objects on a jittered 6x6 grid (perspective: lower = bigger)
  const kinds = shuffled(rng, [...theme.kinds, ...theme.kinds, ...theme.kinds]);
  const objects = [];
  let ki = 0;
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      if (rng() < 0.12) continue;                       // breathing room
      const kind = kinds[ki++ % kinds.length];
      const x = 58 + col * 101 + (rng() - 0.5) * 34;
      const y = 66 + row * 88 + (rng() - 0.5) * 26;
      objects.push({
        id: objects.length, kind, x, y,
        s: (0.72 + row * 0.11) * (0.9 + rng() * 0.25),
        c: Math.floor(rng() * PALETTE.length),
        flip: rng() < 0.5 ? 1 : -1,
        rot: (rng() - 0.5) * 0.14,
        count: 3 + Math.floor(rng() * 4),               // 3..6 countable items
        text: TEXTS[Math.floor(rng() * TEXTS.length)],
        pat: Math.floor(rng() * 3),                     // 0 plain 1 stripes 2 dots
        lit: rng() < 0.65,
        v: rng(),                                       // per-object draw variation
      });
    }
  }

  // --- choose mutation targets: distinct objects, well separated
  const want = level.diffs;
  const order = shuffled(rng, objects);
  const targets = [];
  for (const minSep of [86, 74, 62, 0]) {
    for (const o of order) {
      if (targets.length >= want) break;
      if (targets.includes(o)) continue;
      if (targets.every(t => Math.hypot(t.x - o.x, t.y - o.y) >= minSep)) targets.push(o);
    }
    if (targets.length >= want) break;
  }

  // --- apply mutations to the right-hand copy
  const right = objects.map(o => ({ ...o }));
  const diffs = [];
  const usedTypes = [];
  for (const t of targets) {
    const r = right[t.id];
    const pool = ['vanish', 'recolor', 'move', 'resize', ...(EXTRA[t.kind] ?? [])];
    // favour mutation types not used yet in this scene (variety!)
    const fresh = pool.filter(p => !usedTypes.includes(p));
    const type = (fresh.length && rng() < 0.8)
      ? fresh[Math.floor(rng() * fresh.length)]
      : pool[Math.floor(rng() * pool.length)];
    usedTypes.push(type);
    let cx = t.x, cy = t.y;
    switch (type) {
      case 'vanish': r.hidden = true; break;
      case 'recolor': r.c = (t.c + 3 + Math.floor(rng() * 6)) % PALETTE.length; break;
      case 'flip': r.flip = -t.flip; break;
      case 'move': {
        const dx = (rng() < 0.5 ? -1 : 1) * (30 + rng() * 14);
        const dy = (rng() - 0.5) * 30;
        r.x = Math.min(PANEL_W - 34, Math.max(34, t.x + dx));
        r.y = Math.min(PANEL_H - 34, Math.max(34, t.y + dy));
        cx = (t.x + r.x) / 2; cy = (t.y + r.y) / 2;
        break;
      }
      case 'recount': r.count = t.count + (rng() < 0.5 ? -2 : 2); if (r.count < 1) r.count = t.count + 2; break;
      case 'retext': {
        let nt = TEXTS[Math.floor(rng() * TEXTS.length)];
        if (nt === t.text) nt = TEXTS[(TEXTS.indexOf(nt) + 5) % TEXTS.length];
        r.text = nt; break;
      }
      case 'resize': r.s = t.s * (rng() < 0.5 ? 1.42 : 0.66); break;
      case 'rotate': r.rot = t.rot + (rng() < 0.5 ? -1 : 1) * (0.45 + rng() * 0.3); break;
      case 'pattern': r.pat = (t.pat + 1 + Math.floor(rng() * 2)) % 3; break;
      case 'lit': r.lit = !t.lit; break;
    }
    diffs.push({ x: cx, y: cy, type, label: MUTATIONS[type].label, icon: MUTATIONS[type].icon, objectId: t.id });
  }

  return { seed, levelIndex, level, theme, left: objects, right, diffs };
}
