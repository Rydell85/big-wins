import itertools, numpy as np, sys
from engine2 import *
from tails import tail,Q as QF
tl={}
def pt(k,t):
    if (k,t) not in tl: tl[(k,t)]=float(tail(QF[k],t))
    return tl[(k,t)]
out=[]
for tC,tD,tE,tF in itertools.product(range(19,27),range(17,24),range(13,18),range(7,10)):
    pc,pd,pe,pf,pg=pt(4,tC),pt(3,tD),pt(2,tE),pt(1,tF),pt(0,5)
    lids=pc+2*pd+2*pe+2*pf
    if lids<2.0: continue
    P=None
    for C,D in ((1,1),(1,2),(2,1),(2,2)):
        base=C*pc+2*D*pd
        for E in range(3,16):
            for G in (300,350,400):
                rem=4.85-base-2*E*pe-2*G*5*pg
                F=rem/(2*pf)
                Fi=round(F)
                if Fi<15 or Fi>100 or Fi%5: continue   # F whole multiplier 3x..20x
                r=(base+2*E*pe+2*Fi*pf+2*G*5*pg)/5
                if abs(r-0.9700)>0.0025: continue
                if P is None: P=exact_masks(mirror([5,tF,tE,tD,tC]))
                s=stats(dist5(P,mirror([G*5,Fi,E,D,C])))
                if 0.25<=s['above']<=0.36 and s['mid5_50']>=0.01:
                    out.append((tC,tD,tE,tF,C/5,D/5,E/5,Fi/5,G,round(r*100,3),round(lids,2),round(s['p0'],3),round(s['under'],3),round(s['equal'],3),round(s['above'],3),round(1/s['mid5_50']),round(s['sd'],2)))
for o in sorted(out,key=lambda o:-o[14]): print(o)
print(len(out))
