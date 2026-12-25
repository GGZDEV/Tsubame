/* ───── PARADES SELON LA DIRECTION ───── P.pa : d'où vient la balle ; P.po : où elle repart ; P.f0 : où on regardait avant le coup */
const nrm=q=>Math.atan2(Math.sin(q),Math.cos(q));
function sens(a,o,n=1){const sa=Math.sin(a),so=Math.sin(o),A1=Math.cos(a)<0?-1:1,O1=Math.cos(o)<0?-1:1,f0=P.f0||P.face,ch=clock-(P.pt??-9)<.7;P.pt=clock;P.pa=a;P.po=o;P.pf=f0;P.pe=A1;
  let k;if(sa<-.8){k=so<-.8?'haut':'mart';P.pe=Math.abs(Math.cos(o))>.25?O1:f0;P.pf=P.pe}
  else if(sa>.8){k='bas';P.pe=P.pf=Math.abs(Math.cos(o))>.25?O1:f0}
  else if(Math.abs(so)<.93&&A1!=O1){k=A1==f0?'volte':'dos';P.pe=O1}
  else if(A1==f0)k=n>4?'moulin':'face';else{k=n>4?'moulin':'rev';P.pe=k=='rev'?f0:A1}
  P.pi=k=='face'?(ch&&P.pk=='face'?(P.pi+1)%3:0):0;P.pk=k;P.pd={face:.25,rev:.27,moulin:.32,volte:.36,dos:.32,haut:.3,mart:.3,bas:.27}[k];if(P.ground&&Math.abs(P.vx)<230&&k!='volte')P.vx*=.6;P.face=P.pe}
/* à qui renvoyer : si on vise l'autre côté, les balles y partent ; sinon chacune retourne à son tireur */
function cibles(l,cx,cy){const D=mouse?P.aim:dirX()?(dirX()>0?0:Math.PI):null,used=new Set,fr=D==null?[]:foes.filter(f=>!f.in&&f.t!='daru'&&Math.abs(f.x-P.x)<VW*.6&&Math.abs(f.y-P.y)<VH*.7&&Math.cos(nrm(Math.atan2(f.y-cy,f.x-cx)-D))>.45).sort((p,q)=>Math.hypot(p.x-cx,p.y-cy)-Math.hypot(q.x-cx,q.y-cy));
  return l.map(b=>{const own=foes.includes(b.own)?b.own:null;if(D!=null&&!b.hv&&!(own&&own.t=='daru')&&Math.abs(nrm(Math.atan2(b.y-cy,b.x-cx)-D))>1.25){const t=fr.find(f=>!used.has(f));if(t){used.add(t);return t}}if(own)used.add(own);return own})}
