// Scene painters for Same Place, Later. Each painter draws ONE place; the only input
// that changes between panels is `pm` (false = dawn, true = dusk). Composition, object
// positions and base colours are identical — only time-markers differ: shadow direction,
// lamps, clock hands, tide, smoke, stars. A whisper of tint (never a global recolour)
// keeps the comparison fair: every pixel that differs is a clue, not a filter.
import { PANEL_W, PANEL_H } from './levels.js';

function sky(c, pm, top, mid, low) {
  const g = c.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, pm ? '#4a5a8f' : top);
  g.addColorStop(0.55, pm ? '#7a6a8f' : mid);
  g.addColorStop(1, pm ? '#c98a6b' : low);
  c.fillStyle = g; c.fillRect(0, 0, PANEL_W, PANEL_H);
}
function tint(c, pm) {
  c.fillStyle = pm ? 'rgba(58,52,120,0.10)' : 'rgba(255,214,150,0.05)';
  c.fillRect(0, 0, PANEL_W, PANEL_H);
}
function R(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function C(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function E(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
function P(c, pts, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function L(c, x1, y1, x2, y2, col, w = 3) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function glow(c, x, y, r, col = 'rgba(255,196,86,0.35)') {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,196,86,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
function sunMoon(c, pm, sx, sy, mx, my) {
  if (!pm) { glow(c, sx, sy, 74, 'rgba(255,205,110,0.5)'); C(c, sx, sy, 30, '#ffd873'); C(c, sx, sy, 24, '#ffe9a8'); }
  else {
    glow(c, mx, my, 58, 'rgba(220,228,255,0.4)');
    C(c, mx, my, 24, '#eef1ff'); C(c, mx - 9, my - 5, 20, '#7a6a8f');
    for (const [x, y] of [[60, 50], [150, 34], [240, 58], [330, 30], [120, 96], [300, 92]]) C(c, x, y, 2.2, '#ffffff');
  }
}
function shadow(c, x, y, len, pm, w = 16) {
  // Correct in both panels: dawn sun in the east throws shadows west (left),
  // dusk sun in the west throws them east (right). The flip IS the clue.
  const d = pm ? 1 : -1;
  E(c, x + d * len / 2, y, len / 2, w / 2, 'rgba(38,34,64,0.34)');
}
function windows(c, x, y, cols, rows, dx, dy, pm, litEvery = 0) {
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const lit = pm && litEvery && ((i * 7 + j * 3) % litEvery !== 0);
    R(c, x + i * dx, y + j * dy, 13, 17, lit ? '#ffca6a' : '#33415e');
    R(c, x + i * dx, y + j * dy, 13, 3, 'rgba(255,255,255,0.18)');
  }
}
function lamp(c, x, y, pm, h = 64) {
  L(c, x, y, x, y - h, '#2c3247', 5);
  if (pm) glow(c, x, y - h - 8, 42);
  C(c, x, y - h - 8, 9, pm ? '#ffd873' : '#9fb4c8');
  P(c, [[x - 13, y - h - 14], [x + 13, y - h - 14], [x, y - h - 28]], '#2c3247');
}
function bird(c, x, y, s, col = '#33415e') {
  c.strokeStyle = col; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.arc(x - s / 2, y, s / 2, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + s / 2, y, s / 2, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function pigeon(c, x, y, col = '#7d8aa5') {
  E(c, x, y, 13, 9, col); C(c, x + 11, y - 7, 6, col);
  P(c, [[x - 12, y - 2], [x - 24, y - 8], [x - 13, y + 4]], '#5d6b86');
  C(c, x + 13, y - 8, 1.6, '#1d2436'); L(c, x - 2, y + 8, x - 2, y + 14, '#c96f4a', 2); L(c, x + 5, y + 8, x + 5, y + 14, '#c96f4a', 2);
}
function clockFace(c, x, y, r, pm, hAm, mAm, hPm, mPm) {
  C(c, x, y, r + 5, '#2c3247'); C(c, x, y, r, '#fdf6e3');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    L(c, x + Math.sin(a) * (r - 7), y - Math.cos(a) * (r - 7), x + Math.sin(a) * (r - 2), y - Math.cos(a) * (r - 2), '#2c3247', 2.4);
  }
  const h = pm ? hPm : hAm, m = pm ? mPm : mAm;
  const ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
  L(c, x, y, x + Math.sin(ha) * r * 0.52, y - Math.cos(ha) * r * 0.52, '#1d2436', 5);
  L(c, x, y, x + Math.sin(ma) * r * 0.8, y - Math.cos(ma) * r * 0.8, '#1d2436', 3.4);
  C(c, x, y, 4, '#c96f4a');
}
function smoke(c, x, y, pm) {
  if (!pm) return;
  for (let i = 0; i < 5; i++) E(c, x + i * 9 - 6, y - i * 17, 10 + i * 4, 8 + i * 3, `rgba(235,238,248,${0.75 - i * 0.13})`);
}
function stringLights(c, x1, y1, x2, y2, sag, pm, n = 9) {
  c.strokeStyle = '#2c3247'; c.lineWidth = 2.4; c.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    i ? c.lineTo(x, y) : c.moveTo(x, y);
  }
  c.stroke();
  for (let i = 1; i < n; i++) {
    const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    L(c, x, y, x, y + 8, '#2c3247', 2);
    if (pm) glow(c, x, y + 15, 24);
    C(c, x, y + 15, 6, pm ? '#ffd873' : '#aebfd2');
  }
}

/* ---------------- Level 1: Harbor ---------------- */
function harbor(c, pm) {
  sky(c, pm, '#a8c8e8', '#f2d9b0', '#f7c489');
  sunMoon(c, pm, 88, 82, 448, 64);
  if (!pm) { bird(c, 210, 70, 22); bird(c, 258, 92, 17); bird(c, 168, 108, 15); }
  P(c, [[0, 250], [120, 196], [250, 238], [380, 200], [540, 246], [540, 300], [0, 300]], '#7d94a8');
  // harbour houses (identical; windows stay dark in both — lamps are the clue)
  const houses = [[18, 252, 74, 86, '#e8b4a0', '#a85751'], [98, 238, 66, 100, '#f2d5a7', '#8a5a44'], [170, 258, 70, 80, '#b7c9d9', '#5d7290'], [246, 244, 62, 94, '#e6c8b8', '#96604f']];
  for (const [x, y, w, h, col, roof] of houses) {
    R(c, x, y, w, h, col); P(c, [[x - 5, y], [x + w + 5, y], [x + w / 2, y - 30]], roof);
    windows(c, x + 12, y + 16, 2, 2, 28, 32, false);
    R(c, x + w / 2 - 9, y + h - 34, 18, 34, '#5d4632');
  }
  // lighthouse on rocks
  P(c, [[404, 338], [540, 338], [540, 392], [430, 392]], '#6b7686');
  P(c, [[448, 338], [488, 338], [482, 190], [454, 190]], '#f4efe4');
  P(c, [[452, 292], [485, 292], [483, 258], [454, 258]], '#c2544a');
  P(c, [[455, 224], [482, 224], [481, 196], [456, 196]], '#c2544a');
  R(c, 450, 168, 36, 24, '#2c3247');
  if (pm) { P(c, [[468, 180], [150, 128], [150, 196]], 'rgba(255,220,130,0.30)'); glow(c, 468, 180, 52); }
  C(c, 468, 180, 10, pm ? '#ffe9a8' : '#8fa5ba');
  P(c, [[444, 168], [492, 168], [468, 140]], '#2c3247');
  R(c, 462, 306, 13, 32, '#5d4632');
  // quay + lamps + crates/barrels (decoys)
  R(c, 0, 338, 540, 62, '#9a8f7d'); R(c, 0, 338, 540, 8, '#b3a78f');
  for (let i = 0; i < 12; i++) L(c, i * 48, 400, i * 48 + 24, 346, 'rgba(90,80,64,0.35)', 2);
  lamp(c, 168, 386, pm, 56); lamp(c, 352, 386, pm, 56);
  for (const [x, y] of [[36, 356], [66, 356], [51, 328]]) { R(c, x, y, 28, 28, '#b07a4a'); L(c, x, y, x + 28, y + 28, '#8a5a34', 3); L(c, x + 28, y, x, y + 28, '#8a5a34', 3); }
  for (const x of [300, 326]) { R(c, x, 352, 22, 34, '#7a5a8f'); E(c, x + 11, 352, 11, 5, '#9377ab'); L(c, x, 364, x + 22, 364, '#5d4470', 3); }
  // water + tide line (higher at dusk)
  const wl = pm ? 424 : 446;
  R(c, 0, wl, 540, 500 - wl, pm ? '#3d5a80' : '#5d8fb8');
  R(c, 0, 400, 540, wl - 400, '#8a7f6c');
  for (let i = 0; i < 9; i++) L(c, 18 + i * 60, wl + 16 + (i % 3) * 12, 52 + i * 60, wl + 16 + (i % 3) * 12, 'rgba(255,255,255,0.45)', 3);
  shadow(c, 262, 412, 170, pm, 20);
  // boat (same place; floats a touch higher on the evening tide)
  const by = pm ? 402 : 414;
  L(c, 262, by - 118, 262, by - 6, '#5d4632', 6);
  P(c, [[268, by - 112], [268, by - 30], [322, by - 30]], '#fdf6e3');
  P(c, [[256, by - 104], [256, by - 30], [214, by - 30]], '#e8b4a0');
  P(c, [[196, by], [330, by], [306, by + 34], [220, by + 34]], '#a85751');
  R(c, 196, by - 8, 134, 10, '#7c3f3a');
  C(c, 240, by + 14, 7, '#fdf6e3'); C(c, 268, by + 14, 7, '#fdf6e3'); C(c, 296, by + 14, 7, '#fdf6e3');
  tint(c, pm);
}

/* ---------------- Level 2: Market Square ---------------- */
function market(c, pm) {
  sky(c, pm, '#a8c8e8', '#f2d9b0', '#f0bd8a');
  if (pm) for (const [x, y] of [[70, 44], [170, 30], [380, 40], [470, 58]]) C(c, x, y, 2.2, '#fff');
  // buildings
  const b = [[8, 170, 96, 190, '#e8b4a0'], [436, 160, 96, 200, '#b7c9d9'], [118, 196, 76, 164, '#f2d5a7'], [348, 196, 76, 164, '#e6c8b8']];
  for (const [x, y, w, h, col] of b) { R(c, x, y, w, h, col); P(c, [[x - 4, y], [x + w + 4, y], [x + w / 2, y - 26]], '#8a5a44'); windows(c, x + 14, y + 22, 2, 3, 34, 44, false); }
  smoke(c, 452, 128, pm); R(c, 442, 128, 20, 36, '#9a6a58');
  // clock tower
  R(c, 232, 120, 76, 240, '#d9c2a3'); P(c, [[224, 122], [316, 122], [270, 66]], '#5d7290');
  clockFace(c, 270, 168, 34, pm, 7, 5, 7, 20);
  R(c, 252, 300, 36, 60, '#5d4632'); windows(c, 258, 228, 1, 1, 0, 0, false);
  // square
  R(c, 0, 360, 540, 140, '#b3a78f');
  for (let i = 0; i < 8; i++) L(c, 0, 382 + i * 16, 540, 382 + i * 16, 'rgba(90,80,64,0.3)', 2);
  for (let i = 0; i < 11; i++) L(c, i * 54, 360, i * 54 - 30, 500, 'rgba(90,80,64,0.25)', 2);
  stringLights(c, 30, 168, 510, 168, 46, pm, 11);
  // stalls
  const stall = (x, colA, colB) => {
    R(c, x, 348, 118, 58, '#8a5a34');
    for (let i = 0; i < 6; i++) P(c, [[x - 6 + i * 22, 348], [x + 16 + i * 22, 348], [x + 5 + i * 22, 316]], i % 2 ? colA : colB);
    for (let i = 0; i < 5; i++) { C(c, x + 16 + i * 22, 372, 9, ['#e07a4a', '#d94f4f', '#e8b84a', '#7ab648', '#c96f9a'][i]); C(c, x + 16 + i * 22, 390, 8, ['#d94f4f', '#e8b84a', '#7ab648', '#e07a4a', '#e8b84a'][i]); }
  };
  stall(28, '#c2544a', '#fdf6e3'); stall(394, '#4a7a8f', '#fdf6e3');
  shadow(c, 402, 438, 170, pm, 22);
  // lanterns on left stall
  for (const x of [52, 108, 164]) { L(c, x, 330, x, 344, '#2c3247', 2); if (pm) glow(c, x, 358, 34); E(c, x, 358, 13, 16, pm ? '#ffb84a' : '#d9c8b8'); }
  // fountain decoy centre
  E(c, 270, 452, 62, 16, '#8fa5ba'); E(c, 270, 446, 54, 12, pm ? '#4a6a96' : '#7ab0d4');
  R(c, 262, 408, 16, 38, '#8fa5ba'); C(c, 270, 402, 12, '#aebfd2');
  L(c, 270, 390, 238, 442, 'rgba(160,205,240,0.8)', 3); L(c, 270, 390, 302, 442, 'rgba(160,205,240,0.8)', 3);
  // pigeons: ground at dawn, roofline at dusk
  if (!pm) { pigeon(c, 186, 448); pigeon(c, 222, 460); pigeon(c, 158, 468); }
  else { pigeon(c, 128, 188); pigeon(c, 166, 188); pigeon(c, 104, 188); }
  tint(c, pm);
}

/* ---------------- Level 3: Garden Terrace ---------------- */
function garden(c, pm) {
  sky(c, pm, '#a8d0e8', '#f2e2b0', '#f0c890');
  sunMoon(c, pm, 84, 76, 456, 62);
  P(c, [[0, 210], [140, 160], [300, 200], [440, 158], [540, 206], [540, 280], [0, 280]], '#8fb08a');
  R(c, 0, 262, 540, 238, '#7aa86b');
  for (let i = 0; i < 26; i++) L(c, 12 + (i * 83) % 520, 470 - (i * 37) % 180, 16 + (i * 83) % 520, 456 - (i * 37) % 180, '#679457', 3);
  // trees (identical) + swinging tree shadow
  const tree = (x, y, s) => {
    R(c, x - 7 * s, y, 14 * s, 74 * s, '#6b4a32');
    C(c, x, y - 34 * s, 46 * s, '#4f7d4a'); C(c, x - 36 * s, y - 8 * s, 34 * s, '#5d8f56'); C(c, x + 36 * s, y - 8 * s, 34 * s, '#679c5e');
    for (let i = 0; i < 7; i++) C(c, x - 30 * s + (i * 19) % (62 * s), y - 52 * s + (i * 23) % (52 * s), 4.5, '#d94f4f');
  };
  shadow(c, 120, 356, 150, pm, 22);
  tree(120, 286, 1); tree(428, 272, 0.82);
  // hedge + fireflies
  R(c, 300, 292, 150, 44, '#3c6638'); E(c, 330, 292, 34, 18, '#477a42'); E(c, 392, 290, 40, 20, '#4f8449'); E(c, 440, 294, 28, 16, '#477a42');
  if (pm) for (let i = 0; i < 12; i++) { const x = 312 + (i * 37) % 128, y = 282 + (i * 29) % 58; glow(c, x, y, 15, 'rgba(190,255,140,0.5)'); C(c, x, y, 3, '#e2ffa8'); }
  // dew sparkle on left shrub (dawn only)
  E(c, 176, 330, 52, 30, '#477a42'); E(c, 150, 316, 34, 22, '#4f8449');
  if (!pm) for (let i = 0; i < 14; i++) { const x = 138 + (i * 23) % 78, y = 304 + (i * 17) % 42; C(c, x, y, 2.6, '#eaf6ff'); L(c, x - 5, y, x + 5, y, 'rgba(255,255,255,0.85)', 1.6); }
  // path + lanterns
  P(c, [[238, 500], [302, 500], [286, 356], [254, 356]], '#d9c8a8');
  for (const [x, y] of [[168, 420], [422, 420]]) {
    R(c, x - 14, y + 16, 28, 10, '#8a8f9a'); R(c, x - 10, y - 14, 20, 30, '#a8adb8');
    if (pm) glow(c, x, y, 40); R(c, x - 6, y - 9, 12, 18, pm ? '#ffd873' : '#5d6b86');
    P(c, [[x - 16, y - 14], [x + 16, y - 14], [x, y - 30]], '#6b7280');
  }
  // sundial centre
  E(c, 270, 404, 58, 18, '#c9b896'); E(c, 270, 398, 58, 18, '#e2d2ae');
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + i * 0.105); L(c, 270 + Math.cos(a) * 42, 398 - Math.sin(a) * 12, 270 + Math.cos(a) * 52, 398 - Math.sin(a) * 15, '#8a7a5a', 2.4); }
  P(c, [[270, 398], [270, 356], [292, 398]], '#b08a4a');
  L(c, 270, 398, pm ? 322 : 218, 412, 'rgba(30,26,54,0.72)', 10);
  R(c, 252, 404, 36, 44, '#b3a78f');
  // flower bed right: primroses shut at dawn, open at dusk
  R(c, 366, 440, 140, 34, '#6b4a32');
  for (let i = 0; i < 6; i++) {
    const x = 384 + i * 22;
    L(c, x, 446, x, 424, '#4f7d4a', 3);
    if (pm) { for (let p = 0; p < 5; p++) { const a = p * 1.257; E(c, x + Math.cos(a) * 8, 418 + Math.sin(a) * 8, 7, 5, '#f2e28a'); } C(c, x, 418, 4.5, '#e07a4a'); }
    else E(c, x, 420, 6, 10, '#9ab86b');
  }
  // birdbath right with star reflection at dusk
  R(c, 444, 348, 16, 44, '#a8adb8'); E(c, 452, 396, 30, 8, '#8a8f9a');
  E(c, 452, 340, 42, 13, '#b9bfc9'); E(c, 452, 336, 36, 10, pm ? '#33415e' : '#a8cfe8');
  if (pm) for (const [x, y] of [[432, 334], [452, 338], [470, 333]]) C(c, x, y, 2.4, '#fff');
  else E(c, 440, 334, 12, 4, 'rgba(255,220,150,0.8)');
  // bench + watering can decoys
  R(c, 36, 428, 92, 10, '#8a5a34'); R(c, 36, 404, 92, 8, '#a06a3e'); R(c, 42, 438, 10, 26, '#6b4a32'); R(c, 112, 438, 10, 26, '#6b4a32');
  R(c, 196, 448, 30, 24, '#4a7a8f'); L(c, 226, 454, 246, 442, '#4a7a8f', 6); C(c, 248, 440, 6, '#3d6678');
  tint(c, pm);
}

/* ---------------- Level 4: Train Platform ---------------- */
function train(c, pm) {
  sky(c, pm, '#a8c8e8', '#f2d9b0', '#eeb98a');
  if (pm) { glow(c, 452, 66, 30, 'rgba(255,255,255,0.5)'); C(c, 452, 66, 3.4, '#fff'); L(c, 440, 66, 464, 66, 'rgba(255,255,255,0.7)', 2); L(c, 452, 54, 452, 78, 'rgba(255,255,255,0.7)', 2); }
  // station building + clock
  R(c, 150, 110, 240, 150, '#d9c2a3'); P(c, [[138, 112], [402, 112], [270, 58]], '#8a5a44');
  clockFace(c, 270, 140, 30, pm, 6, 55, 7, 58);
  windows(c, 176, 196, 2, 1, 44, 0, false); windows(c, 322, 196, 2, 1, 44, 0, false);
  R(c, 252, 206, 36, 54, '#5d4632');
  // canopy
  P(c, [[0, 268], [540, 268], [500, 232], [40, 232]], '#5d7290');
  for (const x of [60, 270, 480]) R(c, x - 5, 268, 10, 120, '#46586e');
  // wire + birds (dawn) / empty wire (dusk)
  L(c, 0, 128, 540, 108, '#2c3247', 2.6);
  if (!pm) for (let i = 0; i < 6; i++) { const x = 316 + i * 20, y = 117 - i * 0.7; E(c, x, y - 7, 7, 9, '#33415e'); C(c, x + 6, y - 15, 4.5, '#33415e'); P(c, [[x - 6, y - 4], [x - 15, y + 2], [x - 4, y + 3]], '#2c3247'); }
  // platform
  R(c, 0, 388, 540, 112, '#a89a84'); R(c, 0, 388, 540, 10, '#c2b49a');
  R(c, 0, 452, 540, 8, '#e8b84a');
  shadow(c, 168, 448, 150, pm, 18);
  // signal right
  R(c, 480, 236, 12, 152, '#46586e'); R(c, 466, 196, 40, 76, '#2c3247');
  C(c, 486, 216, 11, pm ? '#5d2a2a' : '#51c878'); if (!pm) glow(c, 486, 216, 30, 'rgba(81,200,120,0.45)');
  C(c, 486, 250, 11, pm ? '#e84a4a' : '#5d2a2a'); if (pm) glow(c, 486, 250, 30, 'rgba(232,74,74,0.45)');
  // train: engine left + carriages
  const wy = 322;
  R(c, 196, wy - 62, 300, 76, '#4a6a8f'); R(c, 196, wy - 62, 300, 14, '#3d5878');
  for (let i = 0; i < 6; i++) { const x = 212 + i * 47; if (pm) glow(c, x + 15, wy - 30, 26); R(c, x, wy - 46, 30, 32, pm ? '#ffd873' : '#33415e'); R(c, x, wy - 46, 30, 5, 'rgba(255,255,255,0.2)'); }
  R(c, 196, wy + 2, 300, 12, '#c2544a');
  R(c, 52, wy - 44, 144, 58, '#3d5878'); R(c, 128, wy - 96, 62, 54, '#4a6a8f');
  R(c, 140, wy - 84, 38, 30, pm ? '#ffd873' : '#33415e');
  R(c, 66, wy - 78, 24, 36, '#2c3247'); // chimney
  if (pm) for (let i = 0; i < 5; i++) E(c, 78 - i * 4, wy - 92 - i * 20, 13 + i * 5, 10 + i * 4, `rgba(240,242,248,${0.8 - i * 0.14})`);
  P(c, [[52, wy + 14], [20, wy + 40], [52, wy + 40]], '#c2544a');
  for (const x of [84, 140, 236, 320, 440]) { C(c, x, wy + 34, 17, '#2c3247'); C(c, x, wy + 34, 7, '#8fa5ba'); }
  R(c, 0, wy + 50, 540, 6, '#6b7280'); for (let i = 0; i < 14; i++) R(c, 8 + i * 40, wy + 54, 24, 7, '#8a6a4a');
  lamp(c, 96, 478, pm, 128); lamp(c, 444, 478, pm, 128);
  // bench + suitcases decoys
  R(c, 300, 424, 96, 10, '#8a5a34'); R(c, 306, 434, 10, 24, '#6b4a32'); R(c, 380, 434, 10, 24, '#6b4a32');
  R(c, 416, 430, 34, 28, '#a85751'); R(c, 424, 418, 18, 12, '#7c3f3a');
  tint(c, pm);
}

/* ---------------- Level 5: Rooftop ---------------- */
function rooftop(c, pm) {
  sky(c, pm, '#a8c8e8', '#f2d9b0', '#f0b98a');
  sunMoon(c, pm, 80, 84, 460, 60);
  if (pm) for (const [x, y] of [[150, 52], [220, 84], [300, 44], [368, 78], [410, 118], [180, 120]]) C(c, x, y, 2.4, '#fff');
  // skyline (windows light at dusk — one diff region on the right block)
  const blocks = [[0, 240, 92, 170, '#8fa5ba'], [96, 200, 84, 210, '#7d94a8'], [352, 190, 88, 220, '#8fa5ba'], [444, 228, 96, 182, '#7d94a8']];
  for (const [x, y, w, h, col] of blocks) { R(c, x, y, w, h, col); windows(c, x + 12, y + 18, 3, 5, 26, 36, pm && x >= 352, 2); }
  smoke(c, 470, 196, pm); R(c, 460, 196, 20, 34, '#9a6a58');
  // antenna + beacon
  L(c, 270, 268, 270, 104, '#2c3247', 5);
  for (let i = 0; i < 4; i++) L(c, 270 - 30 + i * 6, 140 + i * 30, 270 + 30 - i * 6, 140 + i * 30, '#2c3247', 3);
  if (pm) glow(c, 270, 98, 34, 'rgba(232,74,74,0.55)');
  C(c, 270, 98, 7, pm ? '#ff5a5a' : '#8a4a4a');
  // our roof
  P(c, [[0, 500], [0, 408], [540, 408], [540, 500]], '#9a8f7d');
  R(c, 0, 400, 540, 12, '#b3a78f');
  for (let i = 0; i < 10; i++) L(c, i * 60, 500, i * 60 + 34, 412, 'rgba(90,80,64,0.3)', 2);
  // water tower left + swinging shadow
  shadow(c, 150, 462, 210, pm, 26);
  for (const dx of [-34, 34]) L(c, 150 + dx, 452, 150 + dx * 0.6, 348, '#6b4a32', 7);
  L(c, 116, 420, 184, 380, '#6b4a32', 5); L(c, 184, 420, 116, 380, '#6b4a32', 5);
  R(c, 104, 268, 92, 84, '#b07a4a'); E(c, 150, 268, 46, 12, '#c98f5a'); E(c, 150, 352, 46, 12, '#96653c');
  for (let i = 0; i < 4; i++) L(c, 104, 288 + i * 18, 196, 288 + i * 18, '#8a5a34', 3);
  P(c, [[98, 268], [202, 268], [150, 226]], '#8a5a44');
  // string lights across roof
  stringLights(c, 196, 300, 404, 300, 40, pm, 8);
  L(c, 196, 452, 196, 300, '#46586e', 6); L(c, 404, 452, 404, 300, '#46586e', 6);
  // laundry line: heavy damp sheets dawn, lifted dry dusk
  L(c, 150, 404, 300, 404, '#2c3247', 2.6);
  if (!pm) { R(c, 168, 404, 52, 66, '#e8eef4'); R(c, 232, 404, 44, 58, '#b7c9d9'); }
  else { P(c, [[168, 404], [220, 398], [226, 452], [174, 462]], '#e8eef4'); P(c, [[232, 402], [276, 396], [282, 440], [238, 450]], '#b7c9d9'); }
  // pigeons: strutting dawn, ledge roost dusk
  R(c, 396, 398, 118, 10, '#8a7f6c');
  if (!pm) { pigeon(c, 252, 468); pigeon(c, 288, 478); }
  else { pigeon(c, 428, 386); pigeon(c, 464, 386); }
  // crates, plant pots, telescope decoys
  R(c, 452, 428, 42, 42, '#b07a4a'); L(c, 452, 428, 494, 470, '#8a5a34', 3); L(c, 494, 428, 452, 470, '#8a5a34', 3);
  for (const x of [330, 362]) { P(c, [[x, 452], [x + 26, 452], [x + 21, 478], [x + 5, 478]], '#c96f4a'); C(c, x + 13, 440, 15, '#5d8f56'); }
  L(c, 500, 470, 478, 424, '#46586e', 5); L(c, 500, 470, 522, 424, '#46586e', 5); L(c, 470, 418, 516, 392, '#33415e', 13);
  tint(c, pm);
}

export const PAINTERS = { harbor, market, garden, train, rooftop };
export function paintScene(c, levelId, pm) { PAINTERS[levelId](c, pm); }
