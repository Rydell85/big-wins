// Buy Bonus in the seven-bay replay: prices, one payment per purchase, free spins, and no accidental purchase.
// Run from the repo root:  CHANNEL=chrome node concepts/tests/seven-bay.bonus.test.js   Exits 1 on a failure.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), R = require('../prototype-seven/round.js'), B = require('../prototype-seven/bonus.js'), F = require('../prototype-seven/sound.js');
const PAGE = 'file://' + path.resolve(__dirname, '../prototype-seven/index.html').replace(/\\/g, '/'), OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
let failed = 0; const is = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` got ${JSON.stringify(got)} want ${JSON.stringify(want)}`}`); };
const FACTOR = { chick: 3, head: 3, attack: 100 }, SPINS = { chick: 0, head: 4, attack: 4 }, money = c => (c / 100).toFixed(2), total = (id, stake) => B.sequence(R, id, stake).reduce((n, tl) => n + R.stateAt(tl, Infinity).won, 0);
for (const id of Object.keys(FACTOR)) for (const stake of [10, 20, 50, 100, 200, 500]) {
  const rounds = B.sequence(R, id, stake), ends = rounds.map(tl => R.stateAt(tl, Infinity)), sounds = rounds.map(tl => F.score(tl, R).filter(c => c.name === 'win').length);
  is(`${id} at ${money(stake)}: price, one payment, free spins, whole cents, jingle only for a profit`, [B.price(id, stake), ends.reduce((n, s) => n + s.staked, 0), ends.reduce((n, s) => n + s.debits, 0), rounds.filter(tl => tl.round.freeSpin).length, ends.every(s => Number.isInteger(s.won)), sounds],
    [FACTOR[id] * stake, FACTOR[id] * stake, 1, SPINS[id], true, rounds.map((_, i) => Number(i === rounds.length - 1 && total(id, stake) > FACTOR[id] * stake))]);
}
is('an ordinary bet has no free spins', B.sequence(R, null, 100).length, 1);
(async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL, args: ['--mute-audio'] });
  try {
    const open = async (width = 390, height = 844) => { const p = await b.newPage({ viewport: { width, height } }); p.on('pageerror', e => is('no page errors', e.message, '')); await p.goto(PAGE, { waitUntil: 'load' }); return p; };
    const read = p => p.evaluate(() => [flockPlayer.P.balance, flockPlayer.P.rounds, flockPlayer.P.offer]), choose = async (p, id) => { await p.click('#p-bonus'); await p.click('#offer-' + id); await p.click('#bonus-activate'); await p.waitForTimeout(400); };
    const buy = async id => {
      const p = await open(), won = total(id, 10), price = FACTOR[id] * 10; await choose(p, id); is(`${id}: choosing costs nothing and Bet shows the price`, [await read(p), (await p.innerText('#p-bet')).includes(money(price)), await p.isDisabled('#p-auto')], [[2000, 0, id], true, true]);
      await p.evaluate(() => sevenBay.rate(12)); await p.click('#p-bet'); const paid = await read(p);
      await p.evaluate(() => new Promise(done => {            // tapping all through the bonus, between its spins, at its end and 100 ms later
        const tap = () => ['p-bet', 'p-auto', 'p-bonus'].forEach(x => document.getElementById(x).click()), go = setInterval(() => { tap(); if (flockPlayer.P.last === null) return; clearInterval(go); setTimeout(() => { tap(); done(); }, 100); }, 15);
      }));
      is(`${id}: paid once, returned once, no second purchase from extra taps`, [paid, await read(p), await p.$eval('#bonus', e => e.open)], [[2000 - price, 1, id], [2000 - price + won, 1, id === 'attack' ? null : id], false]); await p.close();
    };
    const guards = async () => {
      const p = await open(); await p.evaluate(() => { flockPlayer.P.balance = 25; }); await p.click('#p-bonus'); is('a price above the balance cannot be activated', await p.isDisabled('#bonus-activate'), true);
      await p.click('#bonus-close'); is('closing the shop changes nothing', await read(p), [25, 0, null]); await p.close();
    };
    const looks = async (w, h) => { const p = await open(w, h); await p.click('#p-bonus'); await p.click('#offer-attack'); await p.screenshot({ path: path.join(OUT, `bonus-${w}.png`) });
      is(`${w}x${h}: the shop fits, and free spins are named`, await p.evaluate(() => { const a = document.getElementById('bonus-activate').getBoundingClientRect(); return [a.bottom <= innerHeight, document.documentElement.scrollWidth <= innerWidth, document.getElementById('offer-attack').innerText.toLowerCase().includes('4 free spins')]; }), [true, true, true]); await p.close(); };
    await Promise.all([buy('chick'), buy('head'), buy('attack'), guards(), looks(368, 656), looks(390, 844)]);
  } finally { await b.close(); } process.exitCode = failed ? 1 : 0;
})();