/* la lame part au contact, puis emmène la balle jusqu'à sa sortie. Le corps change avec la direction */
function parry(t,f,x,y){
  const k0=P.pk||'face',D=P.pd||.25,a=P.pa,o=P.po??a,K=COL[P.pc]||WAR,ca=Math.cos(a),sa=Math.sin(a),run=P.ground&&Math.abs(P.vx)>230,air=!P.ground,u=clamp(t/D),i3=t<.05?0:t<.17?1:2,X=x-ca*4*Math.max(0,1-t/.09);let s,S0=P.pv,A0,A1,T0=.025,T1=.11,ext=0;
  const via=(p,q,up)=>{const g=Math.cos(p)>0?-1:1;let r=nrm(q-p);if(up&&Math.sign(r)!=g)r+=g*6.283;return r}; // passe par-dessus la tête
  if(k0=='volte'||k0=='dos'){const r=via(a,o,1);S0=Math.sign(r);A0=a-S0*.7;A1=a+r+S0*.55;T0=.05;T1=k0=='volte'?.17:.14;
    const fr=k0=='volte'?Math.min(5,u*6|0):0,fc=k0=='volte'?(fr<3?P.pf:P.pe):P.pf,pz=q=>air?['salto',u*11.99,P.pf*(k0=='volte'?-1:1)]:k0=='volte'?['volte',Math.min(5,Math.max(0,q)),fc]:run?['runcut',P.ph/6.283*16,fc]:['dos',i3,fc];
    if(u<.75){const[n,q,c]=pz(fr);pose(n,q,c,x-Math.cos(o)*9,y,.2*(1-u),E)}const[n,q,c]=pz(fr);s=pose(n,q,c,X,y)}
  else if(k0=='moulin'){const i=Math.min(3,u*4|0);s=pose('tour',i,i%2?-P.pe:P.pe,X,y);A0=a-S0*1.45;A1=A0+S0*7.4;T1=.2}
  else if(k0=='haut'){s=air?pose('air',clock*14,P.pe,X,y):pose('haut',i3,P.pe,X,y);S0=-P.pe;A0=a-S0*2.5;A1=a+S0*.75}
  else if(k0=='mart'){s=air?pose('air',clock*14,P.pe,X,y):pose('mart',i3,P.pe,X,y);S0=P.pe;A0=a-S0*.6;A1=o+(Math.sign(nrm(o-a))==S0?0:0)+S0*.5;if((A1-A0)*S0<0)A1+=S0*6.283;T0=.045;T1=.12}
  else if(k0=='bas'){s=air?pose('salto',u*11.99,P.pe,X,y):pose('parB',i3,P.pe,X,y);S0=-P.pe;A0=a-S0*1.3;A1=a+S0*2.1}
  else if(k0=='rev'){s=air?pose('air',clock*14,P.pf,X,y):run?pose('runcut',P.ph/6.283*16,P.pf,X,y):pose('rev',i3,P.pf,X,y);S0=P.pf;A0=a-S0*1.7;A1=a+S0*1.1}
  else{const v=P.pi||0;s=air?pose('air',clock*14,P.pe,X,y):run?pose('runcut',P.ph/6.283*16,P.pe,X,y):pose(['parA','parB','estoc'][v],i3,P.pe,X,y);
    if(v==2){A0=a-S0*.12;A1=a+S0*.05;ext=Math.sin(clamp(t/.16)*Math.PI)*18}else{S0=v?-P.pe:P.pe;A0=a-S0*1.45;A1=a+S0*1.75}}
  const e=1-(1-clamp((t-T0)/T1))**3,b=A0+(A1-A0)*e,cb=Math.cos(b),sb=Math.sin(b),q=clamp((D-t)/.07),[sx,sy]=s,L0=17+ext,hx=sx+cb*L0,hy=sy+sb*L0,two=P.pc=='2';
  // traînée de la lame
  const W=Math.abs(A1-A0),span=Math.min(3.6,W*.75),R0=26,R1=W>3?84:70,N=Math.max(40,span*32|0);if(k0!='face'||P.pi!=2)for(let i=0;i<N;i++){const w0=i/(N-1),an=b-S0*w0*span;if((an-A0)*S0<0)break;const w=(1-w0)**1.4*q;for(let r=R1;r>R1-(R1-R0)*w;r-=PX*2)px(E,sx+Math.cos(an)*r,sy+Math.sin(an)*r,2,2,r>R1-7?`rgba(255,255,255,${w})`:rgb(two?(i%2?RED:CYA):K,w*.85))}
  else{const l=1-clamp((t-.03)/.16);for(const h of[-7,0,7])limb(sx-sb*h+ca*20,sy+cb*h+sa*20,sx-sb*h+ca*(60+70*(1-l)),sy+cb*h+sa*(60+70*(1-l)),h?1:3,h?rgb(K,l):`rgba(255,255,255,${l})`,E)}
  limb(sx,sy,sx+cb*(9+ext*.5),sy+sb*(9+ext*.5),6,'#a3966f');limb(sx,sy,sx+cb*(9+ext*.5),sy+sb*(9+ext*.5),4,'#dccfa4');limb(sx+cb*(9+ext*.5),sy+sb*(9+ext*.5),hx,hy,4,'#1b3435');limb(hx,hy,hx+cb*7,hy+sb*7,3,'#5a3022');limb(hx+cb*8,hy+sb*8,hx+cb*(8+46*q),hy+sb*(8+46*q),t<.09?3:2,'#fff',E);
  // étoile et anneaux au point de contact
  const k=t/.17;if(k<1){const cx=sx+ca*44,cy=sy+sa*44,L=(P.pp?120:26)*(1-k)**1.5;for(const[an,l]of[[0,1],[1.571,.62],[.785,.4],[-.785,.4]]){const c=Math.cos(an+a*.15),n=Math.sin(an+a*.15);for(let i=-L*l;i<=L*l;i+=PX){const th=Math.max(1,(1-Math.abs(i)/(L*l+1))*5|0);px(E,cx+c*i-th*PX/2,cy+n*i-th*PX/2,th,th,'#fff')}}
    for(const[o1,c]of[[0,'#fff'],[.16,rgb(K,1-k)]]){const R=(k-o1)*(P.pp?118:0);if(R>0){const n=R*1.6|0;for(let i=0;i<n;i++){const an=i/n*6.283;px(E,cx+Math.cos(an)*R,cy+Math.sin(an)*R,2,2,c)}}}}
  // quand la balle change de côté : un trait net dans sa nouvelle direction
  if(Math.abs(nrm(o-a))>.9){const v=(t-T0-T1*.45)/.13;if(v>0&&v<1){const co=Math.cos(o),so=Math.sin(o);for(const h of[-9,0,9]){const r0=46+v*70,r1=r0+(1-v)*(h?34:70);limb(sx-so*h+co*r0,sy+co*h+so*r0,sx-so*h+co*r1,sy+co*h+so*r1,h?1:2,h?rgb(K,1-v):`rgba(255,255,255,${1-v})`,E)}}}
}
let ember=0;const smoke=(x,y,n=1,v=18)=>{for(let i=0;i<n;i++)parts.push({x:x+rnd(-1,1),y:y+rnd(-1,1),vx:rnd(-6,6)-P.vx*.05,vy:-rnd(.6,1.2)*v,l:rnd(.9,1.7),c:[.78,.82,.8],g:-8,k:'f',s:rnd(0,9)})};
let HD=[0,0];function cig(m,f,x,y){const mx=Math.round((x+f*m[0])/PX)*PX,my=Math.round((y-m[1])/PX)*PX;for(let i=0;i<4;i++)px(A,mx+f*i*PX,my,1,1,i?'#efe7d2':'#b98a55');const ex=mx+f*4*PX,k=.7+.3*Math.sin(clock*5)+ember;px(A,ex,my,1,1,'#3a1408');px(E,ex,my,1,1,`rgba(255,${90+60*k|0},40,${Math.min(1,k)})`);if(ember>.4)px(E,ex-PX,my-PX,3,3,`rgba(255,120,40,${ember*.4})`);if(Math.random()<.16)smoke(ex+f*4,my-4)}
/* sous le lampadaire : il fume, adossé, jusqu'à ce qu'on dégaine */
const LX=START-14;let glow=1,glow2=1;
function lamp(){const b=GY,t=b-238,c='#101c1c',l='#38504c',m='#1d2f2d';for(let y=t-10;y<b;y+=PX){const w=y>b-26?6:4;px(A,LX-w*PX/2,y,w,1,c);px(A,LX-w*PX/2+PX,y,1,1,l)}px(A,LX-7.5,b-6,10,4,c);px(A,LX-7.5,b-6,10,1,l);px(A,LX-6,b-30,8,2,l);px(A,LX-6,t+34,8,2,l);px(A,LX-3,t-18,4,5,c);px(A,LX-1.5,t-24,2,4,l);
  for(const d of[-1,1])for(let i=0;i<=40;i++){const x=LX+d*i*PX,y=t+5-Math.sin(Math.min(1,i/18)*1.57)*13;px(A,x,y,2,3,c);px(A,x,y,2,1,l);if(i<16)px(A,LX+d*i*PX,t+12-i*.9*PX*.62,1,1,m)}
  // celle de gauche tient bon ; celle de droite est en fin de vie : elle grésille, lâche, puis se rallume
  glow+=((Math.sin(real*31)*Math.sin(real*7.3)>.97?.75:1)-glow)*.5;
  {const c=real%7.3,z=c<.9?(Math.sin(c*61)+Math.sin(c*97)>.1?.95:.08):c<1.9?.04:c<2.35?(Math.sin(c*83)>.2?.8:.05):c>5.1&&c<5.3?.25:.92;glow2+=((S.flash?z:.85)-glow2)*.65}
  for(const d of[-1,1]){const hx=LX+d*62;px(A,hx-15,t-12,20,2,c);px(A,hx-18,t-9,24,4,c);px(A,hx-18,t-9,24,1,l);px(E,hx-13.5,t-3,18,2,`rgba(255,232,180,${d<0?glow:.12+.88*glow2})`)}
  // un faisceau par ampoule : il part de la largeur du tube et s'ouvre jusqu'au sol
  for(const d of[-1,1]){const hx=LX+d*62,G=d<0?glow:glow2;if(G<.03)continue;for(let i=0;i<78;i++){const u=i/77,w=Math.round((18+u*58)/2)*2,y=t+u*237,a=.32*G*(1-u*.8)**1.15;px(E,hx-w*PX/2,y,w,2,`rgba(255,205,130,${a*.55})`);const v=Math.round(w*.31)*2;px(E,hx-v*PX/2,y,v,2,`rgba(255,214,150,${a*.6})`)}}
  for(let i=0;i<7;i++){const h=i%2?62:-62;px(E,LX+h+Math.sin(real*(2.3+i*.6)+i*2)*20,t+10+Math.cos(real*(3.1+i*.7)+i)*12,1,1,'rgba(255,240,200,.8)')}
  // affiches collées
  px(A,LX-6,b-124,8,9,'#c9b98c');px(A,LX-4.5,b-121,6,1,'#7a2a20');px(A,LX-4.5,b-118,5,1,'#4a4436');px(A,LX-4.5,b-116,6,1,'#4a4436');cat();birds()}
