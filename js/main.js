// Motor: camera, besturing, dialoog en overgangen.
import * as T from '../vendor/three.min.js';
import {Oil,doekUrl} from './paint.js';
import {build,dagfase} from './world.js';
import * as snd from './audio.js';
import {leef,wandel} from './mens.js';
import {titel,deel} from './uitslag.js';
import {story,goal,target,fresh,voortgang,losnu,LIMIET,ZOOI,elders} from './story.js';

const $=i=>document.getElementById(i),KEY='westland-escape',VERSIE='5.0',wait=s=>new Promise(r=>setTimeout(r,s*1000*(G.fast?0:1)));
const R=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;R.outputColorSpace=T.SRGBColorSpace;
const oil=new Oil(R),cam=new T.PerspectiveCamera(70,1,.1,900);cam.rotation.order='YXZ';
let S=fresh(),area=null,areas={},yaw=0,pit=0,busy=0,near=null,clock=0,cine=null,qual=.7,vis=0;try{qual=+localStorage.getItem(KEY+'-scherp')||.7}catch{}
export const G={get S(){return S},get area(){return area},cam,snd,say,ask,go,mini,refresh,wait,toast,fade,setCine:f=>{cine=f;$('hud').classList.toggle('weg',!!f)},fast:false,use:id=>act(area.it.find(i=>i.id==id)),areas,build};
window.G=G;
const pos={x:0,z:0};

function size(){const w=innerWidth,h=innerHeight,px=Math.min(2000000*qual,w*h*Math.min(devicePixelRatio,3)**2),k=Math.sqrt(px/(w*h));
 R.setPixelRatio(1);R.setSize(w*k|0,h*k|0,false);oil.size(w*k|0,h*k|0);oil.u.fijn.value=Math.min(1.5,Math.max(.85,k/1.35));cam.aspect=w/h;cam.fov=Math.min(80,Math.max(58,2*Math.atan(Math.tan(.49)/cam.aspect)*57.3));cam.updateProjectionMatrix()}
addEventListener('resize',size);

function get(id){return areas[id]||(areas[id]=build[id](S))}
function enter(id,at){
 const old=area?.id;area=get(id);const s=at||area.spawn;pos.x=s[0];pos.z=s[1];yaw=s[2]||0;pit=innerHeight>innerWidth?.1:.04;
 if(id=='plein'&&!at){const p={toren:[-5.2,-13.3,Math.PI],kerk:[-5.2,-13.3,Math.PI],jarig:[-17.2,14.5,-Math.PI/2],corso:[26.7,1.3,-Math.PI/2],keet:[-15,24.6],kas:[-15,24.6],veiling:[-8.5,24.6],ranch:[-2,24.6],hotel:[3.7,24.4],droog:[5.5,-15.6,Math.PI],super:[28.4,-.5,Math.PI/2],teejater:[28.4,14.3,Math.PI/2]}[old];if(p){pos.x=p[0];pos.z=p[1];yaw=p[2]||0}}
 if(id=='kas'&&old=='keet'&&!at){pos.x=8.9;pos.z=9;yaw=Math.PI/2}
 const f=area.fog;area.g.fog=new T.Fog(f[0],f[1],f[2]);area.g.background=new T.Color(f[0]);oil.u.mad.value=area.mad?.45:0;$('heat').style.opacity=area.heat?1:0;
 fase0=-1;dag();R.shadowMap.needsUpdate=true;S.area=id;tune();refresh();
}
function tune(){if(!gestart)return;snd.plek(area.id);snd.music({glas:'alien',ver:'kamer',kerk:'toren',jarig:'super',corso:'keet'}[area.id]||(S.econ==1||S.econ==2?'kamer':area.id),Math.min(1,voortgang(S)/.8))}
// het licht loopt mee met de klok; plassen krijgen af en toe een nieuw spiegelbeeld
let fase0=-1,kub=null;function dag(){if(!area)return;const eind=LIMIET+S.rek*300+S.extra,k=Math.min(1,S.tijd/Math.max(600,eind)),l=dagfase(area,cine?Math.max(k,.6):k);oil.u.nacht.value=area.dag?l:.75;oil.u.gloed.value=area.dag?.3+l*.75:.6;
 if(area.plassen&&Math.abs(k-fase0)>.05){fase0=k;kub||=new T.CubeCamera(.4,400,new T.WebGLCubeRenderTarget(192,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}));for(const p of area.plassen)p.visible=false;kub.position.set(8,.9,6);R.shadowMap.needsUpdate=true;kub.update(R,area.g);for(const p of area.plassen)p.visible=true;area.plasmat.envMap=kub.renderTarget.texture;area.plasmat.needsUpdate=true}}
