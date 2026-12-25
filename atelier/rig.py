import cv2,numpy as np,json,math,base64
from scipy import ndimage as nd
from scipy.interpolate import CubicSpline
U=8.29; Z=6; W,H=126,117   # px image par unité, px de rendu par unité, taille d'une case en unités
OX,OY=66,108               # origine (pieds) dans la case
src=np.load('hero.npy').astype(np.float32); l=src[...,:3].max(2); yy,xx=np.mgrid[:1024,:1024]; m=src[...,3]>0
# --- morceaux
head=m&((yy<322)&~((yy>283)&(xx<572)&(l>105)))&~((yy>300)&(l>95))
sheath=m&(l<78)&(((xx<418)&(yy>470)&(yy<585))|((xx>572)&(yy>385)&(yy<462)))
arm=m&(xx>455)&(xx<534)&(yy>466)&(yy<606)&(l<100)
coat=m&~head&~nd.binary_dilation(sheath,iterations=2)&~((xx>553)&(yy>455)&(l<92))&~((xx>600)&(yy>440))&~((yy>735)&((xx<378)|(xx>592)|(l<70)))&(yy>275)&~((xx>572)&(yy>385)&(yy<462))
coat=nd.binary_opening(coat,iterations=2); lb,k=nd.label(coat); coat=lb==np.argmax(nd.sum(coat,lb,range(k+1))[1:])+1; coat=nd.binary_closing(coat,iterations=7)&(yy<790)
rgb=np.clip(src[...,:3],0,255).astype(np.uint8); hole=(coat&((l<74)&(yy>330)&(yy<700)|nd.binary_dilation(arm,iterations=3)|~m)).astype(np.uint8)
fill=cv2.inpaint(cv2.resize(rgb,(512,512),interpolation=cv2.INTER_AREA),cv2.resize(nd.binary_dilation(hole,iterations=2).astype(np.uint8),(512,512),interpolation=cv2.INTER_NEAREST),6,cv2.INPAINT_TELEA); fill=cv2.resize(fill,(1024,1024))
crgb=np.where(hole[...,None]>0,fill,rgb)
def part(c,mask): a=mask.astype(np.float32)[...,None]; return np.dstack([c.astype(np.float32)*a,a*255])/255
COAT=part(crgb,coat); HEAD=part(rgb,nd.binary_fill_holes(head))
sh=src[770:872,680:812].copy(); shoe=sh/255; shoe[...,:3]*=shoe[...,3:]; R=cv2.getRotationMatrix2D((66,51),-31,1); shoe=cv2.warpAffine(shoe,R,(132,102)); ys,xs=np.where(shoe[...,3]>.5); shoe=shoe[ys.min():ys.max()+1,xs.min():xs.max()+1]
# --- outils de rendu (x vers l'avant, y vers le haut, en unités)
P=lambda x,y:((OX+x)*Z,(OY-y)*Z)
VIS=[None]
def over(C,L):
    C[:]=L+C*(1-L[...,3:])
    if VIS[0] is not None: VIS[0]*=1-L[...,3]   # ce qui passe devant le fourreau le cache
pose_=over
def poly(C,pts,col,a=1):
    L=np.zeros((H*Z,W*Z),np.uint8); cv2.fillPoly(L,[np.array([P(*p) for p in pts],np.float32).round().astype(np.int32)],255,cv2.LINE_AA); q=(L.astype(np.float32)/255*a)[...,None]; over(C,np.concatenate([q*np.array(col[::-1],np.float32)/255,q],2))
def taper(C,a,b,wa,wb,col,a_=1):
    dx,dy=b[0]-a[0],b[1]-a[1]; d=math.hypot(dx,dy) or 1; nx,ny=-dy/d,dx/d; n=9
    pts=[(a[0]+nx*wa/2*math.cos(t)-dx/d*wa/2*math.sin(t),a[1]+ny*wa/2*math.cos(t)-dy/d*wa/2*math.sin(t)) for t in np.linspace(0,math.pi,n)]+[(b[0]-nx*wb/2*math.cos(t)+dx/d*wb/2*math.sin(t),b[1]-ny*wb/2*math.cos(t)+dy/d*wb/2*math.sin(t)) for t in np.linspace(0,math.pi,n)]; poly(C,pts,col,a_)
