/* ───── MOTEUR DE LUMIÈRE (WebGL) ───── */
const cv=$('view'),gl=cv.getContext('webgl',{antialias:false,preserveDrawingBuffer:true});
const VS='attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}',H='precision highp float;varying vec2 u;';
const NO='float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.55+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.17;}';
function prog(fs,vs=VS){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,H+fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const c={};return{p,u:n=>c[n]??(c[n]=gl.getUniformLocation(p,n))}}
// 0. la scène, morceau par morceau, au pixel près
const pQ=prog(`uniform sampler2D t;uniform vec4 D,hz;uniform vec3 tint;uniform float k;void main(){vec4 c=texture2D(t,u);c.rgb*=tint;if(u.y>D.x&&u.y<D.y)c.rgb*=D.z;c.rgb=mix(c.rgb,hz.rgb*c.a,hz.a);gl_FragColor=c*k;}`,'attribute vec2 p;varying vec2 u;uniform vec4 R,T;uniform vec2 S;void main(){u=mix(T.xy,T.zw,p);vec2 q=(R.xy+p*R.zw)/S;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}');
const SC=`uniform sampler2D sc;uniform vec2 cam,view,sz;vec2 su(vec2 w){vec2 q=(w-floor(cam))/sz;return vec2(q.x,1.-q.y);}`;
// 1. carte de lumière
/* normal map du décor : relief tiré des pixels à deux échelles, recalculé à chaque image */
const pN=prog(`uniform sampler2D sc;uniform vec2 px;float l(vec2 o){return dot(texture2D(sc,u+o*px).rgb,vec3(.35,.5,.15));}
 void main(){vec2 n=vec2(0);for(int i=0;i<2;i++){float k=i==0?1.5:5.,g=i==0?1.9:1.5;n+=vec2(l(vec2(-k,0.))-l(vec2(k,0.)),l(vec2(0.,k))-l(vec2(0.,-k)))*g;}vec3 q=normalize(vec3(n*1.7,1.));float c=l(vec2(0.));gl_FragColor=vec4(q.xy*.5+.5,c,1.);}`);
/* normal map des persos : la silhouette est gonflée comme un volume, les plis viennent du dessin */
const pM=prog(`uniform sampler2D sa;uniform vec2 px;float a(vec2 o){return texture2D(sa,u+o*px).a;}float l(vec2 o){vec4 c=texture2D(sa,u+o*px);return dot(c.rgb,vec3(.35,.5,.15));}
 void main(){if(a(vec2(0.))<.4){gl_FragColor=vec4(.5,.5,0.,1.);return;}vec2 n=vec2(0);for(int i=0;i<8;i++){float t=float(i)*.7854;vec2 d=vec2(cos(t),sin(t));n+=d*((1.-a(d*1.5))*1.1+(1.-a(d*4.))*.8+(1.-a(d*8.))*.55);}n*=.30;n+=vec2(l(vec2(-1.,0.))-l(vec2(1.,0.)),l(vec2(0.,1.))*.0+l(vec2(0.,-1.))-l(vec2(0.,1.)))*.9;vec3 q=normalize(vec3(n.x,-n.y,.75)*vec3(1.,-1.,1.));gl_FragColor=vec4(q.xy*.5+.5,1.,1.);}`);
const LG=`uniform vec4 L[36];uniform vec3 C[36];uniform float N;`;
const pL=prog(SC+LG+`uniform sampler2D oc,nm;
 void main(){vec2 w=cam+vec2(u.x,1.-u.y)*view;vec3 m=texture2D(nm,su(w)).rgb;vec3 n;n.xy=(m.xy*2.-1.)*vec2(1.,-1.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));vec3 s=vec3(0);
 for(int i=0;i<36;i++){if(float(i)>=N)break;vec2 q=L[i].xy-w;float r=length(q);if(r>L[i].z)continue;float k=1.-r/L[i].z;k*=k;vec3 l=normalize(vec3(q,46.));float nl=max(dot(n,l),0.),df=nl*.95+.1,sp=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),22.)*(.15+m.b)*.55,sh=1.;vec2 st=q/9.;for(int j=1;j<9;j++){sh-=texture2D(oc,su(w+st*float(j))).r*.13;}s+=C[i]*L[i].w*k*(df+sp)*max(sh,.12);}
 gl_FragColor=vec4(s*.33,1);}`);
