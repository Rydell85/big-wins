// Run with Node: node concepts/tests/verify-150.js
// Independent v7 check. Inputs transcribed from flock-drop-math.md.
// No game code, engine, random draws or third-party packages.
'use strict';

const N = 150, volleys = 10, perVolley = 15;
const lids = [19, 39, 22, 39, 19];
const bears = [24, 50, 59, 50, 24];
// Each row gives the target percentage and both end awards in multiples of the stake.
const options = [[98, 24, 960], [97, 23, 850], [96, 21, 870], [94, 17, 900], [92, 13, 940]];
const check = (ok, name) => { if (!ok) throw Error(name); };
check(N === volleys * perVolley, 'flock size');
const sum = a => a.reduce((x, y) => x + y, 0n);
// Single-round counts fit in the exponent range of Number. Convert only after summing.
const ratio = (x, y) => Number(x) / Number(y);
const add = (map, key, value) => map.set(key, (map.get(key) || 0n) + value);
const rows = n => Array.from({length: n + 1}, (_, i) => i);

const ways = [0n, 0n, 0n, 0n, 0n];
for (let mask = 0; mask < 16; ++mask) {
  let heads = 0;
  for (let bits = mask; bits; bits >>= 1) heads += bits & 1;
  ++ways[heads];
}
const total = 16n ** BigInt(N);
const choose = [[1n]];
for (let n = 1; n <= N; ++n) {
  const prev = choose[n - 1];
  choose.push(rows(n).map(k => (prev[k - 1] || 0n) + (prev[k] || 0n)));
}

// Assign the 150 labelled hens one crate at a time. With r hens left,
// choose h of them and count their four-flip strings. Merge states only
// when both the remaining flock and all completed crate stages agree.
// Each stage is 0 (shut), 1 (lid only) or 2 (lid and bear).
function distribution() {
  let states = rows(N).map(() => new Map());
  states[N].set('', 1n);
  for (let i = 0; i < ways.length; ++i) {
    const next = rows(N).map(() => new Map());
    const powers = rows(N).map(h => ways[i] ** BigInt(h));
    for (let r = 0; r <= N; ++r) {
      if (states[r].size === 0) continue;
      for (let h = i === ways.length - 1 ? r : 0; h <= r; ++h) {
        const factor = choose[r][h] * powers[h];
        const stage = h >= bears[i] ? '2' : h >= lids[i] ? '1' : '0';
        for (const [prefix, count] of states[r]) {
          add(next[r - h], prefix + stage, count * factor);
        }
      }
    }
    states = next;
  }
  check(sum([...states[0].values()]) === total, 'lost or duplicated flip sequences');
  const countPair = (x, y, stage) => Number(x >= stage) + Number(y >= stage);
  return [...states[0]].map(([key, count]) => {
    // Awards in order: centre bear, middle lids, middle bears, end lids, end bears.
    const [a, b, c, d, e] = [...key].map(Number);
    return {key, count, awards: [
      Number(c === 2), countPair(b, d, 1), countPair(b, d, 2),
      countPair(a, e, 1), countPair(a, e, 2)
    ]};
  });
}
const board = distribution();
const countWhere = test => sum(board.filter(test).map(row => row.count));
const event = test => ratio(countWhere(test), total);
const componentCounts = rows(4).map(i => sum(board.map(r => r.count * BigInt(r.awards[i]))));
// Count both awards for RTP, but count a round only once for event odds.
const rates = componentCounts.map(c => ratio(c, total));
const either = rows(4).map(i => event(r => r.awards[i] > 0));

// A second count for single-crate tails and the first volley to reach a threshold.
function tail(n, w, k) {
  return sum(rows(n).slice(k).map(h => choose[n][h] * w ** BigInt(h) * (16n-w) ** BigInt(n-h)));
}
for (const [i, crate, threshold] of [[0, 2, 59], [1, 1, 39], [2, 1, 50], [3, 0, 19], [4, 0, 24]]) {
  check(componentCounts[i] === tail(N, ways[crate], threshold) * (i ? 2n : 1n), 'tail ' + i);
}
const shut = countWhere(r => r.key[2] === '0');
check(shut === total - tail(N, ways[2], 22), 'centre lid');
function byVolley(k) {
  let previous = 0n;
  return rows(volleys).slice(1).map(v => {
    const n = v * perVolley;
    const reached = tail(n, ways[2], k) * 16n ** BigInt(N - n);
    const p = ratio(reached - previous, total);
    previous = reached;
    return p;
  });
}