/* le chat du quartier */
const CAT=['.X...X.....','.XX.XX.....','.XXXXX.....','.XoXoX.....','.XXXXX.....','..XXXXX....','..XXXXXX...','..XXXXXXX..','..XXXXXXX..','..XX.XXXX..','..XX.XXXX..'];
function cat(){const x=LX+92,y=GY-11*PX,bl=real%4.2<.14;for(let j=0;j<11;j++)for(let i=0;i<11;i++){const q=CAT[j][i];if(q!='.'){px(A,x+i*PX,y+j*PX,1,1,j<2||i<3?'#26323a':'#141c22');if(q=='o'&&!bl)px(E,x+i*PX,y+j*PX,1,1,'#c8ff6a')}}const n=Math.sin(real*1.7);for(let i=0;i<8;i++)px(A,x+(9+i*.75)*PX,GY-(2+Math.max(0,i-3)*(1+n*.35))*PX,1.5,1.5,'#1a242a')}
/* des hirondelles (tsubame) sur les bras du lampadaire ; elles s'envolent quand il part */
const BR=[[-46,1,0],[-32,1,.5],[30,-1,.2],[44,-1,.8],[56,1,.35]].map(([x,d,w])=>({x,d,w}));let flyT0=-1;
function birds(){const y0=GY-238-9,t=flyT0<0?0:real-flyT0;if(t>3)return;for(const b of BR){const k=Math.max(0,t-b.w*.35),x=LX+b.x+b.d*(k*60+k*k*190),y=y0-2-k*70-k*k*90;if(!k){const h=Math.sin(real*2+b.w*20)>.6?1:0;px(A,x-3,y-3,4,3,'#1b2c44');px(A,x-3+(b.d>0?4:-2)*PX*.8,y-4-h,2,2,'#223a5c');px(A,x-1,y-1,2,2,'#e9e2cc');px(A,x+(b.d>0?-5:4),y-1+PX,2,1,'#10192a');px(A,x+(b.d>0?2:-2),y-2,1,1,'#b5442e')}
    else{const u=Math.sin(real*34+b.w*9)>0;px(A,x-3,y,5,2,'#16243a');px(A,x+b.d*5,y,2,1,'#b5442e');for(const q of[-1,1])for(let i=1;i<6;i++)px(A,x-b.d*i*.7,y+(u?-1:.8)*i*1.3*(q>0?1:.6),2,1,'#1f3352');px(A,x-b.d*6,y-1,2,1,'#16243a');px(A,x-b.d*6,y+1.5,2,1,'#16243a')}}}