async function fade(on){$('fade').classList.toggle('on',on);await wait(.62)}
async function go(id,at){busy++;await fade(1);enter(id,at);await wait(.1);await fade(0);busy--;story.enter?.[id]?.(G)}

// Bewaart voortgang en plek. Een andere VERSIE dan die in de opslag begint opnieuw.
let gestart=0;const proef=new URLSearchParams(location.search).has('einde');function save(){if(!gestart||proef)return;try{localStorage.setItem(KEY,JSON.stringify({versie:VERSIE,S,plek:[pos.x,pos.z,yaw]}))}catch{}}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());setInterval(save,4000);
function refresh(){
 $('goal').textContent=goal(S);$('stamps').innerHTML=[['werk','W'],['familie','V'],['feest','F']].map(([k,l])=>`<i class="${S[k]?'on':''}">${l}</i>`).join('');$('stamps').hidden=!S.form;
 const b=[];if(S.form)b.push('Uitreisformulier');if(S.trossen&&!S.werk)b.push(`Trossen: ${S.trossen} van 6`);if(S.brief&&!S.werk)b.push('Veilingbrief');if(S.subsidie==1)b.push('Subsidieformulier');if(S.water==1)b.push('Glas water');if(S.sap==1)b.push(`Sinaasappels: ${S.sin.length} van 4`);if(S.kaart&&!S.shirt)b.push('Volle spaarkaart');if(S.shirt)b.push('Net bloesje');if(S.bandje&&!S.feest)b.push('Teejater-bandje');if(S.sleutel)b.push('Sleutel van De Raket');if(S.tas)b.push(`Leeg goed: ${S.tas} ${S.tas==1?'stapel':'stapels'}`);if(S.nu.zooi)b.push('Zooi: opgeruimd');if(S.vet)b.push('40 liter frituurvet');if(S.bakje)b.push('Bakje gehaktballen');if(S.corso)b.push('Luchtruim (geleend)');{const n=Object.keys(losnu(S)).length;if(S.loop||n)b.push(`Losgelaten: ${n} van 3`)}
 $('bag').replaceChildren(...b.map(t=>Object.assign(document.createElement('span'),{textContent:t})));
 for(const a of Object.values(areas))story.dress?.(a,S);
 if(area)tune();save();
}
function toast(t){return say('',t)}

/* dialoog */
let nextLine=null;
async function say(who,...lines){busy++;for(const l of lines){const zwijg=G.fast?()=>{}:snd.mompel(who,l);$('talk').hidden=false;$('who').textContent=who;$('who').hidden=!who;$('opts').replaceChildren();$('next').hidden=false;
  await new Promise(done=>{let i=0,full=false;const el=$('line');el.textContent='';el.setAttribute('aria-label',l);
   const end=()=>{full=true;el.textContent=l;clearInterval(iv)},iv=setInterval(()=>{i+=2;el.textContent=l.slice(0,i);if(i>=l.length)end()},28);if(G.fast)end();
   nextLine=()=>{if(!full)end();else{nextLine=null;zwijg();done()}};if(G.fast)setTimeout(nextLine,0)})}
 $('talk').hidden=true;busy--}
