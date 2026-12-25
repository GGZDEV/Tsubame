(()=>{
const TR=1,S16=60/TRK[TR].b/4,at=n=>n*S16;MU.st=TR;DJ.tr=TR;DJ.nt=TR;DJ.bpm=TRK[TR].b;DJ.s16=S16;
tip=()=>{};$('noir').style.display='none';hurt=()=>{HU++;LOG.push('hurt '+(VT/S16).toFixed(0))};let HU=0,MV=0,ST=0,STL=[];const HERO={dir:0,saut:0};let FORCEZ=0,HUDON=0,BAR=1,LOG=[],PH=5,PF=0,PN=0;
{const a0=attente;attente=function(f,n){const s=DJ.st;if(FORCEZ)DJ.st='fight';const r=a0(f,n);DJ.st=s;return r}}
nextT=()=>TR;
/* le joueur : il ne s'arrête jamais. Il traverse, saute, plonge, et pare sans casser sa course */
let lastA=-9,alt=0,rollT=-9,jT=-9;
const coul=()=>(alt++)%5==4?'2':alt%2?'r':'b',coup=c=>{lastA=clock;P.cd=0;P.sp=0;if(c=='2'){attack('r',true);attack('b',true)}else attack(c,true)};
function pro(){delete keys.T;delete keys.down;if(mode!='run')return;P.bot=HERO.dir;if(!P.ground&&P.vy<0)keys.T=1;if(P.ex)return;
  const D=f=>Math.hypot(f.x-P.x,f.y-P.y+36),bl=shots.filter(b=>b.A&&b.c!='k'),ap=bl.filter(b=>tauA(b.A)>-.05&&Math.hypot(b.x-P.x,b.y-P.y+36)<150),soon=bl.some(b=>tauA(b.A)>-.2);
  if(ap.length&&clock-lastA>.07){const c=new Set(ap.filter(b=>Math.abs(b.A-ap[0].A)<.6).map(b=>b.c));coup(c.size>1?'2':[...c][0])}
  const ro=foes.filter(f=>f.t=='ronin'),rh=ro.find(f=>f.w>0&&f.w<.09&&Math.abs(f.x-P.x)<135);if(rh&&clock-lastA>.07){coup(rh.nx);return}
  if(ro.some(f=>f.stun>0&&f.stun<1.4&&Math.abs(f.x-P.x)<220)&&clock-lastA>.1){coup('r');return}
  if(shots.some(b=>b.c=='k'&&Math.hypot(b.x-P.x,b.y-P.y+36)<62)&&P.roll<=0){roll();return}
  const boss=foes.find(f=>f.t=='daru'&&!f.in),T=foes.filter(f=>f.t!='ronin'&&!f.in&&!(f.wt>0)),d=HERO.dir||1;
  // la cible : la plus proche, en préférant celles devant
  if(VT>at(333)){HERO.cx??=P.x;if(Math.abs(P.x-HERO.cx)>80)HERO.dir=Math.sign(HERO.cx-P.x);P.bot=HERO.dir;if(P.ground&&clock-rollT>.5&&!soon){rollT=clock;jT=clock;jump()}if(VT<at(345.5))T.length=0}const tg=T.filter(f=>f.t!='daru').sort((a,b)=>(D(a)+((a.x-P.x)*d<-60?240:0))-(D(b)+((b.x-P.x)*d<-60?240:0)))[0]||boss||ro[0];
  if(!tg){}else{const dx=tg.x-P.x,dy=tg.y-(P.y-36),R=tg.t=='daru'?215:150;
    if(Math.abs(dx)>(tg.t=='ronin'?62:30))P.bot=Math.sign(dx);else if(tg.t=='ronin')P.bot=0;
    if(!soon&&tg.t!='ronin'&&D(tg)<R&&clock-lastA>.135){if(!P.ground&&dy>70&&P.y-GY<0&&!P.slam){keys.down=1;coup('r');delete keys.down}else coup(coul())}
    else if(dy<-46&&Math.abs(dx)<190&&clock-jT>.2&&(P.ground||P.vy>-40&&P.dj)){jT=clock;jump()}
    else if(P.ground&&Math.abs(dx)>150&&clock-rollT>.62&&P.roll<=0&&!soon){rollT=clock;P.rcd=0;roll()}}
  // jamais immobile, et jamais dans le vide
  if(!P.bot&&!(tg&&tg.t=='ronin'))P.bot=d;const p=P.pl;
  if(p&&!p.g&&P.ground){const e=P.bot>0?p.x1-P.x:P.x-p.x0;if(e<34){if(HERO.bord){P.bot*=-1;HERO.dir=P.bot}else if(clock-jT>.15){jT=clock;jump()}}}
  if(!P.ground&&p&&!p.g&&HERO.bord){if(P.x>p.x1-26)P.bot=-1;if(P.x<p.x0+26)P.bot=1}
  if(!P.ground&&P.vy>140&&P.dj&&clock-jT>.2&&p&&P.y>p.y-20){jT=clock;jump()}
  if(P.ground&&HERO.bord&&clock-jT>.75&&!P.roll){jT=clock;jump()}}
const bats=()=>CH.filter(c=>c.fl&&c.fl.length>2&&c.x1-c.x0>380);
function place(k,fi,fr,face=1){foes=[];shots=[];back=[];parts=[];pops=[];booms=[];slashes=[];ghosts=[];sal.A=0;sal.last=0;P.ex=null;P.climb=null;const B=bats();const c=B[Math.min(k,B.length-1)],f=c.fl[Math.min(fi,c.fl.length-1)];P.x=f.x0+(f.x1-f.x0)*fr;P.y=f.y;P.pl=f;P.ground=true;P.vx=P.vy=0;P.face=face;P.roll=0;P.hurt=-9;P.par=-9;P.atk=-9;P.inv=0;cam.fx=cam.fy=undefined;IZ.t=9;NR=0;freeze=0;slowT=0;slow=1;city();HERO.dir=0}
const zoom=z=>{S.zoom=z;size();cam.fx=cam.fy=undefined};
function masque(dx,dy,o={}){const f=foe('oni',o);f.x=P.x+dx;f.y=P.y+dy;f.ox=dx;f.oy=dy+36;f.sh=0;f.nb=o.nb||1;return f}
function ronin(dx,nx,w){const f=foe('ronin',{nx,cd:9});f.x=P.x+dx;f.y=P.y-45;f.pl=P.pl;f.vy=0;f.cb=0;f.sh=0;return f}
const frappe=(f,n)=>{f.w=f.w0=(n-DJ.pos)*S16;f.vx=0;f.face=P.x<f.x?-1:1;f.tok=1};
const tirs=(l,c,n)=>l.forEach((f,i)=>{f.sv={c:c.length>1?c[i%2]:c,A:n/4};f.nx=f.sv.c});
/* ─── le découpage : 16 = une mesure ─── */
distrib=()=>{};
const CUES=[],cue=(n,f)=>CUES.push([n,f]);
// des masques posés sur la route, à des points fixes du décor : on les traverse
function route(l){return l.map(([dx,dy,c,n])=>{const f=masque(dx,dy,{});f.ax=f.x;f.ay=f.y;f.hp=f.hm=1;f.vx=f.vy=0;if(c){f.sv={c,A:n/4};f.nx=c}return f})}
const ancre=()=>{for(const f of foes)if(f.ax!=null){f.ox=f.ax-P.x;f.oy=f.ay-(P.y-36)}};
const plan=(n,z,k,fi,fr,dir,f,o={})=>cue(n,()=>{zoom(z*1.14);place(k,fi,fr,dir);HERO.dir=dir;HERO.bord=o.bord||0;HUDON=o.hud??1;next=1e9;wave=9;P.vx=dir*RUN;lastA=clock-.1;rollT=clock-(o.r??.3);jT=clock-1;alt=0;f&&f();ancre();if(o.saut)jump()});
const B0=32;
cue(B0-.95/S16,()=>{run();next=1e9;wave=6;HERO.dir=1;HERO.bord=0});
cue(B0-5,()=>{BAR=0;route([[-170,-60,'b',B0+14],[190,-50],[250,-110,'r',B0+8],[400,-40],[520,-120,'b',B0+18],[640,-60],[760,-110,'r',B0+26],[880,-50],[1000,-90]]);ancre()});
cue(B0,()=>{HUDON=1;DJ.lv=3;DJ.nl=3;HERO.dir=1});
// duels, en courant
let R0,R1;
plan(B0+30,138,1,1,.12,1,()=>{R0=ronin(210,'r');frappe(R0,B0+36);R1=ronin(400,'b')},{r:9});
cue(B0+43.5,()=>{if(foes.includes(R1)){R1.x=P.x+Math.sign(R1.x-P.x||1)*Math.min(190,Math.abs(R1.x-P.x));frappe(R1,B0+48)}});
// les toits, en l'air
plan(B0+59,112,2,0,.05,1,()=>route([[110,-120],[190,-190,'r',B0+72],[290,-120],[370,-200,'b',B0+76],[470,-130],[560,-60],[660,-160,'r',B0+80],[780,-100]]),{saut:1});
plan(B0+82,122,3,1,.92,-1,()=>route([[-110,-30],[-190,-110,'b',B0+90],[-290,-40],[-380,-120,'r',B0+94],[-470,-60],[-230,-170,'b',B0+98],[150,-90,'r',B0+90]]));
plan(B0+100,108,5,1,.1,1,()=>{route([[120,-40],[210,-130,'r',B0+108],[300,-50,'b',B0+110],[400,-130,'r',B0+112],[500,-50,'b',B0+114],[330,-190,'r',B0+116],[60,-190,'b',B0+116],[600,-100]])});
// la montée : les coupes accélèrent
cue(154,()=>{DJ.rage=100;DJ.dn=1});
plan(160,116,4,2,.08,1,()=>route([[130,-30],[240,-110],[340,-40],[450,-110],[560,-50]]),{hud:0});
plan(176,126,2,2,.92,-1,()=>route([[-130,-40],[-230,-120],[-330,-40],[-430,-120]]),{hud:0});
plan(192,110,5,0,.05,1,()=>route([[140,-110],[250,-180],[360,-110],[470,-40]]),{hud:0,saut:1});
plan(200,128,1,2,.9,-1,()=>route([[-120,-40],[-220,-40],[-320,-110]]),{hud:0});
plan(208,112,3,0,.08,1,()=>route([[120,-60],[230,-150],[340,-60]]),{hud:0,saut:1});
plan(212,130,6,1,.9,-1,()=>route([[-110,-40],[-210,-100],[-310,-40]]),{hud:0});
plan(216,104,4,1,.3,1,()=>{},{hud:0,bord:1,r:9});
// le drop
cue(224.5,()=>{HUDON=1});
// des masques qui lui foncent dessus pendant le boss
const nuee=(l)=>l.forEach(([s,ox,oy])=>{const f=masque(s*430,oy-60);f.ox=ox;f.oy=oy+36;f.hp=f.hm=1;f.vx=-s*430});
for(const n of[218,229,237,245,262,271,279,293,301,309])cue(n,()=>nuee([[1,110,-60],[-1,-110,-90],[1,70,-150],[-1,-60,-40]].slice(0,n<225?4:3)));
cue(218.5,()=>nuee([[1,330,-120],[-1,-330,-120],[1,260,-200],[-1,-260,-200],[1,400,-60],[-1,-400,-60]]));
cue(221.2,()=>{jT=clock;jump()});cue(222.6,()=>{jump()});
plan(256,110,5,1,.5,1,()=>{},{bord:1});
plan(288,104,3,1,.4,-1,()=>{},{bord:1});
{const pl=(n,...a)=>{const c=CUES.length;plan(n,...a);const f=CUES[c][1];CUES[c][1]=()=>{const b=foes.find(q=>q.t=='daru');f();if(b){foes.push(b);b.x=P.x+240;b.y=P.y-110;b.q=[];b.sv=null}}};CUES.splice(CUES.findIndex(c=>c[0]==256),2);pl(256,110,5,1,.4,1,()=>{},{bord:1});pl(288,104,3,1,.4,-1,()=>{},{bord:1})}
plan(320,112,2,0,.05,1,()=>{DJ.hot=0;route([[110,-50],[190,-120],[280,-60,'r',330],[370,-130,'b',332],[460,-60],[550,-120,'r',334],[250,-170,'b',334]])},{saut:1});
plan(333,108,4,1,.5,1,()=>{FORCEZ=1;DJ.hot=0;route([[270,-60,'r',344],[-270,-60,'b',344],[200,-150,'b',344],[-200,-150,'r',344],[360,-110,'r',344],[-360,-110,'b',344],[90,-190,'r',344],[-90,-190,'b',344]])},{bord:1,r:9});
let ci=0;CUES.sort((a,b)=>a[0]-b[0]);
const TXT=[];
const FIN=352,END=38.9;
function pas(){VT+=1/60;while(ci<CUES.length&&VT>=at(CUES[ci][0]))CUES[ci++][1]();ancre();DI=null;P.hp=5;if(P.inv<.05)P.inv=.05;const h=P.par;pro();tick(1/60);if(P.hp<5){LOG.push('touche '+(VT/S16).toFixed(0));P.hp=5}if(VT>at(34)){const v=Math.hypot(P.vx,P.vy);if(v>110||P.ex||freeze>0)MV++;else{ST++;STL[VT/S16/8|0]=(STL[VT/S16/8|0]||0)+1}}if(P.par!=h){PN++;if(P.pp)PF++;LOG.push('p'+(P.pp?'!':'')+(VT/S16).toFixed(1))}}
const OUT=document.createElement('canvas'),OG=OUT.getContext('2d');let bar=1,LI=null;
function image(w,h){if(OUT.width!=w){OUT.width=w;OUT.height=h}const n=VT/S16;OG.imageSmoothingEnabled=true;OG.globalAlpha=1;OG.globalCompositeOperation='source-over';
  if(n<FIN){const pz=n<22?1+.06*(n/22):n<36?1+.06*Math.pow(1-(n-22)/14,2):1;OG.drawImage(cv,w/2-w*pz*.5,h*.62-h*pz*.62,w*pz,h*pz);if(HUDON)OG.drawImage($('li'),0,0,w,h);
    bar+=(BAR-bar)*.12;if(VT<1.2){OG.fillStyle=`rgba(0,0,0,${1-VT/1.2})`;OG.fillRect(0,0,w,h)}const bh=h*.115*bar;if(bh>1){OG.fillStyle='#000';OG.fillRect(0,0,w,bh);OG.fillRect(0,h-bh,w,bh)}
    for(const[a,b,s,y]of TXT)if(n>=a&&n<b)texte(s,w,h,(n-a)*S16,(b-n)*S16,y||.86)}
  else fin(w,h,VT-at(FIN))}
function texte(s,w,h,t,r,y){const u=h/1080,k=1+.22*Math.max(0,1-t/.12),al=Math.min(1,t/.05,r/.1),g=Math.max(0,1-t/.18)*9*u;OG.save();OG.globalAlpha=al;OG.font=`${Math.round(76*u)}px "Jersey 10"`;OG.textAlign='center';OG.textBaseline='middle';OG.translate(w/2,h*y);OG.scale(k,k);OG.lineJoin='round';OG.lineWidth=14*u;OG.strokeStyle='#05090a';OG.strokeText(s,0,0);if(g>.5){OG.fillStyle='#ff4a2e';OG.fillText(s,-g,0);OG.fillStyle='#40d9ff';OG.fillText(s,g,0)}OG.fillStyle='#f6ecd2';OG.fillText(s,0,0);OG.restore()}
function fin(w,h,t){OG.fillStyle='#030606';OG.fillRect(0,0,w,h);const T0=.42;const im=document.querySelector('#title h1 img');if(t<T0){const k=Math.min(1,t/.1),f=t>.24?Math.max(0,1-(t-.24)/.16):1;OG.save();OG.translate(w/2,h/2);OG.rotate(-.34);OG.fillStyle=`rgba(255,255,255,${f})`;const L=w*.62*k;OG.fillRect(-L,-2*h/1080,L*2,4*h/1080);OG.restore();return}
  const q=t-T0,lw=Math.round(w*.66/im.naturalWidth)*im.naturalWidth,z=1+.16*Math.exp(-q*11)+q*.008,W1=lw*z,H1=W1*im.naturalHeight/im.naturalWidth,sk=Math.exp(-q*9)*16*h/1080*Math.sin(q*90),X=w/2-W1/2+sk,Y=h/2-H1/2;OG.imageSmoothingEnabled=false;const g=Math.exp(-q*7)*26*h/1080;
  const rr=OG.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.5);rr.addColorStop(0,`rgba(120,20,14,${.34*Math.exp(-q*.6)+.10})`);rr.addColorStop(1,'rgba(0,0,0,0)');OG.fillStyle=rr;OG.fillRect(0,0,w,h);
  if(g>1){OG.globalAlpha=.55;OG.drawImage(im,X-g,Y,W1,H1);OG.drawImage(im,X+g,Y,W1,H1);OG.globalAlpha=1}OG.drawImage(im,X,Y,W1,H1);if(q<.12){OG.fillStyle=`rgba(255,245,225,${.85*(1-q/.12)})`;OG.fillRect(0,0,w,h)}
  const o=Math.max(0,Math.min(1,(VT-(END-.9))/.8));if(o){OG.fillStyle=`rgba(0,0,0,${o})`;OG.fillRect(0,0,w,h)}}
/* la fin du son : la musique s'arrête net, la lame, puis le choc du logo */
function finSon(){const t=at(FIN);M.vol.gain.cancelScheduledValues(t);M.vol.gain.setValueAtTime(M.vol.gain.value||.45,t-.001);M.vol.gain.setValueAtTime(0,t);const v0=VT;VT=t+.02;SFX.slice(3);VT=t+.42;SFX.boom(true);SFX.parade(1,3,true,0,3);for(const[k,i]of[[24,0],[31,1],[36,2],[43,3]])nt('pad',VT+i*.02,k,4.2,.2,2400,out);nt('koto',VT+.02,36,1.4,.5,0,out);nt('koto',VT+.6,43,1.4,.35,0,out);nt('koto',VT+1.05,46,1.4,.3,0,out);nt('koto',VT+1.6,48,1.6,.3,0,out);VT=v0}
let FS=0;function avance(f){ // une image = deux pas de simulation
  window.SKIP=window.SKIP||0;for(let i=0;i<2;i++){if(VT<at(FIN))pas();else VT+=1/60}if(!FS&&VT>=at(FIN)-.03){FS=1;finSon()}if(VT<at(FIN)&&!SKIP)render(1/30)}

Object.assign(window,{avance,image,OUT,bilanT:()=>[Math.round(MV/(MV+ST)*100)+'% en mouvement',HU,JSON.stringify(STL),G.kills,LOG.join(' '),PN,PF,G.score,CH.length]})})();