/* le sabre au fourreau : x,y = la garde, a = direction du fourreau */
const KA=Math.atan2(47,-13);
function kat(x,y,a){const c=Math.cos(a),n=Math.sin(a);for(let i=-11;i<32;i++){const X=x+c*i*PX,Y=y+n*i*PX;if(i<0){px(A,X-PX,Y-PX/2,3,2,'#0b0a0c');px(A,X,Y,1,1,i%3?'#7a5a44':'#d8c7a0')}else{px(A,X-PX,Y-PX/2,3,2,'#0b0a0c');px(A,X,Y,1,1,i>29?'#8a6a4a':'#4a3640')}}for(let i=-2;i<=2;i++)px(A,x-n*i*PX,y+c*i*PX,1,1,'#d9a653')}
const katana=()=>kat(LX-7,GY-49,KA);
function smoker(){const t=real%7.5,i=t<4.6?0:t<4.85?1:t<6.1?2:t<6.35?1:0;ember+=((i==2&&t<5.9?1:0)-ember)*.12;if(t>6.4&&t<6.75&&Math.random()<.5)parts.push({x:P.x+16,y:P.y-68,vx:rnd(22,46),vy:rnd(-14,4),l:rnd(1,1.9),c:[.8,.84,.82],g:-6,k:'f',s:rnd(0,9)});katana();pose('fume',i*2+(Math.floor(real*1.6)%2),1,P.x,P.y)}
/* le départ : il jette sa clope, se décolle du poteau, attrape le sabre dans son dos, le fait tourner et le passe à la ceinture */
const T1=.2,T2=.38,T3=.52,T4=.9,T5=1.06;let CG=null;
function intro(x,y){const t=IZ.t;if(IZ.n<1){IZ.n=1;flyT0=real;ember=1;SFX.flap()}
  if(t<T1){katana();pose('fume',4,1,x,y);return}if(IZ.n<2){IZ.n=2}
  if(t<T2){katana();pose('part',0,1,x,y);if(!CG){CG={x:HD[0]+3,y:HD[1],vx:8,vy:-150,r:0,g:0,t:0};SFX.flick()}return}
  if(t<T3){katana();pose('part',1,1,x,y);if(IZ.n<3&&t>T3-.05){IZ.n=3;SFX.grab();kick(0,2)}return}
  if(t<T4){pose('part',2,1,x,y);const u=(t-T3)/(T4-T3),e=u*u*(3-2*u),a=KA+e*(6.283+1.12),h=HD;for(let q=0;q<9;q++){const b=a-q*.1*(1-u*.4);for(let R=34;R<48;R+=PX*2)px(E,h[0]+Math.cos(b)*R,h[1]+Math.sin(b)*R,2,2,`rgba(255,225,180,${.34*(1-q/9)*Math.sin(u*3.14)})`)}kat(h[0],h[1],a);return}
  if(IZ.n<4){IZ.n=4;SFX.sheath();spark(x-4,y-44,10,WAR,150);kick(0,4)}
  pose('part',3,1,x,y);kat(HD[0]+1,HD[1]-2,Math.atan2(9,-50))}