def warp(C,tex,ang,piv_img,piv,scale=1/U,D=None,sx=1):
    # pose une texture : pivot image -> point, rotation, déformation D(x,y)
    Y,X=np.mgrid[:H*Z,:W*Z].astype(np.float32); ux=X/Z-OX-piv[0]; uy=OY-Y/Z-piv[1]; c,s=math.cos(ang),math.sin(ang)
    rx=(ux*c-uy*s)/scale/sx; ry=-(ux*s+uy*c)/scale; tx=rx+piv_img[0]; ty=ry+piv_img[1]; x,y=tx,ty
    if D:
        for _ in range(9): dx,dy=D(x,y); x=tx-dx; y=ty-dy
    over(C,cv2.remap(tex,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0))
def ik(h,f,L1=20,L2=19.6,b=1):
    dx,dy=f[0]-h[0],f[1]-h[1]; d=min(math.hypot(dx,dy),L1+L2-.2); a=math.atan2(dy,dx); q=math.acos(max(-1,min(1,(L1*L1+d*d-L2*L2)/(2*L1*d)))); t=a+q*b; k=(h[0]+math.cos(t)*L1,h[1]+math.sin(t)*L1); g=math.hypot(f[0]-k[0],f[1]-k[1]); return k,(k[0]+(f[0]-k[0])/g*L2,k[1]+(f[1]-k[1])/g*L2)
def leg(C,hip,foot,pitch,far=0,b=1):
    ank=(foot[0]-2.1,foot[1]+3.8); k,an=ik(hip,ank,b=b); q=.5 if far else 1; T=lambda *c:tuple(v*q for v in c)
    mid=(k[0]+(an[0]-k[0])*.62,k[1]+(an[1]-k[1])*.62)
    taper(C,k,an,3.4,3,T(30,58,58)); taper(C,(k[0]+(an[0]-k[0])*.66,k[1]+(an[1]-k[1])*.66),an,1.2,1.2,T(74,176,148))
    taper(C,hip,k,10,8.6,T(52,41,38)); taper(C,k,mid,8.6,6.4,T(52,41,38)); taper(C,(hip[0]+1.8,hip[1]),(k[0]+1.8,k[1]),2.8,2.6,T(74,60,53)); taper(C,(k[0]+1.4,k[1]),(mid[0]+1,mid[1]),2.4,1.8,T(74,60,53))
    s=shoe.copy(); s[...,:3]*=(.5 if far else .92); warp(C,np.minimum(s,1),pitch,(38,20),(an[0],an[1]+.4),scale=1/U*.76)
