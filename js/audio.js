// Alles live gemaakt met Web Audio: één melodie die van stampende electro naar hardcore groeit, en mompelende Westlanders.
let A,out,bus,lp,rev,drive,noise,stem,step=0,nextT=0,mode='plein',E=0,muted=false;
const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11},hz=s=>{let n=N[s[0]],i=1;if(s[1]=='#'){n++;i=2}return 440*2**((n-9)/12+(+s[i]-4))};
const MEL=('A4 . C5 E5 . D5 C5 B4 C5 . A4 . E4 . . . F4 A4 C5 . D5 C5 A4 . G4 . E5 . D5 C5 . . '+
 'D5 . F5 D5 . C5 B4 A4 C5 B4 A4 . E5 . . . G#4 . B4 . D5 . C5 B4 A4 . . . E4 . G#4 .').split(' ').map(n=>n=='.'?0:hz(n));
const CH=[['A2','C4','E4'],['A2','C4','E4'],['F2','A3','C4'],['C3','G3','E4'],['D3','F3','A3'],['A2','C4','E4'],['E2','G#3','B3'],['A2','C4','E4']].map(c=>c.map(hz));
// lead, extra energie, minimum, hoe dof het klinkt (Hz)
const M={plein:{l:'orgel'},kas:{l:'pluk',cut:2600},veiling:{l:'orgel',add:.05},droog:{l:'orgel',cut:1500},hotel:{l:'pluk',cut:2200},toren:{l:'orgel',cut:1100},super:{l:'muzak',cut:5200},keet:{l:'hoover',add:.15,min:.45,cut:3200},
 teejater:{l:'hoover',min:.8},ranch:{l:'twang'},raket:{l:'hoover',min:1},kamer:{l:'piano',rust:1,bpm:60},alien:{l:'zaag',bpm:92,vast:.35},eind:{l:'orgel',bpm:126,vast:.3},stil:{rust:1,bpm:60}};
