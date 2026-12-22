// Eigen muziek, live gemaakt met Web Audio: één melodie, van braaf draaiorgel naar hardcore.
let A,out,rev,drive,noise,timer,step=0,nextT=0,mode='plein',level=0,muted=false;
const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11},hz=s=>{let n=N[s[0]];let i=1;if(s[1]=='#'){n++;i=2}return 440*2**((n-9)/12+(+s[i]-4))};
const MEL=('A4 . C5 E5 . D5 C5 B4 C5 . A4 . E4 . . . F4 A4 C5 . D5 C5 A4 . G4 . E5 . D5 C5 . . '+
 'D5 . F5 D5 . C5 B4 A4 C5 B4 A4 . E5 . . . G#4 . B4 . D5 . C5 B4 A4 . . . E4 . G#4 .').split(' ').map(n=>n=='.'?0:hz(n));
const CH=[['A2','C4','E4'],['A2','C4','E4'],['F2','A3','C4'],['C3','G3','E4'],['D3','F3','A3'],['A2','C4','E4'],['E2','G#3','B3'],['A2','C4','E4']].map(c=>c.map(hz));
// lead, bas, drums(0-3), bpm, valsheid
const M={
 plein:{l:'orgel',b:'orgel',bpm:100},kas:{l:'orgel',b:'brom',bpm:66,half:1},veiling:{l:'orgel',b:'orgel',bpm:140,d:1},droog:{l:'orgel',b:'orgel',bpm:124,d:1},
 super:{l:'muzak',b:'muzak',bpm:112},teejater:{l:'hoover',b:'raw',bpm:174,d:3},ranch:{l:'twang',b:'twang',bpm:132,d:1},raket:{l:'hoover',b:'raw',bpm:186,d:3},
 kamer:{l:'piano',b:'',bpm:60},alien:{l:'zaag',b:'brom',bpm:84,d:1},eind:{l:'orgel',b:'orgel',bpm:78},stil:{l:'',b:'',bpm:60}};
export function start(){
 if(A){A.resume();return}
 A=new(window.AudioContext||window.webkitAudioContext)();
 const comp=A.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=6;
 out=A.createGain();out.gain.value=muted?0:.5;out.connect(comp);comp.connect(A.destination);
 rev=A.createConvolver();const L=A.sampleRate*2,b=A.createBuffer(2,L,A.sampleRate);
 for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L)**3}
 rev.buffer=b;const rg=A.createGain();rg.gain.value=.22;rev.connect(rg);rg.connect(out);
 drive=A.createWaveShaper();const k=new Float32Array(1024);for(let i=0;i<1024;i++)k[i]=Math.tanh((i/512-1)*9);drive.curve=k;
 const dg=A.createGain();dg.gain.value=.32;drive.connect(dg);dg.connect(out);
 noise=A.createBuffer(1,A.sampleRate*.5,A.sampleRate);const nd=noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 nextT=A.currentTime+.1;timer=setInterval(tick,60);
 document.addEventListener('visibilitychange',()=>document.hidden?A.suspend():A.resume());
}
export const music=(m,lv)=>{if(lv!==undefined)level=lv;if(m!==mode){mode=m;step=0}};
export function mute(){muted=!muted;if(out)out.gain.setTargetAtTime(muted?0:.5,A.currentTime,.05);return muted}
function osc(type,f,t,d,g,dest,det=0,atk=.012){
 const o=A.createOscillator(),e=A.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;
 e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+atk);e.gain.setValueAtTime(g,t+d*.7);e.gain.linearRampToValueAtTime(.0001,t+d);
 o.connect(e);e.connect(dest);o.start(t);o.stop(t+d+.02);return o;
}
function pluck(type,f,t,d,g,dest,det=0){const o=A.createOscillator(),e=A.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;
 e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(e);e.connect(dest);o.start(t);o.stop(t+d);return o}
function nz(t,d,g,hp){const s=A.createBufferSource(),e=A.createGain(),f=A.createBiquadFilter();s.buffer=noise;f.type='highpass';f.frequency.value=hp;
 e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(e);e.connect(out);s.start(t);s.stop(t+d)}
function kick(t,h){const o=A.createOscillator(),e=A.createGain();o.frequency.setValueAtTime(h>1?260:150,t);o.frequency.exponentialRampToValueAtTime(h>1?48:45,t+.09);
 const d=h>1?.24:.2;e.gain.setValueAtTime(h>2?1.3:h>1?.7:.5,t);e.gain.exponentialRampToValueAtTime(.01,t+d);o.connect(e);e.connect(h>1?drive:out);o.start(t);o.stop(t+d)}
