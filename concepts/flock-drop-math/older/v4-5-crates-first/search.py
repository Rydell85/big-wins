from eng5 import *
import itertools, numpy as np
rng=np.random.default_rng(3)
q=[1/16,4/16,6/16,4/16,1/16]
X=rng.multinomial(100,q,size=300000)   # sample only used to rank candidates; finalists are computed exactly
res=[]
for c1,c2,m1,m2,e1,e2 in itertools.product((32,33,34),(39,40,41,42,43),(24,25,26),(33,34,35,36),(13,14,15),(17,18,19)):
    pc1,pc2,pm1,pm2,pe1,pe2=tail(q[2],c1),tail(q[2],c2),tail(q[1],m1),tail(q[1],m2),tail(q[0],e1),tail(q[0],e2)
    if not (1/60<2*pm2<1/25): continue
    if not (1/300<2*pe1<1/100): continue
    for ac,am in ((0.2,0.2),(0.4,0.2),(0.2,0.4)):
        base=ac*pc1+2*am*pm1
        for bc in (0.4,0.6,0.8,1.0,1.2,1.6,2.0):
            for bm in (3,4,5,6,8):
                for ae in (16,20,24,30):
                    r=base+bc*pc2+2*bm*pm2+2*ae*pe1
                    rem=0.97-r
                    if not 0.02<=rem<=0.042: continue
                    be=round(rem/(2*pe2)/10)*10
                    if be<300: continue
                    r2=r+2*be*pe2
                    if abs(r2-0.97)>0.0004: continue
                    pay=(X[:,2]>=c1)*ac+(X[:,2]>=c2)*bc
                    for k in (1,3): pay=pay+(X[:,k]>=m1)*am+(X[:,k]>=m2)*bm
                    for k in (0,4): pay=pay+(X[:,k]>=e1)*ae
                    over=(pay>1.001).mean(); eq=(abs(pay-1)<1e-6).mean(); zero=(pay<0.01).mean()
                    res.append((over,eq,zero,(c1,c2,m1,m2,e1,e2),(ac,bc,am,bm,ae,be),r2,2*pm2,2*pe1,2*pe2))
res.sort(reverse=True)
print(len(res))
for r in res[:25]:
    print(f"over {r[0]*100:.1f} eq {r[1]*100:.1f} zero {r[2]*100:.1f} th {r[3]} prizes {r[4]} rtp {r[5]*100:.2f} midbear 1/{1/r[6]:.0f} edgelid 1/{1/r[7]:.0f} edgebear 1/{1/r[8]:.0f}")
