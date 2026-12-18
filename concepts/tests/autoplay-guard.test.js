// No tap that closes a celebration, or lands just after it, may start or queue a paid round.
// Run from the repo root:  node concepts/tests/autoplay-guard.test.js   (needs Playwright, see AGENTS.md; CHANNEL=chrome uses an installed Chrome)
// Exits with code 1 when a check fails.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const PAGE = 'file://' + path.resolve(__dirname, '../prototype/index.html').replace(/\\/g, '/');
let failed = 0; const is = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` got ${JSON.stringify(got)} want ${JSON.stringify(want)}`}`); };
(async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL, args: ['--mute-audio'] });
  // plays one round that opens an end crate, runs `during` in the page, and reports what changed afterwards
  const celebrate = async (name, during, want) => {
    const p = await b.newPage({ viewport: { width: 360, height: 640 } }); await p.goto(PAGE, { waitUntil: 'load' });
    const got = await p.evaluate(async body => {
      const S = flockDrop.S, tap = id => document.getElementById(id).click(), sleep = ms => new Promise(r => setTimeout(r, ms)), until = async f => { while (!f()) await sleep(5); };
      const open = [[20, 0], [36, 1], [52, 2], [34, 3], [8, 4]].flatMap(([n, k]) => Array(n).fill(k)); flockDrop.force(open); tap('bet');
      await until(() => S.round && S.round.settled); const before = { rounds: S.rounds, balance: S.balance, stakeIx: S.stakeIx };
      await new Function('S', 'tap', 'sleep', 'until', `return (async () => { ${body} })()`)(S, tap, sleep, until);
      return { rounds: S.rounds - before.rounds, balance: S.balance - before.balance, stake: S.stakeIx - before.stakeIx, auto: S.auto };
    }, during);
    is(name, got, want); await p.close();
  };
  const none = { rounds: 0, balance: 0, stake: 0, auto: false };
  try {
    await Promise.all([
      celebrate('Autoplay tapped 100 ms after the celebration', "await until(() => !S.round); await sleep(100); tap('auto'); await sleep(500);", none),
      celebrate('Bet and stake tapped 100 ms after the celebration', "await until(() => !S.round); await sleep(100); tap('bet'); tap('plus'); await sleep(500);", none),
      celebrate('a double tap on the celebration reaches Autoplay below it', "await sleep(300); tap('big'); await sleep(100); tap('auto'); await until(() => !S.round); await sleep(600);", none),
      celebrate('a deliberate Autoplay tap after the guard still works', "await until(() => !S.round); await sleep(450); tap('auto'); await sleep(50);", { rounds: 1, balance: -10, stake: 0, auto: true }),
      celebrate('Stop works inside the guard', "S.auto = true; await until(() => !S.round); await sleep(100); tap('auto'); await sleep(500);", none),
    ]);
  } finally { await b.close(); }
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
