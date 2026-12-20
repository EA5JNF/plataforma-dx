"""Comprueba las zonas del formato 4 contra el formato 3 descargado y los niveles 0 y 10 calculados, byte a byte."""
import lzma,json,os
import numpy as np
SRC="/tmp/claude-0/vc/dl/hubs/v3";LOW="/tmp/claude-0/vc/llow";DST="/tmp/claude-0/vc/pack4/v4"
REF3={0:1,2:1,4:3,5:4};REF4={0:1,1:2,2:3,4:3,6:5,7:6};bad=0;nz=0;tot=0
def dec(path,refs,nl):
    F={k:np.frombuffer(lzma.decompress(open(path.format(k),"rb").read()),np.uint8) for k in range(nl)};D={}
    def get(k):
        if k in D:return D[k]
        D[k]=F[k] if k not in refs else ((F[k].astype(np.int16)+get(refs[k]))%256).astype(np.uint8);return D[k]
    return [get(k) for k in range(nl)]
for z in sorted(os.listdir(SRC)):
    j=json.load(open(f"{DST}/{z}/idx.json"));j3=json.load(open(f"{SRC}/{z}/idx.json"))
    assert j["ssn"]==[0,10,20,40,60,80,100,140] and j["fmt"]==4 and j["n"]==j3["n"]
    assert all((a<0 and b<0) or (a//j3["blk"]==b//j["blk"]) for a,b in zip(j3["os"]+j3["ol"],j["os"]+j["ol"]))
    for m in range(1,13):
        A=dec(f"{DST}/{z}/m{m:02d}s{{}}.lzma",REF4,8);B=dec(f"{SRC}/{z}/m{m:02d}s{{}}.lzma",REF3,6)
        B=[np.frombuffer(open(f"{LOW}/{z}/m{m:02d}s0.bin","rb").read(),np.uint8),np.frombuffer(open(f"{LOW}/{z}/m{m:02d}s10.bin","rb").read(),np.uint8)]+B
        for k in range(8):
            if A[k].tobytes()!=B[k].tobytes():bad+=1;print("DISTINTO",z,m,k)
        if open(f"{DST}/{z}/m{m:02d}h.lzma","rb").read()!=open(f"{SRC}/{z}/m{m:02d}h.lzma","rb").read():bad+=1;print("DISTINTO",z,m,"h")
        tot+=9
    nz+=1
print("zonas",nz,"archivos",tot,"distintos",bad)