// All prizes are integers in tenths of the bet, also cents at a ten-cent stake.
function analyse([option, lid, bear]) {
  const prizes = [16, 2, 30, 10*lid, 10*bear];
  const pmf = new Map();
  let max = -1, maxKey;
  for (const {key, awards, count} of board) {
    const tenths = awards.reduce((p, h, i) => p + h*prizes[i], 0);
    check(tenths % 2 === 0, 'fractional cent at a five-cent multiple');
    if (tenths > max) { max = tenths; maxKey = key; }
    add(pmf, tenths, count);
  }
  const pairs = [...pmf].sort(([x], [y]) => x-y);
  const moment = power => sum(pairs.map(([x, c]) => BigInt(x) ** power * c));
  const first = moment(1n);
  const parts = componentCounts.map((count, i) => count * BigInt(prizes[i]));
  check(first === sum(parts), 'RTP mismatch between award and payout sums');
  const rtp = ratio(first * 10n, total);
  const sd = Math.sqrt(ratio(moment(2n), total)/100 - (rtp/100)**2);
  return {option, rtp, max, maxKey, sd, pairs, parts: parts.map(p => ratio(10n*p, total))};
}
const results = options.map(analyse);
const base = results.find(r => r.option === 97);
const probability = test => ratio(sum(base.pairs.filter(([x]) => test(x)).map(([, c]) => c)), total);
const above = probability(x => x > 10);
const partial = probability(x => x > 0 && x < 10);
const blank = probability(x => x === 0);
const odds = [30, 100, 1000].map(t => 1 / probability(x => x >= t));

// For 100 independent bets, q = p^100 where p is the integer-weight
// payout polynomial at $0.10. Comparing coefficients in p q' = 100 p' q
// gives the recurrence below. Compute only through the 95th percentile.
// One coefficient index is one cent. Start with exactly $10 for 100 bets.
function session() {
  const den = total ** 100n;
  const levels = [5n, 50n, 95n];
  const [zero, ...positive] = base.pairs;
  check(zero[0] === 0, 'need zero payout');
  const q = [zero[1] ** 100n];
  let cumulative = q[0], ahead;
  const quantiles = [];
  // 1,500 cents bounds the work for this board. Fail below if it no longer covers p95.
  for (let k = 1; k <= 1500; ++k) {
    let numerator = 0n;
    for (const [j, count] of positive) {
      if (j > k) break;
      numerator += BigInt(101*j-k) * count * q[k-j];
    }
    const divisor = zero[1] * BigInt(k);
    q.push(numerator / divisor);
    check(q[k] >= 0n && q[k]*divisor === numerator, 'session coefficient ' + k);
    cumulative += q[k];
    if (k === 1000) ahead = den - cumulative;
    while (quantiles.length < levels.length && 100n*cumulative >= levels[quantiles.length]*den) {
      quantiles.push(k);
    }
    if (quantiles.length === levels.length && ahead !== undefined) break;
  }
  check(quantiles.length === levels.length && ahead !== undefined, 'increase session limit');
  return {quantiles, ahead: Number(ahead * 10n**12n / den) / 1e12};
}

// CDF of the longest run in 1,000 IID trials, evaluated with doubles.
// Track the probability of avoiding a run of length k+1 by subtracting
// sequences that first hit that length at the last trial.
function longest(p, q) {
  for (let k = 0; k < 1000; ++k) {
    const run = p ** (k+1);
    const safe = Array(k+1).fill(1);
    safe.push(1-run);
    for (let i = k+2; i <= 1000; ++i) {
      safe.push(safe[i-1] - safe[i-k-2]*(1-p)*run);
    }
    if (safe[1000] >= q) return k;
  }
  return 1000;
}
const stats = session();
const below = blank + partial;
const streaks = [longest(below, 0.5), longest(below, 0.95), longest(blank, 0.5)];

