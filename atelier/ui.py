import cv2,numpy as np,json,base64
D='/mnt/user-data/uploads/midjourney_Cyberpunk_Retro_Game/animation/'
def F(d,k,c=6): a=S[d]; r,q=divmod(k,c); return a[r*128:r*128+128,q*128:q*128+128].copy()
S={d:cv2.imread(D+d+'/sheet.png',-1) for d in('combo_blue','drop_loading','health-bar','scoring_red','solar-flare','starfall-blue','starfall-pyre')}
def grid(l,c): h,w=l[0].shape[:2]; r=-(-len(l)//c); o=np.zeros((r*h,c*w,4),np.uint8); [o.__setitem__((slice(i//c*h,i//c*h+h),slice(i%c*w,i%c*w+w)),f) for i,f in enumerate(l)]; return o
O={}
# flammes du combo : on retire le × et le chiffre, le jeu écrit les siens
L=[]
for k in range(36):
    f=F('combo_blue',k); b=f[...,:3].astype(int); m=np.zeros((128,128),np.uint8); z=(slice(43,73),slice(46,83)); q=(b.min(2)>225)|((b.max(2)<75)&(f[...,3]>150)); q2=np.zeros_like(q); q2[z]=q[z]; m[q2]=255; m=cv2.dilate(m,np.ones((3,3),np.uint8)); m[73:]=0; m[72]=0
    # l'étoile en haut à droite du chiffre reste
    m[:43]=0; c=cv2.inpaint(f[...,:3],m,3,cv2.INPAINT_TELEA); a=cv2.inpaint(f[...,3],m,3,cv2.INPAINT_TELEA); L.append(np.dstack([c,a])[18:102,22:106])
O['combo']=(grid(L,12),84,84)
O['gauge']=(grid([F('drop_loading',k)[20:106,44:88] for k in range(36)],12),44,86)
h=F('health-bar',35); f0=F('health-bar',0); h[61:69,32:112]=(18,21,21,255); h[61:69,39:112:8]=(48,20,43,255); h[36:50,70:92]=0
O['hp']=(np.hstack([h[36:80,6:122],f0[36:80,6:122]]),116,44)
s=F('scoring_red',35); s[52:78,28:100]=s[52:78,24:25]; O['score']=(s[44:84,12:116],104,40)
O['sun']=(grid([F('solar-flare',k) for k in range(27)],9),128,128)
A=[]
for n in('blue','pyre'):
    co=[]
    for k in range(1,16):
        f=F('starfall-'+n,k); v=f[...,:3].min(2).astype(float)*(f[...,3]>200); y,x=np.unravel_index(np.argmax(cv2.GaussianBlur(v,(0,0),2)),v.shape); g=np.zeros((160+128,160+128,4),np.uint8); g[80:208,80:208]=f; co.append(g[y+80-62:y+80+18,x+80-62:x+80+18])
    O['com_'+n]=(grid(co,15),80,80); O['hit_'+n]=(grid([F('starfall-'+n,k)[26:,27:][:102,:101] for k in range(16,27)],11),101,102)
# le missile noir : même forme, violet très sombre bordé de clair
V=O['com_blue'][0].copy(); l=V[...,:3].max(2,keepdims=True)/255.; s=V[...,:3].min(2,keepdims=True)/255.; V[...,:3]=np.clip(np.array([92,34,58])*(.45+l*.8)+np.array([255,225,235])*np.clip(s*1.5-.35,0,1),0,255); O['com_void']=(V,80,80)
for n in('combo','gauge','com_blue','com_pyre','com_void','hit_blue','hit_pyre','hp','score'): O.pop(n)
out={}
for n,(a,w,hh) in O.items():
    ok,b=cv2.imencode('.webp',a,[cv2.IMWRITE_WEBP_QUALITY,101]); out[n]={'src':'data:image/webp;base64,'+base64.b64encode(b).decode(),'w':w,'h':hh,'c':a.shape[1]//w}; print(n,a.shape,len(b)//1024,'Ko')
json.dump(out,open('ui.json','w'))
def sh(a): A=a[...,3:]/255.; return (np.full(a.shape[:2]+(3,),60)*(1-A)+a[...,:3]*A).astype(np.uint8)
r=[sh(O[n][0])[:, :1008] for n in ('sun',)]; W=max(i.shape[1] for i in r); cv2.imwrite('/tmp/u.png',np.vstack([cv2.copyMakeBorder(i,0,4,0,W-i.shape[1],0) for i in r]))
