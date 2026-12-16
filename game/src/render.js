// Canvas painter: eight animated procedural themes + 45 object kinds.
// Both panels are painted with the same clock `t`, so every animation
// (river flow, passing train, butterflies, floating lanterns, swaying
// kites, night-market string lights, lake mist) is pixel-identical
// left and right — only the programmed
// mutations differ. No image assets, no network.
import { PANEL_W as W, PANEL_H as H, PALETTE } from './scene.js';

const INK = 'rgba(38,28,54,.55)';
let CONTRAST = false;

function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function circ(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } }
function ell(g, x, y, rx, ry, fill) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } }
function rr(g, x, y, w, h, r, fill) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  g.strokeStyle = INK; g.lineWidth = CONTRAST ? 3 : 1.6; g.stroke();
}
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  g.strokeStyle = INK; g.lineWidth = CONTRAST ? 3 : 1.6; g.stroke();
}
function line(g, x1, y1, x2, y2, col, w = 2.5) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke();
}
function grad(g, stops) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  for (const [p, c] of stops) gr.addColorStop(p, c);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
// pattern overlay inside current clip: 0 plain, 1 stripes, 2 dots
function pattern(g, pat, col) {
  if (!pat) return;
  g.save(); g.clip(); g.fillStyle = col;
  if (pat === 1) for (let x = -46; x < 46; x += 13) g.fillRect(x, -46, 6, 92);
  else for (let x = -36; x <= 36; x += 16) for (let y = -36; y <= 36; y += 16) circ(g, x, y, 3.4, col);
  g.restore();
}
function glow(g, x, y, r, col) {
  const gr = g.createRadialGradient(x, y, 2, x, y, r);
  gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,200,80,0)');
  g.fillStyle = gr; circ(g, x, y, r, gr);
}

// ---------------------------------------------------------------- backgrounds
function bgPasar(g, t) {
  grad(g, [[0, '#ffe3b3'], [.42, '#ffb98a'], [.58, '#7fb5a8'], [1, '#3d7ea6']]);
  circ(g, 500, 92, 40, '#fff3c4'); glow(g, 500, 92, 110, 'rgba(255,220,130,.55)');
  g.fillStyle = 'rgba(90,110,140,.5)';
  g.beginPath(); g.moveTo(0, 250);
  for (let x = 0; x <= W; x += 40) g.lineTo(x, 218 + hash(x) * 46);
  g.lineTo(W, 300); g.lineTo(0, 300); g.fill();
  // river flow lines
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2.4;
  for (let i = 0; i < 16; i++) {
    const y = 318 + i * 15, off = ((t * (14 + i * 2) + i * 97) % 140) - 70;
    g.beginPath();
    for (let x = -70; x < W + 70; x += 46) g.lineTo(x + off, y + Math.sin((x + t * 40) / 38) * 2.4);
    g.stroke();
  }
  for (let i = 0; i < 7; i++) { // distant boats
    const x = 40 + i * 92 + Math.sin(t * .7 + i) * 4, y = 288 + hash(i * 3) * 22;
    tri(g, x - 22, y, x + 22, y, x + 12, y + 9, 'rgba(70,50,80,.75)');
    tri(g, x, y - 26, x, y - 2, x + 15, y - 2, 'rgba(255,240,210,.85)');
  }
}
function bgKereta(g, t) {
  grad(g, [[0, '#bfe3ff'], [.5, '#e8f4e4'], [.78, '#8fae7c'], [1, '#6b7f5e']]);
  circ(g, 86, 76, 34, '#fff7cf'); glow(g, 86, 76, 90, 'rgba(255,240,170,.5)');
  for (let i = 0; i < 4; i++) { // peaks
    const x = i * 175 - 40, h = 190 + hash(i * 7) * 90;
    tri(g, x, 330, x + 105, 330 - h, x + 215, 330, i % 2 ? '#7d93ad' : '#93a9c4');
    tri(g, x + 82, 330 - h + 44, x + 105, 330 - h, x + 128, 330 - h + 44, '#ffffff');
  }
  for (let i = 0; i < 26; i++) { // pine band
    const x = hash(i * 13) * W, y = 318 + hash(i * 29) * 60, s = .7 + hash(i) * .8;
    tri(g, x - 13 * s, y, x, y - 44 * s, x + 13 * s, y, '#3e6b4f');
    tri(g, x - 10 * s, y - 20 * s, x, y - 58 * s, x + 10 * s, y - 20 * s, '#4c7f5e');
  }
  g.fillStyle = '#9a8f7d'; g.fillRect(0, 452, W, 108);           // platform
  g.fillStyle = '#7c7261'; g.fillRect(0, 452, W, 10);
  line(g, 0, 516, W, 516, '#5b5348', 5); line(g, 0, 540, W, 540, '#5b5348', 5);
  for (let x = 8; x < W; x += 34) line(g, x, 508, x, 548, '#6e5f4c', 7);
  const tx = ((t * 55) % (W + 420)) - 210;                        // passing train
  g.save(); g.translate(tx, 402);
  rr(g, -150, 0, 300, 44, 9, '#c94f4f');
  for (let i = 0; i < 7; i++) rr(g, -138 + i * 41, 9, 30, 20, 4, '#ffe9b8');
  rr(g, -150, 40, 300, 8, 3, '#7a3030');
  for (const wx of [-118, -60, 60, 118]) circ(g, wx, 52, 11, '#333');
  g.restore();
}
function bgKebun(g, t) {
  grad(g, [[0, '#dff5e1'], [.55, '#b7e4c7'], [1, '#74c69d']]);
  circ(g, 520, 80, 36, '#fff9db'); glow(g, 520, 80, 100, 'rgba(255,250,190,.55)');
  g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 4;      // glass dome
  for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(W / 2, 560, 150 + i * 95, Math.PI, 2 * Math.PI); g.stroke(); }
  for (let i = -3; i <= 3; i++) line(g, W / 2, 30, W / 2 + i * 105, 560, 'rgba(255,255,255,.4)', 3);
  g.fillStyle = '#95d5b2'; ell(g, W / 2, 640, 430, 190, '#95d5b2');
  tri(g, 268, H, 310, 330, 352, H, '#e9d8a6');                    // path
  for (let i = 0; i < 34; i++) {                                  // flower speckles
    const x = hash(i * 17) * W, y = 400 + hash(i * 31) * 150;
    circ(g, x, y, 3.4, PALETTE[i % PALETTE.length]);
  }
  for (let i = 0; i < 5; i++) {                                   // hanging vines
    const x = 60 + i * 125, sway = Math.sin(t * 1.1 + i * 2) * 7;
    g.strokeStyle = '#40916c'; g.lineWidth = 3; g.beginPath();
    g.moveTo(x, 0); g.quadraticCurveTo(x + sway, 70, x + sway * 1.6, 128 + hash(i) * 50); g.stroke();
    for (let j = 0; j < 4; j++) ell(g, x + sway * (j / 3) + (j % 2 ? 8 : -8), 34 + j * 30, 8, 4.6, '#52b788');
  }
}
function bgPerpus(g, t) {
  grad(g, [[0, '#2b2350'], [.7, '#3a2f63'], [1, '#241c42']]);
  rr(g, 232, 26, 156, 220, 70, '#1c2a52');                        // arched window
  circ(g, 330, 92, 27, '#f6f1d3'); circ(g, 318, 84, 23, '#1c2a52');
  for (let i = 0; i < 22; i++) circ(g, 244 + hash(i * 7) * 132, 40 + hash(i * 19) * 190, 1.8, 'rgba(255,255,230,.9)');
  for (const sx of [18, 452]) {                                   // bookshelves
    rr(g, sx, 60, 150, 400, 8, '#4a3220');
    for (let shelf = 0; shelf < 5; shelf++) {
      const y = 84 + shelf * 78;
      for (let i = 0; i < 9; i++) {
        const bw = 11 + hash(shelf * 31 + i * 7 + sx) * 6;
        rr(g, sx + 10 + i * 15, y + 46 - (34 + hash(i + shelf) * 14), bw, 34 + hash(i + shelf) * 14, 2, PALETTE[(i + shelf * 3) % PALETTE.length]);
      }
      g.fillStyle = '#5d4028'; g.fillRect(sx + 4, y + 46, 142, 7);
    }
  }
  ell(g, W / 2, 592, 300, 92, '#6d2e46'); ell(g, W / 2, 592, 238, 68, '#83395a');
  for (let i = 0; i < 9; i++) {                                   // floating lanterns
    const x = 50 + hash(i * 23) * 520, y = 90 + hash(i * 41) * 330 + Math.sin(t * .8 + i * 1.7) * 9;
    glow(g, x, y, 34, 'rgba(255,190,90,.5)');
    ell(g, x, y, 9, 12, '#ffd166');
  }
}
function bgLayang(g, t) {
  grad(g, [[0, '#aee7ff'], [.46, '#d8f6ff'], [.56, '#37b6c9'], [.72, '#7fd8d2'], [1, '#ffe8b3']]);
  circ(g, 92, 78, 38, '#fff3b0'); glow(g, 92, 78, 105, 'rgba(255,240,160,.55)');
  for (let i = 0; i < 5; i++) {                                   // drifting clouds
    const x = ((hash(i * 11) * (W + 220) + t * (7 + i * 2)) % (W + 220)) - 110, y = 46 + hash(i * 5) * 110;
    ell(g, x, y, 46, 17, 'rgba(255,255,255,.92)'); ell(g, x + 30, y + 5, 34, 13, 'rgba(255,255,255,.92)');
  }
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3;       // surf
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    for (let x = 0; x <= W; x += 30) g.lineTo(x, 356 + i * 26 + Math.sin(x / 44 + t * 2 + i) * 4);
    g.stroke();
  }
  for (let i = 0; i < 6; i++) {                                   // distant kites
    const x = 60 + i * 104 + Math.sin(t * 1.3 + i * 2.2) * 13, y = 120 + hash(i * 9) * 130 + Math.cos(t + i) * 8;
    g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.6 + i) * .35);
    tri(g, 0, -17, 13, 0, 0, 20, PALETTE[i % PALETTE.length]);
    tri(g, 0, -17, -13, 0, 0, 20, PALETTE[(i + 5) % PALETTE.length]);
    g.restore();
  }
  for (let i = 0; i < 26; i++) circ(g, hash(i * 37) * W, 452 + hash(i * 43) * 100, 2.2, 'rgba(190,150,90,.55)');
}

