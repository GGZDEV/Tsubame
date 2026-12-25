/* ───── LES SALVES ───── tous les tireurs font feu ensemble et tout arrive sur toi pile sur un temps : une seule parade renvoie tout */
const cur=()=>TRK[DJ.st=='build'?DJ.nt:DJ.tr],lead=a=>{const r=a-DJ.s0,b=((Math.floor(r/16)%4)+4)%4;return cur().H[b].some(h=>h[0]==((r%16)+16)%16)};
const RF={w:-1,m:{}},notes=(E,L=44)=>{const o=[];for(let a=Math.ceil(E-.01);a<E+L;a++)if(lead(a))o.push(a);return o};
/* n impacts à partir de E, jamais plus serrés que gap secondes. Une phrase entendue dans la vague revient souvent, pas toujours : on la reconnaît, on ne la récite pas */
function phrase(E,n,gap){if(RF.w!=wave){RF.w=wave;RF.m={}}const o=notes(E),g=Math.max(2,Math.ceil(gap/DJ.s16-.05));if(!o.length)return null;const b0=Math.floor((Math.ceil(E)-DJ.s0)/16),key=((b0%4)+4)%4+'/'+n,z=DJ.s0+b0*16,m=RF.m[key];
  if(m&&m[0]+z>=E-.01&&Math.random()<.6)return m.map(x=>x+z);
  const f=o.filter(a=>a<E+(dropOn()?4:7)),R=[(f.length?f:o)[Math.min((f.length||1)-1,Math.random()*Math.random()*4|0)]];
  while(R.length<n){const c=o.filter(a=>a>=R[R.length-1]+g);if(!c.length)break;const q=Math.random();R.push(c[Math.min(c.length-1,q<.62?0:q<.9?1:2)])}
  RF.m[key]=R.map(a=>a-z);return R}
const PW=.12,RC=40; // la parfaite se juge à l'instant du clic : 0,12 s avant le temps, et jusqu'au contact
const tauA=A=>(DJ.pos-A)*DJ.s16;
let EP={v:0,c:'r',on:0};
function prochain(){let m=null;const see=(l,c)=>{if(l<.34&&l>-.1){if(!m||l<m.l-.02)m={l,c};else if(Math.abs(l-m.l)<=.02&&m.c!=c)m.c='2'}};
  for(const b of shots)if(b.A&&b.c!='k')see(-tauA(b.A),b.c);for(const f of foes)if(f.t=='ronin'&&f.w>0&&Math.abs(f.x-P.x)<150&&Math.abs(f.y-P.y+36)<90)see(f.w-.05,f.nx);return m}
function epee(){const q=mode=='run'&&!P.ex&&clock-P.par>.1?prochain():null,z=P.sa;const on=!!q&&q.l<PW;if(on&&!EP.on)EP.t=real;EP.on=on;EP.v=q?on?1:.30*(1-(q.l-PW)/(.34-PW)):0;if(q)EP.c=q.c;if(!EP.v||!z)return;
  // seulement le bout qui dépasse dans le dos ; la garde, elle, reste derrière le manteau. L'éclat part de la pointe
  const[x0,y0,x1,y1]=z,c=EP.c,d=Math.hypot(x1-x0,y1-y0)||1,ux=(x1-x0)/d,uy=(y1-y0)/d,K=rgb(COL[c]||WAR,on?.85:EP.v*1.5),e=Math.max(0,d-3);
  if(on){limb(x0-ux*2,y0-uy*2,x0+ux*e,y0+uy*e,4,K,E);limb(x0-ux*2,y0-uy*2,x1-ux,y1-uy,2,'#fff',E);const s=1-clamp((real-EP.t)/.15);if(s>0){const L=5+11*s;for(let i=-L;i<=L;i+=PX){const t=Math.abs(i)<L*.4?2:1;px(E,x0+i,y0,t,t,'#fff');px(E,x0,y0+i,t,t,'#fff')}}}
  else limb(x0,y0,x0+ux*e,y0+uy*e,2,K,E)}
