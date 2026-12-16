// Same Place, Later — game logic + UI.
// Two panels, one place, dawn vs dusk. Every difference is a trace of passing time:
// shadows swung, lamps lit, clocks turned, tides rose. Click either panel.
import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { paintScene } from './scene.js';

export const W = 1152, H = 720;
export const PANEL_L = { x: 24, y: 118 }, PANEL_R = { x: 588, y: 118 };

export function createState() {
  return {
    screen: 'start', level: 0, found: [], score: 0, combo: 0, bestCombo: 0,
    timeLeft: LEVELS[0].time, toast: '', toastT: 0, shake: 0, wrongMark: null,
    hintIdx: -1, hintT: 0, muted: false, paused: false, levelScore: 0, totalFound: 0,
  };
}
export function startLevel(s, i) {
  s.level = i; s.found = []; s.timeLeft = LEVELS[i].time; s.combo = 0;
  s.screen = 'playing'; s.paused = false; s.hintIdx = -1; s.wrongMark = null;
  s.toast = `${LEVELS[i].name}: ${LEVELS[i].dawn} on the left, ${LEVELS[i].dusk} on the right. ${LEVELS[i].blurb}`;
  s.toastT = 6; s.levelScore = 0;
  return s;
}
export function remaining(s) { return LEVELS[s.level].diffs.length - s.found.length; }

// Pure click resolution (panel-local coords) so tests can drive it without a browser.
// Returns 'found' | 'wrong' | 'already' | 'ignored'.
export function clickPanel(s, px, py, pm) {
  if (s.screen !== 'playing' || s.paused) return 'ignored';
  const diffs = LEVELS[s.level].diffs;
  for (let i = 0; i < diffs.length; i++) {
    const d = diffs[i];
    const cx = pm && d.x2 !== undefined ? d.x2 : d.x;
    const cy = pm && d.y2 !== undefined ? d.y2 : d.y;
    if (Math.hypot(px - cx, py - cy) <= d.r) {
      if (s.found.includes(i)) return 'already';
      s.found.push(i); s.combo++; s.bestCombo = Math.max(s.bestCombo, s.combo);
      const gain = 100 + (s.combo - 1) * 25;
      s.score += gain; s.levelScore += gain; s.totalFound++;
      s.toast = `+${gain}  ${d.toast}`; s.toastT = 5; s.hintIdx = -1;
      if (remaining(s) === 0) {
        const bonus = Math.ceil(s.timeLeft) * 2;
        s.score += bonus; s.levelScore += bonus;
        s.screen = s.level === LEVELS.length - 1 ? 'win' : 'clear';
        s.toast = `Day complete. Time bonus +${bonus}.`;
      }
      return 'found';
    }
  }
  s.combo = 0; s.score = Math.max(0, s.score - 50); s.timeLeft = Math.max(0, s.timeLeft - 5);
  s.shake = 0.35; s.wrongMark = { x: px, y: py, pm, t: 0.8 };
  s.toast = 'Nothing changed there — the place is identical. Look for time itself. (-5s, -50)';
  s.toastT = 3.5;
  if (s.timeLeft <= 0) s.screen = 'over';
  return 'wrong';
}
export function useHint(s) {
  if (s.screen !== 'playing' || s.paused) return -1;
  const left = LEVELS[s.level].diffs.map((_, i) => i).filter(i => !s.found.includes(i));
  if (!left.length) return -1;
  s.hintIdx = left[0]; s.hintT = 2.2; s.score = Math.max(0, s.score - 30);
  s.toast = `Hint (-30): something about the ${LEVELS[s.level].diffs[s.hintIdx].label.toLowerCase()} changed with the hour.`;
  s.toastT = 4;
  return s.hintIdx;
}
export function tick(s, dt) {
  if (s.toastT > 0) s.toastT -= dt;
  if (s.shake > 0) s.shake -= dt;
  if (s.hintT > 0) s.hintT -= dt;
  if (s.wrongMark && (s.wrongMark.t -= dt) <= 0) s.wrongMark = null;
  if (s.screen === 'playing' && !s.paused) {
    s.timeLeft -= dt;
    if (s.timeLeft <= 0) { s.timeLeft = 0; s.screen = 'over'; }
  }
}