function lead(k,f,t,d,rot){
 if(k=='orgel'){const w=()=> (Math.random()-.5)*rot*2;osc('square',f*2,t,d,.028,out,w());osc('triangle',f*2,t,d,.11,out,w()+rot);osc('sine',f*4,t,d,.045,out,w());osc('triangle',f,t,d,.05,rev,-rot)}
 if(k=='muzak')osc('sine',f*2,t,d*1.4,.12,out),osc('triangle',f,t,d,.05,rev);
 if(k=='hoover')for(const x of[-28,0,24])osc('sawtooth',f*(x?1:2),t,d,.05,out,x);
 if(k=='twang')pluck('sawtooth',f,t,.35,.13,out),pluck('square',f/2,t,.3,.05,rev);
 if(k=='piano')pluck('triangle',f,t,2.2,.22,out),pluck('sine',f*2,t,1.4,.07,rev);
 if(k=='zaag'){const o=osc('sine',f*2,t,d*1.5,.13,out,0,.09);osc('sine',f*2,t,d*1.5,.16,rev,6,.09);const l=A.createOscillator(),g=A.createGain();l.frequency.value=6.5;g.gain.value=f*.05;l.connect(g);g.connect(o.frequency);l.start(t);l.stop(t+d*1.5)}
}
function tick(){
 if(A.state!='running')return;
 if(nextT<A.currentTime-.3)nextT=A.currentTime+.05;
 while(nextT<A.currentTime+.2){
  const m=M[mode],pl=mode=='plein',bpm=m.bpm+(pl?level*22:0),d8=30/bpm,i=step%64,ch=CH[i>>3],t=nextT;
  const dr=pl?[0,1,2,3][level]:m.d||0,rot=pl?4+level*11:mode=='eind'?30:mode=='droog'?16:6;
  const f=MEL[i];let len=1;while(len<4&&!MEL[(i+len)%64])len++;
  if(f&&m.l)lead(pl&&level==3&&(step>>5)%2?'hoover':m.l,f,t,d8*len*.92,rot);
  if(m.b=='orgel'){if(i%4==0)osc('triangle',ch[0],t,d8*.9,.22,out,rot);else if(i%2==0||i%4==3&&level>1)for(const c of[ch[1],ch[2]])osc('square',c,t,d8*.45,.026,out,-rot)}
  if(m.b=='brom'&&i%8==0)for(const c of ch)osc('triangle',c/(c>200?2:1),t,d8*8,.07,out,3,.3);
  if(m.b=='muzak'&&i%2==0)osc('sine',i%4?ch[2]:ch[0],t,d8,.12,out);
  if(m.b=='twang')pluck('triangle',i%2?ch[1]:ch[0]*(i%4?1.5:1),t,.18,.2,out);
  if(m.b=='raw'&&i%2)osc('sawtooth',ch[0],t,d8*.8,.12,out);
  if(dr){if(i%2==0&&(dr>1||i%4==0))kick(t,dr);if(i%2)nz(t,.05,dr>2?.16:.07,7000);if(dr>2&&i%4==2)nz(t,.12,.2,1500);if(dr==1&&i%4==2)nz(t,.09,.09,2500);
   if(dr>2&&i%16>13)kick(t+d8/2,3)}
  nextT+=d8;step++;
 }
}
export function sfx(k,v){
 if(!A)return;const t=A.currentTime;
 if(k=='tik')pluck('triangle',520,t,.06,.12,out);
 if(k=='stap')nz(t,.05,.035,900);
 if(k=='pluk'){pluck('sine',300,t,.1,.4,out).frequency.exponentialRampToValueAtTime(900,t+.09)}
 if(k=='fout'){osc('sawtooth',120,t,.3,.2,out);osc('sawtooth',113,t,.3,.2,out)}
 if(k=='goed')[0,4,7,12].forEach((s,i)=>osc('triangle',440*2**(s/12),t+i*.09,.22,.18,out));
 if(k=='stempel'){kick(t,2);nz(t,.1,.4,400)}
 if(k=='klok')for(const[r,g]of[[1,.4],[2.4,.2],[3.8,.1],[.5,.3]])pluck('sine',196*r,t,3,g,rev),pluck('sine',196*r,t,2.4,g*.4,out);
 if(k=='toets')lead('orgel',[MEL[0],MEL[2],MEL[3],MEL[19]*1.5][v],t,.32,8);
 if(k=='raket'){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;s.loop=true;f.frequency.setValueAtTime(90,t);f.frequency.exponentialRampToValueAtTime(1800,t+5);
  g.gain.setValueAtTime(.01,t);g.gain.linearRampToValueAtTime(.7,t+1.5);g.gain.linearRampToValueAtTime(.001,t+9);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+9)}
 if(k=='alien')for(let i=0;i<6;i++)osc('sine',300+Math.random()*900,t+i*.07,.1,.1,rev,0,.02);
}
export const debug=()=>({state:A?.state,step,mode,level});
