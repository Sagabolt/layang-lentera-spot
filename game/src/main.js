// Layang & Lentera — game loop, six modes, loupe, zoom/pan, scoring,
// stamps, persistence. Vanilla JS + canvas; scenes come from scene.js,
// painting from render.js. Static and offline: zero network requests.
import { PANEL_W, PANEL_H, THEMES, LEVELS, buildScene, hashSeed } from './scene.js';
import { drawPanel } from './render.js';
import { setSound, soundOn, sfx } from './audio.js';

const GAP = 24;
const BOARD_W = PANEL_W * 2 + GAP;   // 1264
const BOARD_H = PANEL_H;             // 560
const $ = id => document.getElementById(id);
const canvas = $('board');
const g = canvas.getContext('2d');
const sceneCanvas = document.createElement('canvas');
sceneCanvas.width = BOARD_W; sceneCanvas.height = BOARD_H;
const sg = sceneCanvas.getContext('2d');
const params = new URLSearchParams(location.search);

// ------------------------------------------------------------------ storage
const store = {
  load() {
    try { return JSON.parse(localStorage.getItem('layang-lentera') ?? '{}'); }
    catch { return {}; }
  },
  save() { try { localStorage.setItem('layang-lentera', JSON.stringify(progress)); } catch { /* private mode */ } },
};
const progress = Object.assign(
  { stars: {}, stamps: [], best: {}, contrast: false, sound: false, seenTutorial: false },
  store.load(),
);

// -------------------------------------------------------------------- state
const S = {
  mode: 'gallery',            // gallery | daily | blitz | mirror | zen | versus
  levelIndex: 0,
  seed: 1,
  scene: null,
  found: new Set(),           // differences claimed by the player
  aiFound: new Set(),         // versus: differences claimed by the AI
  aiScore: 0, aiTimer: 3,     // versus: AI score + seconds to its next find
  score: 0, streak: 0, bestStreak: 0, wrong: 0, hintsUsed: 0, hintsLeft: 3,
  timeLeft: 0, timeTotal: 1, elapsed: 0,
  state: 'playing',           // playing | paused | won | lost | menu
  chain: 0,                   // blitz scenes cleared
  loupe: false, pointer: null,
  zoom: 1, panX: 0, panY: 0,
  marks: [],                  // transient wrong-tap X / hint rings {x,y,kind,until}
  labels: [],                 // floating find labels {x,y,text,until}
  crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, show: false },
  t: 0,
};

function dailySeed() {
  const d = new Date();
  return hashSeed(`layang-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`);
}
function dailyLevel() {
  const d = new Date();
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d - start) / 86400000) % LEVELS.length;
}

function startLevel(mode, levelIndex, seed) {
  S.mode = mode;
  S.levelIndex = levelIndex;
  S.seed = seed;
  S.scene = buildScene(seed, levelIndex);
  S.found = new Set();
  S.aiFound = new Set(); S.aiScore = 0;
  S.aiTimer = 2.6 + Math.random() * 1.6;   // AI's first find comes soon
  S.streak = 0; S.wrong = 0; S.hintsUsed = 0;
  S.hintsLeft = mode === 'zen' ? 99 : S.scene.level.hints;
  S.elapsed = 0;
  S.marks = []; S.labels = [];
  S.zoom = 1; S.panX = 0; S.panY = 0;
  if (mode !== 'blitz') { S.score = 0; S.chain = 0; S.bestStreak = 0; }
  S.timeTotal = mode === 'blitz' ? 60 : S.scene.level.time;
  if (mode !== 'blitz') S.timeLeft = S.timeTotal;
  else if (S.chain === 0 && S.score === 0) S.timeLeft = 60;
  S.state = 'playing';
  hideOverlay();
  syncHud(); syncLevels(); syncModeButtons(); publishState();
}

