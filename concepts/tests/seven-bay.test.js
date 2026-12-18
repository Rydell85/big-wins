// Rules of the seven-bay replay, checked against round-flow-reference.json. Run from the repo root:  node concepts/tests/seven-bay.test.js
// No browser and no packages needed. Exits with code 1 when a check fails.
'use strict';
const R = require('../prototype-seven/round.js'), ref = require('./round-flow-reference.json');
let failed = 0, passed = 0;
function is(name, got, want) {
  if (JSON.stringify(got) === JSON.stringify(want)) { passed++; return; }
  failed++; console.log(`FAIL ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`);
}
const sum = a => a.reduce((x, y) => x + y, 0);
const play = (tl, step) => { const s = R.newState(), seen = []; for (let t = 0; t < tl.end + step; t += step) R.advance(tl, s, t, e => seen.push(e.type + (e.bay ?? ''))); return { s, seen }; };
const endOf = round => R.stateAt(R.buildTimeline(round), Infinity);
const bays = counts => counts.flatMap((n, b) => Array(n).fill(b));

// ---------- the recording ----------
const rec = ref.recording, tl = R.buildTimeline(R.ROUNDS.recorded), at = ms => R.stateAt(tl, R.CLIP_START + ms);
is('targets', R.ROUNDS.recorded.targets, rec.targets); is('bear awards', R.ROUNDS.recorded.bears, rec.bearAwardTenths);
is('base chicks', R.ROUNDS.recorded.waves[0].bays.length, rec.baseChicks); is('cages', R.ROUNDS.recorded.cages.map(b => b + 1), rec.visibleCageBays);
for (const f of rec.frames) {
  const s = at(f.ms);
  for (const [key, got] of [['cannon', s.cannon], ['landed', s.landed], ['meter', s.meter], ['reserve', s.reserve], ['displayCents', s.shown], ['localAwardCents', s.won]])
    if (key in f) is(`${f.ms} ms ${key}`, got, f[key]);
}
const p = tl.pauses[0];
is('rescue shown at bay 4 with +23 at 1333 ms', [p.bay + 1, p.extra, p.from <= R.CLIP_START + 1333, p.from + p.dur > R.CLIP_START + 1333], [4, 23, true, true]);
is('39 in the air at the first frame', 100 - at(0).cannon - sum(at(0).landed), 39);
is('centre 2/5 at 320 ms, wood opens before 550 ms', [at(320).landed[3], at(320).open[3], at(550).open[3]], [2, false, true]);
const before = R.boardTime(tl, p.from), during = R.boardTime(tl, p.from + p.dur / 2), after = R.boardTime(tl, p.from + p.dur);
is('the board clock stands still during the rescue', [during, after], [before, before]);
is('nothing lands or launches during the rescue', tl.events.filter(e => e.t > p.from && e.t < p.from + p.dur).map(e => e.type), ['reserve']);
is('only bay 4 open when the recording ends', at(5150).open.map((o, i) => o ? i + 1 : 0).filter(Boolean), [4]);
is('the recording ends during the reload, without a settlement', [tl.cut, at(5150).settlements, at(5150).debits], [true, 0, 1]);
is('cannon empty while chicks are still in the air', tl.events.some((e, i) => e.type === 'launch' && R.stateAt(tl, e.t).cannon === 0 && sum(R.stateAt(tl, e.t).landed) < 100), true);

// ---------- the +17 test ----------
const syn = ref.syntheticTest, t17 = R.buildTimeline(R.ROUNDS.test17), s17 = R.stateAt(t17, Infinity);
const reloadAt = t17.events.find(e => e.type === 'reload').t, atReload = R.stateAt(t17, reloadAt);
is('+17 landed before the reload', atReload.landed, syn.initialLanded); is('+17 reserve', atReload.reserve, syn.reserve);
is('+17 second wave', R.ROUNDS.test17.waves[1].bays.reduce((a, b) => (a[b]++, a), Array(7).fill(0)), syn.nextLandingsByBay);
is('+17 landed', s17.landed, syn.expectedLanded); is('+17 meter', s17.meter, syn.expectedMeterAfterAnimation);
is('+17 awards', [s17.won, s17.shown], [syn.expectedBearAwardTenths * 10, syn.expectedBearAwardTenths * 10]);
is('+17 paid bays, once each', s17.paid.slice().sort(), syn.expectedPaidBearBays.map(b => 'bear' + b));
is('+17 one debit, one settlement', [s17.debits, s17.settlements], [syn.expectedStakeDebits, syn.expectedSettlements]);
const opens2 = t17.events.find(e => e.type === 'open' && e.bay === 1);
is('+17 the sixth new arrival opens bay 2', R.stateAt(t17, opens2.t).landed[1] - atReload.landed[1], 6);
is('+17 settlement is the last event', t17.events[t17.events.length - 1].type, 'settle');