/* le mégot : il tombe, rebondit, et finit de se consumer par terre */
let cgR=0;function butt(){const dt=Math.min(.05,Math.max(0,real-cgR));cgR=real;const c=CG;if(!c)return;c.t+=dt;if(c.g<2){c.vy+=560*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.r+=dt*22;if(c.y>GY+21){c.y=GY+21;c.vy*=-.2;c.vx*=.3;c.g++;spark(c.x,c.y,6,WAR,70,0,-40);if(c.g==1)SFX.psst()}}const a=c.g>1?0:Math.round(c.r/.785)*.785,ca=Math.cos(a),sa=Math.sin(a),k=c.g?clamp(1-(c.t-1.5)/1.4):1;for(let i=0;i<3;i++)px(A,c.x+ca*i*PX,c.y+sa*i*PX,1,1,i?'#efe7d2':'#b98a55');if(k>0){px(E,c.x+ca*3*PX,c.y+sa*3*PX,1,1,`rgba(255,120,40,${k})`);if(Math.random()<.12*k)smoke(c.x+4,c.y-3)}}
/* le samouraï a son propre calque : c'est lui qui reçoit le liseré et le flash d'impact */
function calque(f){HX=Math.round(P.x/PX)-ox()-(HW2>>1);HY=Math.round(P.y/PX)-oy()-HH2+34;const A0=A;HT.clearRect(HX-2,HY-2,HW2+4,HH2+4);A=HT;try{f()}finally{A=A0}HC.clearRect(0,0,HW2,HH2);HC.drawImage(cT,-HX,-HY);A.drawImage(cH,HX,HY)}
const hero=()=>calque(hero0);
function hero0(){P.sa=null;
  if(P.inv>0&&mode=='run'&&P.roll<=0&&clock-P.hurt<1.3&&clock-P.hurt>.22&&Math.floor(clock*18)%2)return;
  const f=P.face,x=P.x,y=P.y,v=Math.abs(P.vx),run=P.ground&&v>40,l=clock-P.land,at=clock-P.atk;
  ghosts.forEach((q,i)=>{if(i%4==0)pose('roll',2,q.f,q.x,q.y,.16*(1-q.t/.2),E)});
  if(mode=='dead'){if(P.vy==0){A.save();A.translate(Math.round(x/PX)-ox(),Math.round(y/PX)-oy()-4);A.rotate(-1.45*f);const cx=cam.x,cy=cam.y;cam.x=cam.y=0;pose('hurt',0,f,0,20);cam.x=cx;cam.y=cy;A.restore()}else pose('hurt',0,f,x,y);return}
  if(clock-P.hurt<.22&&P.hurt>0){pose('hurt',0,f,x,y);return}
  if(P.ex){const e=P.ex;if(e.t<EXT[0])pose('roll',2,f,x,y);else{const[sx,sy]=pose('cutC',e.t<EXT[1]?1:2,f,x,y),a=f>0?.32:Math.PI-.32,ca=Math.cos(a),sa=Math.sin(a);limb(sx,sy,sx+ca*20,sy+sa*20,5,'#dccfa4');limb(sx+ca*20,sy+sa*20,sx+ca*27,sy+sa*27,3,'#5a3022');limb(sx+ca*28,sy+sa*28,sx+ca*78,sy+sa*78,2,'#fff',E)}return}
  if(P.roll>0){pose('roll',(1-P.roll/ROLL)*5.99,f,x,y);return}
  if(P.climb){const c=P.climb;if(c.hang&&c.t<.1)pose('hang',c.t<.06?0:1,f,x,y);else pose('climb',clamp((c.t-(c.hang?.1:0))/.14)*2.99,f,x,y);return}
  if(P.slam||clock-(P.sl||-9)<.2){const[sx,sy]=P.slam?pose('slam',clock*14,f,x,y):pose('cutC',1,f,x,y),dx=P.slam?f*3:f*12,hy=sy+(P.slam?16:20);limb(sx,sy,sx+dx,hy,5,'#dccfa4');limb(sx+dx,hy,sx+dx,hy+7,3,'#5a3022');limb(sx+dx,hy+8,sx+dx+(P.slam?0:f*26),hy+(P.slam?52:24),2,'#fff',E);if(P.slam)for(const o of[-9,9])limb(x+o,y-90,x+o,y-20,1,'rgba(255,240,205,.5)',E);return}
  if(IZ.ttl&&IZ.t<T5&&P.ground&&!dirX()&&at>.3&&P.roll<=0&&P.y>GY-2){intro(x,y);return}
  if(P.par>=P.atk&&(clock-P.par<(P.pd||.25)||clock<(P.zan||0)&&clock-P.par<.6&&P.roll<=0)){parry(clock<(P.zan||0)?Math.min(clock-P.par,(P.pd||.25)-.05):clock-P.par,f,x,y);return}
  if(at<.26){ // attaque : le corps suit le coup, le bras et la lame visent vraiment la cible
    const k=clamp(at/.09),i=at<.05?0:at<.15?1:2,S0=P.sw||0,a=P.aim+S0*(-1.9+3.4*(1-(1-k)**3)),[sx,sy]=P.ground?(v>230?pose('runcut',P.ph/6.283*16,f,x,y):pose('cut'+'ABC'[P.combo],i,f,x,y)):pose('air',clock*14,f,x,y),ca=Math.cos(a),sa=Math.sin(a),bx=-sa*f*2.5,by=ca*f*2.5,ex=sx+ca*9+bx,ey=sy+sa*9+by,hx=sx+ca*20,hy=sy+sa*20;
    limb(ex,ey,hx,hy,4,'#1b3435');limb(ex,ey,hx,hy,1,'#4fbf9f');limb(sx,sy,ex,ey,6,'#a3966f');limb(sx,sy,ex,ey,4,'#dccfa4');limb(hx-ca*3,hy-sa*3,hx+ca*6,hy+sa*6,3,'#5a3022');const q=clamp((.26-at)/.08);limb(hx+ca*8,hy+sa*8,hx+ca*(8+44*q),hy+sa*(8+44*q),2,P.sp>1?'#e9ece6':'#fff',E);return}
  if(!P.ground){const u=(clock-(P.flip??-9))/.3;if(u<1){pose('flip',u*11.99,f,x,y);return}const v=P.vy;pose('jump',(v<-430?0:v<-270?1:v<-110?2:v<90?3:v<250?4:v<460?5:6)*3+Math.floor(clock*13)%3,f,x,y);return}
  if(run){pose(dirX()&&Math.sign(P.vx)!=f?'skid':'run',P.ph/6.283*16,f,x,y);return}
  if(l<.17){pose('land',l<.05?0:l<.11?1:2,f,x,y);return}
  if(v>14)pose('skid',0,f,x,y);else pose('idle',clock*6,f,x,y);
}
function slashFx(s){const k=s.t/.2,e=1-(1-Math.min(1,k*2.2))**3,a0=s.a+s.d*(-1.75+3.4*Math.max(0,k*1.4-.4)),a1=s.a+s.d*(-1.75+3.5*e),cx=P.x+P.face*3,cy=P.y-50,w=(s.n==2||s.c=='2'?28:19)*(1-k),K=COL[s.c].map(v=>v*255|0).join(),n=100,ST=PX*2;for(let i=0;i<=n;i++){const u=i/n,a=a0+(a1-a0)*u,t=w*Math.sin(Math.PI*Math.min(1,u*1.02))*(.35+.65*u);for(let r=0;r<t;r+=ST)px(E,cx+Math.cos(a)*(s.r-r),cy+Math.sin(a)*(s.r-r),2,2,r<t*.3?`rgba(255,255,255,${1-k*.5})`:`rgba(${K},${(1-k)*.95})`)}}
