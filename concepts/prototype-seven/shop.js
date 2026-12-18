/* The dialog edits a draft. Only Activate or Turn off changes the betting row. Neither spends money. */
'use strict';
window.mountBonus = ({ stakes, money, P, onClose }) => {
  const B = window.FlockBonus, $ = id => document.getElementById(id), modal = $('bonus');
  const ids = Object.keys(B.offers), groups = ['all', 'boosts', 'bonuses'];
  const dollars = cents => '$' + money(cents);
  const pictures = {
    chick: '<i class="bird back"></i><i class="bird left"></i><i class="bird right"></i><i class="bird front"></i><strong>+20</strong>',
    head: '<i class="track"></i><i class="bird"></i><strong>45</strong>',
    attack: '<i class="rival"></i><i class="bird"></i><strong>VS</strong>',
  };
  const art = id => `<span aria-hidden="true" class="picture ${id}">${pictures[id]}</span>`;
  $('offers').innerHTML = ids.map(id => `<button id="offer-${id}" data-offer="${id}">
    ${art(id)}<span class="offer-title">${B.offers[id].name}</span><span class="offer-spins">${B.offers[id].spins}</span><span class="tag" id="price-${id}"></span></button>`).join('');
  $('bonus-picker').innerHTML = stakes.map((s, i) => `<option value="${i}">${dollars(s)}</option>`).join('');
  let selected, filter, index;
  const visible = id => filter === 'all' || B.offers[id].group === filter;

  function render() {
    const offer = B.offers[selected], stake = stakes[index], cost = B.price(selected, stake), short = cost > P.balance;
    modal.dataset.kind = offer.group;
    $('bonus-off').hidden = !P.offer;
    $('bonus-off').setAttribute('aria-label', P.offer ? 'Turn off ' + B.offers[P.offer].name : 'Turn off');
    for (const group of groups) modal.querySelector(`[data-filter="${group}"]`).setAttribute('aria-pressed', String(group === filter));
    for (const id of ids) {
      const card = $('offer-' + id);
      card.hidden = !visible(id);
      card.setAttribute('aria-pressed', String(id === selected));
      $('price-' + id).textContent = 'Cost ' + dollars(B.price(id, stake));
    }
    $('bonus-icon').innerHTML = art(selected);
    $('bonus-name').textContent = offer.name;
    $('bonus-description').textContent = offer.description;
    const period = selected === 'attack' ? 'once' : 'each round until turned off';
    $('bonus-terms').textContent = short ? 'Balance too low. Choose a lower stake.' :
      `Bet charges ${dollars(cost)} ${period}. Activate is free.`;
    $('bonus-balance').textContent = dollars(P.balance);
    $('bonus-cost').textContent = dollars(cost);
    $('bonus-stake').textContent = 'Stake ' + dollars(stake) + ' ▾';
    $('bonus-picker').value = String(index);
    $('bonus-less').disabled = index === 0;
    $('bonus-more').disabled = index === stakes.length - 1;
    $('bonus-activate').disabled = short;
  }
  function close() { modal.close(); onClose(); }
  modal.addEventListener('cancel', e => { e.preventDefault(); close(); });
  $('bonus-picker').addEventListener('change', e => { index = Number(e.target.value); render(); });
  modal.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!modal.open || !b || b.disabled) return;
    if (b.id === 'bonus-close') return close();
    if (b.id === 'bonus-off') {
      P.offer = null; P.note = 'Regular bet · 100 chicks'; return close();
    }
    if (b.id === 'bonus-activate') {
      if (B.price(selected, stakes[index]) > P.balance) return;
      P.offer = selected; P.stakeIx = index;
      P.note = selected === 'attack' ? 'Bet starts 4 free spins · One purchase' :
        (selected === 'head' ? 'Meter starts at 45' : '120 chicks') + ' · 3× cost until turned off';
      return close();
    }
    if (b.dataset.filter) { filter = b.dataset.filter; if (!visible(selected)) selected = ids.find(visible); }
    else if (b.dataset.offer) selected = b.dataset.offer;
    else if (b.id === 'bonus-less') index--;
    else if (b.id === 'bonus-more') index++;
    render();
  });
  return { open() {
    selected = P.offer || ids[0]; filter = 'all'; index = P.stakeIx;
    render(); modal.showModal();
  } };
};
