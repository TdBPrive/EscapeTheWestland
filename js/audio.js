// Alles live gemaakt met Web Audio: één melodie die van stampende electro naar hardcore groeit, en mompelende Westlanders.
let A,out,bus,mz,omg,lp,rev,drive,noise,stem,step=0,nextT=0,mode='plein',E=0,muted=false,herrieuit=false;try{muted=localStorage.getItem('westland-stil')=='1';herrieuit=localStorage.getItem('westland-herrie')=='0'}catch{}
const onthou=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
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
 bus=A.createGain();lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=16000;bus.connect(lp);mz=A.createGain();mz.gain.value=herrieuit?0:1;lp.connect(mz);mz.connect(out);omg=A.createGain();omg.gain.value=herrieuit?3.4:2.1;omg.connect(out);
 rev=A.createConvolver();const L=A.sampleRate*1.8,b=A.createBuffer(2,L,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L)**3}
 rev.buffer=b;const rg=A.createGain();rg.gain.value=.2;rev.connect(rg);rg.connect(bus);
 drive=A.createWaveShaper();const k=new Float32Array(1024);for(let i=0;i<1024;i++)k[i]=Math.tanh((i/512-1)*8);drive.curve=k;const dg=A.createGain();dg.gain.value=.34;drive.connect(dg);dg.connect(bus);
 noise=A.createBuffer(1,A.sampleRate*.6,A.sampleRate);const nd=noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 stem=A.createGain();stem.gain.value=1.5;const sl=A.createBiquadFilter();sl.type='lowpass';sl.frequency.value=2100;stem.connect(sl);sl.connect(out);
 nextT=A.currentTime+.1;setInterval(tick,60);setInterval(leven,200);weer();document.addEventListener('visibilitychange',()=>document.hidden?A.suspend():gepauzeerd||A.resume());
}
// e = hoe ver je bent, 0 tot 1
export const music=(m,e)=>{if(e!==undefined)E=e;if(m!==mode){mode=m;step=step>>4<<4;if(M[m]?.rust)step=0}if(lp)lp.frequency.setTargetAtTime(M[mode]?.cut||16000,A.currentTime,.25)};
let gepauzeerd=0;export function pauze(p){gepauzeerd=p;if(A)p?A.suspend():A.resume()}
// de teringherrie apart uit: dan blijven stemmen en omgeving over
export const staat=()=>({herrie:!herrieuit,geluid:!muted});
export function herrie(){herrieuit=!herrieuit;onthou('westland-herrie',herrieuit?'0':'1');if(A){mz.gain.setTargetAtTime(herrieuit?0:1,A.currentTime,.08);omg.gain.setTargetAtTime(herrieuit?3.4:2.1,A.currentTime,.3)}return herrieuit}
export function mute(){muted=!muted;onthou('westland-stil',muted?'1':'0');if(out)out.gain.setTargetAtTime(muted?0:.5,A.currentTime,.05);return muted}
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
/* de omgeving: per plek een ondertoon en losse geluiden, elk van een andere kant */
const R=(a,b)=>a+Math.random()*(b-a),hier=(g,p=R(-.9,.9))=>{const v=A.createGain();v.gain.value=g;const s=A.createStereoPanner?.();if(s){s.pan.value=p;v.connect(s);s.connect(omg)}else v.connect(omg);return v};
const glij=(type,L,t,g,dest)=>{const o=A.createOscillator(),e=A.createGain();o.type=type;o.frequency.setValueAtTime(L[0][1],t);for(const[k,f]of L.slice(1))o.frequency.linearRampToValueAtTime(f,t+k);const d=L.at(-1)[0];e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+Math.min(.04,d*.25));e.gain.setValueAtTime(g,t+d*.65);e.gain.linearRampToValueAtTime(0,t+d);o.connect(e);e.connect(dest);o.start(t);o.stop(t+d+.02);return o};
const band=(f,q,dest,type='bandpass')=>{const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(dest);return b};
const lang=(t,d,L,q,g,dest)=>{const s=A.createBufferSource(),f=A.createBiquadFilter(),e=A.createGain();s.buffer=noise;s.loop=true;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(L[0],t);f.frequency.linearRampToValueAtTime(L[1],t+d);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+d*.4);e.gain.linearRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(e);e.connect(dest);s.start(t,Math.random()*.3);s.stop(t+d)};
const G={
 duif:t=>{const h=band(700,1,hier(.35),'lowpass'),f=R(380,460);for(const[k,d,m]of[[0,.18,1],[.24,.5,1.12],[.82,.28,.95]])glij('triangle',[[0,f*m*.94],[d*.4,f*m],[d,f*m*.9]],t+k,.5,h)},
 meeuw:t=>{const h=band(2100,1.2,hier(.2)),n=2+Math.random()*4|0;for(let i=0;i<n;i++)glij('sawtooth',[[0,R(1150,1300)],[.08,1650],[.34,1050]],t+i*.4,.5,h)},
 mus:t=>{const h=hier(.1);for(let i=0;i<R(3,9);i++){const f=R(3200,4600);glij('sine',[[0,f],[.03,f*1.25],[.07,f*.85]],t+i*R(.1,.16),.5,h)}},
 kraai:t=>{const h=band(1300,2,hier(.28));for(let i=0;i<R(2,4);i++)glij('sawtooth',[[0,520],[.1,600],[.26,430]],t+i*.42,.7,h)},
 hond:t=>{const h=band(700,1.4,hier(.4));for(let i=0;i<R(2,5);i++){const k=t+i*R(.28,.5);glij('sawtooth',[[0,260],[.04,420],[.13,190]],k,.7,h);nz(k,.08,.3,900,h,1)}},
 fietsbel:t=>{const h=hier(.14);for(let i=0;i<9;i++)pluck('sine',i%2?2350:2210,t+i*.055,.5,.35,h)},
 brommer:t=>{const s=A.createStereoPanner?.(),v=A.createGain();v.gain.value=.13;if(s){v.connect(s);s.connect(omg);const k=Math.random()<.5?-1:1;s.pan.setValueAtTime(-k,t);s.pan.linearRampToValueAtTime(k,t+4)}else v.connect(omg);const h=band(900,.8,v,'lowpass');for(const m of[1,2.02])glij('sawtooth',[[0,96*m],[1.7,132*m],[2.4,118*m],[4,84*m]],t,.5,h)},
 busje:t=>{const h=band(260,.7,hier(.45),'lowpass');glij('sawtooth',[[0,46],[1.5,62],[3.6,42]],t,.7,h);lang(t,3.8,[200,420],.8,.3,h)},
 achteruit:t=>{const h=hier(.05);for(let i=0;i<5;i++)osc('square',1080,t+i*.9,.42,.4,h)},
 kerkklok:t=>{const h=hier(.24,-.4),n=1+Math.random()*3|0;for(let i=0;i<n;i++)for(const[r,g]of[[1,.4],[2.4,.2],[3.8,.08],[.5,.25]])pluck('sine',185*r,t+i*1.7,3.2,g,h)},
 rinkel:t=>{const h=hier(.13);for(let i=0;i<R(2,6);i++)pluck('triangle',R(1900,3600),t+i*R(.05,.13),.16,.5,h)},
 rol:t=>{const h=hier(.12);for(let i=0;i<9;i++)pluck('triangle',R(1500,1750),t+i*(.09+i*.012),.07,.4,h)},
 blaadje:t=>lang(t,R(.6,1.4),[2600,4200],.8,.12,hier(.5)),
 vlaag:t=>lang(t,R(2.5,5),[280,620],.9,.3,hier(.6)),
 roep:t=>praatje(t,hier(.42),R(95,150),R(.5,.9),1.25),
 geklets:t=>{const h=band(1500,.6,hier(.3),'lowpass');praatje(t,h,R(90,130),R(1.1,2.4));praatje(t+R(.7,1.8),h,R(160,215),R(.9,2))},
 lach:t=>{const h=band(1100,1,hier(.3)),f=R(130,220);for(let i=0;i<R(4,8);i++)glij('sawtooth',[[0,f*1.3],[.09,f*.95]],t+i*.15,.6,h)},
 kuch:t=>{const h=hier(.24);for(let i=0;i<2;i++){nz(t+i*.3,.13,.7,700,h,1.1);glij('sawtooth',[[0,170],[.1,110]],t+i*.3,.12,h)}},
 snurk:t=>{const h=band(420,1.3,hier(.5));glij('sawtooth',[[0,62],[.9,84]],t,.5,h);lang(t,1,[300,700],2,.4,h);lang(t+1.4,1.1,[900,500],1,.13,h)},
 zoem:t=>{const h=hier(.05);glij('sawtooth',[[0,215],[.6,240],[1.3,205],[2.2,232],[2.9,190]],t,.6,h)},
 druppel:t=>{const h=hier(.2);glij('sine',[[0,900],[.05,1500]],t,.5,h)},
 sis:t=>lang(t,R(1.2,2.6),[5200,6800],.7,.1,hier(.6)),
 raampje:t=>{const h=hier(.1);for(let i=0;i<14;i++)pluck('square',R(180,240),t+i*.09,.03,.3,h);glij('triangle',[[0,500],[.5,720]],t+1.3,.2,h)},
 karretje:t=>{const h=hier(.13);for(let i=0;i<16;i++)nz(t+i*.12,.05,.3,1700+i%2*600,h,2);glij('sine',[[0,1900],[.5,2100],[1.4,1850]],t+.3,.12,h)},
 hamer:t=>{const h=hier(.2);for(let i=0;i<3;i++){pluck('sine',240,t+i*.55,.12,.7,h);nz(t+i*.55,.04,.5,1400,h,1)}},
 bod:t=>{const h=band(1700,1,hier(.35));for(let i=0;i<3;i++)praatje(t+i*.42,h,150,.32,1.4)},
 piep:t=>{const h=hier(.07);for(let i=0;i<R(1,5);i++)osc('square',1480,t+i*R(.4,.6),.09,.4,h)},
 omroep:t=>{const h=band(1500,1.6,hier(.4,0));osc('triangle',660,t,.3,.3,h);osc('triangle',523,t+.3,.45,.3,h);praatje(t+.9,h,170,1.9)},
 kopje:t=>{const h=hier(.14);pluck('triangle',2700,t,.18,.5,h);pluck('triangle',3300,t+.12,.14,.4,h);if(Math.random()<.5)for(let i=0;i<7;i++)pluck('triangle',2900+i%2*160,t+.4+i*.12,.08,.25,h)},
 stoel:t=>{const h=band(600,3,hier(.3));glij('sawtooth',[[0,130],[.18,175],[.32,120]],t,.6,h)},
 tik:t=>{const h=hier(.1);pluck('square',1200,t,.02,.4,h);pluck('square',900,t+.5,.02,.4,h)},
 tandwiel:t=>{const h=hier(.16);for(let i=0;i<7;i++)nz(t+i*.13,.03,.6,2200,h,4)},
 orgel:t=>{const h=hier(.09,0),b=[220,196,174.6,164.8][Math.random()*4|0];for(const m of[1,1.5,2,3])osc('sine',b*m,t,2.8,.3/m,h,0,.25)},
 kraak:t=>{const h=band(900,5,hier(.24));glij('sawtooth',[[0,70],[.4,115],[.7,85]],t,.6,h)},
 plons:t=>{const h=hier(.3);lang(t,.45,[500,1500],1,.5,h);G.druppel(t+.3)},
 eend:t=>{const h=band(1150,2.5,hier(.32));for(let i=0;i<R(2,6);i++)glij('sawtooth',[[0,320],[.05,350],[.15,255]],t+i*.21,.8,h)},
 putter:t=>{const h=band(300,1,hier(.5,0),'lowpass');for(let i=0;i<26;i++)pluck('sine',74,t+i*.115,.08,.5,h)},
 toeter:t=>{const h=band(700,.8,hier(.22));for(const f of[185,233])osc('sawtooth',f,t,R(.5,1.1),.4,h,0,.05)},
 gejuich:t=>{const h=hier(.4);lang(t,2.6,[800,1500],.7,.4,h);for(let i=0;i<6;i++)praatje(t+R(.1,1),band(1400,1,h),R(140,260),R(.4,.8),1.5)},
 kikker:t=>{const h=band(1000,4,hier(.2));for(let i=0;i<4;i++)glij('square',[[0,150],[.12,190]],t+i*.24,.6,h)},
 tram:t=>{const h=hier(.13);lang(t,4.5,[250,600],.8,.8,h);for(let i=0;i<4;i++)pluck('sine',1250,t+1.2+i*.22,.6,.3,h)},
 sirene:t=>{const h=band(900,1,hier(.05));for(let i=0;i<6;i++)osc('triangle',i%2?440:587,t+i*.55,.53,.5,h)},
 stappen:t=>{const h=hier(.12);for(let i=0;i<9;i++)nz(t+i*.5,.04,.6,1200,h,1)},
 hiha:t=>{const h=band(900,2,hier(.3));for(let i=0;i<3;i++){glij('sawtooth',[[0,620],[.3,560]],t+i*.7,.6,h);glij('sawtooth',[[0,240],[.3,215]],t+.33+i*.7,.7,h)}},
 kip:t=>{const h=band(1500,2,hier(.22));for(let i=0;i<5;i++)glij('sawtooth',[[0,430],[.07,520+(i==4)*320],[.12+(i==4)*.2,400]],t+i*.2,.6,h)},
 klik:t=>{const h=hier(.2);for(let i=0;i<R(3,9);i++)pluck('square',R(700,2600),t+i*R(.04,.1),.02,.5,h)},
 pling:t=>{const h=hier(.12);pluck('sine',R(500,1500),t,1.6,.5,h)}
};
// verre stemmen zonder woorden
function praatje(t,dest,f,d,v=1){const o=A.createOscillator(),e=A.createGain(),b=[band(500,4,dest),band(1300,5,dest)];o.type='sawtooth';e.gain.setValueAtTime(0,t);o.frequency.setValueAtTime(f*1.1,t);for(const q of b)e.connect(q);let k=t;while(k<t+d){const l=R(.08,.2);o.frequency.linearRampToValueAtTime(f*R(.85,1.2)*v,k+l);b[0].frequency.linearRampToValueAtTime(R(330,820),k+l);b[1].frequency.linearRampToValueAtTime(R(900,1900),k+l);e.gain.linearRampToValueAtTime(R(.25,.55),k+l*.4);e.gain.linearRampToValueAtTime(.03,k+l);k+=l}e.gain.linearRampToValueAtTime(0,k+.05);o.connect(e);o.start(t);o.stop(k+.08)}
// plek: [ondertoon: soort ruis of brom, sterkte], daarna geluid: gemiddeld aantal seconden ertussen
const OMG={
 plein:{r:[['wind',.05],['stem',.035]],e:{duif:7,meeuw:15,mus:9,hond:24,fietsbel:21,brommer:34,geklets:8,lach:17,roep:23,kerkklok:48,rinkel:14,rol:26,blaadje:7,vlaag:16,achteruit:55,kraai:27}},
 kas:{r:[['fan',.06],['brom',.03]],e:{sis:9,druppel:4,raampje:21,karretje:12,zoem:11,geklets:19,roep:26,mus:24}},
 veiling:{r:[['stem',.05],['brom',.02]],e:{bod:5,hamer:14,karretje:8,achteruit:26,piep:16,roep:15,kuch:17}},
 droog:{r:[['stem',.07]],e:{rinkel:4,lach:7,geklets:4,stoel:12,kuch:15,roep:13}},
 keet:{r:[['brom',.05]],e:{snurk:5,rinkel:7,rol:15,lach:14,geklets:12,stoel:18}},
 super:{r:[['brom',.05],['stem',.02]],e:{piep:3.5,omroep:23,karretje:8,kuch:18,geklets:14}},
 hotel:{r:[['brom',.05]],e:{snurk:9,druppel:4,kuch:10,geklets:9,stappen:13,kraak:9}},
 teejater:{r:[['stem',.1]],e:{gejuich:9,lach:7,roep:6,rinkel:6}},
 ranch:{r:[['wind',.07]],e:{hiha:19,kip:11,kraak:9,hond:22,vlaag:9,mus:12,kraai:18}},
 toren:{r:[['wind',.08]],e:{tik:1.1,tandwiel:5,duif:7,kraak:9,vlaag:10}},
 jarig:{r:[['stem',.06]],e:{kopje:3.5,geklets:4,lach:10,kuch:9,stoel:12,tik:4}},
 kerk:{r:[['wind',.025]],e:{orgel:9,kuch:8,kraak:7,snurk:16,stoel:22,kerkklok:44}},
 corso:{r:[['water',.09],['stem',.05]],e:{putter:4.5,eend:9,plons:9,toeter:19,gejuich:9,roep:8,meeuw:14,kikker:21}},
 kamer:{r:[['brom',.02]],e:{tik:2,druppel:9,sirene:38,tram:28,stappen:22}},
 ver:{r:[['wind',.05],['stad',.09]],e:{tram:18,sirene:36,stappen:7,fietsbel:19,meeuw:22,busje:13}},
 glas:{r:[['brom',.04]],e:{klik:5,pling:5,zoem:18}}
};
let waar='',wil='',lus=[];
export const plek=id=>{wil=OMG[id]?id:'';if(A&&wil!=waar)weer()};
function weer(){waar=wil;const t=A.currentTime;for(const[g,...s]of lus){g.gain.setTargetAtTime(0,t,.3);for(const q of s)q.stop(t+2)}lus=(OMG[waar]?.r||[]).map(([k,v])=>{const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(v,t,.6);g.connect(omg);
  if(k=='brom'){const h=band(320,.7,g,'lowpass'),L=[50,100.6,150].map((f,i)=>{const o=A.createOscillator(),w=A.createGain();o.type='sawtooth';o.frequency.value=f;w.gain.value=.5/(i+1);o.connect(w);w.connect(h);o.start();return o});return[g,...L]}
  const s=A.createBufferSource(),[f,q,v0,w]={wind:[330,.7,.13,190],stem:[620,1.1,.9,230],water:[720,.8,.45,330],fan:[210,.6,5.5,16],stad:[150,.5,.09,60]}[k];s.buffer=noise;s.loop=true;s.playbackRate.value=R(.6,.8);const h=band(f,q,g),l=A.createOscillator(),d=A.createGain();l.frequency.value=v0;d.gain.value=w;l.connect(d);d.connect(h.frequency);l.start();s.connect(h);s.start();return[g,s,l]})}
