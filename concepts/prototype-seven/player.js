/* Flock Drop, seven bays: the player's betting row. Stake opens a sheet of amounts, Bet shows the price of the next
   tap, Autoplay opens a setup sheet. Every bet plays the same +17 example: there is no draw yet. Play money only. */
'use strict';
(() => {
if (window.sevenBay.review) return;
const G = window.sevenBay, $ = id => document.getElementById(id), money = c => (c / 100).toFixed(2);
const STAKES = [10, 20, 50, 100, 200, 500], ROUNDS = [10, 25, 50, 100], GUARD_MS = 350, AUTO_GAP_MS = 700;
const P = { balance: 2000, stakeIx: 0, last: null, rounds: 0, auto: 0, stopping: false, plan: 10, guard: 0, note: '' };   // auto: paid rounds still to start
const stake = () => STAKES[P.stakeIx], busy = () => ['playing', 'reloading'].includes(G.phase()), guarded = () => performance.now() < P.guard, sheet = () => $('sheet').classList.contains('open');
let playing = 0, timer = 0;

// ---------- paid rounds ----------
function startRound() {                                    // the only place a stake leaves the balance
  if (busy() || P.balance < stake()) return false;
  playing = stake(); P.balance -= playing; P.rounds++; P.note = ''; G.play(playing, finish); return true;
}
function finish(won) {
  P.balance += won; P.last = won; P.guard = performance.now() + GUARD_MS;      // a late tap meant for this round must not start the next
  if (P.auto > 0 && !P.stopping) timer = setTimeout(nextAuto, AUTO_GAP_MS); else endAuto();
  sync();
}
function nextAuto() {
  if (P.balance < stake()) { endAuto(); P.note = `Autoplay stopped: balance ${money(P.balance)} is below the bet.`; sync(); return; }
  P.auto--; startRound();
}
function endAuto() { clearTimeout(timer); P.auto = 0; P.stopping = false; autoOn = false; }
let autoOn = false;

// ---------- sheets ----------
function open(html) { $('card').innerHTML = html; $('sheet').classList.add('open'); }
function close() { $('sheet').classList.remove('open'); P.guard = performance.now() + GUARD_MS; sync(); }   // the tap that closes a sheet must not reach the row below
function stakeSheet() {
  open(`<h2>Stake</h2><div class="grid">${STAKES.map((c, i) => `<button data-stake="${i}" aria-pressed="${i === P.stakeIx}">${money(c)}</button>`).join('')}</div><button data-close>Close</button>`);
}
function autoSheet() {
  const short = P.balance < stake();
  open(`<h2>Autoplay</h2><div class="grid four">${ROUNDS.map(n => `<button data-plan="${n}" aria-pressed="${n === P.plan}">${n}</button>`).join('')}</div>
    <p>${P.plan} paid rounds at ${money(stake())} each.<br><b>Total stake ${money(P.plan * stake())}</b>. It stops earlier if the balance runs short.</p>
    ${short ? `<p>The bet is ${money(stake())} and the balance is ${money(P.balance)}. Choose a lower stake.</p>` : ''}
    <button class="go" data-go ${short ? 'disabled' : ''}>Start ${P.plan} rounds</button><button data-close>Close</button>`);
}
function menuSheet() {
  open(`<h2>Flock Drop</h2><p>One bet fires 100 chicks at seven shelves. Fill a shelf and it breaks: the flock lands on the bear and you win its multiplier. A freed chick brings more chicks in the same round, at no extra cost.</p>
    <p>Prototype with play money. Every bet plays the same example round.</p><button data-sound>Sound: ${soundOn ? 'on' : 'off'}</button><a href="?view=review">Review tools</a><button data-close>Close</button>`);
}
let soundOn = G.sfx.on();
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (e.target === $('sheet') || (b && 'close' in b.dataset)) return close();
  if (!b) return;
  if (b.dataset.stake) { P.stakeIx = Number(b.dataset.stake); P.note = ''; close(); }                       // changes the price on Bet, nothing else
  else if (b.dataset.plan) { P.plan = Number(b.dataset.plan); autoSheet(); }
  else if ('sound' in b.dataset) { soundOn = G.sfx.toggle(); menuSheet(); }
  else if ('go' in b.dataset) { close(); if (!busy() && P.balance >= stake()) { autoOn = true; P.auto = P.plan - 1; startRound(); sync(); } }
});

// ---------- the row ----------
$('p-bet').addEventListener('click', () => { if (!guarded() && !autoOn && !sheet()) startRound(); });
$('p-stake').addEventListener('click', () => { if (!guarded() && !busy() && !autoOn) stakeSheet(); });
$('p-auto').addEventListener('click', () => {
  if (autoOn) { if (busy()) { P.stopping = true; P.auto = 0; } else endAuto(); sync(); return; }            // Stop works at any time, the guard included
  if (!guarded() && !busy()) autoSheet();
});
$('menu').addEventListener('click', menuSheet);

const put = (id, html) => { const e = $(id); if (e.dataset.html !== html) { e.dataset.html = html; e.innerHTML = html; } };
function sync() {
  const phase = G.phase(), on = busy(), short = P.balance < stake();
  put('bal', money(P.balance)); put('total-name', on ? 'ROUND SO FAR' : 'LAST RETURN'); if (!on) $('won').textContent = P.last === null ? '-' : money(P.last);
  put('p-stake', `Stake<small>${money(stake())}</small>`); $('p-stake').disabled = on || autoOn;
  put('p-bet', on ? `${phase === 'reloading' ? 'Reloading' : 'Playing'}<small>${money(playing)}</small>` : `Bet<small>${money(stake())}</small>`); $('p-bet').disabled = on || autoOn || short;
  put('p-auto', !autoOn ? 'Autoplay' : P.stopping ? 'Stopping<small>last round</small>' : `Stop<small>${P.auto} left</small>`);
  $('p-auto').disabled = autoOn ? P.stopping : on || short; $('p-auto').classList.toggle('stop', autoOn && !P.stopping);
  const result = P.last > playing ? `Win ${money(P.last)}` : P.last > 0 ? `Returned ${money(P.last)}` : 'Nothing returned this time.';
  $('msg').textContent = on ? '' : P.note || (short && !autoOn ? `Balance ${money(P.balance)} is below the bet. Lower the stake.` : P.last === null ? 'One bet, 100 chicks. Fill a shelf and it breaks.' : result);
}
window.flockPlayer = { P, sync, autoOn: () => autoOn, GUARD_MS };
sync();
})();
