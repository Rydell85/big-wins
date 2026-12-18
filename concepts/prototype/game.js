/* Flock Drop prototype: five crates, a bear under every lid.
   Portrait side view. One bet fires 150 hens from a pipe at the top right.
   Each hen bounces off a hanging pot and lands on one of 5 crates in the ground.
   Where a hen lands is drawn as 4 fair coin flips (crate = number of heads), so
   the middle crate takes most hens and the two end crates take few.
   Each crate has two stages: enough hits crack the lid (a small prize), and
   more hits knock out the bear underneath (the bear's bounty). The centre lid
   cracks early in every round and pays nothing: it only brings the centre bear out.
   The flight is a playback of the draw. The real game draws on the server. */
'use strict';

// ---------- math configuration (see flock-drop-math.md) ----------
const FLIPS = 4, BOXES = 5, FLOCK = 150, VOLLEYS = 10, PER_VOLLEY = FLOCK / VOLLEYS;
// ring = distance from the end of the row: 0 = end crate, 1 = middle, 2 = centre
const LID_AT = [19, 39, 22];                               // hits that crack the lid
const BEAR_AT = [24, 50, 59];                              // hits that knock out the bear
const RTP_TABLE = {                                        // [end lid prize, end bear bounty] as multipliers
  98: [24, 960], 97: [23, 850], 96: [21, 870], 94: [17, 900], 92: [13, 940],
};
const CENTRE_BEAR = 1.6, MIDDLE_LID = 0.2, MIDDLE_BEAR = 3.0;   // the same at every RTP option; the centre lid pays nothing
const STAKES = [10, 20, 50, 100, 200, 500];                // cents; multiples of 5 keep every prize in whole cents
const ringOf = k => Math.min(k, BOXES - 1 - k);
// prizes as multipliers in tenths (0.2x -> 2), so money stays in whole cents
const lidTenths = (ring, rtp) => Math.round((ring === 0 ? RTP_TABLE[rtp][0] : ring === 1 ? MIDDLE_LID : 0) * 10);
const bearTenths = (ring, rtp) => Math.round((ring === 0 ? RTP_TABLE[rtp][1] : ring === 1 ? MIDDLE_BEAR : CENTRE_BEAR) * 10);
const lidCents = (ring, rtp, stake) => lidTenths(ring, rtp) * stake / 10;
const bearCents = (ring, rtp, stake) => bearTenths(ring, rtp) * stake / 10;