export function start(){
 if(A){A.resume();return}
 A=new(window.AudioContext||window.webkitAudioContext)();
 const comp=A.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=8;comp.release.value=.12;
 out=A.createGain();out.gain.value=muted?0:.5;out.connect(comp);comp.connect(A.destination);
 bus=A.createGain();lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=16000;bus.connect(lp);lp.connect(out);
 rev=A.createConvolver();const L=A.sampleRate*1.8,b=A.createBuffer(2,L,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L)**3}
 rev.buffer=b;const rg=A.createGain();rg.gain.value=.2;rev.connect(rg);rg.connect(bus);
 drive=A.createWaveShaper();const k=new Float32Array(1024);for(let i=0;i<1024;i++)k[i]=Math.tanh((i/512-1)*8);drive.curve=k;const dg=A.createGain();dg.gain.value=.34;drive.connect(dg);dg.connect(bus);
 noise=A.createBuffer(1,A.sampleRate*.6,A.sampleRate);const nd=noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 stem=A.createGain();stem.gain.value=1.5;const sl=A.createBiquadFilter();sl.type='lowpass';sl.frequency.value=2100;stem.connect(sl);sl.connect(out);
 nextT=A.currentTime+.1;setInterval(tick,60);document.addEventListener('visibilitychange',()=>document.hidden?A.suspend():gepauzeerd||A.resume());
}
// e = hoe ver je bent, 0 tot 1
export const music=(m,e)=>{if(e!==undefined)E=e;if(m!==mode){mode=m;step=step>>4<<4;if(M[m]?.rust)step=0}if(lp)lp.frequency.setTargetAtTime(M[mode]?.cut||16000,A.currentTime,.25)};
let gepauzeerd=0;export function pauze(p){gepauzeerd=p;if(A)p?A.suspend():A.resume()}
export function mute(){muted=!muted;if(out)out.gain.setTargetAtTime(muted?0:.5,A.currentTime,.05);return muted}
function osc(type,f,t,d,g,dest,det=0,atk=.008){const o=A.createOscillator(),e=A.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+atk);e.gain.setValueAtTime(g,t+Math.max(atk,d*.7));e.gain.linearRampToValueAtTime(.0001,t+d);o.connect(e);e.connect(dest);o.start(t);o.stop(t+d+.02);return o}
function pluck(type,f,t,d,g,dest,det=0){const o=A.createOscillator(),e=A.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(e);e.connect(dest);o.start(t);o.stop(t+d);return o}
function nz(t,d,g,hp,dest=bus,q=0){const s=A.createBufferSource(),e=A.createGain(),f=A.createBiquadFilter();s.buffer=noise;f.type=q?'bandpass':'highpass';f.frequency.value=hp;if(q)f.Q.value=q;e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(e);e.connect(dest);s.start(t,Math.random()*.05);s.stop(t+d)}
function kick(t,e){const h=e>.6,o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(170+e*140,t);o.frequency.exponentialRampToValueAtTime(47,t+.07+e*.03);const d=.2+e*.08;g.gain.setValueAtTime(h?.5+e*.8:.95,t);g.gain.exponentialRampToValueAtTime(.01,t+d);o.connect(g);g.connect(h?drive:bus);if(h){const c=A.createGain();c.gain.value=.4;g.connect(c);c.connect(bus)}o.start(t);o.stop(t+d);nz(t,.012,.25,2500)}
function acid(f,t,d,e,acc){const o=A.createOscillator(),q=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o.frequency.value=f;q.type='lowpass';q.Q.value=9+e*9;const c=350+e*2300+(acc?900:0);q.frequency.setValueAtTime(c,t);q.frequency.exponentialRampToValueAtTime(160,t+d*1.6);g.gain.setValueAtTime(.17+e*.05,t);g.gain.linearRampToValueAtTime(.0001,t+d*1.5);o.connect(q);q.connect(g);g.connect(bus);o.start(t);o.stop(t+d*1.6)}
function lead(k,f,t,d,e){
 if(k=='orgel'){const w=4+e*22;osc('square',f*2,t,d*.7,.03,bus,(Math.random()-.5)*w);osc('triangle',f*2,t,d*.8,.1,bus,w*.5);osc('sine',f*4,t,d*.6,.03,bus);osc('triangle',f,t,d,.06,rev,-w*.5);if(e>.4)osc('sawtooth',f,t,d*.6,.022+e*.03,bus,9)}
 if(k=='pluk')pluck('sawtooth',f,t,.22,.09,bus),pluck('triangle',f*2,t,.4,.1,rev);
 if(k=='muzak')osc('sine',f*2,t,d,.13,bus),pluck('triangle',f*4,t,.3,.05,rev);
 if(k=='hoover')for(const x of[-26,0,22])osc('sawtooth',f*(x?1:2),t,d*.9,.05,bus,x);
 // dikke hardcore-synth voor het laatste stuk op het plein: vijf zagen, een octaaf eronder, door de vervorming
 if(k=='beuk'){const g=A.createGain();g.gain.value=.3+Math.min(1,(e-.7)/.3)*.25;g.connect(drive);for(const x of[-34,-15,0,17,36])osc('sawtooth',f*2,t,d*.95,.1,g,x,.004);osc('square',f,t,d*.9,.13,g,0,.004);for(const x of[-24,21])osc('sawtooth',f*2,t,d*.95,.045,bus,x,.004);osc('sawtooth',f*4,t,d*.5,.016,bus,8,.004)}
 if(k=='twang')pluck('sawtooth',f,t,.32,.12,bus),pluck('square',f/2,t,.3,.05,rev);
 if(k=='piano')pluck('triangle',f,t,2.2,.24,bus),pluck('sine',f*2,t,1.4,.07,rev);
 if(k=='zaag'){const o=osc('sine',f*2,t,d*1.5,.13,bus,0,.09);osc('sine',f*2,t,d*1.5,.16,rev,6,.09);const l=A.createOscillator(),g=A.createGain();l.frequency.value=6.5;g.gain.value=f*.05;l.connect(g);g.connect(o.frequency);l.start(t);l.stop(t+d*1.5)}
}
let en=0;
function tick(){
 if(A.state!='running')return;if(nextT<A.currentTime-.3)nextT=A.currentTime+.05;
 while(nextT<A.currentTime+.2){
  const m=M[mode]||M.plein,wil=m.vast??Math.min(1,Math.max(m.min||0,E+(m.add||0)));en+=(wil-en)*.06;const e=en;
  // 1 stap = een zestiende; 124 bpm bij de start, 190 op het hoogtepunt
  const bpm=m.bpm||124+e*54+Math.max(0,e-.7)*40,d=15/bpm,s=step%128,i=s>>1,q=s%16,ch=CH[s>>4],t=nextT,sw=s%2?d*.12*(1-e):0;
  if(!(s%2)&&m.l){const f=MEL[i];if(f){let len=1;while(len<4&&!MEL[(i+len)%64])len++;const op=mode!='plein'||e>.12||(step>>7)%2||step<256;if(op){const vol=mode=='plein'&&e>.7;if(vol)lead('beuk',f,t,d*2*len*.95,e);if(!vol||(step>>6)%2==0)lead(m.l,f,t,d*2*len*.92,vol?.5:e)}}}
  if(!m.rust){
   const pauze=e>.3&&(step>>4)%16==15; // korte break met roffel
   if(q%4==0&&!(pauze&&q>7))kick(t,e);if(e>.9&&q==14)kick(t,e);
   if(q%4==2)nz(t,.06,.13+e*.07,7500);if(e>.18&&q%2)nz(t+sw,.03,.05+e*.05,9500);
   if(q%8==4){nz(t,.13,.2+e*.14,1500);if(e>.5)nz(t+.012,.1,.14,2200)}
   if(pauze)nz(t,.05,.08+q*.018,1300);
   if(q%4!=0||e>.6){const pat=[0,1,1,2,0,1,3,1,0,2,1,1,0,1,3,2][q];if(e<.25?q%4==2:pat)acid(ch[0]*(pat==3?2:pat==2&&e>.4?1.5:1),t+sw,d,e,pat>1)}
   if((q==3||q==6||q==11||q==14)&&(step>>7)%2==0)for(const c of ch.slice(1))osc('sawtooth',c*(e>.5?2:1),t,d*.8,.018+e*.016,bus,(Math.random()-.5)*14);
   if(e>.7&&q%4==0)nz(t,.09,.08,5000);
  }
  nextT+=d;step++;
 }
}
/* binnensmonds Westlands: vooral klinkers, en alleen de harde medeklinkers komen erdoor */
const V={a:[760,1180],o:[470,820],u:[340,980],e:[530,1650],i:[330,1950],y:[330,1900],A:[850,1250]};
const vrouw=/Riek|Bep|Neel|Ans|Moeder|Meisje|Vrouw/,laag=/Tet|Teun|Schraper|Arie|Uitsmijter|Koornicht/;
export function mompel(wie,tekst){
 if(!A||A.state!='running'||!wie||muted)return()=>{};let h=7;for(const c of wie)h=(h*31+c.charCodeAt(0))%997;
 const al=/Kweker|deur/.test(wie),jong=/Jordy|Jij|Rinus/.test(wie),f0=(al?70:vrouw.test(wie)?185:laag.test(wie)?82:jong?128:105)*(1+(h%21-10)/90),g=A.createGain();g.gain.value=.9;g.connect(stem);
 const o=A.createOscillator(),o2=A.createOscillator(),a=A.createGain(),mix=A.createGain(),F=[0,1].map(i=>{const b=A.createBiquadFilter();b.type='bandpass';b.Q.value=i?7:5;const v=A.createGain();v.gain.value=i?.55:1.3;b.connect(v);v.connect(g);return b}),dof=A.createBiquadFilter();dof.type='lowpass';dof.frequency.value=420;const dg=A.createGain();dg.gain.value=.5;
 o.type='sawtooth';o2.type='square';o2.detune.value=-9;mix.gain.value=.5;o.connect(a);o2.connect(mix);mix.connect(a);for(const f of F)a.connect(f);a.connect(dof);dof.connect(dg);dg.connect(g);a.gain.value=0;
 let t=A.currentTime+.03;const t0=t,max=Math.min(3.4,.5+tekst.length*.034),w=tekst.toLowerCase().replace(/[^a-z ?!.]/g,'').replace(/aa|ei|ij/g,'A').replace(/oe|uu/g,'u').replace(/ee|eu/g,'e').replace(/oo|ou|au/g,'o').replace(/ie/g,'i');let n=0;const tot=w.length;
 for(const c of w){if(t-t0>max)break;n++;
  if(V[c]){const v=V[c],l=(c=='A'?.15:.085)*(.85+Math.random()*.5),p=f0*(1.12-.22*n/tot+(Math.random()-.5)*.16);o.frequency.setTargetAtTime(p,t,.02);o2.frequency.setTargetAtTime(p,t,.02);F[0].frequency.setTargetAtTime(v[0],t,.018);F[1].frequency.setTargetAtTime(v[1],t,.018);
   if(c=='A'||c=='o')F[1].frequency.setTargetAtTime(c=='A'?1700:700,t+l*.5,.03); // de lange, platte uithaal
   a.gain.setTargetAtTime(.34,t,.012);t+=l}
  else if('kpt'.includes(c)){a.gain.setTargetAtTime(0,t,.006);nz(t+.022,.028,.5,c=='k'?1500:c=='t'?2600:700,g,1.4);t+=.052}
  else if('gx'.includes(c)||c=='c'){a.gain.setTargetAtTime(.03,t,.008);nz(t,.085,.42,1150,g,2.2);t+=.07}
  else if('bd'.includes(c)){a.gain.setTargetAtTime(.05,t,.006);t+=.026}
  else if(c==' '){if(Math.random()<.3){a.gain.setTargetAtTime(0,t,.02);t+=.05}}
  else if('.!?'.includes(c)){a.gain.setTargetAtTime(0,t,.03);t+=.13;if(c=='?')o.frequency.setTargetAtTime(f0*1.35,t-.13,.04)}
  else{a.gain.setTargetAtTime(.13,t,.012);t+=.014}} // de rest wordt ingeslikt
 a.gain.setTargetAtTime(0,t,.03);o.start(t0);o2.start(t0);o.stop(t+.25);o2.stop(t+.25);
 if(bus){bus.gain.cancelScheduledValues(t0);bus.gain.setTargetAtTime(.62,t0,.05);bus.gain.setTargetAtTime(1,t,.2)}
 return()=>{const n=A.currentTime;g.gain.setTargetAtTime(0,n,.025);bus.gain.cancelScheduledValues(n);bus.gain.setTargetAtTime(1,n,.12);try{o.stop(n+.15);o2.stop(n+.15)}catch{}}
}
export function sfx(k,v){
 if(!A)return;const t=A.currentTime;
 if(k=='tik')pluck('triangle',520,t,.05,.09,out);
 if(k=='stap')nz(t,.05,.05,900,out);
 if(k=='pluk')pluck('sine',300,t,.1,.4,out).frequency.exponentialRampToValueAtTime(900,t+.09);
 if(k=='fout'){osc('sawtooth',120,t,.3,.2,out);osc('sawtooth',113,t,.3,.2,out)}
 if(k=='goed')[0,4,7,12].forEach((s,i)=>osc('triangle',440*2**(s/12),t+i*.09,.22,.2,out));
 if(k=='stempel'){kick(t,.9);nz(t,.1,.4,400,out)}
 if(k=='klok')for(const[r,g]of[[1,.4],[2.4,.2],[3.8,.1],[.5,.3]])pluck('sine',196*r,t,3,g,rev),pluck('sine',196*r,t,2.4,g*.4,out);
 if(k=='toets')lead('orgel',[MEL[0],MEL[2],MEL[3],MEL[19]*1.5][v],t,.32,0),osc('triangle',[MEL[0],MEL[2],MEL[3],MEL[19]*1.5][v]*2,t,.3,.2,out);
 if(k=='raket'){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;s.loop=true;f.frequency.setValueAtTime(90,t);f.frequency.exponentialRampToValueAtTime(1800,t+5);g.gain.setValueAtTime(.01,t);g.gain.linearRampToValueAtTime(.7,t+1.5);g.gain.linearRampToValueAtTime(.001,t+9);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+9)}
 if(k=='alien')for(let i=0;i<6;i++)osc('sine',300+Math.random()*900,t+i*.07,.1,.1,rev,0,.02);
}
export const debug=()=>({ctx:A,out,state:A?.state,step,mode,E,en});
