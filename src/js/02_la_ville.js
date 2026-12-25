/* ───── LA VILLE ───── fabriquée au fur et à mesure : immeubles, vides, passerelles, enseignes */
const GY=1270,WH=GY+92,TOP=-170,STREET={x0:-1e9,x1:1e9,y:GY,h:90,g:1};
const QU=[['Rue des Lanternes',['ramen0','ramen1','ramen2','ramen3']],['Bloc Serveur',['tech0','tech1','tech2','tech3']],['Les Jardins',['home0','home1','home2','home3']],['Néon Torii',['club0','club1','club2','club3']],['Vieux Quartier',['homeb0','homeb1','homeb2','homeb3']]];
let PL=[STREET],CH=[],DE=[],VO=[],edge=0,qn=0,bag=[],plan=[],zbag=[],order=[],lastB=null;
const pick=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const inVoid=x=>VO.some(v=>x>v[0]&&x<v[1]);
function resetCity(){PL=[STREET];CH=[];DE=[];VO=[];edge=260;qn=0;bag=[];plan=[];zbag=[];order=shuf(QU);const h=order.findIndex(q=>q[1][0]=='ramen0'||q[1][0]=='club0');order.unshift(order.splice(h,1)[0]);lastB=null;
  // la ruelle du départ : un immeuble de chaque côté du lampadaire, enseignes tournées vers lui
  const pn=PL.length,b=bld({sink:1,gap:0,bare:1,no:[]}),dx=START-150-b.x1;b.q=0;b.x+=dx;b.x0+=dx;b.x1+=dx;for(const p of PL.slice(pn))p.x0+=dx,p.x1+=dx;for(const d of DE)d.x+=dx;for(const l of b.la)l[0]+=dx;lastB=null;edge=START+176;
  sign(b,1,'s2',GY-318,'neon');const v=pick(['v0','v2','v3']);deco(v,b.x1+12,GY-ART.s[v].h);b.la.push([b.x1+40,GY-55,120,.6,1,.85,.4,'s'])}
