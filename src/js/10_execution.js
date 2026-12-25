/* ───── EXÉCUTION ───── on fonce à travers l'ennemi, le temps s'arrête, il s'ouvre en deux */
function execute(f){if(P.ex||f.t=='daru')return;rage(4);const d=Math.sign(f.x-P.x)||P.face,D=q=>(q.x-P.x)*d,fs=foes.filter(q=>q==f||(q.stun>0&&q.t!='daru'&&D(q)>-20&&D(q)<330&&Math.abs(q.y-f.y)<95)).sort((a,b)=>D(a)-D(b)),z=fs[fs.length-1],fy=f.pl?f.pl.y:Math.min(f.y+f.h*.42,GY);
  let x1=z.x+d*85;if(f.pl&&!f.pl.g)x1=clamp(x1,f.pl.x0+12,f.pl.x1-12);if(Math.abs(x1-f.x)<34)x1=f.x+d*46;
  P.ex={f,fs,t:0,d,x0:P.x,y0:P.y,x1,y1:fy,done:0};P.face=d;P.roll=0;P.inv=1;P.vx=P.vy=0;for(const q of fs){q.w=0;q.ch=0;q.stun=9;q.tok=0;q.sv=null}shots=shots.filter(b=>Math.hypot(b.x-P.x,b.y-P.y)>200);SFX.dash()}
