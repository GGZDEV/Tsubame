/* ───── MANETTE ───── */
let pw=[],padX=0,padT='',padRep=0,pn=[];const pmark=q=>{document.querySelectorAll('.pf').forEach(e=>e.classList.remove('pf'));if(q){q.classList.add('pf');q.focus({preventScroll:true});q.scrollIntoView({block:'nearest'})}};
function padMsg(t){if(t==padT)return;padT=t;$('padst').textContent=t}
function menuPad(dx,dy,ok,back){ // la croix parcourt les boutons, A valide, B revient
  const sc=[...document.querySelectorAll('.scr')].find(e=>!e.hidden);if(!sc)return;const l=[...sc.querySelectorAll('button,input')].filter(e=>e.offsetParent&&!e.disabled);let i=l.findIndex(e=>e.classList.contains('pf'));const c=l[i];
  if(dy||(dx&&c?.type!='range')){if(!c){pmark(l[0]);return}const R=c.getBoundingClientRect(),X=R.left+R.width/2,Y=R.top+R.height/2;let b=null,bd=1e9;for(const e of l){if(e==c)continue;const q=e.getBoundingClientRect(),ex=q.left+q.width/2-X,ey=q.top+q.height/2-Y,al=dy?ey*dy:ex*dx,sd=dy?Math.max(0,Math.abs(ex)-R.width/2):Math.abs(ey);if(al<6)continue;const d=al+sd*(dy?.8:4);if(d<bd){bd=d;b=e}}if(b)pmark(b)}
  else if(dx){c.value=+c.value+dx*5;c.dispatchEvent(new Event('input',{bubbles:true}))}
  if(ok){if(c)c.click();else if(mode=='title'||(mode=='end'&&modeT>.5))run();else pmark(l[0])}if(back&&mode=='pause')pause()}
function pad(){let all;try{all=navigator.getGamepads?[...navigator.getGamepads()]:[]}catch{padMsg('Cette page bloque les manettes : ouvre plutôt le fichier Tsubame.html dans ton navigateur.');return}
  const p=all.filter(q=>q&&q.connected).sort((a,b)=>(b.mapping=='standard')-(a.mapping=='standard'))[0];
  if(!p){padMsg('Aucune manette détectée. Branche-la puis appuie sur un bouton.');if(padX){padX=0;tdir=0}pw=[];return}
  padMsg('Manette '+(/xbox|xinput|045e/i.test(p.id)?'Xbox ':/dualsense|dualshock|054c|wireless controller/i.test(p.id)?'PlayStation ':'')+'connectée'+(p.mapping=='standard'?'':', disposition inhabituelle : réassigne les boutons si besoin')+'.');
  const on=i=>p.buttons[i]?.pressed||p.buttons[i]?.value>.4,ax=p.axes[0]||0,ay=p.axes[1]||0,x=on(14)?-1:on(15)?1:Math.abs(ax)>.28?Math.sign(ax):0,y=on(12)?-1:on(13)?1:Math.abs(ay)>.5?Math.sign(ay):0,now=p.buttons.map((b,i)=>!!on(i)),dn=now.map((v,i)=>v&&!pw[i]),any=dn.some(Boolean);pw=now;
  if(any||x||y)padOn=true;
  if(wait?.t=='p'){const i=dn.findIndex((v,i)=>v&&(i<12||i>15));if(i>=0&&performance.now()-wait.at>150)take(i,'p');pn=[x,y];return}
  if(mode!='run'){if(padX){padX=0;tdir=0}const t=performance.now(),nw=x!=pn[0]||y!=pn[1];if(nw)padRep=t+380;const go=(x||y)&&(nw||t>padRep);if(go&&!nw)padRep=t+110;pn=[x,y];if(any||go)menuPad(go&&!y?x:0,go?y:0,dn[0],dn[1]);if(dn[9]&&mode=='pause')pause();else if(dn[9]&&(mode=='title'||(mode=='end'&&modeT>.5)))run();return}
  pn=[x,y];if(any||x){mouse=false;mMove=-9}if(x!=padX||x){tdir=x;padX=x}P.sx=on(14)?-1:on(15)?1:ax;P.sy=on(12)?-1:on(13)?1:ay;if(P.sy>.55)keys.PD=1;else delete keys.PD;
  for(const a in BIND.p){const q=BIND.p[a];if(q.some(i=>i!=null&&dn[i])){if(a=='jump'&&keys.PD&&P.ground&&P.pl&&!P.pl.g){P.drop=.22;P.ground=false;P.vy=90}else press(a,false);if(a=='pause')return}if(!q.some(i=>i!=null&&now[i])&&keys['p'+a]){delete keys[a];delete keys['p'+a]}if(q.some(i=>i!=null&&dn[i]))keys['p'+a]=1}}
{const h=document.querySelector('#title h1');h.style.setProperty('--lg','url('+h.querySelector('img').src+')')}
addEventListener('contextmenu',e=>e.preventDefault());
