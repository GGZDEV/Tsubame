/* ───── DESSIN DES PERSOS ───── A = matière éclairée, E = lumière pure */
const cA=document.createElement('canvas'),cE=document.createElement('canvas'),E=cE.getContext('2d'),cB=document.createElement('canvas'),B2=cB.getContext('2d'),cT=document.createElement('canvas'),HT=cT.getContext('2d'),cH=document.createElement('canvas'),HC=cH.getContext('2d'),HW2=176,HH2=150;cH.width=HW2;cH.height=HH2;let A=cA.getContext('2d'),AW=237,AH=134,HX=0,HY=0;const IM={};
const ox=()=>Math.floor(cam.x/PX),oy=()=>Math.floor(cam.y/PX);
const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x/PX)-ox(),Math.round(y/PX)-oy(),w,h)},rgb=(c=WAR,a=1)=>`rgba(${c.map(v=>v*255|0)},${a})`;
function limb(x0,y0,x1,y1,w,c,g=A){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/PX);for(let i=0;i<=n;i++)px(g,x0+(x1-x0)*i/n-(w-1)*PX/2,y0+(y1-y0)*i/n-(w-1)*PX/2,w,w,c)}
const AT=()=>ART.s.hero;
function pose(n,i,f,x,y,a=1,g=A){ // une image de l'animation, pieds en (x,y) ; renvoie la position de l'épaule
  const T=AT(),q=T.i[n],k=q[0]+((Math.floor(i)%q[1])+q[1])%q[1],im=IM[f<0?'hero<':'hero'];if(!im)return[x,y-56];const c=k%T.cols,r=Math.floor(k/T.cols),W2=T.w*T.cols;
  g.globalAlpha=a;g.drawImage(im,f<0?W2-(c+1)*T.w:c*T.w,r*T.h,T.w,T.h,Math.round(x/PX)-ox()-(f<0?T.w-Math.round(T.ox):Math.round(T.ox)),Math.round(y/PX)-oy()-Math.round(T.oy),T.w,T.h);g.globalAlpha=1;if(g==A&&a==1&&n=='fume')cig(T.mo[k],f,x,y);if(g==A){HD=[x+f*T.ha[k][0],y-T.ha[k][1]];if(a==1){const z=T.sa?.[k];P.sa=z?[x+f*z[0],y-z[1],x+f*z[2],y-z[3]]:null}}return[x+f*T.sh[k][0],y-T.sh[k][1]]}