const sal={A:0,last:0},nbOf=f=>f.t=='oni'||f.fo?1:0; // seuls les masques tirent en salve ; les autres ont chacun leur attaque
const flyT=()=>dropOn()?(DJ.dn<2?.95:DJ.dn<4?.85:.76):Math.max(.78,1.12-wave*.035),CHG=.34,lead_=()=>(flyT()+CHG)/(DJ.s16*4);
/* le silence entre deux phrases, en temps */
const REST=()=>dropOn()?(DJ.dn<2?1.5:DJ.dn<4?1.25:1):wave<3?2.5:wave<7?2:wave<13?1.75:1.25;
function salvo(){
  const q=DJ.pos/4,bt=DJ.s16*4,L=wave;if(q<sal.A)return;if(sal.last>q+40)sal.last=q;
  if(DJ.st=='build'&&DJ.end-DJ.pos<44)return;const sh=shuf(foes.filter(f=>nbOf(f)&&!f.mute&&!f.sv&&!(f.stun>0||f.hz>0)&&Math.abs(f.x-P.x)<VW*.52&&f.y>P.y-VH*.62));const drop0=dropOn(),B=foes.find(f=>f.t=='daru'&&!f.in);if(!B&&(!sh.length||G.wt<1.2&&!drop0&&sh.length<foes.filter(f=>nbOf(f)&&!f.mute&&!f.sv).length*.5))return;
  const drop=dropOn();
  if(B){ // le boss mène la danse : ses volées s'enchaînent, et les autres tirent avec lui
    const K=B.k||1,low=B.hp<B.hm/2,hot=K==1?low:drop||low;let A=Math.ceil(Math.max(sal.last+(K==1?1.5:K>3?.75:1),q+(Math.max(1.05,flyT())+CHG)/bt+.1));if(A%2&&K<3)A++;const o=B.lc=='r'?'b':'r',z=o=='r'?'b':'r',P0=K==1?(low?[[o,z,o],[o,z],['x',o],[o,'k',z]]:[[o,z],[o,o,z],[z,o]]):K>2&&(drop||low)?[[o,z,o],[o,z,o],['x',o,z],[o,'x',o],[o,'k',z],...(K>3?[[o,z,o,z],['x',o,'x']]:[])]:drop?[[o,z],[o,z],[o,z,o],['x',o],[o,'x']]:hot?[[o,z],[o,'k'],['x']]:[[o],[z],[o,'k'],[o,z]],V=pick(P0);
    {let a=A;B.q=(B.q||[]).concat(V.map((c,i)=>{if(i){const mi=a*4+Math.max(5,Math.ceil((c=='k'||V[i-1]=='k'?.85:K==1?.58:.46)/DJ.s16)),o=notes(mi,12);a=(o.length?o[Math.random()<.7?0:Math.min(1,o.length-1)]:mi)/4}return{c,A:a}}))}B.lc=V[V.length-1]=='x'?o:V[V.length-1]=='k'?o:V[V.length-1];sh.forEach((f,i)=>{const c=V[0]=='x'?'rb'[i%2]:V[0];f.sv={c,A};f.nx=c});sal.last=B.q[B.q.length-1].A;sal.A=sal.last-(Math.max(1.05,flyT())+CHG)/bt+(K==1?.4:0);return}
  const E=Math.max((sal.last+REST())*4,q*4+(flyT()+CHG)/DJ.s16+.3),o=pick(['r','b']),z=L<3?'r':o=='r'?'b':'r',o1=L<3?'r':o,set=(l,c,a)=>l.forEach(f=>{f.sv={c,A:a};f.nx=c});let last;
  if(sh[0].nx0){const A=(phrase(E,2,.7)||[E,E+6]).map(a=>a/4),bl=sh.filter(f=>f.nx0=='b'),rd=sh.filter(f=>f.nx0!='b');set(bl.length?bl:rd,bl.length?'b':'r',A[0]);if(bl.length)set(rd,'r',A[1]);for(const f of sh)f.nx0=0;last=A[1]}
  else{const mx=drop?(DJ.dn<2?3:4):L<3?2:L<6?3:4,seul=Math.random()<(drop?.14:.2)||sh.length<2,ph=phrase(E,seul?1:2+(Math.random()*(Math.min(mx,sh.length)-1)|0),drop?(DJ.dn<2?.42:.34):Math.max(.38,.58-L*.014))||[Math.ceil(E)];
    const K=ph.length,co=K==1?'a':pick(K==2?['ab','ab','aa']:K==3?['aab','aba','abb','aaa']:['aabb','abab','aaab','abba']),use=sh.slice(0,K==1?(drop?5:6):K+(drop?2:L<8?1:2));
    // des tirs seuls, puis l'accent ; ceux qui restent tirent dans la phrase suivante
    ph.forEach((a,k)=>{const c=co[k]=='a'?o1:z,l=k<K-1?use.slice(k,k+1):use.slice(k);if(k==K-1&&L>8&&l.length>1&&Math.random()<.28){const h=l.length>>1;set(l.slice(0,h),o,a/4);set(l.slice(h),z,a/4)}else set(l,c,a/4)});last=ph[K-1]/4}
  sal.last=last;sal.A=last-lead_()+REST()-.6}
