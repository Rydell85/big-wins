from math import comb
def tail(n,p,t):
    return sum(comb(n,i)*p**i*(1-p)**(n-i) for i in range(t,n+1))
for rows in (8,10,12):
    print("rows",rows)
    for k in range(rows//2+1):
        q=comb(rows,k)/2**rows
        mean=100*q
        ts=[t for t in range(1,60) if 1e-7<tail(100,q,t)<0.97]
        line=" ".join(f"{t}:{tail(100,q,t):.2e}" for t in ts if tail(100,q,t)<0.9)[:900]
        print(f" k={k} mean={mean:.2f}  {line}")