async function ask(who,q,opts){busy++;$('talk').hidden=false;$('who').textContent=who;$('who').hidden=!who;$('line').textContent=q;const zwijg=G.fast?()=>{}:snd.mompel(who,q);$('next').hidden=true;
 const r=await new Promise(done=>{$('opts').replaceChildren(...opts.map((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=e=>{e.stopPropagation();zwijg();done(i)};return b}))});
 $('opts').replaceChildren();$('talk').hidden=true;busy--;return r}
$('talk').addEventListener('click',()=>nextLine?.());

/* minigames: vult #mini, wacht op klaar(resultaat) */
// de klok loopt pas als je de uitleg gelezen hebt en zelf begint
let bezig=0;for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(!$('mini').hidden&&!G.pauze)bezig=1},true);
async function mini(html,setup){busy++;bezig=0;const m=$('mini');m.innerHTML=html;m.hidden=false;const r=await new Promise(done=>setup(m,done));m.hidden=true;m.innerHTML='';for(const k of Object.keys(m))delete m[k];busy--;return r}

async function act(i){if(!i||busy)return;snd.sfx('tik');const dicht=story.blok(S,area.id,i.id);if(dicht){await say(...dicht);return}const f=i.raap?story.raap:story.act[area.id]?.[i.id];if(!f)return;busy++;
 if(!i.go){const dx=i.x-pos.x,dz=i.z-pos.z,y0=yaw,p0=pit;let ty=Math.atan2(-dx,-dz);while(ty-y0>Math.PI)ty-=6.2832;while(ty-y0<-Math.PI)ty+=6.2832;const tp=Math.atan2((i.y||1.5)-1.68,Math.hypot(dx,dz)+.3)-(innerHeight>innerWidth?.13:.1);
  for(let k=1;k<=12&&!G.fast;k++){const e=k/12;yaw=y0+(ty-y0)*e;pit=p0+(tp-p0)*e;await wait(.016)}}
 let nb=2.4;area.prater=null;for(const m of area.mensen||[]){if(!m.visible)continue;m.getWorldPosition(v);const d=Math.hypot(v.x-i.x,v.z-i.z);if(d<nb){nb=d;area.prater=m}}const ar=area;
 try{await story.vooraf(G,area.id,i.id);await f(G,i);if(area==ar&&!i.go&&!i.raap)await story.klets(G,ar.id,i.id)}finally{ar.prater=null;busy--;refresh()}}
$('act').onclick=()=>act(near);

/* besturing */
const keys={},P={};let st=null,lk=null;
const cv=$('c');
cv.addEventListener('pointerdown',e=>{if(busy)return;cv.setPointerCapture(e.pointerId);const p={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};
 if(e.pointerType!='mouse'&&e.clientX<innerWidth*.45&&!st){st=p;p.id=e.pointerId;const s=$('stick');s.classList.add('on');s.style.left=p.x+'px';s.style.top=p.y+'px';s.style.bottom='auto'}else if(!lk){lk=p;p.id=e.pointerId}});
cv.addEventListener('pointermove',e=>{if(st?.id==e.pointerId){st.x=e.clientX;st.y=e.clientY;const d=Math.hypot(st.x-st.x0,st.y-st.y0),k=Math.min(1,46/(d||1));$('stick').firstElementChild.style.transform=`translate(${(st.x-st.x0)*k}px,${(st.y-st.y0)*k}px)`}
 if(lk?.id==e.pointerId){const s=e.pointerType=='mouse'?.0042:.0062;if(!busy){yaw-=(e.clientX-lk.x)*s;pit=Math.max(-1,Math.min(1,pit-(e.clientY-lk.y)*s*.8))}lk.x=e.clientX;lk.y=e.clientY}});
