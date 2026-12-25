/* ───── LE PERSO ───── */
const keys={};let mx=0,my=0,mouse=false,tdir=0;
const down=()=>keys.down||keys.PD;let padOn=false;
const rum=(w,s,ms)=>{if(TCH&&s>=.5)buzz(Math.min(60,ms*.4));if(!padOn||!S.vib)return;try{const p=[...navigator.getGamepads()].find(Boolean);p?.vibrationActuator?.playEffect('dual-rumble',{duration:ms,weakMagnitude:w,strongMagnitude:s})?.catch?.(()=>{})}catch{}};
const PL0=P=>{let m=-1e9;for(const p of PL)if(!p.g&&P.y-p.y>10&&P.y-p.y<96&&P.x>p.x0-38&&P.x<p.x1+38)m=Math.max(m,p.y-4);return m};
function jump(){if(P.ex){P.ex.q=()=>{P.buf=clock};return}P.buf=clock}
function doJump(){P.slam=0;P.lg=0;if(P.ground||P.coy>0){P.vy=-JUMP;P.ground=false;P.coy=0;P.buf=-9;P.jt=clock;SFX.jump();dust(P.x,P.y,7,-P.vx*.1);return}if(P.dj){P.dj=0;P.vy=-JUMP2;P.buf=-9;P.jt=clock;P.flip=clock;SFX.jump();for(let i=0;i<10;i++)parts.push({x:P.x+rnd(-10,10),y:P.y,vx:rnd(-90,90),vy:rnd(20,90),l:rnd(.15,.35),c:CRE,g:0,k:'s'})}}
function roll(){if(mode!='run')return;if(P.ex){P.ex.q=roll;return}if(P.roll>0||P.rcd>0||P.climb){P.rbuf=clock;return}P.rbuf=-9;P.slam=0;P.lg=0;P.atk=-9;P.cd=0;P.abuf=0;rum(.25,0,45);const d=dirX()||P.face;P.face=d;P.roll=ROLL;P.rcd=.4;P.inv=Math.max(P.inv,ROLL*.9);P.vx=d*ROLLV;if(!P.ground)P.vy=Math.min(P.vy,40);SFX.roll();dust(P.x,P.y,8,-d*60)}
const dirX=()=>clamp((keys.left?-1:0)+(keys.right?1:0)+tdir+(P.bot||0),-1,1);
function attack(col,auto){
  audio();if(mode!='run')return;
  if(clock-P.atk<.13&&P.col!=col&&P.col!='2'){P.col='2';const q=slashes[slashes.length-1];if(q){q.c='2';q.t=0;q.r=84}P.hitSet=new Set;SFX.sword(2);strike();return}
  {const m=foes.filter(f=>f.stun>0&&f.t!='daru'&&Math.abs(f.x-P.x)<230&&Math.abs(f.y-P.y+36)<130).sort((p,q)=>Math.abs(p.x-P.x)-Math.abs(q.x-P.x))[0];if(m&&!P.ex){execute(m);return}}if(P.ex){P.ex.q=()=>attack(col,auto);return}if(P.climb){P.abuf=clock;P.abc=col;return}
  if(!P.ground&&down()&&!P.slam&&P.coy<=0){P.slam=1;P.roll=0;P.vy=1000;P.vx*=.25;P.atk=-9;SFX.sword(2);return}if(P.slam)return; // les deux clics ensemble : fusion
  if(P.cd>0){P.abuf=clock;P.abc=col;return}P.sp=clock-P.atk<.5?(P.hitOk==1?0:P.hitOk==2?Math.max(0,(P.sp||0)-1):Math.min(4,(P.sp||0)+1)):0;P.hitOk=0;P.col=col;
  // on vise d'abord ce que cette couleur peut parer, ensuite l'ennemi le plus proche
  const D=(x,y)=>Math.hypot(x-P.x,y-P.y+36),near=(l,r)=>l.filter(q=>D(q.x,q.y)<r).sort((p,q)=>D(p.x,p.y)-D(q.x,q.y))[0],
    thr=near(foes.filter(f=>f.t=='ronin'&&f.w>0&&f.w<.42&&f.nx==col),165),bal=auto||!mouse?near(shots.filter(b=>b.c==col),150):null,fo=near(foes,235);
  let a;if(thr)a=Math.atan2(thr.y-P.y+36,thr.x-P.x);else if(mouse&&!auto)a=Math.atan2(my-(P.y-36),mx-P.x);else{const t=bal||fo;a=t?Math.atan2(t.y-P.y+36,t.x-P.x):Math.hypot(P.sx||0,P.sy||0)>.5?Math.atan2(P.sy,P.sx):P.face>0?0:Math.PI}
  P.f0=P.face;P.aim=a;P.face=Math.cos(a)<0?-1:1;P.combo=clock-P.atk<.5?(P.combo+1)%3:0;P.atk=clock;P.hitSet=new Set;const big=P.combo==2;P.cd=(big?.3:.19)+(P.sp>1?.1:0);if(P.sp>1){SFX.whiff();style(-9)}P.roll=0;
  P.sw=P.combo%2?-1:1;slashes.push({a,t:0,n:P.combo,d:P.sw,r:(big?82:REACH)*(P.sp>1?.8:1),c:P.sp>1?'n':col});if(!shots.some(b=>(b.c==col)&&D(b.x,b.y)<REACH))SFX.sword(P.combo);// petit pas aimanté : on arrive à portée, jamais dans le vide
  const tg=foes.filter(f=>{const d=D(f.x,f.y);return d<175&&Math.cos(Math.atan2(f.y-P.y+36,f.x-P.x)-a)>.55}).sort((p,q)=>D(p.x,p.y)-D(q.x,q.y))[0];P.lg=0;
  if(tg){const gx=Math.abs(tg.x-P.x)-(44+tg.rad*.3);if(gx>3){P.lg=.085;P.lv=Math.sign(tg.x-P.x)*Math.min(gx,82)/.085}else P.vx*=.3;if(!P.ground)P.vy=clamp((tg.y-P.y+36)*5,-300,90)}
  else{P.vx+=Math.cos(a)*(P.ground?130:60);if(!P.ground)P.vy=Math.min(P.vy,Math.sin(a)<-.4?-140:30)}
  strike();
}
function strike(){ // actif 0,12 s : renvoie les tirs, tranche les masques
  const cx=P.x,cy=P.y-40,two=P.col=='2',R=(P.combo==2||two?84:REACH+4)*[1,.85,.6,.48,.42][P.sp||0];
  // les deux sabres ensemble ne prennent que les salves mixtes : sur une seule couleur, ça passe à travers
  const ok=b=>b.c!='k'&&(two||b.c==P.col),cd0=shots.filter(b=>ok(b)&&Math.hypot(b.x-cx,b.y-cy)<R),mx0=!two||new Set(shots.filter(b=>ok(b)&&Math.hypot(b.x-cx,b.y-cy)<R+70).map(b=>b.c)).size>1||(P.lA!=null&&clock-P.par<.22&&cd0.some(b=>b.A==P.lA)),near=mx0?cd0:[];
  if(near.length)for(const b of shots)if(b.A&&ok(b)&&!near.includes(b)&&near.some(q=>q.A==b.A)&&Math.hypot(b.x-cx,b.y-cy)<300)near.push(b); // une parade emporte toute la salve
  if(near.length){const perf=near.some(b=>{if(b.A)return tauA(b.A)-(clock-P.atk)>=-PW;const d=Math.hypot(b.x-cx,b.y-cy);return d/Math.max(60,Math.hypot(b.vx,b.vy))<PERF+.02}),n=near.length,mix=new Set(near.map(b=>b.c)).size>1;shots=shots.filter(b=>!near.includes(b));
    const tg=cibles(near,cx,cy);near.forEach((b,i)=>back.push({c:b.c,x:b.x,y:b.y,x0:b.x,y0:b.y,to:tg[i],t:-Math.min(.06,i*.008),side:rnd(-46,46),perf,hv:b.hv}));
    P.par=clock;P.pv=-(P.pv||1);P.pn=n;P.pc=mix?'2':near[0].c;P.pp=perf;P.hitOk=1;P.lA=near[0].A??null;{let vx=0,vy=0;for(const b of near){const d=Math.hypot(b.x-cx,b.y-cy)||1;vx+=(b.x-cx)/d;vy+=(b.y-cy)/d}const pa=Math.hypot(vx,vy)>.3?Math.atan2(vy,vx):P.aim;let ox=0,oy=0;for(const f of tg)if(f){const d=Math.hypot(f.x-cx,f.y-cy)||1;ox+=(f.x-cx)/d;oy+=(f.y-cy)/d}sens(pa,Math.hypot(ox,oy)>.2?Math.atan2(oy,ox):pa,n);if(P.pk=='volte'||P.pk=='dos')for(const b of back.slice(-n)){b.t-=.045;b.arc=62;b.side*=.3}}
    style((perf?15:7)+Math.min(24,(n-1)*3));cbo(n);G.pn++;if(perf)G.pf++;G.big=Math.max(G.big,n);const pts=Math.round(100*n*(1+n/10)*G.multi*(perf?1.5:1)*(mix?1.5:1));add(pts);
    const ob=onBeat();rage((perf?4.5:2)*(1+Math.min(6,n-1)*.35)*(ob?1.3:1));P.sk=perf?(P.sk||0)+1:0;forme(perf?.06:.02);SFX.parade(perf?P.sk:0,n,perf,mix);if(perf&&P.ground){P.vx-=Math.cos(P.po)*Math.min(190,95+n*14);for(let i=0;i<9;i++)parts.push({x:P.x-Math.cos(P.po)*rnd(2,14),y:P.y-2,vx:-Math.cos(P.po)*rnd(40,190),vy:-rnd(10,70),l:rnd(.25,.6),c:[.62,.62,.58],g:120,k:'d'})}if(perf)GP=Math.min(1,GP+.4);rum(perf?.7:.4,perf?1:.4,perf?130:65);kickX=-Math.cos(P.po)*(perf?7:3);kickY=-Math.sin(P.po)*(perf?6:3);kick(perf?Math.min(.13,.075+n*.01)*(dropOn()?.7:1):.012,perf?Math.min(14,4+n*1.3):2.5);if(perf){slowT=Math.min(.2,.07+n*.03);aber=.45;impact(cx+Math.cos(P.pa)*44,cy+Math.sin(P.pa)*44,Math.min(1.5,.8+n*.09));if(S.flash)flash=Math.min(.16,.05+n*.02)}
    const bx=near.reduce((s,b)=>s+b.x,0)/n,by=near.reduce((s,b)=>s+b.y,0)/n;boom(bx,by,perf?CRE:COL[P.pc]||CRE,perf?300:90,perf?2.2:.6);spark(bx,by,perf?14+n*7:4,perf?WAR:COL[P.pc]||WAR,perf?280+n*40:120,Math.cos(P.po)*150,Math.sin(P.po)*150);pops=pops.filter(p=>!p.main);pop('+'+nf(pts),cx+74,cy-22,perf?18:11,perf?'#ffd84a':'#a9b0a8');pops[pops.length-1].main=1;P.inv=Math.max(P.inv,.12);P.cd=Math.min(P.cd,.1);P.dj=1;hud()}
  for(const f of foes)if(f.t=='ronin'&&f.w>0&&f.w<[.36,.3,.16,.08,.05][P.sp||0]&&P.col==f.nx&&Math.abs(f.x-cx)<135&&Math.abs(f.y-cy)<80&&Math.cos(P.aim)*(f.x-cx)>0){ // parade d'un coup de sabre
    const perf=f.w+(clock-P.atk)<PW+.06;rage(perf?12:6);f.w=0;f.ch=0;f.stun=1.5;f.cd=2.2;f.vx=(f.x>cx?1:-1)*300;f.nx=nextCol();P.hitSet.add(f);P.inv=Math.max(P.inv,.3);style(perf?26:13);cbo(1);G.pn++;if(perf)G.pf++;const p=150*G.multi*(perf?2:1);add(p);P.sk=perf?(P.sk||0)+1:0;forme(perf?.07:.025);SFX.parade(perf?P.sk:0,3,perf,0);if(perf)GP=Math.min(1,GP+.4);rum(perf?.9:.6,1,perf?170:100);kick(perf?.13:.07,8);slowT=perf?.28:.1;aber=perf?.5:.25;if(perf){impact((f.x+cx)/2,cy,1.2);f.fl=.12}if(S.flash)flash=perf?.12:.05;const mx2=(f.x+cx)/2;boom(mx2,cy,CRE,260,2);spark(mx2,cy,34,WAR,340,0,-60);pops=pops.filter(q=>!q.main);pop('+'+nf(p),cx+74,cy-22,perf?18:11,perf?'#ffd84a':'#a9b0a8');pops[pops.length-1].main=1;hud();punch=perf?.09:.05;P.par=clock;P.pn=1;sens(P.aim,P.aim);P.pv=-(P.pv||1);P.pn=1;P.pc=P.col;P.pp=perf;P.hitOk=1;f.kill=perf&&!f.sh;if(f.sh){breakSh(f);f.stun=.3;f.cd=.6}else if(f.cb){let tb=(1-((DJ.pos/4)%1+1)%1)*4*DJ.s16;while(tb<.36)tb+=4*DJ.s16;f.cb=0;f.nx=f.n2;f.w=f.w0=tb;f.kill=0;f.stun=0;f.vx=0;f.tok=1}}
  const n0=foes.length;for(const f of[...foes]){const d=Math.hypot(f.x-cx,f.y-cy),q=Math.atan2(f.y-cy,f.x-cx)-P.aim;if(d<R+f.rad&&(Math.cos(q)>.1||d<40)&&!P.hitSet.has(f)){P.hitSet.add(f);if(!P.hitOk)P.hitOk=2;{f.km=1;hit(f,(P.combo==2?2:1)*(f.stun>0?2:1),P.aim);kickX=Math.cos(P.aim)*(P.combo==2?9:5);kickY=Math.sin(P.aim)*(P.combo==2?7:4);const dead=!foes.includes(f);rum(dead?.7:.35,dead?.8:P.combo==2?.6:.25,dead?100:P.combo==2?80:45);if(P.combo==2)launch(f,Math.cos(P.aim)<0?-1:1,0);else if(!f.fly&&!f.w&&f.pl)f.hz=Math.max(f.hz||0,.22);else if(f.fly&&f.t!='daru')f.hz=Math.max(f.hz||0,.25)}P.dj=1;if(!P.ground)P.vy=Math.min(P.vy,-260)}}
}
/* valeur d'un ennemi. Tué au sabre sans l'avoir paré : moitié moins */
const VAL={oni:100,spid:200,lant:200,teng:300,ronin:400,daru:15000};
/* la lanterne et le boss explosent */
function explode(f){const L=f.t=='lant';fx('sun',f.x,f.y,{k0:4,z:L?1:1.7});if(!L)for(let i=0;i<6;i++)fx('sun',f.x+rnd(-120,120),f.y+rnd(-100,90),{t0:clock+.12+i*.11,k0:4,z:rnd(.7,1.2)});for(const[r,t]of[[300,3],[520,2.4],[760,1.4]])boom(f.x,f.y,r>400?RED:WAR,r,t);spark(f.x,f.y,54,WAR,460);kick(L?.09:.16,L?17:24);rum(1,1,L?260:520);aber=1.4;punch=Math.max(punch,.1);SFX.boom(true);if(S.flash)flash=Math.max(flash,L?.16:.3)}
const MO={at:-9,i:0,z:0};
/* chacun son tour : 0,06 s d'écart. Sur le dernier de la vague, tout se fige puis tout s'ouvre ensemble */
function attente(f,n){if(clock-MO.at>.12){MO.i=0;MO.z=0}else MO.i++;MO.at=clock;if(f.t=='daru')return .001;
  if(!f.km&&!P.ex&&n<99&&!foes.length&&DJ.st=='fight'&&mode=='run'){MO.z=1;P.zan=clock+.16;slowT=Math.max(slowT,.32);for(const p of parts)if(p.wt>0){p.wt=p.w0=.13;p.z=1}return .13}
  return n>99?.02:f.km?.04:.075+Math.min(5,MO.i)*.06}
