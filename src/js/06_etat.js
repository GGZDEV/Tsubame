/* ───── ÉTAT ───── */
let mode='title',held='',clock=0,last=0,modeT=0,sayT=0,freeze=0,slow=1,slowT=0,shake=0,kickX=0,kickY=0,flash=0,aber=0;
let VW=711,VH=400;const cam={x:0,y:600};
const P={},G={};let foes=[],shots=[],back=[],parts=[],pops=[],slashes=[],lights=[],booms=[],ghosts=[],cape=[],next=0,wave=0;
function reset(){WVS=[];HF=0;FX=[];Object.assign(HUDS,{hp:5,ht:-9,sc:0,cb:0,br:0,rg:0,sp:[],cx:undefined,bh:undefined});Object.assign(P,{ex:null,climb:null,slam:0,lg:0,rbuf:-9,sl:-9,x:START,y:GY,vx:0,vy:0,flip:-9,lp:null,lt:-9,nog:-9,par:-9,pn:0,pv:1,sp:0,hitOk:0,lA:null,face:1,ground:true,pl:null,coy:0,buf:-9,dj:1,roll:0,rcd:0,atk:-9,combo:0,cd:0,inv:1.2,hp:5,drop:0,land:-9,ph:0,hurt:-9,aim:0});Object.assign(G,{score:0,shown:0,cb:0,cm:0,ct:0,multi:1,chain:0,hold:0,wt:0,sty:0,rk:0,br:0,pn:0,pf:0,hu:0,dr:0,kills:0,big:0,best:1,beat:false});
  const kc=keepC;keepC=0;foes=[];shots=[];back=[];parts=[];pops=[];slashes=[];booms=[];ghosts=[];GP=0;NR=0;P.sk=0;P.zan=0;P.rdy=-9;P.sp=0;next=.7;wave=0;qSeen=-1;far=0;bseen=0;sal.A=0;sal.last=0;DJ.bossQ=0;cam.fx=undefined;cam.fy=undefined;if(!kc)resetCity();P.pl=STREET;P.hp=5;freeze=0;slow=1;slowT=0;cape=Array.from({length:8},(_,i)=>({x:P.x-i*3,y:P.y-46+i*5}))}
const show=id=>{document.body.classList.toggle('jeu',id=='');for(const s of['title','end','pause','rot'])$(s).hidden=s!=id;for(const s of['hud','menu','say','btn','stk'])$(s).hidden=id!=''};
const noir=()=>{const e=$('noir');e.style.transition='none';e.style.opacity=1;void e.offsetWidth;e.style.transition='opacity .55s ease-out .05s';e.style.opacity=0};
let keepC=0;function run(){if(!ready)return;audio();SFX.forge();full();const T0=mode=='title';let R=T0?{x:cam.x,y:cam.y,h:VH}:null;keepC=T0;reset();if(!T0){noir();held='';mode='title';size();const[x,y]=gcam();R={x,y,h:VH};glow=1}mode='run';CG=null;size();{const w=VW*.42,h=VH*.42;zoomOut(R,1.85,1);next=Math.max(next,1.9)}for(const k of['r','k'])0;G.rk=0;{const e=$('rk');e.textContent='D';e.dataset.r=0;e.className='px'}setTimeout(orient,60);SFX.dash();DJ.rage=0;DJ.hot=0;DJ.ev=[];DI=null;DIw=0;DJ.fo=DJ.fl=0;DJ.fn=DJ.fh=undefined;RF.w=-1;DJ.bossQ=DJ.dn=DJ.rq=0;if(DJ.st!='fight'){DJ.st='fight';DJ.s0=Math.ceil(DJ.pos/16)*16;if(M){M.hp.frequency.cancelScheduledValues(0);M.hp.frequency.value=34}}DJ.lv=DJ.nl=1;newRun();$('drop').className='';modeT=0;show('');hud();tip('Tirs rouges',useName('red')+' pour les renvoyer',3)}
const tip=(t,u,d)=>{if(!best&&!old)say(t,u,d)}; // les conseils : seulement tant qu'aucun score n'existe
function say(t,u='',d=1.5){$('say').textContent=t;if(u){const s=document.createElement('small');s.textContent=u;$('say').append(s)}sayT=d}
const kick=(f,s)=>{freeze=Math.max(freeze,f*S.stop/100);shake=Math.max(shake,s*.65*S.shake/100)};
const RED=[1,.2,.13],CYA=[.25,.85,1],WAR=[1,.75,.4],CRE=[1,.95,.8],VIO=[.72,.62,1],COL={r:RED,b:CYA,k:VIO,2:WAR,n:[.88,.9,.86]};
const spark=(x,y,n,c,v,dx=0,dy=0,g=500)=>{for(let i=0;i<n;i++){const a=rnd(-3.15,3.15),s=rnd(.2,1)*v;parts.push({x,y,vx:Math.cos(a)*s+dx,vy:Math.sin(a)*s+dy,l:rnd(.2,.7),c:Math.random()<.3?[1,1,1]:c,g,k:'s'})}};
const dust=(x,y,n,dx=0)=>{for(let i=0;i<n;i++)parts.push({x:x+rnd(-8,8),y:y-rnd(0,3),vx:rnd(-50,50)+dx,vy:rnd(-55,-8),l:rnd(.25,.6),c:[.55,.6,.55],g:-20,k:'d'})};
const boom=(x,y,c,r,i=1.6)=>booms.push({x,y,c,r,i,t:0});
const pop=(txt,x,y,sz,col)=>{for(const p of pops)if(Math.abs(p.y-y)<44&&Math.abs(p.x-x)<190)p.y=y-46;pops.push({txt,x,y,sz,col,t:0})};
let kp=null;const killPop=(n,x,y)=>{if(kp&&kp.t<.45&&pops.includes(kp)){kp.n+=n;kp.txt='+'+nf(kp.n);kp.t=.1;kp.x=(kp.x+x)/2}else{pop('+'+nf(n),x,y,13,'#fff');kp=pops[pops.length-1];kp.n=n}};
function add(n){if(dropOn())n*=2;G.score+=n;if(best&&!G.beat&&G.score>best){G.beat=true;0}}

