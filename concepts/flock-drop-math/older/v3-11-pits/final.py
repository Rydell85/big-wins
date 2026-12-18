from eng import *
import itertools, numpy as np
rng=np.random.default_rng(7)
TH={5:21,4:21,3:15,2:10,1:5,0:3}
def mk(r2,r1,r0): return (10,{5:[(21,0.2)],4:[(21,0.2)],3:[(15,0.8)],2:[(10,r2)],1:[(5,r1)],0:[(3,r0)]})
rg=lambda a,b,s:[round(a+i*s,1) for i in range(int(round((b-a)/s))+1)]
def best(grids,target,pref):
    bv=None
    for vals in itertools.product(*grids):
        R,st=mk(*vals); r=rtp_exact(R,st)
        if abs(r-target)>0.00025: continue
        cost=sum(abs(v-p)/p for v,p in zip(vals,pref))
        if bv is None or cost<bv[0]: bv=(cost,vals,r)
    return bv
q=pits(10)
print("PIT TABLE")
for k in range(6):
    t=TH[k]; p=marg_tail(q[k],t); n=1 if k==5 else 2
    either=1-(1-p)**n
    print(f" ring {k}: pits {n}, mean hits {100*q[k]:.2f}, threshold {t}, break each {p*100:.4f}%, either side 1 in {1/either:,.1f}")
print("lids/round", sum(marg_tail(q[k],TH[min(k,10-k)]) for k in range(11)))
tabs={}
for tier,grids,pref,cap in (("tier1",[rg(3,7,.2),rg(20,30,1),rg(120,180,5)],(4.4,25,150),500),("tier2",[rg(3,8,.2),rg(20,30,1),rg(50,80,5)],(5,25,75),100)):
    for T in (98,97,96,94,92):
        b=best(grids,T/100,pref); R,st=mk(*b[1]); o,d=summary(R,st,f"{tier} {T}% (ring2,ring1,ring0)={b[1]}",cap=cap); show(o); tabs[(tier,T)]=(b[1],o,d)
# detail for tier1 97
vals,o,d=tabs[("tier1",97)]
print("\nDETAIL tier1 97%",vals)
pays=np.array(list(d)); pr=np.array(list(d.values()))
for lo,hi in [(0,0.05),(0.2,0.45),(0.6,0.85),(1.0,1.05),(1.2,2.05),(2.2,4.3),(4.4,9.9),(10,24.9),(25,99),(100,1e9)]:
    m=(pays>=lo-1e-9)&(pays<=hi+1e-9); p=pr[m].sum()
    print(f"  payout {lo}..{hi}: {p*100:.3f}%  1 in {1/p if p>0 else float('inf'):,.1f}")
print("  median", pays[np.searchsorted(np.cumsum(pr),0.5)])
R,st=mk(*vals)
r0=2*vals[2]*marg_tail(q[0],3); r1=2*vals[1]*marg_tail(q[1],5); r2=2*vals[0]*marg_tail(q[2],10)
print(f"  RTP points: edge {r0*100:.2f}, ring1 {r1*100:.2f}, ring2 {r2*100:.2f}, base {(o['rtp_formula']-r0-r1-r2)*100:.2f}")
m=pays<100; print("  SD without >=100x rounds", float(np.sqrt(((pays[m]-o['rtp'])**2*pr[m]).sum())))
# number of lids distribution
ld,_=summary(10,{k:[(TH[k],1.0)] for k in TH},"lidcount")
_,dl=summary(10,{k:[(TH[k],1.0)] for k in TH}); print("  lids broken dist",{int(k):round(v*100,2) for k,v in dl.items() if v>1e-5})
# sessions of 100 bets at 0.05 (sample from exact dist)
S=400000; draws=rng.choice(pays,size=(S,100),p=pr/pr.sum()); end=5.0+0.05*(draws.sum(1)-100)
print("  session end balance pct 5/25/50/75/95:",np.percentile(end,[5,25,50,75,95]).round(2)," ahead %.1f%%"%((end>5).mean()*100))
print("  sessions with >=1 ring2 win %.1f%%, >=1 win >=25x %.1f%%, >=1 win >=100x %.2f%%"%(((draws>=4.4).any(1)).mean()*100,((draws>=25).any(1)).mean()*100,((draws>=100).any(1)).mean()*100))
# longest under-stake run in 1000 rounds
pu=float(pr[pays<1-1e-9].sum()); runs=[]
x=rng.random((20000,1000))<pu
for row in x:
    best_=cur=0
    for v in row:
        cur=cur+1 if v else 0
        if cur>best_: best_=cur
    runs.append(best_)
print("  under-stake share %.3f; longest run in 1000: median %d, 95%% %d"%(pu,np.median(runs),np.percentile(runs,95)))
# Monte Carlo check with real bounces and volley order
M=1000000; first=np.zeros(11,int); brk=np.zeros(11); tot=0.0
thr=np.array([TH[min(k,10-k)] for k in range(11)]); prz=np.array([st[min(k,10-k)][0][1] for k in range(11)])
B=100000
for _ in range(M//B):
    pos=rng.binomial(10,0.5,size=(B,100))            # each chicken: number of right bounces
    cum=np.zeros((B,11),int); fb=np.full(B,11)
    for v in range(10):
        chunk=pos[:,v*10:(v+1)*10]
        for k in range(11): cum[:,k]+=(chunk==k).sum(1)
        broke=(cum>=thr).any(1); fb=np.where((fb==11)&broke,v+1,fb)
    b=cum>=thr; brk+=b.sum(0); tot+=(b*prz).sum()
    first+=np.bincount(fb,minlength=12)[1:12][:11] if False else np.bincount(np.minimum(fb,10),minlength=11)
print("\nSIM 1,000,000 rounds: RTP %.3f%%"%(tot/M*100))
print(" break freq per pit sim:",(brk/M).round(5)); print(" exact:",[round(marg_tail(q[k],thr[k]),5) for k in range(11)])
print(" first lid breaks in volley (1..10):",(first[1:]/M*100).round(1))