def rot(p,a,o): c,s=math.cos(a),math.sin(a); x,y=p[0]-o[0],p[1]-o[1]; return(o[0]+x*c-y*s,o[1]+x*s+y*c)
XL,XR,YT,YB=330,650,500,790; XC=505
def frame(hip=(0,42),lean=0,ff=(9,0),fn=(-7,0),pf=0,pn=0,lag=0,wave=0,ph=0,lift=0,back=0,arm=(-.35,.35),head=0,sx=1,bend=(1,1),grip=None,spin=0,turn=0,farm=None,over=None,saya=1,perch=0,reach=None,tissu=None):
    """lean>0 : vers l'avant. ff/fn : pied proche / lointain."""
    C=np.zeros((H*Z,W*Z,4),np.float32); a=-lean; ip=(520,524)
    leg(C,(hip[0]-1.5,hip[1]-1),fn,pn,1,bend[1]); up=lambda x,y:rot((hip[0]+(x-520)/U*sx,hip[1]+(524-y)/U),a,hip)
    if saya: sx0=238+(1-saya)*322; sy0=552-(1-saya)*116; taper(C,up(sx0,sy0),up(560,436),3.6,3.4,(28,22,24)); taper(C,up(sx0,sy0-2),up(sx0+24,sy0-11),4,4,(96,66,48))
    VIS[0]=np.ones((H*Z,W*Z),np.float32) if saya else None
    if grip is None: taper(C,up(570,432),up(652,402),3.2,3.2,(44,32,32)); [taper(C,up(580+i*20,428-i*7),up(586+i*20,426-i*7),2.2,2.2,(120,92,70)) for i in range(4)]
    if over is None and not perch: leg(C,hip,ff,pf,0,bend[0])
    def D(x,y):
        t=np.clip((y-440)/335,0,1.05); bk=np.clip((560-x)/300,0,1); f=np.sin(ph-3.2*t+(x-400)/110)
        return -lag*U*t**1.6*(.55+.45*bk)+wave*U*t*f, -lift*U*t**1.5-back*U*t*bk*(1+.25*f)+wave*U*.45*t*np.cos(ph-2.6*t+(x-400)/80)
    if tissu is None: warp(C,COAT,-a,ip,hip,D=D,sx=sx)
    else: # le bas du manteau est une chaîne : chaque bande suit son segment, la suivante la recouvre
        top=COAT.copy(); top[YT+10:]=0; n=len(tissu); dy=(YB-YT)/n; pt=[up(XC,YT)]
        th=[t+turn for t in tissu] # angle de chaque bande dans le repère du corps, 0 = vers le bas
        for t in th: pt.append((pt[-1][0]+math.sin(t)*dy/U,pt[-1][1]-math.cos(t)*dy/U))
        for i in range(n-1,-1,-1):
            y0=YT+i*dy; T_=COAT.copy(); T_[:int(y0)]=0; T_[int(y0+dy+34+i*3):]=0; d=th[i]-(th[i-1] if i else -lean); T_[...,:3]*=1-.55*min(.5,abs(d))-.012*i
            warp(C,T_,th[i],(XC,y0),pt[i],sx=1-.02*i)
        warp(C,top,-a,ip,hip,sx=sx)
    warp(C,HEAD,lean*.45-head,(548,318),up(548,318),sx=(1+sx)/2)
    if perch: # le manteau est plaqué entre le dos et le poteau : rien ne dépasse derrière
        yy,xx=np.mgrid[:H*Z,:W*Z].astype(np.float32); X,Y=xx/Z-OX,OY-yy/Z; lim=np.interp(Y,[8,14,30,44,60],[-4,-6.5,-9.5,-10.5,-12]); C*=np.clip((X-lim)*Z*.5+.5,0,1)[...,None]
    if perch: # un pied à plat contre le poteau, genou en avant, le manteau tombe sur la cuisse
        h0=(hip[0]+1.5,hip[1]-3); k=(hip[0]+16.5,25.5); an=(hip[0]-5.5,19.5); mid=(k[0]+(an[0]-k[0])*.6,k[1]+(an[1]-k[1])*.6)
        taper(C,k,an,4.2,3.6,(18,26,26)); taper(C,k,an,3.2,2.8,(38,66,64)); taper(C,mid,an,1.2,1.2,(74,176,148)); taper(C,k,mid,8.6,6.6,(52,41,38)); taper(C,(k[0],k[1]+1.4),(mid[0],mid[1]+1.2),2.4,1.8,(84,68,58))
        taper(C,(an[0]-2.2,an[1]+4.5),(an[0]-2.2,an[1]-6.5),3.6,3.2,(92,58,38)); taper(C,(an[0]-3.4,an[1]+5),(an[0]-3.4,an[1]-7),1.5,1.5,(200,168,120)); taper(C,(an[0]-1,an[1]+1),(an[0]-2.6,an[1]-1),2,2,(180,52,38))
        taper(C,h0,(k[0]-1,k[1]+1.6),14,9.5,(138,126,94)); taper(C,(h0[0]+.6,h0[1]+1.6),(k[0]-1,k[1]+2.6),10,6.4,(204,194,154)); taper(C,(h0[0]+3,h0[1]+3.4),(k[0]-2,k[1]+4.4),3,2,(236,228,196))
    if over is not None: leg(C,(hip[0]+1,hip[1]-3),over,pf,0,1)
    if arm is not None: # bras proche : manche crème puis avant-bras mécanique
        S=up(492,368)
        if reach is not None: tx,ty=reach[0]-S[0],reach[1]-S[1]; d=min(26,math.hypot(tx,ty)); th=math.atan2(ty,tx); q=math.acos(max(-1,min(1,(13.5**2+d*d-13**2)/(2*13.5*d)))); e1=th+q; E=(math.cos(e1)*13.5,math.sin(e1)*13.5); e2=math.atan2(math.sin(th)*d-E[1],math.cos(th)*d-E[0]); arm=(e1+math.pi/2+lean*.5,e2-e1)
        e1=-math.pi/2+arm[0]-lean*.5; E=(S[0]+math.cos(e1)*13.5,S[1]+math.sin(e1)*13.5); e2=e1+arm[1]; Hd=(E[0]+math.cos(e2)*13,E[1]+math.sin(e2)*13); HN[0]=[round(Hd[0]+math.cos(e2)*2,1),round(Hd[1]+math.sin(e2)*2,1)]
        taper(C,E,Hd,4.4,3.8,(26,46,48)); taper(C,(E[0]+math.cos(e2)*4,E[1]+math.sin(e2)*4),Hd,1.3,1.3,(76,190,158)); taper(C,Hd,(Hd[0]+math.cos(e2)*2,Hd[1]+math.sin(e2)*2),5.2,4.6,(20,34,38)); taper(C,S,E,9,9.5,(150,138,104)); taper(C,(S[0]+.6,S[1]+.6),(E[0]+.8,E[1]+.8),6.6,7.2,(208,198,158))
    if turn: C=cv2.warpAffine(C,cv2.getRotationMatrix2D((OX*Z+4*Z,(OY-43)*Z),-math.degrees(turn),1),(W*Z,H*Z))
    if spin: M=cv2.getRotationMatrix2D(((OX)*Z,(OY-23)*Z),-math.degrees(spin),1); C=cv2.warpAffine(C,M,(W*Z,H*Z))
    w,h=int(W/1.5),int(H/1.5); s=cv2.resize(C,(w,h),interpolation=cv2.INTER_AREA); A=s[...,3]; c=s[...,:3]/np.maximum(A,.05)[...,None]; c=np.clip((c-.5)*1.06+.5,0,1); c=np.round(c*40)/40
    o=np.dstack([c*255,(A>.46)*255]).astype(np.uint8)
    if spin:
        r=np.where(o[...,3].any(1))[0][-1]; o=np.roll(o,int(OY/1.5)-r-1,0)
    q=up(505,372)
    if turn and grip: q=rot(q,-turn,(4,43))
    sa=[up(238+(1-saya)*322,552-(1-saya)*116),up(652,402) if grip is None else up(560,436)]
    b0,b1=sa; brut=lambda t_:(b0[0]+(b1[0]-b0[0])*t_,b0[1]+(b1[1]-b0[1])*t_)
    if turn: sa=[rot(z_,-turn,(4,43)) for z_ in sa]
    vis=0
    if saya: # de la pointe vers la garde : on s'arrête dès que le corps passe devant
        for t_ in np.linspace(0,1,60):
            X_,Y_=P(*brut(t_)); X_=int(min(max(X_,0),W*Z-1)); Y_=int(min(max(Y_,0),H*Z-1))
            if VIS[0][Y_,X_]<.5:
                if t_>.06: break
            else: vis=t_
        sa[1]=(sa[0][0]+(sa[1][0]-sa[0][0])*vis,sa[0][1]+(sa[1][1]-sa[0][1])*vis)
    VIS[0]=None; LV.append(round(math.dist(*sa),1) if saya else 0)
    SAB.append([round(v,1) for z_ in sa for v in z_] if saya and vis>0 else 0)
    SHO.append([round(q[0],1),round(q[1],1)])
    hp=up(548,318); ha=-(lean*.45-head); mo=rot((hp[0]+(592-548)/U*(1+sx)/2,hp[1]+(318-309)/U),ha,hp)
    if turn: mo=rot(mo,-turn,(4,43)); ha-=turn
    HAN.append(HN[0]); MOU.append([round(mo[0],1),round(mo[1],1),round(ha,2)]); return o
