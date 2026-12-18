// Sound of the seven-bay replay: what is heard when, that it loads and stops as it should, and that the mix never clips.
// Run from the repo root:  CHANNEL=chrome node concepts/tests/seven-bay.sound.test.js   Writes the round as out/seven-bay-round.wav. Exits 1 on a failure.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), R = require('../prototype-seven/round.js'), F = require('../prototype-seven/sound.js');
const PAGE = 'file://' + path.resolve(__dirname, '../prototype-seven/index.html').replace(/\\/g, '/'), OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
let failed = 0; const is = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` got ${JSON.stringify(got)} want ${JSON.stringify(want)}`}`); };
const line = (over = {}) => R.buildTimeline(Object.assign({}, R.ROUNDS.test17, over)), list = F.score(line(), R), times = n => list.filter(c => c.name === n).map(c => c.t), at = (tl, type) => tl.events.filter(e => e.type === type).map(e => e.t);
global.window = {}; require('../prototype-seven/sound-fx.js'); require('../prototype-seven/sound-music.js'); const { cuts } = global.window.FLOCK_FX, loop = global.window.FLOCK_MUSIC;
is('every sound used is in the file', [...new Set(list.map(c => c.name))].filter(n => !cuts[n]), []);
is('each bear hit thumps at the moment of its award', times('bonk'), at(line(), 'award'));
is('each shelf cracks once', times('crack').length, at(line(), 'open').length);
const pops = times('pop'); is('shots are thinned out, not a machine gun', [pops.length < 60, pops.every((t, i) => !i || t - pops[i - 1] >= 62)], [true, true]);
is('a round that returns more than it cost gets the jingle', [times('win').length, times('laugh').length], [1, 0]);
const poor = F.score(line({ bears: [100, 5, 10, 2, 10, 30, 100] }), R), even = F.score(line({ bears: [100, 8, 10, 2, 10, 30, 100] }), R), got = l => [l.filter(c => c.name === 'win').length, l.filter(c => c.name === 'laugh').length];
is('a round that returns less than the stake, or just the stake, does not', [got(poor), got(even)], [[0, 1], [0, 1]]);
is('the same round sounds the same twice', F.score(line(), R), list);
const beats = (loop.to - loop.from) * 110 / 60; is('the music loops on whole bars', Math.abs(beats / 4 - Math.round(beats / 4)) < 0.02, true);
(async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL, args: ['--mute-audio'] });
  try {
    const open = async url => { const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(), seen = [], errors = []; p.on('request', r => seen.push(r.url().split('/').pop())); p.on('pageerror', e => errors.push(e.message)); await p.goto(PAGE + url, { waitUntil: 'load' }); return { p, seen, errors }; };
    const play = async () => {
      const { p, seen, errors } = await open(''); is('player: silent before the first tap', await p.evaluate(() => [sevenBay.sfx.on(), sevenBay.sfx.context() === null]), [true, true]);
      await p.click('#p-bet'); await p.waitForFunction(() => sevenBay.sfx.ready() && sevenBay.sfx.context().state === 'running'); await p.waitForFunction(() => sevenBay.state().settlements === 1, null, { timeout: 30000 });
      is('player: sound runs through a round', [seen.includes('sound-fx.js'), seen.includes('sound-music.js'), await p.evaluate(() => sevenBay.sfx.failed())], [true, true, false]);
      await p.evaluate(() => sevenBay.sfx.toggle()); await p.waitForFunction(() => sevenBay.sfx.context().state === 'suspended'); await p.reload({ waitUntil: 'load' }); seen.length = 0;
      await p.click('#p-bet'); await p.waitForFunction(() => sevenBay.wall() > 600); is('player: off stays off after a reload and fetches nothing', [await p.evaluate(() => [sevenBay.sfx.on(), sevenBay.sfx.context()]), seen.filter(u => /sound-/.test(u))], [[false, null], []]); is('player: no page errors', errors, []);
    };
    const review = async () => { const { p, seen } = await open('?view=review'); is('review: off until asked for', [await p.evaluate(() => sevenBay.sfx.on()), seen.filter(u => /sound-/.test(u))], [false, []]); };
    const mix = async () => {                              // the same desk and the same list, recorded instead of played
      const { p } = await open(''); await p.addScriptTag({ path: path.resolve(__dirname, '../prototype-seven/sound-music.js') }); await p.waitForFunction(() => window.FLOCK_FX);
      const r = await p.evaluate(async () => {
        const tl = sevenBay.timeline(), sr = 44100, oc = new OfflineAudioContext(1, Math.ceil((tl.end / 1000 + 2) * sr), sr), d = FlockSound.desk(oc, await FlockSound.decode(oc, FLOCK_FX), 1e9); d.music(await FlockSound.decode(oc, FLOCK_MUSIC), 0);
        const list = FlockSound.score(tl, FlockRound); let used = 0; for (const t of new Set(list.map(c => c.t))) used = Math.max(used, list.filter(c => c.t <= t && c.t + FLOCK_FX.cuts[c.name][1] * 1000 / c.rate > t).length);
        for (const c of list) d.play(c, c.t / 1000); for (const q of tl.pauses) d.duck(q.from / 1000, q.dur / 1000);
        const x = (await oc.startRendering()).getChannelData(0); let peak = 0; const pcm = new Int16Array(x.length); for (let i = 0; i < x.length; i++) { peak = Math.max(peak, Math.abs(x[i])); pcm[i] = Math.max(-1, Math.min(1, x[i])) * 32767; }
        const u = new Uint8Array(pcm.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { peak, used, data: btoa(s) };
      });
      const pcm = Buffer.from(r.data, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); fs.writeFileSync(path.join(OUT, 'seven-bay-round.wav'), Buffer.concat([h, pcm]));
      console.log(`     peak ${r.peak.toFixed(2)}, at most ${r.used} sounds at once`); is('mix: a whole round stays below clipping and is not silent', [r.peak < 0.98, r.peak > 0.2, r.used <= 20], [true, true, true]);
    };
    await Promise.all([play(), review(), mix()]);
  } finally { await b.close(); } process.exitCode = failed ? 1 : 0;
})();
