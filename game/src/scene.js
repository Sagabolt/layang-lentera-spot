// Layang & Lentera — seeded scene generator + mutation engine.
// Eight procedural themes, 24 levels, 264 programmed differences total.
// Pure module (no DOM): the same seed always builds the same scene, so the
// Daily mode is identical for everyone and tests can verify every level.

export const PANEL_W = 620;
export const PANEL_H = 560;

export const THEMES = [
  { id: 'pasar',    name: 'Pasar Apung Pagi',        icon: 'PA', stamp: 'PA',
    kinds: ['boat','crate','fruit','umbrella','lantern','fish','sign','basket','bird','pot','flag','cup'] },
  { id: 'kereta',   name: 'Stasiun Pegunungan',       icon: 'SP', stamp: 'SP',
    kinds: ['train','signal','clock','bench','sign','suitcase','lamp','flag','bird','crate','ticket','pine'] },
  { id: 'kebun',    name: 'Rumah Kaca Kebun Raya',    icon: 'RK', stamp: 'RK',
    kinds: ['flower','butterfly','pot','tree','bird','lantern','sign','basket','mushroom','bee','leaf','cup'] },
  { id: 'perpus',   name: 'Perpustakaan Ajaib',       icon: 'PB', stamp: 'PB',
    kinds: ['book','candle','globe','lantern','sign','owl','cup','key','scroll','clock','cat','star'] },
  { id: 'layang',   name: 'Festival Layang-Layang',   icon: 'LL', stamp: 'LL',
    kinds: ['kite','flag','tent','crab','shell','bucket','balloon','bird','sign','umbrella','star','fish'] },
  { id: 'malam',    name: 'Pasar Malam Kuliner',      icon: 'PM', stamp: 'PM',
    kinds: ['stall','bowl','skewer','lantern','sign','crate','cup','umbrella','flag','basket','fruit','lamp'] },
  { id: 'bengkel',  name: 'Bengkel Sepeda Kota Tua',  icon: 'BS', stamp: 'BS',
    kinds: ['bicycle','wheel','gear','sign','crate','lamp','clock','key','flag','bench','cup','ticket'] },
  { id: 'danau',    name: 'Danau Teratai Fajar',      icon: 'DT', stamp: 'DT',
    kinds: ['lotus','frog','dragonfly','boat','fish','bird','flower','lantern','basket','leaf','umbrella','sign'] },
];

// Scene coherence: every kind lives in a believable band of the 6-row
// grid (sky things fly, boats/fish/lotus sit on the water, stalls,
// benches and bicycles stand on the ground), so a panel reads as a
// place rather than a floating collage. [minRow, maxRow], rows 0..5.
export const ZONES = {
  kite: [0,2], balloon: [0,2], star: [0,2], bird: [0,3], butterfly: [0,3],
  bee: [0,3], dragonfly: [0,3], owl: [0,3], lantern: [0,4], leaf: [0,4],
  clock: [0,3], flag: [1,5], sign: [1,5], umbrella: [1,5], lamp: [1,5],
  ticket: [1,5], pine: [1,5], tree: [1,5], book: [1,5], key: [1,5],
  scroll: [1,5], gear: [1,5], crate: [2,5], fruit: [2,5], basket: [2,5],
  pot: [2,5], cup: [2,5], signal: [2,5], flower: [2,5], candle: [2,5],
  globe: [2,5], stall: [2,5], bowl: [2,5], skewer: [2,5], bicycle: [2,5],
  wheel: [2,5], train: [3,5], bench: [3,5], suitcase: [3,5],
  mushroom: [3,5], cat: [3,5], tent: [3,5], boat: [3,5], fish: [3,5],
  lotus: [3,5], frog: [3,5], bucket: [3,5], crab: [4,5], shell: [4,5],
};

