"""Independent check of final7.py: plays whole purchases at random with sim7.py and shares no code with the exact engine."""
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from sim7 import play

M = json.loads((Path(__file__).parent / 'model.json').read_text())
Q, EXTRAS = np.array(M['chickPercent']) / 100, {int(n): p / 100 for n, p in M['rescuePercent'].items()}


def rounds(rng, n, start):
    pay, meter, which = np.zeros(n), np.zeros(n, int), rng.choice(len(M['boards']), n, p=[b['percent'] / 100 for b in M['boards']])
    for i, b in enumerate(M['boards']):
        here = which == i
        for flip in (False, True):                                  # half of them mirrored
            some = np.flatnonzero(here)[flip::2]
            targets, cages = (b['targets'][::-1], [6 - c for c in b['cages']]) if flip else (b['targets'], b['cages'])
            pay[some], meter[some], _, _ = play(rng, len(some), Q, targets, M['bearTenths'], cages, EXTRAS, start)
    return pay / 10, meter


def part(seed):
    rng, n = np.random.default_rng(seed), 500_000
    bet, meter = rounds(rng, n, M['start'])
    chick, _ = rounds(rng, n, M['boostedStart'])
    spins = sum(rounds(rng, n, M['boostedStart'])[0] for _ in range(M['freeSpins']))
    head = bet + spins * (meter + M['headStartMeter'] >= M['meterGoal'])
    return [(x.sum(), (x ** 2).sum(), n) for x in (bet, chick, head, spins)]


if __name__ == '__main__':
    with ProcessPoolExecutor(8) as pool:
        got = np.array(list(pool.map(part, range(40)))).sum(0)
    for name, price, (total, squares, n) in zip(['Ordinary bet', 'Chick Boost', 'Head Start', 'Flock Attack'], [1, *M['prices'].values()], got):
        avg = total / n
        print(f"{name:13s} {int(n):,} simulated: RTP {avg / price * 100:.3f}% +- {((squares / n - avg ** 2) / n) ** .5 / price * 100:.3f}")