const up=e=>{const p=st?.id==e.pointerId?st:lk?.id==e.pointerId?lk:null;if(!p)return;
 if(p==st){st=null;$('stick').classList.remove('on');$('stick').firstElementChild.style.transform=''}else lk=null;
 if(e.type=='pointerup'&&performance.now()-p.t<280&&Math.hypot(p.x-p.x0,p.y-p.y0)<10&&!busy){ // tikken op iets
  let best=null,bd=95;for(const i of vislist()){const d=Math.hypot(i.sx-p.x,i.sy-p.y);if(d<bd){bd=d;best=i}}if(best)act(best)}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if(G.pauze)return;keys[e.code]=1;if(e.repeat)return;if((e.code=='KeyE'||e.code=='Space'||e.code=='Enter')&&!$('talk').hidden&&nextLine&&document.activeElement?.parentNode?.id!='opts'){e.preventDefault();nextLine()}else if(e.code=='KeyE')act(near);if(/^Digit[1-9]$/.test(e.code))$('opts').children[+e.code[5]-1]?.click()});
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;st=lk=null});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());

const v=new T.Vector3;
function proj(i){v.set(i.x,i.y,i.z).project(cam);i.sx=(v.x+1)/2*innerWidth;i.sy=(1-v.y)/2*innerHeight;i.front=v.z<1;i.dist=Math.hypot(i.x-pos.x,i.z-pos.z);return i}
const live=()=>area.it.filter(i=>!i.off&&(!i.show||i.show(S)));
const vislist=()=>live().map(proj).filter(i=>i.front&&i.dist<i.r+.4);
export function free(a,x,z,r=.38){if(x<a.bound[0]+r||x>a.bound[1]-r||z<a.bound[2]+r||z>a.bound[3]-r)return false;
 for(const b of a.col){const dx=x-b.x,dz=z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,qx=Math.max(Math.abs(lx)-b.w,0),qz=Math.max(Math.abs(lz)-b.d,0);if(qx*qx+qz*qz<r*r)return false}return true}