function build(){
  if(!plan.length){const z=()=>{if(!zbag.length)zbag=shuf(['pont','toits','place','chantier','saut']);return zbag.pop()};plan=['b1',...(qn?[z()]:['b']),'b',z(),'b',z(),'bL'];bag=[]}
  const p=plan.shift(),st=CH.length;if(p[0]=='b'&&p!='b2'){const s0=!st||CH.length==1&&!lastB;const c=bld(s0?{gap:0,bare:1,no:[1]}:{});if(s0)sign(c,0,'s3',GY-322,'neon')}else({pont,toits,place,chantier,saut})[p]();
  for(const c of CH.slice(st))c.q=qn;if(p=='bL'){CH[CH.length-1].last=1;qn++}
}
const nm=()=>{if(!bag.length)bag=shuf(order[qn%order.length][1]);if(bag[0]==nm.l)bag.push(bag.shift());return nm.l=bag.shift()};
const plat=(x0,x1,y,h=16)=>{const p={x0:Math.round(x0),x1:Math.round(x1),y:Math.round(y),h};PL.push(p);return p};
const deco=(k,x,y,o={})=>{const s=ART.s[k],z=o.z||1;const d={k,x:Math.round(x),y:Math.round(y),w:Math.round(s.w*z),h:Math.round(s.h*z),...o};DE.push(d);return d};
/* rien ne flotte : une enseigne tient au mur par deux bras, une passerelle est posée sur des pylônes ou va d'un mur à l'autre */
const girder=(x,y,w,h=5)=>{DE.push({k:'dot',x:Math.round(x),y:Math.round(y),w:Math.round(w),h},{k:'bar',x:Math.round(x),y:Math.round(y)+1,w:Math.round(w),h:2})};
const NEO={s0:[1,.16,.12],s2:[.35,.9,1],s3:[.8,.4,.7],s4:[1,.7,.5]};
function sign(c,sd,k,y,fx='s'){const s=ART.s[k],X=sd?c.x1+6:c.x0-6-s.w;for(const q of[14,s.h-22])girder(sd?c.x1-10:X+s.w-8,y+q,24);deco(k,X,y);c.la.push([X+s.w/2,y+s.h/2,170,...NEO[k],.55,fx]);(c.sg??=[]).push([sd,y-46,y+s.h+24])}
const free=(c,sd,y,h=0)=>!(c.sg||[]).some(q=>q[0]==sd&&y<q[2]&&y+h>q[1]);
function legs(x0,x1,y,base){for(const x of x1-x0>210?[x0+(x1-x0)*.2,x0+(x1-x0)*.8]:[(x0+x1)/2])for(let yy=y;yy<base;yy+=36)DE.push({k:'tr',x:Math.round(x-18),y:Math.round(yy),w:36,h:Math.min(36,base-yy),v:[0,Math.min(36,base-yy)/36]})}
function lantern(la,X0,y){const k=pick(['l0','l1','l2']),s=ART.s[k];deco(k,X0-s.w/2,y,{sw:rnd(1,9)});la.push([X0,y+s.h/2,190,1,k=='l1'?.62:.2,k=='l1'?.25:.12,.6,'s'])}
function cable(la,x0,y0,x1,y1,sag){const n=Math.ceil((x1-x0)/4);for(let i=0;i<=n;i++){const u=i/n;DE.push({k:'dot',x:Math.round(x0+(x1-x0)*u),y:Math.round(y0+(y1-y0)*u+sag*4*u*(1-u)),w:5,h:3})}for(const u of[.25,.5,.75])if(Math.random()<.7)lantern(la,x0+(x1-x0)*u,y0+(y1-y0)*u+sag*4*u*(1-u))}
function bridge(la,x,y,z,k=pick(['pA','pB','pC','pE','pF','pI','pN']),base=0){const s=ART.s[k],lx=x+s.w*z*rnd(.25,.75),ln=Math.random()<.4,ly=y+(s.h-s.d)*z+7;if(base)legs(x,x+s.w*z,y+8,base);if(ln)DE.push({k:'dot',x:Math.round(lx-1),y:Math.round(y+10),w:3,h:Math.round(ly-y-6)});deco(k,x,y-s.d*z,{z,flip:Math.random()<.5});const p=plat(x+4,x+s.w*z-4,y);if(ln)lantern(la,lx,ly);return p}
const DK={t0:[[64,14,398]],t1:[[56,20,396]],t2:[[100,14,208]],t3:[[110,4,180]],t4:[[86,8,520],[345,170,530]],t7:[[36,12,460]]};
function tower(la,k,x,base,ext=0){ // pylône posé en base ; ext : on prolonge son treillis vers le bas
  const s=ART.s[k],y=base-s.h,o=[];if(ext)for(let yy=y+s.h*.9;yy<GY+130;yy+=s.h*.5)DE.push({k,x:Math.round(x),y:Math.round(yy),w:s.w,h:Math.round(s.h*.5)+1,v:[.4,.9]});deco(k,x,y,ext?{h:Math.round(s.h*.92),v:[0,.92]}:{});for(const[d,a,b]of DK[k]||[])o.push(plat(x+a,x+b,y+d));
  la.push([x+s.w/2,y+s.h*.35,240,...({t2:[1,.2,.15],t7:[1,.25,.18],t1:[1,.7,.35]}[k]||[.4,.9,.75]),.45,'s']);return o}
