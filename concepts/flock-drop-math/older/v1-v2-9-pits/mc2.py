"""Monte Carlo check of the revised board: each chicken bounces 8 times; drop order kept, so the
moment each lid breaks is known. Volley v (1..10) = chickens 10(v-1)+1 .. 10v."""
import numpy as np
T=np.array([5,8,14,21,23,21,14,8,5]); rng=np.random.default_rng(1217)
R=3_000_000; CH=100_000
T1={98:(7.4,385),97:(7.0,390),96:(6.6,400),94:(5.8,410),92:(5.0,425)}
T2={98:(8.6,70),97:(8.2,75),96:(7.8,80),94:(7.2,40),92:(6.4,55)}
pays={(n,t):[] for n in (1,2) for t in T1}; brk=np.zeros(9); first=[]; when=[[] for _ in range(9)]; nl=[]
for c in range(R//CH):
    pits=rng.binomial(8,0.5,size=(CH,100)).astype(np.int8)
    bt=np.full((CH,9),999)
    for k in range(9):
        cs=np.cumsum(pits==k,1); hit=cs[:,-1]>=T[k]
        idx=np.argmax(cs>=T[k],1); bt[hit,k]=idx[hit]
        if c<5: when[k].append(idx[hit]//10+1)
    br=bt<999; brk+=br.sum(0); nl.append(br.sum(1)); first.append(bt.min(1))
    for n,tab in ((1,T1),(2,T2)):
        for t,(F,G) in tab.items():
            x=br@np.array([G,F,.8,.2,.2,.2,.8,F,G]); pays[(n,t)].append(np.minimum(x,500 if n==1 else 100))
print("rounds",R,"break freq",np.round(brk/R,5),"lids/round",np.concatenate(nl).mean())
for (n,t),v in pays.items():
    x=np.concatenate(v); print("tier",n,"option",t,"sim RTP %.3f +-%.3f"%(100*x.mean(),196*x.std()/R**.5),"sd %.2f under %.4f equal %.4f above %.4f"%(x.std(),np.mean((x>0)&(x<0.999)),np.mean(abs(x-1)<1e-9),np.mean(x>1.001)))
f=np.concatenate(first); f=f[f<999]; v=f//10+1
print("first lid breaks: volley distribution",{i:round(float(np.mean(v==i)),4) for i in range(1,11)},"median volley",np.median(v),"median chicken",np.median(f)+1)
for k in range(5):
    w=np.concatenate(when[k]+when[8-k]) if k<4 else np.concatenate(when[4])
    print("pit",k,"when it breaks: median volley",np.median(w) if len(w) else None,"10-90 pct",np.percentile(w,[10,90]) if len(w) else None)
