/* ───── TECHNO ───── six productions composées pour le jeu, jouées en direct note par note : c'est elles qui donnent le tempo.
   DJ.st : fight (l'intensité ne fait que monter) → build (4 mesures) → drop (12 mesures, nouveau morceau) */
const BLD=64,DRP=192;
const DJ={st:'fight',end:0,rage:0,nxt:0,p0:0,t0:0,s16:60/150/4,bpm:150,ev:[],lp:20000,simT:0,kick:-9,pos:0,g8:0,g16:0,lastDrop:-99,tr:0,nt:0,s0:0,lv:1,nl:1,bossQ:0,dn:0,rq:0};
const BN=2; // un boss tous les BN drops
let M=null;
/* sons fabriqués une fois pour toutes */
function samples(){
  const R=44100,mk=(d,f)=>{const n=Math.floor(d*R),b=new AudioBuffer({length:n,sampleRate:R,numberOfChannels:1}),o=b.getChannelData(0);f(o,n);return b},N=()=>Math.random()*2-1,th=Math.tanh;
  const norm=(o,p)=>{let m=0;for(const v of o)m=Math.max(m,Math.abs(v));for(let i=0;i<o.length;i++)o[i]*=p/(m||1)};
  const kick=(dr,len)=>mk(len,(o,n)=>{let ph=0,l=0;for(let i=0;i<n;i++){const t=i/R,f=50+230*Math.exp(-t*34)+1500*Math.exp(-t*260);ph+=f/R*6.2832;const e=Math.exp(-t*(dr>9?8:10.5))*Math.min(1,t*2500)*Math.min(1,(len-t)*60);let v=th(Math.sin(ph)*dr*e+(t<.006?N()*.7*(1-t/.006):0));v=th(v*1.6+.18*e)-.18*e*.8;l+=(v-l)*.62;o[i]=l}norm(o,.95)});
  const S={kick:kick(5,.36),hard:kick(14,.38)};
  // rumble : la queue du kick, sale et grave, entre deux coups
  S.rum=mk(.13,(o,n)=>{let ph=0,l=0,l2=0;for(let i=0;i<n;i++){const t=i/R;ph+=46/R*6.2832;l+=(N()-l)*.012;const e=Math.min(1,t*90)*Math.min(1,(.13-t)*55);l2+=(th((Math.sin(ph)+.35*Math.sin(ph*2+.5)+l*3.4)*2.6)*e-l2)*.09;o[i]=l2}norm(o,.8)});
  const hp=(o,k)=>{let p=0,q=0;for(let i=0;i<o.length;i++){const x=o[i];q=k*(q+x-p);p=x;o[i]=q}};
  const metal=(t)=>{let v=0;for(const f of[2050,3074,4133,5390,6420,8010])v+=Math.sign(Math.sin(t*f*6.2832));return v/6};
  const hat=(d,k,mx)=>mk(d,(o,n)=>{for(let i=0;i<n;i++){const t=i/R;o[i]=(N()*(1-mx)+metal(t)*mx)*Math.exp(-t*k)}hp(o,.55);hp(o,.6);norm(o,.8)});
  S.hh=hat(.05,85,.35);S.oh=hat(.2,15,.4);S.ride=hat(.34,9,.7);
  S.clap=mk(.24,(o,n)=>{let l=0;for(let i=0;i<n;i++){const t=i/R;let e=0;for(const d of[0,.011,.021])if(t>=d)e=Math.max(e,Math.exp(-(t-d)*170));if(t>.028)e=Math.max(e,.75*Math.exp(-(t-.028)*21));l+=(N()-l)*.45;o[i]=th(l*e*3.4)}hp(o,.86);norm(o,.85)});
  S.snr=mk(.12,(o,n)=>{let ph=0;for(let i=0;i<n;i++){const t=i/R;ph+=(190+160*Math.exp(-t*60))/R*6.2832;o[i]=th((Math.sin(ph)*.7*Math.exp(-t*34)+N()*.8*Math.exp(-t*32))*2)}hp(o,.93);norm(o,.8)});
  S.crash=mk(2.6,(o,n)=>{for(let i=0;i<n;i++){const t=i/R;o[i]=(N()*.6+metal(t*1.31)*.4)*Math.exp(-t*1.7)}hp(o,.6);norm(o,.8)});
  S.boom=mk(1.9,(o,n)=>{let ph=0;for(let i=0;i<n;i++){const t=i/R;ph+=(31+75*Math.exp(-t*3.2))/R*6.2832;o[i]=th(Math.sin(ph)*3.2*Math.exp(-t*1.7))*Math.min(1,t*600)}norm(o,.95)});
  /* les instruments, tous accordés sur la même note ; on les joue plus ou moins vite pour changer de hauteur */
  const F0=185,TAU=6.2832,ble=(p,d)=>p<d?(p/=d,p+p-p*p-1):p>1-d?(p=(p-1)/d,p*p+p+p+1):0,saw=(p,d)=>2*p-1-ble(p,d),svf=()=>{let l=0,b=0;return(x,f,q)=>{const g=Math.min(.9,2*Math.sin(Math.PI*Math.min(.16,f/R)));for(let k=0;k<2;k++){l+=g*b;b+=g*(x-l-q*b)}return[l,b]}};
  S.saw7=mk(1.6,(o,n)=>{const D=[-.0105,-.0062,-.0021,.0003,.0024,.0066,.0109],p=D.map(()=>Math.random());for(let i=0;i<n;i++){let v=0;for(let k=0;k<7;k++){const d=F0*(1+D[k])/R;p[k]=(p[k]+d)%1;v+=saw(p[k],d)*(k==3?1:.72)}const t=i/R;o[i]=v*Math.min(1,t*600)*Math.exp(-t*.9)}hp(o,.985);norm(o,.8)});
  S.hoov=mk(1.4,(o,n)=>{const p=[0,.3,.6,.1];for(let i=0;i<n;i++){const t=i/R,f=F0*2**((-7*Math.exp(-t*26)+.22*Math.sin(t*TAU*6.2)*Math.min(1,t*4))/12);let v=0;[1,1.009,.5,.992].forEach((r,k)=>{const d=f*r/R;p[k]=(p[k]+d)%1;const w=.5+.42*Math.sin(t*TAU*(1.7+k*.6)+k);v+=(saw(p[k],d)-saw((p[k]+w)%1,d))*(k==2?.95:.6)});o[i]=th(v*1.5)*Math.min(1,t*300)*Math.exp(-t*.8)}hp(o,.98);norm(o,.8)});
  S.koto=mk(1.5,(o,n)=>{const N0=Math.round(R/F0),d=new Float32Array(N0);let l=0;for(let i=0;i<N0;i++){l+=(N()-l)*.75;d[i]=l*(i<N0*.5?1:-.7)}let k=0;for(let i=0;i<n;i++){const v=d[k],m=(k+1)%N0;d[k]=(v*.53+d[m]*.47)*.9962;k=m;const t=i/R;o[i]=th(v*2.4)+N()*.35*Math.exp(-t*420)}hp(o,.97);norm(o,.85)});
  S.scr=mk(1,(o,n)=>{const a=svf(),b=svf(),p=[0,.4,.7];for(let i=0;i<n;i++){const t=i/R;let v=0;[1,1.006,.501].forEach((r,k)=>{const d=F0*r/R;p[k]=(p[k]+d)%1;v+=saw(p[k],d)});v=th(v*3.5);const f=500+2600*Math.exp(-t*7);o[i]=th((a(v,f,.22)[1]*1.1+b(v,f*2.3,.3)[1]*.6+v*.3)*1.6)*Math.min(1,t*700)*Math.exp(-t*2.2)}hp(o,.98);norm(o,.8)});
  S.bas=mk(.7,(o,n)=>{const a=svf();let p=0,q=.25;for(let i=0;i<n;i++){const t=i/R,d=F0/R;p=(p+d)%1;q=(q+d*1.004)%1;const v=saw(p,d)+saw(q,d)*.8+Math.sin(p*TAU)*.7;o[i]=th(a(v,900+5200*Math.exp(-t*20),.5)[0]*2.6)*Math.min(1,t*800)*Math.exp(-t*3)}norm(o,.85)});
  S.gab=mk(.34,(o,n)=>{let ph=0,l=0;for(let i=0;i<n;i++){const t=i/R,f=52+250*Math.exp(-t*30)+1800*Math.exp(-t*240);ph+=f/R*TAU;const e=Math.min(1,t*2500)*Math.min(1,(.34-t)*26);let v=th(Math.sin(ph)*34*Math.exp(-t*5)+.35);v=th((v+.4*Math.sin(ph*3)*Math.exp(-t*12))*1.7);l+=(v-l)*.5;o[i]=(l-.25)*e}hp(o,.997);norm(o,.95)});
  S.tai=mk(.8,(o,n)=>{let ph=0,l=0;for(let i=0;i<n;i++){const t=i/R;ph+=(68+60*Math.exp(-t*28))/R*TAU;l+=(N()-l)*.22;o[i]=th((Math.sin(ph)*1.5*Math.exp(-t*6)+.5*Math.sin(ph*1.59)*Math.exp(-t*12)+l*2.4*Math.exp(-t*55))*1.8)}norm(o,.9)});
  S.met=mk(.6,(o,n)=>{for(let i=0;i<n;i++){const t=i/R,m=Math.sin(t*TAU*743)*5*Math.exp(-t*14);o[i]=th((Math.sin(t*TAU*412+m)+.6*Math.sin(t*TAU*1187+m*1.7)+N()*.5*Math.exp(-t*90))*1.6)*Math.exp(-t*9)}hp(o,.9);norm(o,.8)});
  const add=(o,n,H,dk,ha=0)=>{for(let i=0;i<n;i++){const t=i/R;let v=0;for(const[k,a]of H)v+=a*Math.sin(t*TAU*F0*k*(1+ha*k*k))*Math.exp(-t*dk(k));o[i]=v*Math.min(1,t*700)}};
  S.org=mk(1,(o,n)=>{add(o,n,[[1,1],[2,.75],[3,.35],[4,.5],[6,.22],[8,.12]],()=>3.2);for(let i=0;i<900;i++)o[i]+=N()*.25*Math.exp(-i/140);norm(o,.8)});
  S.pno=mk(1.6,(o,n)=>{add(o,n,[1,2,3,4,5,6,7,8,10].map(k=>[k,1/k**.85]),k=>1.7+k*.95,.00022);for(let i=0;i<1400;i++)o[i]+=N()*.3*Math.exp(-i/220);for(let i=0;i<n;i++)o[i]=th(o[i]*.9);norm(o,.85)});
  S.plk=mk(.6,(o,n)=>{const a=svf();let p=0,q=.3;for(let i=0;i<n;i++){const t=i/R,d=F0/R;p=(p+d)%1;q=(q+d*1.005)%1;o[i]=a(saw(p,d)+saw(q,d),260+6500*Math.exp(-t*17),.35)[0]*Math.min(1,t*900)*Math.exp(-t*6)}norm(o,.85)});
  S.chip=mk(.9,(o,n)=>{let p=0;for(let i=0;i<n;i++){const t=i/R,d=F0*(1+.006*Math.sin(t*TAU*6)*Math.min(1,t*5))/R;p=(p+d)%1;o[i]=th((saw(p,d)-saw((p+.28)%1,d))*1.8)*Math.min(1,t*900)*Math.exp(-t*2.6)}hp(o,.985);norm(o,.75)});
  S.pad=mk(3.2,(o,n)=>{const D=[-.008,-.003,.0005,.004,.009],p=D.map(()=>Math.random());let l=0,m=0;for(let i=0;i<n;i++){const t=i/R;let v=0;for(let k=0;k<5;k++){const d=F0*(1+D[k])/R;p[k]=(p[k]+d)%1;v+=saw(p[k],d)}const c=.16+.08*Math.sin(t*2);l+=(v-l)*c;m+=(l-m)*c;o[i]=m*Math.min(1,t*9)*Math.exp(-t*.25)}hp(o,.985);norm(o,.8)});
  S.hey=mk(.32,(o,n)=>{const f=[svf(),svf(),svf()];let p=0;for(let i=0;i<n;i++){const t=i/R,d=(205-70*t/.32+30*Math.exp(-t*40))/R;p=(p+d)%1;const x=saw(p,d)*.9+N()*(.25+1.2*Math.exp(-t*60)),k=Math.min(1,t/.12);let v=f[0](x,620-90*k,.16)[1]*1.2+f[1](x,1650+350*k,.12)[1]*.9+f[2](x,2650,.12)[1]*.6;o[i]=th(v*1.5)*Math.min(1,t*160)*Math.min(1,(.32-t)*9)}hp(o,.95);norm(o,.85)});
  S.swp=mk(1.6,(o,n)=>{const a=svf();for(let i=0;i<n;i++){const t=i/n;o[i]=a(N(),300+6000*t*t,.5)[1]*t*t}norm(o,.7)});
  S.noise=mk(2,(o,n)=>{for(let i=0;i<n;i++)o[i]=N()});
  return S}
