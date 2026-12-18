from eng5 import *
import itertools, numpy as np
rng=np.random.default_rng(31)
q=[1/16,4/16,6/16,4/16,1/16]
# centre lid cracks at 15 (every round) and pays nothing; only the centre bear pays there
def mk(cb,bm,ae,be): return {2:[(40,cb)],1:[(26,0.2),(35,0.2+bm)],0:[(14,ae),(19,ae+be)]}
rg=lambda a,b,s:[round(a+i*s,1) for i in range(int(round((b-a)/s))+1)]
tabs={}
for T in (98,97,96,94,92):
    bv=None
    for cb,bm,ae,be in itertools.product((1.6,),rg(2,4,.2),rg(10,24,1),(1000,1100,1200,1250,1300,1400,1500)):
        r=rtp(q,mk(cb,bm,ae,be)); err=abs(r-T/100)
        if err>0.0004: continue
        cost=abs(bm-3)/3*2+abs(ae-17)/17+abs(be-1250)/1250*0.5+err*200
        if bv is None or cost<bv[0]: bv=(cost,(cb,bm,ae,be),r)
    o,d=stats(q,mk(*bv[1])); tabs[T]=(bv[1],o,d); show(f"{T}% centrebear {bv[1][0]} midbear+{bv[1][1]} endlid {bv[1][2]} endbear+{bv[1][3]}",o)
vals,o,d=tabs[97]; pays=np.array(list(d)); pr=np.array(list(d.values()))
print("\nDETAIL 97%",vals)
for pv,p in zip(pays,pr):
    if p>0.004: print(f"  {pv}x: {p*100:.2f}%")
for lo,hi in [(0,0.05),(0.2,0.95),(1.0,1.05),(1.2,2.95),(3,9.9),(10,99),(100,1e9)]:
    m=(pays>=lo-1e-9)&(pays<=hi+1e-9); p=pr[m].sum(); print(f"  payout {lo}..{hi}: {p*100:.3f}%  1 in {1/p if p>0 else float('inf'):,.1f}")
print("  median",pays[np.searchsorted(np.cumsum(pr),0.5)])
pm2=tail(q[1],35); pe1=tail(q[0],14); pe2=tail(q[0],19); pm1=tail(q[1],26); pc=tail(q[2],40)
print(f"  each: centre bear {pc*100:.3f}%, mid lid {pm1*100:.3f}%, mid bear {pm2*100:.4f}%, end lid {pe1*100:.4f}%, end bear {pe2*100:.5f}%")
print(f"  RTP points: centre bear {vals[0]*pc*100:.2f}, mid lids {2*0.2*pm1*100:.2f}, mid bears {2*vals[1]*pm2*100:.2f}, end lids {2*vals[2]*pe1*100:.2f}, end bears {2*vals[3]*pe2*100:.2f}")
# either-side frequencies need the joint: get them from exact distributions of indicator games
def either(ring,stage):
    st={2:[(101,0)],1:[(101,0)],0:[(101,0)]}; st[ring]=[(stage,1.0)]
    dd=dist(q,st); return 1-dd.get(0.0,0)
print(f"  either side: mid lid 1 in {1/either(1,26):.2f}, mid bear 1 in {1/either(1,35):.1f}, end lid 1 in {1/either(0,14):.1f}, end bear 1 in {1/either(0,19):,.0f}")
pmb=either(1,35); pel=either(0,14); peb=either(0,19)
print(f"  100-bet sessions seeing: mid bear {100*(1-(1-pmb)**100):.1f}%, end lid {100*(1-(1-pel)**100):.1f}%, end bear {100*(1-(1-peb)**100):.2f}%")
m=pays<100; print("  SD",o['sd'],"without top",float(np.sqrt(((pays[m]-o['rtp'])**2*pr[m]).sum())))
S=400000; dr=rng.choice(pays,size=(S,100),p=pr/pr.sum()); end=10.0+0.10*(dr.sum(1)-100)
print("  100 bets at 0.10: 5/25/50/75/95",np.percentile(end,[5,25,50,75,95]).round(2),"ahead %.1f%%"%((end>10).mean()*100))
for name,pu in (("below the bet",float(pr[pays<1-1e-9].sum())),("paying nothing",float(pr[pays<0.01].sum()))):
    x=rng.random((20000,1000))<pu; runs=[]
    for row in x:
        b=c=0
        for v in row:
            c=c+1 if v else 0
            if c>b: b=c
        runs.append(b)
    print(f"  rounds {name}: share {pu:.4f}, longest run in 1000: median {np.median(runs):.0f}, 95% {np.percentile(runs,95):.0f}")
