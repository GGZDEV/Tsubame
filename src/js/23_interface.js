/* ───── INTERFACE ───── tout se lit autour du samouraï ; un seul calque, dessiné à chaque image */
const HUDS={hp:5,ht:-9,hu:-9,sc:0,st:-9,cb:0,ct:-9,cl:0,clt:-9,br:0,bt:-9,rg:0,sp:[],d:0};
let hudDraw;{const cx=$('li'),g=cx.getContext('2d');let u=2,W=0,H=0;$('hud').prepend(cx);
const CR='#f3e6c4',INK='#04110a',RD='#ff3b4a',CY='#33dff5',GC2=['#aab8b2','#58d7ee','#ffd84a','#ff9238','#ff3b4a'];
const R=(x,y,w,h,c,a=1)=>{g.globalAlpha=a*CA;g.fillStyle=c;g.fillRect(Math.round(x*u),Math.round(y*u),Math.max(1,Math.round(w*u)),Math.max(1,Math.round(h*u)));g.globalAlpha=1};
/* texte dans la police du jeu, contour encre et bords rouge/bleu du logo */
let CA=1,RX=0;const TX2=(s,x,y,sz,c,o={})=>{g.save();g.translate(x*u,y*u);if(o.r)g.rotate(o.r);const k=o.k||1;g.scale(k,k);g.font=`${Math.round(sz*u)}px "Jersey 10",monospace`;g.textAlign=o.al||'left';g.textBaseline='alphabetic';g.lineJoin='miter';g.globalAlpha=(o.a??1)*CA;if(o.glow){g.shadowColor=o.glow;g.shadowBlur=(o.gb||7)*u}g.lineWidth=(o.ol??2.4)*u;g.strokeStyle=INK;const f=(o.fr||0)*u;if(o.ol!==0){if(f){g.strokeText(s,-f,0);g.strokeText(s,f,0)}else g.strokeText(s,0,0)}g.shadowBlur=o.glow&&o.ol===0?(o.gb||7)*u:0;if(f){g.fillStyle=RD;g.fillText(s,-f,0);g.fillStyle=CY;g.fillText(s,f,0)}g.fillStyle=c;g.fillText(s,0,0);const w=g.measureText(s).width/u;g.restore();return w};
const state=dt=>{if(P.hp<HUDS.hp){HUDS.ht=real;HUDS.lost=HUDS.hp-1}if(P.hp>HUDS.hp)HUDS.hu=real;HUDS.hp=P.hp;if(G.score!=HUDS.sc){if(G.score>HUDS.sc)HUDS.st=real;HUDS.sc=G.score}const c=G.cb||0;if(c>HUDS.cb){HUDS.ct=real;if(Math.floor(c/25)>Math.floor(HUDS.cb/25)&&HUDS.cx){HUDS.cm=real}}if(!c&&HUDS.cb>4){HUDS.cl=HUDS.cb;HUDS.clt=real}HUDS.cb=c;if(G.br!=HUDS.br){if(G.br>HUDS.br)HUDS.bt=real;HUDS.br=G.br}
  const full=DJ.st=='build',v=DJ.st=='drop'?clamp((DJ.end-DJ.pos)/DRP):full?1:clamp(DJ.rage/100);HUDS.rg+=(v-HUDS.rg)*Math.min(1,dt*9);HUDS.full=full;HUDS.drop=DJ.st=='drop';for(const s of HUDS.sp){s.l-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=(s.g??60)*dt}HUDS.sp=HUDS.sp.filter(s=>s.l>0)};
const pop=(t,d,k)=>1+k*Math.max(0,1-(real-t)/d)**2,sp=(x,y,n,c,v,gr)=>{for(let i=0;i<n;i++)HUDS.sp.push({x,y,vx:(Math.random()-.5)*v,vy:(Math.random()-.75)*v,l:.25+Math.random()*.4,c,g:gr})};
const sparks=()=>{for(const s of HUDS.sp)R(s.x,s.y,1,1,s.c,Math.min(1,s.l*4))};
const tier=c=>c<5?0:c<15?1:c<30?2:3;

const ui_styP=()=>{const w=parseFloat($('tb').style.width);return isNaN(w)?0:w/100};
const ui_combo=function(x,y,sz,al,base=CR){const c=HUDS.cb,t=tier(c);if(c>1){const mk=real-(HUDS.cm??-9)<.5,k=pop(HUDS.ct,.17,.4+t*.08)*(mk?pop(HUDS.cm,.5,.5):1),z=sz*(1+t*.12);TX2(''+c,x,y,z,mk?'#ffd84a':base,{al,k,fr:[0,.8,1.4,2][t],r:-.05*(k-1)*4,ol:2.6});const q=clamp((G.ct||0)/CBT),w=30;R(al=='right'?x-w:x-w/2,y+4,w,2,INK,.7);R(al=='right'?x-w*q:x-w*q/2,y+4,w*q,2,q<.3?RD:CR)}
  else{const f=(real-HUDS.clt)/.6;if(f<1){g.save();for(const s of[-1,1]){g.save();g.beginPath();const a=al=='right'?-60:-40;g.moveTo((x+a-20)*u,(y-sz*.25+s*200)*u);g.lineTo((x+a-20)*u,(y-sz*.2)*u);g.lineTo((x+50)*u,(y-sz*.55)*u);g.lineTo((x+50)*u,(y-sz*.25+s*200)*u);g.clip();TX2(''+HUDS.cl,x+s*f*10,y+(s>0?f*f*46:-f*8),sz,f<.12?'#fff':RD,{al,a:1-f});g.restore()}g.restore()}}}

/* la note : un sceau qui s'encre, frappé d'un coup à chaque changement */
const sceau=(x,y,S)=>{const b=clamp((real-HUDS.bt)/.28),k=b<1?2.1-1.1*(1-(1-b)**4):1,p=clamp(ui_styP()),q=S/34;g.save();g.translate((x+S/2)*u,(y+S/2)*u);g.rotate(-.06);g.scale(k*q,k*q);R(-19,-19,38,38,INK,.9);R(-17,-17,34,34,'#4a0f16');R(-17,17-34*p,34,34*p,'#d8232f');for(const[a,c,d,e]of[[-17,-17,3,1],[14,-17,3,2],[-17,15,2,2],[15,14,2,3],[-17,-3,1,4],[16,2,1,3],[-4,-17,5,1],[3,16,6,1]])R(a,c,d,e,INK);for(const z of[[-14.5,-14.5,29,1],[-14.5,13.5,29,1],[-14.5,-14.5,1,29],[13.5,-14.5,1,29]])R(...z,CR,.85);TX2(RK[G.br],0,11,34,CR,{al:'center',ol:0});g.restore()};
hudDraw=dt=>{const d=devicePixelRatio||1,w=innerWidth,h=innerHeight;if(cx.width!=Math.round(w*d)||cx.height!=Math.round(h*d)){cx.width=Math.round(w*d);cx.height=Math.round(h*d);cx.style.width=w+'px';cx.style.height=h+'px'}
  u=Math.max(d>1.4?d*1.2:1.5,Math.round(Math.min(w/470,h/290)*2)/2)*(d>1.4&&w<1000?1:d);W=cx.width/u;H=cx.height/u;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cx.width,cx.height);g.imageSmoothingEnabled=false;state(dt);if(ttl()||mode=='end')return;
  // le drop : deux traits en haut de l'écran, qui se rejoignent
  const v=HUDS.rg,hot=HUDS.full||HUDS.drop,hw=W/2*v,bh=(hot?3+2*BT:2+BT)+GP*3.5,c=hot?(Math.sin(real*24)>0?'#fff':'#ffb04a'):v>.75?'#ffb04a':RD;R(0,0,W,2,INK,.5);g.save();g.shadowColor='#ff4a2e';g.shadowBlur=(3+8*v+GP*9)*u;R(0,0,hw,bh,c);R(W-hw,0,hw,bh,c);g.restore();if(v>.02&&v<.99){R(hw-3,0,3,bh,'#fff');R(W-hw,0,3,bh,'#fff')}
  GP=Math.max(0,GP-dt*4.5);
  // le score, énorme, et la note à côté
  const S=30,s=nf(Math.floor(G.shown)),k=pop(HUDS.st,.16,.13);g.font=`${Math.round(40*u)}px "Jersey 10",monospace`;const sw=g.measureText(s).width/u,x0=(W-sw-11-S)/2;TX2(s,x0+sw/2,41,40,CR,{al:'center',k,fr:real-HUDS.st<.12?1.4:0});sceau(x0+sw+11,12,S);
  const B=foes.find(f=>f.t=='daru'&&!f.in);if(B){const bw=130,q=clamp(B.hp/B.hm);HUDS.bh=HUDS.bh===undefined||HUDS.bh<q?q:HUDS.bh+(q-HUDS.bh)*Math.min(1,dt*3);TX2(B.n0,W/2,57,13,CR,{al:'center',a:.9,ol:2});R(W/2-bw/2-1,61,bw+2,6,INK,.85);R(W/2-bw/2,62,bw*HUDS.bh,4,CR);R(W/2-bw/2,62,bw*q,4,RD)}else{HUDS.bh=undefined;if(wave)TX2('Vague '+wave,W/2,58,12,CR,{al:'center',a:.7,ol:2})}
  // la vie : seulement après un coup, puis elle s'efface doucement
  const hx=(P.x-cam.x)/VW*W,hy=(P.y-cam.y)/VH*H,t=real-HUDS.ht,tu=real-HUDS.hu,al=clamp(1-(Math.min(t,tu)-1)/2.2);if(al>0){const sk=t<.3?Math.sin(real*80)*2:0,vc=P.hp>2?'#5ff0a8':P.hp==2?'#ffb04a':RD;for(let i=0;i<5;i++){const x=hx-27.5+i*11+sk;R(x-1,hy+6,11,6,INK,al*.9);if(i<P.hp)R(x,hy+7,9,4,tu<.4&&i==P.hp-1?'#fff':vc,al);else if(i==P.hp&&t<.5)R(x,hy+7+t*t*60,9,4,t<.12?'#fff':RD,1-t*2)}}
  // le combo te suit, à l'opposé de ton regard, et s'efface si une balle passe dessous
  if(DI&&mode=='run'){const sx=(DI.x-cam.x)/VW*W;if(sx>W+4||sx<-4){const r=sx>0,x=r?W-9:9,c=P.hp<5?'#54ff60':'#ffc64a',a=.75+.25*BT;let y=clamp((DI.y-60-cam.y)/VH*H,70,H-60);if(r&&Math.abs(y-H*.40)<26)y=H*.40+28;const s=r?1:-1,q=r?x-24:x+2;a;R(q-2,y-6,30,13,INK,.72);R(r?q+1:q+13,y-1,12,3,c,a);for(let i=0;i<5;i++)for(let k=0;k<2;k++)R(r?q+17+k*2+(i<3?i:4-i):q+8-k*2-(i<3?i:4-i),y-2+i,2,1,c,a)}}
  HUDS.cx=W-13;HUDS.cy=H*.40;const pres=shots.some(b=>Math.abs((b.x-cam.x)/VW*W-HUDS.cx+16)<30&&Math.abs((b.y-cam.y)/VH*H-HUDS.cy+8)<34);HUDS.ca=HUDS.ca===undefined?1:HUDS.ca+((pres?.12:1)-HUDS.ca)*Math.min(1,dt*14);g.save();CA=HUDS.ca;ui_combo(HUDS.cx,HUDS.cy,21,'right');CA=1;g.restore();sparks()}}
