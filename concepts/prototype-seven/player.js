/* Flock Drop, seven bays: the player's betting row. Stake opens a sheet of amounts, Bet shows the price of the next
   tap, Autoplay opens a setup sheet. All rounds are fixed replays. Play money only. */
'use strict';
(() => {
if (window.sevenBay.review) return;
const B = window.FlockBonus, G = window.sevenBay, $ = id => document.getElementById(id), money = c => (c / 100).toFixed(2);
const STAKES = [10, 20, 50, 100, 200, 500], ROUNDS = [10, 25, 50, 100], GUARD_MS = 350, AUTO_GAP_MS = 700;
const P = { balance: 2000, stakeIx: 0, last: null, rounds: 0, auto: 0, stopping: false, plan: 10, guard: 0, note: '', offer: null };   // auto: paid rounds still to start
const stake = () => STAKES[P.stakeIx], busy = () => session !== null, guarded = () => performance.now() < P.guard, sheet = () => $('sheet').classList.contains('open');
let playing = 0, timer = 0, session = null;
const cost = () => B.price(P.offer, stake());
const available = () => !guarded() && !busy() && !autoOn && !sheet() && !$('bonus').open;

// ---------- paid rounds ----------
function startRound() {
  if (busy() || P.balance < cost() || (autoOn && P.offer)) return false;
  const rounds = B.sequence(window.FlockRound, P.offer, stake());
  session = { rounds, index: 0, total: 0, between: false };
  playing = cost(); P.balance -= playing; P.rounds++; P.note = '';
  playNext(); return true;
}
function playNext() {
  session.between = false;
  G.play(stake(), finish, session.rounds[session.index]);
}
function finish(won) {
  session.total += won;
  if (++session.index < session.rounds.length) {
    // Stay locked while the next free spin is announced. No further debit or paid autoplay.
    session.between = true; sync(); setTimeout(playNext, 1100); return;
  }
  P.balance += session.total; P.last = session.total; session = null;
  if (P.offer === 'attack') P.offer = null;
  P.guard = performance.now() + GUARD_MS;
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
  open(`<h2>Stake</h2>${P.offer ? '<p>' + B.offers[P.offer].name + ' costs ' + B.offers[P.offer].factor + '× your stake. Check the total on Bet.</p>' : ''}<div class="grid">${STAKES.map((c, i) => `<button data-stake="${i}" aria-pressed="${i === P.stakeIx}">${money(c)}</button>`).join('')}</div><button data-close>Close</button>`);
}
function autoSheet() {
  const short = P.balance < stake();
  open(`<h2>Autoplay</h2><div class="grid four">${ROUNDS.map(n => `<button data-plan="${n}" aria-pressed="${n === P.plan}">${n}</button>`).join('')}</div>
    <p>${P.plan} paid rounds at ${money(stake())} each.<br><b>Total stake ${money(P.plan * stake())}</b>. It stops earlier if the balance runs short.</p>
    ${short ? `<p>The bet is ${money(stake())} and the balance is ${money(P.balance)}. Choose a lower stake.</p>` : ''}
    <button class="go" data-go ${short ? 'disabled' : ''}>Start ${P.plan} rounds</button><button data-close>Close</button>`);
}
function menuSheet() {
  open(`<h2>Flock Drop</h2><p>A regular bet fires 100 chicks at seven shelves. Break a shelf to collect the bear’s multiplier on your base stake. A freed chick brings more chicks in the same round, at no extra cost.</p>
    <p>Play money only. Each option plays a fixed example. Buy Bonus lets you select one option. Tap Bet separately to pay the price shown.</p><button data-sound>Sound: ${soundOn ? 'on' : 'off'}</button><a href="?view=review">Review tools</a><button data-close>Close</button>`);
}
let soundOn = G.sfx.on();
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (e.target === $('sheet') || (b && 'close' in b.dataset)) return close();
  if (!b) return;
  if (b.dataset.stake) { P.stakeIx = Number(b.dataset.stake); P.note = ''; close(); }                       // changes the price on Bet, nothing else
  else if (b.dataset.plan) { P.plan = Number(b.dataset.plan); autoSheet(); }
  else if ('sound' in b.dataset) { soundOn = G.sfx.toggle(); menuSheet(); }
  else if ('go' in b.dataset && !P.offer && sheet()) { close(); if (!busy() && P.balance >= stake()) { autoOn = true; P.auto = P.plan - 1; startRound(); sync(); } }
});

// ---------- the row ----------
const shop = window.mountBonus({
  stakes: STAKES, money, P,
  onClose() { P.guard = performance.now() + GUARD_MS; sync(); },
});
$('p-bonus').addEventListener('click', () => { if (available()) shop.open(); });
$('p-bet').addEventListener('click', () => { if (available()) startRound(); });
$('p-stake').addEventListener('click', () => { if (available()) stakeSheet(); });
$('p-auto').addEventListener('click', () => {
  if (autoOn) { if (busy()) { P.stopping = true; P.auto = 0; } else endAuto(); sync(); return; }
  if (available() && !P.offer) autoSheet();
});
$('menu').addEventListener('click', () => { if (available()) menuSheet(); });

const put = (id, html) => { const e = $(id); if (e.dataset.html !== html) { e.dataset.html = html; e.innerHTML = html; } };
function sync() {
  const phase = G.phase(), on = busy(), short = P.balance < cost(), offer = B.offers[P.offer];
  const free = on && session.rounds[session.index].round.freeSpin;
  const soFar = on && session.total + (session.between ? 0 : G.state().shown);
  put('bal', money(P.balance)); put('total-name', on ? 'ROUND SO FAR' : 'LAST RETURN');
  put('won', on ? money(soFar) : P.last === null ? '-' : money(P.last));
  put('p-stake', `Stake<small>${money(stake())}</small>`); $('p-stake').disabled = on || autoOn;
  const label = free ? 'Free spin' : phase === 'reloading' ? 'Reloading' : 'Playing';
  const detail = free ? `${session.index + (P.offer === 'attack' ? 1 : 0)} of 4` : money(playing);
  put('p-bet', on ? `${label}<small>${detail}</small>` : `Bet<small>${money(cost())}</small>`);
  $('p-bet').disabled = on || autoOn || short;
  put('p-auto', !autoOn ? 'Autoplay' : P.stopping ? 'Stopping<small>last round</small>' : `Stop<small>${P.auto} left</small>`);
  $('p-auto').disabled = autoOn ? P.stopping : on || short || !!offer; $('p-auto').classList.toggle('stop', autoOn && !P.stopping);
  $('p-bonus').hidden = on || autoOn; $('menu').disabled = on || autoOn;
  put('bonus-label', offer ? offer.name + ' · Edit' : 'Buy Bonus');
  $('p-bonus').classList.toggle('active', !!offer);
  const result = P.last > playing ? `Win ${money(P.last)}` : P.last > 0 ? `Returned ${money(P.last)}` : 'Nothing returned this time.';
  let msg = P.note || (P.last === null ? 'One bet, 100 chicks. Fill a shelf and it breaks.' : result);
  if (short && !autoOn && !P.note) msg = `Balance ${money(P.balance)} is below the bet. Lower the stake.`;
  if (on) {
    msg = offer ? offer.name : '';
    if (free) msg = session.between ? (session.index === 1 && P.offer === 'head' ? '4 free spins unlocked' : 'Next free spin') : 'Flock Attack · 120 chicks';
  }
  put('msg', msg);
}
window.flockPlayer = { P, sync, autoOn: () => autoOn, GUARD_MS };
sync();
if (new URLSearchParams(location.search).get('bonus') === '1') shop.open();
})();
