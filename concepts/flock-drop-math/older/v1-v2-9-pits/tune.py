"""RTP tuning: thresholds fixed [G,F,E,D,C]=[5,10,19,29,29]; RTP = sum prize*P(lid breaks), exact fractions."""
from tails import tail,Q
from fractions import Fraction as Fr
T=[5,10,19,29,29]
p=[tail(Q[k],T[k]) for k in range(5)]
w=[2*p[0],2*p[1],2*p[2],2*p[3],p[4]]   # RTP per 1x of prize, mirrored pair (centre single)
if __name__=="__main__":
    print("p(break) per pit G,F,E,D,C:",[f"{float(x):.6g}" for x in p]); print("RTP per 1x:",[f"{float(x)*100:.4f}pp" for x in w])
    base=2*w[3]+1*w[4]
    for tgt in (92,94,96,97,98):
        res=[]
        for E in (4,5,6):
            for F in range(15,80):
                for G in range(500,1501,50):
                    r=float(base+E*w[2]+F*w[1]+G*w[0])*100
                    if abs(r-tgt)<=0.03: res.append((abs(G-1000),E!=5,abs(r-tgt),E,F,G,r))
        res.sort()
        print(tgt,[(E,F,G,round(r,4)) for *_,E,F,G,r in res[:8]])