/* +n au combo ; 0 : perdu */
const CBT=5;function cbo(n){if(!n){G.cb=0;return}G.cb=(G.cb||0)+n;G.cm=Math.max(G.cm||0,G.cb);G.ct=CBT}
const RM=matchMedia('(prefers-reduced-motion:reduce)');
/* effets dans la scène */
let FX=[];const fx=(n,x,y,o={})=>FX.push({n,x,y,t0:clock,fps:30,z:1,k0:0,...o});
function fxDraw(){FX=FX.filter(f=>{const d=UD[f.n],im=UI[f.n];if(!im)return false;const N=im.width/d.w*(im.height/d.h),k=f.k0+Math.floor((clock-f.t0)*f.fps);if(k>=N)return false;if(k<0)return true;const w=d.w*f.z,h=d.h*f.z,X=Math.round(f.x/PX-w/2)-ox(),Y=Math.round(f.y/PX-h/2)-oy();for(const g of f.n=='sun'?[A,E]:[E])g.drawImage(im,k%d.c*d.w,(k/d.c|0)*d.h,d.w,d.h,X,Y,w,h);return true})}
const goTrack=i=>{audio();DJ.to=i;DJ.prev=1;musUI()};
const nextTrack=()=>{goTrack(nextT());$('trk2').textContent='♫ '+TRK[DJ.to].n;$('trk2').className='on';clearTimeout(U.tt);U.tt=setTimeout(()=>$('trk2').className='',1800)};
function musUI(){const B=$('mus');if(!B)return;const cur=DJ.to??DJ.tr;B.innerHTML='<label for="mst">Au début de la partie<select id="mst"><option value="-1">Au hasard</option>'+TRK.map((t,i)=>`<option value="${i}"${MU.st==i?' selected':''}>${t.n}</option>`).join('')+'</select></label>'+TRK.map((t,i)=>`<div class="mr${i==cur?' cur':''}"><button type="button" data-t="${i}" aria-label="Écouter ${t.n}"><b>${t.n}</b><small>${GEN[i]}, ${t.b} BPM</small></button><input type="checkbox" data-r="${i}" aria-label="${t.n} dans la rotation" ${MU.off.includes(i)?'':'checked'}></div>`).join('')}
const KIT=[['Sabre électro','L’acier claque, le synthé du morceau répond'],['Acier','Deux lames qui se percutent, presque sans musique'],['Taiko','Gros tambour, bois et salle'],['Sobre','Un choc sourd, le même pour toutes les parades']];
function parUI(){$('par').innerHTML=KIT.map((k,i)=>`<button type="button" class="pk" data-k="${i}" aria-pressed="${i==(S.par|0)}"><b>${k[0]}</b><small>${k[1]}</small></button>`).join('')}
const setPar=i=>{S.par=i;try{localStorage.hautsReglages=JSON.stringify(S)}catch{}parUI()};
$('par').onclick=e=>{const b=e.target.closest('[data-k]');if(b){setPar(+b.dataset.k);SFX.essai(+b.dataset.k)}};parUI();
addEventListener('keydown',e=>{const i=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(i>=0&&mode=='run'&&!e.repeat){setPar(i);SFX.parade(1,1,true,0,i)}});
$('mus').onclick=e=>{const b=e.target.closest('[data-t]');if(b)goTrack(+b.dataset.t)};
$('mus').onchange=e=>{const t=e.target;if(t.id=='mst')MU.st=+t.value;else if(t.dataset.r){const i=+t.dataset.r;MU.off=MU.off.filter(q=>q!=i);if(!t.checked)MU.off.push(i);if(MU.off.length>=TRK.length){MU.off=MU.off.filter(q=>q!=i);t.checked=true}tbag=tbag.filter(q=>!MU.off.includes(q))}saveM()};
/* retour à l'accueil */
function home(){noir();wait=null;held='';mode='title';DJ.st='fight';DJ.s0=Math.ceil(DJ.pos/16)*16;DJ.lv=DJ.nl=1;DJ.hot=0;DJ.ev=[];DJ.rage=0;if(M){M.hp.frequency.cancelScheduledValues(0);M.hp.frequency.value=34}modeT=0;keepC=0;reset();foes=[];FX=[];CG=null;IZ.t=9;shake=kickX=kickY=flash=aber=0;DJ.chg=0;size();show('title');document.querySelectorAll('.pf').forEach(e=>e.classList.remove('pf'));try{localStorage.hautsReglages=JSON.stringify(S)}catch{}}
$('home').onclick=$('home2').onclick=home;
/* le son ne peut démarrer qu'après un geste : le premier, n'importe où, lance la musique étouffée de l'accueil */
for(const n of['pointerdown','keydown','touchend'])addEventListener(n,()=>{if(mode=='title'&&(!ac||ac.state!='running'))audio()},{capture:true});
addEventListener('resize',size);size();reset();let auto=true;
function frame(t){if(auto){const dt=Math.min(.04,(t-last)/1000||0);last=t;slowN=clamp(slowN+(dt>.0215?1:-1),0,90);if(slowN>=90&&qual>.45){qual*=.75;slowN=0;size()}try{tick(dt);if(ready)render(dt)}catch(e){if(!frame.e){frame.e=1;console.error(e)}}}requestAnimationFrame(frame)}document.fonts?.load('19px "Jersey 10"');
const hot=window.claude?.hot;hot?.snapshot?.(()=>mode=='run'||(mode=='pause'&&held=='run')?{G,wave,hp:P.hp}:{});const boot=d=>{if(d?.G){reset();Object.assign(G,d.G);wave=d.wave;P.hp=d.hp;mode='run';hud();pause()}requestAnimationFrame(frame)};hot?.ready?hot.ready(boot):boot(hot?.data);