let SMP=null;
function mkMus(c,dest){
  const g=v=>{const x=c.createGain();x.gain.value=v;return x},f=(t,q,Q=.7)=>{const x=c.createBiquadFilter();x.type=t;x.frequency.value=q;x.Q.value=Q;return x},sh=k=>{const x=c.createWaveShaper(),a=new Float32Array(1025);for(let i=0;i<1025;i++)a[i]=Math.tanh((i/512-1)*k)/Math.tanh(k);x.curve=a;return x};
  const m={c,S:SMP||samples(),bus:g(.62),duck:g(1),lp:f('lowpass',20000),hp:f('highpass',34),ls:f('lowshelf',75),hs:f('highshelf',2600),pk:f('peaking',900,.6),clip:sh(1.25),vol:g(.5),fx:g(.8),verb:c.createConvolver(),vs:g(.3)};
  const n=Math.floor(c.sampleRate*1.5),ir=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const o=ir.getChannelData(k);let l=0;for(let i=0;i<n;i++){l+=((Math.random()*2-1)-l)*.5;o[i]=l*Math.exp(-i/n*6.5)}}m.verb.buffer=ir;
  m.duck.connect(m.bus);m.vs.connect(m.verb);m.verb.connect(m.duck);m.bus.connect(m.lp);m.ls.gain.value=-7;m.hs.gain.value=8;m.pk.gain.value=3.5;m.lp.connect(m.hp);m.hp.connect(m.ls);m.ls.connect(m.pk);m.pk.connect(m.hs);m.hs.connect(m.clip);m.clip.connect(m.vol);m.fx.connect(m.vol);m.vol.connect(dest);m.sh=sh;m.syn=g(1.5);m.syn.connect(m.duck);const zz=g(.34);m.syn.connect(zz);zz.connect(m.vs);m.dl=c.createDelay(1);m.dl.delayTime.value=.3;const fb=g(.36),dg=g(.26),dh=f('highpass',500);m.syn.connect(dh);dh.connect(m.dl);m.dl.connect(fb);fb.connect(m.dl);m.dl.connect(dg);dg.connect(m.duck);return m}
