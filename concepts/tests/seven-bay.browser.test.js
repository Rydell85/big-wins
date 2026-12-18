// The seven-bay page in a browser: plays both rounds untouched and takes a screenshot at every checkpoint.
// Run from the repo root:  node concepts/tests/seven-bay.browser.test.js   (needs Playwright, see AGENTS.md; set CHANNEL=chrome to use an installed Chrome)
// Exits with code 1 when a check fails. Screenshots go to concepts/tests/out/.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), ref = require('./round-flow-reference.json');
const PAGE = 'file://' + path.resolve(__dirname, '../prototype-seven/index.html').replace(/\\/g, '/'), OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
let failed = 0; const is = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` got ${JSON.stringify(got)} want ${JSON.stringify(want)}`}`); };
(async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL, args: ['--mute-audio'] });
  try {
    const run = async round => {
      const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), errors = [];
      p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await p.goto(`${PAGE}?round=${round}`, { waitUntil: 'load' });
      await p.screenshot({ path: path.join(OUT, `seven-${round}-0-idle.png`) });
      await p.click('#bet'); is(`${round}: bet is off while the round runs`, await p.$eval('#bet', e => e.disabled), true);
      await p.waitForFunction(() => sevenBay.wall() >= sevenBay.end(), null, { timeout: 60000 });
      const read = () => p.evaluate(() => { const s = sevenBay.state(); return { landed: s.landed, meter: s.meter, won: s.won, debits: s.debits, settlements: s.settlements, balance: document.getElementById('bal').textContent, shown: document.getElementById('won').textContent }; });
      const played = await read(); is(`${round}: bet is on again at the end`, await p.$eval('#bet', e => e.disabled), false);
      const points = await p.evaluate(() => sevenBay.points());
      for (let i = 0; i < points.length; i++) { await p.evaluate(t => new Promise(r => { sevenBay.seek(t); requestAnimationFrame(() => requestAnimationFrame(r)); }), points[i].t); await p.screenshot({ path: path.join(OUT, `seven-${round}-${i + 1}-${points[i].name.toLowerCase().replace(/ /g, '-')}.png`) }); }
      const strike = (bay, ...times) => p.evaluate(([b, ts]) => ts.map(t => sevenBay.strike(b, t)), [bay, times]), near = (a, b, d) => Math.abs(a - b) <= d;
      const [hold, resume, hit4] = await strike(3, 1850, 4100, 4430);
      is(`${round}: bay 4 holds the same pose through the rescue`, [hold.x, hold.y, hold.size], [resume.x, resume.y, resume.size]); is(`${round}: bay 4 feet are on the bear at the award`, near(hit4.feet, hit4.crown, 1), true);
      if (round === 'test17') {
        const [open, hit, apex, rest] = await strike(1, 7870, 8350, 8550, 8900), award = await p.evaluate(() => sevenBay.timeline().events.filter(e => e.type === 'award')[1].t);
        is('bay 2 breaks at 7.87 s and pays at 8.35 s', [near(open.since, 0, 15), near(award, 8350, 15)], [true, true]);
        is('bay 2: the bird that broke the shelf has its feet on the bear', near(hit.feet, hit.crown, 1), true);
        is('bay 2: it bounces 20 to 24 pixels', hit.y - apex.y >= 20 && hit.y - apex.y <= 24, true); is('bay 2: it ends in its own place in the pile', [near(rest.x, rest.rest[0], 0.1), near(rest.y, rest.rest[1], 0.1), rest.size], [true, true, 17]);
      }
      is(`${round}: seeking to the end shows the same as playing`, await read(), played); is(`${round}: no page errors`, errors, []); await p.close(); return played;
    };
    // what is really painted: the texts and coins of one frame, in both views
    const painted = async (name, url, extra, award) => {
      const p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(PAGE + url, { waitUntil: 'load' });
      const got = await p.evaluate(async () => {
        const C = CanvasRenderingContext2D.prototype, fillText = C.fillText, ellipse = C.ellipse; let texts = [], coins = 0;
        C.fillText = function (s, ...a) { texts.push(s); return fillText.call(this, s, ...a); }; C.ellipse = function (...a) { if (a[3] === 6) coins++; return ellipse.apply(this, a); };
        const at = t => { sevenBay.seek(t); return new Promise(r => requestAnimationFrame(() => { texts = []; coins = 0; requestAnimationFrame(() => setTimeout(() => r({ texts, coins }))); })); };
        const tl = sevenBay.timeline(), rescue = tl.pauses[0], award = tl.events.find(e => e.type === 'award').t;
        const shown = await at(rescue.from + rescue.dur / 2), hit = await at(award + 100), flying = await at(award + 700); return { shown: shown.texts, hit: hit.texts, coins: flying.coins };
      });
      is(`${name}: the rescue shows the extra chicks`, [got.shown.includes(extra), got.shown.includes('more chicks this round')], [true, true]);
      is(`${name}: the award is shown at the hit, then carried as coins`, [got.hit.includes(award), got.coins > 0], [true, true]); await p.close();
    };
    const paces = async () => {
      for (const round of ['recorded', 'test17']) for (const pace of ['recorded', 'reveal', 'travel']) {
        const p = await b.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message)); await p.goto(`${PAGE}?round=${round}`, { waitUntil: 'load' });
        const s = await p.evaluate(v => { const e = document.getElementById('pace'); e.value = v; e.dispatchEvent(new Event('change')); sevenBay.seek(sevenBay.end()); const q = sevenBay.state(); return [q.settlements, q.reloaded, sevenBay.points().length > 5]; }, pace);
        is(`${round} at ${pace} pace loads and ends where it should`, [s, errors], [[round === 'recorded' ? 0 : 1, true, true], []]); await p.close();
      }
    };
    const [rec, test] = await Promise.all([run('recorded'), run('test17'), painted('review', '?round=recorded', '+23', '+0.20'), painted('player', '', '+17', '+0.20'), paces()]), syn = ref.syntheticTest;
    is('recorded: ends during the reload, not settled', rec, { landed: syn.initialLanded, meter: 23, won: 20, debits: 1, settlements: 0, balance: '19.00', shown: '0.20' });
    is('+17: final board and money', test, { landed: syn.expectedLanded, meter: 49, won: 320, debits: 1, settlements: 1, balance: '22.20', shown: '3.20' });
  } finally { await b.close(); }
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