/* des vrais pixels du sprite, à leur place */
const ECL={};function eclats(p){const im=IM[p.s+(p.rt?'<':'')],D0=ART.s[p.s];if(!im)return;const key=p.s+(p.rt?'<':'')+p.kf;let L=ECL[key];
  if(!L){L=ECL[key]=[];try{const w=D0.fw||im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,D0.fw?(p.rt?im.width-(p.kf+1)*w:p.kf*w):0,0,w,h,0,0,w,h);const d=g.getImageData(0,0,w,h).data,ax=D0.an?(p.rt?w-D0.ax:D0.ax):w/2,ay=D0.an?D0.ay-Math.round(p.h/PX/2):h/2;for(let i=0;i<900&&L.length<90;i++){const x=Math.random()*w|0,y=Math.random()*h|0,k=(y*w+x)*4;if(d[k+3]>200&&d[k]+d[k+1]+d[k+2]>110)L.push([(x-ax)*PX,(y-ay)*PX,`rgb(${d[k]},${d[k+1]},${d[k+2]})`])}}catch{}}
  const N=Math.min(30,L.length),o=Math.random()*L.length|0,ca=Math.cos(p.a),sa=Math.sin(p.a);for(let i=0;i<N;i++){const[x,y,c]=L[(o+i*3)%L.length],sd=-x*sa+y*ca>0?1:-1,v=rnd(60,250);parts.push({x:p.x+x,y:p.y+y,vx:-sa*sd*v+ca*rnd(-150,150)+p.vx*.4,vy:ca*sd*v+sa*rnd(-150,150)-rnd(40,200),l:rnd(.5,1.15),k:'e',c,g:820,sz:Math.random()<.25?4:Math.random()<.5?3:2})}}
