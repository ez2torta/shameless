#!/usr/bin/env python3
"""Comprime los escenarios al formato VQ del chip grafico de la Dreamcast (pide numpy).

  escenarios.py <Data/game/b/bg> <carpeta de salida>

Cada .bin trae capas de 512x512 a 8 bits, con su paleta. Sale un .kvq por escenario: cabecera
("KVQ1", capas, lado, donde parten), 256 bytes por capa con que casillas de 16x16 tienen algo y
cuales tienen huecos, y por capa un libro de 256 bloques de 2x2 (ARGB1555, 2 KB) y un byte por
bloque, en el orden del chip. Lo recortado queda exacto; los colores se aproximan. Con perdida:
25 a 46 dB. Lo lee cargar_vq en dibujo.h."""
import os
import struct
import sys

import numpy as np
from multiprocessing import Pool
perm=np.array([(i&~0x18)|((i&8)<<1)|((i&16)>>1) for i in range(256)])
def capas(f):
    b=np.fromfile(f,np.uint8);base,=struct.unpack_from('<I',b,0);n,=struct.unpack_from('<I',b,base)
    of=struct.unpack_from('<%dI'%n,b,base+4);tam=(of[1]-of[0]) if n>1 else 263168
    lado=512 if tam>=263168 else 256;L=[]
    for o in of:
        o+=base;p=b[o:o+1024].reshape(256,4)[perm]>>3
        L.append((p[:,:3].astype(np.uint8),b[o+1024:o+1024+lado*lado].reshape(lado,lado)))
    return lado,L
def vq(a):
    """capa -> (libro 256x4 u16, indices, error medio). Cada forma de recorte tiene sus propias entradas."""
    pal,ix=a;l=ix.shape[0]
    im=pal[ix].astype(np.int32);al=(ix!=0)
    im[~al]=0
    q=lambda x:np.stack([x[0::2,0::2],x[1::2,0::2],x[0::2,1::2],x[1::2,1::2]],-1 if x.ndim==2 else 2)
    B=q(im).reshape(-1,4,3);A=q(al).reshape(-1,4)
    pat=(A*[1,2,4,8]).sum(1);k=B[:,:,0]<<10|B[:,:,1]<<5|B[:,:,2]
    key=np.zeros(len(k),np.int64)
    for j in range(4): key=key<<15|k[:,j]
    key=key<<4|0
    U,inv,cnt=np.unique(np.stack([pat,key],1),axis=0,return_inverse=True,return_counts=True);inv=inv.ravel()
    pr=np.zeros(len(U),int);pr[inv]=np.arange(len(inv))
    X=B[pr].reshape(-1,12).astype(np.float32)*np.tile(np.sqrt([3,4,2]).astype(np.float32),4);P=U[:,0]
    W=cnt.astype(np.float32)
    # arbol: se parte siempre el grupo con mas error
    G=[np.where(P==p)[0] for p in np.unique(P)]
    def med(g): w=W[g];m=(X[g]*w[:,None]).sum(0)/w.sum();v=((X[g]-m)**2*w[:,None]).sum(0);return m,v
    M=[med(g) for g in G]
    while len(G)<256:
        e=[v.sum() if len(g)>1 else 0 for g,(m,v) in zip(G,M)];i=int(np.argmax(e))
        if e[i]<=0: break
        g=G[i];m,v=M[i];d=int(v.argmax());s=X[g,d]>m[d]
        G[i],nuevo=g[s],g[~s];M[i]=med(G[i]);G.append(nuevo);M.append(med(nuevo))
    C=np.array([m for m,_ in M]);cp=np.array([P[g[0]] for g in G]);asg=np.zeros(len(X),int)
    for it in range(8):
        for p in np.unique(P):
            s=np.where(P==p)[0];c=np.where(cp==p)[0]
            for z in range(0,len(s),8192):
                t=s[z:z+8192];dd=(X[t]**2).sum(1)[:,None]-2*X[t]@C[c].T+(C[c]**2).sum(1);asg[t]=c[dd.argmin(1)]
        w=np.bincount(asg,W,256)[:len(C)]
        for d in range(12): 
            s=np.bincount(asg,W*X[:,d],256)[:len(C)];C[:,d]=np.where(w>0,s/np.maximum(w,1),C[:,d])
    c=np.clip(np.rint(C.reshape(-1,4,3)/np.sqrt([3,4,2])),0,31).astype(int)
    a=(cp[:,None]>>np.arange(4))&1
    lib=np.zeros((256,4),np.uint16);lib[:len(c)]=(a<<15|c[:,:,0]<<10|c[:,:,1]<<5|c[:,:,2])*a
    idx=asg[inv].reshape(l//2,l//2).astype(np.uint8)
    e=((c[asg[inv]]-B)**2)[A.astype(bool)]
    return lib,idx,float(e.mean()) if len(e) else 0.
def ver(lib,idx):
    t=lib[idx];l=idx.shape[0]*2;o=np.zeros((l,l),np.uint16);o[0::2,0::2]=t[:,:,0];o[1::2,0::2]=t[:,:,1];o[0::2,1::2]=t[:,:,2];o[1::2,1::2]=t[:,:,3]
    return np.stack([(o>>10&31),(o>>5&31),(o&31),(o>>15)*31],-1).astype(np.uint8)
ab=np.array([sum((i>>b&1)<<2*b for b in range(9)) for i in range(512)])
def uno(x):
    f,sale=x
    l,L=capas(f);masc=b'';dat=b''
    for a in L:
        lib,idx,_=vq(a);n=l//2;tw=np.zeros(n*n,np.uint8);tw[ab[:n,None]|ab[None,:n]<<1]=idx
        op=(ver(lib,idx)[...,3]!=0).reshape(l//16,16,l//16,16);alg=op.any((1,3));fal=~op.all((1,3))
        for m in(alg,fal):
            w=np.zeros(32,np.uint32)
            for y in range(l//16): w[y]=sum(int(m[y,x])<<x for x in range(l//16))
            masc+=w.tobytes()
        dat+=lib.astype('<u2').tobytes()+tw.tobytes()
    cab=struct.pack('<4sIII',b'KVQ1',len(L),l,0).ljust(256,b'\0')+masc
    cab=cab.ljust((len(cab)+2047)//2048*2048,b'\0')
    cab=cab[:12]+struct.pack('<I',len(cab))+cab[16:]
    n=os.path.join(sale,os.path.basename(f).lower()[:-4]+'.kvq')
    open(n,'wb').write(cab+dat);return n,len(cab+dat)

if __name__=='__main__':
    de,sale=sys.argv[1:3]
    os.makedirs(sale,exist_ok=True)
    with Pool() as p:
        for x in p.imap_unordered(uno,[(os.path.join(de,f),sale) for f in sorted(os.listdir(de)) if f.lower().endswith('.bin')]): print(*x,flush=True)