function think(f,dt){
  if(f.in){const k=clamp(1-(f.in-DJ.pos)/3.2);f.x=f.ix;f.y=f.iy-760*(1-k*k);f.face=P.x<f.x?-1:1;return}
  if(f.t=='daru'){const sb=Math.floor(DJ.pos/(f.k==1?(f.hp<f.hm/2?48:96):dropOn()||f.hp<f.hm/2?32:64));if(f.sb==null)f.sb=sb;if(sb!=f.sb){f.sb=sb;f.sd*=-1;f.rush=.55;kick(0,9);SFX.dash()}f.rush=(f.rush||0)-dt;if(f.rush>0)for(let i=0;i<3;i++)parts.push({x:f.x+rnd(-60,60),y:f.y+rnd(-70,70),vx:-f.vx*.2,vy:rnd(-40,40),l:rnd(.2,.5),c:Math.random()<.5?RED:WAR,g:0,k:'s'})}
  f.time+=dt;f.fl=(f.fl||0)-dt;f.rec=(f.rec||0)-dt;const dx=P.x-f.x,dy=P.y-36-f.y;
  if(!f.fly){f.lost=Math.abs(dx)>620||Math.abs(dy)>150?(f.lost||0)+dt:0;if(f.lost>3.2&&!f.w&&!(f.stun>0||f.hz>0)){boom(f.x,f.y,VIO,180,1.3);foes=foes.filter(q=>q!=f);const n=foe(f.t,{s:f.s,hp:f.hp,cd:1.1});if(n.t==f.t)n.hm=f.hm;return}}
  if(Math.hypot(dx,dy)>1500){f.x=P.x+Math.sign(-dx||1)*VW*.6;f.y=f.fly?cam.y-40:P.y-f.h/2-60;f.vy=0}
  if(f.hz>0)f.hz-=dt;
  if(f.stun>0){f.stun-=dt;f.vx*=1-dt*5;if(f.fly)f.vy*=1-dt*5}
  else if(!f.w)f.face=dx<0?-1:1;
  if(f.fly){if(!(f.stun>0||f.hz>0)){const last=foes.length==1&&f.t!='daru'?.55:1,B=f.t=='daru',tx=P.x+(B?f.sd*(300+Math.sin(f.time*.9)*50):f.ox*last)+Math.sin(f.time*.7)*30,ty=P.y-36+(B?(f.rush>0?-250:-60)+Math.sin(f.time*1.6)*70:f.oy*last)+Math.sin(f.time*1.3)*18,k=Math.min(1,dt*(B?(f.rush>0?9:3):2.2)),mx=B?(f.rush>0?1500:420):430;f.vx+=((tx-f.x)*2.6-f.vx)*k;f.vy+=((Math.min(ty,GY-f.h/2)-f.y)*2.6-f.vy)*k;const s=Math.hypot(f.vx,f.vy);if(s>mx){f.vx*=mx/s;f.vy*=mx/s}
      for(const o of foes)if(o!=f&&o.fly){const d=Math.hypot(o.x-f.x,o.y-f.y);if(d<66&&d>0){f.vx+=(f.x-o.x)/d*420*dt;f.vy+=(f.y-o.y)/d*420*dt}}}
    f.x+=f.vx*dt;f.y+=f.vy*dt}
  else{ // au sol : marche, saute vers toi, se laisse tomber
    const near=f.t=='ronin'?72:230,gr=f.pl;if(!(f.stun>0||f.hz>0)&&!f.w){const go=Math.abs(dx)>near?Math.sign(dx):f.t=='spid'&&Math.abs(dx)<120?-Math.sign(dx):0,v=f.t=='ronin'?205+Math.min(70,wave*4):95;f.vx+=clamp(go*v-f.vx,-900*dt,900*dt);f.jc=(f.jc||rnd(.4,1.4))-dt;if(gr&&f.jc<0&&Math.abs(dx)<420){f.jc=rnd(.9,2);if(dy<-90){f.vy=-Math.min(900,Math.sqrt(2*GR*Math.min(300,-dy+50)));f.vx=clamp(dx*1.2,-300,300);f.pl=null}else if(dy>90&&!gr.g){f.dr=.25;f.pl=null;f.vy=60}else if(gr&&(f.x+f.vx*.15>gr.x1||f.x+f.vx*.15<gr.x0)&&!gr.g){f.vy=-520;f.vx=clamp(dx*1.4,-330,330);f.pl=null}}}
    else if(f.pl&&!f.dash)f.vx*=1-dt*8;f.dr=(f.dr||0)-dt;f.vy+=GR*dt;if(f.y>GY+160){foes=foes.filter(q=>q!=f);return}f.wk=(f.wk||0)+f.vx*f.face*dt;const y0=f.y+f.h/2;f.x+=f.vx*dt;f.y+=f.vy*dt;f.pl=null;if(f.dr<=0&&f.vy>=0)for(const p of PL)if(!(p.g&&inVoid(f.x))&&f.x>p.x0-6&&f.x<p.x1+6&&y0<=p.y+3&&f.y+f.h/2>=p.y){f.y=p.y-f.h/2;f.vy=0;f.pl=p;break}}
  if(f.t=='ronin'){ // coup de sabre annoncé par un éclat de couleur : à parer avec le bon clic
    f.cd-=dt;if(f.dash>0){f.dash-=dt;if(f.dash<=0)f.dash=0}
    if(!f.w&&!(f.stun>0||f.hz>0)&&f.cd<=0&&Math.abs(dx)<118&&Math.abs(dy)<70&&busy(f)<2){f.tok=1;let tb=(1-((DJ.pos/4)%1+1)%1)*4*DJ.s16;while(tb<.52)tb+=4*DJ.s16;f.w=f.w0=tb;f.vx=0;f.cb=wave>9&&Math.random()<Math.min(.6,.3+wave*.012)?1:0;f.n2=f.nx=='r'?'b':'r';SFX.jump()}
    if(f.w>0){f.w-=dt;if(f.w>.22){const q=(DJ.pos+f.w/DJ.s16)/4;f.w-=clamp((q-Math.round(q))*4*DJ.s16,-dt*.3,dt*.3)}f.ch=1-f.w/f.w0;if(f.w<=0){f.w=0;f.ch=0;f.tok=0;f.cd=rnd(.5,1.1);f.vx=f.face*420;f.dash=.14;f.cut=.16;f.ct=clock;SFX.sword(0);if(Math.abs(P.x-f.x-f.face*46)<72&&Math.abs(dy)<74&&P.roll<=0)hurt();f.nx=nextCol()}}f.cut=(f.cut||0)-dt;return}
  if(f.stun>0||f.hz>0){f.tok=0;f.ch=0;f.sv=null;return}
  if(!nbOf(f)&&f.t!='daru'){role(f,dt);return}
  if(f.t!='daru'){const v=f.sv;f.ch=0;if(!v)return;const F=flyT(),left=(v.A*4-DJ.pos)*DJ.s16;if(left>F+CHG)return;f.nx=v.c;f.ch=clamp(1-(left-F)/CHG);if(left>F)return;f.sv=null;f.ch=0;if(left<.25)return;f.n++;const m=v.c=='k'?1:f.nb||1;
    for(let i=0;i<m;i++){const u=i-(m-1)/2,b=shootAt(f,u*.75,v.c,230);b.A=v.A*4;b.dx=u*20;b.dy=-Math.abs(u)*12}return}
  // le boss
  const F=Math.max(.7,f.k<2?1.05:flyT()-(f.k-1)*.06),v=f.q?.[0];f.ch=0;if(!v)return;const left=(v.A*4-DJ.pos)*DJ.s16;if(left>F+CHG)return;f.nx=v.c=='x'?'rb'[Math.floor(clock*18)%2]:v.c;f.ch=clamp(1-(left-F)/CHG);if(left>F)return;f.q.shift();f.ch=0;if(left<.25)return;
  const m=v.c=='k'?3:(dropOn()?9:6)+Math.min(4,f.k)+(f.hp<f.hm/2?2:0);for(let i=0;i<m;i++){const u=i-(m-1)/2,b=shootAt(f,u*2.7/m,v.c=='x'?'rb'[i%2]:v.c,330);b.A=v.A*4;b.dx=u*(v.c=='k'?26:7);b.dy=-Math.abs(u)*4}
  f.rec=.2;kick(0,8);boom(f.x,f.y,COL[v.c]||WAR,360,2)}
