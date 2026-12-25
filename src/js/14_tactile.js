/* ───── TACTILE ───── pouce gauche : un stick qui se pose où on touche. Pouce droit : chaque bouton a la forme de la balle qu'il pare */
let TCH=matchMedia('(pointer:coarse)').matches,rotOK=false,stk=null;const tset=()=>document.documentElement.classList.toggle('tch',TCH);tset();const held2=new Map();
const TB={ba:()=>attack('r',true),bb:()=>attack('b',true),b2:()=>{attack('r',true);attack('b',true)},bj:()=>{keys.T=1;jump()},br:()=>roll()};
const buzz=ms=>{if(S.vib&&TCH)try{navigator.vibrate?.(ms)}catch{}};
addEventListener('pointerdown',e=>{if(e.pointerType=='mouse')return;lastTouch=performance.now();mouse=false;padOn=false;if(!TCH){TCH=true;tset()}if(e.target.closest('button,.scr')||mode!='run')return;
  let b=null,bd=1e9;for(const id in TB){const r=$(id).getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/(r.width/2);if(d<1.45&&d<bd){bd=d;b=id}}
  if(b){held2.set(e.pointerId,b);$(b).classList.add('on');buzz(8);TB[b]();return}
  if(!stk&&e.clientX<innerWidth*.5){stk={id:e.pointerId,x:e.clientX,y:e.clientY,up:0,dn:0};const s=$('stk');s.classList.add('on');s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.style.bottom='auto';$('knb').style.transform=''}});
addEventListener('pointermove',e=>{if(stk?.id!=e.pointerId)return;let dx=e.clientX-stk.x,dy=e.clientY-stk.y;const d=Math.hypot(dx,dy),M=46;if(d>M*1.6){stk.x+=dx*(1-M*1.6/d);stk.y+=dy*(1-M*1.6/d);dx=e.clientX-stk.x;dy=e.clientY-stk.y;$('stk').style.left=stk.x+'px';$('stk').style.top=stk.y+'px'}
  const k=Math.min(1,M/(Math.hypot(dx,dy)||1));$('knb').style.transform=`translate(${dx*k}px,${dy*k}px)`;tdir=Math.abs(dx)>11?Math.sign(dx):0;
  if(dy<-40){if(!stk.up){stk.up=1;keys.T=1;jump()}}else if(dy>-20&&stk.up){stk.up=0;delete keys.T}
  if(dy>38&&Math.abs(dy)>Math.abs(dx)*.8){keys.PD=1;if(!stk.dn){stk.dn=1;if(P.ground&&P.pl&&!P.pl.g){P.drop=.22;P.ground=false;P.vy=90}}}else{stk.dn=0;delete keys.PD}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerType!='mouse')lastTouch=performance.now();const b=held2.get(e.pointerId);if(b){held2.delete(e.pointerId);$(b).classList.remove('on');if(b=='bj'&&!stk?.up)delete keys.T}if(stk?.id==e.pointerId){stk=null;tdir=0;delete keys.PD;delete keys.T;const s=$('stk');s.classList.remove('on');s.style.left=s.style.top=s.style.bottom=''}});
addEventListener('touchmove',e=>{if(mode=='run')e.preventDefault()},{passive:false});
function orient(){const p=TCH&&innerHeight>innerWidth&&!rotOK;if(p&&mode=='run'){pause();show('rot')}else if(!p&&mode=='pause'&&!$('rot').hidden)pause()}
addEventListener('resize',orient);
function full(){if(TCH&&!document.fullscreenElement)try{document.documentElement.requestFullscreen?.({navigationUI:'hide'})?.then(()=>screen.orientation?.lock?.('landscape')?.catch(()=>{}))?.catch(()=>{})}catch{}}
