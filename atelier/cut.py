import cv2,numpy as np,json
from scipy import ndimage as nd
def prem(a,w,h):
    al=a[...,3:].astype(np.float32)/255; c=cv2.resize(a[...,:3].astype(np.float32)*al,(w,h),interpolation=cv2.INTER_AREA); A=cv2.resize(al,(w,h),interpolation=cv2.INTER_AREA)
    return np.dstack([np.clip(c/np.maximum(A,.02)[...,None],0,255),A*255]).astype(np.uint8)
def key(im,sh=.3):
    f=cv2.GaussianBlur(im,(0,0),.7).astype(np.float32); H,W=f.shape[:2]; b=np.median(np.r_[f[:12].reshape(-1,3),f[-12:].reshape(-1,3)],0)
    n=f/(np.linalg.norm(f,axis=2,keepdims=True)+1e-3); d=1-(n@(b/np.linalg.norm(b))); lum=(f@b)/(b@b)
    bg=((d<.02)&(lum>.62))|((d<.05)&(lum>sh)&(lum<1.1)&(f[...,1]>f[...,2]*1.5)&(f[...,1]>f[...,0]*1.08)); l,k=nd.label(bg); sz=nd.sum(bg,l,range(k+1)); keep=np.isin(l,np.where(sz>60)[0])&bg&(l>0)
    return ~keep
sp={}; vis=[]; HI={}
# --- ennemis
T=['oni','ronin','lant','spid','teng','daru']; HT=dict(oni=52,ronin=60,lant=50,spid=42,teng=58,daru=120)
for s in range(4):
    im=cv2.imread(f'src/foe{s}.png'); m=key(im); m=nd.binary_opening(m,iterations=1)
    for i,t in enumerate(T):
        X=[0,450,900,1344] if s!=1 else [0,400,900,1344]; r,c=divmod(i,3); q=np.zeros_like(m); q[r*448:(r+1)*448,X[c]:X[c+1]]=m[r*448:(r+1)*448,X[c]:X[c+1]]
        # composantes: cellule dilatée, on garde ce qui touche le gros morceau
        l,k=nd.label(nd.binary_dilation(q,iterations=5)); sz=nd.sum(q,l,range(k+1)); g=q&(l==np.argmax(sz[1:])+1); ys,xs=np.where(g); a=np.dstack([im,g.astype(np.uint8)*255])[ys.min():ys.max()+1,xs.min():xs.max()+1]
        # liseré vert retiré
        e=(a[...,3]>0)&~nd.binary_erosion(a[...,3]>0,iterations=2); gr=a[...,1].astype(int)-np.maximum(a[...,0],a[...,2]); a[...,1]=np.where(e&(gr>0),np.maximum(a[...,0],a[...,2]),a[...,1])
        z=a[int(a.shape[0]*.93):]; tl=(z[...,2]<70)&(z[...,1]>62)&(z[...,0]>62)&(np.abs(z[...,1].astype(int)-z[...,0])<75); z[...,3][tl]=0
        if t=='daru': a[...,3]=nd.binary_fill_holes(a[...,3]>0)*255
        ys,xs=np.where(nd.binary_opening(a[...,3]>0,iterations=1)); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
        HI[f'{t}{s}']=a.copy()
        h=HT[t]; w=round(a.shape[1]*h/a.shape[0]); o=prem(a,w,h); o[...,3]=np.where(o[...,3]>120,255,0); sp[f'{t}{s}']=o
# --- passerelles sur fond noir
R={'A':('plat0',8,12,240,95),'B':('plat0',280,20,526,103),'C':('plat0',566,12,776,104),'D':('plat0',8,100,240,252),'E':('plat0',270,120,526,252),'F':('plat0',564,140,780,250),'H':('plat2',428,150,652,275),'I':('plat2',264,298,537,372),'J':('plat2',590,20,797,125),'L':('plat3',234,26,338,98),'M':('plat3',372,30,540,105),'N':('plat3',36,150,222,235)}
meta={}
for n,(f,x,y,X,Y) in R.items():
    im=cv2.imread(f'src/{f}.png'); a=im[int(y*1.68):int(Y*1.68),max(0,int(x*1.68)):int(X*1.68)]; g=a.max(2); th=16 if f!='plat2' or n=='J' else 44
    so=nd.binary_opening(nd.binary_closing(np.pad(g>th+16,9),iterations=2),iterations=2)[9:-9,9:-9]; al=np.maximum(cv2.GaussianBlur(so.astype(np.float32),(0,0),.7),np.clip((g.astype(np.float32)-14-(th-16))/60,0,1)); m=nd.binary_closing(np.pad(g>th,9),iterations=5)[9:-9,9:-9]; l,k=nd.label(m); sz=nd.sum(m,l,range(k+1)); m=l==np.argmax(sz[1:])+1; ys,xs=np.where(m); m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]; a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]; al=al[ys.min():ys.max()+1,xs.min():xs.max()+1]
    cov=(a.max(2)>30).mean(1); cov=nd.uniform_filter1d(cov,5); 
    sp['p'+n]=np.dstack([a,(al*m*255).astype(np.uint8)]); meta['p'+n]={'cov':[round(float(v),2) for v in cov[:70:4]]}