LV=[]; SAB=[]; SHO=[]; MOU=[]; HAN=[]; HN=[[0,0]]
rad=math.radians
# --- course : pied posé = vitesse du sol exacte, l'autre passe derrière puis devant
DU=.24; HS=16; T=np.array([0,.10,.22,.36,.5,.62,.74,.86,1]); 
sw=np.array([(-HS,0,-.6),(-22,3.5,-.8),(-22,7.5,-.85),(-14,9.2,-.7),(-2,7.5,-.42),(10,4.8,-.15),(18,2.6,.05),(19.5,1,.12),(HS,0,.08)]); cs=CubicSpline(T,sw)
def runfoot(p):
    p%=1
    if p<DU: q=p/DU; return (HS-2*HS*q,0),(.12*(1-q*4) if q<.25 else (0 if q<.6 else -.75*((q-.6)/.4)**1.5)),max(0,(q-.6)/.4)**1.5*3
    v=cs((p-DU)/(1-DU)); return (float(v[0]),float(max(0,v[1]))),float(v[2]),0
AN={}
N=16; L=[]
for i in range(N):
    p=i/N; a,pa,ra=runfoot(p); b,pb,rb=runfoot(p+.5); y=40.2+1.3*math.cos(4*math.pi*(p-DU/2)+math.pi)
    L.append(frame(hip=(1,y),lean=rad(9),ff=(a[0],a[1]+ra),fn=(b[0],b[1]+rb),pf=pa,pn=pb,lag=5,wave=1.2,ph=4*math.pi*p,lift=.5,back=4,arm=(rad(-20+15*math.sin(2*math.pi*p)),rad(30)),head=rad(2)))