/* lumière reçue par les persos, pixel par pixel, avec leur propre relief */
const pS=prog(LG+`uniform sampler2D sn;uniform vec2 art,off;void main(){vec3 m=texture2D(sn,u).rgb;if(m.b<.5){gl_FragColor=vec4(0,0,0,1);return;}vec2 w=(floor(vec2(u.x,1.-u.y)*art)+.5+off)*1.5;vec3 n;n.xy=(m.xy*2.-1.)*vec2(1.,-1.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));vec3 s=vec3(0);
 for(int i=0;i<36;i++){if(float(i)>=N)break;vec2 q=L[i].xy-w;float r=length(q);if(r>L[i].z)continue;float k=1.-r/L[i].z;k*=k;vec3 l=normalize(vec3(q,38.));float nl=dot(n,l)*.62+.38;s+=C[i]*L[i].w*k*(max(nl,0.)*max(nl,0.)*1.25+pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),18.)*.4);}gl_FragColor=vec4(s*.33,1);}`);
/* nappes de brume du fond : chacune défile à sa vitesse, entre deux rangées d'immeubles */
const pD=prog(`uniform vec4 fo;uniform vec2 S;uniform float t;`+NO+`float d(float x,float z){vec2 q=vec2(u.x,1.-u.y)*S+vec2(x,0.);return .35+1.1*fb(q*vec2(.0052,.0105)*z+vec2(t*.035,-t*.012));}void main(){gl_FragColor=vec4(d(fo.x,fo.z)*.6,d(fo.y,fo.w)*.6,0.,1.);}`);
const pG=prog(`uniform sampler2D fg;uniform vec4 fc;uniform float fy,ch;void main(){vec2 e=texture2D(fg,vec2(u.x,1.-u.y)).rg;float n=mix(e.r,e.g,ch)/.6;float d=clamp(fc.a*n*mix(.55,1.35,smoothstep(.1,1.,u.y+fy)),0.,1.);gl_FragColor=vec4(fc.rgb*(.72+.36*n)*d,d);}`,'attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}');
/* source du bloom : les balles et les tubes néon, rien d'autre */
const pX=prog(SC+`uniform sampler2D ba,am,sa;uniform vec2 art,off,st;uniform float gy;uniform vec3 S[20];vec2 ac(vec2 w){vec2 a=(floor(w/1.5-off)+.5)/art;return vec2(a.x,1.-a.y);}
 void main(){vec3 s=vec3(0);vec2 w0=cam+vec2(u.x,1.-u.y)*view;vec3 loc=texture2D(am,u).rgb;float ll=max(loc.r,max(loc.g,loc.b));for(int i=0;i<4;i++){vec2 o=(i==0?vec2(-1,-1):i==1?vec2(1,-1):i==2?vec2(-1,1):vec2(1,1))*st;vec2 w=w0+o;vec4 b=texture2D(ba,ac(w));float bm=max(b.r,max(b.g,b.b));s+=b.rgb*smoothstep(.25,.7,bm)*1.5;
  vec4 c=texture2D(sc,su(w));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,.01);float n=smoothstep(.62,.92,mx)*smoothstep(.30,.62,sat)*smoothstep(.06,.34,mx-ll)*c.a*(1.-texture2D(sa,ac(w)).a)*step(w.y,gy);s+=c.rgb*c.rgb*n*1.25;}
  float dk=0.;for(int i=0;i<20;i++)dk=max(dk,S[i].z*(1.-smoothstep(20.,90.,length(w0-S[i].xy))));vec4 b0=texture2D(ba,ac(w0));gl_FragColor=vec4(s*.25*(1.-dk*.45*(1.-b0.a)),1);}`);