const hitS=(n,t,v,to=M.duck,rate=1)=>{const s=M.c.createBufferSource(),g=M.c.createGain();s.buffer=M.S[n];s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(to);s.start(Math.max(0,t))};
const HZ=n=>46.25*2**(n/12);
function acid(t,n,len,cut,res,v,slide,acc){ // la 303
  const c=M.c,o=c.createOscillator(),f=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=c.createGain(),w=M.dist||(M.dist=(()=>{const w=M.sh(6),q=c.createGain();q.gain.value=.5;w.connect(q);q.connect(M.duck);const z=c.createGain();z.gain.value=.22;q.connect(z);z.connect(M.vs);return w})());
  o.type='sawtooth';o.frequency.setValueAtTime(HZ(n),t);if(slide!=null)o.frequency.exponentialRampToValueAtTime(HZ(slide),t+len*.9);f.type=f2.type='lowpass';f.Q.value=res;f2.Q.value=2;for(const q of[f,f2]){q.frequency.setValueAtTime(Math.min(9000,cut*(acc?3.4:2.2)),t);q.frequency.exponentialRampToValueAtTime(Math.max(90,cut*.55),t+len*(acc?1:.75))}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.setValueAtTime(v,t+len*.7);g.gain.linearRampToValueAtTime(0,t+len);o.connect(f);f.connect(f2);f2.connect(g);g.connect(w);o.start(t);o.stop(t+len+.02)}