const EXT=[.05,.105,.17]; // traversée, silence, sortie
{const lim=(k,ms)=>{const f=SFX[k];let t=-9;SFX[k]=(...a)=>{if(real-t<ms&&real>=t)return;t=real;f(...a)}};
  SFX.dash=()=>{hiss(.05,.5,1800,.7,'bandpass',0,9000)};SFX.cut=(i=0)=>{hiss(.035,.95,9500,.6,'highpass');hiss(.16,.5,7600,2.2,'bandpass',0,3000);tone(2900*1.04**i,.26,.13,'triangle',2750*1.04**i);tone(4350*1.04**i,.2,.08,'sine');tone(210,.07,.7,'sine',48)};
  SFX.glass=()=>{[2100,3170,4720,6300].forEach((f,i)=>tone(f*rnd(.96,1.04),.32-i*.05,.12,'triangle',f*.8));hiss(.18,.6,6800,.7,'highpass')};SFX.flick=()=>{hiss(.05,.25,5200,.8,'highpass')};SFX.psst=()=>{hiss(.35,.22,7400,.7,'highpass')};SFX.flap=()=>{for(let i=0;i<9;i++)hiss(.03,.13,1500+i*90,.9,'bandpass',ac?ac.currentTime+i*.055+Math.random()*.02:0)};SFX.grab=()=>{tone(190,.08,.4,'triangle',90);hiss(.05,.3,2400)};SFX.sheath=()=>{hiss(.13,.45,5200,1.4,'bandpass',0,2400);tone(2400,.16,.1,'triangle',2300);tone(150,.09,.5,'sine',60)};SFX.aim=()=>{tone(1400,.5,.05,'square',2600)};SFX.link=()=>{tone(700,.16,.09,'triangle',1500)};SFX.rank=k=>{[0,7,12].slice(0,1+Math.min(2,k)).forEach((n,i)=>tone(520*2**((n+k*2)/12),.22,.1,'triangle',520*2**((n+k*2)/12),ac?ac.currentTime+i*.055:0))};SFX.quake=v=>{tone(62,.42,.85*v,'sine',26);hiss(.4,.5*v,210,.8,'lowpass')};lim('glass',.05);
  let PS=null,vr=0,PB=null;
  const forge=()=>{const R=ac.sampleRate,N=()=>Math.random()*2-1,T=6.2832,th=Math.tanh,ms=(b,c)=>{for(const o of c)for(let i=0;i<o.length;i++)b=Math.max(b,Math.abs(o[i]));return b},mk=(d,f,ch=1)=>{const b=ac.createBuffer(ch,R*d|0,R),c=[];for(let k=0;k<ch;k++){const o=b.getChannelData(k);f(o,o.length,k);c.push(o)}const m=ms(1e-6,c);for(const o of c)for(let i=0;i<o.length;i++)o[i]*=.95/m*Math.min(1,(o.length-i)/500);return b};
    // une vraie lame : 34 modes qui résonnent, frappés par du bruit. Les deux sabres rebondissent l'un sur l'autre, puis glissent
    const lame=(base,d,frot,dec)=>{const F=[...Array(34)].map((_,k)=>base*(1+k*.31+.022*k*k)*(1+.03*N())).filter(f=>f<R*.42),reb=[[0,1],[.007+Math.random()*.004,.6],[.019+Math.random()*.006,.4],[.036+Math.random()*.008,.22]];
      return mk(d,(o,n,c)=>{const M=F.map(f=>{const g=f*(1+(c?.0016:-.0016)),r=Math.exp(-(dec+g/950)/R);return[2*r*Math.cos(T*g/R),r*r,0,0,(g>1900&&g<7000?1:.5)*(.5+Math.random())*g/9000]});let hp=0,px=0;for(let i=0;i<n;i++){const t=i/R;let x=0;for(const[a,v]of reb)if(t>=a&&t<a+.0025)x+=N()*v;x+=N()*frot*Math.min(1,t*60)*Math.exp(-t*13);let v=x*.5;for(const m of M){const y=m[0]*m[2]-m[1]*m[3]+x*m[4];m[3]=m[2];m[2]=y;v+=y}const w=v;hp=.93*(hp+w-px);px=w;o[i]=hp}let q=1e-6;for(const v of o)q=Math.max(q,Math.abs(v));for(let i=0;i<n;i++)o[i]=th(o[i]/q*3.2)},2)};
    return{acier:[0,1,2,3].map(()=>lame(1080+Math.random()*160,.75,.05,5.5)),sec:[0,1,2].map(()=>lame(1500+Math.random()*200,.28,.03,17)),
      coup:mk(.24,(o,n)=>{let h=0,l=0;for(let i=0;i<n;i++){const t=i/R;h+=(52+250*Math.exp(-t*42)+900*Math.exp(-t*300))/R*T;l+=(N()-l)*.5;o[i]=th(Math.sin(h)*6*Math.exp(-t*16)+l*2.5*Math.exp(-t*170))}}),
      claque:mk(.09,(o,n)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/R,x=N();a+=(x-a)*.55;b+=(a-b)*.12;o[i]=th((a-b)*5*Math.exp(-t*52))}},2),
      tambour:[0,1,2].map(()=>mk(.95,(o,n)=>{const j=1+.03*N();let h=0,l=0,b=0;for(let i=0;i<n;i++){const t=i/R;h+=(64+85*Math.exp(-t*30))*j/R*T;l+=(N()-l)*.35;b+=(N()-b)*.12;const salle=t>.012&&t<.21?b*1.5*(1-(t-.012)/.35):b*.9*Math.exp(-(t-.2)*22);o[i]=th((Math.sin(h)*2.2*Math.exp(-t*5)+.8*Math.sin(h*1.593)*Math.exp(-t*10)+.5*Math.sin(h*2.14)*Math.exp(-t*14)+l*3.5*Math.exp(-t*70)+(t>.012?salle:0))*1.5)}},2)),
      bois:mk(.12,(o,n)=>{for(let i=0;i<n;i++){const t=i/R;o[i]=th((Math.sin(t*T*1240)+.7*Math.sin(t*T*2010)+.4*Math.sin(t*T*3350))*2.4*Math.exp(-t*62)+N()*Math.exp(-t*400))}}),
      zap:mk(.26,(o,n)=>{let h=0,m=0;for(let i=0;i<n;i++){const t=i/R,f=110+7800*Math.exp(-t*46);h+=f/R*T;m+=f*1.41/R*T;o[i]=th(Math.sin(h+1.8*Math.sin(m)*Math.exp(-t*20))*4*Math.exp(-t*13))}}),
      coupe:[0,1].map(k=>mk(.3,(o,n)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/R,f=2*Math.sin(3.1416*Math.min(R/6.5,1500+9000*Math.exp(-t*(16+k*5)))/R);a+=f*b;b+=f*(N()-a-.35*b);o[i]=th(b*1.6)*Math.min(1,t*700)*Math.exp(-t*15)}},2)),
      toc:mk(.13,(o,n)=>{let l=0,h=0;for(let i=0;i<n;i++){const t=i/R;h+=(150+260*Math.exp(-t*60))/R*T;l+=(N()-l)*.25;o[i]=th(Math.sin(h)*2*Math.exp(-t*36)+l*2*Math.exp(-t*85))}})}};
  // le bus des parades : à part de la musique, avec son propre écho calé sur le tempo
  const bus=()=>{if(PB)return PB;const b=ac.createGain(),d=ac.createDelay(1),f=ac.createGain(),w=ac.createGain(),h=ac.createBiquadFilter();const hs=ac.createBiquadFilter();hs.type='highshelf';hs.frequency.value=2200;hs.gain.value=6;b.connect(hs);hs.connect(out);b.gain.value=1;h.type='highpass';h.frequency.value=700;f.gain.value=.38;w.gain.value=.3;const e=ac.createGain();e.connect(b);e.connect(h);h.connect(d);d.connect(f);f.connect(d);d.connect(w);w.connect(out);return PB={b,d,e}};
  const joue=(b,v,r=1,at=0,rev=0)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=Array.isArray(b)?b[vr++%b.length]:b;s.playbackRate.value=r*(1+(Math.random()-.5)*.03);g.gain.value=v;s.connect(g);g.connect(bus().b);if(rev&&M){const w=ac.createGain();w.gain.value=rev;g.connect(w);w.connect(M.vs)}s.start(ac.currentTime+at)};
  // la note que joue le morceau à cet instant : tes parades suivent sa mélodie, donc elles tombent toujours juste
  const melo=k=>{const T=cur(),r=Math.round(gpos())-DJ.s0,s=((r%16)+16)%16,b=((Math.floor(r/16)%4)+4)%4,H=T.H[b],R=T.rt[b];let q=H[0][1];for(const h of H)if(h[0]<=s)q=h[1];const riche=new Set(T.H.flat().map(h=>h[1]%12)).size>4;let n=riche?q:24+R+[0,7,12,15,19,24][Math.max(0,k-1)%6];while(n<34)n+=12;while(n>51)n-=12;return{n,R:24+R,hi:T.hi=='chord'||T.hi=='scr'?'saw7':T.hi}};
  SFX.forge=()=>{if(ac&&!PS)PS=forge()};
  SFX.parade=(k,n,perf,mix,kit=S.par|0)=>{if(!ac)return;SFX.forge();const t=ac.currentTime,big=Math.min(1,.7+n*.06),up=Math.min(8,Math.max(0,k-1)),J=joue;
    if(!perf||kit==3){J(PS.toc,.55,.85);if(kit==3&&M){const m=melo(1);nt('chip',t,m.n-12,.07,.2,900,bus().b)}else J(kit==2?PS.bois:PS.sec,.12,.7);return}
    // la note attend la double-croche si elle est toute proche ; le choc, lui, part sans aucun délai
    const p=gpos(),w=(Math.ceil(p)-p)*DJ.s16,at=t+(w<.05?w:0),m=M&&melo(k),B=bus();B.d.delayTime.value=Math.min(.95,DJ.s16*3);
    const note=(i,v,len,cut=0,o=0,d=0)=>{if(m)nt(i,at+d,m.n+o,len,v,cut,B.e)};
    if(kit==0){J(PS.coup,.42*big);J(PS.claque,.62);J(PS.acier,.85,1+up*.02);note(m?.hi,.4,.26,7500);if(up>4)note('saw7',.16,.2,5000,12);if(n>2||mix)note('saw7',.2,.3,4200,mix?3:7)}
    else if(kit==1){J(PS.acier,.95,.94+up*.025,0,.5);J(PS.sec,.4,1.2,.03);J(PS.coup,.32*big,1.25);if(n>2)J(PS.acier,.45,.7,.045,.5);note('koto',.12,.5)}
    else if(kit==2){J(PS.tambour,.58*big,1+up*.035,0,.35);J(PS.bois,.8,1+up*.03);J(PS.claque,.45);J(PS.acier,.42,1.1);if(n>2)for(const[d,v]of[[1,.24],[2,.34]]){J(PS.tambour,v,1.3-d*.09,DJ.s16*d);J(PS.bois,v*1.3,1.1,DJ.s16*d)}note('koto',.3,.6)}
    else{J(PS.zap,.6,1.25+up*.05);J(PS.coup,.2*big,1.15);J(PS.claque,.75);J(PS.sec,.42,1.5);if(m){nt('pno',at,m.n+24,.55,.34,0,B.e);nt('koto',at+.004,m.n+12,.5,.26,0,B.e)}const q=DJ.s16/2;[0,7,12,...(up>3?[19]:[]),...(n>2?[24]:[])].forEach((o,i)=>note('chip',.36-i*.02,q*1.3,0,o,i*q))}
    if(M){const v=S.mus/100*.62,g=M.vol.gain,h=.06+.02*Math.min(4,n);g.cancelScheduledValues(t);g.setTargetAtTime(v*.22,t,.003);g.setTargetAtTime(v,t+h,.06)}}; // la musique s'efface un instant pour laisser passer le coup
  SFX.canette=()=>{if(!ac)return;SFX.forge();joue(PS.toc,.8,.8);joue(PS.coup,.3,1.2,.05);hiss(.05,.4,3200,1.2,'bandpass',.16);hiss(.32,.26,6800,.7,'highpass',.2)};
  SFX.pret=()=>{if(!ac)return;const f=HZ(48);tone(f,.05,.12,'triangle',f);tone(f*1.5,.09,.12,'triangle',f*1.5,.05)};
  SFX.slice=(i=0)=>{if(!ac)return;SFX.forge();joue(PS.coupe,.6,1+i*.07);joue(PS.sec,.26,1.15+i*.08,.012);joue(PS.coup,.26,1.35)};
  // écouter un son : trois parades qui s'enchaînent
  SFX.essai=i=>{audio();SFX.forge();[1,2,5].forEach((k,q)=>setTimeout(()=>SFX.parade(k,q==2?4:1,true,0,i),q*Math.round(DJ.s16*4000)))};
  lim('slice',.045);lim('boom',.06);lim('shot',.04)}
