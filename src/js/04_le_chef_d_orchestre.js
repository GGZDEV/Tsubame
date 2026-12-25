/* ───── le chef d'orchestre ───── la même horloge pour la musique, les ennemis et la lumière */
const live=()=>auto&&ac&&ac.state=='running',mNow=()=>live()?ac.currentTime:DJ.simT,lagS=()=>live()?ac.outputLatency||ac.baseLatency||0:0;
const gpos=()=>DJ.p0+(mNow()-DJ.t0-lagS())/DJ.s16; // position en doubles-croches, telle qu'on l'entend
const retime=(n,s)=>{const t=mNow()+(n-gpos())*DJ.s16;DJ.p0=n;DJ.t0=t-lagS();DJ.s16=s};
const onBeat=()=>{const n0=Math.round(DJ.pos);if(Math.abs(DJ.pos-n0)*DJ.s16<.075&&lead(n0))return true;const p=DJ.pos/4,q=Math.abs(p-Math.round(p))*4*DJ.s16;return q<.075};
const inRun=()=>mode=='run';
