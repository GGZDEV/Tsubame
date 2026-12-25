/* ───── TES ANIMATIONS ───── barre de vie, compteur, combo, jauge de drop, étoiles filantes et explosion, dessinés pixel par pixel */
const UI={},UD={"sun": {"src": "@@IMG:sun.webp@@", "w": 128, "h": 128, "c": 9}};for(const n in UD)load(UD[n].src,i=>UI[n]=i);
const G57={0:'0E11131519110E',1:'040C040404040E',2:'0E11010E10101F',3:'1F01020601111E',4:'02060A121F0202',5:'1F101E0101111E',6:'0E10101E11110E',7:'1F010204080808',8:'0E11110E11110E',9:'0E11110F01010E','x':'00110A040A1100'};
const bits=c=>Array.from({length:7},(_,y)=>parseInt(G57[c].slice(y*2,y*2+2),16));
/* un chiffre, à l'échelle z, avec contour ; cols : une couleur par ligne de pixels */
const GC={};function glyph(c,z,cols,out){const id=c+z+cols+out;if(GC[id])return GC[id];const w=5*z+2,h=7*z+2,o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d'),B=bits(c),C=cols.split(',');for(const ps of[0,1])for(let y=0;y<7*z;y++)for(let x=0;x<5*z;x++)if(B[y/z|0]>>(4-(x/z|0))&1){if(ps){g.fillStyle=C[Math.min(C.length-1,y)];g.fillRect(x+1,y+1,1,1)}else{g.fillStyle=out;g.fillRect(x,y,3,3)}}return GC[id]=o}
const W7='#fff6db,#fff6db,#fff6db,#fff6db,#fff6db,#dbe9ff,#dbe9ff',W14=Array(11).fill('#ffffff').concat(['#fbf7d1','#fbf7d1','#fd2737']).join(),C14=Array(12).fill('#ffffff').concat(['#9effff','#33fefb']).join();
const cell=(g,n,k,x,y)=>{const d=UD[n];g.drawImage(UI[n],k%d.c*d.w,(k/d.c|0)*d.h,d.w,d.h,x,y,d.w,d.h)};
const U={hp:100,gh:100,ht:-9,sp:[],lk:'',rf:-9,sw:0,k:0};
function uiSize(){const d=devicePixelRatio||1,m=Math.min(innerWidth,innerHeight*1.78);U.z=Math.max(d>=1.75?2:1,Math.round(m*d/(TCH?620:560)))/d;U.b=Math.max(2,Math.round(m*d/(TCH?430:390)))/d;U.n=8;U.lk='';U.gt=0}
addEventListener('resize',uiSize);
const cvs=(id,w,h,z=U.z)=>{const c=$(id);if(c.width!=w||c.height!=h||c.z!=z){c.width=w;c.height=h;c.z=z;c.style.width=w*z+'px';c.style.height=h*z+'px'}const g=c.getContext('2d');g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;return g};