/* ---------------- drawing ---------------- */
const INK = '#f4efe4', DIM = '#b9c2d4', ACC = '#ffca6a', PANEL_BG = '#1d2436';
function rr(c, x, y, w, h, r, col) {
  c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function txt(c, s, x, y, size, col = INK, align = 'left', weight = 700) {
  c.fillStyle = col; c.font = `${weight} ${size}px system-ui, 'Segoe UI', sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function wrap(c, s, x, y, maxW, size, col, lh = 24) {
  c.font = `600 ${size}px system-ui, 'Segoe UI', sans-serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) { txt(c, line, x, yy, size, col, 'left', 600); yy += lh; line = ''; }
    line += w + ' ';
  }
  if (line) txt(c, line.trim(), x, yy, size, col, 'left', 600);
  return yy;
}
function drawPanel(c, s, origin, pm, timeLabel) {
  const lv = LEVELS[s.level];
  c.save();
  rr(c, origin.x - 4, origin.y - 4, PANEL_W + 8, PANEL_H + 8, 14, '#0f1420');
  c.beginPath(); c.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 10); c.clip();
  c.translate(origin.x, origin.y);
  paintScene(c, lv.id, pm);
  // found markers, numbered, on BOTH panels
  s.found.forEach((di, n) => {
    const d = lv.diffs[di];
    const cx = pm && d.x2 !== undefined ? d.x2 : d.x;
    const cy = pm && d.y2 !== undefined ? d.y2 : d.y;
    c.strokeStyle = '#51e08a'; c.lineWidth = 4;
    c.beginPath(); c.arc(cx, cy, Math.min(d.r, 44), 0, 7); c.stroke();
    c.fillStyle = '#123524'; c.beginPath(); c.arc(cx + Math.min(d.r, 44) * 0.72, cy - Math.min(d.r, 44) * 0.72, 14, 0, 7); c.fill();
    c.strokeStyle = '#51e08a'; c.lineWidth = 2.4; c.stroke();
    txt(c, String(n + 1), cx + Math.min(d.r, 44) * 0.72, cy - Math.min(d.r, 44) * 0.72 + 1, 16, '#a8ffc8', 'center', 800);
  });
  if (s.hintIdx >= 0 && s.hintT > 0) {
    const d = lv.diffs[s.hintIdx];
    const cx = pm && d.x2 !== undefined ? d.x2 : d.x;
    const cy = pm && d.y2 !== undefined ? d.y2 : d.y;
    c.strokeStyle = 'rgba(255,202,106,0.95)'; c.lineWidth = 4; c.setLineDash([10, 8]);
    c.beginPath(); c.arc(cx, cy, d.r + 12, 0, 7); c.stroke(); c.setLineDash([]);
  }
  if (s.wrongMark && s.wrongMark.pm === pm) {
    const { x, y } = s.wrongMark;
    c.strokeStyle = '#ff6a6a'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 16, y - 16); c.lineTo(x + 16, y + 16);
    c.moveTo(x + 16, y - 16); c.lineTo(x - 16, y + 16); c.stroke();
  }
  c.restore();
  // clock chip
  rr(c, origin.x + 12, origin.y + PANEL_H - 50, 128, 38, 19, 'rgba(15,20,32,0.85)');
  txt(c, (pm ? 'DUSK ' : 'DAWN ') + timeLabel, origin.x + 76, origin.y + PANEL_H - 30, 19, pm ? '#c9b8ff' : ACC, 'center', 800);
}
export function draw(c, s, now = 0) {
  const lv = LEVELS[s.level];
  c.fillStyle = '#141a29'; c.fillRect(0, 0, W, H);
  const sh = s.shake > 0 ? Math.sin(now * 90) * 6 * s.shake : 0;
  c.save(); c.translate(sh, 0);
  // header
  txt(c, 'SAME PLACE, LATER', 24, 34, 34, INK, 'left', 900);
  txt(c, `Level ${s.level + 1}/5 · ${lv.name}`, 24, 72, 20, DIM, 'left', 600);
  const left = remaining(s);
  rr(c, 430, 14, 292, 62, 14, left ? '#3a2c14' : '#123524');
  txt(c, left ? `${left} LEFT TO FIND` : 'ALL FOUND', 576, 46, 34, left ? ACC : '#51e08a', 'center', 900);
  txt(c, `Score ${s.score}`, 1128, 30, 26, INK, 'right', 800);
  txt(c, s.combo > 1 ? `Combo x${s.combo}` : `Best combo x${Math.max(1, s.bestCombo)}`, 1128, 62, 19, s.combo > 1 ? ACC : DIM, 'right', 700);
  // timer bar
  const frac = Math.max(0, s.timeLeft / lv.time);
  rr(c, 24, 92, 1104, 14, 7, '#2a3349');
  rr(c, 24, 92, 1104 * frac, 14, 7, frac < 0.22 ? '#ff6a6a' : frac < 0.45 ? '#ffb84a' : '#51c878');
  txt(c, `${Math.ceil(s.timeLeft)}s`, 576, 99, 15, '#0f1420', 'center', 900);
  drawPanel(c, s, PANEL_L, false, lv.dawn);
  drawPanel(c, s, PANEL_R, true, lv.dusk);
  // footer toast + controls
  rr(c, 24, 632, 1104, 72, 12, PANEL_BG);
  if (s.toast) wrap(c, s.toast, 44, 654, 1064, 20, INK, 26);
  txt(c, 'Click either panel · H hint (-30) · P pause · R restart · M mute', 1108, 692, 15, DIM, 'right', 600);
  c.restore();
  if (s.screen !== 'playing') drawOverlay(c, s);
  if (s.paused && s.screen === 'playing') drawOverlay(c, s);
}
function drawOverlay(c, s) {
  c.fillStyle = 'rgba(10,14,24,0.78)'; c.fillRect(0, 0, W, H);
  rr(c, 276, 96, 600, 528, 22, '#1d2436');
  c.strokeStyle = '#3a4663'; c.lineWidth = 2; c.beginPath(); c.roundRect(276, 96, 600, 528, 22); c.stroke();
  const cx = 576;
  if (s.screen === 'start') {
    txt(c, 'SAME PLACE, LATER', cx, 168, 46, INK, 'center', 900);
    txt(c, 'a spot-the-difference game about time itself', cx, 208, 21, ACC, 'center', 700);
    wrap(c, 'Nothing moved. Nothing vanished. The left panel is dawn, the right panel is dusk — the same place, twelve hours later. Find every trace the day left behind: shadows that swung, lamps that lit, clocks that turned, tides that rose.', 336, 262, 480, 20, INK, 28);
    txt(c, 'Wrong click: -5s and -50 · Hint (H): -30 · Combo pays extra', cx, 404, 18, DIM, 'center', 600);
    LEVELS.forEach((l, i) => {
      rr(c, 336 + i * 98, 440, 88, 62, 12, i === 0 ? '#3a2c14' : '#2a3349');
      txt(c, String(i + 1), 380 + i * 98, 462, 24, ACC, 'center', 900);
      txt(c, l.name.split(' ')[0], 380 + i * 98, 488, 14, DIM, 'center', 700);
    });
    rr(c, 426, 530, 300, 58, 16, '#c96f2e');
    txt(c, 'START THE DAY  (Enter)', cx, 560, 23, '#fff7e8', 'center', 900);
  } else if (s.screen === 'clear' || s.screen === 'win') {
    txt(c, s.screen === 'win' ? 'FIVE DAYS, ALL ACCOUNTED FOR' : 'DAY COMPLETE', cx, 210, s.screen === 'win' ? 31 : 38, '#51e08a', 'center', 900);
    txt(c, `${LEVELS[s.level].name}  ${LEVELS[s.level].dawn} -> ${LEVELS[s.level].dusk}`, cx, 262, 24, INK, 'center', 700);
    txt(c, `Level score ${s.levelScore} · Total ${s.score} · Best combo x${Math.max(1, s.bestCombo)}`, cx, 316, 22, DIM, 'center', 600);
    wrap(c, s.screen === 'win'
      ? 'You read time in shadows, lamplight, tide lines and clock hands. The places never changed — only the hour did.'
      : 'Every trace of the passing day, found. The next place is waiting for its evening.', 356, 378, 440, 20, INK, 28);
    rr(c, 426, 500, 300, 58, 16, '#c96f2e');
    txt(c, s.screen === 'win' ? 'PLAY AGAIN  (Enter)' : 'NEXT PLACE  (Enter)', cx, 530, 23, '#fff7e8', 'center', 900);
  } else if (s.screen === 'over') {
    txt(c, 'NIGHT FELL FIRST', cx, 220, 42, '#ff8a8a', 'center', 900);
    txt(c, `${remaining(s)} traces of the day stayed hidden in ${LEVELS[s.level].name}.`, cx, 282, 22, INK, 'center', 600);
    txt(c, `Score ${s.score} · Found ${s.found.length}/${LEVELS[s.level].diffs.length} this level`, cx, 330, 21, DIM, 'center', 600);
    wrap(c, 'Look for what time does: shadows swing east, lamps wake, water climbs, smoke rises. The objects themselves never cheat.', 356, 392, 440, 20, INK, 28);
    rr(c, 426, 500, 300, 58, 16, '#c96f2e');
    txt(c, 'TRY THE DAY AGAIN  (Enter)', cx, 530, 22, '#fff7e8', 'center', 900);
  } else if (s.paused) {
    txt(c, 'PAUSED', cx, 300, 48, INK, 'center', 900);
    txt(c, 'The day is holding its breath. Press P to resume.', cx, 360, 21, DIM, 'center', 600);
  }
}

