/* Flock Drop, seven bays: the rules of one round, with no drawing in it.
   buildTimeline(round) turns a round into an ordered list of events. The page plays that list back, so
   counts, awards and their order cannot depend on the frame rate.
   Two clocks: the board clock stops while a rescue is shown, the wall clock does not. Event.t is wall time
   in ms from the tap; chicks, marks and coins carry board time, because they hang in the air during a rescue.
   Everything here is one example to look at. It is not a draw and has no RTP. See ../flock-drop-round-flow.md. */
'use strict';
(function (root) {
const TIMING = {
  rescueAfterOpen: 150,   // the wood gives way, then the cage opens
  reveal: 2250,           // the board is held this long while the rescued chick is shown
  reserveAt: 2150 / 2250, // point in the reveal where the chick is beside the cannon and the reserve counts
  impactAfterOpen: 480,   // the pile reaches the bear
  markFlight: 1000,       // a count marker travels to the meter
  markGap: 30,            // markers of one pile leave one after the other
  coinFlight: 1150,       // the award travels to the total
  reloadAfterLand: 900,   // the last chick has landed and the piles can be read
  reloadAfterImpact: 300,
  loadEach: 8.7,          // count-up per chick when the reserve goes into the cannon
  launchAfterLoad: 250,
  settleAfter: 250,
  travel: 1,              // scales launch and flight times
};
const PACES = {           // to compare before any change of the target pace
  recorded: {},
  reveal: { reveal: 1100 },
  travel: { travel: 0.7, impactAfterOpen: 340, markFlight: 700, coinFlight: 800, reloadAfterLand: 600 },
};
const FREE_SPINS = [[80, 4], [100, 2], [120, 2], [140, 2], [160, 2]];   // reference behaviour, not a Flock Drop decision
const BAYS = 7;

// launch and landing times for a wave that has no recorded ones
function spread(n) {
  const launch = [], land = [];
  for (let i = 0; i < n; i++) { const t = i * 21.5 + 6 * Math.sin(i * 1.26); launch.push(t); land.push(t + 900 + (i % 3) * 5); }
  return { launch, land };
}

/* round: { stake (cents), targets[7], bears[7] (tenths of the stake), eggs[7]? (tenths),
            rescues: { bay: { extra: n } | { metal: true } }, waves: [{ bays: [0..6, in landing order], launch?, land? }], cutAt? (wall ms),
            debit? (total cost in cents, including any boost), meterStart?, freeSpin? (bounded demo sequence) } */
function buildTimeline(round, pace) {
  const T = Object.assign({}, TIMING, pace), { stake, targets, bears } = round, eggs = round.eggs || [];
  const queue = [], events = [], pauses = [], chicks = [], marks = [], coins = [];
  let seq = 0, offset = 0, wave = -1, cannon = 0, reserve = 0, left = 0, impacts = 0, rescuesDue = 0, travelling = 0;
  let lastLand = 0, lastImpact = 0, next = false, metalGone = false, qualified = round.meterStart || 0;
  const landed = Array(BAYS).fill(0), open = Array(BAYS).fill(false), hit = Array(BAYS).fill(false), eggPaid = Array(BAYS).fill(false);
  const at = (t, run) => queue.push({ t, seq: seq++, run });
  const emit = (t, type, data) => events.push(Object.assign({ t: t + offset, type }, data));

  function mark(t, bay, n) {                         // n chicks on an open bay: each is counted once
    for (let j = 0; j < n; j++) {
      const from = t + j * T.markGap, to = from + T.markFlight; qualified++; travelling++;
      marks.push({ bay, from, to }); at(to, u => { travelling--; emit(u, 'meter', { bay }); });
    }
  }
  function pay(t, bay, kind, tenths) {               // shown at the hit first, then carried to the total
    const cents = tenths * stake / 10;
    if (!Number.isInteger(cents)) throw new Error('not whole cents');
    travelling++; emit(t, 'award', { bay, kind, cents }); coins.push({ bay, cents, from: t, to: t + T.coinFlight });
    at(t + T.coinFlight, u => { travelling--; emit(u, 'cash', { cents }); });
  }
  function touchEgg(t, bay) { if (metalGone && hit[bay] && eggs[bay] && !eggPaid[bay]) { eggPaid[bay] = true; pay(t, bay, 'egg', eggs[bay]); } }

  function land(t, bay, chick) {
    landed[bay]++; left--; lastLand = t; chick.n = landed[bay] - 1; emit(t, 'land', { bay });
    if (open[bay]) { mark(t, bay, 1); return; }
    if (landed[bay] < targets[bay]) return;
    open[bay] = true; emit(t, 'open', { bay }); mark(t, bay, landed[bay]);
    impacts++; at(t + T.impactAfterOpen, u => { impacts--; hit[bay] = true; lastImpact = u; pay(u, bay, 'bear', bears[bay]); touchEgg(u, bay); });
    const rescue = (round.rescues || {})[bay];
    if (rescue) { rescuesDue++; at(t + T.rescueAfterOpen, u => showRescue(u, bay, rescue)); }
  }
  function showRescue(t, bay, rescue) {              // a second rescue due at the same moment waits for this one
    rescuesDue--; const extra = rescue.extra || 0;
    emit(t, 'rescue', { bay, extra, metal: !!rescue.metal, dur: T.reveal });
    if (extra) { reserve += extra; emit(t + T.reveal * T.reserveAt, 'reserve', { extra }); }
    pauses.push({ from: t + offset, dur: T.reveal, bay, extra, metal: !!rescue.metal }); offset += T.reveal;
    emit(t, 'resume', { bay });
    if (rescue.metal) { metalGone = true; emit(t, 'metal', {}); for (let b = 0; b < BAYS; b++) touchEgg(t, b); }
  }
  function startWave(t, count) {
    wave++; next = false; const def = round.waves[wave];
    if (!def || def.bays.length !== count) throw new Error(`wave ${wave} needs ${count} destinations`);
    const times = def.launch ? def : spread(count); left += count;
    def.bays.forEach((bay, i) => {
      const from = t + times.launch[i] * T.travel, to = t + times.land[i] * T.travel, chick = { bay, from, to, n: -1, wave, id: chicks.length };
      chicks.push(chick); at(from, u => { cannon--; emit(u, 'launch', {}); }); at(to, u => land(u, bay, chick));
    });
  }
  function reload(t) {                               // same bet, same board: only the cannon is filled again
    const n = reserve; reserve = 0; emit(t, 'reload', { count: n });
    for (let j = 1; j <= n; j++) at(t + j * T.loadEach, u => { cannon++; emit(u, 'load', {}); });
    at(t + n * T.loadEach + T.launchAfterLoad, u => startWave(u, n));
  }

  cannon = round.waves[0].bays.length;
  const cost = round.debit ?? stake;
  emit(0, cost ? 'bet' : 'free', { cents: cost, cannon, meterStart: qualified }); startWave(0, cannon);
  while (queue.length) {
    let k = 0; for (let i = 1; i < queue.length; i++) if (queue[i].t < queue[k].t || (queue[i].t === queue[k].t && queue[i].seq < queue[k].seq)) k = i;
    const e = queue.splice(k, 1)[0]; e.run(e.t);
    if (next || left || impacts || rescuesDue) continue;
    if (reserve) { next = true; at(Math.max(e.t, lastLand + T.reloadAfterLand, lastImpact + T.reloadAfterImpact), reload); }
    else if (!travelling) { next = true; at(e.t + T.settleAfter, u => emit(u, 'settle', { freeSpins: round.freeSpin ? 0 : freeSpins(qualified) })); }
  }
  // the recording stops during the reload; at another pace it stops the same 200 ms into it
  const cut = round.cutAt != null, cutAt = !cut ? 0 : pace && Object.keys(pace).length ? events.find(e => e.type === 'reload').t + 200 : round.cutAt, list = cut ? events.filter(e => e.t <= cutAt) : events;
  return { round, events: list, pauses, chicks, marks, coins, cut, end: cut ? cutAt : list[list.length - 1].t };
}
const freeSpins = n => FREE_SPINS.reduce((sum, [from, spins]) => sum + (n >= from ? spins : 0), 0);

// board time for a wall time: it stands still during a rescue
function boardTime(tl, wall) {
  let t = wall; for (const p of tl.pauses) { if (wall >= p.from + p.dur) t -= p.dur; else if (wall > p.from) t -= wall - p.from; } return t;
}

// ---------- playing the list ----------
const newState = () => ({ ix: 0, cannon: 0, reserve: 0, meter: 0, landed: Array(BAYS).fill(0), open: Array(BAYS).fill(false), hit: Array(BAYS).fill(false),
  debits: 0, settlements: 0, staked: 0, won: 0, shown: 0, paid: [], metalGone: false, reloaded: false, freeSpins: 0, done: false });
function apply(s, e) {
  switch (e.type) {
    case 'bet': case 'free': if (e.type === 'bet') s.debits++; s.staked += e.cents; s.cannon = e.cannon; s.meter = e.meterStart; break;
    case 'launch': s.cannon--; break;
    case 'land': s.landed[e.bay]++; break;
    case 'open': s.open[e.bay] = true; break;
    case 'award': s.won += e.cents; s.paid.push(e.kind + (e.bay + 1)); if (e.kind === 'bear') s.hit[e.bay] = true; break;
    case 'cash': s.shown += e.cents; break;
    case 'meter': s.meter++; break;
    case 'reserve': s.reserve += e.extra; break;
    case 'reload': s.reloaded = true; break;
    case 'load': s.cannon++; s.reserve--; break;
    case 'metal': s.metalGone = true; break;
    case 'settle': s.settlements++; s.freeSpins = e.freeSpins; s.done = true; break;
  }
}
function advance(tl, s, wall, seen) {                // plays every event up to wall, however many fall inside one frame
  while (s.ix < tl.events.length && tl.events[s.ix].t <= wall) { const e = tl.events[s.ix++]; apply(s, e); if (seen) seen(e, s); }
  return s;
}
const stateAt = (tl, wall) => advance(tl, newState(), wall);

// ---------- the recorded example ----------
const CLIP_START = 1300;                             // wall time of the first recorded frame; what comes before it is filled in
const digits = str => [...str.replace(/\s/g, '')].map(d => d - 1);
const FIRST_100 = digits(
  '212132121231232123123' +                          // landed when the recording starts: 7, 9, 5
  '3234132342312 444' +                              // the centre passes 5 here
  '342434' +                                         // three more reach the centre before the board is held
  '43542543524 65437546245 74653745624 75463745274 5764537 6576' + '45');   // the rest of the first 100, left to right
function ramp(points) {                              // straight lines through [number of chicks, ms]
  const out = []; for (let p = 1; p < points.length; p++) { const [n0, t0] = points[p - 1], [n1, t1] = points[p]; for (let n = n0 + 1; n <= n1; n++) out.push(t0 + (t1 - t0) * (n - n0) / (n1 - n0)); } return out;
}
const grouped = (a, amp) => a.map((t, i) => t - amp * (1 + Math.sin(i * 1.26)) / 2);   // uneven spacing: small groups, never past the checkpoint
const recordedWave = {
  bays: FIRST_100,
  launch: grouped(ramp([[0, 110], [60, 1295], [86, 1845], [100, 2150]]), 12),
  land: ramp([[0, 900], [21, 1290], [37, 1700], [43, 1840], [100, 3100]]),
};
const board = { stake: 100, targets: [15, 25, 25, 5, 25, 15, 15], bears: [100, 30, 10, 2, 10, 30, 100], cages: [3, 5, 6] };
const ROUNDS = {
  recorded: Object.assign({}, board, { rescues: { 3: { extra: 23 } }, cutAt: CLIP_START + 5150,
    waves: [recordedWave, { bays: Array(23).fill(0) }] }),                               // never shown: the recording ends during the reload
  test17: Object.assign({}, board, { rescues: { 3: { extra: 17 } }, waves: [recordedWave, { bays: digits('25123265274215326') }] }),
};
const api = { TIMING, PACES, BAYS, CLIP_START, ROUNDS, buildTimeline, boardTime, newState, advance, stateAt, freeSpins };
if (typeof module !== 'undefined') module.exports = api; else root.FlockRound = api;
})(this);
