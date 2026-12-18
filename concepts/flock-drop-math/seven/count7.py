"""Checks engine7.py on small games by walking through every possible order of chicks, with exact fractions."""
from fractions import Fraction as F
from engine7 import joint


def count(q, targets, bears, cages, extras, start):
    out = {}

    def walk(counts, left, waiting, used, p):
        if not left:
            if waiting:                                             # the cannon is empty: the reserve goes in
                return walk(counts, waiting, 0, used, p)
            opened = [c >= t for c, t in zip(counts, targets)]
            key = sum(b for b, o in zip(bears, opened) if o), sum(c for c, o in zip(counts, opened) if o)
            out[key] = out.get(key, 0) + p
            return
        for b, chance in enumerate(q):
            now = counts[:b] + (counts[b] + 1,) + counts[b + 1:]
            if b in cages and b not in used and now[b] >= targets[b]:
                for n, w in extras.items():
                    walk(now, left - 1, waiting + n, used | {b}, p * chance * w)
            else:
                walk(now, left - 1, waiting, used, p * chance)
    walk((0,) * len(q), start, 0, frozenset(), F(1))
    return out


if __name__ == '__main__':
    q, worst = [F(1, 10), F(2, 10), F(4, 10), F(3, 10)], 0
    for targets, cages, extras, start in [((1, 2, 3, 2), (), {0: F(1)}, 6), ((2, 2, 3, 4), (2,), {1: F(1, 3), 3: F(2, 3)}, 5), ((1, 2, 3, 2), (1, 3), {1: F(1, 4), 2: F(3, 4)}, 4), ((2, 1, 4, 3), (0, 1), {0: F(1, 2), 2: F(1, 2)}, 5), ((1, 2, 3, 2), (0, 1, 3), {1: F(1, 2), 2: F(1, 2)}, 3)]:
        bears = (100, 30, 2, 10)
        real, fast = count(q, targets, bears, cages, extras, start), joint([float(x) for x in q], targets, bears, cages, {n: float(p) for n, p in extras.items()}, start)
        gap = max(max(abs(float(p) - fast[pay][m]) for (pay, m), p in real.items()), max(abs(p - float(real.get((pay, m), 0))) for pay, a in fast.items() for m, p in enumerate(a)))
        worst = max(worst, gap)
        print(f"targets {targets} cages {cages} start {start}: {len(real)} outcomes, total {sum(real.values())}, largest difference {gap:.1e}")
    assert worst < 1e-12
