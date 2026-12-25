import cv2,numpy as np,json
from scipy.signal import find_peaks
from scipy import ndimage as nd
C=dict(ramen0=(90,335),ramen1=(66,346),ramen2=(77,337),ramen3=(78,333),tech0=(65,340),tech1=(71,351),tech2=(87,332),tech3=(73,333),home0=(85,310),home1=(61,331),home2=(112,327),home3=(88,303),homeb0=(72,330),homeb1=(76,341),homeb2=(82,327),homeb3=(78,328),club0=(40,360),club1=(86,316),club2=(87,337),club3=(83,338))
GY=dict(ramen0=566,ramen1=568,ramen2=570,ramen3=574,tech0=552,tech1=562,tech2=563,tech3=567,home0=572,home1=584,home2=563,home3=567,homeb0=558,homeb1=582,homeb2=572,homeb3=579,club0=576,club1=560,club2=567,club3=572)
try: OV=json.load(open('ov.json'))
except: OV={}
out={}; tiles=[]
for n,(a,b) in C.items():
    im=cv2.imread(f'src/{n}.png'); H,W=im.shape[:2]; x0,x1=int(a*2.24),int(b*2.24); g=im.max(2).astype(float)
    L=np.minimum(g[:,x0:x1],110).mean(1); L=nd.gaussian_filter1d(L,3); 
    pk,_=find_peaks(-L,distance=105,prominence=9); pk=[p for p in pk if 90<p<1330]
    G=np.gradient(L); fl=[]
    for p in pk:
        s=max(0,p-34); y=s+int(np.argmin(G[s:p+1])); fl.append(y+3)
    # dernier: sol
    gg=int(GY[n]*2.24); fl=[int(y) for y in fl if y<gg-90]+[gg]
    h,w=H//2,W//2; sm=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA); m=np.full((h,w),cv2.GC_PR_BGD,np.uint8); top=fl[0]//2; gy=fl[-1]//2
    m[top-50:gy,max(0,x0//2-28):x1//2+28]=cv2.GC_PR_FGD; m[top:gy+8,x0//2+4:x1//2-4]=cv2.GC_FGD; m[:max(4,top-75)]=cv2.GC_BGD; m[:,:max(6,x0//2-46)]=cv2.GC_BGD; m[:,min(w-6,x1//2+46):]=cv2.GC_BGD; m[gy+10:]=cv2.GC_BGD; m[:, :6]=cv2.GC_BGD; m[:,-6:]=cv2.GC_BGD
    big=cv2.convertScaleAbs(sm,alpha=2.2)
    cv2.grabCut(big,m,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    f=((m==1)|(m==3)); f=nd.binary_closing(f,iterations=3); f=nd.binary_fill_holes(f); f=nd.binary_opening(f,iterations=1); l,k=nd.label(f); s=nd.sum(f,l,range(k+1)); f=l==(np.argmax(s[1:])+1)
    A=cv2.resize(f.astype(np.uint8)*255,(W,H),interpolation=cv2.INTER_LINEAR); A=cv2.GaussianBlur(A,(0,0),1.2)
    np.save(f'm_{n}.npy',A); ex=[]
    for y in fl:
        r=np.where((A[max(0,y-2):y+14]>128).mean(0)>.6)[0]
        c=(x0+x1)//2
        if len(r)==0: ex.append((x0,x1)); continue
        q=np.split(r,np.where(np.diff(r)>14)[0]+1); q=[t for t in q if t[0]<=c<=t[-1]] or [np.array([x0,x1])]; ex.append((max(x0-50,int(q[0][0])),min(x1+50,int(q[0][-1]))))
    out[n]={'fl':[int(y) for y in fl],'ex':ex,'core':(x0,x1)}
    v=(im*(A[...,None]/255.)+np.array([150,60,150])*(1-A[...,None]/255.)).astype(np.uint8)
    for y,(p,q) in zip(fl,ex): cv2.line(v,(p,y),(q,y),(0,255,255),3); cv2.putText(v,str(y),(p+4,y-6),0,.9,(255,255,255),2)
    cv2.putText(v,n,(8,40),0,1.2,(255,255,255),3); tiles.append(cv2.resize(v,(330,495),interpolation=cv2.INTER_AREA))
    print(n,fl)
json.dump(out,open('bld.json','w'))
for k in (0,1): cv2.imwrite(f'b{k}.png',np.vstack([np.hstack(tiles[k*10+i:k*10+i+5]) for i in(0,5)]))