AN['run']=L
AN['idle']=[frame(hip=(0,42.2+.5*math.sin(q)),lean=rad(2),ff=(7,0),fn=(-6,0),lag=-3.5+.7*math.cos(q),wave=.9,ph=q,lift=0,back=0,arm=(rad(6+2*math.sin(q)),rad(22))) for q in np.linspace(0,2*math.pi,8,endpoint=False)]
JP=[ # du décollage à la chute : jambe tendue, genoux ramassés, puis le manteau se soulève et les pieds cherchent le sol
 dict(hip=(2,45),lean=rad(15),ff=(11,17),fn=(-15,-1),pf=.1,pn=-1.15,lag=6,lift=-5,back=-3,arm=(rad(-62),rad(20)),sx=.95),
 dict(hip=(2,45),lean=rad(13),ff=(12,20),fn=(-13,5),pf=.05,pn=-1.1,lag=5,lift=-2,back=0,arm=(rad(-55),rad(28)),sx=.96),
 dict(hip=(1,43),lean=rad(13),ff=(12,24),fn=(-7,13),pf=0,pn=-.95,lag=3,lift=3,back=5,arm=(rad(-40),rad(45))),
 dict(hip=(1,42),lean=rad(15),ff=(11,25),fn=(-2,18),pf=.05,pn=-.7,lag=2,lift=8,back=9,arm=(rad(-20),rad(60)),head=rad(5)),
 dict(hip=(0,42),lean=rad(11),ff=(12,17),fn=(-7,15),pf=.15,pn=-.8,lag=2,lift=13,back=13,arm=(rad(-45),rad(45)),head=rad(5)),
 dict(hip=(-1,43),lean=rad(4),ff=(11,8),fn=(-10,13),pf=.2,pn=-.7,lag=1,lift=18,back=17,arm=(rad(-80),rad(35)),head=rad(4),sx=1.02),
 dict(hip=(-1,44),lean=rad(-1),ff=(9,2),fn=(-9,8),pf=.25,pn=-.45,lag=0,lift=23,back=20,arm=(rad(-105),rad(30)),head=rad(6),sx=1.03)]
AN['jump']=[frame(wave=1.1+k*.12,ph=q,**d) for k,d in enumerate(JP) for q in(0,2.1,4.2)]
def roulade(N,sub=80,**K):
    # dix bandes de tissu : chacune rattrape la précédente avec un temps de retard, et le vent de la course les pousse
    n=10; T_=.3; ease=lambda u:2*math.pi*(.45*u+.55*u*u*(3-2*u)); inc=lambda u:rad(22+34*math.sin(math.pi*u)); th=[-.25-.045*i for i in range(n)]; out=[]; dt=T_/(N*sub)
    for k in range(N):
        out.append(list(th))
        for j in range(sub):
            u=(k+j/sub)/N; b=-inc(u)-ease(u); w=math.atan2(-200,-(-300+760*u)) ; prev=b
            for i in range(n):
                th[i]+=((prev-th[i])*(125-3*i)+ (3.2+.5*i)*math.sin(w-th[i]))*dt; th[i]=prev+max(-.38,min(.38,th[i]-prev)); prev=th[i]
    return [frame(hip=(0,36-3*math.sin(math.pi*k/N)),lean=inc(k/N),ff=(13,24),fn=(6,19),pf=.3,pn=-.2,head=rad(-14),turn=ease(k/N),saya=1-.5*math.sin(math.pi*k/N)**.6,tissu=out[k],**K) for k in range(N)]