function exTick(dt){const e=P.ex;e.t+=dt;const k=clamp(e.t/EXT[0]),q=k*k;P.x=e.x0+(e.x1-e.x0)*q;P.y=e.y0+(e.y1-e.y0)*Math.min(1,k*1.4);P.vx=P.vy=0;P.inv=.6;
  if(k<1)for(let i=0;i<3;i++)ghosts.push({x:P.x-e.d*i*14,y:P.y,t:0,f:e.d,p:.4});else if(!e.cut){e.cut=1;P.x=e.x1;P.y=e.y1;SFX.cut(Math.min(9,G.multi));kick(0,5);kickX=e.d*14;rum(.6,.3,40)}
  if(e.t>EXT[1]&&!e.done){e.done=1;const n=e.fs.length;rum(1,1,150);style(10+6*n);let s=0;for(const f of e.fs){if(!foes.includes(f))continue;f.stun=0;f.km=0;const p=n*250*G.multi;s+=p;hit(f,999,e.d>0?-.42:Math.PI+.42,-.42*e.d);add(p)}pops=pops.filter(q=>!q.main);pop('+'+nf(s),e.f.x,e.f.y-e.f.h*.75,n>1?21:17,'#fff');pops[pops.length-1].main=1;slowT=.05;aber=1.5;P.dj=1;kick(.045,12)}
  if(e.t>EXT[2]){P.ex=null;P.inv=.45;P.cd=0;P.coy=.1;P.rcd=0;P.atk=-9;P.vx=e.d*150;P.ground=false;P.vy=e.f.pl?0:-190;if(e.q)e.q()}}