// ---------- random numbers ----------
let rand = Math.random;
function seeded(seed) {                                    // mulberry32, for repeatable tests
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ---------- the draw ----------
function drawBox() { let k = 0; for (let i = 0; i < FLIPS; i++) if (rand() < 0.5) k++; return k; }
function settle(counts, rtp, stake) {                      // payout in cents for final hit counts
  let pay = 0, lids = 0, bears = 0;
  for (let k = 0; k < BOXES; k++) {
    const ring = ringOf(k);
    if (counts[k] >= LID_AT[ring]) { pay += lidCents(ring, rtp, stake); lids++; }
    if (counts[k] >= BEAR_AT[ring]) { pay += bearCents(ring, rtp, stake); bears++; }
  }
  return { pay, lids, bears };
}
function simulate(n, rtp) {
  let pay = 0, over = 0, under = 0, nothing = 0, x3 = 0, x10 = 0, x100 = 0, lids = 0, bears = 0;
  const counts = new Int32Array(BOXES);
  for (let i = 0; i < n; i++) {
    counts.fill(0); for (let c = 0; c < FLOCK; c++) counts[drawBox()]++;
    const s = settle(counts, rtp, 10); pay += s.pay; lids += s.lids; bears += s.bears;
    if (s.pay === 0) nothing++; else if (s.pay < 10) under++; else if (s.pay > 10) over++;
    if (s.pay >= 30) x3++; if (s.pay >= 100) x10++; if (s.pay >= 1000) x100++;
  }
  return { rounds: n, rtp: pay / (n * 10), over: over / n, under: under / n, nothing: nothing / n, x3: x3 / n, x10: x10 / n, x100: x100 / n,
           lidsPerRound: lids / n, bearsPerRound: bears / n };
}

// ---------- layout (logical 360 x 640, portrait side view) ----------
const W = 360, H = 640, BOXW = 68, BOX_X0 = 10, GROUND = 418, BOX_H = 80;
const MOUTH = [296, 112];                                  // where hens leave the pipe
const POTS = [58, 126, 194, 256].map(x => ({ x, y: 196, shake: -9 }));
const boxX = k => BOX_X0 + (k + 0.5) * BOXW;               // centre of crate k; crate 0 is farthest from the pipe
// ---------- timeline (seconds from the tap) ----------
const T_FIRE = 0.4, T_VOLLEY = 0.25, T_FALL = 1.45, T_ARC1 = 0.66, JITTER = 0.1;
const T_RESULT = T_FIRE + (VOLLEYS - 1) * T_VOLLEY + JITTER + T_FALL + 0.05;   // 4.25
const T_END = 4.9, T_END_BIG = 6.4, DEAD_MS = 350;         // dead time after a celebration closes, so a late tap cannot bet

const $ = id => document.getElementById(id);
const cv = $('c'), ctx = cv.getContext('2d');
const hens = new Image(); hens.src = 'hens.png';
const bears = new Image(); bears.src = 'bears.png';
const money = c => (c / 100).toFixed(2);
const label = c => c >= 100000 ? Math.round(c / 100).toLocaleString('en') : (c / 100).toFixed(2);   // always two decimals, as on the balance
const FONT = '"Trebuchet MS",system-ui,sans-serif';

// ---------- sound (synthesised, no files) ----------
const sfx = (() => {
  let ac = null, on = true; const last = {};
  function ready() { if (!on) return false; try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return false; } return !!ac; }
  function tone(f0, f1, dur, type, vol, delay) {
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, freq) {
    const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    src.connect(f).connect(g).connect(ac.destination); src.start();
  }
  const sounds = {
    launch: () => { noise(0.12, 0.25, 900); tone(220, 90, 0.12, 'sine', 0.12); },
    pot: () => tone(1300 + Math.random() * 500, 900, 0.06, 'triangle', 0.035),
    lid: () => tone(190 + Math.random() * 60, 120, 0.05, 'square', 0.03),
    bonk: () => tone(320, 140, 0.09, 'sine', 0.09),
    crack: () => { noise(0.22, 0.4, 1800); tone(140, 60, 0.2, 'sawtooth', 0.08); },
    open: () => { noise(0.1, 0.12, 900); tone(120, 80, 0.1, 'sine', 0.06); },
    ko: () => { tone(700, 180, 0.35, 'sawtooth', 0.09); tone(880, 880, 0.12, 'sine', 0.1, 0.3); tone(1320, 1320, 0.25, 'sine', 0.1, 0.42); },
    win: () => { tone(660, 660, 0.1, 'triangle', 0.1); tone(990, 990, 0.2, 'triangle', 0.1, 0.1); },
    back: () => tone(330, 300, 0.12, 'sine', 0.05),
    big: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.12, i * 0.11)),
  };
  return {
    play(name, gapMs) {                                    // gapMs: do not repeat this sound more often than that
      if (!ready()) return; const now = performance.now(); if (gapMs && now - (last[name] || 0) < gapMs) return; last[name] = now;
      try { sounds[name](); } catch (e) {}
    },
    toggle() { on = !on; if (on) ready(); return on; }, isOn: () => on,
  };
})();

// ---------- state ----------
const saved = (window.claude && window.claude.hot && window.claude.hot.data) || {};
const S = {
  balance: Number.isFinite(saved.balance) ? saved.balance : 2000, stakeIx: saved.stakeIx | 0, rtp: RTP_TABLE[saved.rtp] ? saved.rtp : 97,
  auto: false, round: null, ribbon: null, ribbonRounds: 0, rounds: 0, forced: null, lockUntil: 0,
};
const stake = () => STAKES[S.stakeIx];
let boxes = [];
function resetBoxes() {
  boxes = []; for (let k = 0; k < BOXES; k++) boxes.push({ hits: 0, lidAt: LID_AT[ringOf(k)], bearAt: BEAR_AT[ringOf(k)], cracked: false, ko: false, crackedAt: -9, koAt: -9, hitAt: -9 });
}
resetBoxes();

