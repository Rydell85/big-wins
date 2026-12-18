// The rules the proposed maths assumes, against the rules the page plays: same chicks in, same money, meter and order-free result out.
// Run from the repo root:  node concepts/tests/seven-bay.math.test.js   Needs no packages. Exits 1 on a failure.
'use strict';
const R = require('../prototype-seven/round.js'), M = require('../flock-drop-math/seven/model.json');
let seed = 20261218; const random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = percents => { let r = random() * 100, i = 0; while ((r -= percents[i]) >= 0 && i < percents.length - 1) i++; return i; };
const sizes = Object.keys(M.rescuePercent).map(Number), odds = Object.values(M.rescuePercent);
let failed = 0, waves3 = 0; const is = (name, ok, more = '') => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ' ' + more}`); };
function play(start, stake) {
  const b = M.boards[pick(M.boards.map(x => x.percent))], flip = random() < 0.5, targets = flip ? b.targets.slice().reverse() : b.targets, cages = b.cages.map(c => flip ? 6 - c : c);
  const rescues = {}; for (const c of cages) rescues[c] = { extra: sizes[pick(odds)] };
  const landed = Array(7).fill(0), used = new Set(), waves = []; let n = start;
  while (n) { const bays = Array.from({ length: n }, () => pick(M.chickPercent)); waves.push({ bays }); bays.forEach(x => landed[x]++); n = 0; for (const c of cages) if (landed[c] >= targets[c] && !used.has(c)) { used.add(c); n += rescues[c].extra; } }
  if (waves.length > 2) waves3++;
  const open = landed.map((x, i) => x >= targets[i]), won = open.reduce((s, o, i) => s + (o ? M.bearTenths[i] * stake / 10 : 0), 0), meter = open.reduce((s, o, i) => s + (o ? landed[i] : 0), 0);
  const end = R.stateAt(R.buildTimeline({ stake, targets, bears: M.bearTenths, rescues, waves }), Infinity);
  return JSON.stringify([end.won, end.meter, end.landed, end.open, end.debits, end.settlements, end.cannon, end.reserve]) === JSON.stringify([won, meter, landed, open, 1, 1, 0, 0]) && Number.isInteger(won);
}
for (const [start, stake] of [[M.start, 10], [M.start, 50], [M.boostedStart, 10], [M.boostedStart, 500]]) { let bad = 0; for (let i = 0; i < 500; i++) if (!play(start, stake)) bad++; is(`${start} chicks at ${stake} cents: 500 random rounds agree`, bad === 0, `${bad} differ`); }
is('some rounds had a rescue from a rescue', waves3 > 0);
is('chances add up to 100', [M.chickPercent, odds, M.boards.map(b => b.percent)].every(a => a.reduce((s, x) => s + x, 0) === 100));
is('every price is whole cents at the lowest stake', Object.values(M.prices).every(p => Number.isInteger(p * 10)));
process.exit(failed ? 1 : 0);