AN['flip']=roulade(12,arm=(rad(35),rad(75)))
AN['land']=[frame(hip=(0,29),lean=rad(24),ff=(14,0),fn=(-12,0),pn=-.3,lag=3,wave=1.3,lift=11,back=10,arm=(rad(-75),rad(40)),head=rad(-4)),frame(hip=(0,33),lean=rad(17),ff=(13,0),fn=(-10,0),pn=-.15,lag=2,wave=1.4,ph=2,lift=6,back=6,arm=(rad(-50),rad(45))),frame(hip=(0,39),lean=rad(8),ff=(10,0),fn=(-8,0),lag=0,wave=1.2,ph=3,lift=2,back=2,arm=(rad(-20),rad(35)))]
AN['hang']=[frame(hip=(-4,41),lean=rad(-3),ff=(1,1),fn=(-7,-1),pf=-.75,pn=-1,lag=w,wave=1.4,ph=q,lift=l,back=2,arm=(rad(164),rad(4)),head=rad(-14)) for w,l,q in((4,5,0),(1,0,1.4))]
AN['skid']=[frame(hip=(-2,38),lean=rad(-5),ff=(14,0),fn=(-7,0),pf=.12,lag=-5,wave=1.5,lift=2,arm=(rad(30),rad(40)))]
AN['roll']=[frame(hip=(-2,h),lean=rad(l),ff=(17,0),fn=(-15,1),pn=-.5,lag=g,wave=1.2,ph=i*1.4,lift=4,back=b,arm=(rad(-58),rad(25)),head=rad(-6)) for i,(h,l,g,b) in enumerate([(31,24,5,4),(27,34,10,8),(26,37,12,10),(26,37,12.5,9),(27,34,11,9),(31,24,7,5)])]
K=dict(arm=None,grip=1)
AN['cutA']=[frame(hip=(1,38),lean=rad(6),ff=(14,0),fn=(-11,0),pn=-.2,lag=4,wave=1,ph=0,lift=1,back=4,sx=.95,**K),frame(hip=(3,37),lean=rad(10),ff=(16,0),fn=(-12,0),pn=-.3,lag=-1,wave=1.6,ph=1.5,lift=2,back=4,sx=1.03,**K),frame(hip=(2,38),lean=rad(7),ff=(14,0),fn=(-10,0),pn=-.2,lag=-3,wave=1,ph=3,lift=1,**K)]
AN['cutB']=[frame(hip=(2,39),lean=rad(1),ff=(13,0),fn=(-10,0),lag=-4,wave=1.2,ph=1,lift=1,back=2,sx=.92,**K),frame(hip=(3,38),lean=rad(5),ff=(14,0),fn=(-11,0),pn=-.2,lag=4,wave=1.6,ph=2.4,lift=2,back=5,sx=1.03,**K),frame(hip=(2,39),lean=rad(5),ff=(13,0),fn=(-9,0),lag=2,wave=1,ph=3.6,back=2,**K)]
AN['cutC']=[frame(hip=(2,35),lean=rad(12),ff=(18,0),fn=(-15,0),pn=-.35,lag=7,wave=1.2,ph=0,lift=2,back=7,sx=.94,**K),frame(hip=(5,33),lean=rad(19),ff=(20,0),fn=(-16,0),pn=-.5,lag=4,wave=1.8,ph=1.6,lift=4,back=9,sx=1.04,**K),frame(hip=(4,35),lean=rad(14),ff=(18,0),fn=(-14,0),pn=-.35,lag=-1,wave=1.2,ph=3,lift=2,back=4,**K)]
AN['air']=[frame(hip=(1,43),lean=rad(12),ff=(13,18),fn=(-9,12),pn=-.9,lag=3,wave=1.6,ph=q,lift=8,back=9,**K) for q in(0,2.2,4.4)]
AN['parA']=[frame(hip=(-3,36),lean=rad(-9),ff=(15,0),fn=(-13,0),pf=.12,pn=-.1,lag=-7,wave=1.4,ph=0,lift=5,back=3,sx=.96,**K),frame(hip=(2,35),lean=rad(9),ff=(17,0),fn=(-13,0),pn=-.35,lag=3,wave=2,ph=1.7,lift=8,back=9,sx=1.05,**K),frame(hip=(3,37),lean=rad(8),ff=(15,0),fn=(-11,0),pn=-.25,lag=6,wave=1.4,ph=3,lift=4,back=7,**K)]
AN['parB']=[frame(hip=(-2,31),lean=rad(20),ff=(17,0),fn=(-15,0),pn=-.4,lag=-4,wave=1.4,ph=1,lift=4,back=4,sx=.92,**K),frame(hip=(1,36),lean=rad(-4),ff=(15,0),fn=(-14,0),pn=-.35,lag=-6,wave=2.1,ph=2.6,lift=11,back=7,sx=1.05,**K),frame(hip=(1,39),lean=rad(1),ff=(12,0),fn=(-10,0),lag=1,wave=1.5,ph=4,lift=6,back=5,**K)]
AN['tour']=[frame(hip=(0,h),lean=rad(l),ff=(13,f),fn=(-10,0),pn=-.3,lag=g,wave=2.2,ph=k*1.6,lift=17,back=16,sx=sx,**K) for k,(h,l,f,g,sx) in enumerate([(34,14,0,8,1),(36,4,3,-9,.72),(37,8,2,9,1.04),(38,5,0,-4,.8)])]
PCH=dict(hip=(-2.5,41.5),lean=rad(-6),fn=(4,0),pn=.02,over=None,perch=1,saya=0,grip=1,back=-4,sx=.84,head=rad(-5))
AN['fume']=[frame(lag=-8+.5*math.cos(w),wave=.6,ph=w,arm=(rad(a),rad(b)),ff=(60,60),**PCH) for a,b in((-6,30),(26,82),(56,116)) for w in(0,3.1)]
STD=dict(saya=0,grip=1)
AN['part']=[frame(lag=-7,wave=.8,ph=1,arm=(rad(66),rad(16)),ff=(60,60),**PCH),
 frame(hip=(-1,41),lean=rad(-3),ff=(9,0),fn=(-5,0),lag=2,wave=1.4,ph=2,lift=2,back=2,head=rad(8),reach=(-18,63),**STD),
 frame(hip=(1,39),lean=rad(9),ff=(13,0),fn=(-9,0),pn=-.25,lag=5,wave=1.9,ph=3,lift=7,back=7,arm=(rad(52),rad(34)),**STD),
 frame(hip=(1,37),lean=rad(13),ff=(14,0),fn=(-10,0),pn=-.3,lag=5,wave=1.6,ph=4.4,lift=5,back=6,arm=(rad(-4),rad(62)),**STD)]
