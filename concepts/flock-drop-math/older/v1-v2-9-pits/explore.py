from engine import *
cands={ # thresholds [G,F,E,D,C], prizes [G,F,E,D,C]
 "A 1-2-5-50-1000": ([5,10,19,29,29],[1000,50,5,2,1]),
 "B 1-1-4-50-1000": ([5,10,19,27,29],[1000,50,4,1,1]),
 "C 1-1-5-50-1000 t30/26": ([5,10,19,26,30],[1000,50,5,1,1]),
 "D 1-2-5-50-250 C28": ([5,10,19,29,28],[250,50,5,2,1]),
 "E 1-2-3-12-1000": ([5,9,18,29,29],[1000,12,3,2,1]),
 "F 1-2-5-25-100 G4": ([4,10,19,29,29],[100,25,5,2,1]),
}
for n,(t,a) in cands.items():
    P=exact_masks(mirror(t)); assert abs(P.sum()-1)<1e-12
    s=stats(payout_dist(mirror(t),mirror(a),P))
    nl=sum(bin(m).count("1")*P[m] for m in range(512))
    print(n, {k:(round(float(v),5)) for k,v in s.items() if k!='pmax'}, "lids/round",round(nl,3), "pmax",s['pmax'])
