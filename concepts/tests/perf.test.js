// Browser test for the Flock Drop prototype. Run from the repo root:  node concepts/tests/perf.test.js
// Needs Playwright with Chromium (npm i playwright && npx playwright install chromium).
const path = require('path'), fs = require('fs');
const PAGE = 'file://' + path.resolve(__dirname, '../prototype/index.html');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL, args: ['--mute-audio'] });
  for (const rate of [1, 4, 6]) {
    const ctx = await b.newContext({ ...devices['Pixel 5'] }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await p.goto(PAGE); await p.waitForTimeout(800);
    await p.evaluate(() => { window.__ft = []; let last = performance.now(); (function f(n) { window.__ft.push(n - last); last = n; requestAnimationFrame(f); })(performance.now()); flockDrop.seed(9); });
    await p.tap('#bet', { force: true }); await p.waitForTimeout(600); await p.evaluate(() => { window.__ft = []; });
    await p.waitForTimeout(3600); const sc1 = await p.evaluate(() => flockDrop.drawScale()); await p.waitForFunction(() => !flockDrop.S.round); await p.evaluate(() => { window.__ft = []; }); await p.tap('#bet', { force: true }); await p.waitForTimeout(600); await p.evaluate(() => { window.__ft = []; }); await p.waitForTimeout(3600); console.log('draw scale after round 1:', sc1, 'figures below are round 2');
    const r = await p.evaluate(() => { const a = window.__ft.slice().sort((x, y) => x - y); const avg = a.reduce((s, v) => s + v, 0) / a.length; return { frames: a.length, avgMs: +avg.toFixed(1), p95: +a[Math.floor(a.length * 0.95)].toFixed(1), worst: +a[a.length - 1].toFixed(1), fps: +(1000 / avg).toFixed(0) }; });
    console.log('CPU slowdown x' + rate, JSON.stringify(r), 'viewport', JSON.stringify(p.viewportSize()), 'errors', errs.length);
    if (rate === 1) { await p.waitForTimeout(600); await p.screenshot({ path: path.join(OUT, 'phone.png') }); }
    await ctx.close();
  }
  await b.close();
})();