// ---------------------------------------------------------------------- HUD
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function syncHud() {
  const sc = S.scene;
  if (!sc) return;
  const modeName = { gallery: 'Gallery', daily: 'Harian', blitz: `Blitz · rantai ${S.chain}`, mirror: 'Mirror', zen: 'Zen', versus: 'Versus AI' }[S.mode];
  $('hud-level').textContent = `[${sc.theme.icon}] ${sc.theme.name} · Lv ${S.levelIndex + 1} · ${modeName}`;
  $('hud-found').textContent = S.mode === 'versus'
    ? `Kamu ${S.found.size} · sisa ${sc.diffs.length - S.found.size - S.aiFound.size}`
    : `${S.found.size}/${sc.diffs.length} ketemu · sisa ${sc.diffs.length - S.found.size}`;
  $('hud-score').textContent = S.score;
  const vs = $('hud-versus');
  vs.style.display = S.mode === 'versus' ? '' : 'none';
  if (S.mode === 'versus') vs.innerHTML = `AI <b>${S.aiFound.size}</b> · ${S.aiScore} poin`;
  $('hud-streak').textContent = S.streak >= 2 ? `Streak ×${S.streak}` : '';
  const timeEl = $('hud-time');
  timeEl.textContent = S.mode === 'zen' ? fmtTime(S.elapsed) : fmtTime(S.timeLeft);
  timeEl.classList.toggle('danger', S.mode !== 'zen' && S.timeLeft <= 10 && S.state === 'playing');
  $('timebar').style.width = S.mode === 'zen' ? '100%'
    : `${Math.max(0, Math.min(100, (S.timeLeft / S.timeTotal) * 100))}%`;
  $('hud-stamps').textContent = THEMES.map((th, i) => progress.stamps.includes(i) ? th.stamp : '··').join(' ');
  $('hud-best').textContent = progress.best[S.mode] ?? 0;
  $('hud-hints').textContent = S.mode === 'zen' ? '∞' : `×${S.hintsLeft}`;
  $('btn-hint').disabled = S.hintsLeft <= 0 || S.state !== 'playing';
  $('btn-loupe').classList.toggle('active', S.loupe);
  $('btn-pause').textContent = S.state === 'paused' ? '▶ Lanjut' : '❚❚ Jeda';
}
function syncModeButtons() {
  for (const m of ['gallery', 'daily', 'blitz', 'mirror', 'zen', 'versus'])
    $(`btn-${m}`).classList.toggle('active', S.mode === m);
}
function syncLevels() {
  const wrap = $('levels');
  wrap.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const th = THEMES[lv.theme];
    const stars = progress.stars[i] ?? 0;
    const b = document.createElement('button');
    b.className = 'level' + (i === S.levelIndex && S.mode === 'gallery' ? ' active' : '');
    b.innerHTML = `[${th.icon}] Level ${i + 1} <span class="lv-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>` +
      `<small>${th.name} · ${lv.diffs} perbedaan · ${fmtTime(lv.time)}</small>`;
    b.onclick = () => { sfx.click(); startLevel('gallery', i, (Math.random() * 1e9) | 0); };
    wrap.appendChild(b);
  });
}
let toastTimer = 0;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1700);
}
function publishState() {
  $('spot-state').textContent = JSON.stringify({
    mode: S.mode, theme: S.scene?.theme.id, level: S.levelIndex,
    found: S.found.size, aiFound: S.aiFound.size, aiScore: S.aiScore,
    total: S.scene?.diffs.length ?? 0,
    score: S.score, state: S.state, chain: S.chain,
    timeLeft: Math.round(S.timeLeft), wrong: S.wrong, hintsLeft: S.hintsLeft,
    stamps: progress.stamps, best: progress.best,
    diffs: (S.scene?.diffs ?? []).map((d, i) => ({ x: Math.round(d.x), y: Math.round(d.y), type: d.type, by: S.found.has(i) ? 'player' : S.aiFound.has(i) ? 'ai' : null })),
  });
}

// ------------------------------------------------------------------ overlay
function showOverlay(html) {
  const o = $('overlay');
  o.innerHTML = `<div class="card">${html}</div>`;
  o.classList.remove('hidden');
}
function hideOverlay() { $('overlay').classList.add('hidden'); }

function showMenu() {
  S.state = 'menu';
  showOverlay(`
    <h2>★ Layang &amp; Lentera ★</h2>
    <p class="sub">Dua adegan Indonesia yang <b>hampir</b> sama — temukan semua bedanya!<br>
    8 tema prosedural · 24 level · 264 perbedaan · 10 jenis mutasi berlabel · 6 mode.</p>
    <div class="modes">
      <button class="primary" data-act="gallery">Gallery</button>
      <button data-act="daily">Harian</button>
      <button data-act="blitz">Blitz 60 dtk</button>
      <button data-act="mirror">Mirror</button>
      <button data-act="zen">Zen</button>
      <button data-act="versus">Versus AI</button>
    </div>
    <p class="sub">Ketuk titik beda di panel mana pun. Streak menaikkan skor,
    ketuk salah −5 detik, petunjuk −50 poin. Di <b>Versus</b> kamu balapan
    melawan AI pencari beda — siapa mengklaim lebih banyak, dia menang.
    Kumpulkan 8 stempel tema (PA SP RK PB LL PM BS DT) — tanpa salah
    &amp; tanpa hint = ★★★.</p>`);
  $('overlay').querySelectorAll('[data-act]').forEach(b => {
    b.onclick = () => { progress.seenTutorial = true; store.save(); launchMode(b.dataset.act); };
  });
  publishState();
}