# --- objets
P={'v0':('prop0',280,314,380,500,.34),'v1':('prop0',508,300,610,500,.34),'v2':('prop1',676,279,768,498,.34),'v3':('prop3',388,266,520,510,.32),'l0':('prop0',230,36,330,152,.36),'l1':('prop1',247,104,324,246,.36),'l2':('prop2',164,38,254,224,.32),'s0':('prop1',364,54,436,170,.6),'s1':('prop2',393,59,470,244,.45),'s2':('prop3',22,34,98,228,.55),'s3':('prop3',130,34,204,236,.55),'s4':('prop1',62,48,128,184,.5),'a0':('prop1',456,50,573,142,.3),'a1':('prop3',408,42,544,128,.28),'g0':('prop2',328,258,462,418,.36),'g1':('prop1',522,326,646,502,.4)}
for n,(f,x,y,X,Y,k) in P.items():
    im=cv2.imread(f'src/{f}.png'); p=14; x,y,X,Y=[int(v*1.68) for v in(x,y,X,Y)]; x0,y0=max(0,x-p),max(0,y-p); a=im[y0:Y+p,x0:X+p].copy(); m=np.zeros(a.shape[:2],np.uint8); cv2.grabCut(cv2.convertScaleAbs(a,alpha=1.5),m,(x-x0,y-y0,X-x,Y-y),np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_RECT)
    g=nd.binary_fill_holes((m&1)==1) if n[0]!='g' else (m&1)==1; g=nd.binary_opening(g,iterations=2 if n[0]!='g' else 1); l,q=nd.label(g); g=l==np.argmax(nd.sum(g,l,range(q+1))[1:])+1; ys,xs=np.where(g); a=np.dstack([a,g.astype(np.uint8)*255])[ys.min():ys.max()+1,xs.min():xs.max()+1]; sp[n]=prem(a,max(1,int(a.shape[1]*k)),max(1,int(a.shape[0]*k)))
# --- perso
im=cv2.imread('src/hero3.png'); m=key(im,.12); m[868:]=False; m=nd.binary_opening(m,iterations=1); l,k=nd.label(nd.binary_dilation(m,iterations=4)); m&=l==np.argmax(nd.sum(m,l,range(k+1))[1:])+1; a=np.dstack([im,m.astype(np.uint8)*255])
e=m&~nd.binary_erosion(m,iterations=4); gr=a[...,1].astype(int)-np.maximum(a[...,0],a[...,2]); a[...,1]=np.where(e&(gr>0),np.maximum(a[...,0],a[...,2]),a[...,1])
np.save('hi.npy',HI,allow_pickle=True); np.save('hero.npy',a); np.save('sp.npy',sp,allow_pickle=True); json.dump(meta,open('meta.json','w'))
S=np.full((1500,1500,3),(150,60,150),np.uint8); x=y=8; rh=0
for n,o in list(sp.items())+[('hero',cv2.resize(a[180:890,220:820],None,fx=.5,fy=.5))]:
    k=2 if n[0] not in 'pvlsagh' or n[:4] in('lant','spid') else 1; o=cv2.resize(o,None,fx=k,fy=k,interpolation=cv2.INTER_NEAREST); h,w=o.shape[:2]
    if x+w>1490: x=8; y+=rh+20; rh=0
    if y+h<1500: t=S[y:y+h,x:x+w]; A=o[...,3:]/255.; t[:]=(t*(1-A)+o[...,:3]*A).astype(np.uint8); cv2.putText(S,n,(x,y+h+14),0,.45,(255,255,255),1)
    x+=w+10; rh=max(rh,h)
cv2.imwrite('c.png',S)
for k,v in meta.items(): print(k,sp[k].shape[:2],v['cov'])