// 2. composition
const pC=prog(SC+`uniform sampler2D li,sa,se,am,sn,sl,hm;uniform vec2 art,off,px,ho,cp;uniform float hf,t,foc,zs,gy,ink,bt,dr,nr;uniform vec3 vb;uniform vec3 S[20],V[3],hc,G[6];uniform vec2 VD[4];`+NO+`
 vec4 sm(vec2 w){vec2 p=w-floor(cam),f=fract(p-.5)-.5;p=floor(p-.5)+1.+clamp(f*zs,-.5,.5);vec2 q=p/sz;return texture2D(sc,vec2(q.x,1.-q.y));}
 vec4 art2(sampler2D s,vec2 w){vec2 a=(floor(w/1.5-off)+.5)/art;return texture2D(s,vec2(a.x,1.-a.y));}
 float he(vec2 w){vec2 a=(floor(w/1.5-off)+.5-ho)/vec2(176.,150.);if(a.x<0.||a.y<0.||a.x>1.||a.y>1.)return 0.;return texture2D(hm,vec2(a.x,1.-a.y)).a;}
 vec3 amb(vec2 q){vec3 a=min(texture2D(am,clamp(q,.01,.99)).rgb*2.7,vec3(1.35));return max(mix(vec3(dot(a,vec3(.33))),a,1.75),0.);}
 void main(){vec2 v=vec2(u.x,1.-u.y),w=cam+v*view;vec3 L=texture2D(li,u).rgb*3.;L=L/(1.+.42*max(L.r,max(L.g,L.b)));vec4 s0=sm(w);vec3 b=s0.rgb;float near=s0.a;if(vb.x>0.){float lm=smoothstep(.22,.72,max(b.r,max(b.g,b.b)))*near;float gp=smoothstep(.40,.60,ns(w*vec2(.0052,.0075)+vb.z*vec2(17.3,9.1)));b*=1.+lm*(vb.y*(.18+.95*gp)-.20*vb.x*(1.-vb.y/max(vb.x,.01)));}float vd=0.;for(int i=0;i<4;i++)vd=max(vd,step(VD[i].x,w.x)*step(w.x,VD[i].y));float ve=0.;for(int i=0;i<4;i++)ve=max(ve,smoothstep(VD[i].x-30.,VD[i].x+90.,w.x)*(1.-smoothstep(VD[i].y-90.,VD[i].y+30.,w.x)));float gd=step(gy,w.y)*(1.-vd);
 vec3 c=b*(1.+.03*sin(t*1.7+w.x*.02)+bt*(.07+.16*dr)*near)+(b+vec3(.02,.028,.025))*L*(1.75*near+.12)+L*.018;
 float fog=fb(w*vec2(.0065,.009)+vec2(t*.05,-t*.02))*fb(w*.013-vec2(t*.03,t*.05)+9.);float dens=(.10+.95*(1.-near))*smoothstep(-500.,1300.,w.y);c+=hc*fog*dens*.42;c+=L*(fog*.5+.05)*(.25+(1.-near)*.45);
 for(int i=0;i<3;i++){float st=smoothstep(110.,0.,length((w-vec2(V[i].x+sin(t*.6+w.y*.02)*14.,V[i].y))*vec2(1.2,.34)));if(st>0.)c+=mix(hc*2.4,vec3(.6,.2,.14),V[i].z)*st*fb(w*.02+vec2(0.,t*.35))*.42;}
 if(ve>0.){float dq=smoothstep(gy-420.,gy+90.,w.y+fb(w*.006+vec2(t*.04,t*.03))*170.-70.);c=mix(c,hc*(1.05+.55*fb(w*.01-vec2(t*.05,0.)))+L*.10,dq*ve*.93);}
 if(dr>.01){float as=view.x/view.y;for(int i=0;i<5;i++){float f=float(i);vec2 o=vec2(as*(.1+f*.2),-.05),d=vec2(u.x*as,u.y)-o;float an=sin(t*(.7+f*.13)+f*2.4)*.55,dd=abs(d.x*cos(an)-d.y*sin(an));float bm=smoothstep(.030,.0,dd)*.5+smoothstep(.006,.0,dd);c+=mix(vec3(1.,.16,.10),vec3(.10,.75,1.),mod(f,2.))*bm*dr*(.18+.62*bt)*(1.-near*.93)*(.25+.75*u.y);}}
 // la rue mouillée renvoie la scène
 if(gd>.5){vec2 p=floor(w/1.5)*1.5;float dp=p.y-gy,g0=h2(p*.37),g1=ns(p*vec2(.09,.22)),g2=ns(p*vec2(.013,.05)+7.);
  // le bitume : grain, plaques plus sombres, lumière diffuse
  vec3 as=vec3(.040,.050,.052)*(.62+.5*g1+.35*g2)+(g0>.93?.030:g0<.10?-.012:0.);
  vec3 lu=vec3(0.);for(int i=-2;i<3;i++)lu+=sm(vec2(p.x+float(i)*13.+(g1-.5)*16.,gy-14.-dp*1.5-abs(float(i))*9.)).rgb*.2;
  c=as*(1.+L*1.5)+lu*(.10+.12*g1)*(1.-dp/170.)+L*.022;
  // les flaques : rares, plates, presque immobiles
  float pn=ns(vec2(p.x*.0105,dp*.045)+3.)+.16*ns(vec2(p.x*.045,dp*.16));float pu=step(.70,pn)*step(9.,dp),bo=step(.675,pn)*step(8.,dp)-pu;
  if(pu>.5){float rp=(ns(vec2(p.x*.05,dp*.3+t*.7))-.5)*2.4;vec2 m=vec2(w.x+rp,gy-dp*2.1-2.);vec3 r=sm(m).rgb*.6+art2(sa,m).rgb*.42+art2(se,m).rgb*.6;c=vec3(.014,.021,.023)+r*.72*(1.-dp/190.)+L*.04;}
  c*=1.-.35*max(bo,0.);
  // le bord du trottoir
  if(dp<7.){float jo=step(.965,fract(p.x/66.));c=vec3(.085,.105,.104)*(.8+.35*g1)*(1.-.5*jo)*(1.+L*1.1)+lu*.10;if(dp<1.5)c*=1.7;}else if(dp<10.)c*=.45;}
 float dk=0.;for(int i=0;i<20;i++){vec2 q=w-S[i].xy;dk=max(dk,S[i].z*(1.-smoothstep(16.,74.,length(q))));}float gr=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(gr),foc*.36)*(1.-foc*.3);c=mix(c,vec3(gr)*vec3(.16,.2,.2),dk*.86);
 if(ink>0.){float gi=dot(c,vec3(.3,.55,.15));c=mix(c,mix(vec3(.30,.035,.03),vec3(.02,.16,.19),smoothstep(.25,.75,u.x))*(.12+gi*1.5),ink);}
 // brume de premier plan : elle défile plus vite que la ville, reste en bas, et s'écarte des balles
 {float fz=fb((w+cp*.35)*vec2(.0045,.010)+vec2(t*.07,-t*.02));float fd=smoothstep(.38,.9,fz)*(.10+.42*smoothstep(.45,1.,v.y))*(1.-dk*.9);c=mix(c,hc*1.25+L*.12,fd*.55);}
 if(nr>0.){float gi=dot(c,vec3(.34,.5,.16));c=mix(c,vec3(.016,.006,.012)+vec3(.62,.03,.05)*smoothstep(.16,.75,gi)*.8,nr);}
 vec2 e=vec2(1.5,0.);vec4 s=art2(sa,w);float al=art2(sa,w-e.yx).a,ab=art2(sa,w+e.yx).a,ar=art2(sa,w+e).a,ax=art2(sa,w-e).a;
 // la ville éclaire les persos : chaque côté prend la couleur de ce qui brille de ce côté, le dessus celle du plafond
 for(int i=0;i<6;i++){float o=length((w-G[i].xy)/vec2(34.,6.));c*=1.-.6*G[i].z*smoothstep(1.,.15,o);}
 float ol=max(max(al,ar),max(ax,ab))*(1.-s.a);c*=1.-ol*.62;vec3 q=vec3(0);
 if(s.a>0.){vec3 nn=art2(sn,w).rgb;vec2 n=(nn.xy*2.-1.)*vec2(1.,-1.);vec3 P=art2(sl,w).rgb*3.;P=P/(1.+.35*max(P.r,max(P.g,P.b)));q=s.rgb/s.a;
  vec2 dx=vec2(85./view.x,0.),dy=vec2(0.,70./view.y);vec3 AR=amb(u+dx),AL=amb(u-dx),AU=amb(u+dy),A0=(amb(u)+AR+AL+AU)*.25;float nr=max(n.x,0.),nl=max(-n.x,0.),nu=max(-n.y,0.),nd=max(n.y,0.);
  vec3 K=vec3(.115,.13,.14)+A0*.66+AR*nr*1.15+AL*nl*1.15+AU*nu*.65+P*1.15;K*=1.-.3*nd;float m=dot(K,vec3(.3,.5,.2));K*=clamp(m*1.05,.78,1.4)/max(m,.05);K=mix(K,vec3(dot(K,vec3(.33))),.08);
  q*=K;float g0=.18+dot(q,vec3(.4));q+=((1.-ar)*AR+(1.-ax)*AL+(1.-al)*AU*.8)*g0*.8;q=mix(q,hc*.9,.06);
  // liseré du samouraï : la couleur vient du néon le plus proche de ce côté, l'intensité est garantie
  float h0=he(w);if(h0>.4){float r1=1.-he(w+e),l1=1.-he(w-e),u1=1.-he(w-e.yx),r2=1.-he(w+e*2.),l2=1.-he(w-e*2.),u2=1.-he(w-e.yx*2.);float mR=.18+.82*he(w-e*4.)*he(w-e*2.),mL=.18+.82*he(w+e*4.)*he(w+e*2.),mU=.18+.82*he(w+e.yx*4.)*he(w+e.yx*2.);r1*=mR;r2*=mR;l1*=mL;l2*=mL;u1*=mU;u2*=mU;vec3 rc=(AR+P*.5)*(r1+r2*.3)+(AL+P*.5)*(l1+l2*.3)+(AU+P*.8)*(u1+u2*.25)*.9;float rm=max(rc.r,max(rc.g,rc.b));float ed=clamp(max(max(r1,l1),u1)+.22*max(max(r2,l2),u2),0.,1.);rc=rc/max(rm,.02);rc=mix(rc,vec3(1.,.96,.88),.22);q=mix(q,rc*1.12,ed*.82);q=mix(q,vec3(1.25,1.2,1.1),hf);}}
 c=mix(c,q,s.a);
 vec4 em=art2(se,w);c=c*(1.-em.a*.9)+em.rgb*1.15;
 gl_FragColor=vec4(c*.5,1);}`);