// ---------- a round ----------
function canBet() { return !S.round && S.balance >= stake() && performance.now() >= S.lockUntil && $('panel').style.display !== 'block'; }
function pickPot(box) {                                    // the hanging pot this hen bounces off: one of the two nearest
  const x = boxX(box) + 16, order = POTS.map((p, i) => i).sort((a, b) => Math.abs(POTS[a].x - x) - Math.abs(POTS[b].x - x));
  return order[rand() < 0.7 ? 0 : 1];
}
function startRound() {
  if (!canBet()) return false;
  S.balance -= stake(); S.rounds++;
  resetBoxes(); for (const p of POTS) p.shake = -9;
  const forced = S.forced; S.forced = null;
  const chickens = [];
  for (let i = 0; i < FLOCK; i++) {
    const box = forced ? forced[i] : drawBox();
    chickens.push({ box, t0: T_FIRE + Math.floor(i / PER_VOLLEY) * T_VOLLEY + rand() * JITTER, landed: false, bumped: false,
      kind: Math.floor(rand() * 4), spin: -(4 + rand() * 7), spin2: (rand() < 0.5 ? -1 : 1) * (3 + rand() * 12), wob: rand() * 6.28,
      pot: pickPot(box), h1: 8 + rand() * 26, h2: 4 + rand() * 30, jx: (rand() - 0.5) * 40, off: (rand() < 0.5 ? -1 : 1) * (14 + rand() * 26), hop: 16 + rand() * 26 });
  }
  S.round = { start: performance.now(), chickens, stake: stake(), rtp: S.rtp, win: 0, settled: false, big: 0, end: T_END, pops: [], bits: [], volley: 0 };
  if (S.ribbonRounds > 0 && --S.ribbonRounds === 0) S.ribbon = null;
  setMsg('', ''); syncUI(); return true;
}
function land(r, ch, t) {
  ch.landed = true; ch.landT = t;
  const b = boxes[ch.box], ring = ringOf(ch.box); b.hits++; b.hitAt = t;
  sfx.play(b.cracked && !b.ko ? 'bonk' : 'lid', 45);
  if (!b.cracked && b.hits >= b.lidAt) {                   // the lid cracks and the bear is exposed
    b.cracked = true; b.crackedAt = t; const c = lidCents(ring, r.rtp, r.stake); r.win += c;
    if (ring === 0) r.big = Math.max(r.big, 2);
    if (c > 0) r.pops.push({ x: boxX(ch.box), t, text: '+' + label(c), size: ring === 0 ? 3 : 0, row: ch.box % 2 });
    sfx.play(ring === 0 ? 'crack' : 'open');               // only an end lid gets the loud crack
    for (let i = 0; i < 7; i++) r.bits.push({ x: boxX(ch.box) + (rand() - 0.5) * 40, y: GROUND - 4, vx: (rand() - 0.5) * 160, vy: -70 - rand() * 110, t, rot: rand() * 6 });
  } else if (b.cracked && !b.ko && b.hits >= b.bearAt) {   // the bear is knocked out
    b.ko = true; b.koAt = t; const c = bearCents(ring, r.rtp, r.stake); r.win += c; sfx.play('ko');
    r.big = Math.max(r.big, ring === 0 ? 3 : ring === 1 ? 1 : 0);
    r.pops.push({ x: boxX(ch.box), t, text: '+' + label(c), size: ring === 0 ? 3 : ring === 1 ? 2 : 1, row: ch.box % 2 });
  }
}
function finish(r) {
  r.settled = true; S.balance += r.win;
  const s = r.stake, w = r.win;
  if (w === 0) setMsg('No win. The bears got away.', 'quiet');
  else if (w < s) setMsg('Returned ' + money(w), 'quiet');   // a part-refund is not dressed up as a win
  else if (w === s) setMsg('Bet back ' + money(w), 'quiet');
  else setMsg('WIN ' + money(w), 'win');
  if (r.big >= 2) sfx.play('big'); else if (w > s) sfx.play('win'); else if (w > 0) sfx.play('back');
  if (r.big >= 2) {                                          // an end crate opened: the long celebration
    r.end = T_END_BIG; const huge = r.big === 3;
    $('bigt').textContent = huge ? 'HUGE WIN' : 'BIG WIN'; $('bigx').textContent = (w / s).toFixed(1) + 'x your bet';
    $('big').style.display = 'flex'; r.bigFrom = T_RESULT;
    S.ribbon = (huge ? 'HUGE WIN ' : 'BIG WIN ') + money(w); S.ribbonRounds = 2;
    try { navigator.vibrate && navigator.vibrate(huge ? [120, 60, 220] : 160); } catch (e) {}
  }
  syncUI();
}
function closeBig() { $('big').style.display = 'none'; }
function endRound() {
  const wasBig = S.round.big >= 2;
  closeBig(); S.round = null;
  if (wasBig) { S.lockUntil = performance.now() + DEAD_MS; setTimeout(afterRound, DEAD_MS + 20); } else afterRound();
  syncUI();
}
function afterRound() {
  if (S.auto && S.balance < stake()) S.auto = false;       // autoplay stops; it never changes the bet by itself
  syncUI();
  if (S.auto && !S.round) { if (!startRound()) { S.auto = false; syncUI(); } }
}
const locked = () => performance.now() < S.lockUntil;      // the short dead time after a celebration closes
function setStake(ix) {                                    // a new bet clears the last result, so the crates never show amounts that were not won
  if (S.round || locked() || ix < 0 || ix >= STAKES.length) return;
  S.stakeIx = ix; resetBoxes(); setMsg('', ''); syncUI();
}