// ---------- playback ----------
for (const [name, line] of [['recorded', tl], ['+17', t17]]) {
  const base = play(line, 1000 / 60);
  for (const step of [1000 / 30, 1000 / 144, 400]) is(`${name}: same events and state at a ${step.toFixed(0)} ms frame`, play(line, step), base);
}

// ---------- boundaries ----------
const flat = { stake: 10, targets: Array(7).fill(5), bears: [10, 10, 10, 10, 10, 10, 10] };
let s = endOf({ ...flat, waves: [{ bays: bays([4, 0, 0, 0, 0, 0, 0]) }] }); is('one short: closed, nothing paid or counted', [s.open[0], s.won, s.meter, s.settlements], [false, 0, 0, 1]);
s = endOf({ ...flat, waves: [{ bays: bays([5, 0, 0, 0, 0, 0, 0]) }] }); is('the exact chick: paid once, whole pile counted', [s.paid, s.won, s.meter], [['bear1'], 10, 5]);
s = endOf({ ...flat, waves: [{ bays: bays([8, 0, 0, 0, 0, 0, 0]) }] }); is('three more: no second award, each counted once', [s.paid, s.won, s.meter], [['bear1'], 10, 8]);
s = endOf({ ...flat, rescues: { 0: { extra: 0 } }, waves: [{ bays: bays([5, 0, 0, 0, 0, 0, 0]) }] }); is('a zero reserve adds no wave', [s.reloaded, sum(s.landed), s.settlements], [false, 5, 1]);
const pair = { ...flat, rescues: { 0: { extra: 3 }, 1: { extra: 4 } }, waves: [{ bays: bays([5, 5, 0, 0, 0, 0, 0]), launch: Array(10).fill(0), land: Array(10).fill(900) }, { bays: bays([0, 0, 7, 0, 0, 0, 0]) }] };
const tp = R.buildTimeline(pair); s = R.stateAt(tp, Infinity);
is('two rescues at the same moment: both kept, shown one after the other', [sum(s.landed), tp.pauses.map(q => q.bay), tp.pauses[1].from >= tp.pauses[0].from + tp.pauses[0].dur], [17, [0, 1], true]);
is('...and one bet', [s.debits, s.settlements], [1, 1]);
s = endOf({ ...flat, rescues: { 0: { extra: 5 }, 1: { extra: 2 } }, waves: [{ bays: bays([5, 0, 0, 0, 0, 0, 0]) }, { bays: bays([0, 5, 0, 0, 0, 0, 0]) }, { bays: bays([0, 0, 2, 0, 0, 0, 0]) }] });
is('a rescue in the second wave gives a third', [sum(s.landed), s.debits, s.settlements], [12, 1, 1]);

// ---------- metal, eggs, meter ----------
const eggs = Array(7).fill(20), metal = { ...flat, eggs, rescues: { 1: { metal: true } } };
s = endOf({ ...metal, waves: [{ bays: bays([9, 5, 4, 0, 0, 0, 0]) }] });
is('metal gone: open bays pay their egg once, a closed shelf still holds', [s.paid.slice().sort(), s.open[2], s.won], [['bear1', 'bear2', 'egg1', 'egg2'], false, 60]);
s = endOf({ ...flat, eggs, waves: [{ bays: bays([9, 0, 0, 0, 0, 0, 0]) }] }); is('metal in place: no egg', s.paid, ['bear1']);
s = endOf({ ...flat, waves: [{ bays: bays([60, 60, 0, 0, 0, 0, 0]) }] }); is('120 counted chicks: eight spins', [s.meter, s.freeSpins], [120, 8]);
is('79 and 80 counted chicks', [R.freeSpins(79), R.freeSpins(80)], [0, 4]);

// ---------- pace: measured, not judged ----------
console.log('Round length from tap to settlement, +17 test:');
for (const [name, pace] of Object.entries(R.PACES)) {
  const line = R.buildTimeline(R.ROUNDS.test17, pace), e = k => (line.events.find(x => x.type === k).t / 1000).toFixed(1);
  console.log(`  ${name.padEnd(9)} rescue ${e('rescue')} s, reload ${e('reload')} s, settled ${(line.end / 1000).toFixed(1)} s`);
  is(`${name} pace: same result`, [R.stateAt(line, Infinity).landed, R.stateAt(line, Infinity).won], [s17.landed, s17.won]);
}
for (const [name, pace] of Object.entries(R.PACES)) {
  const line = R.buildTimeline(R.ROUNDS.recorded, pace), end = R.stateAt(line, Infinity);
  is(`recorded at ${name} pace still ends during the reload`, [line.cut, end.reloaded, end.settlements, end.landed, end.open.filter(Boolean).length], [true, true, 0, ref.recording.frames[6].landed, 1]);
}
console.log(`${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
