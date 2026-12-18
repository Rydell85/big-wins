from eng5 import *
q=[1/16,4/16,6/16,4/16,1/16]
for name,qq in (("edge",q[0]),("mid",q[1]),("centre",q[2])):
    print(name,"mean",100*qq," ".join(f"{t}:{tail(qq,t):.4g}" for t in range(1,70) if 5e-6<tail(qq,t)<0.95))
