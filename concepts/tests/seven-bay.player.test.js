// The seven-bay betting row in a browser: prices, locks, the guard after a round, autoplay and phone sizes.
// Run from the repo root:  node concepts/tests/seven-bay.player.test.js   (needs Playwright, see AGENTS.md; CHANNEL=chrome uses an installed Chrome)
// Exits with code 1 when a check fails. Screenshots go to concepts/tests/out/.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const PAGE = 'file://' + path.resolve(__dirname, '../prototype-seven/index.html').replace(/\\/g, '/'), OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
let failed = 0; const is = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` got ${JSON.stringify(got)} want ${JSON.stringify(want)}`}`); };
const SIZES = { small: [368, 656], tall: [390, 844] };
(async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL, args: ['--mute-audio'] });
  const fresh = async (size = 'tall') => {
    const p = await b.newPage({ viewport: { width: SIZES[size][0], height: SIZES[size][1] }, deviceScaleFactor: 2 }); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); await p.goto(PAGE, { waitUntil: 'load' });
    // helpers inside the page, so the waits are measured there
    await p.evaluate(() => { window.tap = id => document.getElementById(id).click(); window.sleep = ms => new Promise(r => setTimeout(r, ms)); window.until = async f => { while (!f()) await sleep(4); };
      window.read = () => ({ balance: flockPlayer.P.balance, rounds: flockPlayer.P.rounds, stake: flockPlayer.P.stakeIx, auto: flockPlayer.autoOn(), sheet: document.getElementById('sheet').classList.contains('open') }); window.txt = id => document.getElementById(id).innerText.replace(/\s+/g, ' ').trim(); });
    return p;
  };
  const shot = (p, n) => p.screenshot({ path: path.join(OUT, `player-${n}.png`) });
  const jobs = {
    async layout() {
      for (const size of Object.keys(SIZES)) {
        const p = await fresh(size); await shot(p, size + '-ready');
        const r = await p.evaluate(() => ['p-stake', 'p-bet', 'p-auto'].map(id => { const q = document.getElementById(id).getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }));
        is(`${size}: three targets of at least 48 px, 8 px apart, on screen`, [r.every(q => q[3] - q[1] >= 48 && q[2] - q[0] >= 48), r[1][0] - r[0][2] >= 8 && r[2][0] - r[1][2] >= 8, r[0][0] >= 0 && r[2][2] <= SIZES[size][0] && r[0][3] <= SIZES[size][1]], [true, true, true]);
        const fits = await p.evaluate(() => { flockPlayer.P.balance = 123456789; flockPlayer.P.last = 12345678; flockPlayer.P.stakeIx = 5; document.getElementById('won').textContent = '123456.78'; flockPlayer.sync(); const q = id => document.getElementById(id).getBoundingClientRect(); return [q('balance').right < q('total').left, q('total').right < q('menu').left, ['p-stake', 'p-bet', 'p-auto'].every(id => { const e = document.getElementById(id); return e.scrollWidth <= e.clientWidth; })]; });
        is(`${size}: a long amount does not collide`, fits, [true, true, true]); await p.close();
      }
    },
    async round() {
      const p = await fresh('small'); await p.click('#p-stake'); await shot(p, 'stake-sheet'); await p.click('[data-stake="1"]');
      is('choosing a stake changes the price only', await p.evaluate(() => [read(), txt('p-bet')]), [{ balance: 2000, rounds: 0, stake: 1, auto: false, sheet: false }, 'Bet 0.20']);
      const r = await p.evaluate(async () => { await sleep(400); tap('p-bet'); tap('p-bet'); tap('p-stake'); tap('p-auto'); const start = [read(), txt('p-bet'), txt('total-name')], said = new Set();
        while (sevenBay.phase() !== 'settled') { said.add(txt('p-bet')); await sleep(16); } return { start, said: [...said], end: [read(), txt('p-bet'), txt('total-name'), txt('won'), txt('msg')] }; });
      is('a double tap pays once and locks stake and autoplay', r.start, [{ balance: 1980, rounds: 1, stake: 1, auto: false, sheet: false }, 'Playing 0.20', 'ROUND SO FAR']);
      is('one price through rescue and reload', r.said, ['Playing 0.20', 'Reloading 0.20']);
      is('settled once', r.end, [{ balance: 2044, rounds: 1, stake: 1, auto: false, sheet: false }, 'Bet 0.20', 'LAST RETURN', '0.64', 'Win 0.64']); await shot(p, 'small-settled');
      is('no page errors', p.errors, []); await p.close();
    },
    async guard() {
      const p = await fresh(); const r = await p.evaluate(async () => { sevenBay.rate(8); tap('p-bet'); await until(() => sevenBay.phase() === 'settled'); const before = read(); await sleep(100); for (const id of ['p-bet', 'p-stake', 'p-auto']) tap(id); await sleep(400); const after = read(); tap('p-bet'); return [before, after, read().rounds]; });
      is('taps 100 ms after a round change nothing, then or later', r[1], r[0]); is('a fresh tap after the guard plays', r[2], 2); await p.close();
      const q = await fresh(); const s = await q.evaluate(async () => { tap('p-stake'); document.getElementById('sheet').click(); await sleep(100); for (const id of ['p-bet', 'p-stake', 'p-auto']) tap(id); await sleep(400); return read(); });
      is('taps just after closing a sheet change nothing', s, { balance: 2000, rounds: 0, stake: 0, auto: false, sheet: false }); await q.close();
    },
    async autoplay() {
      const p = await fresh(); await p.click('#p-auto'); await p.click('[data-plan="25"]'); await shot(p, 'autoplay-sheet');
      is('setup shows rounds, stake and total, and pays nothing', await p.evaluate(() => [/25 paid rounds at 0\.10 each/.test(txt('card')), /Total stake 2\.50/.test(txt('card')), read().rounds]), [true, true, 0]);
      await p.click('[data-plan="10"]'); await p.click('[data-go]');
      const r = await p.evaluate(async () => { sevenBay.rate(4); await until(() => read().rounds === 2); const pause = sevenBay.timeline().pauses[0]; await until(() => sevenBay.wall() > pause.from + 300); const inRescue = sevenBay.wall() < pause.from + pause.dur, label = txt('p-auto'); tap('p-auto'); const stopping = txt('p-auto'); await until(() => sevenBay.phase() === 'settled'); await sleep(1200); return [inRescue, label, stopping, read(), txt('p-auto')]; });
      is('Stop during a rescue lets the round finish and starts no more', r, [true, 'Stop 8 left', 'Stopping last round', { balance: 2044, rounds: 2, stake: 0, auto: false, sheet: false }, 'Autoplay']); await p.close();
      const q = await fresh(); const s = await q.evaluate(async () => { sevenBay.rate(30); tap('p-auto'); document.querySelector('[data-plan="10"]').click(); document.querySelector('[data-go]').click(); await until(() => read().rounds === 10 && !read().auto); await sleep(1000); return read(); });
      is('ten rounds means ten', s, { balance: 2220, rounds: 10, stake: 0, auto: false, sheet: false }); await q.close();
      const g = await fresh(); const u = await g.evaluate(async () => { sevenBay.rate(30); tap('p-auto'); document.querySelector('[data-go]').click(); await until(() => sevenBay.phase() === 'settled'); tap('p-auto'); await sleep(1200); return read(); });
      is('Stop between two rounds cancels the next', [u.rounds, u.auto], [1, false]); await g.close();
    },
    async short() {
      const p = await fresh(); const r = await p.evaluate(async () => { flockPlayer.P.balance = 15; flockPlayer.P.stakeIx = 1; flockPlayer.sync(); tap('p-bet'); tap('p-auto'); const d = id => document.getElementById(id).disabled; return [read(), d('p-bet'), d('p-auto'), d('p-stake'), txt('msg')]; });
      is('a short balance stops Bet and autoplay, not Stake', r, [{ balance: 15, rounds: 0, stake: 1, auto: false, sheet: false }, true, true, false, 'Balance 0.15 is below the bet. Lower the stake.']); is('the message fits on one line', await p.evaluate(() => document.getElementById('msg').offsetHeight), 18); await shot(p, 'short'); await p.close();
      const q = await fresh(); const s = await q.evaluate(async () => { sevenBay.rate(30); tap('p-auto'); document.querySelector('[data-go]').click(); flockPlayer.P.balance = -30; await until(() => !read().auto); return [read().rounds, read().stake, /Autoplay stopped/.test(txt('msg'))]; });
      is('autoplay stops when the bet is not covered and keeps the stake', s, [1, 0, true]); await q.close();
    },
  };
  try { await Promise.all(Object.values(jobs).map(j => j())); } finally { await b.close(); }
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
