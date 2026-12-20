"""Formato 4 de las zonas VOACAP (hubs/v4/<zona>/), 2.13.18:
 - 8 niveles de manchas: 0, 10, 20, 40, 60, 80, 100 y 140 (el formato 3 tenía 6, desde 20).
 - Datos exactos: lo que se lee es idéntico, byte a byte, a lo que calculó VOACAP.
 - Niveles 3 (40) y 5 (80) enteros; 2 (20) y 4 (60) como diferencia con el 3; 1 (10) con el 2 y 0 (0) con el 1; 6 (100) con el 5
   y 7 (140) con el 6. Cada nivel con su propia dispersión día a día (DL/DU).
 - Bloque por camino: niveles 0 a 4, ángulos y alturas, niveles 5 a 7.
 - Compresión LZMA (formato .lzma clásico).
Entrada: el formato 3 descargado (dl/hubs/v3) y los niveles 0 y 10 calculados con genlow.py (llow)."""
import lzma,json,os,sys
import numpy as np
SRC="/tmp/claude-0/vc/dl/hubs/v3";LOW="/tmp/claude-0/vc/llow";DST="/tmp/claude-0/vc/pack4/v4"
NB=11;NP=1+2*NB;HSZ=1+NB*3;SSZ=24*HSZ;HOPSZ=24*NB*2
REF3={0:1,2:1,4:3,5:4};REF4={0:1,1:2,2:3,4:3,6:5,7:6}
def Z(b):
    # lc=1 y pb=0 en lugar de los valores por omisión (3 y 2): un 1 % menos en estos datos, que son diferencias entre niveles
    return lzma.compress(b,format=lzma.FORMAT_ALONE,filters=[{"id":lzma.FILTER_LZMA1,"preset":9|lzma.PRESET_EXTREME,"lc":1,"lp":0,"pb":0}])
def dec3(z,m):
    F={k:np.frombuffer(lzma.decompress(open(f"{SRC}/{z}/m{m:02d}s{k}.lzma","rb").read()),np.uint8) for k in range(6)};D={}
    def get(k):
        if k in D:return D[k]
        D[k]=F[k] if k not in REF3 else ((F[k].astype(np.int16)+get(REF3[k]))%256).astype(np.uint8);return D[k]
    return [get(k) for k in range(6)]
def zone(z):
    o=os.path.join(DST,z)
    if os.path.exists(o+"/idx.json"):return "ya"
    if not os.path.exists(f"{LOW}/{z}/m12s10.bin"):return "sin niveles bajos"
    j=json.load(open(f"{SRC}/{z}/idx.json"));n=j["n"]
    if int(open(f"{LOW}/{z}/n.txt").read())!=n:return "n distinto"
    os.makedirs(o,exist_ok=True)
    for m in range(1,13):
        L3=dec3(z,m)  # 20,40,60,80,100,140
        L=[np.frombuffer(open(f"{LOW}/{z}/m{m:02d}s0.bin","rb").read(),np.uint8),np.frombuffer(open(f"{LOW}/{z}/m{m:02d}s10.bin","rb").read(),np.uint8)]+L3
        assert all(len(x)==n*24*NP for x in L)
        # niveles nuevos: 0 respecto al 1 y 1 respecto al 2 (SSN 20)
        for k in (0,1):
            v=((L[k].astype(np.int16)-L[REF4[k]].astype(np.int16))%256).astype(np.uint8)
            open(f"{o}/m{m:02d}s{k}.lzma","wb").write(Z(np.ascontiguousarray(v).tobytes()))
        # los 6 del formato 3 ya están guardados igual (20 y 60 respecto a 40, 100 respecto a 80, 140 respecto a 100): se copian tal cual, con el número + 2
        for k in range(6):open(f"{o}/m{m:02d}s{k+2}.lzma","wb").write(open(f"{SRC}/{z}/m{m:02d}s{k}.lzma","rb").read())
        open(f"{o}/m{m:02d}h.lzma","wb").write(open(f"{SRC}/{z}/m{m:02d}h.lzma","rb").read())
    blk3=j["blk"];blk=5*SSZ+HOPSZ+3*SSZ
    j["os"]=[x//blk3*blk if x>=0 else -1 for x in j["os"]];j["ol"]=[x//blk3*blk if x>=0 else -1 for x in j["ol"]]
    j["ssn"]=[0,10,20,40,60,80,100,140];j["blk"]=blk;j["fmt"]=4
    json.dump(j,open(o+"/idx.json","w"),separators=(",",":"));return "ok"
if __name__=="__main__":
    zs=sorted(os.listdir(SRC));part,np_=int(sys.argv[1]),int(sys.argv[2])
    for z in zs[part::np_]:print(z,zone(z),flush=True)