const zone=(x0,x1,o)=>{const c={x:x0,x0,x1,la:[],fl:[],off:-1,id:Math.random(),z:1,...o};CH.push(c);lastB=c;edge=x1;return c};
/* un immeuble : lequel, à l'endroit ou en miroir, enfoncé de 0 à N étages */
function bld(o){
  const n=nm(),b=ART.b[n],N=b.fl.length,sink=Math.min(N-2,o.sink??pick([0,0,1,1,2])),g=N-1-sink,flip=Math.random()<.5,gap=o.gap??(lastB?rnd(150,270):0);
  const X=v=>flip?896-v:v,ex=b.ex.map(e=>flip?[896-e[1],896-e[0]]:e),L=Math.min(...ex.slice(0,g).map(e=>e[0])),R=Math.max(...ex.slice(0,g).map(e=>e[1])),x=Math.round(edge+gap-L),dy=GY-b.fl[g];
  const c={n,x,dy,flip,x0:x+L,x1:x+R,id:Math.random(),off:Math.random()<.45?Math.floor(rnd(1,g)):-1,fl:[],la:[]};
  for(let i=0;i<g;i++)c.fl.push(plat(x+ex[i][0],x+ex[i][1],b.fl[i]+dy,28));
  for(const l of b.la)if(l[1]+dy<GY)c.la.push([x+X(l[0]),l[1]+dy,95+l[5]*110,l[2],l[3],l[4],.2+l[5]*.5,Math.random()<.14?'neon':'s']);
  if(lastB&&!o.bare&&!lastB.z){ // entre deux immeubles : parfois des passerelles, parfois rien
    const l=lastB.x1,r=c.x0,rf=Math.max(lastB.fl[0].y,c.fl[0].y),nb=pick([0,1,1,2]),ys=[];for(const p of shuf([...lastB.fl,...c.fl])){const y=p.y;if(y<GY-150&&y>TOP+140&&y>=rf&&free(lastB,1,y-70,150)&&ys.every(v=>Math.abs(v-y)>250))ys.push(y)}
    const ks=['pA','pB','pC','pE','pF','pI','pL','pN'].filter(k=>{const z=(r-l+10)/ART.s[k].w;return z>.42&&z<1.15});
    c.sg=[];if(ks.length)for(const y of ys.slice(0,nb)){const k=pick(ks);bridge(c.la,l-5,y,(r-l+10)/ART.s[k].w,k);c.sg.push([0,y-60,y+130])}
    const cy=rf+rnd(24,60);if(Math.random()<.6&&free(lastB,1,cy,150)&&free(c,0,cy,150)){cable(c.la,l-4,cy,r+4,cy+rnd(-10,20),rnd(26,50));c.sg.push([0,cy-10,cy+150])}
    let vx=lastB.x1+rnd(12,30);while(vx<c.x0-74&&Math.random()<.7){const k=pick(['v0','v2','v3']),s=ART.s[k];deco(k,vx,GY-s.h);c.la.push([vx+s.w/2,GY-55,120,.6,1,.85,.4,'s']);vx+=s.w+rnd(8,90)}
    c.st=(lastB.x1+c.x0)/2}
  for(const sd of o.no??(o.bare||lastB?.z?[1]:[0,1]))if(Math.random()<.6){const k=pick(['s0','s2','s3','s4']),h=ART.s[k].h,f=pick(c.fl),y=f.y+rnd(30,44);if(y+h<GY-150&&free(c,sd,y,h)&&(sd||!lastB||free(lastB,1,y,h)))sign(c,sd,k,y,Math.random()<.5?'neon':'s')}
  edge=c.x1;CH.push(c);lastB=c;return c;
}
/* zones sans immeuble */
const mids=c=>{const f=c?.fl?.filter(p=>p.y>330&&p.y<960)||[];return f.length?pick(f).y:760};
function pont(){ // le vide, traversé par des passerelles suspendues
  const x0=edge+20,la=[];let x=x0+60,y=mids(lastB)+20,fl=[];const n=pick([3,4,5]);for(let i=0;i<n;i++){const z=rnd(.62,.95),k=pick(['pA','pB','pC','pE','pF','pI','pN']),w=ART.s[k].w*z;if(i%2&&i<n-1)tower(la,pick(['t2','t3']),x+w/2-100,y+ART.s.t2.h+20,1);if(Math.random()<.45&&y>620){const k2=pick(['pB','pI','pN']),z2=rnd(.4,.5);bridge(la,x+(w-ART.s[k2].w*z2)*rnd(.2,.8),y-rnd(190,225),z2,k2,y+6)}const p=bridge(la,x,y,z,k,i%2&&i<n-1?0:GY+130);fl.push(p);x+=w+rnd(95,165);y=clamp(y+pick([-1,1])*rnd(50,125),430,1010)}
  const c=zone(x0,x-60,{la,fl});VO.push([x0-10,x-20]);return c}
function toits(){ // toits bas, grand ciel : on saute d'un toit à l'autre au-dessus du vide
  const x0=edge+10;for(let i=0;i<3;i++){const b=bld({sink:9,gap:i?rnd(170,235):rnd(190,240),bare:1});b.z=1;if(i)VO.push([CH[CH.length-2].x1-30,b.x0+30])}VO.push([x0,CH[CH.length-3].x0+30])}
function place(){ // une esplanade ouverte, un pylône, des lanternes sur câbles
  const x0=edge+20,la=[],k=pick(['t0','t1','t7']),s=ART.s[k],W=rnd(950,1200),xt=x0+W/2-s.w/2,fl=tower(la,k,xt,GY+4),s2=ART.s.u2;deco('u2',x0+90,GY+4-s2.h);deco('u2',x0+W-190,GY+4-s2.h,{flip:1});fl.push(plat(x0+92,x0+180,GY+40-s2.h),plat(x0+W-188,x0+W-100,GY+40-s2.h));la.push([x0+138,GY-150,150,1,.4,.2,.5,'s'],[x0+W-142,GY-150,150,1,.4,.2,.5,'s']);
  cable(la,x0+140,GY-370,xt+40,GY-s.h+70,60);cable(la,xt+s.w-40,GY-s.h+70,x0+W-140,GY-370,60);let vx=x0+260;while(vx<x0+W-260){if(Math.random()<.4){const q=pick(['v0','v2','v3']),v=ART.s[q];deco(q,vx,GY-v.h);la.push([vx+v.w/2,GY-55,120,.6,1,.85,.4,'s'])}vx+=rnd(90,200)}
  zone(x0,x0+W,{la,fl,st:x0+W*.8})}
