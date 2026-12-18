"""Fast exact engine (same method as engine.py, transition matrices cached).
All prizes are handled in FIFTHS of the bet (0.2x = 1) so arithmetic on totals is integer."""
import numpy as np
from math import comb, lgamma, log, exp
from functools import lru_cache
N=100; ROWS=8; PITS=9
Q=[comb(ROWS,k)/2**ROWS for k in range(PITS)]
def _pmf(n,p):
    out=np.zeros(N+1)
    if p>=1.0: out[n]=1.0; return out
    for j in range(n+1): out[j]=exp(lgamma(n+1)-lgamma(j+1)-lgamma(n-j+1)+j*log(p)+(n-j)*log(1-p))
    return out
@lru_cache(None)
def _M(k):
    rest=1.0-sum(Q[:k]); p=min(1.0,Q[k]/rest) if k<PITS-1 else 1.0
    return np.array([_pmf(r,p) for r in range(N+1)])      # M[r,j]=P(N_k=j | r chickens left)
@lru_cache(None)
def _split(k,t):
    M=_M(k); lo=np.zeros((N+1,N+1)); hi=np.zeros((N+1,N+1))
    for r in range(N+1):
        for j in range(r+1): (hi if j>=t else lo)[r,r-j]=M[r,j]
    return lo,hi
def exact_masks(thr):
    A={0:np.eye(1,N+1,N)[0]}
    for k in range(PITS):
        lo,hi=_split(k,thr[k]); B={}
        for m,v in A.items():
            a=v@lo; b=v@hi
            if a.any(): B[m]=B.get(m,0)+a
            if b.any(): B[m|(1<<k)]=B.get(m|(1<<k),0)+b
        A=B
    P=np.zeros(1<<PITS)
    for m,v in A.items(): P[m]=v[0]
    return P
def mirror(v5): return list(v5)+list(v5[-2::-1])     # [G,F,E,D,C] -> pits 0..8
def dist5(P,prz5):
    """exact {total in fifths of the bet: prob}; prz5 = 9 integer prizes in fifths"""
    d={}
    for m in range(1<<PITS):
        if P[m]>0:
            x=sum(prz5[k] for k in range(PITS) if m>>k&1); d[x]=d.get(x,0)+P[m]
    return dict(sorted(d.items()))
def arr(d): return np.array(list(d),dtype=np.int64),np.array(list(d.values()))
def stats(d,capx=None):
    x5,p=arr(d); x=x5/5.0
    if capx is not None: x=np.minimum(x,capx)
    m=(x*p).sum(); cum=np.cumsum(p)
    f=lambda c: float(p[c].sum())
    return dict(rtp=float(m),sd=float((((x-m)**2*p).sum())**.5),p0=f(x5==0),under=f((x5>0)&(x5<5)),equal=f(x5==5),above=f(x5>5),
                median=float(x[np.searchsorted(cum,0.5)]),mid5_50=f((x>=5)&(x<=50)),p5=f(x>=5),p20=f(x>=20),p100=f(x>=100),max=float(x.max()),pmax=float(p[x5.argmax()]))