function stab(t,ns,len,v,bend=0,cut=5200){ // le gros synthé du drop
  const c=M.c,g=c.createGain(),f=c.createBiquadFilter(),w=M.dist2||(M.dist2=(()=>{const w=M.sh(3.2),q=c.createGain();q.gain.value=.55;w.connect(q);q.connect(M.duck);const z=c.createGain();z.gain.value=.5;q.connect(z);z.connect(M.vs);return w})());
  f.type='lowpass';f.Q.value=3;f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(cut*.22,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(v*.5,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);f.connect(g);g.connect(w);
  for(const n of ns)for(const d of[-11,0,12]){const o=c.createOscillator();o.type=d?'sawtooth':'square';o.detune.value=d;o.frequency.setValueAtTime(HZ(n)*2**(bend/12),t);o.frequency.exponentialRampToValueAtTime(HZ(n),t+.05);o.connect(f);o.start(t);o.stop(t+len+.02)}}
function riser(t,d){const c=M.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=M.S.noise;s.loop=true;f.type='bandpass';f.Q.value=1.6;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(9000,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.42,t+d*.98);g.gain.linearRampToValueAtTime(0,t+d);s.connect(f);f.connect(g);g.connect(M.fx);s.start(t);s.stop(t+d);
  const o=c.createOscillator(),q=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(HZ(24),t);o.frequency.exponentialRampToValueAtTime(HZ(48),t+d);q.gain.setValueAtTime(.001,t);q.gain.exponentialRampToValueAtTime(.13,t+d*.97);q.gain.linearRampToValueAtTime(0,t+d);o.connect(q);q.connect(M.vs);q.connect(M.fx);o.start(t);o.stop(t+d)}
const nt=(k,t,n,len,v,cut=0,to=M.syn)=>{const c=M.c,s=c.createBufferSource(),g=c.createGain();s.buffer=M.S[k];s.playbackRate.value=2**((n-24)/12);t=Math.max(0,t);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+len*.8);g.gain.linearRampToValueAtTime(0,t+len+.03);if(cut){const f=c.createBiquadFilter();f.type='lowpass';f.Q.value=4;f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(Math.max(120,cut*.4),t+len);s.connect(f);f.connect(g)}else s.connect(g);g.connect(to);s.start(t);s.stop(t+len+.05)};
/* riffs acides. [note, accent, glisse vers] ; null = silence */
const RIFF=[
 [[0,1],[0],null,[12,0,13],[0],null,[0,1],[1],[0],null,[12,1],[0],[0,0,3],null,[1,1],[0]],
 [[0,1],null,[0],[0],[3,1],null,[0],[6,0,5],[0,1],null,[0],[0],[5,1],[3],null,[1]],
 [[0],[0],[12,1],[0],[0],[13,1,12],[0],[0],[8,1],[0],[0],[7,1],[0],[0],[1,1],[0]],
 [[0,1],[12],null,[0,1],[12],null,[15,1,12],[0],[0,1],[12],null,[18,1],[17,0,15],null,[12,1],[10]],
 [[0,1],null,null,[7],[0,0,3],null,[10,1],[0],null,[3,1],[0],null,[7,0,5],[5],null,[0,1]]];