/* le corps s'ouvre */
function ouvre(p){const L=p.z?1.25:1;boom(p.x,p.y,WAR,300*L,2.1*L);const ca=Math.cos(p.a),sa=Math.sin(p.a);for(let i=0;i<22;i++){const d=i%2?1:-1,v=rnd(160,560);parts.push({x:p.x,y:p.y,vx:ca*d*v+rnd(-30,30),vy:sa*d*v+rnd(-30,30),l:rnd(.15,.42),c:i%3?WAR:[1,1,1],g:120,k:'s'})}eclats(p);GP=Math.min(1,GP+.55);
  if(!p.mi||!p.z)SFX.boom(false);SFX.slice(Math.min(5,p.mi||0));kick(p.z?.05:.018,p.z?11:6);rum(.5,.5,70);if(p.z&&!p.mi){WVS.push({x:p.x,y:p.y,t:0,a:1.6});if(WVS.length>3)WVS.shift();punch=Math.max(punch,.1);kick(.07,13);aber=Math.max(aber,.5)}}
let GP=0;
function hit(f,n,a,cut=a+rnd(-.35,.35)){if(f.sh){breakSh(f);f.vx+=Math.cos(a)*200/f.m;return}if(clock-(f.sht??-9)<.12)return;f.hp-=n;f.fl=.07;f.vx+=Math.cos(a)*260/f.m;f.vy+=f.fly?Math.sin(a)*200/f.m:-60;if(f.t!='daru'&&!f.w){f.ch=0;f.cd=Math.max(f.cd,.7)}SFX.slice(G.multi%6);kick(.055,4);spark(f.x,f.y,12,WAR,230,Math.cos(a)*160,Math.sin(a)*160);boom(f.x,f.y,CRE,130,1.2);
  if(f.hp<=0){foes=foes.filter(e=>e!=f);G.kills++;cbo(1);if(f.t=='lant')lantDead(f);style(3);rage(2);const p=Math.round(VAL[f.t]*(f.km?.5:1))*G.multi;add(p);killPop(p,f.x,f.y-34);const ex=f.t=='lant'||f.t=='daru';if(ex)explode(f);if(f.t=='daru'){SFX.boom(true);kick(.16,20);GP=1;slowT=.6;shots=[];P.hp=Math.min(5,P.hp+1);next=2.5;for(let i=0;i<5;i++)boom(f.x+rnd(-90,90),f.y+rnd(-90,90),WAR,380,2)}const c=WAR;if(f.t=='lant'){SFX.boom(false);kick(.05,8);GP=1;hud();return}const wt=attente(f,n);for(const u of[0,1])parts.push({wt,w0:wt,mi:MO.i,z:MO.z,t9:f.t,x:f.x,y:f.y,vx:Math.cos(a)*(n>99?40:120)+(u?-1:1)*Math.cos(cut)*(n>99?95:70),vy:(u?-1:1)*Math.sin(cut)*90-(n>99?70:150)-(u?0:50),l:1.5,k:'h',u,a:cut,s:f.s,kf:f.kf||0,rt:f.face>0,h:f.h,r:0,vr:(u?-1:1)*rnd(.6,n>99?1.6:4),g:n>99?620:900,c:[1,1,1]});hud()}}