function bgMalam(g, t) {
  grad(g, [[0, '#191238'], [.45, '#3b2058'], [.72, '#6b3050'], [1, '#2a1a30']]);
  circ(g, 536, 74, 30, '#f6f1d3'); circ(g, 524, 66, 26, '#241448');
  for (let i = 0; i < 40; i++) circ(g, hash(i * 7) * W, hash(i * 19) * 210, 1.7, 'rgba(255,255,230,.85)');
  g.fillStyle = 'rgba(24,14,44,.85)';                              // rooftops
  for (let i = 0; i < 6; i++) { const x = i * 112 - 20, h = 70 + hash(i * 13) * 60; g.fillRect(x, 300 - h, 104, h); tri(g, x - 6, 300 - h, x + 52, 262 - h, x + 110, 300 - h, 'rgba(24,14,44,.9)'); }
  for (let r2 = 0; r2 < 3; r2++) {                                 // string lights
    const y0 = 96 + r2 * 74;
    g.strokeStyle = 'rgba(20,12,36,.8)'; g.lineWidth = 2.2; g.beginPath();
    g.moveTo(-10, y0);
    g.quadraticCurveTo(W / 2, y0 + 64, W + 10, y0 - 8); g.stroke();
    for (let i = 0; i < 15; i++) {
      const u = i / 14, x = -10 + u * (W + 20);
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + 64) + u * u * (y0 - 8);
      const tw = .65 + .35 * Math.sin(t * 3 + i * 1.7 + r2 * 2);
      glow(g, x, y + 7, 17 * tw, 'rgba(255,190,90,.5)');
      circ(g, x, y + 7, 4.6, PALETTE[(i + r2 * 4) % PALETTE.length]);
    }
  }
  g.fillStyle = '#3a2438'; g.fillRect(0, 446, W, 114);             // street
  g.fillStyle = 'rgba(255,190,120,.14)'; g.fillRect(0, 446, W, 12);
  for (let i = 0; i < 22; i++) ell(g, hash(i * 29) * W, 470 + hash(i * 37) * 80, 17, 4.6, 'rgba(255,200,140,.13)');
}
function bgBengkel(g, t) {
  grad(g, [[0, '#f7d9a8'], [.42, '#f2b880'], [.7, '#c97e5a'], [1, '#8a5a44']]);
  circ(g, 92, 82, 36, '#fff0c0'); glow(g, 92, 82, 100, 'rgba(255,220,150,.55)');
  const wall = ['#b5654d', '#c98a5e', '#a85751', '#cf9a68', '#b06a52'];
  for (let i = 0; i < 5; i++) {                                    // old-town shophouses
    const x = i * 128 - 14, h = 250 + hash(i * 11) * 70;
    g.fillStyle = wall[i]; g.fillRect(x, 420 - h, 120, h);
    tri(g, x - 8, 420 - h, x + 60, 372 - h, x + 128, 420 - h, '#6e3b2e');
    for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 2; wx++) {
      const lit = hash(i * 31 + wy * 7 + wx) > .45;
      rr(g, x + 18 + wx * 52, 448 - h + wy * 62, 32, 42, 14, lit ? '#ffe3a3' : '#5d4038');
    }
    g.fillStyle = 'rgba(90,50,40,.55)'; g.fillRect(x, 404, 120, 16);
  }
  g.fillStyle = '#7d5a48'; g.fillRect(0, 420, W, 140);             // cobblestones
  g.strokeStyle = 'rgba(60,38,28,.5)'; g.lineWidth = 2.2;
  for (let r2 = 0; r2 < 5; r2++) {
    const y = 438 + r2 * 27;
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    for (let x = (r2 % 2) * 34; x < W; x += 68) line(g, x, y, x - 8, y + 27, 'rgba(60,38,28,.45)', 2.2);
  }
  for (const x of [70, 310, 550]) {                                // street lamps
    line(g, x, 430, x, 322, '#3d2c26', 5);
    glow(g, x, 312, 44, 'rgba(255,205,110,.55)');
    circ(g, x, 312, 11, '#ffe9a8');
    tri(g, x - 16, 304, x, 286, x + 16, 304, '#3d2c26');
  }
}
function bgDanau(g, t) {
  grad(g, [[0, '#ffe0c2'], [.34, '#ffc9a8'], [.48, '#8fc7bd'], [.62, '#4d9aa8'], [1, '#2c6e8a']]);
  circ(g, 310, 150, 42, '#fff3c4'); glow(g, 310, 150, 130, 'rgba(255,220,150,.6)');
  for (let i = 0; i < 4; i++) {                                    // misty ridges
    const x = i * 180 - 70, h = 120 + hash(i * 9) * 70;
    tri(g, x, 292, x + 115, 292 - h, x + 235, 292, i % 2 ? 'rgba(90,130,140,.75)' : 'rgba(110,150,155,.65)');
  }
  g.fillStyle = 'rgba(255,255,255,.34)';                           // mist bands
  for (let i = 0; i < 3; i++) ell(g, W / 2 + Math.sin(t * .3 + i * 2) * 26, 282 + i * 30, 340, 13, 'rgba(255,255,255,.30)');
  g.strokeStyle = 'rgba(255,240,200,.55)'; g.lineWidth = 3;        // sun glitter
  for (let i = 0; i < 12; i++) {
    const y = 330 + i * 18, w = 26 + hash(i * 17) * 60, x = 310 + Math.sin(t * 1.6 + i * 2.3) * 34;
    line(g, x - w / 2, y, x + w / 2, y, 'rgba(255,240,200,.5)', 3);
  }
  for (let i = 0; i < 18; i++) {                                   // lotus pads
    const x = hash(i * 23) * W, y = 356 + hash(i * 41) * 190, r = 13 + hash(i * 7) * 17;
    ell(g, x, y, r, r * .34, i % 2 ? '#3e8e6e' : '#57a773');
    if (i % 4 === 0) circ(g, x + r * .4, y - 6, 5, '#f7a8c4');
  }
  for (const sx of [8, W - 8]) for (let i = 0; i < 9; i++) {       // reeds
    const x = sx + (sx < W / 2 ? 1 : -1) * hash(i * 13) * 30, sway = Math.sin(t * 1.4 + i) * 5;
    line(g, x, H, x + sway, H - 90 - hash(i * 7) * 70, '#2d6a4f', 3.4);
    ell(g, x + sway, H - 96 - hash(i * 7) * 70, 4.6, 13, '#8a5a33');
  }
}
const BG = { pasar: bgPasar, kereta: bgKereta, kebun: bgKebun, perpus: bgPerpus, layang: bgLayang, malam: bgMalam, bengkel: bgBengkel, danau: bgDanau };