const pB=prog(`uniform sampler2D a;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0);float w[5];w[0]=.2;w[1]=.17;w[2]=.12;w[3]=.07;w[4]=.04;for(int i=-4;i<5;i++){int k=i<0?-i:i;float q=k==0?w[0]:k==1?w[1]:k==2?w[2]:k==3?w[3]:w[4];vec3 c=texture2D(a,u+d*float(i)).rgb;s+=max(c-th,0.)*q;}gl_FragColor=vec4(s,1);}`);
const pF=prog(`uniform sampler2D a,b1,b2,ba;uniform float t,ab,fl,hurt,zm,dr,sd,nr;uniform vec2 zc,cam,view,art,off;uniform vec4 W[3];`+NO+`void main(){vec2 c=u-.5;float r=dot(c,c),as=view.x/view.y;vec2 q0=zc+(u-zc)*(1.-zm),qb=q0;float ring=0.;
 // onde de choc : elle déforme la ville, jamais les balles
 for(int i=0;i<3;i++){if(W[i].w<=0.)continue;vec2 d=(q0-W[i].xy)*vec2(as,1.);float R=length(d),g=exp(-pow((R-W[i].z)/.028,2.));q0-=d/max(R,.001)/vec2(as,1.)*g*W[i].w*.019;ring+=g*W[i].w;}
 vec2 o=c*(.0012+ab*.011)+c*ring*ab*.012;vec3 k=vec3(texture2D(a,q0+o).r,texture2D(a,q0).g,texture2D(a,q0-o).b)*2.;k+=vec3(1.,.95,.85)*ring*.07;vec3 bl=texture2D(b1,q0).rgb*1.25+texture2D(b2,q0).rgb*1.7;k+=bl*(1.-.8*nr);
 if(nr>.02){vec2 d=(u-zc)*vec2(as,1.);float R=length(d),an=atan(d.y,d.x)*24.,ln=smoothstep(.70,.86,ns(vec2(an,floor(t*14.)*7.)))*smoothstep(.42,.95,R+.12*ns(vec2(an*2.,3.)));k+=vec3(1.,.93,.86)*ln*nr*.55;}
 k*=mix(vec3(1.),mix(vec3(1.22,.86,.84),vec3(.80,1.04,1.24),sd),dr*.55);k+=vec3(1.,.93,.78)*fl;k=k*1.12/(1.+max(k-.72,0.)*.62);
 // étalonnage commun à toute la ville : verts ramenés vers le sarcelle, ombres froides, hautes lumières chaudes, contraste doux
 float gr=max(0.,k.g-max(k.r,k.b));k.b+=gr*.42;k.g-=gr*.10;float l=dot(k,vec3(.3,.55,.15));k=mix(vec3(l),k,1.12);k+=vec3(-.014,.010,.020)*(1.-smoothstep(0.,.45,l));k*=mix(vec3(1.),vec3(1.05,1.,.92),smoothstep(.35,.95,l));vec3 kk=clamp(k,0.,1.);k=mix(k,kk*kk*(3.-2.*kk),.28);
 k*=1.-r*.8;k+=vec3(.5,0.,.02)*hurt*smoothstep(.12,.5,r);k+=(h2(gl_FragCoord.xy+t)-.5)*.02;
 // les balles passent après tout le reste : ni étalonnage, ni brume, ni déformation
 vec2 w=cam+vec2(qb.x,1.-qb.y)*view,at=(floor(w/1.5-off)+.5)/art;vec4 B=texture2D(ba,vec2(at.x,1.-at.y));k=k*(1.-B.a)+B.rgb*1.06;gl_FragColor=vec4(k,1);}`);
