/* Flock Drop, seven bays: the sound. cues() turns the events of round.js into sounds and decides nothing else;
   it uses the event clock, so a round always sounds the same and can be checked without a speaker. */
'use strict';
(function (root) {
const wobble = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };   // 0-1, the same every time
const memory = () => ({ launch: -999, land: -999, creak: {}, shots: 0, cluck: -999 });
// one event in, a list of { name, at (ms after the event), vol, rate } out
function cues(e, s, tl, m) {
  const { stake, targets } = tl.round, out = [], add = (name, vol, rate = 1, at = 0) => out.push({ name, vol, rate, at });
  switch (e.type) {
    case 'launch':                                        // 100 shots in two seconds: not every one is heard
      m.shots++; if (e.t - m.launch < 62) break; m.launch = e.t; add('pop', 0.42, 0.88 + wobble(m.shots) * 0.34);
      if (e.t - m.cluck > 230) { m.cluck = e.t; add('cluck' + 'ABCD'[Math.floor(wobble(m.shots + 7) * 4)], 0.4, 0.95 + wobble(m.shots + 3) * 0.35, 40); } break;
    case 'land': {                                        // the fuller the shelf, the higher the note; the last three make the wood creak
      const n = s.landed[e.bay], need = targets[e.bay] - n;
      if (!s.open[e.bay] && need > 0 && need <= 3 && !m.creak[e.bay + '/' + need]) { m.creak[e.bay + '/' + need] = 1; add('creak', 0.9, 1.25 - need * 0.12); }
      if (e.t - m.land < 52) break; m.land = e.t; add('plop', s.open[e.bay] ? 0.28 : 0.42, 0.8 + 0.6 * Math.min(1, n / targets[e.bay])); break; }
    case 'open': add('crack', 1, 1, 85); break;           // the plank bows first, then splits
    case 'rescue': add('cage', 0.9); add('flap', 0.8, 1, 120); add('cheep', 1, 1, 700); add('flap', 0.45, 1.1, 1150); break;
    case 'reserve': add('cluckA', 0.6, 1.3); break;
    case 'award': {                                       // the hit: thump, grunt, then the bird springs off
      const big = e.cents >= 3 * stake; add('bonk', 1, big ? 0.85 : 1); add('grunt', big ? 1 : 0.8, big ? 0.88 : 1.08, 45); add('boing', 0.8, big ? 0.95 : 1.1, 75); break; }
    case 'cash': add('coin', 0.9); break;
    case 'reload': add('load', 1); break;
    case 'settle': {                                      // the jingle is for a real win only: never for getting back the price or less
      const q = tl.round.session || { cost: Math.max(s.staked, stake), before: 0, last: true };
      if (!q.last) { add('cheep', 0.9); add('flap', 0.5, 1, 250); } else if (q.before + s.won > q.cost) add('win', 1); else add('laugh', 0.6); break; }   // a chick calls the next free spin
  }
  return out;
}
function score(tl, R) { const s = R.newState(), m = memory(), list = []; R.advance(tl, s, Infinity, (e, now) => cues(e, now, tl, m).forEach(c => list.push(Object.assign(c, { t: e.t + c.at, from: e.type })))); return list; }
const MUSIC = 0.34, DUCK = 0.12, VOICES = 20;

// the desk: effects and music into one limiter. The same for the speakers and for a test recording
function desk(ac, fx, most = VOICES) {
  const out = ac.createDynamicsCompressor(), master = ac.createGain(), tune = ac.createGain(); let voices = 0;
  out.threshold.value = -9; out.knee.value = 6; out.ratio.value = 12; out.attack.value = 0.002; out.release.value = 0.12; out.connect(master); master.connect(ac.destination); master.gain.value = 0.9; tune.gain.value = MUSIC; tune.connect(out);
  return {
    play(c, when) { const cut = fx && fx.cuts[c.name]; if (!cut || voices >= most) return; const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = fx.buffer; src.playbackRate.value = c.rate; g.gain.value = c.vol; src.connect(g).connect(out); voices++; src.onended = () => voices--; src.start(when, cut[0], cut[1]); },
    music(l, when) { const src = ac.createBufferSource(); src.buffer = l.buffer; src.loop = true; src.loopStart = l.from; src.loopEnd = l.to; src.connect(tune); src.start(when, l.from); },
    duck(when, secs) { tune.gain.setTargetAtTime(DUCK, when, 0.08); tune.gain.setTargetAtTime(MUSIC, when + secs, 0.3); },
  };
}
async function decode(ac, pack) { const raw = atob(pack.data), bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i); return Object.assign({}, pack, { data: null, buffer: await ac.decodeAudioData(bytes.buffer) }); }

function player(startOn) {
  const KEY = 'flock-drop-sound'; let on = startOn, ac = null, d = null, m = memory(), failed = false;
  try { const saved = localStorage.getItem(KEY); if (startOn && saved) on = saved === 'on'; } catch (e) { /* private window: just not remembered */ }
  const script = src => new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = no; document.head.append(el); }), files = {};
  const need = (src, name) => files[src] || (files[src] = script(src).then(() => root[name]));
  const fetchFx = () => need('sound-fx.js', 'FLOCK_FX');
  async function boot() {                                 // needs a tap: browsers keep sound off until then
    ac = new (root.AudioContext || root.webkitAudioContext)();
    const fx = await decode(ac, await fetchFx()); d = desk(ac, fx);
    const loop = await decode(ac, await need('sound-music.js', 'FLOCK_MUSIC')); d.music(loop, ac.currentTime + 0.05);
  }
  const fail = () => { failed = true; };                  // the game goes on without sound
  if (on) addEventListener('load', () => fetchFx().catch(fail));
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (on) ac.resume(); });
  return {
    on: () => on, ready: () => !!d, failed: () => failed, context: () => ac,
    wake() { m = memory(); if (!on || failed) return; if (!ac) boot().catch(fail); else if (ac.state !== 'running') ac.resume(); },
    toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* see above */ } if (on) this.wake(); else if (ac) ac.suspend(); return on; },
    event(e, s, tl, stretch = 1) {                        // stretch: slow motion spreads the parts of a sound too
      const list = cues(e, s, tl, m); if (!on || !d || ac.state !== 'running') return; const now = ac.currentTime;
      for (const c of list) d.play(c, now + c.at * stretch / 1000); if (e.type === 'rescue') d.duck(now, e.dur * stretch / 1000);
    },
  };
}
const api = { cues, memory, score, desk, decode, player };
if (typeof module !== 'undefined') module.exports = api; else root.FlockSound = api;
})(typeof window === 'undefined' ? this : window);
