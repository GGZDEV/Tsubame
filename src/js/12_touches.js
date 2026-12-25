/* ───── TOUCHES ───── chaque action a deux places au clavier ou à la souris, et deux à la manette */
const ACT={left:'Aller à gauche',right:'Aller à droite',jump:'Sauter',down:'Descendre, plonger',red:'Sabre rouge',blue:'Sabre bleu',roll:'Esquive',pause:'Pause',next:'Morceau suivant'};
const DEF={k:{left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],jump:['Space','ArrowUp'],down:['KeyS','ArrowDown'],red:['M0','KeyJ'],blue:['M2','KeyK'],roll:['ShiftLeft','ShiftRight'],pause:['KeyP',null],next:['KeyN',null]},p:{jump:[0,null],red:[2,4],blue:[3,5],roll:[1,7],pause:[9,null],next:[8,null]},n:{}};
const copy=o=>JSON.parse(JSON.stringify(o));let BIND=copy(DEF);try{const b=JSON.parse(localStorage.tsubameTouches);for(const t of['k','p'])for(const a in DEF[t])if(Array.isArray(b[t]?.[a]))BIND[t][a]=b[t][a].slice(0,2);BIND.n=b.n||{}}catch{}
const saveB=()=>{try{localStorage.tsubameTouches=JSON.stringify(BIND)}catch{}};
let KM=null;navigator.keyboard?.getLayoutMap?.().then(m=>{KM=m;bindUI()}).catch(()=>{});
const KN={Space:'Espace',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',ShiftLeft:'Maj gauche',ShiftRight:'Maj droite',ControlLeft:'Ctrl gauche',ControlRight:'Ctrl droite',AltLeft:'Alt',AltRight:'Alt Gr',Enter:'Entrée',Tab:'Tab',Backspace:'Retour arrière',M0:'Clic gauche',M1:'Clic molette',M2:'Clic droit',M3:'Souris 4',M4:'Souris 5'},FR={KeyA:'Q',KeyQ:'A',KeyW:'Z',KeyZ:'W',KeyM:',',Semicolon:'M'},PN=['A','B','X','Y','LB','RB','LT','RT','Vue','Menu','Stick G','Stick D'];
const kName=c=>c==null?'':KN[c]||BIND.n[c]||KM?.get(c)?.toUpperCase()||FR[c]||c.replace(/^Key|^Digit/,'').replace('Numpad','Pavé '),pName=b=>b==null?'':PN[b]||'Bouton '+b;
const useName=a=>padOn?pName(BIND.p[a].find(b=>b!=null)):kName(BIND.k[a].find(b=>b!=null));
const actOf=c=>{for(const a in BIND.k)if(BIND.k[a].includes(c))return a};
let wait=null,mMove=-9;
function press(a,ms){
  if(a=='pause'){pause();return}if(a=='next'){nextTrack();return}if(mode!='run')return;keys[a]=1;
  if(a=='jump')jump();else if(a=='down'){if(P.ground&&P.pl&&!P.pl.g){P.drop=.22;P.ground=false;P.vy=90}else P.vy=Math.max(P.vy,620)}else if(a=='roll')roll();else if(a=='red'||a=='blue')attack(a[0],!ms)}
function take(v,t,name){ // on attend une touche : la voilà
  const w=wait;if(!w||w.t!=t)return false;wait=null;if(v!=null){for(const a in BIND[t])BIND[t][a]=BIND[t][a].map(q=>q===v?null:q);BIND[t][w.a][w.i]=v;if(name&&t=='k')BIND.n[v]=name;saveB()}bindUI(w);return true}
addEventListener('keydown',e=>{const c=e.code;padOn=false;
  if(wait){e.preventDefault();e.stopPropagation();if(e.repeat)return;if(c=='Escape'){const w=wait;wait=null;bindUI(w)}else take(c,'k',KN[c]?'':e.key.length==1?e.key.toUpperCase():'');return}
  if(c=='Escape'){if(!e.repeat)pause();return}if(mode!='run'){if(c=='Space'&&!e.repeat&&mode=='end'&&modeT>.5){e.preventDefault();run()}else if(actOf(c)=='pause'&&mode=='pause'&&!e.repeat)pause();return}
  const a=actOf(c);if(a||c=='Space'||c.startsWith('Arrow'))e.preventDefault();if(a&&!e.repeat)press(a,clock-mMove<2)});
addEventListener('keyup',e=>{const a=actOf(e.code);if(a)delete keys[a]});addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
const aimAt=()=>{};let lastTouch=-9999,drag=null;
addEventListener('mousemove',e=>{if(performance.now()-lastTouch>900){aimAt(e);mMove=clock}});
let eat=0;addEventListener('mousedown',e=>{padOn=false;if(performance.now()-lastTouch<900)return;if(wait?.t=='k'){e.preventDefault();e.stopPropagation();if(!e.button)eat=performance.now();take('M'+e.button,'k');return}if(e.target.closest('button,.scr')||mode!='run')return;aimAt(e);mMove=clock;const a=actOf('M'+e.button);if(a){e.preventDefault();press(a,true)}},true);
addEventListener('mouseup',e=>{const a=actOf('M'+e.button);if(a)delete keys[a];if(e.button>2)e.preventDefault()});addEventListener('click',e=>{if(performance.now()-eat<500&&eat){eat=0;e.preventDefault();e.stopPropagation()}},true);
/* l'écran des touches */
function bindUI(foc){const B=$('binds');if(!B)return;B.textContent='';const cell=(t,a,i)=>{const b=document.createElement('button');b.type='button';const v=BIND[t][a]?.[i],w=wait&&wait.t==t&&wait.a==a&&wait.i==i;b.textContent=w?'Appuie…':(t=='k'?kName(v):pName(v))||'·';b.className=w?'w':v==null?'e':'';b.dataset.k=t+a+i;b.setAttribute('aria-label',ACT[a]+', '+(t=='k'?'clavier ou souris':'manette')+' : '+(b.textContent=='·'?'libre':b.textContent)+'. Changer');b.onclick=()=>{wait={t,a,i,at:performance.now()};bindUI(wait)};return b};
  const h=document.createElement('div');h.className='bh';h.innerHTML='<span></span><span>Clavier et souris</span><span>Manette</span>';B.append(h);
  for(const a in ACT){const r=document.createElement('div');r.className='br';const n=document.createElement('span');n.textContent=ACT[a];const k=document.createElement('div'),p=document.createElement('div');k.append(cell('k',a,0),cell('k',a,1));if(DEF.p[a])p.append(cell('p',a,0),cell('p',a,1));else{const s=document.createElement('small');s.textContent=a=='down'?'Stick vers le bas':'Stick ou croix';p.append(s)}r.append(n,k,p);B.append(r)}
  if(foc){const q=B.querySelector(`[data-k="${foc.t+foc.a+foc.i}"]`);q?.focus();if(padOn)pmark(q)}}
$('bdef').onclick=()=>{BIND=copy(DEF);saveB();wait=null;bindUI()};