G.free=free;
let lab={},walk=0,hintT=0;
function move(dt){
 let mx=0,mz=0;if(st){const d=Math.hypot(st.x-st.x0,st.y-st.y0);if(d>7){const k=Math.min(1,d/50)/d;mx=(st.x-st.x0)*k;mz=(st.y-st.y0)*k}}
 mx+=(keys.KeyD||0)-(keys.KeyA||0);mz+=(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0);yaw+=((keys.ArrowLeft||0)-(keys.ArrowRight||0))*dt*2;
 const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}if(l<.02)return;
 const sp=5.4*dt,c=Math.cos(yaw),s=Math.sin(yaw),dx=(mx*c+mz*s)*sp,dz=(-mx*s+mz*c)*sp;
 if(free(area,pos.x+dx,pos.z+dz)){pos.x+=dx;pos.z+=dz}else if(free(area,pos.x+dx,pos.z))pos.x+=dx;else if(free(area,pos.x,pos.z+dz))pos.z+=dz;
 else for(const o of[.7,-.7,1.2,-1.2]){const a=dx*Math.cos(o)-dz*Math.sin(o),b=dx*Math.sin(o)+dz*Math.cos(o);if(free(area,pos.x+a*.6,pos.z+b*.6)){pos.x+=a*.6;pos.z+=b*.6;break}}
 const w0=walk;walk+=sp*Math.min(1,l);if((w0/1.7|0)!=(walk/1.7|0))snd.sfx('stap');
}
function hud(){
 near=null;const vl=busy?[]:vislist();let bd=1e9;
 for(const i of vl){const d=Math.abs(i.sx/innerWidth-.5)*4+i.dist*.5;if(i.sx>-40&&i.sx<innerWidth+40&&d<bd){bd=d;near=i}}
 const b=$('act');b.hidden=!near;if(near&&b.textContent!=near.label)b.textContent=near.label;
 const seen={};if(!busy)for(const i of live()){proj(i);if(!i.front||i.dist>11||i.dist<i.r*.6||i.sx<0||i.sx>innerWidth||i.sy<150||i.sy>innerHeight-110)continue;if(i==near)continue;seen[i.id]=1;if(i.y==1.5&&!i.go){v.set(i.x,2.15,i.z).project(cam);i.sy=(1-v.y)/2*innerHeight}let e=lab[i.id];if(!e){e=lab[i.id]=document.createElement('span');$('labels').append(e)}
  e.textContent=i.label;e.style.opacity=Math.min(1,(11-i.dist)/3);e.style.transform=`translate(${i.sx|0}px,${i.sy|0}px) translate(-50%,-50%)`}
 for(const k in lab)if(!seen[k]){lab[k].remove();delete lab[k]}
 radar(); const a=$('arrow');if(hintT>clock&&!busy){let id=target(S,area.id),i=area.it.find(q=>q.id==id&&!q.off);if(i){proj(i);let x=i.sx,y=i.sy;if(!i.front){x=innerWidth-x;y=innerHeight*.5;x=x<innerWidth/2?0:innerWidth}
  a.hidden=false;const hw=a.offsetWidth/2+8;x=Math.max(hw,Math.min(innerWidth-hw,x));y=Math.max(170,Math.min(innerHeight-130,y-34));a.textContent=(x<=hw+1?'← ':'')+'Die kant op'+(x>=innerWidth-hw-1?' →':'');a.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`}else a.hidden=true}else a.hidden=true;
}
// hint: kost een minuut, vijf tellen in beeld, en de klok staat zolang stil
const HINT=5;$('hint').onclick=async()=>{if(busy||G.pauze||hintT>clock)return;
 if(LIMIET+S.rek*300+S.extra-S.tijd<=60){await say('Je geweten','Een hint kost een minuut. Die heb je niet meer. Rennen, lapslans!');return}
 snd.sfx('tik');S.hints++;S.extra-=60;G.flits(-60);hintT=clock+HINT;const e=$('hintkaart');e.querySelector('p').textContent=story.hint(S,area.id);e.hidden=true;void e.offsetWidth;e.hidden=false;klok()};
G.flits=n=>{if($('klok').hidden)return;const e=document.createElement('b');e.className='flits';e.textContent=(n>0?'+':'−')+Math.abs(n)+' s';document.body.append(e);setTimeout(()=>e.remove(),1500)};
// de radar: het oog uit de automaat van Krelis. Groene stippen zijn stapels leeg goed op deze plek.
$('radar').onclick=()=>{S.radar=S.radar?0:1;snd.sfx('tik')};
function radar(){const e=$('radar'),aan=S.kapot&&!['kamer','glas','ver','corso'].includes(area.id);e.hidden=!aan;if(!aan)return;e.classList.toggle('uit',!S.radar);const x=e.querySelector('canvas').getContext('2d'),t=clock*2.4;x.setTransform(1,0,0,1,88,88);x.clearRect(-88,-88,176,176);x.fillStyle='#0f1f17';x.beginPath();x.arc(0,0,84,0,7);x.fill();x.lineWidth=5;x.strokeStyle='#c79a52';x.stroke();
 const L=(area.raap||[]).filter(r=>!S.leeg.includes(r.id)),el=elders(S,area.id);
 if(S.radar){x.strokeStyle='#4e8a5a';x.lineWidth=1.5;for(const r of[28,55]){x.beginPath();x.arc(0,0,r,0,7);x.stroke()}for(let i=0;i<14;i++){x.fillStyle=`rgba(120,220,140,${.2-i*.014})`;x.beginPath();x.moveTo(0,0);x.arc(0,0,80,t-i*.07-.07,t-i*.07);x.fill()}
  x.fillStyle='#f0e2bd';x.beginPath();x.moveTo(0,-9);x.lineTo(7,8);x.lineTo(-7,8);x.fill();const c=Math.cos(yaw),s=Math.sin(yaw);for(const r of L){const dx=r.x-pos.x,dz=r.z-pos.z;let a=dx*c-dz*s,b=dx*s+dz*c;const d=Math.hypot(a,b)||1,k=Math.min(74,d*3.2)/d,f=1+.25*Math.sin(clock*6);x.fillStyle='#ffd070';x.beginPath();x.arc(a*k,b*k,8*f,0,7);x.fill()}}
 const u=!S.radar?'radar uit':S.inge>=ZOOI?'Genoeg opgeruimd':`${S.inge} van ${ZOOI} ingeleverd. `+(L.length?`Hier nog ${L.length}`:el.length?'Zoek in '+el.slice(0,2).join(' of '):'Alles is geraapt'),b=e.querySelector('b');if(b.textContent!=u)b.textContent=u}
// ♪ zet alleen de teringherrie uit; al het geluid uit kan in het pauzescherm
const knoppen=()=>{const s=snd.staat();$('mute').classList.toggle('off',!s.herrie||!s.geluid);$('mute').setAttribute('aria-pressed',s.herrie);$('pzherrie').textContent=`Teringherrie: ${s.herrie?'aan':'uit'}`;$('pzgeluid').textContent=`Al het geluid: ${s.geluid?'aan':'uit'}`};
const herrie=()=>{if(!snd.staat().geluid)snd.mute();else snd.herrie();knoppen()};$('mute').onclick=herrie;$('pzherrie').onclick=()=>{snd.herrie();knoppen()};$('pzgeluid').onclick=()=>{snd.mute();knoppen()};knoppen();
/* pauze: klok, wereld, geluid en minigames staan stil */
const PZ=['Je bent niet gestopt. Je staat stil. Dat is hier al verdacht.','Bakkie doen? Vijf minuten. Teun telt mee.','Even op de pijp. De tomaten groeien wel door.','Pauze is voor mensen uit Den Haag.','Eén Zwinkels rekent deze rust door.','Smoko! Koffie en een peuk. Of alleen de koffie, dat is ook een peuk.','Een tuindersbakkie is lauw. Zo ben je sneller terug.'];
function pauze(aan){if(aan==!!G.pauze||!gestart&&aan||$('hud').hidden&&aan)return;G.pauze=aan;snd.pauze(aan);$('pauze').hidden=!aan;if(aan){for(const k in keys)keys[k]=0;st=lk=null;$('stick').classList.remove('on');$('pztekst').textContent=PZ[Math.random()*PZ.length|0];save()}else{last=performance.now();$('mini').hidden||$('mini').verder?.()}}
$('pz').onclick=()=>pauze(true);$('pzdoor').onclick=()=>pauze(false);$('pzstop').onclick=()=>{save();location.reload()};
addEventListener('keydown',e=>{if((e.code=='Escape'||e.code=='KeyP')&&!e.repeat)pauze(!G.pauze)});document.addEventListener('visibilitychange',()=>document.hidden&&pauze(true));

/* de klok: loopt in het echt door, ook als iemand staat te kletsen */
let kt='';function klok(){const r=LIMIET+S.rek*300+S.extra-S.tijd,vrij=area.id=='kamer'||area.id=='glas'||area.id=='ver'||!S.bus,e=$('klok');e.hidden=$('hint').hidden=vrij;if(vrij)return;const x=Math.max(0,Math.ceil(r)),t=(x/60|0)+':'+String(x%60).padStart(2,'0');if(t!=kt){kt=t;e.textContent=t;e.classList.toggle('krap',r<180)}
 if(r<=0&&!busy){S.tijd=LIMIET+S.rek*300+S.extra-.01;busy++;story.teLaat(G).finally(()=>{busy--;refresh()})}}
/* lus */
let kras=0;
// iedereen ademt, kijkt en praat
function leven(dt){const bg=$('talk').hidden?'':$('who').textContent,pr=area.prater;for(const m of area.mensen||[]){if(!m.visible)continue;m.getWorldPosition(v);const dx=pos.x-v.x,dz=pos.z-v.z,d=Math.hypot(dx,dz);if(d>42)continue;const r=m.r,o={};if(r.maat!==undefined)o.maat=r.maat;if(r.pad&&!cine)wandel(m,r.pad,dt,pos.x,pos.z);
  const spreekt=m==pr&&busy,ligt=Math.abs(m.rotation.x)>1;if(spreekt&&bg&&bg!='Jij'&&bg!='Je geweten')o.praat=1;if(d<6.5&&!ligt&&r.maat===undefined&&!(r.loopt>.5)){let a=Math.atan2(dx,dz)-m.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<1.35){o.kijk=Math.max(-1,Math.min(1,a));o.knik=d<3?-.03:0}}
  if(!ligt&&!r.pad&&m.parent==area.g&&r.pose!='til'&&!r.zit&&r.maat===undefined){let a=(spreekt?Math.atan2(dx,dz):r.ry)-m.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));m.rotation.y+=a*Math.min(1,dt*(spreekt?5:1.2))}leef(m,clock,dt,o)}}
let dagt=0,last=0,acc=0,fr=0;
function frame(dt){
 clock+=dt;if(gestart&&!cine){const hk=hintT>clock;if(!hk)$('hintkaart').hidden=true;const stil=hk||busy>0&&($('mini').hidden||!bezig);if(!stil)S.tijd+=dt;$('klok').classList.toggle('stil',stil);klok()}if(!busy)move(dt);
 for(const f of area.upd)f(clock);leven(dt);
 if(cine)cine(dt,clock);else{cam.position.set(pos.x,1.68-(area.buk||0)+Math.sin(walk*3.7)*.028,pos.z);cam.rotation.set(pit,yaw,0)}
 if((dagt-=dt)<0){dagt=.4;dag()}cam.updateMatrixWorld();oil.u.time.value=clock;oil.u.mad.value=S.sap==1?1.1:area.mad?.45:0;hud();
}
function loop(t){if(!G.stop)requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);
 if(!document.hidden&&t-last<500){acc+=t-last;fr++;if(fr>=70){const f=fr*1000/acc;const q0=qual;if(f<33&&qual>.2){qual*=.78;kras=1}else if(f>54&&qual<1&&!kras&&!busy)qual=Math.min(1,qual*1.2);if(qual!=q0){size();try{localStorage.setItem(KEY+'-scherp',qual)}catch{}}acc=fr=0}}last=t;if(G.pauze)return;
 frame(dt);oil.render(area.g,cam)}
G.info=()=>{R.info.autoReset=false;R.info.reset();oil.render(area.g,cam);const r=R.info.render;R.info.autoReset=true;return r.calls+' calls '+(r.triangles/1000|0)+'k'};G.frame=(dt=.016)=>{if(G.pauze)return;frame(dt);oil.render(area.g,cam)};G.stap=dt=>frame(dt);G.pos=pos;G.dag=()=>{fase0=-1;dag()};G.look=(y,p=0)=>{yaw=y;pit=p};G.busy=()=>busy;

/* start en einde */
async function begin(ns,plek){snd.start();$('deel').hidden=true;gestart=1;hintT=0;$('hintkaart').hidden=true;S=ns;for(const k in areas)delete areas[k];const id=build[S.area]?S.area:'plein';area=null;enter(id,plek&&free(get(id),plek[0],plek[1])?plek:null);$('ik').setAttribute('hidden','');$('title').classList.add('go');$('hud').hidden=false;busy++;await wait(1.7);$('title').hidden=true;busy--;story.begin(G)}
G.end=async laat=>{busy++;await fade(1);const mm=Math.floor(S.tijd/60),ss=String(Math.floor(S.tijd%60)).padStart(2,'0');$('hud').hidden=true;snd.music('eind');snd.plek('');
 const n=S.loop+1,vrij=laat>1,los=losnu(S),l=Object.keys(los).length,mee=vrij?{weg:S.weg+1}:{los,weg:S.weg},uit={S:{...S},laat,los:l,weg:S.weg+(vrij?1:0)};S=fresh(n,mee);pos.x=-1;pos.z=18;yaw=0;save();gestart=0;$('title').hidden=false;$('title').classList.remove('go');$('cont').hidden=true;$('ik').toggleAttribute('hidden',laat==2);
 const T=titel(uit);$('plaque').querySelector('h1').textContent=T[1];$('sub').textContent=`${T[2]} ${laat==1?'Op tijd op zijn werk':vrij?'Echt weg':'Ontsnapt'} na ${mm}:${ss}. Aantal pogingen: ${n}. ${vrij?'':`Losgelaten: ${l} van 3. `}Aantal keer echt weg: ${uit.weg}.`;
 $('deel').hidden=false;$('deel').onclick=()=>deel(uit,$('pic'),u=>{$('plaatje').querySelector('img').src=u;$('plaatje').hidden=false});G.uit=uit;
 $('start').textContent='Nog een keer ontsnappen';$('start').onclick=()=>begin(fresh(n,mee));if(vrij)$('start').textContent=laat==2?'Toch even terug':'Weer naar huis';if(proef){$('start').textContent='Naar je eigen spel';$('start').onclick=()=>location.href=location.pathname}
 $('how').textContent=vrij?(laat==2?'Er ontbreekt iemand op het schilderij. Je mag altijd terug. Dat is precies het probleem.':'De enige die ooit wegging, en op tijd was voor het eten.'):l?`Echt weg kan. Je hebt ${l} van de 3 dingen losgelaten, en wat los is, blijft los.`:'Echt weg kan. Niet in één keer, wel in een paar. De Kweker strooit met tips, en de helft klopt.';await wait(.4);await fade(0);busy--};
size();enter('plein');document.documentElement.style.setProperty('--doek',`url(${doekUrl()})`);
let old=null,plek=null,ronde=0,mee={};$('plaatjedicht').onclick=()=>$('plaatje').hidden=true;try{const o=JSON.parse(localStorage.getItem(KEY));ronde=o?.S?.loop||0;mee={los:o?.S?.los,weg:o?.S?.weg};if(o?.versie==VERSIE){old={...fresh(),...o.S};if(o.S.tas===undefined){old.tas=(o.S.flessen||0)/5|0;old.inge=(o.S.geld||0)*2}plek=o.plek}}catch{}
$('start').onclick=()=>begin(fresh(ronde,mee));
// ?einde: rechtstreeks naar het echte einde kijken, zonder je eigen spel aan te raken
if(proef){old=null;$('start').textContent='Bekijk het echte einde';$('how').textContent='Je eigen spel blijft bewaard.';$('start').onclick=()=>begin({...fresh(2,{los:{maal:1,zooi:1,broers:1}}),area:'glas',bus:1,form:1,sap:3,tijd:1260,mis:3,hints:2})}
if(old&&(old.tijd>3||old.bus)){$('cont').hidden=false;$('cont').onclick=()=>begin(old,plek)}
// eerst de balk laten tekenen, dan pas het zware werk: het plein bouwen en één keer schilderen
const adem=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,30))),stil=new URLSearchParams(location.search).has('stil');laad(76);
(document.fonts?.ready||Promise.resolve()).then(async()=>{await Promise.allSettled([document.fonts?.load('20px Fell'),document.fonts?.load('20px Alegreya')]);laad(97,5);await adem();delete areas.plein;enter('plein');await adem();if(!stil)G.frame(.01);laad(100,.25);G.ready=true;$('start').disabled=false;$('start').textContent=proef?'Bekijk het echte einde':$('cont').hidden?'Stap het schilderij in':'Opnieuw beginnen';if(!stil)requestAnimationFrame(loop)}).catch(e=>{laadfout();throw e});
