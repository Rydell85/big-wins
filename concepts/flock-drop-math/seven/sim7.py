"""Plays seven-bay rounds at random, to check engine7.py. It shares no code with it."""
import numpy as np


def play(rng, rounds, q, targets, bears, cages, extras, start):
    """Payout in tenths, chicks in opened bays, opened bays and chicks fired, for each of `rounds` rounds."""
    targets, bears = np.array(targets), np.array(bears)
    caged = np.zeros(len(q), bool)
    caged[list(cages)] = True
    sizes, odds = np.array(list(extras)), np.array(list(extras.values()))
    counts = rng.multinomial(start, q, size=rounds)
    rescued = np.zeros(counts.shape, bool)
    while True:
        fresh = (counts >= targets) & caged & ~rescued
        if not fresh.any():
            break
        rescued |= fresh
        more = np.where(fresh, rng.choice(sizes, size=counts.shape, p=odds), 0).sum(1)
        counts = counts + rng.multinomial(more, q)
    opened = counts >= targets
    return (opened * bears).sum(1), (counts * opened).sum(1), opened, counts.sum(1)
