"""Independent Monte Carlo check: every chicken really bounces 8 times (left/right coin flips);
pit = number of right bounces. No use of the exact engine's probabilities."""
import numpy as np, time
from engine import payout_dist, mirror, exact_masks
T=np.array([5,10,20,29,28,29,20,10,5]); GOPT={98:1100,97:1000,96:900,94:700,92:500}
rng=np.random.default_rng(20261217); ROUNDS=6_000_000; CH=200_000
tot_break=np.zeros(9); pays={k:[] for k in GOPT}; nl=[]
for c in range(ROUNDS//CH):
    pits=rng.binomial(8,0.5,size=(CH,100)).astype(np.int8)
    counts=np.stack([(pits==k).sum(1) for k in range(9)],1)
    br=counts>=T; tot_break+=br.sum(0); nl.append(br.sum(1))
    for r,G in GOPT.items():
        prz=np.array([G,25,9,2,1,2,9,25,G]); pays[r].append(br@prz)
print("rounds",ROUNDS)
print("lid break freq per pit:",np.round(tot_break/ROUNDS,6))
for r in GOPT:
    x=np.concatenate(pays[r]); se=x.std()/ROUNDS**.5
    print(f"RTP option {r}: sim RTP {100*x.mean():.3f}% +-{100*1.96*se:.3f} (95% CI)  sd {x.std():.3f}  P(0)={np.mean(x==0):.5f} P(>=1)={np.mean(x>=1):.5f} P(>1)={np.mean(x>1):.5f} P(>=20)={np.mean(x>=20):.6f} P(>=100)={np.mean(x>=100):.7f} max seen {x.max()}")
x=np.concatenate(pays[97])
print("97: RTP excluding edge rounds (x<1000): %.4f"%(x[x<1000].sum()/ROUNDS))
# ruin / session simulation from the exact payout distribution (97%)
thr=list(T); d=payout_dist(thr,[1000,25,9,2,1,2,9,25,1000]); xs=np.array(list(d),dtype=np.int64); ps=np.array(list(d.values())); ps/=ps.sum()
S=400_000; MAXR=3000
draw=rng.choice(xs,size=(S,100),p=ps)
bal=100+np.cumsum(draw-1,1)
print("100-round sessions (%d sims, start 100 bets): end balance pct"%S, np.percentile(bal[:,-1],[1,5,10,25,50,75,90,95,99]), "lowest point median",np.median(bal.min(1)),"5th pct",np.percentile(bal.min(1),5),
      "highest point median",np.median(bal.max(1)), "P(ever below 50)=",np.mean(bal.min(1)<50))
zero=(draw==0); best=np.zeros(S,int); cur=np.zeros(S,int)
for j in range(100): cur=np.where(zero[:,j],cur+1,0); best=np.maximum(best,cur)
print("longest zero-pay run inside 100 rounds: median",np.median(best),"95th",np.percentile(best,95))
# play-until-broke: how many rounds does a 100-bet bankroll last (no top-ups, flat bet)?
S2=100_000; b=np.full(S2,100,dtype=np.int64); alive=np.ones(S2,bool); life=np.full(S2,MAXR)
for r in range(1,MAXR+1):
    n=alive.sum()
    if n==0: break
    b[alive]+=rng.choice(xs,size=n,p=ps)-1
    dead=alive&(b<=0); life[dead]=r; alive&=~dead
print("rounds until a 100-bet bankroll is gone (%d sims, cap %d rounds): pct 5/25/50/75"%(S2,MAXR),np.percentile(life,[5,25,50,75]),"P(still alive at 500)=%.3f at 1000=%.3f at 3000=%.3f"%(np.mean(life>500),np.mean(life>1000),np.mean(life>=MAXR)),"P(broke within 300)=%.4f"%np.mean(life<=300))
# cap table for every option (exact)
P=exact_masks(thr)
for r,G in GOPT.items():
    d=payout_dist(thr,mirror([G,25,9,2,1]),P); X=np.array(list(d)); p=np.array(list(d.values()))
    print(r,"max total",X.max(),"uncapped max bet",round(25000/X.max(),2)," RTP at bet:",{bet:round(100*float((np.minimum(X,25000/bet)*p).sum()),4) for bet in (20,25,50,100,250)})
