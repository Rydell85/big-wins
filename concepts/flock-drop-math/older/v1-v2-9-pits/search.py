"""Find boards where G=1000x at 97% and the other RTPs are reached by moving G alone in 100x steps."""
from tails import tail,Q
pg=float(tail(Q[0],5))
out=[]
for tC in range(27,32):
  pc=float(tail(Q[4],tC))
  for tD in range(25,31):
    pd=float(tail(Q[3],tD))
    for D in (1,2,3):
      for tE in range(15,22):
        pe=float(tail(Q[2],tE))
        for E in range(D+1,11):
          for tF in range(8,12):
            pf=float(tail(Q[1],tF))
            for F in list(range(10,20))+list(range(20,101,5)):
              if F<=E*2: continue
              r=100*(pc+2*D*pd+2*E*pe+2*F*pf+2000*pg)
              if 97.002<=r<=97.022:
                hit_ind=1-(1-pc)*(1-pd)**2*(1-pe)**2*(1-pf)**2
                out.append((round(hit_ind,3),tC,tD,tE,tF,D,E,F,round(r,4)))
out.sort(reverse=True)
for o in out: print(o)
