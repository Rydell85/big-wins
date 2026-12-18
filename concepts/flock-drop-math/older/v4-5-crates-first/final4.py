from eng5 import *
import itertools, numpy as np
rng=np.random.default_rng(11)
q=[1/16,4/16,6/16,4/16,1/16]
TH={2:(33,40),1:(26,35),0:(14,19)}   # ring: (lid cracks at, bear knocked out at)
def mk(bm,ae,be): return {2:[(33,0.2),(40,1.2)],1:[(26,0.2),(35,0.2+bm)],0:[(14,ae),(19,ae+be)]}
print("BOX TABLE")
for ring,name,n in ((2,"centre",1),(1,"middle",2),(0,"edge",2)):
    for stage,t in zip(("lid","bear"),TH[ring]):
        p=tail(q[2-ring if ring==2 else (1 if ring==1 else 0)] if False else q[ring if ring<2 else 2],t)
        e=1-(1-p)**n; print(f" {name} {stage}: at {t} hits, each {p*100:.4f}%, any 1 in {1/e:,.1f}")
print(" mean hits: centre 37.5, middle 25, edge 6.25")
rg=lambda a,b,s:[round(a+i*s,1) for i in range(int(round((b-a)/s))+1)]
tabs={}
for T in (98,97,96,94,92):
    bv=None
    for bm,ae in itertools.product(rg(2,4,.2),rg(14,24,1)):
        base=rtp(q,mk(bm,ae,0)); rem=T/100-base; pe2=tail(q[0],19)
        be=round(rem/(2*pe2)/10)*10
        if not 800<=be<=1500: continue
        r=rtp(q,mk(bm,ae,be)); cost=abs(bm-3)/3+abs(ae-20)/20+abs(be-1200)/1200+abs(r-T/100)*300
        if abs(r-T/100)<0.0003 and (bv is None or cost<bv[0]): bv=(cost,(bm,ae,be),r)
    st=mk(*bv[1]); o,d=stats(q,st); tabs[T]=(bv[1],o,d); show(f"{T}% midbear+{bv[1][0]} edgelid {bv[1][1]} edgebear+{bv[1][2]}",o)
vals,o,d=tabs[97]; st=mk(*vals)
pays=np.array(list(d)); pr=np.array(list(d.values()))
print("\nDETAIL 97%",vals)
for lo,hi in [(0,0.05),(0.2,0.45),(0.6,0.95),(1.0,1.05),(1.2,1.25),(1.4,2.95),(3,9.9),(10,99),(100,1e9)]:
    m=(pays>=lo-1e-9)&(pays<=hi+1e-9); p=pr[m].sum(); print(f"  payout {lo}..{hi}: {p*100:.3f}%  1 in {1/p if p>0 else float('inf'):,.1f}")
cum=np.cumsum(pr); print("  median",pays[np.searchsorted(cum,0.5)])
pe2=tail(q[0],19); pe1=tail(q[0],14); pm2=tail(q[1],35)
print(f"  RTP points: edge bear {2*vals[2]*pe2*100:.2f}, edge lid {2*vals[1]*pe1*100:.2f}, mid bear {2*vals[0]*pm2*100:.2f}")
m=pays<100; print("  SD without >=100x", float(np.sqrt(((pays[m]-o['rtp'])**2*pr[m]).sum())))
S=400000; dr=rng.choice(pays,size=(S,100),p=pr/pr.sum()); end=10.0+0.10*(dr.sum(1)-100)
print("  100 bets at 0.10: end pct 5/25/50/75/95",np.percentile(end,[5,25,50,75,95]).round(2),"ahead %.1f%%"%((end>10).mean()*100))
print("  sessions with a mid-bear win(>=3x) %.1f%%, >=16x %.1f%%, >=1000x %.2f%%"%((dr>=3).any(1).mean()*100,(dr>=16).any(1).mean()*100,(dr>=1000).any(1).mean()*100))
pu=float(pr[pays<1-1e-9].sum()); x=rng.random((20000,1000))<pu; runs=[]
for row in x:
    b=c=0
    for v in row:
        c=c+1 if v else 0
        if c>b: b=c
    runs.append(b)
print("  below-bet share %.3f, longest run in 1000: median %d, 95%% %d"%(pu,np.median(runs),np.percentile(runs,95)))
# simulation with volley order
M=1000000; thr1=np.array([14,26,33,26,14]); thr2=np.array([19,35,40,35,19]); a1=np.array([vals[1],0.2,0.2,0.2,vals[1]]); a2=np.array([vals[2],vals[0],1.0,vals[0],vals[2]])
tot=0; first=np.zeros(11); B=200000; lids=0; kos=0
for _ in range(M//B):
    cum=np.zeros((B,5),int); fb=np.full(B,0)
    for v in range(10):
        cum+=rng.multinomial(10,q,size=B); br=(cum>=thr1).any(1); fb=np.where((fb==0)&br,v+1,fb)
    tot+=((cum>=thr1)*a1+(cum>=thr2)*a2).sum(); first+=np.bincount(fb,minlength=11); lids+=(cum>=thr1).sum(); kos+=(cum>=thr2).sum()
print("\nSIM 1,000,000 rounds: RTP %.2f%%, lids cracked per round %.2f, bears knocked out per round %.2f"%(tot/M*100,lids/M,kos/M))
print(" first lid cracks in volley 1..10 (%):",(first[1:]/M*100).round(1)," none:",round(first[0]/M*100,2))
