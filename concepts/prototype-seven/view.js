/* Flock Drop, seven bays: draws the event list from round.js and adds the review controls.
   It decides nothing: counts, awards and order all come from the list, so any moment can be shown again by seeking. */
'use strict';
const R = window.FlockRound, W = 360, H = 720, $ = id => document.getElementById(id), query = new URLSearchParams(location.search);
const cv = $('c'), ctx = cv.getContext('2d'), FONT = '"Trebuchet MS",system-ui,sans-serif', INK = '#2a1608', CREAM = '#fff3d6', GOLD = '#ffc83a';
const image = src => { const i = new Image(); i.src = src; return i; };
const hens = image('../prototype/hens.png'), bears = image('../prototype/bears.png');
const money = c => (c / 100).toFixed(2), clamp = v => Math.max(0, Math.min(1, v)), ease = v => v * v * (3 - 2 * v), mix = (a, b, v) => a + (b - a) * v;

// ---------- layout ----------
const BAYW = 48, X0 = 12, TOP = 262, FLOOR = 556, HEN = 17, PER_ROW = 3, ROW = 12, MOUTH = [78, 128], PERCH = [72, 222], METER = [92, 44, 176, 14];
const bayX = b => X0 + (b + 0.5) * BAYW;
const shelfY = target => 400 + target * 2.8;                       // a bigger flock gets a deeper bay
const noise = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
function slot(bay, n, base) {                                      // place n in the pile, filled from the base up
  const row = Math.floor(n / PER_ROW), col = n % PER_ROW;
  return [bayX(bay) + (col - 1) * 14 + (row % 2 ? 2 : -2) + (noise(n + bay * 31) - 0.5) * 3, base - 8 - row * ROW - noise(n * 3 + bay) * 2];
}

// ---------- state ----------
let mode = 'recorded', pace = 'recorded', tl, state, wall = 0, running = false, paused = false, slow = false, points = [], opens = {}, lastNow = 0;
const START_BALANCE = 2000;
function load() {
  tl = R.buildTimeline(R.ROUNDS[mode], pace === 'recorded' ? null : R.PACES[pace]);
  opens = {}; const at = k => tl.events.find(e => e.type === k), seen = [];
  for (const e of tl.events) { if (e.type === 'open') opens[e.bay] = R.boardTime(tl, e.t); }
  const add = (t, name) => seen.push({ t, name }), rescue = tl.pauses[0], reload = at('reload');
  if (pace === 'recorded') add(R.CLIP_START, 'Recording starts');
  add(rescue.from, 'Board held'); add(rescue.from + rescue.dur * 0.5, 'Rescue shown'); add(rescue.from + rescue.dur, 'Board resumes');
  add(at('award').t + 60, 'Bear 4 hit'); add(reload.t - 10, 'Before reload');
  if (tl.cut) add(tl.end, 'Recording ends');
  else {
    const late = tl.events.filter(e => e.type === 'land' && e.bay === 1 && e.t > reload.t);
    add(reload.t + reload.count * 8.7 + 20, 'Reloaded'); add(late[late.length - 2].t + 5, 'Bay 2 one short'); add(late[late.length - 1].t + 5, 'Bay 2 opens'); add(tl.end, 'Settled');
  }
  points = seen; reset();
}
function reset() { wall = 0; running = false; paused = false; state = R.newState(); sync(); }
function start() { if (running) return; reset(); running = true; sfx.wake(); sync(); }
function seek(t) { wall = Math.min(t, tl.end); state = R.stateAt(tl, wall); running = true; paused = true; sync(); }
function step(dir) {
  const now = running ? wall : -1, list = dir > 0 ? points : points.slice().reverse();
  const p = list.find(q => dir > 0 ? q.t > now + 1 : q.t < now - 1); if (p) seek(p.t);
}
let slowFrames = 0;                                                // a phone that cannot keep up gets half the drawing resolution
function tick(now) {
  const dt = Math.min(250, now - (lastNow || now)); lastNow = now;
  if (running && cv.width > W) { slowFrames = dt > 26 ? slowFrames + 1 : Math.max(0, slowFrames - 1); if (slowFrames > 12) { cv.width = W; cv.height = H; } }
  if (running && !paused && wall < tl.end) { wall = Math.min(tl.end, wall + dt * (slow ? 0.25 : 1)); R.advance(tl, state, wall, sound); sync(); }
  draw(); requestAnimationFrame(tick);
}