/* les morceaux. n : nom ; b : tempo ; kk : grosse caisse ; bl : basse (x, X une octave plus haut) ; rt : fondamentale par mesure ; ac : riff acide ;
   hi : instrument du thème ; H : thème sur 4 mesures [pas, note, durée] ; pc : percussions de feu */
const TRK=[
 {n:'Acide 303',b:150,kk:'hard',ac:0,rt:[0,0,3,1],hi:'chord',v:.42,H:[[[0,24,2],[3,24,2],[6,24,2],[10,24,2],[12,24,2]],[[0,24,2],[3,24,2],[6,24,2],[10,24,2],[13,24,1]],[[0,24,2],[3,24,2],[6,24,2],[10,24,2],[12,24,2]],[[0,24,2],[3,24,2],[6,24,1],[8,24,1],[10,24,1],[12,24,1],[14,24,1]]],pc:{clap:[4,12],met:[7]}},
 {n:'Torii',b:152,kk:'hard',bl:'.xXx.xXx.xXx.xXx',rt:[0,0,-4,-2],hi:'koto',db:'saw7',v:.62,H:[[[0,36,2],[3,39,2],[6,38,2],[8,36,2],[10,31,2],[12,32,2],[14,36,2]],[[0,39,3],[3,43,3],[6,44,4],[10,43,2],[12,39,2],[14,38,2]],[[0,36,3],[3,32,2],[6,31,2],[8,32,2],[10,36,3],[13,38,3]],[[0,39,2],[2,38,2],[4,36,2],[6,38,3],[10,43,2],[12,44,4]]],pc:{clap:[4,12],tai:[0,3,6,11]}},
 {n:'Marteau',b:158,kk:'gab',bl:'.xx..xx..xx..xXx',rt:[0,0,0,1],hi:'scr',v:.55,H:[[[0,24,1],[2,24,1],[3,24,1],[6,25,2],[8,24,1],[10,24,1],[11,24,1],[14,22,2]],[[0,24,1],[2,24,1],[3,24,1],[6,25,2],[8,27,3],[12,25,3]],[[0,24,1],[2,24,1],[3,24,1],[6,25,2],[8,24,1],[10,24,1],[11,24,1],[14,30,2]],[[0,29,1],[2,29,1],[3,29,1],[6,27,2],[8,25,1],[10,25,1],[12,25,1],[13,25,1],[14,25,2]]],pc:{clap:[4,12],met:[2,7,10,15],snr:[10]}},
 {n:'Hoover Club',b:160,kk:'hard',bl:'..x...x...x...xx',rt:[0,0,3,1],hi:'hoov',v:.6,H:[[[0,24,3],[3,24,3],[6,27,2],[8,24,3],[11,22,2],[13,23,3]],[[0,24,3],[3,24,3],[6,31,2],[8,30,3],[11,27,2],[13,25,3]],[[0,24,3],[3,24,3],[6,27,2],[8,24,3],[11,22,2],[13,23,3]],[[0,24,2],[2,24,2],[4,27,2],[6,27,2],[8,30,2],[10,30,2],[12,34,4]]],pc:{clap:[4,12],hey:[14]}},
 {n:'Usine Nord',b:146,kk:'gab',ac:2,rt:[0,0,-2,1],hi:'saw7',ch:[0,7,12],v:.42,H:[[[0,24,5],[6,25,3],[10,24,2],[13,22,3]],[[0,24,5],[6,25,3],[10,29,5]],[[0,24,5],[6,25,3],[10,24,2],[13,22,3]],[[0,30,3],[4,29,3],[8,27,3],[12,25,4]]],pc:{clap:[4,12],met:[3,6,11,14],tai:[0,10]}},
 {n:'Daruma',b:172,kk:'gab',bl:'..x...x...x...x.',rt:[0,1,0,-2],hi:'hoov',db:'scr',v:.55,H:[[[0,24,3],[4,24,1],[6,30,3],[10,29,2],[12,25,4]],[[0,24,3],[4,24,1],[6,30,3],[10,31,2],[12,30,4]],[[0,24,3],[4,24,1],[6,30,3],[10,29,2],[12,25,4]],[[0,36,2],[2,35,2],[4,34,2],[6,33,2],[8,32,2],[10,31,2],[12,30,2],[14,25,2]]],pc:{clap:[4,12],tai:[0,2,3,8,10,11],hey:[12]}},
 {n:'Shibuya House',b:128,kk:'kick',rm:0,sw:.17,bl:'..x..x.X..x..xX.',rt:[0,5,-2,3],ck:[[24,27,31,34],[29,32,36,39],[22,26,29,33],[27,31,34,38]],ci:'pno',cs:[0,3,6,10,13],cl:1.6,cv:.3,hi:'org',v:.42,H:[[[2,43,1],[5,43,1],[8,46,2],[11,43,1],[14,41,2]],[[2,44,1],[5,44,1],[8,48,2],[11,44,1],[14,43,2]],[[2,41,1],[5,41,1],[8,45,2],[11,41,1],[14,38,2]],[[2,43,1],[5,43,1],[8,46,2],[10,50,3],[14,46,2]]],pc:{clap:[4,12],snr:[15]}},
 {n:'Hirondelle',b:140,kk:'hard',bl:'.xxx.xxx.xxx.xxx',rt:[0,-4,3,-2],ck:[[24,27,31],[20,24,27],[27,31,34],[22,26,29]],ci:'saw7',cs:[0,3,6,8,11,14],cl:1.8,cv:.2,ar:1,hi:'saw7',v:.5,H:[[[0,39,3],[3,38,3],[6,36,2],[8,31,4],[12,34,2],[14,36,2]],[[0,39,3],[3,38,3],[6,36,6],[12,43,4]],[[0,46,3],[3,43,3],[6,39,4],[10,41,2],[12,43,4]],[[0,41,3],[3,38,3],[6,34,4],[10,38,2],[12,41,4]]],pc:{clap:[4,12]}},
 {n:'Tribe 174',b:174,kk:'hard',ac:3,bl:'..X...X...X...X.',rt:[0,0,0,-2],hi:'chip',v:.36,H:[[[0,36,1],[3,36,1],[6,39,1],[8,36,1],[11,42,2],[14,41,1]],[[0,36,1],[3,36,1],[6,39,1],[8,43,3],[12,42,1],[14,39,1]],[[0,36,1],[3,36,1],[6,39,1],[8,36,1],[11,42,2],[14,41,1]],[[0,46,1],[2,43,1],[4,42,1],[6,41,1],[8,39,1],[10,36,1],[12,34,1],[14,36,1]]],pc:{clap:[4,12],hey:[6],met:[3,11]}},
 {n:'Néon Électro',b:130,kk:'hard',rm:0,bl:'x.xX..x.xx.X.xX.',rt:[0,0,3,-2],ck:[[24,31,36],[24,31,36],[27,34,39],[22,29,34]],ci:'hoov',cs:[0,6,12],cl:2.6,cv:.24,hi:'chip',v:.4,H:[[[0,36,2],[2,48,1],[4,43,2],[7,41,1],[8,39,2],[11,41,1],[12,43,3]],[[0,36,2],[2,48,1],[4,43,2],[7,46,1],[8,43,4],[14,41,2]],[[0,39,2],[2,51,1],[4,46,2],[7,43,1],[8,41,2],[11,43,1],[12,46,3]],[[0,34,2],[2,46,1],[4,41,2],[7,38,1],[8,41,2],[10,43,2],[12,46,2],[14,50,2]]],pc:{clap:[4,12],snr:[7,15]}},
 {n:'Détroit',b:136,kk:'kick',ac:4,rt:[0,0,-4,3],ck:[[24,27,31,34],[24,27,31,34],[20,24,27,31],[27,31,34,38]],ci:'pad',cs:[0],cl:15.5,cv:.3,hi:'plk',v:.6,H:[[[0,36,2],[3,43,2],[6,46,2],[9,43,2],[12,39,2]],[[0,36,2],[3,43,2],[6,48,2],[9,46,2],[12,43,2],[14,39,2]],[[0,36,2],[3,39,2],[6,43,2],[9,39,2],[12,44,2]],[[0,34,2],[3,38,2],[6,43,2],[9,46,2],[12,50,4]]],pc:{clap:[4,12],met:[10]}}];
