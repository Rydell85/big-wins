/* Flock Drop, seven bays: draws the event list from round.js and adds the review controls.
   It decides nothing: counts, awards and order all come from the list, so any moment can be shown again by seeking. */
'use strict';
const R = window.FlockRound, W = 360, H = 720, $ = id => document.getElementById(id), query = new URLSearchParams(location.search);
const cv = $('c'), ctx = cv.getContext('2d'), FONT = '"Trebuchet MS",system-ui,sans-serif', INK = '#17182f', CREAM = '#f6f5ff', GOLD = '#ffd83d';
const image = src => { const i = new Image(); i.src = src; return i; };
const wings = image('spread.png'), barrel = image('barrel.png'), pipe = image('pipe.png'), machine = image('machine.jpg');
const hens = image('../prototype/hens.png'), bears = image('../prototype/bears.png');
const money = c => (c / 100).toFixed(2), clamp = v => Math.max(0, Math.min(1, v)), ease = v => v * v * (3 - 2 * v), mix = (a, b, v) => a + (b - a) * v;

// ---------- layout ----------
const BAYW = 48, X0 = 12, TOP = 262, FLOOR = 556, HEN = 17, ROW = 10.5, MOUTH = [28, 150], PERCH = [28, 100], METER = [92, 44, 176, 14];
const bayX = b => X0 + (b + 0.5) * BAYW;
// A shelf sinks under its flock, the same for every chick and a little faster as the wood tires. Bay 2 follows the recording: 428, 441, 457 at 9, 14, 19 chicks.
function sunk(target, count) {
  const f = count / target, travel = Math.min(2.72 * target, 87 - 0.7 * target); return 395 + 0.7 * target + travel * (30.5 * f + 37.5 * f * f) / 68;
}
function shelfAt(b, t) {                                           // eased landing by landing, on the board clock; it stays where it was when it broke
  const until = Math.min(t, opens[b] ?? Infinity); let count = 0;
  for (const c of tl.chicks) if (c.bay === b && c.to < until) count += ease(clamp((until - c.to) / 140)); return sunk(tl.round.targets[b], Math.min(count, tl.round.targets[b]));
}
let shelf = [];                                                    // every shelf for the frame being drawn
const noise = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
function slot(bay, n, base) {                                      // place n in the pile, filled from the base up
  const pair = Math.floor(n / 7), k = n % 7, upper = k > 3, col = upper ? [1, 0, 2][k - 4] : [1, 3, 0, 2][k];   // rows of four and three; the next one drops into a low spot
  return [bayX(bay) + (upper ? (col - 1) * 11 : (col - 1.5) * 10.6) + (noise(n + bay * 31) - 0.5) * 2.4, base - 8 - (pair * 2 + (upper ? 1 : 0)) * ROW - noise(n * 3 + bay) * 3];
}

// ---------- the hit: the chick that breaks the shelf goes through it, lands on the bear and bounces ----------
// ms of board time after the shelf gives way; CONTACT is the bear award in round.js, so the hit and the money cannot drift apart
const BOW = 60, SPLIT = 150, CROUCH = 60, APEX = 200, HANG = 60, FRONT = 350, SETTLED = 520, BEAR = 48, BIRD = 24, FEET = 0.46;
const contact = b => tl.coins.find(c => c.bay === b).from - opens[b];
function squash(b, s) {                                            // height of the bear: 1 standing, less when hit
  const h = s - contact(b); return h < 0 ? 1 : h < CROUCH ? mix(1, 0.72, clamp(h / 25)) : mix(0.72, 0.88, ease(clamp((h - CROUCH) / 290)));
}
const crown = (b, s) => FLOOR - BEAR * squash(b, s) + 3;
function strikePose(b, s) {                                        // s = board time since the shelf gave way
  const n = tl.round.targets[b] - 1, from = slot(b, n, shelfAt(b, opens[b])), to = slot(b, n, FLOOR), x = bayX(b) - 3, hit = contact(b), h = s - hit, stand = at => crown(b, at) - BIRD * FEET;
  const drop = at => from[1] + (at < BOW ? 3 * Math.sin(at / BOW * Math.PI) : 8 * ((at - BOW) / (SPLIT - BOW)) ** 2);
  if (s < SPLIT) return { x: mix(from[0], x, ease(s / SPLIT)), y: drop(s), size: mix(HEN, BIRD, s / SPLIT), wings: 0, squat: 1 };
  if (h < 0) { const u = (s - SPLIT) / (hit - SPLIT); return { x, y: mix(drop(SPLIT), stand(0), 0.3 * u + 0.7 * u * u), size: BIRD, wings: 0, squat: 1 }; }
  if (h < CROUCH) return { x, y: stand(s), size: BIRD, wings: 0, squat: 0.82 };
  const apex = stand(0) - 22, up = clamp((h - CROUCH) / (APEX - CROUCH));
  if (h < APEX + HANG) return { x, y: mix(stand(hit + CROUCH), apex, 1 - (1 - up) ** 2), size: BIRD, wings: ease(clamp(up * 1.6)), squat: 1 };
  const u = ease(clamp((h - APEX - HANG) / (SETTLED - APEX - HANG))); return { x: mix(x, to[0], u), y: mix(apex, to[1], u), size: mix(BIRD, HEN, u), wings: 1 - u, squat: 1 };
}
const striking = (b, t) => opens[b] != null && t >= opens[b] && t < opens[b] + contact(b) + SETTLED;
const inFront = (b, t) => t < opens[b] + contact(b) + FRONT;

