"""Exact engine for one seven-bay round: no simulation.

A round: `start` chicks land one by one, each in bay i with chance q[i], independently. A bay opens at targets[i] chicks
and pays bears[i] once. If an opened bay holds a cage, the rescued chick brings extra chicks, drawn from `extras`, into
the same round once the cannon is empty. Those can open more bays and more cages.

joint() returns {payout in tenths of the stake: array over the number of chicks in opened bays (the Bonus Meter)}.

Method. Bays with a cage are followed chick by chick, because they decide how many chicks the round has. The other bays
do not affect that number, so given how many chicks they share, their counts are plain multinomial.
"""
from itertools import product
from math import exp, lgamma, log
import numpy as np


def poisson(n, rate):
    return exp(n * log(rate) - rate - lgamma(n + 1))


def convolve(a, b):
    out = {}
    for x, p in a.items():
        for y, r in b.items():
            out[x + y] = out.get(x + y, 0.0) + p * r
    return out


def other_bays(q, targets, bears, bays, most):
    """{payout: R}, where R[r][k] is the chance of that payout with k chicks in closed bays, given r chicks in these bays."""
    rate, size = 150.0, sum(targets[b] - 1 for b in bays) + 1       # independent Poisson counts, conditioned on their sum, are multinomial
    table = {0: np.zeros((size, most + 1))}
    table[0][0, 0] = 1.0                                            # [chicks in closed bays][chicks in opened bays]
    for b in bays:
        w, new = [poisson(n, rate * q[b]) for n in range(most + 1)], {}
        for pay, a in table.items():
            closed, opened = new.setdefault(pay, np.zeros_like(a)), new.setdefault(pay + bears[b], np.zeros_like(a))
            for n in range(min(targets[b], most + 1)):
                closed[n:] += w[n] * a[:size - n]
            for n in range(targets[b], most + 1):
                opened[:, n:] += w[n] * a[:, :most + 1 - n]
        table = new
    share, out = sum(q[b] for b in bays), {}
    for pay, a in table.items():
        out[pay] = R = np.zeros((most + 1, size))
        for r in range(most + 1):
            k = np.arange(min(size, r + 1))
            R[r, k] = a[k, r - k] / poisson(r, rate * share)
    return out


def joint(q, targets, bears, cages, extras, start):
    assert abs(sum(q) - 1) < 1e-12 and abs(sum(extras.values()) - 1) < 1e-12
    cages = list(cages)
    rest = [b for b in range(len(q)) if b not in cages]
    most = start + len(cages) * max(extras, default=0)
    others, share = other_bays(q, targets, bears, rest, most), sum(q[b] for b in rest)
    out = {}

    def land(a):                                                    # one more chick
        new = a * share
        for i, b in enumerate(cages):
            t, old, to = targets[b], np.moveaxis(a, i, 0), np.moveaxis(new, i, 0)      # place t on this axis means open
            to[1:t] += q[b] * old[:t - 1]
            to[t][..., t:] += q[b] * old[t - 1][..., :-t]
            to[t][..., 1:] += q[b] * old[t][..., :-1]
        return new

    def settle(a, opened, total):
        paid = sum(bears[b] for b, o in zip(cages, opened) if o)
        for place in product(*[[targets[b]] if o else range(targets[b]) for b, o in zip(cages, opened)]):
            line = a[place]                                         # over the chicks in opened cage bays
            if not line.any():
                continue
            shut = sum(p for p, o in zip(place, opened) if not o)
            chicks = line[:total - shut + 1][::-1]                  # now over the chicks in the other bays
            for pay, R in others.items():
                k = chicks @ R[:len(chicks)]                        # over the chicks in other closed bays
                m = out.setdefault(paid + pay, np.zeros(most + 1))
                top = min(len(k), total - shut + 1)
                np.add.at(m, total - shut - np.arange(top), k[:top])

    def wave(a, count, used, total):
        for _ in range(count):
            a = land(a)
        for opened in product([False, True], repeat=len(cages)):
            if any(u and not o for u, o in zip(used, opened)):
                continue
            part, where = np.zeros_like(a), tuple(slice(targets[b], None) if o else slice(0, targets[b]) for b, o in zip(cages, opened))
            part[where] = a[where]
            if not part.any():
                continue
            fresh = sum(opened) - sum(used)
            if not fresh:
                settle(part, opened, total)
                continue
            more = {0: 1.0}
            for _ in range(fresh):
                more = convolve(more, extras)
            for n, p in more.items():
                wave(part * p, n, opened, total + n)

    begin = np.zeros([targets[b] + 1 for b in cages] + [most + 1])
    begin[(0,) * begin.ndim] = 1.0
    wave(begin, start, (False,) * len(cages), start)
    assert abs(sum(a.sum() for a in out.values()) - 1) < 1e-9, sum(a.sum() for a in out.values())
    return out


def mix(parts):
    """Average several joint() results, each with its weight."""
    out = {}
    for weight, part in parts:
        for pay, a in part.items():
            old = out.get(pay, np.zeros(0))
            size = max(len(old), len(a))
            out[pay] = np.pad(old, (0, size - len(old))) + weight * np.pad(a, (0, size - len(a)))
    return out


def payouts(j):
    return {pay: float(a.sum()) for pay, a in sorted(j.items()) if a.sum() > 0}


def mean(d):
    return sum(pay * p for pay, p in d.items()) / 10


def reaches(j, n):
    """Chance that at least n chicks end in opened bays."""
    return float(sum(a[n:].sum() for a in j.values()))
