"""Flock Drop exact engine.
100 independent drops on an 8-row peg board -> 9 pits, pit k has q_k = C(8,k)/256.
Joint counts are Multinomial(100; q). A lid breaks when N_k >= t_k and pays a_k (x bet).
exact_masks(): exact probability of every one of the 2^9 broken-lid patterns, by
sequential conditional binomials (N_0 ~ Bin(100,q0), N_1 | N_0 ~ Bin(100-N_0, q1/(1-q0)), ...).
"""
import numpy as np
from math import comb, lgamma, log, exp
N=100; ROWS=8; PITS=ROWS+1
Q=[comb(ROWS,k)/2**ROWS for k in range(PITS)]

def binpmf(n,p):
    out=np.zeros(N+1)
    if p>=1.0: out[n]=1.0; return out
    for k in range(n+1):
        out[k]=exp(lgamma(n+1)-lgamma(k+1)-lgamma(n-k+1)+k*log(p)+(n-k)*log(1-p)) if p>0 else float(k==0)
    return out

def exact_masks(thr):
    """returns array P[mask], bit k set = lid k broken."""
    A={0:np.zeros(N+1)}; A[0][N]=1.0     # A[mask][r] = prob, r chickens still unassigned
    rest=1.0
    for k in range(PITS):
        p=min(1.0,Q[k]/rest) if k<PITS-1 else 1.0
        lo=np.zeros((N+1,N+1)); hi=np.zeros((N+1,N+1))   # [r, r_new]
        for r in range(N+1):
            pm=binpmf(r,p)
            for j in range(r+1):
                (hi if j>=thr[k] else lo)[r,r-j]+=pm[j]
        B={}
        for m,v in A.items():
            a=v@lo; b=v@hi
            if a.any(): B[m]=B.get(m,0)+a
            if b.any(): B[m|(1<<k)]=B.get(m|(1<<k),0)+b
        A=B; rest-=Q[k]
    P=np.zeros(1<<PITS)
    for m,v in A.items(): P[m]=v[0]
    return P

def payout_dist(thr,prz,P=None):
    """exact dict payout multiplier -> probability"""
    if P is None: P=exact_masks(thr)
    d={}
    for m in range(1<<PITS):
        if P[m]>0:
            x=sum(prz[k] for k in range(PITS) if m>>k&1)
            d[x]=d.get(x,0)+P[m]
    return dict(sorted(d.items()))

def mirror(v5):  # [G,F,E,D,C] -> 9 pits
    return list(v5)+list(v5[-2::-1])

def stats(d):
    xs=np.array(list(d)); ps=np.array(list(d.values()))
    mean=(xs*ps).sum(); var=((xs-mean)**2*ps).sum()
    cum=np.cumsum(ps); med=xs[np.searchsorted(cum,0.5)]
    return dict(rtp=mean,sd=var**.5,p0=ps[xs==0].sum(),plt1=ps[xs<1].sum(),pge1=ps[xs>=1].sum(),
                pgt1=ps[xs>1].sum(),median=med,p20=ps[xs>=20].sum(),p100=ps[xs>=100].sum(),max=xs.max(),pmax=ps[xs.argmax()])