// ------------------------------------------------------------------- objects
// Drawn in local coords, roughly radius 30, origin at centre.
function drawObject(g, o, t) {
  const c = PALETTE[o.c], c2 = PALETTE[(o.c + 5) % PALETTE.length];
  const bob = Math.sin(t * 1.7 + o.v * 9) * 2.2;
  g.save();
  g.translate(o.x, o.y + (['boat', 'fish', 'kite', 'balloon', 'butterfly', 'bee', 'bird', 'lantern', 'star', 'dragonfly', 'lotus', 'frog'].includes(o.kind) ? bob : 0));
  g.rotate(o.rot); g.scale(o.flip * o.s, o.s);
  g.shadowColor = 'rgba(30,20,50,.28)'; g.shadowBlur = 5; g.shadowOffsetY = 3;
  const pat = () => pattern(g, o.pat, 'rgba(255,255,255,.55)');
  switch (o.kind) {
    case 'boat':
      tri(g, -32, 8, 34, 8, 22, 24, c); rr(g, -32, 2, 66, 9, 3, c2);
      line(g, 0, 2, 0, -34, '#6e4f2a', 3.4);
      tri(g, 2, -34, 2, 0, 26, 0, '#fff6e0'); tri(g, -2, -28, -2, 0, -19, 0, c);
      circ(g, 12, 15, 4, '#fff'); break;
    case 'crate':
      rr(g, -27, -20, 54, 42, 4, c); pat();
      line(g, -27, -6, 27, -6, INK, 2); line(g, -27, 8, 27, 8, INK, 2);
      g.fillStyle = '#fff'; g.font = 'bold 13px system-ui'; g.textAlign = 'center';
      g.save(); g.scale(o.flip, 1); g.fillText(o.text, 0, 5); g.restore(); break;
    case 'fruit': case 'flower': case 'shell': case 'mushroom': {
      rr(g, -26, 8, 52, 16, 5, '#8a5a33');
      for (let i = 0; i < o.count; i++) {
        const x = -20 + i * (40 / Math.max(1, o.count - 1 || 1)) * (o.count > 1 ? 1 : 0) + (o.count === 1 ? 20 : 0);
        const y = 2 - (i % 2) * 11;
        if (o.kind === 'fruit') { circ(g, x, y, 10, i % 2 ? c : c2); ell(g, x + 4, y - 10, 5, 3, '#52b788'); }
        else if (o.kind === 'flower') {
          line(g, x, 12, x, y + 4, '#40916c', 2.4);
          for (let p = 0; p < 5; p++) circ(g, x + Math.cos(p * 1.26) * 7, y + Math.sin(p * 1.26) * 7, 5.6, i % 2 ? c : c2);
          circ(g, x, y, 4.4, '#ffd166');
        } else if (o.kind === 'shell') {
          g.beginPath(); g.arc(x, y + 6, 11, Math.PI, 0); g.closePath();
          g.fillStyle = i % 2 ? c : '#ffe5ec'; g.fill(); g.strokeStyle = INK; g.stroke();
          for (let r2 = -2; r2 <= 2; r2++) line(g, x, y + 6, x + r2 * 5, y - 4, INK, 1.4);
        } else {
          rr(g, x - 4, y, 8, 14, 3, '#f1e3c8');
          g.beginPath(); g.arc(x, y + 2, 13, Math.PI, 0); g.closePath();
          g.fillStyle = i % 2 ? c : c2; g.fill(); g.strokeStyle = INK; g.stroke();
          circ(g, x - 5, y - 5, 2.6, '#fff'); circ(g, x + 5, y - 8, 2.2, '#fff');
        }
      } break;
    }
    case 'umbrella':
      g.beginPath(); g.arc(0, 2, 32, Math.PI, 0); g.closePath();
      g.fillStyle = c; g.fill(); pat(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      for (let i = -2; i <= 2; i++) line(g, 0, -28, i * 15, 2, 'rgba(255,255,255,.6)', 2);
      line(g, 0, 2, 0, 26, '#6e4f2a', 3.4);
      g.beginPath(); g.arc(5, 26, 5, 0, Math.PI); g.strokeStyle = '#6e4f2a'; g.stroke(); break;
    case 'lantern': case 'lamp': case 'candle': {
      if (o.lit) glow(g, 0, -2, 46, 'rgba(255,196,80,.65)');
      if (o.kind === 'lantern') {
        line(g, 0, -34, 0, -20, INK, 2.4); rr(g, -9, -22, 18, 7, 2, '#8a5a33');
        ell(g, 0, 0, 19, 24, o.lit ? '#ffd166' : '#9a93a8'); pat();
        for (const x of [-11, 0, 11]) line(g, x, -20, x, 20, 'rgba(160,90,30,.6)', 1.8);
        rr(g, -9, 20, 18, 7, 2, '#8a5a33'); line(g, 0, 27, 0, 36, '#e63946', 3);
      } else if (o.kind === 'lamp') {
        line(g, 0, 30, 0, -16, '#445', 4.4); rr(g, -12, 26, 24, 7, 3, '#445');
        tri(g, -16, -14, 0, -32, 16, -14, c);
        circ(g, 0, -6, 10, o.lit ? '#ffe9a8' : '#8d99ae');
      } else {
        for (let i = 0; i < Math.min(o.count, 4); i++) {
          const x = -18 + i * 12, h = 22 + (i % 2) * 9;
          rr(g, x - 5, 26 - h, 10, h, 3, i % 2 ? '#f6ead2' : c);
          if (o.lit) ell(g, x, 20 - h, 4, 7.5, '#ffb703');
        }
        rr(g, -27, 25, 54, 6, 3, '#8a5a33');
      } break;
    }
    case 'fish':
      ell(g, -2, 0, 26, 14, c); pat();
      tri(g, 20, 0, 36, -14, 36, 14, c2);
      circ(g, -14, -3, 3.6, '#222'); circ(g, -15, -4, 1.3, '#fff');
      g.beginPath(); g.arc(-6, 0, 12, -1, 1); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.6; g.stroke();
      tri(g, -2, -12, 8, -22, 12, -10, c2); break;
    case 'sign': case 'ticket': case 'scroll': {
      if (o.kind === 'sign') line(g, 0, 6, 0, 32, '#6e4f2a', 5);
      rr(g, -30, -22, 60, 34, 6, c); pat();
      if (o.kind === 'ticket') for (const x of [-30, 30]) circ(g, x, -5, 6, 'rgba(255,255,255,.85)');
      if (o.kind === 'scroll') { ell(g, -30, -5, 6, 17, '#e9d8a6'); ell(g, 30, -5, 6, 17, '#e9d8a6'); }
      g.fillStyle = '#fff'; g.font = 'bold 15px system-ui'; g.textAlign = 'center';
      g.shadowBlur = 0; g.save(); g.scale(o.flip, 1); g.fillText(o.text, 0, 1); g.restore();
      if (o.kind === 'sign') tri(g, 30, -16, 42, -5, 30, 6, c);
      break;
    }
    case 'basket': case 'bucket':
      tri(g, -26, -8, 26, -8, 19, 26, c); pat();
      rr(g, -28, -15, 56, 10, 4, c2);
      g.beginPath(); g.arc(0, -13, 22, Math.PI, 0); g.strokeStyle = '#6e4f2a'; g.lineWidth = 3.4; g.stroke();
      for (let i = 0; i < Math.min(o.count, 5); i++) circ(g, -16 + i * 8, -18 - (i % 2) * 6, 6.4, PALETTE[(o.c + i * 2) % 12]);
      break;
    case 'bird': case 'owl': case 'bee': case 'butterfly': {
      const flap = Math.sin(t * 9 + o.v * 12) * .55;
      if (o.kind === 'butterfly') {
        for (const s of [-1, 1]) {
          g.save(); g.scale(s * (1 - Math.abs(flap) * .45), 1);
          ell(g, 17, -9, 17, 11, c); ell(g, 15, 9, 14, 9, c2);
          circ(g, 20, -9, 4.4, '#fff'); g.restore();
        }
        ell(g, 0, 0, 4.6, 17, '#3a2f4a');
        line(g, 0, -16, -9, -27, INK, 2); line(g, 0, -16, 9, -27, INK, 2);
      } else if (o.kind === 'bee') {
        ell(g, 0, 2, 21, 15, '#ffd166');
        for (const x of [-8, 3]) { g.save(); g.beginPath(); g.ellipse(0, 2, 21, 15, 0, 0, 7); g.clip(); g.fillStyle = '#3a2f4a'; g.fillRect(x, -14, 7, 32); g.restore(); }
        ell(g, -4, -15 - Math.abs(flap) * 5, 13, 7, 'rgba(220,240,255,.85)');
        circ(g, -15, -2, 3, '#222');
      } else if (o.kind === 'owl') {
        ell(g, 0, 2, 20, 25, c); ell(g, 0, 10, 13, 16, '#f6ead2');
        tri(g, -18, -16, -8, -28, -4, -14, c); tri(g, 18, -16, 8, -28, 4, -14, c);
        circ(g, -8, -8, 7.6, '#fff'); circ(g, 8, -8, 7.6, '#fff');
        const blink = (t + o.v * 4) % 3.4 < .12 ? .15 : 1;
        ell(g, -8, -8, 3.4, 3.4 * blink, '#222'); ell(g, 8, -8, 3.4, 3.4 * blink, '#222');
        tri(g, -4, -1, 4, -1, 0, 5, '#f4a261');
      } else {
        ell(g, 0, 2, 24, 15, c);
        g.save(); g.translate(-2, -4); g.rotate(flap * .8); ell(g, -8, -8, 17, 8, c2); g.restore();
        circ(g, 19, -9, 11, c); tri(g, 28, -10, 41, -6, 28, -2, '#f4a261');
        circ(g, 22, -12, 3, '#222');
        tri(g, -22, 0, -38, -10, -34, 8, c2);
        line(g, 4, 16, 4, 26, '#8a5a33', 2.4); line(g, 12, 16, 12, 26, '#8a5a33', 2.4);
      } break;
    }
    case 'pot':
      tri(g, -20, -4, 20, -4, 14, 26, c); pat(); rr(g, -23, -13, 46, 11, 4, c2);
      for (let i = 0; i < Math.min(o.count, 5); i++) {
        const x = -14 + i * 7;
        ell(g, x, -22 - (i % 2) * 7, 6.4, 10, i % 2 ? '#52b788' : '#40916c');
      } break;
    case 'flag':
      line(g, -16, 30, -16, -32, '#6e4f2a', 3.6);
      g.beginPath(); g.moveTo(-16, -32);
      g.quadraticCurveTo(6, -38 + Math.sin(t * 5 + o.v * 8) * 4, 30, -26);
      g.quadraticCurveTo(6, -18, -16, -12); g.closePath();
      g.fillStyle = c; g.fill(); pat(); g.strokeStyle = INK; g.stroke();
      circ(g, 2, -25, 5.6, '#fff'); break;
    case 'cup':
      rr(g, -17, -14, 34, 36, 6, c); pat();
      g.beginPath(); g.arc(22, 3, 10, -1.2, 1.2); g.strokeStyle = c; g.lineWidth = 5; g.stroke();
      ell(g, 0, -14, 17, 5, '#6f4e37');
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.6;
      for (const x of [-7, 5]) { g.beginPath(); g.moveTo(x, -22); g.quadraticCurveTo(x + Math.sin(t * 3 + x) * 4, -30, x, -38); g.stroke(); }
      break;
    case 'train':
      rr(g, -34, -16, 62, 34, 7, c); rr(g, 8, -30, 24, 20, 5, c2);
      rr(g, 13, -26, 14, 12, 3, '#ffe9b8');
      rr(g, -30, -28, 11, 14, 3, '#445');
      ell(g, -24, -36 - (t * 22 + o.v * 30) % 14, 7, 5, 'rgba(255,255,255,.8)');
      g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.textAlign = 'center';
      g.save(); g.scale(o.flip, 1); g.fillText(o.text, 8 * o.flip, 4); g.restore();
      for (const x of [-22, 2, 22]) { circ(g, x, 22, 8.4, '#333'); circ(g, x, 22, 3.4, '#bbb'); }
      tri(g, 28, 18, 40, 26, 28, 26, '#f4a261'); break;
    case 'signal':
      line(g, 0, 32, 0, -8, '#445', 5);
      rr(g, -13, -36, 26, 42, 7, '#2f3542');
      circ(g, 0, -24, 8, o.lit ? '#ff4757' : '#5a3a40');
      circ(g, 0, -4, 8, o.lit ? '#3a5a44' : '#2ed573');
      if (o.lit) glow(g, 0, -24, 26, 'rgba(255,80,90,.55)'); else glow(g, 0, -4, 26, 'rgba(60,255,150,.45)');
      break;
    case 'clock':
      circ(g, 0, 0, 27, '#fff8e7'); g.beginPath(); g.arc(0, 0, 27, 0, 7);
      g.strokeStyle = c; g.lineWidth = 6; g.stroke();
      for (let i = 0; i < 12; i++) circ(g, Math.cos(i * .524) * 21, Math.sin(i * .524) * 21, 1.9, '#665');
      const mins = parseInt(o.text, 10) || 0;
      line(g, 0, 0, Math.cos(mins) * 13, Math.sin(mins) * 13, '#333', 4);
      line(g, 0, 0, Math.cos(mins * 2.7) * 19, Math.sin(mins * 2.7) * 19, '#333', 2.8);
      circ(g, 0, 0, 3.4, c); break;
    case 'bench':
      for (let i = 0; i < 3; i++) rr(g, -30, -20 + i * 11, 60, 8, 3, i % 2 ? c : c2);
      rr(g, -30, 14, 60, 9, 3, c); pat();
      line(g, -24, 23, -24, 34, '#445', 4.4); line(g, 24, 23, 24, 34, '#445', 4.4); break;
    case 'suitcase':
      rr(g, -28, -16, 56, 42, 8, c); pat();
      g.beginPath(); g.arc(0, -16, 13, Math.PI, 0); g.strokeStyle = '#6e4f2a'; g.lineWidth = 4.4; g.stroke();
      line(g, -28, 2, 28, 2, INK, 2.4);
      rr(g, -10, -7, 20, 15, 3, '#fff6e0');
      g.fillStyle = '#665'; g.font = 'bold 10px system-ui'; g.textAlign = 'center';
      g.save(); g.scale(o.flip, 1); g.fillText(o.text, 0, 4); g.restore();
      circ(g, -18, 29, 5, '#333'); circ(g, 18, 29, 5, '#333'); break;
    case 'pine':
      rr(g, -5, 16, 10, 16, 2, '#6e4f2a');
      for (let i = 0; i < Math.min(o.count, 5); i++) {
        const y = 20 - i * 13, w = 27 - i * 4.4;
        tri(g, -w, y, 0, y - 24, w, y, i % 2 ? '#40916c' : c === '#606c38' ? '#52734d' : '#2d6a4f');
      }
      circ(g, 0, -42, 4.4, '#ffd166'); break;
    case 'tree':
      rr(g, -6, 8, 12, 26, 3, '#6e4f2a');
      circ(g, 0, -16, 27, '#40916c'); circ(g, -20, -2, 18, '#52b788'); circ(g, 20, -2, 18, '#2d6a4f');
      for (let i = 0; i < o.count; i++) circ(g, -18 + hash(i * 3 + o.v) * 36, -30 + hash(i * 7 + o.v) * 34, 4.6, i % 2 ? c : c2);
      break;
    case 'leaf':
      g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(28, -6, 0, 30);
      g.quadraticCurveTo(-28, -6, 0, -30); g.closePath();
      g.fillStyle = c === '#e63946' ? '#e76f51' : '#52b788'; g.fill(); pat();
      g.strokeStyle = INK; g.stroke();
      line(g, 0, -28, 0, 34, '#2d6a4f', 2.6);
      for (let i = -2; i <= 2; i++) line(g, 0, i * 11, i % 2 ? 13 : -13, i * 11 - 8, 'rgba(45,106,79,.7)', 1.8);
      break;
    case 'book':
      for (let i = 0; i < Math.min(o.count, 4); i++) {
        const x = -24 + i * 13;
        rr(g, x, -24 + (i % 2) * 5, 12, 48 - (i % 2) * 5, 3, PALETTE[(o.c + i * 3) % 12]);
        line(g, x + 2, -14 + (i % 2) * 5, x + 10, -14 + (i % 2) * 5, 'rgba(255,255,255,.8)', 2.4);
      }
      g.fillStyle = '#fff'; g.font = 'bold 10px system-ui'; g.textAlign = 'center';
      g.save(); g.translate(-18, 2); g.scale(o.flip, 1); g.rotate(-Math.PI / 2 * o.flip); g.fillText(o.text, 0, 3); g.restore();
      break;
    case 'globe':
      g.save(); g.beginPath(); g.arc(0, -6, 25, 0, 7); g.clip();
      g.fillStyle = '#7fc8e8'; g.fillRect(-26, -32, 52, 52);
      ell(g, -9, -16, 13, 9, '#74c69d'); ell(g, 11, 4, 12, 10, '#95d5b2'); ell(g, -13, 9, 9, 7, '#74c69d');
      g.restore();
      g.beginPath(); g.arc(0, -6, 25, 0, 7); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.arc(0, -6, 29, -.5, 2.4); g.strokeStyle = '#b08945'; g.lineWidth = 3.4; g.stroke();
      line(g, 0, 20, 0, 28, '#8a5a33', 4.4); rr(g, -17, 27, 34, 7, 3, '#8a5a33'); break;
    case 'key':
      circ(g, -14, 0, 13, 'rgba(0,0,0,0)');
      g.beginPath(); g.arc(-14, 0, 13, 0, 7); g.strokeStyle = '#e9b949'; g.lineWidth = 6.4; g.stroke();
      line(g, -2, 0, 30, 0, '#e9b949', 6.4);
      line(g, 20, 0, 20, 12, '#e9b949', 5.4); line(g, 30, 0, 30, 16, '#e9b949', 5.4);
      circ(g, -14, 0, 4.4, c); break;
    case 'cat': {
      const wag = Math.sin(t * 4 + o.v * 7) * .5;
      ell(g, 0, 12, 21, 17, c); circ(g, 13, -9, 14, c);
      tri(g, 3, -19, 6, -31, 12, -20, c); tri(g, 16, -21, 23, -31, 25, -18, c);
      circ(g, 9, -10, 2.6, '#222'); circ(g, 19, -10, 2.6, '#222');
      tri(g, 12, -4, 16, -4, 14, -1, '#f15bb5');
      g.save(); g.translate(-19, 18); g.rotate(wag);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-16, -8, -13, -28);
      g.strokeStyle = c; g.lineWidth = 7; g.lineCap = 'round'; g.stroke(); g.restore();
      ell(g, -8, 27, 8, 4.6, c2); ell(g, 10, 27, 8, 4.6, c2); break;
    }
    case 'star':
      if (o.lit) glow(g, 0, 0, 44, 'rgba(255,220,110,.7)');
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 13 : 29;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath(); g.fillStyle = o.lit ? '#ffd166' : '#8d99ae'; g.fill();
      g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      circ(g, -5, -3, 2.6, '#7a5a20'); circ(g, 5, -3, 2.6, '#7a5a20');
      g.beginPath(); g.arc(0, 3, 6, .3, Math.PI - .3); g.strokeStyle = '#7a5a20'; g.stroke(); break;
    case 'kite': {
      const sway = Math.sin(t * 2.2 + o.v * 10) * .16;
      g.rotate(sway);
      tri(g, 0, -32, 24, -4, 0, 30, c); tri(g, 0, -32, -24, -4, 0, 30, c2);
      g.save(); g.beginPath(); g.moveTo(0, -32); g.lineTo(24, -4); g.lineTo(0, 30); g.lineTo(-24, -4); g.closePath(); pat(); g.restore();
      line(g, -24, -4, 24, -4, 'rgba(255,255,255,.75)', 2.2); line(g, 0, -32, 0, 30, 'rgba(255,255,255,.75)', 2.2);
      g.beginPath(); g.moveTo(0, 30);
      g.quadraticCurveTo(Math.sin(t * 3 + o.v * 8) * 12, 44, Math.sin(t * 3.6 + o.v * 8) * 16, 56);
      g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      for (let i = 0; i < 3; i++) tri(g, Math.sin(t * 3 + o.v * 8) * (6 + i * 4) - 6, 38 + i * 8, Math.sin(t * 3 + o.v * 8) * (6 + i * 4) + 6, 38 + i * 8, Math.sin(t * 3 + o.v * 8) * (6 + i * 4), 45 + i * 8, PALETTE[(o.c + i * 4) % 12]);
      break;
    }
    case 'tent':
      tri(g, -34, 26, 0, -28, 34, 26, c); pat();
      tri(g, -13, 26, 0, -8, 13, 26, '#4a3728');
      tri(g, -13, 26, 0, -8, -2, 26, c2);
      line(g, 0, -28, 0, -40, '#6e4f2a', 3);
      tri(g, 0, -40, 17, -35, 0, -30, '#e63946'); break;
    case 'crab': {
      const snap = Math.abs(Math.sin(t * 3.4 + o.v * 9)) * 7;
      ell(g, 0, 4, 25, 16, c);
      for (const s of [-1, 1]) {
        circ(g, s * 30, -12 - snap * .4, 11, c2);
        tri(g, s * 30, -22 - snap * .4, s * 40, -28 - snap, s * 34, -12, c2);
        for (let i = 0; i < 3; i++) line(g, s * 20, 12 + i * 3, s * (34 + i * 3), 22 + i * 4, c, 4);
        line(g, s * 8, -10, s * 10, -22, c, 3.4); circ(g, s * 10, -24, 4.6, '#fff'); circ(g, s * 10, -24, 2.2, '#222');
      }
      g.beginPath(); g.arc(0, 6, 8, .3, Math.PI - .3); g.strokeStyle = '#7a2e1d'; g.lineWidth = 2.6; g.stroke();
      break;
    }
    case 'balloon':
      ell(g, 0, -12, 23, 28, c); pat();
      ell(g, -8, -22, 7, 11, 'rgba(255,255,255,.5)');
      tri(g, -5, 15, 5, 15, 0, 22, c2);
      g.beginPath(); g.moveTo(0, 22); g.quadraticCurveTo(Math.sin(t * 2.6 + o.v * 8) * 9, 34, 0, 46);
      g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); break;
    case 'stall':
      line(g, -30, 30, -30, -14, '#6e4f2a', 4.4); line(g, 30, 30, 30, -14, '#6e4f2a', 4.4);
      tri(g, -40, -12, 0, -38, 40, -12, c); pat();
      for (let i = -3; i <= 3; i++) circ(g, i * 11, -11, 5.4, i % 2 ? c2 : '#fff6e0');
      rr(g, -34, 6, 68, 24, 4, '#8a5a33'); pat();
      rr(g, -34, 0, 68, 9, 3, c2);
      for (let i = 0; i < 4; i++) circ(g, -24 + i * 16, -3, 6, PALETTE[(o.c + i * 3) % 12]);
      if (o.lit) { glow(g, 0, -20, 42, 'rgba(255,196,80,.6)'); circ(g, 0, -20, 6.4, '#ffe9a8'); }
      g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.textAlign = 'center';
      g.save(); g.scale(o.flip, 1); g.fillText(o.text, 0, 22); g.restore(); break;
    case 'bowl':
      g.beginPath(); g.arc(0, -2, 30, 0, Math.PI); g.closePath();
      g.fillStyle = c; g.fill(); pat(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      ell(g, 0, -2, 30, 8, '#f7d08a');
      g.strokeStyle = '#e8a94e'; g.lineWidth = 2.6;
      for (let i = 0; i < Math.min(o.count, 5); i++) {
        g.beginPath(); g.arc(-16 + i * 8, -4 - (i % 2) * 3, 6, Math.PI, 0); g.stroke();
      }
      circ(g, 12, -8, 7, '#fff6e0'); circ(g, 12, -8, 3.4, '#f4a261');
      ell(g, -13, -9, 6, 4, '#52b788');
      line(g, 8, -8, 30, -34, '#8a5a33', 3.4); line(g, 15, -6, 36, -28, '#8a5a33', 3.4);
      rr(g, -14, 26, 28, 6, 3, c2);
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.6;
      for (const x of [-10, 2]) { g.beginPath(); g.moveTo(x, -16); g.quadraticCurveTo(x + Math.sin(t * 3.4 + x) * 4, -24, x, -32); g.stroke(); }
      break;
    case 'skewer': {
      rr(g, -32, 8, 64, 22, 5, '#4a4a55'); pat();
      for (let i = 0; i < 5; i++) circ(g, -24 + i * 12, 16, 5, o.lit ? '#ff7b3f' : '#6b6b78');
      if (o.lit) glow(g, 0, 14, 40, 'rgba(255,130,60,.55)');
      for (let i = 0; i < Math.min(o.count, 5); i++) {
        const x = -24 + i * 12;
        line(g, x, 12, x + 7, -30, '#c9a06a', 2.8);
        for (let j = 0; j < 3; j++) rr(g, x + 1 + j * 2 - 6, -26 + j * 11, 13, 10, 3, j % 2 ? c : c2);
      }
      line(g, -32, 30, -26, 40, '#333', 4); line(g, 32, 30, 26, 40, '#333', 4); break;
    }
    case 'bicycle': {
      for (const x of [-24, 24]) {
        g.beginPath(); g.arc(x, 16, 17, 0, 7); g.strokeStyle = '#333'; g.lineWidth = 4.4; g.stroke();
        for (let i = 0; i < 4; i++) line(g, x, 16, x + Math.cos(i * 1.57 + .4) * 15, 16 + Math.sin(i * 1.57 + .4) * 15, 'rgba(120,120,130,.8)', 1.8);
        circ(g, x, 16, 3.4, '#888');
      }
      line(g, -24, 16, -6, -12, c, 5); line(g, -6, -12, 16, -10, c, 5);
      line(g, 16, -10, 24, 16, c, 5); line(g, -24, 16, 2, 14, c2, 4.4);
      line(g, 2, 14, -6, -12, c2, 4.4); line(g, 2, 14, 16, -10, c, 4.4);
      circ(g, 2, 14, 6, '#555');
      rr(g, -16, -19, 19, 7, 3.4, '#6e4f2a');
      line(g, 16, -10, 20, -24, '#555', 4);
      g.beginPath(); g.arc(24, -25, 7, Math.PI * .9, Math.PI * 1.9); g.strokeStyle = '#555'; g.lineWidth = 3.6; g.stroke();
      rr(g, 22, -16, 17, 13, 3, c2); pat(); break;
    }
    case 'wheel':
      g.beginPath(); g.arc(0, 0, 29, 0, 7); g.strokeStyle = '#333'; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.arc(0, 0, 23, 0, 7); g.strokeStyle = c; g.lineWidth = 3.4; g.stroke();
      for (let i = 0; i < 6; i++) line(g, 0, 0, Math.cos(i * 1.047) * 23, Math.sin(i * 1.047) * 23, 'rgba(140,140,150,.9)', 2.4);
      circ(g, 0, 0, 7, c2); circ(g, 0, 0, 3, '#333');
      circ(g, 20, -20, 4.6, '#e63946'); break;
    case 'gear':
      for (let i = 0; i < 8; i++) {
        g.save(); g.rotate(i * Math.PI / 4); rr(g, -6, -34, 12, 15, 3, c); g.restore();
      }
      circ(g, 0, 0, 25, c); pat();
      circ(g, 0, 0, 11, '#f2e8d8'); circ(g, 0, 0, 5, c2);
      for (let i = 0; i < 4; i++) circ(g, Math.cos(i * 1.57 + .78) * 17, Math.sin(i * 1.57 + .78) * 17, 3.6, 'rgba(255,255,255,.75)');
      break;
    case 'lotus':
      ell(g, 0, 16, 34, 10, '#3e8e6e'); ell(g, -18, 20, 20, 7, '#57a773');
      for (let i = 0; i < Math.min(o.count + 2, 7); i++) {
        const a = -1.15 + i * (2.3 / Math.max(1, Math.min(o.count + 2, 7) - 1));
        g.save(); g.translate(Math.sin(a) * 17, 8 - Math.cos(a) * 9); g.rotate(a * .75);
        ell(g, 0, -9, 8.4, 16, i % 2 ? '#f7a8c4' : c); g.restore();
      }
      circ(g, 0, 2, 6.4, '#ffd166'); pat(); break;
    case 'frog':
      ell(g, -19, 15, 13, 7, c2); ell(g, 19, 15, 13, 7, c2);
      ell(g, 0, 6, 24, 18, c); ell(g, 0, 13, 15, 11, '#eaf7d8');
      for (const x of [-12, 12]) {
        circ(g, x, -13, 8.4, c); circ(g, x, -13, 5.6, '#fff');
        const blink = (t + o.v * 5) % 3.8 < .13 ? .18 : 1;
        ell(g, x, -13, 2.8, 2.8 * blink, '#222');
      }
      circ(g, -17, 4, 4.6, 'rgba(247,168,196,.8)'); circ(g, 17, 4, 4.6, 'rgba(247,168,196,.8)');
      g.beginPath(); g.arc(0, 2, 11, .35, Math.PI - .35); g.strokeStyle = '#2d5a34'; g.lineWidth = 2.6; g.stroke();
      break;
    case 'dragonfly': {
      const flap = Math.sin(t * 16 + o.v * 14) * .3;
      for (const s of [-1, 1]) for (const b of [0, 1]) {
        g.save(); g.translate(0, -6 + b * 9); g.rotate(s * (.5 + b * .42) + flap * s);
        ell(g, s * 20, 0, 21, 6.4, 'rgba(190,235,255,.72)'); g.restore();
      }
      ell(g, 0, 8, 5.4, 25, c); pat();
      for (let i = 0; i < 4; i++) line(g, -5, 2 + i * 9, 5, 2 + i * 9, 'rgba(255,255,255,.65)', 2.2);
      circ(g, 0, -19, 8.4, c2);
      circ(g, -4.6, -21, 3.8, '#223'); circ(g, 4.6, -21, 3.8, '#223'); break;
    }
    default:
      circ(g, 0, 0, 24, c); pat();
  }
  g.restore();
}

