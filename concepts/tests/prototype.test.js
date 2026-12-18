// Browser test for the Flock Drop prototype. Run from the repo root:  node concepts/tests/prototype.test.js
// Needs Playwright with Chromium (npm i playwright && npx playwright install chromium).
const path = require('path'), fs = require('fs');
const PAGE = 'file://' + path.resolve(__dirname, '../prototype/index.html');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL, args: ['--mute-audio'] }); const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 })).newPage(); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.goto(PAGE); await p.waitForTimeout(600); await p.screenshot({ path: path.join(OUT, 'c_idle.png') });
  await p.evaluate(() => flockDrop.seed(4242));
  for (const rtp of [98, 97, 96, 94, 92]) { const r = await p.evaluate(x => flockDrop.simulate(2000000, x), rtp); console.log(rtp, 'rtp', (r.rtp * 100).toFixed(2), 'over', (r.over * 100).toFixed(2), 'under', (r.under * 100).toFixed(2), 'nothing', (r.nothing * 100).toFixed(2), '3x 1 in', (1 / r.x3).toFixed(1), '10x 1 in', (1 / r.x10).toFixed(1), 'lids', r.lidsPerRound.toFixed(2), 'bears', r.bearsPerRound.toFixed(2)); }
  console.log('settle', JSON.stringify(await p.evaluate(() => [flockDrop.settle([19, 39, 58, 38, 0], 97, 10).pay, flockDrop.settle([24, 50, 59, 50, 24], 97, 10).pay, flockDrop.settle([18, 38, 58, 38, 18], 97, 10).pay, flockDrop.settle([0, 50, 59, 0, 0], 92, 15).pay])), 'expected [232,17540,0,72]');
  const whole = await p.evaluate(() => { let bad = 0; for (const rtp of [98, 97, 96, 94, 92]) for (const st of [10, 15, 20, 50, 100, 200, 500]) for (const c of [[19, 39, 22, 0, 0], [24, 50, 59, 50, 24], [0, 39, 59, 50, 19]]) if (!Number.isInteger(flockDrop.settle(c, rtp, st).pay)) bad++; return bad; }); console.log('non-whole-cent payouts:', whole);
  const mk = (e, m1, c, m2, e2) => { const a = []; let ix = 0; const put = (box, n) => { for (let j = 0; j < n; j++) a[ix++] = box; }; put(0, e); put(1, m1); put(2, c); put(3, m2); put(4, e2); for (let i = 149; i > 0; i--) { const j = (i * 7919 + 13) % (i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const play = async (cfg, wait) => { await p.evaluate(a => flockDrop.force(a), cfg); await p.click('#bet', { force: true }); await p.waitForTimeout(wait); };
  await play(mk(9, 40, 57, 36, 8), 4600); await p.screenshot({ path: path.join(OUT, 'c_common.png') }); console.log('common |', await p.$eval('#msg', e => e.textContent + ' [' + e.className + ']'));
  await p.waitForFunction(() => !flockDrop.S.round);
  await play(mk(10, 37, 58, 36, 9), 4600); await p.screenshot({ path: path.join(OUT, 'c_zero.png') }); console.log('zero |', await p.$eval('#msg', e => e.textContent + ' [' + e.className + ']')); await p.waitForFunction(() => !flockDrop.S.round);
  await play(mk(5, 51, 60, 25, 9), 4000); await p.screenshot({ path: path.join(OUT, 'c_midbear.png') }); await p.waitForTimeout(600); console.log('mid bear |', await p.$eval('#msg', e => e.textContent)); await p.waitForFunction(() => !flockDrop.S.round);
  // stake change clears the won rows
  await p.click('#plus'); await p.waitForTimeout(100); console.log('after stake change: any crate still cracked?', await p.evaluate(() => flockDrop.boxes().some(x => x.cracked)), 'stake', await p.$eval('#stake', e => e.textContent)); await p.screenshot({ path: path.join(OUT, 'c_stake.png') }); await p.click('#minus');
  // end lid: celebration; tapping + and Bet right after it closes
  await play(mk(20, 36, 52, 34, 8), 5300); await p.screenshot({ path: path.join(OUT, 'c_big.png') });
  await p.waitForFunction(() => !flockDrop.S.round); const ix0 = await p.evaluate(() => flockDrop.S.stakeIx); await p.click('#plus', { force: true }).catch(() => {}); await p.click('#bet', { force: true }).catch(() => {});
  console.log('right after celebration: stake changed', (await p.evaluate(() => flockDrop.S.stakeIx)) !== ix0, 'round started', await p.evaluate(() => !!flockDrop.S.round)); await p.waitForTimeout(500);
  await play(mk(25, 35, 50, 32, 8), 5600); await p.screenshot({ path: path.join(OUT, 'c_huge.png') }); await p.waitForFunction(() => !flockDrop.S.round); await p.waitForTimeout(450); console.log('huge | bal', await p.$eval('#bal', e => e.textContent));
  // autoplay stops when the bet is not covered and leaves the stake alone
  await p.evaluate(() => { flockDrop.S.balance = 70; flockDrop.S.stakeIx = 2; flockDrop.seed(8); }); await p.click('#auto');
  await p.waitForFunction(() => !flockDrop.S.auto && !flockDrop.S.round, null, { timeout: 60000 });
  console.log('autoplay stopped: balance', await p.evaluate(() => flockDrop.S.balance), 'stakeIx', await p.evaluate(() => flockDrop.S.stakeIx), 'bet disabled', await p.$eval('#bet', e => e.disabled), 'refill shown', await p.$eval('#broke', e => getComputedStyle(e).display));
  await p.screenshot({ path: path.join(OUT, 'c_low.png') });
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