// ---------- state ----------
const review = query.get('view') === 'review' || query.has('round');
document.body.className = review ? 'review' : 'player';
let rate = 1, stakeCents = 100, ended = null;                       // ended: called once when a played round is over
let mode = review ? 'recorded' : 'test17', pace = 'recorded', tl, state, wall = 0, running = false, paused = false, slow = false, points = [], opens = {}, lastNow = 0;
const START_BALANCE = 2000;
function load(prepared) {
  tl = prepared || R.buildTimeline(Object.assign({}, R.ROUNDS[mode], { stake: stakeCents }), pace === 'recorded' ? null : R.PACES[pace]);
  opens = {}; const at = k => tl.events.find(e => e.type === k), seen = [];
  for (const e of tl.events) { if (e.type === 'open') opens[e.bay] = R.boardTime(tl, e.t); }
  if (prepared) { points = []; reset(); return; }   // checkpoints belong to the two review clips
  const add = (t, name) => seen.push({ t, name }), rescue = tl.pauses[0], reload = at('reload');
  if (pace === 'recorded') add(R.CLIP_START, 'Recording starts');
  add(rescue.from, 'Board held'); add(rescue.from + rescue.dur * 0.5, 'Rescue shown'); add(rescue.from + rescue.dur, 'Board resumes');
  add(at('award').t + 25, 'Bear 4 hit'); add(reload.t - 10, 'Before reload');
  if (tl.cut) add(tl.end, 'Recording ends');
  else {
    const late = tl.events.filter(e => e.type === 'land' && e.bay === 1 && e.t > reload.t);
    add(reload.t + reload.count * 8.7 + 20, 'Reloaded'); add(late[late.length - 2].t + 5, 'Bay 2 one short'); const broke = late[late.length - 1].t, hit = contact(1); add(broke + 110 * hit / 480, 'Bay 2 breaks'); add(broke + hit + 30, 'Bay 2 hit'); add(broke + hit + APEX, 'Bay 2 rebound'); add(tl.end, 'Settled');
  }
  points = seen; reset();
}
function reset() { wall = 0; running = false; paused = false; state = R.newState(); sync(); }
function start() { if (running) return; reset(); running = true; R.advance(tl, state, 0); sfx.wake(); sync(); }
function seek(t) { wall = Math.min(t, tl.end); state = R.stateAt(tl, wall); running = true; paused = true; sync(); }
function step(dir) {
  const now = running ? wall : -1, list = dir > 0 ? points : points.slice().reverse();
  const p = list.find(q => dir > 0 ? q.t > now + 1 : q.t < now - 1); if (p) seek(p.t);
}
let slowFrames = 0;                                                // a phone that cannot keep up gets half the drawing resolution
function tick(now) {
  const dt = Math.min(250, now - (lastNow || now)); lastNow = now;
  if (running && cv.width > W) { slowFrames = dt > 26 ? slowFrames + 1 : Math.max(0, slowFrames - 1); if (slowFrames > 12) { cv.width = W; cv.height = H; } }
  if (running && !paused && wall < tl.end) { wall = Math.min(tl.end, wall + dt * (slow ? 0.25 : rate)); R.advance(tl, state, wall, sound); sync(); if (wall >= tl.end && ended) ended(state.won); }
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
const UPRIGHT = [-0.35, 2.75, -0.35, 0];                           // turn that puts each picture on its feet
function hen(kind, x, y, size, angle = 0) {                        // kind 3, the yellow one, is kept for the rescued chicks
  if (!hens.complete || !hens.naturalWidth) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.drawImage(hens, kind * 96, 0, 96, 96, -size / 2, -size / 2, size, size); ctx.restore();
}
const ready = i => i.complete && i.naturalWidth > 0;
function spread(kind, x, y, size, open, flap) {                    // wings out: one picture, the wings hinge at the body. open 0-1 unfolds them, flap tilts them (up is minus)
  if (!ready(wings)) return hen(kind, x, y, size / 1.2, UPRIGHT[kind]);
  const C = 288, L = 80, Q = 226, k = size / C, reach = mix(0.35, 1, open);
  ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.scale(k, k);
  for (const [from, to, hinge, side] of [[0, L + 2, L, -1], [Q - 2, C, Q, 1]]) { ctx.save(); ctx.translate(hinge, 0); ctx.transform(reach, side * flap * reach, 0, 1, 0, 0); ctx.drawImage(wings, kind * C + from, 0, to - from, C, from - hinge, 0, to - from, C); ctx.restore(); }
  ctx.drawImage(wings, kind * C + L, 0, Q - L, C, L, 0, Q - L, C); ctx.restore();
}
const kindOf = c => c.wave ? 3 : c.id % 3;
function cage(x, y, w, h, opened) {
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - h / 2, w, h); ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 1.6; ctx.beginPath();
  const swing = opened ? w * 0.75 : 0;
  for (let i = 0; i <= 4; i++) { const px = x - w / 2 + w * i / 4; ctx.moveTo(opened ? x + w / 2 + swing * i / 4 : px, y - h / 2 - (opened ? i * 1.5 : 0)); ctx.lineTo(opened ? x + w / 2 + swing * i / 4 : px, y + h / 2 + (opened ? i * 1.5 : 0)); }
  ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x + w / 2, y - h / 2); ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x + w / 2, y + h / 2); ctx.stroke();
}
function drawCap(x, y, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.fillStyle = '#d8452b';
  ctx.beginPath(); ctx.arc(0, 0, 7, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); box(-12, -1.5, 14, 3.5, 1.7, '#a92f1b', 1.2); ctx.restore();
}
const HEAD = [[-4.5, 2], [-1, 4], [-5, 5], [4.5, 7]];              // top of the head in each bear picture, from the top centre
function drawBear(b, t) {
  if (!bears.complete || !bears.naturalWidth) return;
  const x = bayX(b), y = shelf[b], s = opens[b] != null ? t - opens[b] : -1, h = s < 0 ? -1 : s - contact(b);
  const cell = h >= 0 ? (h < 300 ? 2 : 3) : state.done ? 1 : 0, k = h >= 0 ? squash(b, s) : 1, jolt = h >= 0 && h < 120 ? Math.sin(h / 12) * 1.5 : 0, tall = BEAR * k, wide = BEAR * (1 + (1 - k) * 0.35);
  ctx.save(); ctx.beginPath(); ctx.rect(x - BAYW / 2 + 2, y, BAYW - 4, FLOOR - y); ctx.clip(); ctx.drawImage(bears, cell * 160, 0, 160, 160, x - wide / 2 + jolt, FLOOR - tall, wide, tall); ctx.restore();
  const on = [x + HEAD[h >= 0 ? 0 : cell][0], FLOOR - BEAR + HEAD[h >= 0 ? 0 : cell][1]];
  if (h < 0) drawCap(on[0], on[1], -0.12); else { const u = clamp(h / 600); drawCap(mix(on[0], x + 15, u), mix(on[1], FLOOR - 3, u) - 34 * 4 * u * (1 - u), -0.12 + u * 5.6); }   // the cap lands last
}
function drawStrike(b, t) {
  const c = tl.chicks.find(q => q.bay === b && q.n === tl.round.targets[b] - 1), p = strikePose(b, t - opens[b]), kind = kindOf(c), settle = 1 - clamp((p.size - HEN) / (BIRD - HEN));
  if (inFront(b, t)) { const y = crown(b, 0) - 22, g = ctx.createRadialGradient(p.x, y, 4, p.x, y, 26); g.addColorStop(0, 'rgba(20,9,2,.6)'); g.addColorStop(1, 'rgba(20,9,2,0)'); ctx.fillStyle = g; ctx.fillRect(bayX(b) - 22, y - 26, 44, 52); }   // shade behind the bird, so it reads against the flock
  if (p.wings > 0) { spread(kind, p.x, p.y + p.size * (FEET - 0.42 * 1.2), p.size * 1.2, p.wings, mix(0.5, -0.25, p.wings)); return; }
  ctx.save(); ctx.translate(p.x, p.y + p.size * FEET); ctx.scale(2 - p.squat, p.squat); hen(kind, 0, -p.size * FEET, p.size, UPRIGHT[kind] + restTilt(c) * settle * (t - opens[b] > SPLIT ? 1 : 1 - (t - opens[b]) / SPLIT)); ctx.restore();
}
function drawBay(b, t) {
  const { targets, bears: value, cages, stake } = tl.round, x = bayX(b), left = x - BAYW / 2, y = shelf[b], open = state.open[b], since = t - opens[b], hit = state.hit[b];
  if (!open) drawBear(b, t);
  box(left + 3, FLOOR + 4, BAYW - 6, 24, 4, hit ? '#ffd65a' : 'rgba(246,245,255,.94)', 1.5); text(review ? money(value[b] * stake / 10) : value[b] / 10 + 'x', x, FLOOR + 16.5, 13, INK, 0);
  if (cages.includes(b)) {
    const freed = tl.pauses.some(p => p.bay === b && wall >= p.from), cy = y + 22;
    const gone = tl.pauses.some(p => p.bay === b && wall >= p.from + p.dur);   // the empty cage makes room for the hit
    if (!freed) hen(3, x, cy, 18, Math.sin(t / 260 + b) * 0.12); if (!gone) cage(x, cy, 24, 22, freed);
  }
  // the wooden shelf, whole or broken
  const f = clamp(state.landed[b] / targets[b]);
  if (open && since < BOW) {                                       // the whole flock lands its weight: the plank bows, then splits
    ctx.beginPath(); ctx.moveTo(left + 1, y); ctx.quadraticCurveTo(x, y + 12 * since / BOW, left + BAYW - 1, y); ctx.lineTo(left + BAYW - 1, y + 14); ctx.quadraticCurveTo(x, y + 14 + 12 * since / BOW, left + 1, y + 14); ctx.closePath();
    ctx.fillStyle = '#ff4f9a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); text(`${targets[b]}/${targets[b]}`, x, y + 8 + 6 * since / BOW, 12, CREAM, 3);
  } else if (!open) {
    const near = targets[b] - state.landed[b] <= 3 && state.landed[b] > 0 ? Math.sin(t / 30) * 0.8 : 0;
    box(left + 1, y + near, BAYW - 2, 15, 3, '#26c6da', 2); if (f > 0) box(left + 3, y + 2 + near, (BAYW - 6) * f, 11, 2, f > 0.7 ? '#ff4f9a' : '#8c68ff'); box(x - 18, y + 1.5 + near, 36, 12, 2, '#20234d', 1); text(`${state.landed[b]}/${targets[b]}`, x, y + 8.2 + near, 11.5, CREAM, 0);
  } else {
    const fall = clamp((since - BOW) / (SPLIT - BOW));
    for (const side of [-1, 1]) { ctx.save(); ctx.translate(x + side * (BAYW / 2 - 1), y + 2); ctx.rotate(side * -1.25 * fall); box(side < 0 ? 0 : -BAYW * 0.38, 0, BAYW * 0.38, 12, 2, '#26c6da', 2); ctx.restore(); }
    for (let i = 0; i < 3 && since < 560; i++) { const v = (since - BOW) / 1000; ctx.save(); ctx.globalAlpha = 1 - since / 560; ctx.translate(x + [-1, 1, -0.6][i] * 90 * v, y - (30 + i * 25) * v + 420 * v * v); ctx.rotate(i + v * 12); box(-4, -1.5, 8, 3, 1, '#8c68ff'); ctx.restore(); }
  }
}
function pileTop(b) { const n = state.landed[b], rows = Math.floor(n / 7) * 2 + (n % 7 > 4 ? 2 : n % 7 ? 1 : 0); return (state.open[b] ? FLOOR : shelf[b]) - rows * ROW - 20; }
const restTilt = c => (noise(c.id) - 0.5) * 0.9;
function drawChick(c, t) {
  if (t < c.from) return;
  const spot = slot(c.bay, Math.max(0, c.n), shelf[c.bay]);          // its place on the shelf, which may still be sinking
  if (t < c.to) {                                                  // an arc over the board, then down between the dividers
    const u = (t - c.from) / (c.to - c.from), over = 0.62, top = [bayX(c.bay) + (noise(c.id) - 0.5) * 20, TOP - 22], lift = 6 + noise(c.id * 5) * 34, kind = kindOf(c); let x, y;
    if (u < over) { const v = u / over; x = mix(MOUTH[0], top[0], v); y = mix(MOUTH[1], top[1], v * v * v) - lift * 4 * v * (1 - v) * 0.6; } else { const v = (u - over) / (1 - over); x = mix(top[0], spot[0], v); y = mix(top[1], spot[1], v * (0.5 + 0.5 * v)); }
    const feet = ease(clamp((u - 0.7) / 0.25)), spin = ((noise(c.id * 9) - 0.5) * 10 * u) % (2 * Math.PI);   // feet first for the last stretch
    hen(kind, x, y, HEN + 2, UPRIGHT[kind] + mix(spin, restTilt(c), feet)); return;
  }
  const opened = opens[c.bay]; let [x, y] = spot, tilt = restTilt(c);
  if (opened != null && t >= opened) {                             // the pile falls along both sides of the gap and closes over it after the hit
    if (c.n === tl.round.targets[c.bay] - 1 && striking(c.bay, t)) { if (!inFront(c.bay, t)) drawStrike(c.bay, t); return; }
    const low = slot(c.bay, c.n, FLOOR), s = t - opened, v = Math.max(0, t - Math.max(opened + BOW + (c.n % 4) * 12, c.to)) / 1000, side = low[0] < bayX(c.bay) ? -1 : 1;
    const closing = ease(clamp((s - contact(c.bay) - FRONT) / (SETTLED - FRONT)));
    if (s < BOW && c.to <= opened) y += 3 * Math.sin(s / BOW * Math.PI);
    y = low[1] < spot[1] ? mix(y, low[1], clamp(v * 5)) : Math.min(low[1], y + 1400 * v * v); x = mix(x, mix(bayX(c.bay) + side * 16, low[0], closing), clamp(v * 6)); if (y < low[1]) tilt += v * 5 * side;
  } else { const v = (t - c.to) / 160; if (v < 1) y -= Math.sin(v * Math.PI) * 4; }
  hen(kindOf(c), x, y, HEN, UPRIGHT[kindOf(c)] + tilt);
}
function drawCannon(t) {
  const last = tl.chicks.reduce((a, c) => c.from <= t && c.from > a ? c.from : a, -999), kick = clamp(1 - (t - last) / 90) * 4;
  if (ready(pipe)) for (let y = FLOOR + 32; y > MOUTH[1]; y -= 8) ctx.drawImage(pipe, 0, 0, pipe.naturalWidth, pipe.naturalHeight, -1, y - 8, 12, 8.5);   // feeds the barrel from the machine
  if (ready(barrel)) { const h = 58, w = h * barrel.naturalWidth / barrel.naturalHeight; ctx.drawImage(barrel, MOUTH[0] + 20 - w - kick, MOUTH[1] - h * 0.5, w, h); }
  box(4, MOUTH[1] + 33, 48, 26, 8, 'rgba(20,21,52,.94)', 2); text(String(state.cannon), 28, MOUTH[1] + 47, 19, CREAM, 0);
  if (state.reserve > 0) { hen(3, PERCH[0], PERCH[1], 34, Math.sin(wall / 180) * 0.08); box(PERCH[0] + 18, PERCH[1] - 13, 46, 26, 8, 'rgba(20,21,52,.94)', 2); text('+' + state.reserve, PERCH[0] + 41, PERCH[1] + 1, 17, GOLD, 0); }
}
function drawTravel(t) {                                           // count markers go to the meter, coins to the round total
  if (review || tl.round.meterStart) for (const m of tl.marks) if (t >= m.from && t < m.to) { const v = ease((t - m.from) / (m.to - m.from)), x = mix(bayX(m.bay) - 21, METER[0] + 14, v) - Math.sin(v * Math.PI) * 26, y = mix(FLOOR - 70, METER[1] + 7, v); ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fillStyle = '#8fe3ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); }
  for (const c of tl.coins) {
    if (t < c.from) continue; const age = t - c.from, x = bayX(c.bay);
    if (age < 900) { ctx.globalAlpha = clamp((900 - age) / 200); text('+' + money(c.cents), x + (c.bay < R.BAYS - 1 ? 33 : -33), FLOOR - 58, 17, GOLD); ctx.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) { const v = ease(clamp((age - 350 - i * 50) / (c.to - c.from - 550))); if (age < 350 + i * 50 || v >= 1) continue; const px = mix(x, 268, v) + Math.sin(v * Math.PI) * 30, py = mix(FLOOR - 40, 22, v); ctx.beginPath(); ctx.ellipse(px, py, 6 * Math.abs(Math.cos(age / 90 + i)) + 1.5, 6, 0, 0, 7); ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
}
function drawMeter() {
  const [x, y, w, h] = METER, goal = 80; box(x, y, w, h, 7, 'rgba(20,21,52,.94)', 2); if (state.meter) box(x + 2, y + 2, Math.max(8, (w - 4) * clamp(state.meter / goal)), h - 4, 5, '#37dded'); text(`${state.meter}/${goal}`, x + w / 2, y + h / 2 + 0.5, 11, CREAM, 3);
}
function drawNeeds() {                                             // while the cannon reloads: what each unfinished pile still needs
  const reload = tl.events.find(e => e.type === 'reload'), from = reload.t - 700; if (wall < from) return;
  for (let b = 0; b < R.BAYS; b++) if (!state.open[b]) { const need = tl.round.targets[b] - state.landed[b], y = pileTop(b) - 6; box(bayX(b) - 22, y - 9, 44, 18, 6, 'rgba(20,21,52,.94)', 0); text(`${need} more`, bayX(b), y + 0.5, 10.5, need <= 3 ? GOLD : CREAM, 0); }
}
function drawRescue() {
  const p = tl.pauses.find(q => wall >= q.from && wall < q.from + q.dur); if (!p) return;
  const v = (wall - p.from) / p.dur, dark = clamp(v / 0.12) * clamp((1 - v) / 0.12), from = [bayX(p.bay), shelf[p.bay] + 22], mid = [W / 2, 318];
  ctx.fillStyle = `rgba(20,9,2,${0.72 * dark})`; ctx.fillRect(0, 0, W, 588);
  const up = ease(clamp((v - 0.04) / 0.26)), away = ease(clamp((v - 0.8) / 0.16)), x = mix(mix(from[0], mid[0], up), PERCH[0], away), y = mix(mix(from[1], mid[1], up), PERCH[1], away) - Math.sin(clamp(up) * Math.PI) * 30, size = mix(mix(18, 150, up), 34, away);
  const glow = up * (1 - away); if (glow > 0.05) { const g = ctx.createRadialGradient(x, y, 10, x, y, 130); g.addColorStop(0, `rgba(255,214,90,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,214,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 588); }
  ctx.globalAlpha = glow; cage(mid[0] - 92, mid[1] + 40, 52, 58, true); ctx.globalAlpha = 1;
  if (v < 0.07 || v > 0.94) hen(3, x, y, size, 0); else spread(3, x, y, size * 1.2, clamp((v - 0.07) / 0.1) * clamp((0.94 - v) / 0.08), Math.sin((wall - p.from) / 62) * mix(0.55, 0.14, up));   // beats its wings on the way up
  const show = clamp((v - 0.3) / 0.05) * clamp((0.82 - v) / 0.05); if (show > 0 && p.extra) { ctx.globalAlpha = show; text('+' + p.extra, mid[0], mid[1] + 112, 58, GOLD, 8); text('more chicks this round', mid[0], mid[1] + 152, 15, CREAM, 4); ctx.globalAlpha = 1; }
}
function draw() {
  const t = R.boardTime(tl, wall), reload = tl.events.find(e => e.type === 'reload'), k = cv.width / W;
  ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, FLOOR, 0, H); g.addColorStop(0, '#303578'); g.addColorStop(1, '#15162f'); ctx.fillStyle = g; ctx.fillRect(0, FLOOR, W, H - FLOOR); if (ready(machine)) ctx.drawImage(machine, 0, FLOOR + 32, W, H - FLOOR - 32);
  const shift = reload && wall >= reload.t && wall < reload.t + 260 ? Math.sin((wall - reload.t) / 260 * Math.PI) * 3 : 0;
  ctx.save(); ctx.translate(0, shift);
  shelf = tl.round.targets.map((_, b) => shelfAt(b, t));
  const shade = ctx.createLinearGradient(0, 420, 0, FLOOR); shade.addColorStop(0, 'rgba(28,15,7,0)'); shade.addColorStop(0.6, 'rgba(28,15,7,.6)'); shade.addColorStop(1, 'rgba(28,15,7,.75)');   // open sky above, shade behind the bears
  ctx.fillStyle = shade; ctx.fillRect(X0, 420, BAYW * 7, FLOOR - 420);
  for (let b = 0; b < R.BAYS; b++) drawBay(b, t);
  if (running) for (const c of tl.chicks) if (t >= c.to) drawChick(c, t);
  for (let b = 0; b < R.BAYS; b++) if (state.open[b]) drawBear(b, t);
  ctx.fillStyle = '#252761'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2; for (let b = 0; b <= R.BAYS; b++) { ctx.beginPath(); ctx.roundRect(X0 + b * BAYW - 2, TOP, 4, FLOOR - TOP + 2, 2); ctx.fill(); ctx.stroke(); }
  if (running) { for (const c of tl.chicks) if (t < c.to) drawChick(c, t); for (let b = 0; b < R.BAYS; b++) if (striking(b, t) && inFront(b, t)) drawStrike(b, t); drawNeeds(); }
  ctx.restore();
  drawCannon(t);
  if (review || (running && tl.round.meterStart && !state.done)) drawMeter();
  if (running) { drawTravel(t); drawRescue(); }
}

// ---------- interface ----------
const put = (id, str) => { const e = $(id); if (e.textContent !== str) e.textContent = str; };
function sync() {
  if (!running) state.cannon = tl.round.waves[0].bays.length;
  if (!review) { if (window.flockPlayer) flockPlayer.sync(); return; }
  const s = state, ended = running && wall >= tl.end, settled = s.settlements ? s.won : 0;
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
const phase = () => {                                              // what the Bet button has to say
  if (!running) return 'ready'; if (wall >= tl.end) return 'settled'; const r = tl.events.find(e => e.type === 'reload');
  return r && wall >= r.t && state.cannon >= 0 && !tl.chicks.some(c => c.wave === 1 && R.boardTime(tl, wall) >= c.from) ? 'reloading' : 'playing';
};
window.sevenBay = { seek, start, review, phase, sfx, play(cents, done, prepared) { stakeCents = cents; load(prepared); ended = done; start(); }, rate: n => { rate = n; }, points: () => points, state: () => state, wall: () => wall, end: () => tl.end, timeline: () => tl,
  // for tests: where the striking bird's feet and the bear's crown are at a wall time
  shelf: (b, at) => shelfAt(b, R.boardTime(tl, at)),
  strike: (b, at) => { const s = R.boardTime(tl, at) - opens[b], p = strikePose(b, s); return { since: s, x: p.x, y: p.y, size: p.size, feet: p.y + p.size * FEET, crown: crown(b, s), rest: slot(b, tl.round.targets[b] - 1, FLOOR) }; } };