function launchMode(mode) {
  sfx.click();
  if (mode === 'daily') startLevel('daily', dailyLevel(), dailySeed());
  else if (mode === 'blitz') { S.score = 0; S.chain = 0; S.timeLeft = 60; startLevel('blitz', 0, (Math.random() * 1e9) | 0); }
  else if (mode === 'mirror') startLevel('mirror', S.levelIndex, (Math.random() * 1e9) | 0);
  else if (mode === 'zen') startLevel('zen', S.levelIndex, (Math.random() * 1e9) | 0);
  else if (mode === 'versus') startLevel('versus', S.levelIndex, (Math.random() * 1e9) | 0);
  else startLevel('gallery', S.levelIndex, (Math.random() * 1e9) | 0);
}

function starsFor() {
  if (S.wrong === 0 && S.hintsUsed === 0) return 3;
  if (S.wrong <= 2 && S.hintsUsed <= 1) return 2;
  return 1;
}

function finishVersus() {
  const sc = S.scene;
  const mine = S.found.size, theirs = S.aiFound.size;
  const result = mine > theirs ? 'won' : mine < theirs ? 'lost' : 'draw';
  S.state = result;
  const stars = result === 'won' ? starsFor() : 0;
  const newStamp = result === 'won' && !progress.stamps.includes(sc.level.theme);
  if (newStamp) progress.stamps.push(sc.level.theme);
  if (result === 'won') progress.stars[S.levelIndex] = Math.max(progress.stars[S.levelIndex] ?? 0, stars);
  const newBest = S.score > (progress.best.versus ?? 0);
  if (newBest) progress.best.versus = S.score;
  store.save();
  if (result === 'lost') sfx.lose(); else sfx.win();
  const title = result === 'won' ? '★ Kamu menang Versus! ★'
    : result === 'draw' ? 'Seri! Sama kuat.' : 'AI menang kali ini.';
  showOverlay(`
    <h2>${title}</h2>
    ${result === 'won' ? `<div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : ''}
    <div class="big-score">Kamu ${mine} — ${theirs} AI</div>
    <p class="sub">[${sc.theme.icon}] ${sc.theme.name} · Lv ${S.levelIndex + 1} ·
    skormu ${S.score} poin · skor AI ${S.aiScore} poin · salah ${S.wrong}` +
    (newStamp ? `<br>Stempel baru: [${sc.theme.stamp}] ${sc.theme.name} (${progress.stamps.length}/8)` : '') +
    (newBest ? `<br>Rekor Versus baru!` : `<br>Terbaik Versus: ${progress.best.versus}`) + `</p>
    <div class="row">
      <button class="primary" data-act="again">Versus lagi</button>
      <button data-act="next">Level berikutnya ▶</button>
      <button data-act="menu">Menu</button>
    </div>`);
  $('overlay').querySelectorAll('[data-act]').forEach(b => {
    b.onclick = () => {
      if (b.dataset.act === 'again') launchMode('versus');
      else if (b.dataset.act === 'next') startLevel('versus', Math.min(LEVELS.length - 1, S.levelIndex + 1), (Math.random() * 1e9) | 0);
      else showMenu();
    };
  });
  syncHud(); syncLevels(); publishState();
}

// The AI rival: claims one remaining difference at a time. Its interval
// shrinks on higher levels and as the scene empties, so late-game races
// get tense. AI finds ring orange and are locked for the player.
function aiInterval() {
  const claimed = S.found.size + S.aiFound.size;
  const base = Math.max(2.0, 6.4 - S.levelIndex * 0.17);
  const accel = 1 - (claimed / Math.max(1, S.scene.diffs.length)) * 0.35;
  return base * accel * (0.65 + Math.random() * 0.8);
}
function aiFind() {
  const remaining = S.scene.diffs.map((d, i) => i)
    .filter(i => !S.found.has(i) && !S.aiFound.has(i));
  if (!remaining.length) return;
  const i = remaining[Math.floor(Math.random() * remaining.length)];
  const d = S.scene.diffs[i];
  S.aiFound.add(i);
  S.aiScore += 100;
  S.labels.push({ x: d.x, y: d.y, text: `AI: ${d.label}`, until: S.t + 1.5, col: '#ffb37a' });
  toast(`AI menemukan: ${d.label}! Kamu ${S.found.size} — AI ${S.aiFound.size}`);
  sfx.ai();
  if (S.found.size + S.aiFound.size >= S.scene.diffs.length) { syncHud(); publishState(); finishVersus(); return; }
  syncHud(); publishState();
}

function finishLevel() {
  const sc = S.scene;
  if (S.mode === 'versus') return finishVersus();
  if (S.mode === 'blitz') {
    S.chain++;
    S.score += 150;
    toast(`Blitz: adegan bersih! Rantai ${S.chain} · +150`);
    sfx.win();
    const next = Math.min(LEVELS.length - 1, S.chain + 2);
    const keepTime = S.timeLeft, keepScore = S.score, keepChain = S.chain, keepStreak = S.bestStreak;
    startLevel('blitz', next, (Math.random() * 1e9) | 0);
    S.timeLeft = keepTime; S.score = keepScore; S.chain = keepChain; S.bestStreak = keepStreak;
    syncHud(); publishState();
    return;
  }
  S.state = 'won';
  const timeBonus = S.mode === 'zen' ? 0 : Math.round(S.timeLeft) * 5;
  S.score += timeBonus;
  const stars = starsFor();
  const newStamp = !progress.stamps.includes(sc.level.theme);
  if (newStamp) progress.stamps.push(sc.level.theme);
  if (S.mode === 'gallery' || S.mode === 'daily' || S.mode === 'zen' || S.mode === 'mirror')
    progress.stars[S.levelIndex] = Math.max(progress.stars[S.levelIndex] ?? 0, stars);
  const newBest = S.score > (progress.best[S.mode] ?? 0);
  if (newBest) progress.best[S.mode] = S.score;
  store.save();
  sfx.win();
  const isLast = S.levelIndex >= LEVELS.length - 1;
  showOverlay(`
    <h2>[${sc.theme.icon}] Level ${S.levelIndex + 1} selesai!</h2>
    <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
    <div class="big-score">${S.score} poin</div>
    <p class="sub">${sc.diffs.length} perbedaan ketemu · salah ${S.wrong} · hint ${S.hintsUsed}` +
    (S.mode === 'zen' ? ` · waktu ${fmtTime(S.elapsed)}` : ` · bonus waktu +${timeBonus}`) +
    `<br>Streak terbaik ×${S.bestStreak}` +
    (newStamp ? `<br>Stempel baru: [${sc.theme.stamp}] ${sc.theme.name} (${progress.stamps.length}/8)` : '') +
    (newBest ? `<br>Rekor baru mode ini!` : `<br>Terbaik: ${progress.best[S.mode]}`) + `</p>
    <div class="row">
      ${isLast ? '' : '<button class="primary" data-act="next">Level berikutnya ▶</button>'}
      <button data-act="replay">↻ Main lagi</button>
      <button data-act="share">Salin hasil</button>
      <button data-act="menu">Menu</button>
    </div>`);
  $('overlay').querySelectorAll('[data-act]').forEach(b => {
    b.onclick = () => {
      if (b.dataset.act === 'next') startLevel(S.mode === 'daily' ? 'gallery' : S.mode, S.levelIndex + 1, (Math.random() * 1e9) | 0);
      else if (b.dataset.act === 'replay') launchMode(S.mode);
      else if (b.dataset.act === 'menu') showMenu();
      else if (b.dataset.act === 'share') {
        const text = `Layang & Lentera Lv${S.levelIndex + 1} ${sc.theme.name}: ${'★'.repeat(stars)} ${S.score} poin, ${sc.diffs.length} beda ketemu!`;
        navigator.clipboard?.writeText(text).then(() => toast('Hasil tersalin!'), () => toast(text));
      }
    };
  });
  syncHud(); syncLevels(); publishState();
}

function finishBlitz() {
  S.state = 'lost';
  const newBest = S.score > (progress.best.blitz ?? 0);
  if (newBest) progress.best.blitz = S.score;
  store.save();
  sfx.lose();
  showOverlay(`
    <h2>Blitz selesai!</h2>
    <div class="big-score">${S.score} poin</div>
    <p class="sub">Rantai ${S.chain} adegan bersih · streak terbaik ×${S.bestStreak}` +
    (newBest ? '<br>Rekor Blitz baru!' : `<br>Terbaik: ${progress.best.blitz}`) + `</p>
    <div class="row">
      <button class="primary" data-act="again">Blitz lagi</button>
      <button data-act="menu">Menu</button>
    </div>`);
  $('overlay').querySelectorAll('[data-act]').forEach(b => {
    b.onclick = () => b.dataset.act === 'again' ? launchMode('blitz') : showMenu();
  });
  syncHud(); publishState();
}

function timeOut() {
  if (S.mode === 'blitz') return finishBlitz();
  if (S.mode === 'versus') return finishVersus();   // clock decides by claims
  S.state = 'lost';
  sfx.lose();
  showOverlay(`
    <h2>Waktu habis!</h2>
    <p class="sub">Ketemu ${S.found.size} dari ${S.scene.diffs.length} perbedaan di
    ${S.scene.theme.name}. Coba lagi — adegannya baru!</p>
    <div class="row">
      <button class="primary" data-act="retry">↻ Coba lagi</button>
      <button data-act="menu">Menu</button>
    </div>`);
  $('overlay').querySelectorAll('[data-act]').forEach(b => {
    b.onclick = () => b.dataset.act === 'retry' ? launchMode(S.mode) : showMenu();
  });
  syncHud(); publishState();
}

// -------------------------------------------------------------------- input
function tapPanel(px, py) {
  // px,py in panel coords (0..620, 0..560), already un-mirrored
  if (S.state !== 'playing') return;
  const slack = S.scene.level.slack;
  let best = -1, bestDist = Infinity;
  S.scene.diffs.forEach((d, i) => {
    if (S.found.has(i) || S.aiFound.has(i)) return;
    const dist = Math.hypot(d.x - px, d.y - py);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  if (best >= 0 && bestDist <= slack) {
    const d = S.scene.diffs[best];
    S.found.add(best);
    S.streak++;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    const combo = S.mode === 'blitz' ? Math.min(4, 1 + Math.floor(S.streak / 3)) : 1;
    const pts = (100 + Math.min(S.streak - 1, 10) * 10) * combo;
    S.score += pts;
    if (S.mode === 'blitz') S.timeLeft = Math.min(75, S.timeLeft + 2);
    S.labels.push({ x: d.x, y: d.y, text: `${d.icon} ${d.label} +${pts}`, until: S.t + 1.5 });
    toast(`${d.icon} ${d.label}! +${pts}${combo > 1 ? ` · combo ×${combo}` : ''}${S.mode === 'blitz' ? ' · +2 dtk' : ''}`);
    sfx.found(S.streak);
    if (S.found.size + S.aiFound.size >= S.scene.diffs.length) { syncHud(); publishState(); finishLevel(); return; }
  } else {
    S.wrong++;
    S.streak = 0;
    S.marks.push({ x: px, y: py, kind: 'wrong', until: S.t + 0.7 });
    if (S.mode !== 'zen') {
      S.timeLeft -= 5;
      toast('✗ Bukan di situ! −5 detik');
      if (S.timeLeft <= 0) { S.timeLeft = 0; syncHud(); publishState(); timeOut(); return; }
    } else toast('✗ Bukan di situ — santai, coba lagi');
    sfx.wrong();
  }
  syncHud(); publishState();
}

function useHint() {
  if (S.state !== 'playing' || S.hintsLeft <= 0) return;
  const remaining = S.scene.diffs.map((d, i) => i).filter(i => !S.found.has(i) && !S.aiFound.has(i));
  if (!remaining.length) return;
  const i = remaining[Math.floor(Math.random() * remaining.length)];
  const d = S.scene.diffs[i];
  S.hintsLeft--; S.hintsUsed++;
  if (S.mode !== 'zen') S.score = Math.max(0, S.score - 50);
  S.marks.push({ x: d.x, y: d.y, kind: 'hint', until: S.t + 1.6 });
  toast(`Petunjuk: cari yang “${d.label}”`);
  sfx.hint();
  syncHud(); publishState();
}

// canvas sizing + coordinate mapping
function resize() {
  const w = canvas.clientWidth || BOARD_W;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(w * (BOARD_H / BOARD_W) * dpr);
  canvas.style.height = `${w * (BOARD_H / BOARD_W)}px`;
}
window.addEventListener('resize', resize);

function viewScale() { return canvas.width / BOARD_W; }
function toBoard(e) {
  const rect = canvas.getBoundingClientRect();
  const cx = (e.clientX - rect.left) / rect.width * BOARD_W;
  const cy = (e.clientY - rect.top) / rect.height * BOARD_H;
  return { x: (cx - S.panX) / S.zoom, y: (cy - S.panY) / S.zoom, cx, cy };
}
function boardToPanel(bx, by) {
  if (bx < PANEL_W) return { x: bx, y: by, side: 0 };
  if (bx > PANEL_W + GAP) {
    let x = bx - PANEL_W - GAP;
    if (S.mode === 'mirror') x = PANEL_W - x;
    return { x, y: by, side: 1 };
  }
  return null;
}

const pointers = new Map();
let downAt = null, pinchDist = 0;
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
  }
  downAt = { x: e.clientX, y: e.clientY, panX: S.panX, panY: S.panY, moved: false };
});
canvas.addEventListener('pointermove', e => {
  const b = toBoard(e);
  S.pointer = b;
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    const [a, c] = [...pointers.values()];
    const d = Math.hypot(a.x - c.x, a.y - c.y);
    if (pinchDist > 0) setZoom(S.zoom * d / pinchDist, BOARD_W / 2, BOARD_H / 2);
    pinchDist = d;
    if (downAt) downAt.moved = true;
    return;
  }
  if (downAt && S.zoom > 1) {
    const rect = canvas.getBoundingClientRect();
    const dx = (e.clientX - downAt.x) / rect.width * BOARD_W;
    const dy = (e.clientY - downAt.y) / rect.height * BOARD_H;
    if (Math.hypot(dx, dy) > 6) downAt.moved = true;
    if (downAt.moved) { S.panX = downAt.panX + dx; S.panY = downAt.panY + dy; clampPan(); }
  }
});
canvas.addEventListener('pointerup', e => {
  pointers.delete(e.pointerId);
  if (downAt && !downAt.moved && S.state === 'playing') {
    const b = toBoard(e);
    const p = boardToPanel(b.x, b.y);
    if (p && p.y >= 0 && p.y <= PANEL_H) tapPanel(p.x, p.y);
  }
  downAt = null;
});
canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); downAt = null; });
canvas.addEventListener('pointerleave', () => { S.pointer = null; });
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const b = toBoard(e);
  setZoom(S.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), b.cx, b.cy);
}, { passive: false });

function setZoom(z, cx, cy) {
  const nz = Math.max(1, Math.min(3, z));
  S.panX = cx - (cx - S.panX) * (nz / S.zoom);
  S.panY = cy - (cy - S.panY) * (nz / S.zoom);
  S.zoom = nz;
  clampPan();
}
function clampPan() {
  S.panX = Math.max(BOARD_W - BOARD_W * S.zoom, Math.min(0, S.panX));
  S.panY = Math.max(BOARD_H - BOARD_H * S.zoom, Math.min(0, S.panY));
}

canvas.addEventListener('keydown', e => {
  const step = e.shiftKey ? 26 : 12;
  const ch = S.crosshair;
  if (e.key.startsWith('Arrow')) {
    ch.show = true;
    if (e.key === 'ArrowLeft') ch.x = Math.max(0, ch.x - step);
    if (e.key === 'ArrowRight') ch.x = Math.min(PANEL_W, ch.x + step);
    if (e.key === 'ArrowUp') ch.y = Math.max(0, ch.y - step);
    if (e.key === 'ArrowDown') ch.y = Math.min(PANEL_H, ch.y + step);
    e.preventDefault();
  } else if (e.key === 'Enter' || e.key === ' ') {
    ch.show = true; tapPanel(ch.x, ch.y); e.preventDefault();
  } else if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'p' || e.key === 'P') togglePause();
  else if (e.key === 'l' || e.key === 'L') { S.loupe = !S.loupe; syncHud(); }
  else if (e.key === '+' || e.key === '=') setZoom(S.zoom * 1.25, BOARD_W / 2, BOARD_H / 2);
  else if (e.key === '-') setZoom(S.zoom / 1.25, BOARD_W / 2, BOARD_H / 2);
});

function togglePause() {
  if (S.state === 'playing') {
    S.state = 'paused';
    showOverlay(`<h2>❚❚ Jeda</h2><p class="sub">Timer berhenti. Tarik napas dulu.</p>
      <div class="row"><button class="primary" data-act="resume">▶ Lanjut</button>
      <button data-act="menu">Menu</button></div>`);
    $('overlay').querySelectorAll('[data-act]').forEach(b => {
      b.onclick = () => b.dataset.act === 'resume' ? togglePause() : showMenu();
    });
  } else if (S.state === 'paused') {
    S.state = 'playing';
    hideOverlay();
  }
  syncHud(); publishState();
}

// ------------------------------------------------------------------- buttons
$('btn-hint').onclick = useHint;
$('btn-zoom').onclick = () => setZoom(S.zoom >= 2.4 ? 1 : S.zoom * 1.5, BOARD_W / 2, BOARD_H / 2);
for (const m of ['gallery', 'daily', 'blitz', 'mirror', 'zen', 'versus'])
  $(`btn-${m}`).onclick = () => launchMode(m);
$('btn-loupe').onclick = () => { S.loupe = !S.loupe; syncHud(); };
$('btn-pause').onclick = togglePause;
$('btn-restart').onclick = () => launchMode(S.mode);
$('btn-contrast').onclick = () => {
  progress.contrast = !progress.contrast;
  document.body.classList.toggle('contrast', progress.contrast);
  $('btn-contrast').classList.toggle('active', progress.contrast);
  store.save();
};
$('btn-sound').onclick = () => {
  progress.sound = !progress.sound;
  setSound(progress.sound);
  $('btn-sound').textContent = progress.sound ? 'Suara: nyala' : 'Suara: mati';
  store.save();
  if (progress.sound) sfx.click();
};

// -------------------------------------------------------------------- render
function ring(x, y, r, col, w = 4) {
  g.beginPath(); g.arc(x, y, r, 0, 7);
  g.strokeStyle = col; g.lineWidth = w; g.stroke();
  g.beginPath(); g.arc(x, y, r + 3.5, 0, 7);
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; g.stroke();
}

function render() {
  const sc = S.scene;
  if (!sc) return;
  // paint both panels to the offscreen scene canvas (loupe samples this)
  sg.clearRect(0, 0, BOARD_W, BOARD_H);
  sg.fillStyle = '#0b2436'; sg.fillRect(0, 0, BOARD_W, BOARD_H);
  drawPanel(sg, sc, sc.left, S.t, progress.contrast);
  sg.save();
  sg.translate(PANEL_W + GAP, 0);
  if (S.mode === 'mirror') { sg.translate(PANEL_W, 0); sg.scale(-1, 1); }
  drawPanel(sg, sc, sc.right, S.t, progress.contrast);
  sg.restore();
  if (S.mode === 'mirror') {
    sg.fillStyle = 'rgba(255,209,102,.92)';
    sg.font = 'bold 15px system-ui'; sg.textAlign = 'center';
    sg.fillText('◐ MIRROR', PANEL_W + GAP + PANEL_W / 2, 26);
  }

  const scale = viewScale();
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.clearRect(0, 0, BOARD_W, BOARD_H);
  g.save();
  g.translate(S.panX, S.panY);
  g.scale(S.zoom, S.zoom);
  g.drawImage(sceneCanvas, 0, 0);

  // found rings on both panels (mirror-aware): green = player,
  // orange = AI rival in Versus
  for (const [set, col] of [[S.found, '#2ed573'], [S.aiFound, '#ff8c42']]) {
    for (const i of set) {
      const d = sc.diffs[i];
      ring(d.x, d.y, 34, col);
      const rx = S.mode === 'mirror' ? PANEL_W - d.x : d.x;
      ring(PANEL_W + GAP + rx, d.y, 34, col);
    }
  }
  // transient marks
  S.marks = S.marks.filter(m => m.until > S.t);
  for (const m of S.marks) {
    for (const off of [0, PANEL_W + GAP]) {
      const mx = off === 0 ? m.x : off + (S.mode === 'mirror' ? PANEL_W - m.x : m.x);
      if (m.kind === 'wrong') {
        g.strokeStyle = '#ff4757'; g.lineWidth = 5; g.lineCap = 'round';
        g.beginPath();
        g.moveTo(mx - 13, m.y - 13); g.lineTo(mx + 13, m.y + 13);
        g.moveTo(mx + 13, m.y - 13); g.lineTo(mx - 13, m.y + 13);
        g.stroke();
      } else {
        const pulse = 30 + Math.sin(S.t * 9) * 7;
        ring(mx, m.y, pulse, '#ffd166', 4.5);
      }
    }
  }
  // floating labels
  S.labels = S.labels.filter(l => l.until > S.t);
  g.font = 'bold 19px system-ui'; g.textAlign = 'center';
  for (const l of S.labels) {
    const rise = (1.5 - (l.until - S.t)) * 26;
    g.lineWidth = 4; g.strokeStyle = 'rgba(8,40,55,.85)';
    g.strokeText(l.text, l.x, l.y - 44 - rise);
    g.fillStyle = l.col ?? '#ffe9b8';
    g.fillText(l.text, l.x, l.y - 44 - rise);
  }
  // keyboard crosshair
  if (S.crosshair.show && S.state === 'playing') {
    const { x, y } = S.crosshair;
    g.strokeStyle = '#ffd166'; g.lineWidth = 2.6;
    g.beginPath(); g.arc(x, y, 17, 0, 7); g.stroke();
    g.beginPath();
    g.moveTo(x - 25, y); g.lineTo(x - 8, y); g.moveTo(x + 8, y); g.lineTo(x + 25, y);
    g.moveTo(x, y - 25); g.lineTo(x, y - 8); g.moveTo(x, y + 8); g.lineTo(x, y + 25);
    g.stroke();
  }
  g.restore();

  // loupe: magnify the scene under the pointer (screen space)
  if (S.loupe && S.pointer && S.state === 'playing') {
    const { cx, cy } = S.pointer;
    const R = 104, Z = 2.3;
    const srcX = (cx - S.panX) / S.zoom, srcY = (cy - S.panY) / S.zoom;
    g.save();
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    g.fillStyle = '#0b2436'; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    g.drawImage(sceneCanvas,
      srcX - R / Z, srcY - R / Z, (R * 2) / Z, (R * 2) / Z,
      cx - R, cy - R, R * 2, R * 2);
    g.restore();
    g.beginPath(); g.arc(cx, cy, R, 0, 7);
    g.strokeStyle = '#ffd166'; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.arc(cx, cy, 3.4, 0, 7); g.fillStyle = '#ffd166'; g.fill();
    line2(cx + R * .72, cy + R * .72, cx + R * 1.12, cy + R * 1.12);
  }
}
function line2(x1, y1, x2, y2) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = '#8a5a33'; g.lineWidth = 11; g.lineCap = 'round'; g.stroke();
}

// ---------------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (S.state === 'playing') {
    S.t += dt;
    S.elapsed += dt;
    if (S.mode !== 'zen') {
      S.timeLeft -= dt;
      if (S.timeLeft <= 0) { S.timeLeft = 0; syncHud(); publishState(); timeOut(); }
    }
    if (S.mode === 'versus' && S.state === 'playing') {
      S.aiTimer -= dt;
      if (S.aiTimer <= 0) { aiFind(); S.aiTimer = aiInterval(); }
    }
    syncHud();
  } else if (S.state === 'menu' || S.state === 'won' || S.state === 'draw') {
    S.t += dt; // keep the backdrop alive behind cards
  }
  render();
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------------- init
document.body.classList.toggle('contrast', progress.contrast);
$('btn-contrast').classList.toggle('active', progress.contrast);
if (progress.sound) { setSound(true); $('btn-sound').textContent = 'Suara: nyala'; }

const qMode = ['gallery', 'daily', 'blitz', 'mirror', 'zen', 'versus'].includes(params.get('mode')) ? params.get('mode') : 'gallery';
const qLevel = Math.max(0, Math.min(LEVELS.length - 1, parseInt(params.get('level') ?? '0', 10) || 0));
const qSeed = params.has('seed') ? parseInt(params.get('seed'), 10) >>> 0
  : qMode === 'daily' ? dailySeed() : (Math.random() * 1e9) | 0;
resize();
startLevel(qMode, qMode === 'daily' && !params.has('level') ? dailyLevel() : qLevel, qSeed);

// screenshot / demo hooks: ?shot=menu|play|found|versus|win&loupe=1
const shot = params.get('shot');
if (params.get('loupe') === '1') {
  S.loupe = true;
  S.pointer = { x: 215, y: 205, cx: 215, cy: 205 };
  syncHud();
}
if (shot === 'menu') showMenu();
else if (shot === 'found' || shot === 'win' || shot === 'versus') {
  const total = S.scene.diffs.length;
  const n = shot === 'win' ? total : Math.ceil(total / 2);
  for (let i = 0; i < n; i++) {
    S.found.add(i);
    if (i >= n - 2) {   // label only the freshest finds; rings tell the rest
      const d = S.scene.diffs[i];
      S.labels.push({ x: d.x, y: d.y, text: `${d.icon} ${d.label} +100`, until: 1e9 });
    }
  }
  S.score = n * 110; S.streak = Math.min(n, 6); S.bestStreak = S.streak;
  if (shot === 'versus') {
    const aiN = Math.max(1, n - 2);
    for (let i = n; i < Math.min(total, n + aiN); i++) S.aiFound.add(i);
    S.aiScore = S.aiFound.size * 100;
    S.aiTimer = 1e9;   // freeze the rival for the screenshot
    const d = S.scene.diffs[n];
    if (d) S.labels.push({ x: d.x, y: d.y, text: `AI: ${d.label}`, until: 1e9, col: '#ffb37a' });
  }
  if (shot === 'win') { S.timeLeft = Math.max(S.timeLeft, 42); finishLevel(); }
  syncHud(); publishState();
} else if (!progress.seenTutorial && ![...params.keys()].length) {
  showMenu();
}
requestAnimationFrame(frame);
