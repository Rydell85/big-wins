"""Exact marginal tail probabilities P(N_i >= t) for each pit, N_i ~ Binomial(100, q_i)."""
from fractions import Fraction
from math import comb
N=100; ROWS=8
Q=[Fraction(comb(ROWS,k),2**ROWS) for k in range(ROWS+1)]
def tail(q,t,n=N):
    return sum(Fraction(comb(n,k))*q**k*(1-q)**(n-k) for k in range(t,n+1))
if __name__=="__main__":
    for k in range(5):
        q=Q[k]; print(f"pit {k} q={q} mean={float(N*q):.3f} sd={float((N*q*(1-q)))**.5:.3f}")
        lo=max(1,int(N*q-2*float(N*q*(1-q))**.5)); hi=int(N*q+4.5*float(N*q*(1-q))**.5)+2
        print("  "+"  ".join(f"t={t}:{float(tail(q,t)):.3g}" for t in range(lo,hi)))
