"""Flock Drop revised: chosen prize sets, exact stats, caps, micro-stake rounding, session."""
import numpy as np
from engine2 import *
from final2 import P,thr,T5,pb,rtp_cap
T1={98:(7.4,385),97:(7.0,390),96:(6.6,400),94:(5.8,410),92:(5.0,425)}   # (F, G) stakes 0.01-50
print("\n== tier 2 search, G multiple of 5, cap 100x ==")
T2={}
for t in (98,97,96,94,92):
    c=sorted((abs(rtp_cap(F5,G,100)-t),F5/5,G) for G in range(40,86,5) for F5 in range(20,60) if G+2*F5/5+2.2<=100)
    print(t,c[:5]); T2[t]=(c[0][1],c[0][2])
def lrun(p,n=1000):
    out=[]
    for L in range(1,400):
        st=np.zeros(L); st[0]=1.0
        for _ in range(n):
            new=np.zeros(L); new[0]=st.sum()*(1-p); new[1:]=st[:-1]*p; st=new
        out.append(st.sum())
        if st.sum()>0.995: break
    q=lambda z: next(i for i,v in enumerate(out) if v>=z)
    return q(.5),q(.95),q(.99)
for name,tab,stakes in (("TIER 1 (0.01-50 USD)",T1,(0.05,20,50)),("TIER 2 (50.01-250 USD)",T2,(100,250))):
    print("\n==",name,"==")
    for t,(F,G) in tab.items():
        prz=mirror([G*5,round(F*5),4,1,1]); d=dist5(P,prz); s=stats(d)
        terms=[2*G*pb[0],2*F*pb[1],2*.8*pb[2],2*.2*pb[3],.2*pb[4]]
        x5,p=arr(d)
        caps={st:round(float((np.minimum(x5/5,25000/st)*p).sum())*100,4) for st in stakes}
        print(t,"F=%sx G=%sx"%(F,G),"terms pp",[round(100*v,3) for v in terms],"RTP uncapped %.4f"%(100*s['rtp']),"RTP at stake",caps,
              "| sd %.2f nothing %.5f under %.4f equal %.4f above %.4f median %.1f  5-50x 1 in %.1f  >=20x 1 in %.0f  >=100x 1 in %.0f  max %.1fx p=%.1e"%(s['sd'],s['p0'],s['under'],s['equal'],s['above'],s['median'],1/s['mid5_50'],1/s['p20'],1/s['p100'] if s['p100'] else float('inf'),s['max'],s['pmax']))
        if name.startswith("TIER 1"):
            # micro stakes: total cents = bet_c * x5 / 5, rounded to nearest cent, halves up
            ms={}
            for bc in (1,2,3,4):
                pay=(2*bc*x5+5)//10; ms[bc]=(round(float((pay*p).sum())/bc*100,3), round(float(p[(pay==0)&(x5>0)].sum()),4))
            fl=round(float(((x5//5)*p).sum())*100,2); ce=round(float((-(-x5//5)*p).sum())*100,2)
            print("    micro stakes nearest-cent: {cents:(RTP%, share of rounds where a win rounds to 0)}",ms," | at 0.01: floor RTP",fl," ceil RTP",ce)
        if t==97:
            print("   payout table:")
            bands=((0,0),(1,2),(3,4),(5,5),(6,9),(10,24),(25,99),(100,249),(250,10**9))
            for lo,hi in bands:
                m=(x5>=lo)&(x5<=hi); print(f"    {lo/5:.1f}x-{hi/5:.1f}x: {p[m].sum():.6f}  1 in {1/p[m].sum() if p[m].sum() else 0:.1f}")
            for x,pp in d.items():
                if pp>2e-4: print(f"      {x/5:.1f}x {pp:.5f}")
            lose=s['p0']+s['under']; na=1-s['above']
            print("   longest run paying under stake/nothing in 1000 (median,95,99):",lrun(lose),"  longest run not above stake:",lrun(na), " longest run with nothing: P(nothing)=%.2e"%s['p0'])
            print("   RTP share from rounds without edge lid: %.4f"%float(((x5/5)*p)[x5<G*5].sum()), "sd without edge %.3f"%float(((((x5/5)-s['rtp'])**2*p)[x5<G*5].sum())**.5))
            if name.startswith("TIER 1"):
                M=5*700; base=np.zeros(M)
                for x,pp in d.items(): base[min(x,M-1)]+=pp
                acc=np.zeros(M); acc[0]=1
                for _ in range(100): acc=np.convolve(acc,base)[:M]
                acc[M-1]+=max(0,1-acc.sum()); c=np.cumsum(acc)
                print("   100-round session return in bets:",{q:np.searchsorted(c,q)/5 for q in (.01,.05,.25,.5,.75,.95,.99)},"P(end ahead)=%.4f"%(1-c[500]),"mean %.2f"%((np.arange(M)*acc).sum()/5))
                n=100; print("   per 100 rounds: expected above-stake rounds %.1f, 5x+ rounds %.2f, P(at least one 5x+)=%.3f, P(edge)=%.4f"%(100*s['above'],100*s['p5'],1-(1-s['p5'])**100,1-(1-s['p100'])**100))
