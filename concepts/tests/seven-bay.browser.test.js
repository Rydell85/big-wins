// The seven-bay page in a browser: plays both rounds untouched and takes a screenshot at every checkpoint.
// Run from the repo root:  node concepts/tests/seven-bay.browser.test.js   (needs Playwright, see AGENTS.md; set CHANNEL=chrome to use an installed Chrome)
// Exits with code 1 when a check fails. Screenshots go to concepts/tests/out/.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), ref = require('./round-flow-reference.json');
const PAGE = 'file://' + path.resolve(__dirname, '../prototype-seven/index.html').replace(/\\/g, '/'), OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
let failed = 0; const is = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` got ${JSON.stringify(got)} want ${JSON.stringify(want)}`}`); };
// A pause and a payout can both occur in state while nothing reaches the canvas.
// Inspect actual drawing commands during a paused frame in the two review replays and player mode.
async function visibleCues() {
  const ctx = document.getElementById('c').getContext('2d');
  const fillText = ctx.fillText, ellipse = ctx.ellipse;
  const labels = [];
  let coins = 0;
  ctx.fillText = function (label, ...args) {
    if (this.globalAlpha > 0) labels.push(String(label));
    return fillText.call(this, label, ...args);
  };
  ctx.ellipse = function (...args) {
    if (this.fillStyle === '#ffc83a' && this.globalAlpha > 0) coins++;
    return ellipse.apply(this, args);
  };
  const frame = async ms => {
    labels.length = 0;
    coins = 0;
    sevenBay.seek(ms);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  };
  try {
    const events = sevenBay.timeline().events;
    const rescue = events.find(e => e.type === 'rescue');
    const award = events.find(e => e.type === 'award' && e.kind === 'bear');
    await frame(rescue.t + rescue.dur / 2);
    const rescueShown = labels.includes('+' + rescue.extra);
    await frame(award.t + 25);
    const amountShown = labels.includes('+' + (award.cents / 100).toFixed(2));
    await frame(award.t + 600);
    return { rescueShown, amountShown, coinsShown: coins > 0 };
  } finally {
    ctx.fillText = fillText;
    ctx.ellipse = ellipse;
  }
}

const expectedCues = { rescueShown: true, amountShown: true, coinsShown: true };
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
      const sink = await p.evaluate(() => { const ys = [sunk(25, 9), ...[1850, 4095, 6250].map(t => sevenBay.shelf(1, t))],   // nine at rest: at 1.30 s the ninth has only just landed
        end = sevenBay.end(), worst = []; for (let b = 0; b < 7; b++) for (let t = 0, last = 0; t <= end; t += 16) { const y = sevenBay.shelf(b, t); if (y < last - 1e-9 || y > 483) worst.push([b, t, y]); last = y; } return [ys, worst.length]; });
      is(`${round}: the bay 2 shelf sinks as in the recording and holds through the rescue`, [near(sink[0][0], 428, 1.5), near(sink[0][1], 441, 1.5), near(sink[0][2], sink[0][1], 0.01), near(sink[0][3], 457, 1.5)], [true, true, true, true]);
      is(`${round}: no shelf ever rises or reaches its bear`, sink[1], 0);
      is(`${round}: seeking to the end shows the same as playing`, await read(), played);
      is(`${round}: rescue, award and coins drawn`, await p.evaluate(visibleCues), expectedCues);
      is(`${round}: no page errors`, errors, []); await p.close(); return played;
    };
    // the pictures: all loaded, and the same spread-wing chick used for the rescue and the bounce, one at a time
    const art = async url => {
      const p = await b.newPage({ viewport: { width: 368, height: 656 } }), missing = []; p.on('requestfailed', r => missing.push(r.url())); await p.goto(PAGE + url, { waitUntil: 'load' });
      const got = await p.evaluate(async () => {
        const C = CanvasRenderingContext2D.prototype, drawImage = C.drawImage; let used = []; C.drawImage = function (i, ...a) { used.push([i.src.split('/').pop(), a[0]]); return drawImage.call(this, i, ...a); };
        const at = async t => { sevenBay.seek(t); await new Promise(r => requestAnimationFrame(() => { used = []; requestAnimationFrame(() => setTimeout(r)); })); return used; };
        const tl = sevenBay.timeline(), rescue = tl.pauses[0], birds = u => u.filter(d => d[0] === 'spread.png').length / 3, names = u => ['barrel.png', 'pipe.png', 'machine.jpg'].filter(n => u.some(d => d[0] === n)).length;
        const before = await at(rescue.from - 50), n = names(before), idle = birds(before), shown = birds(await at(rescue.from + rescue.dur / 2)), bounce = birds(await at(tl.events.find(e => e.type === 'award').t + 230));
        C.drawImage = drawImage; return { loaded: [wings, barrel, pipe, machine, bears].every(ready) && bears.naturalWidth === 720, n, idle, shown, bounce };
      });
      is(`pictures ${url || 'player'}: loaded, cannon and machine drawn, one spread-wing chick in the rescue and in the bounce`, [got, missing], [{ loaded: true, n: 3, idle: 0, shown: 1, bounce: 1 }, []]); await p.close();
    };
    const paces = async () => {
      for (const round of ['recorded', 'test17']) for (const pace of ['recorded', 'reveal', 'travel']) {
        const p = await b.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message)); await p.goto(`${PAGE}?round=${round}`, { waitUntil: 'load' });
        const s = await p.evaluate(v => { const e = document.getElementById('pace'); e.value = v; e.dispatchEvent(new Event('change')); sevenBay.seek(sevenBay.end()); const q = sevenBay.state(); return [q.settlements, q.reloaded, sevenBay.points().length > 5]; }, pace);
        is(`${round} at ${pace} pace loads and ends where it should`, [s, errors], [[round === 'recorded' ? 0 : 1, true, true], []]); await p.close();
      }
    };
    const player = await b.newPage({ viewport: { width: 368, height: 656 } });
    await player.goto(PAGE, { waitUntil: 'load' });
    await player.click('#p-bet');
    is('player: rescue, award and coins drawn', await player.evaluate(visibleCues), expectedCues);
    await player.close();
    const [rec, test] = await Promise.all([run('recorded'), run('test17'), paces(), art(''), art('?round=recorded')]), syn = ref.syntheticTest;
    is('recorded: ends during the reload, not settled', rec, { landed: syn.initialLanded, meter: 23, won: 20, debits: 1, settlements: 0, balance: '19.00', shown: '0.20' });
    is('+17: final board and money', test, { landed: syn.expectedLanded, meter: 49, won: 320, debits: 1, settlements: 1, balance: '22.20', shown: '3.20' });
  } finally { await b.close(); }
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