// Standing objects get a soft contact shadow so they sit on the ground
// (or deck/platform/rug) instead of floating over the backdrop.
const GROUNDED = new Set(['crate', 'fruit', 'basket', 'pot', 'cup', 'bench',
  'suitcase', 'tent', 'bucket', 'crab', 'shell', 'cat', 'book', 'candle',
  'globe', 'mushroom', 'flower', 'stall', 'bowl', 'skewer', 'bicycle',
  'wheel', 'train', 'signal', 'lamp', 'sign', 'umbrella', 'flag', 'pine', 'tree']);

/** Paint one panel (620x560) at the current transform origin. */
export function drawPanel(g, scene, objects, t, contrast = false) {
  CONTRAST = contrast;
  g.save();
  g.beginPath(); g.rect(0, 0, W, H); g.clip();
  BG[scene.theme.id](g, t);
  if (contrast) { g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, 0, W, H); }
  const sorted = [...objects].sort((a, b) => a.y - b.y);
  for (const o of sorted) {
    if (o.hidden) continue;
    if (GROUNDED.has(o.kind)) ell(g, o.x, o.y + 31 * o.s, 30 * o.s, 7 * o.s, 'rgba(30,20,40,.20)');
    drawObject(g, o, t);
  }
  g.restore();
  g.strokeStyle = contrast ? '#fff' : 'rgba(255,255,255,.5)';
  g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3);
}