/* à chacun son attaque.
   Araignée : une boule noire au ras du sol, on saute par-dessus ou on roule, puis on va la chercher.
   Tengu : un sniper. Il vise, tire une balle lourde, et la renvoie une fois dans l'autre couleur.
   Lanterne : ne tire jamais, elle rallume les boucliers des autres. À tuer en premier. */
const beatIn=s=>Math.ceil(DJ.pos/4+s/(DJ.s16*4));
function role(f,dt){
  const bt=DJ.s16*4,left=()=>(f.A*4-DJ.pos)*DJ.s16;f.ch=0;if(f.mute||DJ.st=='build'&&DJ.end-DJ.pos<44){f.A=null;return}
  if(f.t=='spid'){const dx=P.x-f.x,same=Math.abs(P.y-f.y-f.h/2)<40&&Math.abs(dx)<520;if(f.A==null){if((f.cd-=dt)<=0&&same&&f.pl&&foes.filter(o=>o.t=='spid'&&o.A!=null).length<1){f.A=beatIn(.6);f.sx=Math.sign(dx)||1}return}
    const l=left();f.nx='k';f.ch=clamp(1-l/.6);f.vx*=1-Math.min(1,dt*9);if(l>0)return;f.A=null;f.ch=0;f.cd=rnd(1.6,2.4)*(wave>14?.75:1);f.rec=.14;shots.push({x:f.x+f.sx*24,y:f.y+f.h/2-13,vx:f.sx*(300+Math.min(120,wave*4)),vy:0,c:'k',own:f,t:2,flat:1});SFX.shot();boom(f.x,f.y,VIO,160,1.3);return}
  if(f.t=='teng'){if(f.A==null){if((f.cd-=dt)<=0&&Math.abs(P.x-f.x)<VW*.56&&foes.filter(o=>o.t=='teng'&&o.A!=null).length<1){f.A=beatIn(1.15);f.nx=pick(['r','b']);SFX.aim()}return}
    const l=left(),F=.42;f.ch=clamp(1-(l-F)/.75);if(l>F){f.aim=l>F+.16?[P.x,P.y-36]:f.aim||[P.x,P.y-36];return}f.ch=0;heavy(f,f.nx,f.A);f.A=null;f.cd=rnd(2.2,3)*(wave>16?.75:1);return}
  if(f.t=='lant'){ // elle relie ses protégés d'un fil de lumière
    f.ln=(f.ln||[]).filter(o=>foes.includes(o)&&o.sh);if(f.cd>0){f.cd-=dt;return}if(!DJ.t8||f.ln.length>2)return;const o=foes.filter(o=>o.t!='lant'&&o.t!='daru'&&!o.sh&&!o.w&&!(o.stun>0)&&Math.hypot(o.x-f.x,o.y-f.y)<520).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0];if(!o){f.cd=.3;return}
    o.sh=1;f.ln.push(o);f.cd=Math.max(1,1.9-wave*.03);f.rec=.12;boom(o.x,o.y,CYA,200,1.6);SFX.link()}}