let DI=null,DIw=0;const DIN=4;
function eteint(){if(!DI)return;const i=DI.c.la.indexOf(DI.l);if(i>=0)DI.c.la.splice(i,1);DI=null}
function distrib(dt){if(DI){if(DI.x<P.x-1100||!DE.includes(DI.d)){eteint();return}
    if(Math.abs(P.x-DI.x)<36&&P.y>DI.y-70&&P.y<DI.y+12){const vie=P.hp<5,x=DI.x,y=DI.y;SFX.canette();rum(.5,.5,90);kick(.03,4);punch=Math.max(punch,.05);boom(x,y-60,vie?[.37,.94,.66]:WAR,260,2);if(vie){P.hp++;hud()}else{const p=1500*G.multi;add(p);pop('+'+nf(p),x,y-120,18,'#ffd84a');rage(18)}DIw=wave;eteint()}return}
  if(wave-DIw<DIN||DJ.st=='build')return;
  const o=[];for(const p of PL){if(p.g||p.x1-p.x0<230||p.y>GY-40)continue;const c=CH.find(c=>c.fl&&c.la&&p.x0>=c.x0-20&&p.x1<=c.x1+20);if(!c)continue;const a=Math.max(p.x0+70,P.x+560),b=Math.min(p.x1-70,P.x+1500);if(b>a&&Math.abs(p.y-P.y)<420)o.push([Math.abs(p.y-P.y)+(a-P.x)*.3+rnd(0,120),p,c,a,b])}
  if(!o.length)return;const[,p,c,a,b]=o.sort((u,v)=>u[0]-v[0])[0],k=pick(['v0','v2','v3']),x=Math.min(b,a+rnd(0,60)),S0=ART.s[k];deco(k,x-S0.w/2,p.y-S0.h);const l=[x,p.y-60,210,.45,1,.72,2.3,'s'];c.la.push(l);DI={d:DE[DE.length-1],x,y:p.y,c,l,h:S0.h}}
