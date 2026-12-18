"""Flock Drop: all exact figures for the chosen configuration."""
import numpy as np, json
from fractions import Fraction as Fr
from engine import *
from tails import tail, Q as QF
T5=[5,10,20,29,28]           # thresholds, pits G,F,E,D,C (edge -> centre)
BASE=[None,25,9,2,1]         # prizes F,E,D,C fixed at every RTP
GOPT={98:1100,97:1000,96:900,94:700,92:500}
thr=mirror(T5)
P=exact_masks(thr); assert abs(P.sum()-1)<1e-12
print("thresholds pits 0..8:",thr, "sum",sum(thr))
print("\n== marginals (exact fractions -> float) ==")
pb=[tail(QF[k],T5[k]) for k in range(5)]
for k,n in enumerate("GFEDC"):
    q=QF[k]; near=[float(tail(q,T5[k]-j)-tail(q,T5[k]-j+1)) for j in (1,2,3)]
    print(f"pit {n} q={q} mean={float(100*q):.3f} t={T5[k]} P(break)={float(pb[k]):.6g} (1 in {1/float(pb[k]):.1f})  ends 1 short={near[0]:.4g} 2 short={near[1]:.4g} 3 short={near[2]:.4g} numeral shown(P(N>=t-3))={float(tail(q,T5[k]-3)):.4g}")
print("\n== RTP exact (linearity: sum prize * P(break)) ==")
for rtp,G in GOPT.items():
    a=[G]+BASE[1:]
    terms=[(2 if k<4 else 1)*a[k]*pb[k] for k in range(5)]
    tot=sum(terms)
    print(rtp,"prizes G,F,E,D,C",a," terms",[f"{float(t)*100:.4f}" for t in terms]," RTP=%.5f%%"%(float(tot)*100))
res={}
def longest_run_dist(p_loss,n=1000,maxL=200):
    # P(longest run of losses < L) for each L via DP over current run length
    out={}
    for L in range(1,maxL):
        st=np.zeros(L); st[0]=1.0
        for _ in range(n):
            new=np.zeros(L); new[0]=st.sum()*(1-p_loss); new[1:]=st[:-1]*p_loss; st=new
        out[L]=st.sum()   # P(longest < L)
        if out[L]>0.9999: break
    return out
def q_of(dist,qq):  # smallest L-1.. longest run quantile: longest<=m with prob>=qq
    for L,v in dist.items():
        if v>=qq: return L-1
print("\n== payout distribution, exact from the 512 lid patterns ==")
for rtp,G in GOPT.items():
    prz=mirror([G]+BASE[1:]); d=payout_dist(thr,prz,P); s=stats(d)
    lr0=longest_run_dist(s['p0']); lr1=longest_run_dist(1-s['pgt1'])
    s.update(run0_med=q_of(lr0,.5),run0_95=q_of(lr0,.95),run0_99=q_of(lr0,.99),runnp_med=q_of(lr1,.5),runnp_95=q_of(lr1,.95))
    res[rtp]={k:float(v) for k,v in s.items()}
    print(rtp,{k:float(f"{float(v):.6g}") for k,v in s.items()})
    if rtp==97:
        print("  payout table (x: prob, 1 in):")
        for x,p in d.items():
            if p>1e-7: print(f"   {x:>5}x  {p:.7f}  1 in {1/p:,.1f}")
        xs=np.array(list(d)); ps=np.array(list(d.values()))
        for lo,hi in ((0,0),(1,1),(2,4),(5,19),(20,99),(100,999),(1000,1e9)):
            print(f"   band {lo}-{hi}: {ps[(xs>=lo)&(xs<=hi)].sum():.7f}")
        m=(xs<1000); mm=(xs*ps)[m].sum(); print("   RTP from rounds with no edge lid: %.4f ; sd excluding edge rounds %.3f"%(mm,(((xs-mm)**2*ps)[m].sum()/ps[m].sum())**.5))
        print("  lids broken per round: mean %.4f; P(k lids) "%sum(bin(mm).count('1')*P[mm] for mm in range(512)),
              [float(f"{sum(P[mm] for mm in range(512) if bin(mm).count('1')==k):.4g}") for k in range(6)])
        print("  P(both edges)=%.3g  P(any edge)=%.6g (1 in %.0f)"%(sum(P[mm] for mm in range(512) if mm&1 and mm&256),sum(P[mm] for mm in range(512) if mm&257),1/sum(P[mm] for mm in range(512) if mm&257)))
        print("  top totals:"); 
        for x,p in list(d.items())[-6:]: print(f"   {x}x  p={p:.3e}")
        # cap by bet
        print("  RTP by bet with payout = min(bet*x, 25000):")
        for bet in (0.01,0.05,1,10,12,20,25,50,100,250,450):
            cap=(50000 if bet==450 else 25000)/bet
            print(f"   bet {bet}: cap {cap:,.0f}x  RTP {100*(np.minimum(xs,cap)*ps).sum():.4f}%  P(capped) {ps[xs>cap].sum():.3e}")
        # session: 100 rounds exact convolution on integer payouts, tail lumped at 3000
        M=3001; base=np.zeros(M)
        for x,p in d.items(): base[min(int(x),M-1)]+=p
        acc=np.zeros(M); acc[0]=1
        for _ in range(100): acc=np.convolve(acc,base)[:M]; 
        acc[M-1]+=1-acc.sum(); c=np.cumsum(acc)
        print("  100-round session, total returned in bets (stake 100): percentiles", {q:int(np.searchsorted(c,q)) for q in (.01,.05,.10,.25,.5,.75,.9,.95,.99)},
              " P(end ahead, >100)=%.4f P(>=100)=%.4f P(return>=200)=%.5f P(return<=70)=%.4f mean=%.3f"%(1-c[100],1-c[99],1-c[199],c[70],(np.arange(M)*acc).sum()))
json.dump(res,open("results.json","w"),indent=1)