// ---------- sound (synthesised, off until asked for) ----------
const sfx = (() => {
  let ac = null, on = false; const last = {};
  const tone = (f0, f1, dur, type, vol, delay = 0) => { const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02); };
  const list = { launch: () => tone(240, 110, 0.09, 'sine', 0.08), land: () => tone(200, 130, 0.05, 'triangle', 0.06), open: () => { tone(150, 50, 0.25, 'sawtooth', 0.1); tone(900, 200, 0.12, 'square', 0.03); },
    rescue: () => [523, 659, 880].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.09, i * 0.12)), award: () => tone(340, 120, 0.18, 'sine', 0.14), cash: () => tone(990, 1320, 0.12, 'triangle', 0.07), load: () => tone(500, 620, 0.04, 'sine', 0.05), meter: () => tone(1200, 1200, 0.03, 'sine', 0.02) };
  return { wake() { if (on && !ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac && ac.state === 'suspended') ac.resume(); },
    toggle() { on = !on; this.wake(); return on; }, play(n) { if (!on || !ac || !list[n]) return; const t = performance.now(); if (t - (last[n] || 0) < 45) return; last[n] = t; list[n](); } };
})();
const sound = e => sfx.play(e.type);

// ---------- drawing ----------
function box(x, y, w, h, r, fill, line) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = INK; ctx.lineWidth = line; ctx.stroke(); } }
function text(str, x, y, size, fill, outline = 4) {
  ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (outline) { ctx.lineWidth = outline; ctx.strokeStyle = INK; ctx.strokeText(str, x, y); } ctx.fillStyle = fill; ctx.fillText(str, x, y);
}
function hen(kind, x, y, size, angle = 0) {                        // kind 3, the yellow one, is kept for the rescued chicks
  if (!hens.complete || !hens.naturalWidth) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.drawImage(hens, kind * 96, 0, 96, 96, -size / 2, -size / 2, size, size); ctx.restore();
}
const kindOf = c => c.wave ? 3 : c.id % 3;
function cage(x, y, w, h, opened) {
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - h / 2, w, h); ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 1.6; ctx.beginPath();
  const swing = opened ? w * 0.75 : 0;
  for (let i = 0; i <= 4; i++) { const px = x - w / 2 + w * i / 4; ctx.moveTo(opened ? x + w / 2 + swing * i / 4 : px, y - h / 2 - (opened ? i * 1.5 : 0)); ctx.lineTo(opened ? x + w / 2 + swing * i / 4 : px, y + h / 2 + (opened ? i * 1.5 : 0)); }
  ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x + w / 2, y - h / 2); ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x + w / 2, y + h / 2); ctx.stroke();
}
function drawBear(b, t) {                                          // a bear that was hit is drawn in front of the pile, so the award has a visible cause
  if (!bears.complete || !bears.naturalWidth) return;
  const hit = state.hit[b], x = bayX(b), y = shelfY(tl.round.targets[b]), since = hit ? t - tl.coins.find(c => c.bay === b).from : 0;
  const cell = hit ? (since < 180 ? 2 : 3) : state.done ? 1 : 0, jolt = hit && since < 180 ? Math.sin(since / 12) * 2 : 0, sink = hit ? Math.min(6, since / 20) : 0;
  ctx.save(); ctx.beginPath(); ctx.rect(x - BAYW / 2 + 2, y, BAYW - 4, FLOOR - y); ctx.clip(); ctx.drawImage(bears, cell * 160, 0, 160, 160, x - 24 + jolt, FLOOR - 48 + sink, 48, 48); ctx.restore();
}
function drawBay(b, t) {
  const { targets, bears: value, cages, stake } = tl.round, x = bayX(b), left = x - BAYW / 2, y = shelfY(targets[b]), open = state.open[b], since = t - opens[b], hit = state.hit[b];
  if (!hit) drawBear(b, t);
  box(left + 3, FLOOR + 4, BAYW - 6, 24, 4, hit ? '#ffd65a' : 'rgba(255,243,214,.94)', 1.5); text(money(value[b] * stake / 10), x, FLOOR + 16.5, 13, INK, 0);
  if (cages.includes(b)) {
    const freed = tl.pauses.some(p => p.bay === b && wall >= p.from), cy = y + 22;
    if (!freed) hen(3, x, cy, 18, Math.sin(t / 260 + b) * 0.12); cage(x, cy, 24, 22, freed);
  }
  // the wooden shelf, whole or broken
  const f = clamp(state.landed[b] / targets[b]);
  if (!open) {
    const near = targets[b] - state.landed[b] <= 3 && state.landed[b] > 0 ? Math.sin(t / 30) * 0.8 : 0;
    box(left + 1, y + near, BAYW - 2, 15, 3, '#a8733f', 2); if (f > 0) box(left + 3, y + 2 + near, (BAYW - 6) * f, 11, 2, f > 0.7 ? '#e8742c' : '#d09a4e'); text(`${state.landed[b]}/${targets[b]}`, x, y + 8 + near, 12, CREAM, 3);
  } else {
    const fall = clamp(since / 260);
    for (const side of [-1, 1]) { ctx.save(); ctx.translate(x + side * (BAYW / 2 - 1), y + 2); ctx.rotate(side * -1.25 * fall); box(side < 0 ? 0 : -BAYW * 0.38, 0, BAYW * 0.38, 12, 2, '#a8733f', 2); ctx.restore(); }
    for (let i = 0; i < 6 && since < 500; i++) { const v = since / 1000; ctx.save(); ctx.globalAlpha = 1 - since / 500; ctx.translate(x + (noise(i + b) - 0.5) * 70 * v * 3, y - (40 + noise(i * 7) * 70) * v + 420 * v * v); ctx.rotate(i + v * 12); box(-4, -1.5, 8, 3, 1, '#d09a4e'); ctx.restore(); }
  }
}
function pileTop(b) { const base = state.open[b] ? FLOOR : shelfY(tl.round.targets[b]); return base - Math.ceil(state.landed[b] / PER_ROW) * ROW - 18; }
function drawChick(c, t) {
  if (t < c.from) return;
  const shelf = slot(c.bay, Math.max(0, c.n), shelfY(tl.round.targets[c.bay]));
  if (t < c.to) {                                                  // an arc over the board, then down between the dividers
    const u = (t - c.from) / (c.to - c.from), over = 0.62, top = [bayX(c.bay) + (noise(c.id) - 0.5) * 20, TOP - 22], lift = 40 + noise(c.id * 5) * 60; let x, y;
    if (u < over) { const v = u / over; x = mix(MOUTH[0], top[0], v); y = mix(MOUTH[1], top[1], v * v) - lift * 4 * v * (1 - v) * 0.6; } else { const v = (u - over) / (1 - over); x = mix(top[0], shelf[0], v); y = mix(top[1], shelf[1], v * (0.5 + 0.5 * v)); }
    hen(kindOf(c), x, y, HEN + 2, (noise(c.id * 9) - 0.5) * 14 * u + c.id); return;
  }
  const opened = opens[c.bay]; let [x, y] = shelf, tilt = (noise(c.id) - 0.5) * 0.9;
  if (opened != null && t >= opened) {                             // the whole pile falls through; later ones follow it down
    const low = slot(c.bay, c.n, FLOOR), v = Math.max(0, t - Math.max(opened + (c.n % 4) * 12, c.to)) / 1000; y = Math.min(low[1], y + 1400 * v * v); if (low[1] < shelf[1]) y = mix(shelf[1], low[1], clamp(v * 5)); x = mix(x, low[0], clamp(v * 4)); tilt += y < low[1] ? v * 5 : 0;
  } else { const v = (t - c.to) / 160; if (v < 1) y -= Math.sin(v * Math.PI) * 4; }
  hen(kindOf(c), x, y, HEN, tilt);
}
function drawCannon(t) {
  const last = tl.chicks.reduce((a, c) => c.from <= t && c.from > a ? c.from : a, -999), kick = clamp(1 - (t - last) / 90) * 4;
  ctx.lineCap = 'butt';
  for (const [w, col, o] of [[44, INK, 0], [38, '#8d9199', 0], [20, '#b9bdc4', -5], [5, '#d9dce1', -10]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-10, 186 + o); ctx.quadraticCurveTo(34, 186 + o, MOUTH[0] - 8 - kick, MOUTH[1] + 8 + o * 0.6); ctx.stroke(); }
  ctx.save(); ctx.translate(MOUTH[0] - 6 - kick, MOUTH[1] + 6); ctx.rotate(0.75); box(-26, -7, 52, 13, 3, '#9da1a9', 3); ctx.restore();
  text(String(state.cannon), 30, 184, 24, CREAM, 5);
  if (state.reserve > 0) { hen(3, PERCH[0], PERCH[1], 34, Math.sin(wall / 180) * 0.08); box(PERCH[0] + 18, PERCH[1] - 13, 46, 26, 8, 'rgba(42,22,8,.88)', 2); text('+' + state.reserve, PERCH[0] + 41, PERCH[1] + 1, 17, GOLD, 0); }
}
function drawTravel(t) {                                           // count markers go to the meter, coins to the round total
  for (const m of tl.marks) if (t >= m.from && t < m.to) { const v = ease((t - m.from) / (m.to - m.from)), x = mix(bayX(m.bay), METER[0] + 14, v) - Math.sin(v * Math.PI) * 26, y = mix(FLOOR - 70, METER[1] + 7, v); ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fillStyle = '#8fe3ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); }
  for (const c of tl.coins) {
    if (t < c.from) continue; const age = t - c.from, x = bayX(c.bay);
    if (age < 900) { ctx.globalAlpha = clamp((900 - age) / 200); text('+' + money(c.cents), Math.max(34, Math.min(W - 34, x)), shelfY(tl.round.targets[c.bay]) + 8 - 20 * clamp(age / 300), 20, GOLD); ctx.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) { const v = ease(clamp((age - 350 - i * 50) / (c.to - c.from - 550))); if (age < 350 + i * 50 || v >= 1) continue; const px = mix(x, 268, v) + Math.sin(v * Math.PI) * 30, py = mix(FLOOR - 40, 22, v); ctx.beginPath(); ctx.ellipse(px, py, 6 * Math.abs(Math.cos(age / 90 + i)) + 1.5, 6, 0, 0, 7); ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
}
function drawMeter() {
  const [x, y, w, h] = METER, goal = 80; box(x, y, w, h, 7, 'rgba(42,22,8,.88)', 2); if (state.meter) box(x + 2, y + 2, Math.max(8, (w - 4) * clamp(state.meter / goal)), h - 4, 5, '#4fb9dc'); text(`${state.meter}/${goal}`, x + w / 2, y + h / 2 + 0.5, 11, CREAM, 3);
}
function drawNeeds() {                                             // while the cannon reloads: what each unfinished pile still needs
  const reload = tl.events.find(e => e.type === 'reload'), from = reload.t - 700; if (wall < from) return;
  for (let b = 0; b < R.BAYS; b++) if (!state.open[b]) { const need = tl.round.targets[b] - state.landed[b], y = pileTop(b) - 6; box(bayX(b) - 22, y - 9, 44, 18, 6, 'rgba(42,22,8,.88)', 0); text(`${need} more`, bayX(b), y + 0.5, 10.5, need <= 3 ? GOLD : CREAM, 0); }
}
function drawRescue() {
  const p = tl.pauses.find(q => wall >= q.from && wall < q.from + q.dur); if (!p) return;
  const v = (wall - p.from) / p.dur, dark = clamp(v / 0.12) * clamp((1 - v) / 0.12), from = [bayX(p.bay), shelfY(tl.round.targets[p.bay]) + 22], mid = [W / 2, 318];
  ctx.fillStyle = `rgba(20,9,2,${0.72 * dark})`; ctx.fillRect(0, 0, W, 588);
  const up = ease(clamp((v - 0.04) / 0.26)), away = ease(clamp((v - 0.8) / 0.16)), x = mix(mix(from[0], mid[0], up), PERCH[0], away), y = mix(mix(from[1], mid[1], up), PERCH[1], away) - Math.sin(clamp(up) * Math.PI) * 30, size = mix(mix(18, 150, up), 34, away);
  const glow = up * (1 - away); if (glow > 0.05) { const g = ctx.createRadialGradient(x, y, 10, x, y, 130); g.addColorStop(0, `rgba(255,214,90,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,214,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 588); }
  ctx.globalAlpha = glow; cage(mid[0] - 92, mid[1] + 40, 52, 58, true); ctx.globalAlpha = 1;
  hen(3, x, y, size, Math.sin(wall / 70) * 0.1 * (1 - v * 0.6));
  const show = clamp((v - 0.3) / 0.05) * clamp((0.82 - v) / 0.05); if (show > 0 && p.extra) { ctx.globalAlpha = show; text('+' + p.extra, mid[0], mid[1] + 112, 58, GOLD, 8); text('more chicks this round', mid[0], mid[1] + 152, 15, CREAM, 4); ctx.globalAlpha = 1; }
}
function draw() {
  const t = R.boardTime(tl, wall), reload = tl.events.find(e => e.type === 'reload'), k = cv.width / W;
  ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, FLOOR, 0, H); g.addColorStop(0, '#6b3d1c'); g.addColorStop(1, '#3a1e0c'); ctx.fillStyle = g; ctx.fillRect(0, FLOOR, W, H - FLOOR);
  const shift = reload && wall >= reload.t && wall < reload.t + 260 ? Math.sin((wall - reload.t) / 260 * Math.PI) * 3 : 0;
  ctx.save(); ctx.translate(0, shift);
  ctx.fillStyle = 'rgba(28,15,7,.62)'; ctx.fillRect(X0, TOP, BAYW * 7, FLOOR - TOP);
  for (let b = 0; b < R.BAYS; b++) drawBay(b, t);
  if (running) for (const c of tl.chicks) if (t >= c.to) drawChick(c, t);
  for (let b = 0; b < R.BAYS; b++) if (state.hit[b]) drawBear(b, t);
  ctx.fillStyle = '#8a5a2c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2; for (let b = 0; b <= R.BAYS; b++) { ctx.beginPath(); ctx.roundRect(X0 + b * BAYW - 2, TOP, 4, FLOOR - TOP + 2, 2); ctx.fill(); ctx.stroke(); }
  if (running) { for (const c of tl.chicks) if (t < c.to) drawChick(c, t); drawNeeds(); }
  ctx.restore();
  drawCannon(t); drawMeter(); if (running) { drawTravel(t); drawRescue(); }
}

// ---------- interface ----------
const put = (id, str) => { const e = $(id); if (e.textContent !== str) e.textContent = str; };
function sync() {
  const s = state, ended = running && wall >= tl.end, settled = s.settlements ? s.won : 0;
  if (!running) s.cannon = 100;
  put('bal', money(START_BALANCE - s.staked + settled)); put('won', money(s.shown)); put('stake', money(tl.round.stake));
  put('msg', !running ? 'One bet, 100 chicks. Fill a shelf and it breaks.' : !ended ? '' : tl.cut ? 'The recording ends here. Nothing is settled.' : `Round over. ${s.won > tl.round.stake ? 'Win' : 'Returned'} ${money(s.won)}`);
  $('bet').disabled = running && !ended; $('pause').disabled = !running || ended; put('pause', paused ? 'Play' : 'Pause');
  for (const m of ['recorded', 'test17']) $('m-' + m).setAttribute('aria-pressed', String(m === mode));
  const near = running ? points.filter(p => p.t <= wall + 1).pop() : null; put('point', near ? `${near.name} \u00b7 ${(wall / 1000).toFixed(1)} s` : 'Checkpoints');
}
$('bet').addEventListener('click', () => { if (running && wall >= tl.end) running = false; start(); });
$('pause').addEventListener('click', () => { paused = !paused; sync(); });
$('slow').addEventListener('click', () => { slow = !slow; $('slow').setAttribute('aria-pressed', String(slow)); });
for (const m of ['recorded', 'test17']) $('m-' + m).addEventListener('click', () => { mode = m; load(); });
$('pace').addEventListener('change', e => { pace = e.target.value; load(); });
$('prev').addEventListener('click', () => step(-1)); $('next').addEventListener('click', () => step(1));
$('sound').addEventListener('click', () => $('sound').setAttribute('aria-pressed', String(sfx.toggle())));
function fit() { $('stage').style.transform = `translate(-50%,-50%) scale(${Math.min(innerWidth / W, innerHeight / H)})`; }
addEventListener('resize', fit); fit();
if (R.ROUNDS[query.get('round')]) mode = query.get('round');
load(); requestAnimationFrame(tick);
window.sevenBay = { seek, start, points: () => points, state: () => state, wall: () => wall, end: () => tl.end, timeline: () => tl };
