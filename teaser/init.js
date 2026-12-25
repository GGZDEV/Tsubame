// horloge virtuelle : rien ne tourne en temps réel, tout avance image par image
{let q=SEED;Math.random=()=>{q=(q*16807)%2147483647;return(q-1)/2147483646}}
window.requestAnimationFrame=()=>0;window.VT=0;
const OC=window.OfflineAudioContext;window.AudioContext=function(){const oc=window.OCX=new OC(2,44100*47,44100);return new Proxy(oc,{get(t,k){if(k=='currentTime')return window.VT;if(k=='state')return 'running';if(k=='outputLatency'||k=='baseLatency')return 0;if(k=='resume')return()=>Promise.resolve();const v=t[k];return typeof v=='function'?v.bind(t):v},set(t,k,v){t[k]=v;return true}})};
try{localStorage.tsubameRecord=JSON.stringify({s:1,n:0,v:2});localStorage.hautsReglages=JSON.stringify({par:3,vol:85,mus:72})}catch{}
