from eng150 import *
import numpy as np
rng=np.random.default_rng(77)
q=[1/16,4/16,6/16,4/16,1/16]
CL,CB,ML,MB,EL,EB=22,59,39,50,19,24      # thresholds: centre lid/bear, middle lid/bear, end lid/bear
def mk(cb,bm,ae,be): return {2:[(CB,cb)],1:[(ML,0.2),(MB,0.2+bm)],0:[(EL,ae),(EB,ae+be)]}
pe2=tail(q[0],EB)
print("centre lid at",CL,"cracks in %.7f%%"%(tail(q[2],CL)*100))
def either(ring,stage):
    st={2:[(N+1,0)],1:[(N+1,0)],0:[(N+1,0)]}; st[ring]=[(stage,1.0)]; return 1-dist(q,st).get(0.0,0)
print(f"each: centre bear {tail(q[2],CB)*100:.2f}%, mid lid {tail(q[1],ML)*100:.2f}%, mid bear {tail(q[1],MB)*100:.3f}%, end lid {tail(q[0],EL)*100:.4f}%, end bear {pe2*100:.5f}%")
pmb,pel,peb=either(1,MB),either(0,EL),either(0,EB)
print(f"either side: mid lid 1 in {1/either(1,ML):.2f}, mid bear 1 in {1/pmb:.1f}, end lid 1 in {1/pel:.1f}, end bear 1 in {1/peb:,.0f}")
best={}
for T in (98,97,96,94,92):
    cands=[]
    for ae in range(8,31):
        base=rtp(q,mk(1.6,3.0,ae,0)); be=round((T/100-base)/(2*pe2)/10)*10
        if 700<=be<=1100: cands.append((abs(be-900),ae,be))
    _,ae,be=min(cands); o,d=stats(q,mk(1.6,3.0,ae,be)); best[T]=(ae,be,o,d); show(f"{T}% end lid {ae} end bear {be} (top {ae+be}x)",o)
ae,be,o,d=best[97]; pays=np.array(list(d)); pr=np.array(list(d.values()))
print("\nDETAIL 97%")
for pv,p in zip(pays,pr):
    if p>0.004: print(f"  {pv}x: {p*100:.2f}%")
print("  median",pays[np.searchsorted(np.cumsum(pr),0.5)], " 3x+ 1 in %.1f, 10x+ 1 in %.1f"%(1/pr[pays>=3-1e-9].sum(),1/pr[pays>=10-1e-9].sum()))
print("  points: centre bear %.2f, mid lids %.2f, mid bears %.2f, end lids %.2f, end bears %.2f"%(1.6*tail(q[2],CB)*100,2*.2*tail(q[1],ML)*100,2*3.0*tail(q[1],MB)*100,2*ae*tail(q[0],EL)*100,2*be*pe2*100))
m=pays<100; print("  SD",round(o['sd'],2),"without top",round(float(np.sqrt(((pays[m]-o['rtp'])**2*pr[m]).sum())),2))
print(f"  100-bet sessions seeing: mid bear {100*(1-(1-pmb)**100):.1f}%, end lid {100*(1-(1-pel)**100):.1f}%, end bear {100*(1-(1-peb)**100):.2f}%")
dr=rng.choice(pays,size=(400000,100),p=pr/pr.sum()); end=10.0+0.10*(dr.sum(1)-100)
print("  100 bets at 0.10: 5/50/95",np.percentile(end,[5,50,95]).round(2),"ahead %.1f%%"%((end>10).mean()*100))
for name,pu in (("below the bet",float(pr[pays<1-1e-9].sum())),("paying nothing",float(pr[pays<0.01].sum()))):
    x=rng.random((20000,1000))<pu; runs=[]
    for row in x:
        b=c=0
        for v in row:
            c=c+1 if v else 0
            if c>b: b=c
        runs.append(b)
    print(f"  rounds {name}: share {pu:.4f}, longest run in 1000: median {np.median(runs):.0f}, 95% {np.percentile(runs,95):.0f}")
M=1000000; B=200000; fc=np.zeros(11); ko=np.zeros(11)
for _ in range(M//B):
    cum=np.zeros(B,int); f=np.zeros(B,int); k=np.zeros(B,int)
    for v in range(10):
        cum+=rng.binomial(15,q[2],size=B); f=np.where((f==0)&(cum>=CL),v+1,f); k=np.where((k==0)&(cum>=CB),v+1,k)
    fc+=np.bincount(f,minlength=11); ko+=np.bincount(k,minlength=11)
print(" centre lid cracks in volley 1..10 (%):",(fc[1:]/M*100).round(1)); print(" centre bear out in volley 1..10 (% of rounds):",(ko[1:]/M*100).round(1))
