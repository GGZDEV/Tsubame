/* ───── RÉGLAGES DU MOUVEMENT ───── */
const RUN=286,ACC=5700,AIRACC=3900,FRIC=4300,GR=1750,JUMP=590,JUMP2=530,COY=.1,BUF=.13,ROLL=.34,ROLLV=580;
const PERF=.14,REACH=66;   // fenêtre parfaite et portée du sabre
const S={par:3,vib:true,mus:80,zoom:100,shake:100,stop:100,vol:70,flash:true};const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm){S.shake=0;S.flash=false}
let bestN=-1,old=false;if(matchMedia('(pointer:coarse)').matches)S.zoom=130;let best=0;try{Object.assign(S,JSON.parse(localStorage.hautsReglages||'{}'));const q=JSON.parse(localStorage.tsubameRecord||'null');if(q){best=q.s*(q.v?1:10);bestN=q.n}old=+localStorage.hautsRecord2>0}catch{}