AN['runcut']=[frame(hip=(1,40.2+1.3*math.cos(4*math.pi*(i/N-DU/2)+math.pi)),lean=rad(10),ff=(runfoot(i/N)[0][0],runfoot(i/N)[0][1]+runfoot(i/N)[2]),fn=(runfoot(i/N+.5)[0][0],runfoot(i/N+.5)[0][1]+runfoot(i/N+.5)[2]),pf=runfoot(i/N)[1],pn=runfoot(i/N+.5)[1],lag=4,wave=1.3,ph=4*math.pi*i/N,lift=1,back=5,**K) for i in range(N)]
AN['climb']=[frame(hip=(-2,40),lean=rad(8),ff=(4,8),fn=(-6,1),pf=-.4,pn=-.9,lag=2,wave=1,lift=-3,arm=(rad(125),rad(10))),frame(hip=(0,34),lean=rad(30),ff=(12,16),fn=(-9,3),pn=-.8,lag=4,wave=1.4,ph=1.5,lift=2,back=4,arm=(rad(62),rad(6))),frame(hip=(1,31),lean=rad(26),ff=(13,0),fn=(-9,4),pn=-.7,lag=4,wave=1.2,ph=3,lift=6,back=7,arm=(rad(5),rad(25)))]
AN['slam']=[frame(hip=(0,41),lean=rad(14),ff=(8,13),fn=(-7,9),pn=-.6,lag=-1,wave=1.8,ph=q,lift=14,back=12,**K) for q in(0,2.1)]
# --- parades selon la direction : d'où vient la balle, où elle repart
AN['volte']=[frame(hip=(x,h),lean=rad(l),ff=(f,fy),fn=(-n_,ny),pn=-.35,lag=g_,wave=2.2,ph=k*1.3,lift=lf,back=bk,sx=sx,**K) for k,(x,h,l,f,fy,n_,ny,g_,lf,bk,sx) in enumerate([(-2,34,-7,15,0,12,0,-6,6,4,.98),(0,37,-2,10,0,8,3,-9,14,12,.66),(0,40,2,4,0,3,6,-8,20,17,.36),(0,40,4,4,5,4,0,8,21,18,.38),(1,37,10,10,2,9,0,9,17,16,.72),(4,33,18,20,0,16,0,7,9,11,1.05)])]
AN['dos']=[frame(hip=(-3,34),lean=rad(-13),ff=(12,0),fn=(-16,0),pf=.15,lag=-7,wave=1.5,ph=0,lift=5,back=1,head=rad(-10),sx=.9,**K),frame(hip=(0,38),lean=rad(4),ff=(14,4),fn=(-12,0),pf=.2,pn=-.3,lag=1,wave=2,ph=1.5,lift=12,back=10,sx=.98,**K),frame(hip=(6,31),lean=rad(24),ff=(23,0),fn=(-18,0),pn=-.55,lag=8,wave=1.8,ph=3,lift=9,back=12,sx=1.05,**K)]
AN['rev']=[frame(hip=(2,34),lean=rad(20),ff=(17,0),fn=(-15,0),pn=-.35,lag=8,wave=1.4,ph=0,lift=3,back=8,sx=.94,**K),frame(hip=(3,35),lean=rad(14),ff=(17,0),fn=(-15,0),pn=-.35,lag=11,wave=2.1,ph=1.7,lift=9,back=14,sx=1.03,**K),frame(hip=(2,38),lean=rad(8),ff=(14,0),fn=(-12,0),pn=-.2,lag=6,wave=1.5,ph=3,lift=5,back=8,**K)]
AN['haut']=[frame(hip=(-1,29),lean=rad(-4),ff=(14,0),fn=(-13,0),pn=-.3,lag=1,wave=1.3,ph=0,lift=7,back=6,head=rad(12),sx=.96,**K),frame(hip=(1,45),lean=rad(-9),ff=(8,0),fn=(-7,1),pf=-.45,pn=-.7,lag=-1,wave=2,ph=1.7,lift=-4,back=-1,head=rad(16),sx=.93,**K),frame(hip=(0,41),lean=rad(-4),ff=(9,0),fn=(-8,0),lag=-2,wave=1.6,ph=3,lift=8,back=7,head=rad(8),**K)]
AN['mart']=[frame(hip=(-2,44),lean=rad(-12),ff=(8,0),fn=(-9,1),pf=-.3,pn=-.6,lag=-4,wave=1.4,ph=0,lift=-2,back=0,head=rad(12),sx=.93,**K),frame(hip=(5,31),lean=rad(27),ff=(21,0),fn=(-17,0),pn=-.55,lag=4,wave=2.1,ph=1.8,lift=17,back=15,sx=1.05,**K),frame(hip=(4,34),lean=rad(17),ff=(18,0),fn=(-14,0),pn=-.4,lag=3,wave=1.5,ph=3.2,lift=8,back=9,**K)]
AN['estoc']=[frame(hip=(-5,36),lean=rad(-3),ff=(12,0),fn=(-14,0),lag=-3,wave=1.2,ph=0,lift=2,back=2,sx=.86,**K),frame(hip=(8,29),lean=rad(21),ff=(27,0),fn=(-20,0),pn=-.7,lag=12,wave=1.7,ph=1.6,lift=7,back=14,sx=.96,**K),frame(hip=(6,33),lean=rad(14),ff=(21,0),fn=(-15,0),pn=-.45,lag=7,wave=1.4,ph=3,lift=4,back=8,**K)]
AN['salto']=roulade(12,**K)
AN['hurt']=[frame(hip=(-3,40),lean=rad(-22),ff=(13,9),fn=(-4,4),pf=.4,lag=-8,wave=2,lift=4,arm=(rad(55),rad(35)),head=rad(-8))]
rows=[]; idx={}; n=0
for k,v in AN.items(): idx[k]=[n,len(v)]; n+=len(v); rows+=v
h,w=rows[0].shape[:2]; cols=12; R=math.ceil(n/cols); S=np.zeros((R*h,cols*w,4),np.uint8)
for i,f in enumerate(rows): r,c=divmod(i,cols); S[r*h:(r+1)*h,c*w:(c+1)*w]=f
cv2.imwrite('hero_atlas.png',S); assert len(SHO)==n; json.dump({'sa':SAB,'sh':SHO,'mo':MOU,'ha':HAN,'i':idx,'w':w,'h':h,'cols':cols,'ox':OX/1.5,'oy':OY/1.5},open('hero_atlas.json','w')); print(n,w,h,S.shape)
bg=np.full(S.shape[:2]+(3,),(110,120,80),np.uint8); a=S[...,3:]/255.; v=(bg*(1-a)+S[...,:3]*a).astype(np.uint8)
for r in range(R): cv2.line(v,(0,int(r*h+OY/1.5)),(v.shape[1],int(r*h+OY/1.5)),(90,95,60),1)
cv2.imwrite('atlas_v.png',cv2.resize(v,None,fx=1.9,fy=1.9,interpolation=cv2.INTER_NEAREST))

print({k:LV[a:a+b] for k,(a,b) in idx.items()})
