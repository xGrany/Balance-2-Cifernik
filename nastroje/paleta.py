# Prevod na 8bitovou paletu s pruhlednosti, aby prevodnik Zepp uz nic nemenil.
import os,glob,struct,zlib,numpy as np,cv2,sys
from PIL import Image
def chunk(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
def save(p,idx,pal):
    h,w=idx.shape; raw=b''.join(b'\0'+idx[y].tobytes() for y in range(h)); pal=np.vstack([pal,np.zeros((256-len(pal),4),np.uint8)]) if len(pal)<2 else pal
    open(p,'wb').write(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,3,0,0,0))+chunk(b'PLTE',pal[:,:3].tobytes())+chunk(b'tRNS',pal[:,3].tobytes())+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b''))
for p in glob.glob(os.environ.get('FACE',os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/zdroj/cerny')+'/assets/balance2/*.png'):
    if p.endswith('nahled.png'): continue
    a=np.asarray(Image.open(p).convert('RGBA')).copy(); a[a[...,3]==0]=0
    u,inv,cnt=np.unique(a.reshape(-1,4),axis=0,return_inverse=True,return_counts=True); inv=inv.reshape(-1)
    if len(u)>256:
        pm=np.hstack([u[:,:3].astype(np.float32)*u[:,3:]/255,u[:,3:].astype(np.float32)]); rep=np.repeat(np.arange(len(u)),np.minimum(cnt,8))
        _,_,C=cv2.kmeans(pm[rep],255,None,(3,40,.2),2,cv2.KMEANS_PP_CENTERS)
        C=np.vstack([np.zeros((1,4),np.float32),C]); lab=((pm[:,None]-C[None])**2).sum(-1).argmin(1); al=C[:,3:]
        pal=np.hstack([np.where(al>.5,C[:,:3]*255/np.maximum(al,.5),0),al]).round().clip(0,255).astype(np.uint8); idx=lab[inv]
    else: pal,idx=u,inv
    save(p,idx.reshape(a.shape[:2]).astype(np.uint8),pal)