function leven(){if(A.state!='running'||muted||!waar)return;for(const[k,s]of Object.entries(OMG[waar].e))if(Math.random()<.2/s)G[k](A.currentTime+Math.random()*.15)}
/* binnensmonds Westlands: vooral klinkers, en alleen de harde medeklinkers komen erdoor */
const V={a:[760,1180],o:[470,820],u:[340,980],e:[530,1650],i:[330,1950],y:[330,1900],A:[850,1250]};
const vrouw=/Riek|Bep|Neel|Ans|Moeder|Meisje|Vrouw/,laag=/Tet|Teun|Schraper|Arie|Uitsmijter|Koornicht/;
export function mompel(wie,tekst){
 if(!A||A.state!='running'||!wie||muted)return()=>{};let h=7;for(const c of wie)h=(h*31+c.charCodeAt(0))%997;
 const al=/Kweker|Trostak|deur/.test(wie),jong=/Jordy|Jij|Rinus/.test(wie),f0=(al?70:vrouw.test(wie)?185:laag.test(wie)?82:jong?128:105)*(1+(h%21-10)/90),g=A.createGain();g.gain.value=.9;g.connect(stem);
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
 if(k=='stempel'){pluck('sine',90,t,.25,.7,out).frequency.exponentialRampToValueAtTime(40,t+.2);nz(t,.1,.4,400,out)}
 if(k=='klok')for(const[r,g]of[[1,.4],[2.4,.2],[3.8,.1],[.5,.3]])pluck('sine',196*r,t,3,g,rev),pluck('sine',196*r,t,2.4,g*.4,out);
 if(k=='toets')lead('orgel',[MEL[0],MEL[2],MEL[3],MEL[19]*1.5][v],t,.32,0),osc('triangle',[MEL[0],MEL[2],MEL[3],MEL[19]*1.5][v]*2,t,.3,.2,out);
 if(k=='raket'){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;s.loop=true;f.frequency.setValueAtTime(90,t);f.frequency.exponentialRampToValueAtTime(1800,t+5);g.gain.setValueAtTime(.01,t);g.gain.linearRampToValueAtTime(.7,t+1.5);g.gain.linearRampToValueAtTime(.001,t+9);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+9)}
 if(k=='alien')for(let i=0;i<6;i++){const f=300+Math.random()*900;osc('sine',f,t+i*.07,.1,.07,rev,0,.02);osc('sine',f,t+i*.07,.1,.06,out,0,.02)}
}
export const debug=()=>({omg,G,OMG,waar,mz,ctx:A,out,state:A?.state,step,mode,E,en});
