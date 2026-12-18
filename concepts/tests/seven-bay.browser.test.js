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
      is(`${round}: seeking to the end shows the same as playing`, await read(), played); is(`${round}: no page errors`, errors, []); await p.close(); return played;
    };
    const [rec, test] = await Promise.all([run('recorded'), run('test17')]), syn = ref.syntheticTest;
    is('recorded: ends during the reload, not settled', rec, { landed: syn.initialLanded, meter: 23, won: 20, debits: 1, settlements: 0, balance: '19.00', shown: '0.20' });
    is('+17: final board and money', test, { landed: syn.expectedLanded, meter: 49, won: 320, debits: 1, settlements: 1, balance: '22.20', shown: '3.20' });
  } finally { await b.close(); }
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