// 24 levels (3 per theme), differences climb 5 -> 16. Total = 264.
export const LEVEL_DIFFS = [5, 7, 9, 7, 9, 11, 8, 10, 12, 9, 11, 13,
                            10, 12, 14, 10, 12, 14, 11, 13, 15, 12, 14, 16];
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
  vanish:  { label: 'Hilang',          icon: '○' },
  recolor: { label: 'Ganti warna',     icon: '●' },
  flip:    { label: 'Balik arah',      icon: '◐' },
  move:    { label: 'Geser',           icon: '→' },
  recount: { label: 'Jumlah berubah',  icon: '#' },
  retext:  { label: 'Teks berubah',    icon: 'T' },
  resize:  { label: 'Ukuran berubah',  icon: '+' },
  rotate:  { label: 'Putar',           icon: '↻' },
  pattern: { label: 'Pola berubah',    icon: '≡' },
  lit:     { label: 'Lampu berubah',   icon: '★' },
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
  stall: ['pattern','retext','lit'], bowl: ['pattern','recount'], skewer: ['recount','lit'],
  bicycle: ['flip','pattern'], wheel: ['rotate','pattern'], gear: ['rotate'],
  lotus: ['recount','pattern'], frog: ['flip'], dragonfly: ['flip','pattern'],
};
const TEXTS = ['KOPI','SATE','BUKU','TEH','IKAN','BUNGA','ROTI','SUSU','MADU','KUE','JAMU','ES','NASI','GULA','LADA','TIKET','A1','B7','07','12','3B','OK','MIE','BAKSO','SEDA','BENGKEL','BAN','REM'];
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

  // --- place objects on a jittered 6x6 grid (perspective: lower = bigger).
  // Each cell takes the least-used kind whose zone includes this row
  // (max 3 of a kind), so sky/water/ground objects stay where they
  // belong and every theme kind shows up.
  const kindOrder = shuffled(rng, theme.kinds);
  const usedKinds = {};
  const objects = [];
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      if (rng() < 0.12) continue;                       // breathing room
      const inZone = kindOrder.filter(k => {
        const z = ZONES[k] ?? [0, 5];
        return row >= z[0] && row <= z[1];
      });
      const underCap = inZone.filter(k => (usedKinds[k] ?? 0) < 3);
      const pool = underCap.length ? underCap : inZone.length ? inZone : kindOrder;
      const minUsed = Math.min(...pool.map(k => usedKinds[k] ?? 0));
      const least = pool.filter(k => (usedKinds[k] ?? 0) === minUsed);
      const kind = least[Math.floor(rng() * least.length)];
      usedKinds[kind] = (usedKinds[kind] ?? 0) + 1;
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

  // --- choose mutation targets: distinct objects, well separated.
  // Several greedy attempts (seeded shuffles) + max-min fill; keep the
  // set whose closest pair is farthest apart, so even 16-difference
  // levels stay tappable without overlap.
  const want = level.diffs;
  let targets = [], bestMinSep = -1;
  for (let attempt = 0; attempt < 48 && bestMinSep < 78; attempt++) {
    const order = shuffled(rng, objects);
    const cand = [];
    for (const minSep of [92, 84, 76, 68]) {
      for (const o of order) {
        if (cand.length >= want) break;
        if (cand.includes(o)) continue;
        if (cand.every(t => Math.hypot(t.x - o.x, t.y - o.y) >= minSep)) cand.push(o);
      }
      if (cand.length >= want) break;
    }
    while (cand.length < want) {                        // max-min fill
      let best = null, bestD = -1;
      for (const o of order) {
        if (cand.includes(o)) continue;
        const d = Math.min(...cand.map(t => Math.hypot(t.x - o.x, t.y - o.y)));
        if (d > bestD) { bestD = d; best = o; }
      }
      if (!best) break;
      cand.push(best);
    }
    let minSep = Infinity;
    for (let i = 0; i < cand.length; i++)
      for (let j = i + 1; j < cand.length; j++)
        minSep = Math.min(minSep, Math.hypot(cand[i].x - cand[j].x, cand[i].y - cand[j].y));
    if (minSep > bestMinSep) { bestMinSep = minSep; targets = cand; }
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