// ---------- drawing ----------
const landY = ch => boxes[ch.box].cracked && !boxes[ch.box].ko ? GROUND - 42 : GROUND - 14;   // on the bear's head, or on the lid
function chickenPos(ch, tau) {                             // position at tau seconds after launch: two arcs
  const pot = POTS[ch.pot], arc = (a, b, u, h) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - h * 4 * u * (1 - u)];
  if (tau < T_ARC1) return arc(MOUTH, [pot.x + 6, pot.y], tau / T_ARC1, ch.h1 + (MOUTH[0] - pot.x) * 0.16);
  const u = Math.min(1, (tau - T_ARC1) / (T_FALL - T_ARC1));
  return arc([pot.x + 6, pot.y], [boxX(ch.box) + ch.jx * 0.5, landY(ch)], u * (0.45 + 0.55 * u), ch.h2);
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function outlined(text, x, y, size, fill) {
  ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 4; ctx.strokeStyle = '#2a1608'; ctx.strokeText(text, x, y); ctx.fillStyle = fill; ctx.fillText(text, x, y);
}
function drawScene(t) {
  const g = ctx.createLinearGradient(0, GROUND, 0, H); g.addColorStop(0, '#7a4a25'); g.addColorStop(1, '#3a1e0c');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = '#c98a4a'; ctx.fillRect(0, GROUND - 3, W, 5); ctx.fillStyle = '#2a1608'; ctx.fillRect(0, GROUND + 2, W, 2);
  ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(14, 152); ctx.quadraticCurveTo(150, 176, 286, 156); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(14, 146); ctx.lineTo(14, GROUND); ctx.stroke();
  for (const p of POTS) {                                  // hanging pots the hens bounce off
    const sw = t - p.shake < 0.5 && t >= p.shake ? Math.sin((t - p.shake) * 26) * 0.22 * (1 - (t - p.shake) / 0.5) : 0;
    ctx.save(); ctx.translate(p.x, p.y - 32); ctx.rotate(sw);
    ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 20); ctx.stroke();
    ctx.fillStyle = '#b5532a'; ctx.beginPath(); ctx.ellipse(0, 34, 15, 14, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a3d1e'; rr(-9, 17, 18, 6, 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#f0c27a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-12, 33); ctx.lineTo(-6, 29); ctx.lineTo(0, 33); ctx.lineTo(6, 29); ctx.lineTo(12, 33); ctx.stroke();
    ctx.restore();
  }
}
function bar(x, y, w, h, f, hot) {                         // a progress bar: how close this lid or bear is
  ctx.fillStyle = '#2a1608'; rr(x, y, w, h, 3); ctx.fill();
  if (f > 0) { ctx.fillStyle = hot ? (f > 0.8 ? '#ff5a36' : f > 0.5 ? '#ffb02e' : '#ffe27a') : '#7ee08f'; rr(x + 1.5, y + 1.5, Math.max(3, (w - 3) * Math.min(1, f)), h - 3, 2); ctx.fill(); }
}
function drawBoxes(t, r) {
  const st = r ? r.stake : stake(), rtp = r ? r.rtp : S.rtp;
  for (let k = 0; k < BOXES; k++) {
    const b = boxes[k], ring = ringOf(k), cx = boxX(k), x = cx - BOXW / 2 + 3, w = BOXW - 6;
    // inside of the crate
    ctx.fillStyle = '#1c0f07'; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2.5; rr(x, GROUND - 2, w, BOX_H, 4); ctx.fill(); ctx.stroke();
    if (!b.cracked) {                                      // the bear waits in the dark: two eyes
      const blink = Math.sin(t * 1.3 + k * 2.1) > 0.96 ? 0.15 : 1;
      ctx.fillStyle = '#ff4a2e'; for (const dx of [-9, 9]) { ctx.beginPath(); ctx.ellipse(cx + dx, GROUND + 9, 3.2, 2.4 * blink, 0, 0, 7); ctx.fill(); }
    } else if (bears.complete && bears.naturalWidth) {     // the bear stands up out of the crate
      const rise = Math.min(1, (t - b.crackedAt) / 0.22), sinceHit = t - b.hitAt;
      const cell = b.ko ? 3 : sinceHit >= 0 && sinceHit < 0.16 ? 2 : !r || r.settled ? 1 : 0;   // knocked out, flinching, taunting, or waiting
      const jolt = !b.ko && sinceHit >= 0 && sinceHit < 0.16 ? Math.sin(sinceHit * 80) * 2 : 0, sink = b.ko ? Math.min(10, (t - b.koAt) * 40) : 0;
      ctx.save(); ctx.beginPath(); ctx.rect(x - 6, GROUND - 90, w + 12, 108); ctx.clip();
      ctx.drawImage(bears, cell * 160, 0, 160, 160, cx - 37 + jolt, GROUND + 16 - 74 * rise + sink, 74, 74); ctx.restore();
    }
    // front of the crate with the two prizes
    ctx.fillStyle = ring === 0 ? '#5d6068' : '#8a5a2c'; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2.5; rr(x, GROUND + 18, w, BOX_H - 20, 4); ctx.fill(); ctx.stroke();
    const rows = [['LID', lidCents(ring, rtp, st), b.cracked], ['BEAR', bearCents(ring, rtp, st), b.ko]].filter(row => row[1] > 0);
    rows.forEach(([name, cents, won], i) => {              // caption above the amount; a crate shows only the prizes it has
      const h = rows.length === 1 ? 40 : 27, y = GROUND + 21 + (rows.length === 1 ? 8 : i * 29);
      ctx.fillStyle = won ? '#ffd65a' : 'rgba(255,243,214,.92)'; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 1.5; rr(x + 3, y, w - 6, h, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2a1608'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      ctx.font = `800 9px ${FONT}`; ctx.fillText(name, cx, y + (h === 40 ? 11 : 7.5));
      ctx.font = `900 ${h === 40 ? 15 : 13.5}px ${FONT}`; ctx.fillText(label(cents), cx, y + (h === 40 ? 27 : 19), w - 12);
    });
    if (!b.cracked) {                                      // the lid and its bar
      const sh = t - b.hitAt >= 0 && t - b.hitAt < 0.12 ? Math.sin((t - b.hitAt) * 90) * 1.5 : 0, ly = GROUND - 10 + sh, f = b.hits / b.lidAt;
      ctx.fillStyle = ring === 0 ? '#70727c' : '#a8733f'; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2.5; rr(x - 3, ly, w + 6, 17, 4); ctx.fill(); ctx.stroke();
      bar(x + 3, ly + 4, w - 6, 9, f, true);
      if (f > 0.4) { ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + w * 0.3, ly); ctx.lineTo(x + w * 0.36, ly + 8); if (f > 0.75) { ctx.moveTo(x + w * 0.68, ly); ctx.lineTo(x + w * 0.62, ly + 9); ctx.lineTo(x + w * 0.7, ly + 17); } ctx.stroke(); }
      const left = b.lidAt - b.hits; if (b.hits > 0 && left <= 3) { ctx.save(); ctx.translate(cx, GROUND - 26); const p = 1 + 0.12 * Math.sin(t * 14); ctx.scale(p, p); outlined(String(left), 0, 0, 22, '#fff3d6'); ctx.restore(); }
    } else if (!b.ko && t - b.crackedAt > 0.2) {           // the bear's health
      const f = (b.hits - b.lidAt) / (b.bearAt - b.lidAt), left = b.bearAt - b.hits;
      bar(cx - 24, GROUND - 72, 48, 8, 1 - f, false);
      if (left <= 3) { ctx.save(); ctx.translate(cx, GROUND - 88); const p = 1 + 0.12 * Math.sin(t * 14); ctx.scale(p, p); outlined(String(left), 0, 0, 18, '#fff3d6'); ctx.restore(); }
    }
  }
}
function drawPipe(t, r) {                                  // a bent pipe coming in from the right edge
  const firing = r && t > T_FIRE - 0.4 && t < T_FIRE + VOLLEYS * T_VOLLEY, bulge = firing ? 1 + 0.07 * Math.sin(t * 21) : 1;
  ctx.lineCap = 'butt';
  for (const [lw, col, o] of [[38, '#2a1608', 0], [32, '#8d9199', 0], [18, '#b9bdc4', -4], [5, '#d9dce1', -8]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw * (lw > 30 ? bulge : 1);
    ctx.beginPath(); ctx.moveTo(W + 10, 168 + o); ctx.quadraticCurveTo(330, 168 + o, MOUTH[0] + 6, MOUTH[1] + 9 + o * 0.4); ctx.stroke();
  }
  ctx.save(); ctx.translate(MOUTH[0] + 5, MOUTH[1] + 8); ctx.rotate(Math.atan2(-56, -34) + Math.PI / 2);
  ctx.fillStyle = '#2a1608'; rr(-23 * bulge, -7, 46 * bulge, 12, 3); ctx.fill();
  ctx.fillStyle = '#9da1a9'; rr(-20 * bulge, -5, 40 * bulge, 8, 2); ctx.fill(); ctx.restore();
}
let scale = 2, slow = 0, lastFrame = 0;                    // drawing resolution drops to 1x on a phone that cannot keep up
function frame(now) {
  const r = S.round, t = r ? (now - r.start) / 1000 : now / 1000;
  if (r && scale === 2 && lastFrame) { slow = now - lastFrame > 26 ? slow + 1 : Math.max(0, slow - 1); if (slow > 20) { scale = 1; cv.width = W; cv.height = H; } }
  lastFrame = now;
  ctx.setTransform(scale, 0, 0, scale, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(30,14,4,.22)'; ctx.fillRect(0, 0, W, H);
  drawScene(t);
  if (r) {
    while (r.volley < VOLLEYS && t >= T_FIRE + r.volley * T_VOLLEY) { r.volley++; sfx.play('launch'); }
    for (const ch of r.chickens) if (!ch.landed && t >= ch.t0 + T_FALL) land(r, ch, ch.t0 + T_FALL);
    if (!r.settled && t >= T_RESULT) finish(r);
  }
  drawBoxes(t, r);
  if (r) {
    for (const ch of r.chickens) {
      const tau = t - ch.t0; if (tau < 0) continue;
      let x, y, a = 1, ang;
      if (!ch.landed) {
        [x, y] = chickenPos(ch, tau); ch.landY0 = y; if (!ch.bumped && tau >= T_ARC1) { ch.bumped = true; POTS[ch.pot].shake = t; sfx.play('pot', 40); }
        ang = ch.wob + (tau < T_ARC1 ? tau * ch.spin : T_ARC1 * ch.spin + (tau - T_ARC1) * ch.spin2);   // the spin changes at the pot
      } else {                                             // bounce off the lid or the bear in an uneven hop, then leave
        const v = (t - ch.landT) / 0.42; if (v >= 1) continue; a = v > 0.6 ? (1 - v) / 0.4 : 1;
        x = boxX(ch.box) + ch.jx * 0.5 + ch.off * v; y = (ch.landY0 || GROUND - 14) - ch.hop * Math.abs(Math.sin(v * 5.2)) * (1 - v * 0.6) + 14 * v;
        ang = ch.wob + ch.spin2 * (t - ch.t0) * 1.4;
      }
      if (hens.complete && hens.naturalWidth) {
        ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(ang);
        ctx.drawImage(hens, ch.kind * 96, 0, 96, 96, -12, -12, 24, 24); ctx.restore();
      } else { ctx.globalAlpha = a; ctx.fillStyle = '#e9e2d0'; ctx.fillRect(x - 7, y - 7, 14, 14); ctx.globalAlpha = 1; }
    }
    for (const b of r.bits) {                              // lid splinters
      const v = t - b.t; if (v > 0.6) continue;
      ctx.save(); ctx.globalAlpha = 1 - v / 0.6; ctx.translate(b.x + b.vx * v, b.y + b.vy * v + 380 * v * v); ctx.rotate(b.rot + v * 9);
      ctx.fillStyle = '#a8733f'; ctx.fillRect(-5, -2, 10, 4); ctx.restore();
    }
    for (const p of r.pops) {                              // prizes pop up; small ones stay small and plain
      const v = t - p.t; if (v > 1.1 || (r.settled && r.big >= 2)) continue;   // not under the celebration
      const sz = [13, 18, 24, 30][p.size] + (p.size ? 6 * Math.min(1, v * 5) : 0), y = GROUND - (p.size ? 104 : 30) - p.row * (p.size ? 26 : 16) - 22 * Math.min(1, v * 1.6);
      ctx.save(); ctx.globalAlpha = v > 0.8 ? (1.1 - v) / 0.3 : 1; outlined(p.text, Math.max(44, Math.min(W - 44, p.x)), y, sz, p.size ? '#ffc83a' : '#fff3d6'); ctx.restore();
    }
    if (r.settled && r.big >= 2) { const u = Math.min(1, (t - r.bigFrom) / 1.2); $('biga').textContent = money(Math.round(r.win * (1 - Math.pow(1 - u, 3)))); }
    if (t >= r.end) endRound();
  }
  drawPipe(t, r);
  requestAnimationFrame(frame);
}

// ---------- interface ----------
function setMsg(text, cls) { const m = $('msg'); m.textContent = text; m.className = cls; }
function syncUI() {
  $('bal').textContent = money(S.balance); $('stake').textContent = money(stake());
  const busy = !!S.round, broke = S.balance < stake();
  $('bet').disabled = busy || broke; $('bet').classList.toggle('pulse', !busy && !broke && S.rounds === 0);
  $('minus').disabled = busy || S.stakeIx === 0; $('plus').disabled = busy || S.stakeIx === STAKES.length - 1 || S.balance < STAKES[S.stakeIx + 1];
  $('stake').style.color = !busy && broke ? '#ff8a6a' : '';   // the bet is more than the balance: lower it
  $('auto').textContent = S.auto ? 'STOP' : 'OFF'; $('auto').classList.toggle('on', S.auto);
  const rb = $('ribbon'); rb.style.display = S.ribbon ? 'block' : 'none'; rb.textContent = S.ribbon || '';
  $('broke').style.display = !busy && S.balance < STAKES[0] ? 'block' : 'none';
}
function fit() { const s = Math.min(innerWidth / W, innerHeight / H); $('stage').style.transform = `translate(-50%,-50%) scale(${s})`; }
function fillTable() {
  const names = ['End (2)', 'Middle (2)', 'Centre'];
  let h = '<tr><th>Crate</th><th>Lid at</th><th>Lid pays</th><th>Bear at</th><th>Bear pays</th></tr>';
  for (let ring = 2; ring >= 0; ring--) h += `<tr><td>${names[ring]}</td><td>${LID_AT[ring]} hits</td><td>${lidTenths(ring, S.rtp) ? (lidTenths(ring, S.rtp) / 10).toFixed(1) + 'x' : 'nothing'}</td><td>${BEAR_AT[ring]} hits</td><td>${(bearTenths(ring, S.rtp) / 10).toFixed(1)}x</td></tr>`;
  $('tbl').innerHTML = h;
}
$('bet').addEventListener('click', () => startRound());
$('minus').addEventListener('click', () => setStake(S.stakeIx - 1));
$('plus').addEventListener('click', () => { if (S.balance >= (STAKES[S.stakeIx + 1] || Infinity)) setStake(S.stakeIx + 1); });
$('auto').addEventListener('click', () => {
  if (!S.auto && locked()) return;                         // the dead time also blocks arming autoplay, which would bet by itself; Stop always works
  S.auto = !S.auto; syncUI(); if (S.auto && !S.round && !locked() && !startRound()) { S.auto = false; syncUI(); }
});
$('sound').addEventListener('click', () => { $('sound').classList.toggle('off', !sfx.toggle()); });
$('big').addEventListener('click', () => { closeBig(); S.lockUntil = performance.now() + DEAD_MS; });   // a tap closes the celebration; a second tap right after it must not reach the buttons below
$('info').addEventListener('click', () => { S.auto = false; fillTable(); $('rtp').value = S.rtp; $('panel').style.display = 'block'; syncUI(); });
$('close').addEventListener('click', () => { $('panel').style.display = 'none'; syncUI(); });
const refill = () => { S.balance = 2000; setMsg('', ''); syncUI(); };
$('refill').addEventListener('click', refill); $('broke').addEventListener('click', refill);
$('rtp').addEventListener('change', e => { S.rtp = Number(e.target.value); resetBoxes(); fillTable(); });
$('sim').addEventListener('click', () => {
  $('simout').textContent = 'Running...';
  setTimeout(() => {
    const r = simulate(500000, S.rtp), one = p => p > 0 ? '1 in ' + Math.round(1 / p).toLocaleString('en') : 'none';
    $('simout').textContent = `RTP ${(r.rtp * 100).toFixed(2)}%   lids per round ${r.lidsPerRound.toFixed(2)}   bears per round ${r.bearsPerRound.toFixed(2)}\n` +
      `above the bet ${(r.over * 100).toFixed(1)}%   below ${((r.under + r.nothing) * 100).toFixed(1)}%\n` +
      `3x or more ${one(r.x3)}   10x or more ${one(r.x10)}   100x or more ${one(r.x100)}\n` +
      `(The top prize lands about once in 23,000 rounds, so the RTP of a run this size swings by a few points.)`;
  }, 30);
});
addEventListener('resize', fit); fit(); syncUI();
if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ balance: S.balance, stakeIx: S.stakeIx, rtp: S.rtp }));
requestAnimationFrame(frame);

// hooks for tests and demos
window.flockDrop = { S, simulate, settle, seed: n => { rand = seeded(n); }, force: p => { S.forced = p; }, startRound, boxes: () => boxes,
  timeline: { T_RESULT, T_END, T_END_BIG }, LID_AT, BEAR_AT, RTP_TABLE, drawScale: () => scale };