const cap = 2500000, stakeStep = 5; // cents
function cappedRTP(stake, capCents) {
  const wins = base.pairs.map(([x, c]) => BigInt(Math.min(x*stake/10, capCents)) * c);
  return ratio(100n * sum(wins), total * BigInt(stake));
}
const pct = p => (100*p).toFixed(6) + '%';
const percentList = ps => ps.map(pct).join(' ');
const shares = [above, partial, blank, probability(x => x === 10)];
const exactPayouts = [0, 2, 4, 16, 18].map(t => probability(x => x === t));
// At 97%, all outcomes below 873x exclude an end bear.
const noEndBear = base.pairs.filter(([x]) => x < 8730);
const ordinaryCount = sum(noEndBear.map(([, c]) => c));
const ordinaryMoment = n => ratio(sum(noEndBear.map(([x, c]) => BigInt(x)**n * c)), ordinaryCount);
const ordinarySD = Math.sqrt(ordinaryMoment(2n) - ordinaryMoment(1n)**2)/10;
const sessionEvents = either.slice(2).map(p => 1 - (1-p)**100);
const median = base.pairs.find(([x]) => probability(y => y <= x) >= 0.5)[0];
// First five-cent stake strictly above the cap at this multiplier.
const firstCap = tenths => (Math.floor(cap * 10 / (tenths * stakeStep)) + 1) * stakeStep;
const maxWitness = [24, 50, 2, 50, 24];
check(maxWitness.reduce((a, b) => a+b) === N, 'maximum witness size');
const stages = maxWitness.map((h, i) => h >= bears[i] ? 2 : h >= lids[i] ? 1 : 0).join('');
check(base.maxKey === stages, 'maximum witness stages');

console.log('Reachable stage patterns', board.length);
console.log('Mean hits', ways.map(w => N*Number(w)/16));
console.log('Centre lid stays closed, 1 in', ratio(total, shut));
console.log('Centre bear, one middle lid', percentList([rates[0], rates[1]/2]));
console.log('Either middle bear, end lid, end bear, 1 in', either.slice(2).map(p => 1/p));
console.log('Option, RTP %, maximum round x');
for (const r of results) console.log(r.option, r.rtp.toFixed(9), r.max/10);
console.log('97% option, uncapped');
console.log('One maximum allocation', maxWitness, 'all bears would need', bears.reduce((a, b) => a+b));
console.log('Above, partial, zero, equal', percentList(shares));
console.log('Median x', median/10, 'SD x', base.sd, 'SD excluding end bear rounds', ordinarySD);
console.log('At least 3x, 10x, 100x, 1 in', odds);
console.log('Exactly 0, 0.2, 0.4, 1.6, 1.8x', percentList(exactPayouts));
console.log('[3x,10x), [10x,100x)', percentList([
  probability(x => x >= 30 && x < 100), probability(x => x >= 100 && x < 1000)
]));
console.log('Exactly 873x, 1 in', 1/probability(x => x === 8730));
console.log('Centre bear, middle lids, middle bears, end lids, end bears, RTP points', base.parts);
console.log('Centre lid first opens, volleys 1-10', percentList(byVolley(22)));
console.log('Centre bear first falls, volleys 1-10', percentList(byVolley(59)));
console.log('Longest below stake (p50, p95), longest zero (p50)', streaks);
console.log('100 bets, p05/p50/p95 cents', stats.quantiles, 'ahead', pct(stats.ahead));
console.log('100 bets, middle bear, end lid, end bear', percentList(sessionEvents));
console.log('$25k cap, first affected stakes in cents (round, single end)', firstCap(base.max), firstCap(8730));
for (const stake of [500, 3000, 50000, 100000]) {
  const rtp = cappedRTP(stake, cap);
  console.log('Stake cents', stake, 'capped RTP %', rtp, 'loss in points', base.rtp-rtp);
}

// Freeze the verified v7 figures, including corrections to the original text.
function expect(actual, expected, label) {
  check(JSON.stringify(actual) === JSON.stringify(expected), label + ' got ' + JSON.stringify(actual));
}
expect(results.map(r => r.rtp.toFixed(3)), ['98.019', '97.007', '96.013', '93.983', '91.996'], 'RTP');
expect(shares.map(p => (p*100).toFixed(1)), ['38.1', '52.9', '9.0', '0.0'], 'round shares');
expect(odds.map(Math.round), [31, 185, 23294], 'win odds');
expect([base.max, median, base.sd.toFixed(1), ordinarySD.toFixed(1)], [17524, 2, '6.0', '1.8'], 'distribution');
expect([stats.quantiles, pct(stats.ahead), streaks], [[700, 894, 1294], '32.036030%', [13, 18, 2]], 'sessions');
expect([board.length, countWhere(r => r.key === '22222') === 0n, probability(x => x === 10)], [184, true, 0], 'reachability');
expect([firstCap(base.max), firstCap(8730), cappedRTP(500, cap).toFixed(9)], [1430, 2865, base.rtp.toFixed(9)], 'cap thresholds');
expect(either.slice(2).map(p => Math.round(1/p)), [37, 185, 23294], 'crate odds');
expect(base.parts.map(p => p.toFixed(1)), ['56.0', '16.8', '8.2', '12.4', '3.6'], 'RTP shares');
check(shut > 0n && byVolley(22)[4].toFixed(6) === '0.344096', 'centre lid timing');
