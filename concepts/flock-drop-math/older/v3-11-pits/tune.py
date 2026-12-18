from eng import *
import itertools, numpy as np, json
def mk_A(r2,r1,r0): return (10,{5:[(21,0.2)],4:[(20,0.2)],3:[(15,0.8)],2:[(10,r2)],1:[(6,r1)],0:[(3,r0)]})
def mk_C(o1,o2,e1,e2): return (8,{4:[(23,0.2)],3:[(21,0.2)],2:[(14,0.8)],1:[(8,o1),(10,o2)],0:[(4,e1),(5,e2)]})
def best(mk,grids,target,pref):
    bestv=None
    for vals in itertools.product(*grids):
        R,st=mk(*vals); r=rtp_exact(R,st)
        err=abs(r-target)
        if err>0.00025: continue
        cost=sum(abs(v-p)/p for v,p in zip(vals,pref))
        if bestv is None or cost<bestv[0]: bestv=(cost,vals,r)
    return bestv
rg=lambda a,b,s:[round(a+i*s,1) for i in range(int(round((b-a)/s))+1)]
res={}
for name,mk,g1,p1,g2,p2 in [
  ("A (11 pits, one lid each)",mk_A,[rg(4,10,.2),rg(30,50,1),rg(120,180,5)],(7,40,150),[rg(4,12,.2),rg(30,50,1),rg(50,80,5)],(8,40,75)),
  ("C (9 pits, gold plate under outer and edge lids)",mk_C,[rg(3,7,.2),rg(20,30,1),rg(25,40,1),rg(250,350,10)],(4.4,25,30,300),[rg(3,8,.2),rg(20,30,1),rg(25,40,1),rg(60,75,5)],(5,25,30,75))]:
    print("==",name)
    for tier,grids,pref,cap in (("tier1",g1,p1,500),("tier2",g2,p2,100)):
        for T in (98,97,96,94,92):
            b=best(mk,grids,T/100,pref)
            if not b: print(tier,T,"NO FIT"); continue
            R,st=mk(*b[1]); o,d=summary(R,st,f"{tier} {T}% prizes {b[1]}",cap=cap); show(o)
            res[f"{name}|{tier}|{T}"]=dict(prizes=b[1],rtp_capped=o['rtp'],rtp_uncapped=o['rtp_formula'],sd=o['sd'],over=o['over'],under=o['under'],equal=o['equal'])
json.dump(res,open("tune.json","w"),indent=1)
