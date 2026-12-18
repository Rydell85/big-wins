"""Flock Drop revised configuration: exact figures. Prizes in fifths of the bet (0.2x = 1)."""
import numpy as np, json
from engine2 import *
from tails import tail, Q as QF
T5=[5,8,14,21,23]                    # thresholds G,F,E,D,C
thr=mirror(T5); P=exact_masks(thr); assert abs(P.sum()-1)<1e-12
pb=[float(tail(QF[k],T5[k])) for k in range(5)]
print("thresholds",thr,"sum",sum(thr)); print("P(break) G,F,E,D,C",[f"{x:.6g}" for x in pb])
print("lids/round mean %.4f"%sum(bin(m).count('1')*P[m] for m in range(512)),"P(k lids)",[round(float(sum(P[m] for m in range(512) if bin(m).count('1')==k)),5) for k in range(8)])
def rtp_cap(F5,G,capx):
    d=dist5(P,mirror([G*5,F5,4,1,1])); x5,p=arr(d); return float((np.minimum(x5/5,capx)*p).sum())*100
def tune(tgt,Gs,capx):
    best=[]
    for G in Gs:
        for F5 in range(15,90):
            r=rtp_cap(F5,G,capx); 
            if abs(r-tgt)<=0.03: best.append((abs(r-tgt),F5/5,G,r))
    return sorted(best)
print("\n== tier 1 candidates (cap 500x) =="); 
for t in (98,97,96,94,92): print(t,[(f,g,round(r,4)) for _,f,g,r in tune(t,range(250,451,10),500)][:12])
print("\n== tier 2 candidates (cap 100x) ==")
for t in (98,97,96,94,92): print(t,[(f,g,round(r,4)) for _,f,g,r in tune(t,(50,60,70,75,80),100)][:12])
