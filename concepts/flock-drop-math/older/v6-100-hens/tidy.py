from eng5 import *
import numpy as np
q=[1/16,4/16,6/16,4/16,1/16]
def mk(cb,bm,ae,be): return {2:[(40,cb)],1:[(26,0.2),(35,0.2+bm)],0:[(14,ae),(19,ae+be)]}
pe2=tail(q[0],19)
for T,ae in ((98,17),(97,16),(96,15),(94,12),(92,10)):
    base=rtp(q,mk(1.6,3.0,ae,0)); be=round((T/100-base)/(2*pe2)/10)*10
    o,d=stats(q,mk(1.6,3.0,ae,be)); show(f"{T}% centre bear 1.6 mid bear 3.0 end lid {ae} end bear {be} (top {ae+be}x)",o)
    if T==97:
        rng=np.random.default_rng(5); pays=np.array(list(d)); pr=np.array(list(d.values()))
        dr=rng.choice(pays,size=(400000,100),p=pr/pr.sum()); end=10.0+0.10*(dr.sum(1)-100)
        print("   session 5/50/95",np.percentile(end,[5,50,95]).round(2),"ahead %.1f%%"%((end>10).mean()*100)," SD",round(o['sd'],2))
        for pv,p in zip(pays,pr):
            if p>0.004: print(f"   {pv}x: {p*100:.2f}%")
        print("   points: end bears %.2f, end lids %.2f, mid bears %.2f, mid lids %.2f, centre bear %.2f"%(2*be*pe2*100,2*ae*tail(q[0],14)*100,2*3.0*tail(q[1],35)*100,2*.2*tail(q[1],26)*100,1.6*tail(q[2],40)*100))