function heavy(f,c,A){const b=shootAt(f,0,c,700);b.A=A*4;b.dx=b.dy=0;b.hv=1;kickX=f.x<P.x?4:-4;f.vx-=(P.x<f.x?-1:1)*160}
function lantDead(f){for(const o of f.ln||[])if(foes.includes(o)&&o.sh)breakSh(o)} // sa mort éteint tous ses boucliers
let qSeen=-1,far=0,bseen=0;
/* corps à corps et tirs ne se croisent jamais : on n'enchaîne tôt que d'une vague de masques à la suivante */
const duel=L=>L==4||L>4&&L!=6&&L!=9&&L!=11&&L%3==1,reste=()=>duel(wave+1)||wave<1||foes.some(f=>f.t=='ronin')?0:Math.min(4,1+Math.floor(wave/4));
function spawn(){wave++;const L=wave;if(L<3){for(let i=0;i<2+L;i++)foe('oni');return}if(L==3){for(const c of['b','b','r','r'])foe('oni',{nx0:c});tip('Tirs bleus',useName('blue')+' pour les renvoyer',2.6);return}
  if(L==4){foe('ronin',{nx:'r',cd:.3});foe('ronin',{nx:'b',cd:1.6});tip('Ronin','Quand sa lame brille, pare avec la même couleur',3);return}if(L==6){foe('spid',{cd:.5});for(let i=0;i<4;i++)foe('oni');tip('Tirs noirs','Aucun sabre ne les arrête : esquive à travers avec '+useName('roll'),2.8);return}
  // une vague = un seul type de danger : soit du corps à corps, soit des tirs, jamais les deux
  if(L==9){foe('teng',{cd:.5});for(let i=0;i<5;i++)foe('oni');tip('Tengu','Il renvoie sa balle une fois : pare encore',2.8);return}if(L==11){foe('lant',{cd:.4});for(let i=0;i<5;i++)foe('oni');tip('Lanterne','Elle protège les autres : éteins-la d\'abord',2.8);return}
  if(L%3==1){const n=Math.min(5,2+Math.floor(L/6));for(let i=0;i<n;i++)foe('ronin',{cd:.2+i*.55})}
  else horde(Math.min(SLOT.length,4+Math.floor(L*.6)))}
