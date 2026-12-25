import cv2,numpy as np,json,base64
from scipy import ndimage as nd
sp=np.load('sp.npy',allow_pickle=True).item(); HD=np.load('hand.npy',allow_pickle=True).item(); sp.update({k:v for k,v in HD.items() if k[0] in 'pvs'}); [sp.pop(k) for k in('pH','pJ','s1')]; B=json.load(open('bld.json')); e=lambda ext,b,o=[]:'data:image/%s;base64,'%ext[1:]+base64.b64encode(cv2.imencode(ext,b,o)[1]).decode()
def mur(a,v,top):
    # façades nettes : tout ce qui dépasse du mur est coupé, puis on dessine un vrai mur vertical et le bout des dalles
    H=a.shape[0]; ex=np.array(v['ex']); fl=[f-top for f in v['fl']]; y0=fl[0]; cv_=(a[y0:-14,:,3]>200).mean(0); ok=np.where(cv_>=.95*np.median(cv_[330:560]))[0]; L=(int(ok[0])+1)//2*2; R=int(ok[-1])//2*2; print('mur',L,R,ex[:,0].min(),ex[:,1].max())
    a[:,:L-4]=0; a[:,R+4:]=0; a[y0:,:L]=0; a[y0:,R:]=0
    b=a[y0:,L:R]; A=b[...,3:].astype(np.float32)/255; b[...,:3]=(b[...,:3]*A+np.array([26,22,16])*(1-A)).astype(np.uint8); b[...,3]=255
    rng=np.random.RandomState(L*7+R)
    # un simple bord sombre, de la teinte des dalles : il ferme l'immeuble sans se faire remarquer
    for x,s in((L-4,1),(R+4,-1)):
        def B(x0,x1,ya,yb,c): x0,x1=(x+x0,x+x1) if s>0 else (x-x1,x-x0); a[max(0,ya):yb,x0:x1]=(*c,255)
        B(0,8,y0,H,(17,15,10)); B(0,2,y0,H,(9,8,5))
        for f in fl[:-1]: B(0,8,f,f+20,(12,10,7))
    v['ex']=[[L-4,R+4]]*len(ex); return a,L,R
out={'b':{},'s':{},'sky':[]}
for n,v in B.items():
    im=cv2.imread(f'src/{n}.png'); A=np.load(f'h_{n}.npy'); top=max(0,int(np.where((A>40).any(1))[0][0])-2); bot=min(1344,v['fl'][-1]+14); ed=(A>0)&~nd.binary_erosion(A>0); im2=im.copy(); im2[ed]=(im2[ed]*.4).astype(np.uint8); a,ML,MR=mur(np.dstack([im2,A])[top:bot].copy(),v,top)
    q=(im*(A[...,None]>200)).astype(np.float32); sm=cv2.resize(q,(112,168),interpolation=cv2.INTER_AREA); L=sm.max(2)*(.5+.5*(sm.max(2)-sm.min(2))/(sm.max(2)+1)); L=cv2.GaussianBlur(L,(0,0),1.2); la=[]
    for _ in range(40):
        if len(la)>8: break
        y,x=np.unravel_index(np.argmax(L),L.shape)
        if L[y,x]<62: break
        if not ML<x*8+4<MR: L[y,x]=0; continue
        c=sm[max(0,y-1):y+2,max(0,x-1):x+2].reshape(-1,3).mean(0)[::-1]; c=c/c.max(); la.append([int(x*8+4),int(y*8+4)]+[round(float(z),2) for z in c]+[round(float(L[y,x])/255,2)]); yy,xx=np.ogrid[:168,:112]; L[(yy-y)**2+(xx-x)**2<150]=0
    out['b'][n]={'src':e('.webp',a,[cv2.IMWRITE_WEBP_QUALITY,84]),'top':top,'h':bot-top,'fl':v['fl'],'ex':v['ex'],'la':la}
for i,n in enumerate(['night0','dusk0','night2','dusk2','night1','dusk3','night3','dusk1']): out['sky'].append(e('.webp',cv2.imread(f'src/{n}.png')[(56 if n=='night0' else 30 if n=='night2' else 0):],[cv2.IMWRITE_WEBP_QUALITY,80]))
DK=dict(pA=30,pB=16,pC=28,pE=54,pF=36,pH=36,pI=36,pJ=20,pL=20,pN=34)
FO=np.load('foes.npy',allow_pickle=True).item(); TW=HD
for n,(a,m) in FO.items(): out['s'][n]={'src':e('.png',a),'w':a.shape[1],'h':a.shape[0],**m}
for n in('t0','t1','t2','t3','t4','t7','u2'): out['s'][n]={'src':e('.webp',TW[n],[cv2.IMWRITE_WEBP_QUALITY,88]),'w':TW[n].shape[1],'h':TW[n].shape[0]}
for n,a in sp.items():
    if n in FO or n[:4] in('oni0','oni1','oni2','oni3','roni','lant','teng','spid') or n in('spid0','teng0','pD','pM','v1'): continue
    out['s'][n]={'src':e('.webp',a,[cv2.IMWRITE_WEBP_QUALITY,90]) if n[0]=='p' else e('.png',a),'w':a.shape[1],'h':a.shape[0],**({'d':DK[n]} if n in DK else {})}
# perso : le corps sans les jambes
a=np.load('hero.npy'); l=a[...,:3].max(2); yy,xx=np.mgrid[:1024,:1024]; m=a[...,3]>0
m&=~((yy>735)&((xx<378)|(xx>592)|(l<70))); m&=~((xx>553)&(yy>455)&(l<92)); m&=~((xx>600)&(yy>455)); m=nd.binary_opening(m,iterations=2); lb,k=nd.label(m); m=np.isin(lb,np.where(nd.sum(m,lb,range(k+1))>500)[0])&(lb>0)
b=np.dstack([a[...,:3],m.astype(np.uint8)*255])[190:790,220:700]; K=.0815; h,w=round(600*K),round(480*K); al=b[...,3:].astype(np.float32)/255; c=cv2.resize(b[...,:3]*al,(w,h),interpolation=cv2.INTER_AREA); A=cv2.resize(al,(w,h),interpolation=cv2.INTER_AREA); hb=np.dstack([np.clip(c/np.maximum(A,.05)[...,None]*1.08,0,255),(A>.45)*255]).astype(np.uint8)
at=cv2.imread('hero_atlas.png',-1); out['s']['hero']={'src':e('.png',at),**json.load(open('hero_atlas.json'))}
json.dump(out,open('art.json','w')); import os; print(os.path.getsize('art.json')/1e6,'Mo', w,h)
S=np.full((620,1500,3),(150,60,150),np.uint8); x=6
def put(o,x,y,k):
    o=cv2.resize(o,None,fx=k,fy=k,interpolation=cv2.INTER_NEAREST); h,w=o.shape[:2]; t=S[y:y+h,x:x+w]; o=o[:t.shape[0],:t.shape[1]]; A=o[...,3:]/255.; t[:]=(t*(1-A)+o[...,:3]*A).astype(np.uint8); return w
put(hb,1220,6,6)
for n in('pA','pE','pI'): x+=put(sp[n],x,6,.9)+8
x=6
for n in('pN','pF'): x+=put(sp[n],x,220,.8)+8
x=6
for n in sp:
    if n[0] in 'vsag' and n[:4]!='spid' or n in('l0','l1','l2','oni2','spid2','teng2','lant2'): x+=put(sp[n],x,430,1)+6
cv2.imwrite('c.png',S)
