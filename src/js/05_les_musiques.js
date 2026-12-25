/* ───── LES MUSIQUES ───── à toi de choisir : lesquelles tournent, laquelle ouvre la partie */
const GEN=['Acid techno','Trance koto','Schranz','Rave hoover','Industriel','Hardcore','House','Trance','Hardtek','Electro','Acid mélodique'];let MU={off:[],st:-1};try{MU={...MU,...JSON.parse(localStorage.tsubameMusiques||'{}')}}catch{}
const saveM=()=>{try{localStorage.tsubameMusiques=JSON.stringify(MU)}catch{}},pool=()=>{const p=POOL.filter(i=>!MU.off.includes(i));return p.length?p:POOL};
let tbag=[];try{tbag=JSON.parse(localStorage.tsubameSac||'[]').filter(k=>pool().includes(k))}catch{}
const nextT=()=>{if(!tbag.length)tbag=shuf(pool());let k=tbag.pop();if(k==DJ.tr&&pool().length>1){if(!tbag.length)tbag=shuf(pool().filter(q=>q!=k));const q=k;k=tbag.pop();tbag.unshift(q)}try{localStorage.tsubameSac=JSON.stringify(tbag)}catch{}return k}; // un sac de dix : aucun ne revient avant que tous soient passés
/* jamais deux fois de suite le même morceau de départ, même en rechargeant la page */
{let l=-1;try{l=+(localStorage.tsubameDepart??-1)}catch{}DJ.tr=l;DJ.tr=MU.st>=0?MU.st:nextT();DJ.bpm=TRK[DJ.tr].b;DJ.s16=60/DJ.bpm/4;try{localStorage.tsubameDepart=DJ.tr}catch{}}
let runs=0;const newRun=()=>{if(runs++)DJ.chg=1};
function music(real){
  const d=DJ;d.simT+=real;if(!SMP)SMP=samples();if(ac&&!M)M=mkMus(ac,out);
  if(d.live!==live()){d.live=live();d.t0=mNow();d.p0=0;d.nxt=0;d.s0=0;d.ev=[];if(d.st!='drop')d.st='fight';d.end=d.st=='drop'?DRP:0;d.pos=gpos();d.g16=Math.floor(d.pos);return}
  const p=gpos();d.t16=Math.floor(p)>d.g16;d.t8=Math.floor(p/2)!=Math.floor(d.g16/2)&&d.t16;if(Math.floor(p/4)!=Math.floor(d.g16/4)&&d.t16)d.kick=0;else d.kick+=real;if(d.t16)d.g16=Math.floor(p);d.pos=p;
  if(d.nxt<p-6)d.nxt=Math.ceil(p/16)*16;const ahead=live()?.18:0;
  for(;;){const n=d.nxt,t=mNow()+(n-gpos())*d.s16;if(t>mNow()+ahead)break;const ts=t-lagS();if(n%16==0)bar(n,ts);if(live()&&M)play16(n,Math.max(ts,ac.currentTime));d.nxt++}
  for(const e of d.ev.filter(e=>e.n<=p))e.f();d.ev=d.ev.filter(e=>e.n>p);
  if(M){const c=ac.currentTime,low=mode=='pause'&&held!='title'?(d.prev?20000:300):mode=='dead'||mode=='end'?420:ttl()||(mode=='run'&&IZ.ttl==1&&IZ.t<T4)?3800:20000;if(low!=d.lp){d.lp=low;M.lp.frequency.cancelScheduledValues(c);M.lp.frequency.setTargetAtTime(low,c,low>9000?.09:.08)}const v=S.mus/100*.62*(mode=='pause'?.6:1);if(v!=d.v){d.v=v;M.vol.gain.setTargetAtTime(v,c,.05)}}
}
function bar(n,t){ // une seule règle : pendant une partie l'intensité ne redescend jamais, et on ne change de morceau que sous un drop
  const d=DJ,at=(k,f)=>d.ev.push({n:k,f}),snd=live()&&M;
  if(d.to!=null){d.tr=d.to;d.to=null;d.bpm=TRK[d.tr].b;d.up=n;if(d.st=='fight')d.s0=n;retime(n,60/d.bpm/4);if(snd)M.dl.delayTime.setValueAtTime(d.s16*3,t);musUI()}
  const pb=(n-d.s0)/16;
  if(mode=='pause'&&held=='run'&&d.st!='fight'){d.end+=16;d.s0+=16;return}
  if(d.st=='build'&&!inRun()&&mode!='pause'){d.st='fight';d.s0=n;d.lv=d.nl=1;if(snd){M.hp.frequency.cancelScheduledValues(t);M.hp.frequency.setTargetAtTime(34,t,.05)}}
  if(d.st=='build'){if(n>=d.end){d.st='drop';d.s0=n;d.end=n+DRP;d.tr=d.nt;d.bpm=TRK[d.tr].b;retime(n,60/d.bpm/4);if(snd){M.dl.delayTime.setValueAtTime(d.s16*3,t);hitS('crash',t,.42,M.fx);hitS('boom',t,.5,M.fx)}at(n,dropFx)}return}
  if(d.st=='drop'){if(n>=d.end-1&&n-d.s0<DRP+128&&foes.some(f=>f.t=='daru')){d.end+=64;return}if(n>=d.end){d.st='fight';d.s0=n;d.up=n;d.lv=d.nl=1;at(n,dropEnd)}return}
  if(!inRun()){d.lv=d.nl=1;return}
  if(d.chg){d.chg=0;d.tr=MU.st>=0?MU.st:nextT();d.bpm=TRK[d.tr].b;d.s0=n;d.up=n;d.lv=d.nl=1;retime(n,60/d.bpm/4);if(snd)M.dl.delayTime.setValueAtTime(d.s16*3,t);try{localStorage.tsubameDepart=d.tr}catch{}return}
  if(d.rage>=100&&pb%2==0){d.bossQ=(d.dn+1)%BN==0&&!foes.some(f=>f.t=='daru')?(d.dn+1)/BN:0;d.st='build';d.rq=0;d.s0=n;d.end=n+BLD;d.nt=nextT();at(n,buildFx);return}
  if(pb%4==0)couche(n,pb);
  if(pb%4==3)d.nl=Math.max(d.lv,d.rage>=34?3:d.rage>=8||foes.some(f=>f.t=='daru')?2:1);if(pb%4==0&&pb&&d.nl>d.lv){d.lv=d.nl;d.up=n}
}
const dropOn=()=>DJ.st=='drop'&&mode=='run'&&DJ.hot;
/* ce que tu gagnes part dans une réserve, qui se verse goutte à goutte : la jauge monte sans jamais sauter */
const RG=1,RT=.55,RV=3.4;function rage(v){if(DJ.st!='fight')return;if(v>0)DJ.rq=Math.min(22,DJ.rq+v*RG);else{DJ.rq=0;DJ.rage=Math.max(0,DJ.rage+v*.45)}}
function rageT(dt){const d=DJ;d.fo=Math.max(0,(d.fo||0)-.006*dt);if(d.st!='fight')return;const q=Math.min(d.rq,RV*dt);d.rq-=q;d.rage=clamp(d.rage+q+(foes.length?RT*dt:0),0,100)}
/* forme : elle monte sur une vingtaine de secondes. Les coups rapprochés ne comptent presque pas, et une couche dure toujours 8 mesures au moins */
const forme=v=>{const d=DJ;if(v<0){v=clock-(d.fh??-99)<10?-.04:-.2;d.fh=clock}d.fo=clamp((d.fo||0)+v)};
function couche(n,pb){const d=DJ;if(n-(d.fn??-999)<128)return;const f=d.fo||0,c=d.fl||0;const v=c<2&&f>(c?.7:.34)?c+1:c&&f<(c>1?.36:.1)?c-1:c;if(v!=c&&(v>c||pb%8==0)){d.fl=v;d.fn=n}}
function buildFx(){if(inRun())$('drop').className='mont'}
function dropFx(){ // le drop tombe : la horde explose en rythme, ce qui reste est sonné
  if(!inRun()){DJ.st='fight';DJ.rage=0;$('drop').className='';return}const d=DJ,n=Math.floor(d.pos);d.hot=1;d.lastDrop=clock;d.k0=G.kills;$('drop').className='on';kick(.09,18);rum(1,1,320);aber=1.6;punch=.16;if(S.flash)flash=.42;P.inv=Math.max(P.inv,.9);
  boom(P.x,P.y-40,WAR,620,3);for(const c of[RED,CYA])spark(P.x,P.y-40,46,c,640);
  for(const b of shots)back.push({x:b.x,y:b.y,x0:b.x,y0:b.y,to:foes.includes(b.own)?b.own:null,t:-rnd(0,.15),side:rnd(-40,40),perf:0});if(shots.length)add(100*shots.length*G.multi);shots=[];
  const D=f=>Math.hypot(f.x-P.x,f.y-P.y),l=foes.filter(f=>f.t!='daru').sort((a,b)=>D(a)-D(b)),kn=Math.ceil(l.length*.65);
  l.forEach((f,i)=>{f.mute=0;f.km=0;f.sh=0;f.sv=null;f.w=0;f.ch=0;f.tok=0;f.cd=1.5;f.stun=2.8;boom(f.x,f.y,VIO,220,1.4);if(i<kn)d.ev.push({n:n+i,f:()=>{if(foes.includes(f)&&!(P.ex&&P.ex.fs.includes(f)))hit(f,99,Math.atan2(f.y-P.y+40,f.x-P.x))}})});
  for(const f of[...foes])if(f.t=='daru'&&f.in)landed(f);else if(f.t=='daru')hit(f,10,Math.atan2(f.y-P.y+40,f.x-P.x));
  if(d.bossQ||!foes.some(f=>f.t=='daru'))d.dn++;d.bossQ=0;G.hold=6;next=.4;sal.A=0;sal.last=Math.ceil(d.pos/4)+2}
function dropEnd(){const d=DJ;d.rage=0;$('drop').className='';if(!d.hot)return;d.hot=0;const k=G.kills-d.k0;G.dr=Math.max(G.dr,k);if(!inRun())return;P.hp=Math.min(5,P.hp+1);hud();next=1.2}

