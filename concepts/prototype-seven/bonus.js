/* Buy Bonus. These are fixed seven-bay demonstrations, with no draw or RTP.
   Price and order are fixed before the first frame. The stake still determines each bear award. */
'use strict';
(function (root) {
const offers = {
  chick:  { name: 'Chick Boost', spins: '', group: 'boosts', factor: 3, description: 'Start each base round with 120 chicks instead of 100.' },
  head:   { name: 'Head Start', spins: 'Free spins at 80', group: 'boosts', factor: 3, description: 'Start each base round at 45 on the Bonus Meter. Reach 80 for 4 free spins.' },
  attack: { name: 'Flock Attack', spins: '4 free spins', group: 'bonuses', factor: 100, description: 'Go straight to 4 free spins. Each starts with 120 chicks and a rescue brings 23 more.' },
};
const price = (id, stake) => (id ? offers[id].factor : 1) * stake;

// Extra destinations are zero-based. The longer rescue uses the +23 count in the recorded example.
// Each spin has its own six extra landings. The existing shelf targets and bear values stay the same.
const extraFlock = [0,1,2,3,4,5,6, 0,1,2,4,5,6, 0,1,2,3,4,5,6];
const endings = [[0,2,2,1,3,4], [4,4,4,4,2,4], [2,3,2,3,2,1], [4,0,4,4,4,4]];
function sequence(R, id, stake) {
  const base = R.ROUNDS.test17, cost = price(id, stake), rounds = [];
  if (!id) return [R.buildTimeline({ ...base, stake })];
  const [first, reload] = base.waves, flock = { bays: first.bays.concat(extraFlock) };
  if (id !== 'attack') {
    const head = id === 'head';
    rounds.push(R.buildTimeline({ ...base, stake, debit: cost, meterStart: head ? 45 : 0,
      waves: [head ? first : flock, reload] }));
  }
  const spins = rounds.length ? R.stateAt(rounds[0], Infinity).freeSpins : endings.length;
  for (let i = 0; i < spins; i++) {
    const reserve = reload.bays.concat(endings[i % endings.length]);
    rounds.push(R.buildTimeline({ ...base, stake, debit: rounds.length ? 0 : cost, freeSpin: true,
      rescues: { 3: { extra: reserve.length } }, waves: [flock, { bays: reserve }] }));
  }
  // what the whole purchase cost and has returned before each round, so a bought bonus is judged as one
  let before = 0; rounds.forEach((tl, i) => { tl.round.session = { cost, before, last: i === rounds.length - 1 }; before += R.stateAt(tl, Infinity).won; });
  return rounds;
}
const api = { offers, price, sequence };
if (typeof module !== 'undefined') module.exports = api; else root.FlockBonus = api;
})(this);
