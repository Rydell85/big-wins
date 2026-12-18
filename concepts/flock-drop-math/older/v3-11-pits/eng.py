"""Exact engine for Flock Drop boards.
A board: rows R (pits 0..R), 100 chickens, fair bounces.
Each ring (mirrored pair, or the single centre) has a list of stages:
  [(threshold1, prize1), (threshold2, prize2), ...] with rising thresholds.
A pit pays the prize of the highest stage its hit count reaches (prizes are
totals for that pit, not increments).
Exact payout distribution by dynamic programming over pits."""
from math import comb
import numpy as np
from collections import defaultdict
N=100
def binom_row(n,p):
    return np.array([comb(n,i)*p**i*(1-p)**(n-i) for i in range(n+1)])
def marg_tail(q,t):
    return sum(comb(N,i)*q**i*(1-q)**(N-i) for i in range(t,N+1))
def pits(R):
    return [comb(R,k)/2**R for k in range(R+1)]
def ring_of(R,k): return min(k,R-k)   # 0 = edge ... R/2 = centre
def exact_dist(R,stages):
    """stages: dict ring -> list of (threshold, prize). Returns dict payout(int, in 0.2 units... we use integer tenths)->prob"""
    q=pits(R)
    state={0:np.zeros(N+1)}; state[0][N]=1.0   # payout(tenths) -> vector over remaining chickens
    rest=1.0
    for k in range(R+1):
        p=q[k]/rest if rest>1e-15 else 1.0
        p=min(1.0,p)
        st=stages[ring_of(R,k)]
        ths=[0]+[t for t,_ in st]+[N+1]
        prz=[0]+[int(round(a*10)) for _,a in st]
        # M[s][rem,newrem]
        Ms=[np.zeros((N+1,N+1)) for _ in prz]
        for rem in range(N+1):
            row=binom_row(rem,p) if k<R else np.eye(rem+1)[rem]  # last pit takes all
            for n in range(rem+1):
                s=max(i for i in range(len(prz)) if n>=ths[i])
                Ms[s][rem,rem-n]+=row[n]
        new=defaultdict(lambda: np.zeros(N+1))
        for pay,v in state.items():
            for s,M in enumerate(Ms):
                w=v@M
                if w.sum()>0: new[pay+prz[s]]+=w
        state=dict(new); rest-=q[k]
    return {pay/10: float(v.sum()) for pay,v in sorted(state.items())}
def rtp_exact(R,stages):
    q=pits(R); tot=0
    for k in range(R+1):
        st=stages[ring_of(R,k)]; prev=0
        for t,a in st:
            tot+=(a-prev)*marg_tail(q[k],t); prev=a
    return tot
def summary(R,stages,label="",cap=None):
    d=exact_dist(R,stages)
    pays=np.array(list(d)); pr=np.array(list(d.values()))
    if cap: pays=np.minimum(pays,cap)
    rtp=float((pays*pr).sum()); sd=float(np.sqrt(((pays-rtp)**2*pr).sum()))
    def P(lo,hi=1e9): return float(pr[(pays>=lo-1e-9)&(pays<hi-1e-9)].sum())
    out=dict(label=label,rtp=rtp,rtp_formula=rtp_exact(R,stages),sd=sd,nothing=P(0,0.1),under=P(0.1,1),equal=P(1,1.01),over=P(1.01),
             p2=P(2),p5=P(5),p10=P(10),p20=P(20),p50=P(50),p100=P(100),maxpay=float(pays[pr>0].max()),
             top_points=None)
    return out,d
def show(o):
    f=lambda x: "never" if x<=0 else f"1 in {1/x:,.0f}"
    print(f"{o['label']}: RTP {o['rtp']*100:.3f}% (formula {o['rtp_formula']*100:.3f}) SD {o['sd']:.2f}x | nothing {o['nothing']*100:.3f}% under {o['under']*100:.1f}% equal {o['equal']*100:.1f}% over {o['over']*100:.1f}% | >=2x {f(o['p2'])}, >=5x {f(o['p5'])}, >=10x {f(o['p10'])}, >=20x {f(o['p20'])}, >=50x {f(o['p50'])}, >=100x {f(o['p100'])} | max {o['maxpay']:.1f}x")
if __name__=="__main__":
    # check against revision 2 (tier 1, 97%)
    rev2={4:[(23,0.2)],3:[(21,0.2)],2:[(14,0.8)],1:[(8,7.0)],0:[(5,390)]}
    o,d=summary(8,rev2,"rev2 check"); show(o)