const POOL=TRK.map((q,i)=>i);
function hook(T,b,s,t,v,cut,up=0){const q=T.H[b].find(q=>q[0]==s);if(!q)return;const S16=DJ.s16,L=q[2]*S16*.95;if(T.hi=='chord'){const r=q[1]+T.rt[b]+up;stab(t,[r,r+7,r+12],S16*1.7,v,s%3==0?7:0,cut||5600);return}
  for(const c of T.ch||[0]){nt(T.hi,t,q[1]+c+up,T.hi=='koto'?L+.25:L,v*(c?.7:1),cut);if(T.db&&!(cut&&cut<2200))nt(T.db,t,q[1]+(T.db=='scr'?-12:0)+c+up,L,v*.5,cut||7000)}}
const NAP=[[24,31,36,39],[20,27,36,39],[27,31,34,43],[22,29,34,38]],GOU=[[0,43],[6,46],[10,48],[20,43],[26,39],[36,51],[42,48],[52,46],[58,43],[64,41],[74,43],[80,46],[90,55],[100,50],[106,46],[116,41]];
function calme(n,t){const L=((n%128)+128)%128,b=L>>5,S16=DJ.s16;if(L%32==0){NAP[b].forEach((k,i)=>nt('pad',t+i*.09,k,S16*31,.13-i*.015,1300));nt('org',t,NAP[b][0]-(NAP[b][0]>23?12:0),S16*28,.1,240)}if(L%32==16)NAP[b].slice(1).forEach((k,i)=>nt('pad',t+i*.12,k,S16*17,.085,1000));const g=GOU.find(g=>g[0]==L);if(g)nt('koto',t,g[1],1.3,.2,2600)}
function play16(n,t){ // une double-croche
  if(ttl()||(mode=='run'&&IZ.ttl==1&&IZ.t<T4)){calme(n,t);return}const d=DJ,r=n-d.s0,s=((r%16)+16)%16,bar=Math.floor(r/16),b4=((bar%4)+4)%4,S16=d.s16,T=TRK[d.tr],drop=d.st=='drop',L=d.lv,left=d.end-n;
  const kk=(v,rt=1)=>hitS(drop||L>2?T.kk:'kick',t,v*(T.kk=='gab'&&(drop||L>2)?.86:1),M.bus,rt),duck=(a,k)=>{const g=M.duck.gain;g.cancelScheduledValues(t);g.setValueAtTime(a,t);g.linearRampToValueAtTime(1,t+S16*k)};
  if(d.st=='build'){const N=TRK[d.nt],u=1-left/BLD; // la montée : la caisse claire accélère, et le thème du morceau suivant sort peu à peu du brouillard
    if(left==BLD){const h=M.hp.frequency;h.cancelScheduledValues(t);h.setValueAtTime(34,t);h.exponentialRampToValueAtTime(520,t+S16*(BLD-2));h.setValueAtTime(34,t+S16*BLD-.004);riser(t,S16*(BLD-1));hitS('crash',t,.22,M.fx)}
    if(left<=2)return;if(left==4){hitS('hey',t,.6,M.fx);return}if(left<4)return;
    const e=left>32?4:left>16?2:1;if(left%e==0)hitS('snr',t,.13+.3*u,M.fx,1+.9*u);if(s%4==0&&left>20){hitS('kick',t,.44*(1-u*.5),M.bus);duck(.35,2.6)}
    if(s%4==2)hitS('oh',t,.2+.1*u);if(s%8==4&&left>16)hitS('clap',t,.3);hook(N,b4,s,t,N.v*(.35+.5*u),320*2**(u*4.2));return}
  if(d.fl&&d.st=='fight'){const R=24+T.rt[b4]; // couche 1 : un arpège discret ; couche 2 : charley serré et la mélodie doublée à la quinte
    if(s%2==0)nt('plk',t,R+[12,19,24,19,15,24,19,27][s/2],S16*1.1,.12+.03*(s%8==0),2200+1500*(d.fl>1));
    if(d.fl>1){if(s%2)hitS('hh',t,.2);if(s%8==4)hitS('clap',t,.22,M.duck,1.12);const q=T.H[b4].find(q=>q[0]==s);if(q&&T.hi!='chord')nt('saw7',t,q[1]+7+(q[1]<30?12:0),q[2]*S16*.8,.1,3000)}}
  const fill=b4==3&&s>=12,last=drop&&left<=16;
  if(s%4==0&&!(fill&&(drop?0:L<3||d.nl>L)&&s==12)){kk(drop?.6:.54);duck(T.kk=='gab'&&(drop||L>2)?.3:.22,drop?2.1:2.7)}
  if(drop&&b4==3&&s>=14)kk(.58,1.06);if(drop&&(bar==7||last)&&s>=8&&s%2==0)kk(.58,1+(s-8)*.05);
  if(s==0&&d.up==n){hitS('crash',t,.26,M.fx);d.up=0}if(drop&&s==0&&bar%4==0&&bar)hitS('crash',t,.3,M.fx);if(!drop&&b4==3&&s==0&&d.nl>L)hitS('swp',t,.34,M.fx,1.6/(S16*16));
  if(T.sw&&s%2)t+=S16*T.sw;
  if(T.rm!==0&&s%4&&(T.kk!='gab'||!drop))hitS('rum',t,(drop?.15:.14)*(s%4==2?1:.8));
  if(s%4==2)hitS('oh',t,drop?.6:.42);if(L>=2||drop)hitS('hh',t,s%2?.28+.1*(s%4==3):.17);if(L>=3&&!drop&&s%4==0)hitS('ride',t,.28);if(drop&&s%2==0)hitS('ride',t,.46);
  if(L>=2||drop)for(const k in T.pc)if(T.pc[k].includes(s)&&(k!='hey'||(drop&&b4%2))){const v={clap:.5,met:.26,tai:.62,snr:.3,hey:.55}[k];hitS(k,t,v*(drop?1.15:.8),k=='tai'?M.bus:M.duck)}
  if(drop&&s%8==4)hitS('snr',t,.28);if(fill&&!drop&&s%2==0)hitS('snr',t,.34);
  const R=T.rt[b4];
  if(T.ck&&(drop||L>1)){const C=T.ck[b4],ct=drop?0:L>2?2600:1100;if(T.cs.includes(s))for(const n of C)nt(T.ci,t,n,S16*T.cl,T.cv*(drop?1:.8),ct);if(T.ar&&(drop?bar>=4:L>2))nt('plk',t,C[s%C.length]+12*(1+(s%4==3)),S16*.9,.26,drop?0:3000)}
  if(T.ac!=null){const q=RIFF[T.ac][s];if(q&&!(L<2&&!drop&&s%4==1)){const mv=.5+.5*Math.sin(r/64*6.283),cut=drop?1300+2300*mv:420+L*330+700*mv;acid(t,q[0]+(drop?0:b4==3?1:0),S16*(q[2]!=null?1.5:.85),cut,drop?13:9+L,drop?.7:.62,q[2]!=null?q[2]:null,q[1])}}
  if(T.bl&&T.bl[s]!='.')nt('bas',t,R+(T.bl[s]=='X'?12:0)+(T.rt[b4]<0?12:0),S16*.9,drop?.26:.24,drop?0:700+L*900);
  if(drop){const b=bar>=8;hook(T,b4,s,t,T.v,0,b&&T.hi!='chord'&&b4>1?12:0);if(b&&T.hi=='chord')hook(T,b4,s,t,T.v*.5,0,12)}else if(L>=3||(L==2&&b4>1))hook(T,b4,s,t,T.v*(L>2?.55:.42),L>2?2100:900);
}