/* ---------------- screenshot demo states (real game states) ---------------- */
export function makeShotState(name) {
  const s = createState();
  if (name === 'start') return s;
  if (name === 'cover') {
    startLevel(s, 0); s.found = [0, 1, 4]; s.score = 350; s.combo = 3; s.bestCombo = 3;
    s.timeLeft = 118; s.totalFound = 3;
    s.toast = '+150  Quay lamps sleep through dawn and light the stones by evening.';
    return s;
  }
  if (name === 'garden') {
    startLevel(s, 2); s.found = [0, 1, 2, 4]; s.score = 1240; s.combo = 2; s.bestCombo = 4;
    s.timeLeft = 96; s.totalFound = 15;
    s.toast = '+125  Nothing at dawn; by dusk the hedge is full of slow green sparks.';
    return s;
  }
  if (name === 'win') {
    startLevel(s, 4); s.found = LEVELS[4].diffs.map((_, i) => i);
    s.screen = 'win'; s.score = 3420; s.levelScore = 1080; s.bestCombo = 6; s.timeLeft = 74;
    s.toast = 'Day complete. Time bonus +148.';
    return s;
  }
  return s;
}

/* ---------------- browser boot ---------------- */
if (typeof document !== 'undefined') {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  let s = params.get('shot') ? makeShotState(params.get('shot')) : createState();
  let audio = null;
  const beep = (f, d = 0.12, type = 'sine', g = 0.06) => {
    if (s.muted) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), gn = audio.createGain();
      o.type = type; o.frequency.value = f;
      gn.gain.setValueAtTime(g, audio.currentTime);
      gn.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + d);
      o.connect(gn).connect(audio.destination); o.start(); o.stop(audio.currentTime + d);
    } catch { /* audio is decoration */ }
  };
  const jingle = notes => notes.forEach((f, i) => setTimeout(() => beep(f, 0.18, 'triangle', 0.07), i * 110));
  function resize() {
    const scale = Math.min(innerWidth / W, innerHeight / H);
    canvas.width = W; canvas.height = H;
    canvas.style.width = `${W * scale}px`; canvas.style.height = `${H * scale}px`;
  }
  addEventListener('resize', resize); resize();
  function advance() {
    if (s.screen === 'start') { startLevel(s, 0); beep(523); }
    else if (s.screen === 'clear') { startLevel(s, s.level + 1); beep(659); }
    else if (s.screen === 'win') { const m = s.muted; s = createState(); s.muted = m; startLevel(s, 0); }
    else if (s.screen === 'over') { s.score = Math.max(0, s.score - s.levelScore); startLevel(s, s.level); }
  }
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    if (s.screen !== 'playing') {
      if (s.screen === 'start' && y > 440 && y < 502 && x > 336 && x < 816) {
        startLevel(s, Math.min(4, Math.floor((x - 336) / 98))); beep(523); return;
      }
      if (x > 426 && x < 726 && y > 490 && y < 600) advance();
      return;
    }
    if (s.paused) { s.paused = false; return; }
    for (const [origin, pm] of [[PANEL_L, false], [PANEL_R, true]]) {
      const px = x - origin.x, py = y - origin.y;
      if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) {
        const res = clickPanel(s, px, py, pm);
        if (res === 'found') { beep(740 + s.combo * 60, 0.14, 'triangle'); if (s.screen !== 'playing') jingle([523, 659, 784, 1047]); }
        else if (res === 'wrong') beep(160, 0.2, 'sawtooth', 0.04);
        return;
      }
    }
  });
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'enter' || k === ' ') { if (s.screen !== 'playing') advance(); else if (s.paused) s.paused = false; }
    else if (k === 'h') { if (useHint(s) >= 0) beep(880, 0.1, 'triangle'); }
    else if (k === 'p' || k === 'escape') { if (s.screen === 'playing') s.paused = !s.paused; }
    else if (k === 'r' && s.screen === 'playing') startLevel(s, s.level);
    else if (k === 'm') s.muted = !s.muted;
    else if (s.screen === 'start' && k >= '1' && k <= '5') startLevel(s, Number(k) - 1);
  });
  let last = performance.now();
  (function frame(now) {
    tick(s, Math.min(0.05, (now - last) / 1000)); last = now;
    draw(ctx, s, now / 1000);
    const st = document.getElementById('status');
    if (st) st.textContent = `${LEVELS[s.level].name}: ${remaining(s)} differences left, score ${s.score}, ${Math.ceil(s.timeLeft)} seconds.`;
    requestAnimationFrame(frame);
  })(last);
}