/* le même tiret que ta vie : vert s'il t'en manque une, doré si tu es au complet */
const cD=document.createElement('canvas'),gD=cD.getContext('2d');
function distribDraw(){if(!DI||DI.x<cam.x-120||DI.x>cam.x+VW+120)return;const vert=P.hp<5,C=vert?[84,255,96]:[255,198,74],c=`rgb(${C})`,w=Math.round(DI.d.w/PX),h=Math.round(DI.h/PX),M=9,bat=.62+.38*BT;
  // le contour : un trait net et un halo court. Tout ce qui passe devant la machine le cache
  cD.width=w+M*2;cD.height=h+M*2;for(let k=M-1;k>=0;k--){gD.fillStyle=`rgba(${C},${k>1?.55*bat*(1-k/M)**1.5:1})`;const a=M-1-k,W1=w+2+k*2,H1=h+1+k;gD.fillRect(a+k*.4,a,W1-k*.8,1);gD.fillRect(a,a+1,1,H1-1);gD.fillRect(a+W1-1,a+1,1,H1-1)}
  const X=Math.round(DI.d.x/PX)-ox()-M,Y=Math.round(DI.d.y/PX)-oy()-M;gD.globalCompositeOperation='destination-out';gD.drawImage(cA,-X,-Y);gD.globalCompositeOperation='source-over';E.drawImage(cD,X,Y);
  // la flèche : elle flotte au-dessus et montre la machine
  const y=DI.y-DI.h-44+Math.sin(real*3)*3-3*BT,F=['..##..','..##..','..##..','######','.####.','..##..'];
  for(const[g,o]of[[A,1],[E,0]])F.forEach((l,r)=>{for(let q=0;q<6;q++)if(l[q]=='#')px(g,DI.x-13.5+q*4.5-o*PX,y+r*4.5-o*PX,o?5:3,o?5:3,o?'#05090a':c)})}
function progress(){distrib(); // on avance : quartiers, boss, mètres
  far=Math.max(far,P.x);const c=CH.find(c=>P.x>c.x0-60&&P.x<c.x1+60);if(!c)return;if(c.x0>bseen){if(bseen)add(100*G.multi);bseen=c.x0+1}
  if(c.q>qSeen){const f=qSeen<0;qSeen=c.q;skyTo=c.q%8;}
}

