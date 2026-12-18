"""Exact figures for the proposed seven-bay maths in model.json. Run from anywhere: python3 final7.py   (needs numpy)"""
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from engine7 import convolve, joint, mean, mix, payouts, reaches

M = json.loads((Path(__file__).parent / 'model.json').read_text())
Q, BEARS = [p / 100 for p in M['chickPercent']], M['bearTenths']
EXTRAS = {int(n): p / 100 for n, p in M['rescuePercent'].items()}


def board(job):
    b, start = job
    return joint(Q, b['targets'], BEARS, b['cages'], EXTRAS, start)


def chance(d, low, high=10 ** 9):
    return sum(p for pay, p in d.items() if low <= pay < high)


def once_in(p):
    return f'1 in {1 / p:,.0f}' if p else 'never'


def line(name, d, price):
    cost = round(price * 10)
    print(f"{name:34s} price {price:5.1f}x  RTP {mean(d) / price * 100:7.3f}%  above price {chance(d, cost + 1) * 100:5.1f}%  under half {chance(d, 0, cost / 2) * 100:5.1f}%  nothing {d.get(0, 0) * 100:6.3f}%  5x the price: {once_in(chance(d, cost * 5))}")


if __name__ == '__main__':
    assert sum(M['chickPercent']) == sum(M['rescuePercent'].values()) == sum(b['percent'] for b in M['boards']) == 100
    jobs = [(b, s) for s in (M['start'], M['boostedStart']) for b in M['boards']]
    with ProcessPoolExecutor(6) as pool:
        done = list(pool.map(board, jobs))
    n, weight = len(M['boards']), [b['percent'] / 100 for b in M['boards']]
    print('board by board: return of an ordinary bet, and of a 120-chick round in stakes')
    for b, a, f in zip(M['boards'], done[:n], done[n:]):
        print(f"  {b['percent']:3d}%  targets {b['targets']}  cages {[c + 1 for c in b['cages']]}  {mean(payouts(a)) * 100:7.2f}%  {mean(payouts(f)):.3f}x")
    base, flock = mix(list(zip(weight, done[:n]))), mix(list(zip(weight, done[n:])))
    d, f, P = payouts(base), payouts(flock), M['prices']
    print(f"\nordinary bet: RTP {mean(d) * 100:.3f}%  above bet {chance(d, 11) * 100:.1f}%  exactly the bet {chance(d, 10, 11) * 100:.1f}%  less than the bet {chance(d, 1, 10) * 100:.1f}%  nothing {d.get(0, 0) * 100:.1f}%")
    print('  ' + '  '.join(f"{x}x or more: {once_in(chance(d, x * 10))}" for x in (3, 5, 10, 13, 20)) + f"  top {sum(BEARS) / 10}x")
    print(f"120-chick round: {mean(f):.4f}x")
    spins = {0: 1.0}
    for _ in range(M['freeSpins']):
        spins = convolve(spins, f)
    need, head = M['meterGoal'] - M['headStartMeter'], {}
    for pay, a in base.items():
        low, high = float(a[:need].sum()), float(a[need:].sum())
        head[pay] = head.get(pay, 0) + low
        for x, p in spins.items():
            head[pay + x] = head.get(pay + x, 0) + high * p
    print(f"Head Start: {reaches(base, need) * 100:.2f}% reach {M['meterGoal']} from {M['headStartMeter']}\n")
    line('Chick Boost', f, P['chick'])
    line(f"Head Start from {M['headStartMeter']}", head, P['head'])
    line('Flock Attack', spins, P['attack'])
    line('Flock Attack, bears pay 8x as much', {x * 8: p for x, p in spins.items()}, P['attack'] * 8)
    print('\nthe prices in the prototype today, with these boards')
    line('Head Start at 3x', head, 3)
    line('Flock Attack at 100x', spins, 100)