function chantier(){ // échafaudages à grimper
  const x0=edge+110,la=[],fl=[...tower(la,pick(['t2','t3']),x0,GY+4),...tower(la,'t4',x0+270,GY+16)],xb=x0+270+ART.s.t4.w+90;fl.push(bridge(la,xb-60,GY-690,.5,'pI',GY+4),...tower(la,pick(['t1','t0']),xb+60,GY+4));zone(x0-60,xb+60+410,{la,fl,st:x0+230})}
function saut(){ // une tour, puis le grand plongeon vers des toits plus bas
  const b=bld({sink:0});const la=[],x0=b.x1,W=rnd(400,470);const p=bridge(la,x0+W*.45,rnd(960,1020),.5,'pI',GY+130);b.la.push(...la);VO.push([x0-20,x0+W+40]);const c=bld({sink:pick([2,3]),gap:W,bare:1});c.fl.push(p)}
function city(){const v=mode=='title'||(mode=='pause'&&held=='title')?cam.x+VW/2:P.x;while(edge<v+2600)build();while(CH[0]&&CH[0].x1<v-2800){const m=CH.shift().x1+30;PL=PL.filter(p=>p.g||p.x1>m);DE=DE.filter(d=>d.x+d.w>m);VO=VO.filter(z=>z[1]>m)}}

let ac,out,noise,mus=0,step=0;
function audio(){
  if(ac){if(ac.state=='suspended')ac.resume();return}
  try{ac=new(window.AudioContext||webkitAudioContext)({latencyHint:'interactive'})}catch{return}
  out=ac.createGain();const c=ac.createDynamicsCompressor();out.connect(c).connect(ac.destination);vol();
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
}
const vol=()=>{if(out)out.gain.value=S.vol/100};
function tone(f,d,v,type='sine',to=f,at=0){if(!ac)return;const t=at||ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d)}
function hiss(d,v,f,q=1,type='bandpass',at=0,to=f){if(!ac)return;const t=at||ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type=type;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.4,d)}
const SFX={
  perfect(n){const k=1+Math.min(n,12)*.035;[1870,2790,4130,5480].forEach((f,i)=>tone(f*k,.55-i*.09,.17-i*.03,'sine',f*k*.995));tone(930*k,.1,.2,'square',700);hiss(.07,.8,5200,.6);tone(170,.16,.65,'sine',45)},
  block(){tone(620,.14,.2,'square',380);tone(1310,.16,.1);hiss(.08,.45,1700);tone(120,.1,.3,'sine',60)},
  hit(){hiss(.28,1,500,.6,'lowpass');tone(150,.35,.8,'sawtooth',32);hiss(.12,.4,3000)},
  glint(){tone(3300,.09,.07,'triangle',4400)},
  swing(){hiss(.13,.24,900,1.4,'bandpass',0,3200)},
  whiff(){hiss(.07,.08,2400)},
  crack(){tone(90,.7,.9,'sine',28);hiss(.5,.7,2600,.5,'bandpass',0,300);[520,783,1170].forEach(f=>tone(f,.9,.1,'triangle'))},
  sword(n){hiss(.11,.3,2100+n*700,.8,'bandpass',0,600);tone(240+n*70,.07,.08,'sawtooth',90)},
  slice(i=0){hiss(.12,.4,5200,.8,'bandpass',0,1400);tone(520*1.122**i,.14,.18,'triangle',780*1.122**i)},
  shot(){tone(300,.12,.1,'triangle',120);hiss(.06,.08,1500)},
  boom(b){hiss(.3,.55,1200,.5,'bandpass',0,120);tone(120,.3,.55,'sine',30)},
  jump(){hiss(.1,.16,700,.9,'bandpass',0,2200)},
  land(){tone(95,.08,.28,'sine',42);hiss(.05,.12,800)},
  roll(){hiss(.22,.26,500,.8,'bandpass',0,1900)},
  step(){hiss(.025,.06,1100+Math.random()*500)},
  exec(){hiss(.3,1,7000,.5,'bandpass',0,600);tone(75,1.1,1,'sine',24);[1400,2210,3390].forEach(f=>tone(f,1.4,.12))},
  pick(){tone(520,.08,.16,'square');tone(780,.13,.16,'square',780,ac?ac.currentTime+.08:0)}};