function slamHit(){P.slam=0;P.sl=clock;P.vx=0;P.cd=.12;P.inv=Math.max(P.inv,.25);kick(.07,11);kickY=11;rum(.8,1,170);SFX.boom(false);dust(P.x,P.y,22);boom(P.x,P.y-12,CRE,280,2);spark(P.x,P.y-4,26,WAR,330,0,-120);for(let i=0;i<16;i++)parts.push({x:P.x,y:P.y-2,vx:(i%2?1:-1)*rnd(160,420),vy:rnd(-40,-5),l:rnd(.15,.4),c:CRE,g:60,k:'s'});
  for(const f of[...foes])if(Math.abs(f.x-P.x)<125+f.rad*.4&&Math.abs(f.y-P.y+36)<85){f.km=1;hit(f,2,f.x<P.x?Math.PI+.7:-.7);launch(f,f.x<P.x?-1:1,1)}}
const launch=(f,d,s)=>{if(f.t=='daru'||f.w>0||f.stun>0||!foes.includes(f))return;f.hz=.5;f.vx=d*(210+70*s);f.vy=-330-60*s;f.pl=null;f.dr=0;f.tok=0};
function hurt(){if(P.inv>0||mode!='run')return;P.hp--;P.inv=1.3;P.hurt=clock;P.vy=-260;P.vx=-P.face*260;P.ground=false;G.hu++;P.sk=0;forme(-1);cbo(0);style(-140);SFX.hit();rage(-18);kick(.13,12);rum(1,1,230);P.slam=0;P.lg=0;P.climb=null;aber=1.6;boom(P.x,P.y-36,RED,300,2.4);spark(P.x,P.y-36,26,RED,260);hud();if(P.hp<=0){mode='dead';modeT=0;slow=.25;0}}
function move(dt){
  if(P.ex){exTick(dt);return}for(const f of foes)if(f.kill){f.kill=0;execute(f);return}
  if(P.climb){const c=P.climb;c.t+=dt;P.vx=P.vy=0;P.cd-=dt;P.rcd-=dt;P.inv-=dt;const H=c.hang?.1:0;
    if(c.hang&&c.t<H){const k=clamp(c.t/.045);P.x=c.x0+(c.hx-c.x0)*k;P.y=c.y0+(c.hy-c.y0)*k;if(down()){P.climb=null;P.vy=120;P.nog=clock;return}}
    else{const k=clamp((c.t-H)/.14),a=c.hang?c.hx:c.x0,b=c.hang?c.hy:c.y0;P.y=b+(c.y1-b)*(1-(1-k)**2);P.x=a+(c.hang?c.d*26*k*k:c.d*16*k*k);if(k>=1){P.climb=null;P.y=c.y1;P.ground=true;P.pl=c.p;P.dj=1;P.land=-9;P.vx=dirX()*RUN*.8}}
    if(c.hang&&clock-P.buf<BUF&&P.climb&&c.t>.05){P.climb=null;P.coy=.1;P.nog=clock;P.dj=1;doJump();P.vx=c.d*120}return}
  if(clock-(P.rbuf??-9)<.2&&P.roll<=0&&P.rcd-dt<=0){P.rcd=0;roll()}
  if(P.sp>1&&clock-P.atk>=.5){P.sp=0;P.rdy=clock;SFX.pret()}
  P.cd-=dt;P.rcd-=dt;P.inv-=dt;P.coy-=dt;P.drop-=dt;const d=dirX();
  if(clock-P.atk<[.12,.08,.03,.012,0][P.sp||0])strike();if(P.abuf&&clock-P.abuf<.16&&P.cd<=0){P.abuf=0;attack(P.abc)}
  if(P.roll>0){P.roll-=dt;P.vx=P.face*ROLLV*(.55+.45*clamp(P.roll/ROLL*2));if(Math.random()<dt*60)ghosts.push({x:P.x,y:P.y,t:0,f:P.face,p:1-P.roll/ROLL})}
  else{if(d){if(clock-P.atk>.16)P.face=d;const a=P.ground?ACC:AIRACC;const over=Math.sign(P.vx)==d&&Math.abs(P.vx)>RUN,m=over?1500:a*(P.vx*d<0?1.3:1);P.vx+=clamp(d*RUN-P.vx,-m*dt,m*dt)}else P.vx+=clamp(-P.vx,-FRIC*dt*(P.ground?1:.45),FRIC*dt*(P.ground?1:.45))}
  if(clock-P.buf<BUF&&(P.ground||P.coy>0||P.dj)){P.roll=0;doJump()}
  if(P.lg>0){P.lg-=dt;P.vx=P.lv;if(P.ground&&P.pl&&!P.pl.g){const nx=P.x+P.vx*dt;if(nx<P.pl.x0+4||nx>P.pl.x1-4){P.vx=0;P.lg=0}}if(P.lg<=0)P.vx*=.12}
  const up=keys.jump||keys.T;P.vy+=GR*dt*(P.vy<0?(up&&clock-(P.jt||-9)<.4?.72:1.75):Math.abs(P.vy)<60?.7:1.12);P.vy=P.slam?1000:Math.min(P.vy,820);
  P.x=Math.min(Math.max(P.x+P.vx*dt,(CH[0]?.x0??0)-180),1e9);const y0=P.y;P.y+=P.vy*dt;const was=P.ground;P.ground=false;
  for(const p of PL){if(P.x<p.x0-8||P.x>p.x1+8||p.g&&inVoid(P.x))continue;if(P.drop>0&&p==P.pl)continue;
    if(P.vy>=0&&y0<=p.y+3&&P.y>=p.y){P.y=p.y;if(!was){const v=P.vy;P.land=clock;if(v>300){SFX.land();dust(P.x,P.y,v>600?14:7);if(v>640)kick(0,3)}}P.vy=0;P.ground=true;P.pl=p;P.dj=1;if(P.slam)slamHit();if(P.x>p.x0+6&&P.x<p.x1-6&&!inVoid(P.x)||!p.g&&P.x>p.x0+6&&P.x<p.x1-6)P.safe=[P.x,p.y];break}
    if(P.vy>-150&&P.vy<340&&y0>p.y&&y0<p.y+50&&P.drop<=0&&!was&&!P.slam&&P.roll<=0&&!down()&&(d||P.vy<0)){if(y0>p.y+13){P.climb={t:0,p,d:P.x<p.x0+20?1:P.x>p.x1-20?-1:d||0,x0:P.x,y0:P.y,y1:p.y};if(P.climb.d)P.face=P.climb.d;P.vx=P.vy=0;P.lg=0;SFX.step();dust(P.x,p.y,4);rum(.2,.1,35);break}P.y=p.y;P.vy=0;P.ground=true;P.pl=p;P.dj=1;P.land=clock;dust(P.x,P.y,5);break}} // petit rétablissement au bord
  // rebord proche : la main s'accroche toute seule, sauf si on descend, si on s'en éloigne ou si le saut passe déjà au-dessus
  if(was)P.lp=P.pl,P.lt=clock;if(!P.ground&&!P.climb&&!P.slam&&P.roll<=0&&P.drop<=0&&!down()&&!P.ex&&clock-(P.nog??-9)>.35&&clock-P.atk>.14&&P.vy>-460&&(P.vy>=0||P.y-P.vy*P.vy/(2*GR*1.05)>PL0(P)))for(const p of PL){if(p.g||p.x1-p.x0<40||(p==P.lp&&clock-P.lt<.45))continue;const dy=P.y-p.y;if(dy<10||dy>96)continue;let ok=0;for(const s of[1,-1]){const o=(s>0?p.x0-P.x:P.x-p.x1);if(o<-12||o>38||d==-s||(!d&&P.vx*s<-60))continue;P.climb={t:0,hang:1,p,d:s,x0:P.x,y0:P.y,hx:(s>0?p.x0-3:p.x1+3),hy:p.y+80,y1:p.y};P.face=s;P.vx=P.vy=0;P.lg=0;P.dj=1;P.flip=-9;SFX.step();dust(P.climb.hx,p.y,4);rum(.35,.15,45);ok=1;break}if(ok)break}
  if(was&&!P.ground&&P.vy>=0)P.coy=COY;if(P.y>GY+150){P.inv=0;hurt();if(mode=='run'){[P.x,P.y]=P.safe;P.vx=P.vy=0;P.roll=0;P.inv=1.8;shots=[];0}return}
  if(P.ground){const q=P.ph;P.ph+=Math.abs(P.vx)*dt*(6.2832*.24/32);if(Math.abs(P.vx)>60&&Math.floor(q/Math.PI)!=Math.floor(P.ph/Math.PI)){SFX.step();if(Math.random()<.5)dust(P.x,P.y,1)}}
  
}