function horde(n,o={}){ // o.fo : figurants de drop, un tir et un coup chacun
  const L0=wave;if(o.fo){for(let i=0;i<n;i++)foe(pick(['oni','oni','oni','oni',...(L0>6?['spid']:[]),...(L0>9&&DJ.dn>1?['teng']:[]),...(L0>11&&DJ.dn>1?['lant']:[])]),o);return}
  const L=wave,sp=L>6&&Math.random()<.6?1:0,tg=L>9&&Math.random()<.55?(L>17?2:1):0,la=L>11&&Math.random()<.55?1:0;for(let i=0;i<sp;i++)foe('spid',{cd:1.4});for(let i=0;i<tg;i++)foe('teng',{cd:1+i*2});if(la)foe('lant',{cd:.8});for(let i=0;i<n-sp-tg-la;i++)foe('oni')}
const BLAZE=['Goro le Borgne','Tetsu Mâchoire','Kuma Double-Fonte','Oyabun Zéro'];
/* le premier boss s'apprend, les suivants montent d'un cran à chaque fois : vie, volées, escorte */
const BHP=k=>[85,160,245,330][k-1]||330+(k-4)*50;
function bossIn(k){const h=BHP(k),s=P.face;foe('daru',{hp:h,hm:h,s:'daru'+(k-1)%4,k,n0:BLAZE[(k-1)%4],in:DJ.end,ix:P.x+s*250,iy:P.y-70,sd:s,q:[]})}
function landed(f){f.in=0;f.vy=0;kick(.14,34);rum(1,1,500);aber=2;punch=.22;SFX.boom(true);SFX.quake(1);for(const r of[240,460,760])boom(f.x,f.y+60,r>400?WAR:RED,r,3);for(let i=0;i<70;i++)parts.push({x:f.x+rnd(-60,60),y:f.y+80,vx:(i%2?1:-1)*rnd(120,760),vy:rnd(-420,-20),l:rnd(.3,.9),c:i%3?WAR:RED,g:700,k:'s'});for(let i=0;i<6;i++)dust(f.x+rnd(-200,200),f.y+90,8,rnd(-80,80))}
const bossK=()=>foes.find(f=>f.t=='daru')?.k||1;
function crowd(){ // pendant la montée ils affluent sans tirer ; pendant le drop il en revient toujours
  const d=DJ,boss=foes.some(f=>f.t=='daru');if(d.st=='build'&&d.bossQ&&!boss&&d.end-d.pos<3.2)bossIn(d.bossQ);if(!d.t16)return;const n=foes.length;
  if(d.st=='build'&&d.end-d.pos<46&&n<16&&d.g16%2==0)horde(1,{mute:1,fo:1});
  if(dropOn()&&d.end-d.pos>18&&n<(boss?bossK()<2?3:4+bossK()*1.2:DJ.dn<2?10:13)&&(boss?d.g16%4==0:d.g16%2))horde(1,{fo:1})}
function quake(){ // il approche : la ville tremble à chaque temps, de plus en plus fort
  const d=DJ;if(d.kick!=0)return;const B=foes.find(f=>f.t=='daru'&&!f.in);if(d.st=='build'&&d.bossQ){const u=1-(d.end-d.pos)/BLD;kick(0,5+u*u*26);rum(u,u*.8,170);SFX.quake(.25+u*.6);for(let i=0;i<6+u*22;i++)parts.push({x:cam.x+rnd(0,VW),y:cam.y+rnd(-10,VH*.5),vx:rnd(-15,15),vy:rnd(60,260),l:rnd(.4,1.1),c:[.6,.62,.55],g:500,k:'d'})}
  else if(B&&dropOn()){const b=Math.round(d.pos/4)%4==0;kick(0,b?13:6);boom(B.x,B.y,b?RED:WAR,b?420:240,b?2.4:1.3);if(b)spark(B.x,B.y,18,WAR,520)}}
