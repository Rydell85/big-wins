"""Exact engine, generalised: any pit probabilities q, mirrored rings, staged prizes.
stages[ring] = [(threshold, total prize for the pit once that stage is reached), ...]"""
from math import comb
import numpy as np
from collections import defaultdict
N=150
def brow(n,p): return np.array([comb(n,i)*p**i*(1-p)**(n-i) for i in range(n+1)])
def tail(q,t): return sum(comb(N,i)*q**i*(1-q)**(N-i) for i in range(t,N+1))
def dist(q,stages):
    P=len(q); ring=lambda k:min(k,P-1-k)
    state={0:np.zeros(N+1)}; state[0][N]=1.0; rest=1.0
    for k in range(P):
        p=min(1.0,q[k]/rest) if rest>1e-15 else 1.0
        st=stages[ring(k)]; ths=[0]+[t for t,_ in st]+[N+1]; prz=[0]+[int(round(a*10)) for _,a in st]
        Ms=[np.zeros((N+1,N+1)) for _ in prz]
        for rem in range(N+1):
            row=brow(rem,p) if k<P-1 else np.eye(rem+1)[rem]
            for n in range(rem+1):
                s=max(i for i in range(len(prz)) if n>=ths[i]); Ms[s][rem,rem-n]+=row[n]
        new=defaultdict(lambda: np.zeros(N+1))
        for pay,v in state.items():
            for s,M in enumerate(Ms):
                w=v@M
                if w.sum()>0: new[pay+prz[s]]+=w
        state=dict(new); rest-=q[k]
    return {pay/10: float(v.sum()) for pay,v in sorted(state.items())}
def rtp(q,stages):
    P=len(q); tot=0
    for k in range(P):
        prev=0
        for t,a in stages[min(k,P-1-k)]: tot+=(a-prev)*tail(q[k],t); prev=a
    return tot
def stats(q,stages):
    d=dist(q,stages); pays=np.array(list(d)); pr=np.array(list(d.values()))
    r=float((pays*pr).sum()); P=lambda lo,hi=1e9: float(pr[(pays>=lo-1e-9)&(pays<hi-1e-9)].sum())
    return dict(rtp=r,sd=float(np.sqrt(((pays-r)**2*pr).sum())),nothing=P(0,.1),under=P(.1,1),equal=P(1,1.01),over=P(1.01),p2=P(2),p5=P(5),p10=P(10),p20=P(20),p100=P(100),maxpay=float(pays.max())),d
def show(name,o):
    f=lambda x:"never" if x<=0 else f"1 in {1/x:,.0f}"
    print(f"{name}: RTP {o['rtp']*100:.3f}% SD {o['sd']:.2f} | nothing {o['nothing']*100:.2f}% under {o['under']*100:.1f}% equal {o['equal']*100:.1f}% over {o['over']*100:.1f}% | >=2x {f(o['p2'])} >=5x {f(o['p5'])} >=10x {f(o['p10'])} >=20x {f(o['p20'])} >=100x {f(o['p100'])} max {o['maxpay']}")
