// Het verhaal. Alle personages zijn verzonnen, ook als je oom er toevallig op lijkt.
export const fresh=(loop=0)=>({loop,area:'plein',tijd:0,hints:0,form:0,werk:0,familie:0,feest:0,trossen:0,kist:0,plak:[],kaart:0,shirt:0,water:0,pin:0,bandje:0,kleur:{},roddel:{},graf:{},bus:0,sap:0,sin:[],rek:0,extra:0,troon:0,vet:0,tip:{},bewijs:{},hotel:0,sleutel:0,brief:0,hoop:[],zwinkels:0,subsidie:0,vast:0,tet:0,kamer:{}});
// hoe ver je bent, 0 tot 1. Het hoogtepunt valt bij de lancering, ruim voor het einde.
export const LIMIET=1800; // seconden tot je moet werken, zie README
export function voortgang(S){if(S.area=='raket')return 1;const w=S.werk?1:(S.trossen/6*.55+(S.brief?.25:0)),f=S.feest?1:((S.jordy?.15:0)+(S.bandje?.3:0)+(S.kaart?.2:0)+(S.shirt?.1:0)),m=S.familie?1:(Object.keys(S.roddel).length*.15+Object.keys(S.graf).length*.08);
 return Math.min(1,(S.bus?.02:0)+(S.form?.03:0)+w*.22+f*.24+m*.16+(S.sap>2?.05:0)+(S.sleutel?.06:0)+(S.troon>1?.04:0)+(S.vet?.03:0)+(S.subsidie?.05:0)+(S.tet?.08:0)+(S.subsidie>1?.07:0))}
const all=S=>S.werk&&S.familie&&S.feest;
export function goal(S){
 if(S.area=='kamer')return'Je bent vrij. Geniet van je kamer.';if(S.area=='glas')return'Praat met De Kweker';
 if(!S.bus)return'Pak de bus naar Rotterdam';if(!S.form)return'Haal een uitreisformulier bij Neel, midden op het plein';
 if(S.sap==1)return S.sin.length<4?`Je suiker zakt! Sinaasappels: ${S.sin.length} van 4`:'Vier sinaasappels! Snel naar zuster Ans';if(S.sap==2)return'Oefen het prikken bij zuster Ans';
 if(!all(S))return'Nog te halen: '+[['werk','Werk'],['familie','Familie'],['feest','Feest']].filter(q=>!S[q[0]]).map(q=>q[1]).join(', ');
 if(!S.bus2)return'Drie stempels. Inleveren maar';if(!S.sleutel)return'Zorg dat je slaagt';const n=(S.tet?0:1)+(S.subsidie<2?1:0)+(S.vet?0:1);return n?`Krijg De Raket van de grond. Nog ${n} ${n>1?'problemen':'probleem'}`:'Alles is geregeld. Wegwezen';
}
// waar de pijl heen wijst
export function target(S,a){
 let t; // [gebied, ding]
 if(a=='kamer')return S.kamer.raam?S.kamer.koelkast?S.kamer.bed?'deur':'bed':'koelkast':'raam';if(a=='glas')return'baas';
 if(!S.bus)t=['plein','bus'];else if(!S.form)t=['plein','neel'];
 else if(S.sap==1&&S.sin.length<4)t=['plein','sin'+[0,1,2,3].find(i=>!S.sin.includes(i))];else if(S.sap==1||S.sap==2)t=['plein','ans'];
 else if(!S.werk)t=S.trossen<6?['kas','T']:S.brief?['veiling','meester']:!S.briefvraag?['kas','teun']:['keet','H'];
 else if(!S.feest){if(!S.bandje)t=S.pin?['plein','jordy']:!S.jordy?['plein','jordy']:!S.water?['droog','barman']:S.water==1?['plein','jordy']:!S.kleur.rood?['plein','rood']:!S.kleur.groen?['plein','groen']:!S.kleur.blauw?['plein','blauw']:['plein','jordy'];
  else if(!S.shirt)t=S.kaart?['plein','haantje']:S.baan&&S.plak.length<4?['super','S']:['super','schraper'];else t=['teejater','kees']}
 else if(!S.familie){const r=['riek','bep','neel'].find(k=>!S.roddel[k]);const g=[0,1,2,3].find(k=>!S.graf[k]);t=r?['plein',r]:g!==undefined?['plein','graf'+g]:['plein','koster']}
 else if(!S.bus2)t=['plein','bus'];else if(!S.sleutel)t=['plein','college'];else if(!S.zwinkels)t=['plein','zwinkels'];else if(!S.subsidie)t=['ranch','ambtenaar'];else if(!S.tet)t=['ranch',S.tetvraag&&!S.vast?'dossier':'tet'];else if(S.subsidie<2)t=['plein','zwinkels'];else if(!S.vet)t=['plein',S.troon!=1?'raket':!S.tip.sjon?'hagenees':!S.tip.zoon?'troon':!S.tip.boek?'koster':'rector'];else t=['plein','raket'];
 if(t[0]=='keet'&&a!='keet'){if(a=='kas')return'keet';t=['kas','keet']}
 if(a=='keet'&&t[0]!='keet')return'uit';
 if(t[0]!=a)return a=='plein'?t[0]:'uit';
 if(t[1]=='T')return'tros'+[0,1,2,3,4,5,6].find(i=>!(S.geplukt||[]).includes(i));if(t[1]=='H')return'hoop'+[0,1,2].find(i=>!S.hoop.includes(i));if(t[1]=='S')return'schap'+[0,1,2,3].find(i=>!S.plak.includes(i));return t[1];
}
const straf=(G,n)=>{G.S.extra-=n;G.flits(-n)};
const schud=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const mg=(t,p,b='')=>`<h2>${t}</h2><p>${p}</p>${b}`;
const stamp=async(G,k,t)=>{G.S[k]=1;G.snd.sfx('stempel');await G.wait(.2);await G.say('',t);G.refresh();if(all(G.S)){G.snd.sfx('klok');await G.say('','Drie stempels. De kerkklok luidt. Niet voor jou, er is gewoon een lening afgelost.')}if(G.area.id=='plein')await hypo(G)};
const hypo=async G=>{const S=G.S;if(S.sap||!(S.werk||S.familie||S.feest))return;S.sap=1;G.refresh();await G.say('Jij','Ho. Ik tril. Ik zweet. En het is niet de kas.','Suikerziekte. Hele dag gewerkt, niks gegeten. Mijn suiker is te laag.','Iets zoets. NU. Er slingeren sinaasappels over het plein. Vier moet genoeg zijn.')};

/* ---- minigames ---- */
const klok=G=>G.mini(mg('De Veilingklok','Drie kavels. Druk als de wijzer in het gouden vak staat. Elke keer kleiner en sneller. Mis is doorgedraaid.',`<svg class="dial" viewBox="-110 -110 220 220"><circle r="106" fill="#182926" stroke="#b58a45" stroke-width="7"/><path id="zone" fill="#d9ab58"/><g id="tk"></g><line id="hd" y2="-84" stroke="#f0e2bd" stroke-width="7" stroke-linecap="round"/><circle r="9" fill="#a23b24"/></svg><button class="big">MIJN!</button><p id="msg">Kavel 1 van 3</p>`),(m,ok)=>{
 const q=s=>m.querySelector(s),pt=a=>`${Math.sin(a)*96} ${-Math.cos(a)*96}`;let k=0,a=0,dir=1,z=[4,4.75],run=1,l=performance.now(),mis=0;const W=[.74,.58,.45],V=[2.7,3.3,3.9];
 const zet=()=>{const b=((a+dir*(2.2+Math.random()*2.2))%6.283+6.283)%6.283;z=[b,b+W[k]];q('#zone').setAttribute('d',`M0 0L${pt(z[0])}A96 96 0 0 1 ${pt(z[1])}Z`)};zet();
 q('#tk').innerHTML=Array.from({length:20},(_,i)=>`<line y1="-98" y2="-88" stroke="#f0e2bd" stroke-width="3" transform="rotate(${i*18})"/>`).join('');const af=()=>((a-z[0])%6.283+6.283)%6.283;
 const tick=t=>{if(!m.isConnected||!q('#hd'))return;if(run&&!G.pauze)a=((a+dir*V[k]*Math.min(.05,(t-l)/1000))%6.283+6.283)%6.283;l=t;q('#hd').setAttribute('transform',`rotate(${a*57.3})`);requestAnimationFrame(tick)};requestAnimationFrame(tick);
 m.raak=()=>run&&af()>.08&&af()<W[k]-.08;q('.big').onclick=()=>{if(!run)return;run=0;const d=af();if(d<W[k]+.04||d>6.243){G.snd.sfx('goed');k++;if(k==3){q('#msg').textContent='Verkocht! Alle drie!';setTimeout(()=>ok(1),700);return}q('#msg').textContent=`Verkocht. Kavel ${k+1} van 3. Andersom nu.`;setTimeout(()=>{dir*=-1;zet();run=1},700)}
  else{mis++;G.snd.sfx('fout');straf(G,10);q('#msg').textContent=['Doorgedraaid! Rechtstreeks de container in.','Weer mis. Je opa draait zich ook door.','Inkopers lachen. Eén filmt.','Het is maar je levenswerk, joh.'][(mis-1)%4];setTimeout(()=>{zet();run=1},800)}}});
const pin=G=>G.mini(mg('Telefoon van Jordy','“Eerst de Heineken… dan de rooie, en die ene die ik in de sloot heb gepleurd… dan de blauwe…”',`<div class="code">···</div><div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button>${n}</button>`).join('')}</div><button class="plain">Terug</button>`),(m,ok)=>{let c='';const d=m.querySelector('.code');
 m.querySelectorAll('.pad button').forEach(b=>b.onclick=()=>{if(c.length>2)return;c+=b.textContent;G.snd.sfx('tik');d.textContent=c.padEnd(3,'·');if(c.length==3)setTimeout(()=>{if(c=='251'){G.snd.sfx('goed');ok(1)}else{G.snd.sfx('fout');straf(G,10);c='';d.textContent='···'}},300)});m.querySelector('.plain').onclick=()=>ok(0)});
const toetsen=G=>G.mini(mg('Speel Kees na','Vier rondes, elke keer langer en sneller. De zaal kijkt, maar ziet je dubbel.','<div class="keys"><button></button><button></button><button></button><button></button></div><p id="msg">&nbsp;</p>'),(m,ok)=>{
 const K=[...m.querySelectorAll('.keys button')],msg=m.querySelector('#msg'),seq=[];for(let i=0;i<7;i++){let k;do k=Math.random()*4|0;while(i>1&&k==seq[i-1]&&k==seq[i-2]);seq.push(k)}let n=4,i=0,open=0,beurt=0;const lit=(k,d=200)=>{K[k].classList.add('lit');G.snd.sfx('toets',k);setTimeout(()=>K[k].classList.remove('lit'),d)};
 const play=()=>{const b=++beurt;open=0;i=0;msg.textContent=`Kees speelt… (${n} noten)`;const d=460-(n-4)*50;seq.slice(0,n).forEach((k,j)=>setTimeout(()=>b==beurt&&!G.pauze&&lit(k,d*.6),600+j*d));setTimeout(()=>{if(b!=beurt||G.pauze)return;open=1;msg.textContent='Nou jij'},650+n*d)};m.seq=()=>open?seq.slice(i,n):[];m.verder=()=>play();
 K.forEach((b,k)=>b.onclick=()=>{if(!open)return;lit(k);if(seq[i]!=k){open=0;G.snd.sfx('fout');straf(G,10);msg.textContent=['Vals. Zelfs voor hier.','De Scheve Gasten kijken bezorgd. Dat is nieuw.','Iemand roept om een draaiorgel.'][Math.random()*3|0];setTimeout(play,1100);return}if(++i==n){open=0;if(n==7){msg.textContent='Uitzinnig publiek. Eén man jankt in z’n bier.';setTimeout(()=>ok(1),900)}else{n++;setTimeout(play,700)}}});play()});
const trek=G=>G.mini(mg('Trekken!','Tik als een idioot, met twee duimen. Hoe verder hij komt, hoe zwaarder. Tet doet 98 procent, maar het is belangrijk dat jij je nuttig voelt.','<div class="bar"><i></i></div><button class="big">TREK!</button>'),(m,ok)=>{let v=0,done=0;const b=m.querySelector('.bar i'),iv=setInterval(()=>{if(done||G.pauze)return;v=Math.max(0,v-1-v*.024);b.style.width=v+'%'},100);
 m.querySelector('.big').onclick=()=>{if(done)return;v+=7;G.snd.sfx('stap');b.style.width=Math.min(100,v)+'%';if(v>=100){done=1;clearInterval(iv);G.snd.sfx('stempel');setTimeout(()=>ok(1),500)}}});

const prik=G=>G.mini(mg('Prik de sinaasappel','Zuster Ans: “Vijf keer raak, elke keer een ander plekje.” Tik als de naald boven de stip hangt. Hij trilt. Jij ook.',`<svg class="dial" viewBox="-110 -120 220 230"><circle r="82" cy="20" fill="#d97a1e"/><path d="M-60 -20Q-20 -62 35 -50" stroke="#f3b25a" stroke-width="9" fill="none" stroke-linecap="round" opacity=".7"/><g id="gaatjes"></g><circle id="dot" r="8" fill="none" stroke="#fbefd0" stroke-width="4"/><g id="nd"><path d="M0 0V-22" stroke="#e9ecec" stroke-width="3"/><rect x="-7" y="-62" width="14" height="40" rx="3" fill="#8fa6a0"/><rect x="-10" y="-70" width="20" height="8" fill="#33566b"/></g></svg><button class="big">PRIK</button><p id="msg">&nbsp;</p>`),(m,ok)=>{
 const q=s=>m.querySelector(s),D=schud([-46,-22,4,28,50]);let n=0,x=0,t=0,run=1,l=performance.now();const top=x=>20-Math.sqrt(82*82-x*x),R0=()=>13-n*1.1;const zet=()=>{q('#dot').setAttribute('cx',D[n]);q('#dot').setAttribute('cy',top(D[n])+14)};zet();
 const tick=k=>{if(!m.isConnected||!q('#nd'))return;if(run&&!G.pauze){t+=Math.min(.05,(k-l)/1000)*(1.9+n*.28);x=Math.sin(t)*60+Math.sin(t*3.7)*9;q('#nd').setAttribute('transform',`translate(${x} ${top(x)-14})`)}l=k;requestAnimationFrame(tick)};requestAnimationFrame(tick);
 m.mis=()=>Math.abs(x-D[n]);q('.big').onclick=()=>{if(!run)return;run=0;const hit=Math.abs(x-D[n])<R0();q('#nd').setAttribute('transform',`translate(${x} ${top(x)+12})`);
  if(hit){G.snd.sfx('pluk');q('#gaatjes').innerHTML+=`<circle cx="${D[n]}" cy="${top(D[n])+14}" r="4" fill="#6d2c1f"/>`;n++;q('#msg').textContent=['Raak. Nieuwe plek.','Raak. De sinaasappel geeft geen krimp.','Raak. Nog twee.','Raak. Nog één, en niet zweten.','Raak! Geboren verpleger.'][n-1];if(n==5){setTimeout(()=>ok(1),900);return}zet()}else{G.snd.sfx('fout');straf(G,5);q('#msg').textContent='Mis. Wees blij dat je het op fruit doet.'}setTimeout(()=>run=1,600)}});
/* ---- lancering ---- */
async function lancering(G){
 const {S,area:A,cam}=G,r=A.raket;await G.say('Sterke Tet','Los is los. Stap maar in, tussen de frituur en de kroketten.','Doe Rotterdam de groeten. En zeg dat ze oprotten.');
 G.snd.sfx('raket');A.g.fog.far=700;A.g.fog.near=90;A.flame.visible=true;const p0=r.position.clone();let t=0;
 await new Promise(done=>{G.setCine(dt=>{t+=G.fast?1:dt;const h=t<2.2?Math.random()*.06:Math.min(150,(t-2.2)**2.35*1.5);r.position.set(p0.x,p0.y+h,p0.z);
  if(t<4){cam.position.set(16+Math.random()*.04,1.7,3);cam.lookAt(p0.x,4+h*.8,p0.z)}else{r.visible=false;const q=Math.min(1,(t-4)/6.5);cam.position.set(p0.x-3+q*25,8+h*.72,p0.z+7+q*10);cam.lookAt(p0.x-18-q*50,-q*30,p0.z+30+q*70)}
  if(t>4&&!A.mus){A.mus=1;G.snd.music('raket')}if(t>10.5&&done){done();done=null}})});
 await G.say('','Onder je: glas. Glas tot de horizon. Van hierboven lijkt het verdomme wel een patroon.');
 await G.fade(1);G.setCine(null);r.visible=true;r.position.copy(p0);A.flame.visible=false;A.mus=0;G.snd.music('stil');await G.wait(1.2);await G.go('kamer');
}

// eerste antwoord is het goede, de volgorde wordt geschud
export const EXAMEN=[
 ['Iemand zegt: “Moh, plukkie al?” Wat antwoord je?',['Ken beter','Ja, heel fijn, dank u','Welke app is dat?','Nee, ik heb gewoon verkering'],'Fout. Tevreden zijn is hier een psychisch probleem.'],
 ['Het is “mok” buiten. Wat trek je uit?',['Je trui, want het is benauwd','Je laarzen, want het is droog','Niks, want het vriest','Je conclusies'],'Fout. Mok is benauwd. Zoals dit examen.'],
 ['Je zus trouwt en het is 34 graden. Wat doe je eerst?',['Effe luchie zetten in de kas','Je pak strijken','Een speech schrijven','Naar de kerk'],'Fout. Eerst de kas. De bruiloft ken ook zonder jou, je moeder filmt.'],
 ['Wat is een “veegvarken”?',['Een stoffer','Een luie collega','Een erfenisjager','Een snack bij De Raket'],'Fout. Het is een stoffer. Die collega heet Sjors.'],
 ['Je partij is “doorgedraaid”. Wat nu?',['Vernietigen, en klagen','Vieren met de hele zaal','Nog een rondje draaien','Harder werken, dan lukt het'],'Fout. Doorgedraaid is de container in. Vraag maar aan m’n huwelijk.'],
 ['Je verhuist naar Rotterdam. Wanneer ben je terug?',['Zondag, halfzes','Nooit','Als het mislukt','Met kerst'],'Fout. Zondag. Ma heeft al gehaktballen gedraaid.'],
 ['Je kijkt van de ene naar de andere kant. Wat is een sloot?',['Een familieruzie met water erin','Een natuurgebied','Een waterberging','Een grapje van de gemeente'],'Fout. Vraag maar aan Koos Sloot. Daarginds, tweede steen.'],
 ['Iemand noemt je een “krotekoker”. Hoe reageer je?',['Beledigd, want je bent een rare','Trots, want je kookt goed','Je geeft een recept','Je belt de brandweer'],'Fout. Een krotekoker is een raar figuur. Je bent geslaagd voor dát examen.'],
 ['Hoe laat is “uitslapen”?',['Kwart over zes','Negen uur','Als je wakker wordt','Zondag bestaat niet'],'Fout. Kwart over zes. Daarna is het ziekte.']];
const troonpraat=async G=>{const k='Vrouw achter het loket';await G.say(k,'Patat? Kan niet. Al m’n vet is op. De Troon heb alles opgekocht, die gouden kermistent aan de overkant.','Geen vet, geen patat. Geen vet, ook geen… nou ja. Laat maar. Brandstof.','Ik krijg ze niet weg. Vergunning rond, geld zat. Zoonlief z’n pa is de rector van het College. Tegen die man durft niemand wat te zeggen.');G.S.troon=1;G.snd.sfx('fout');await G.say('Jij','Iedereen heb wel wat te verbergen.')};
const veg=(G,...o)=>o[Math.random()*o.length|0];
const roddel=async(G,k,...l)=>{await G.say(...l);if(!G.S.roddel[k]){G.S.roddel[k]=1}};
const leeg=(k,t)=>async G=>{await G.say('',t);G.S.kleur[k]=1};
const uit=G=>G.go('plein');
export const story={
 async begin(G){const S=G.S;if(S.form||S.bus){if(G.area.id=='plein')await hypo(G);return}
  if(S.loop)await G.say('Jij','Hè. Dit plein weer.','Rustig. Dit keer pak ik gewoon de bus.');
  else await G.say('Jij','Negentien jaar Westland. Vandaag is het klaar.','Kamer in Rotterdam. Twaalf vierkante meter, 940 euro, gedeelde schimmel. Vrijheid, klootviolen!','Alleen nog effe de bus pakken. Hoe moeilijk ken het zijn, godsamme.','Wel opschieten. Teun heeft me ingeroosterd. Als de klok op nul staat, begint m’n dienst.');},
 vaag(S,a){return veg(0,...[
  'Dat ga ik je niet voorkauwen. Praat eens met mensen, die weten hier alles.','Je bent hier opgegroeid. Je hoort dit te weten.','Kijk om je heen. Nee, met je ogen.','Vraag het aan je moeder. O nee, die mag niet weten dat je weggaat.','Denk na. Ik weet dat het zaterdag is, maar toch.','Loop eens ergens naar binnen waar je normaal niks te zoeken hebt.'].map(x=>[x]))[0]+'\n(Nog een keer vragen kost een halve minuut.)'},
 hint(S,a){
  if(a=='kamer')return'Kijk nou maar gewoon even goed rond in je mooie kamer.';if(a=='glas')return'Praat met die grote tomaat.';
  if(!S.bus)return'Loop naar de bushalte. Ja, zelf. Er komt hier niemand je brengen.';if(!S.form)return'Neel staat midden op het plein. Al 120 jaar. Kan haast niet missen.';
  if(S.sap==1)return S.sin.length<4?'Je trilt en zweet: je suiker is te laag. Vier sinaasappels liggen op het plein. Volg de pijl.':'Naar zuster Ans, in het wit, bij de pomp.';if(S.sap==2)return'Zuster Ans wil je nog leren prikken. In een sinaasappel, niet in jezelf.';
  if(!S.werk)return S.trossen<6?'Naar de kwekerij, zes rijpe trossen plukken. Rood is rijp. Groen is groen.':S.brief?'Breng je trossen naar de veiling en laat je naaien door de klok.':S.briefvraag?'De veilingbrief ligt in de zuipkeet, rechts in de kas. Onder het leeg goed. Er is drie keer leeg goed.':'Zes trossen? Meld je bij Teun, voor in de kas.';
  if(!S.feest){if(!S.bandje)return !S.jordy?'Je hebt een Teejater-bandje nodig. Op het bankje bij De Ouwe Droog ligt iemand die er één om heeft.':!S.water?'Haal een glas water in De Ouwe Droog.':S.water==1?'Breng dat glas water naar Jordy, op het bankje.':'De pincode, in deze volgorde: flessies Heineken op de pomp, rooie flügels bij het bankje plus één, blauwe bij de kerkdeur.';
   if(!S.shirt)return S.kaart?"Lever je spaarkaart in bij 't Haantje voor een net bloesje.":'In De Tuinen kun je werken voor een spaarkaart. Het heet daar een bijbaan.';return"Naar 't Teejater. Kees wacht, en de zaal kan geen stilte aan."}
  if(!S.familie)return'Drie roddels: Riek, Bep en Neel. Streep op het kerkhof weg wie je opa níét kan zijn. Dan naar de koster.';
  if(!S.bus2)return'Je hebt alles. Naar de bus!';if(!S.sleutel)return'Westland College, onderaan het plein. Kun je eindelijk een keer slagen.';if(!S.zwinkels)return'De Raket staat op grond van Eén Zwinkels. Magere man, sjaal, vlak bij De Raket.';if(!S.subsidie)return'Zwinkels tekent alleen voor subsidie. Zoek een ambtenaar. Die staat bij de Ranch in de weg.';if(!S.tet)return S.vast?'Het dak blijft staan. Praat met Tet.':S.tetvraag?'Er staat een stapel papier bij de Ranch die nergens anders goed voor is.':'De Ranch. Zoek een man van twee meter dertien.';if(S.subsidie<2)return'Zwaai met het subsidieformulier naar Eén Zwinkels.';if(!S.vet)return !S.troon?'De Raket heeft brandstof nodig. Vraag aan het loket.':S.troon>1?'De Troon is dicht. Haal je frituurvet op bij het loket van De Raket.':Object.keys(S.tip).length<3?'De rector heeft iets te verbergen. Praat met Sjonnie uit Den Haag, de patatprins van De Troon en de koster.':'Je weet genoeg. Zeg de rector in z’n gezicht waar hij écht vandaan komt. Hij staat voor het College.';return'Naar De Raket. Tet staat er al.'},
 dress(A,S){ // zet spullen goed volgens de voortgang
  if(A.id=='kas')A.trossen.forEach((t,i)=>{const o=(S.geplukt||[]).includes(i);t.off=o;t.g.visible=!o});
  if(A.id=='keet')A.hoop.forEach((t,i)=>{const o=S.hoop.includes(i);t.off=o||!S.briefvraag;t.g.visible=!o});
  if(A.id=='super')A.schap.forEach((t,i)=>{t.g.visible=S.plak.includes(i);t.off=!S.baan||S.plak.includes(i)});
  if(A.id=='ranch'){A.vast=S.vast;A.tet.visible=!S.tet;A.it.find(i=>i.id=='tet').off=!!S.tet;const d=A.dos;if(S.vast){d.position.set(0,.05,-7.2);A.dosW.x=0;A.dosW.z=-7.2;A.it.find(i=>i.id=='dossier').off=true}}
  if(A.id=='plein'){A.sin.forEach((t,i)=>{const o=S.sap!=1||S.sin.includes(i);t.off=o;t.g.visible=!S.sin.includes(i)&&S.sap<2});A.troon.visible=S.troon<2;A.puin.visible=S.troon>1;A.tet.visible=!!S.tet;const j=!!S.bandje;A.jordy.visible=!j;const i=A.it.find(i=>i.id=='jordy');i.off=!!S.bandje;for(const k of['rood','groen','blauw'])A.it.find(i=>i.id==k).off=!!S.bandje}
  if(A.id=='kamer'){A.it.find(i=>i.id=='deur').off=!(S.kamer.raam&&S.kamer.koelkast&&S.kamer.bed)}
 },
 // de tijd is om
 async teLaat(G){const S=G.S;G.snd.sfx('klok');await G.say('Teun van der Kluit','ZES UUR! Waar blijf je, lampelul? De tomaten staan te gillen!');
  const a=await G.ask('Teun van der Kluit',['Nou? Kom je nog?','Alwéér? Je zou toch meteen komen?','Dit is de laatste keer dat ik bel. Sinds de vorige keer.'][Math.min(2,S.rek)],['Smeken om vijf minuten','Opgeven en gaan werken']);
  if(a==0){S.rek++;await G.say('Teun van der Kluit','Vijf minuten. Trek ik van je loon af. En van je vakantie. En van je verjaardag.');return}
  await G.say('','Je trekt je klompen aan. Je zegt tegen jezelf dat het maar voor één zaterdag is.');await G.end(1)},
 enter:{
  plein:hypo,
  async kas(G){if(!G.S.kasin){G.S.kasin=1;await G.say('','48 graden. De ruiten zweten. Jij ook.')}},
  async kamer(G){G.S.kamer={};G.refresh();await G.say('','Stilte. Geen klok, geen kas, geen oom.');await G.say('Jij','Het is gelukt. Ik ben WEG. Godsamme, ik ben gewoon weg!')},
  async glas(G){G.snd.sfx('alien')}
 },
 act:{
 plein:{
  async bus(G){const S=G.S;
   if(!S.bus){await G.say('Buschauffeur','Rotterdam? Heb je een uitreisformulier? Drie stempels: Werk, Familie, Feest.','Zonder stempels kom je d’r niet in, al ga je op je klere kop staan. Da’s geen regel, zo doene we het gewoon.','Neel heb de formulieren. Die staat hier al sinds de verf nat was.');S.bus=1;return}
   if(!all(S)){await G.say('Buschauffeur','Nog geen drie stempels? Dan ga je maar lekker aan het werk, zak hooi.');return}
   if(S.sap<3){await G.say('Buschauffeur','Jij trilt als een rietje. Zo neem ik je niet mee. Eerst sinaasappels, dan zuster Ans.');return}
   if(!S.bus2){await G.say('Buschauffeur','Drie stempels. Keurig. Jammer.','Lijn 31 is wegbezuinigd. Drie minuten geleden. Ja, tering voor je. Ik sta hier alleen nog uit gewoonte.','Lijn 30 rijdt nog wel. Over twee minuten.');const h=await G.ask('Buschauffeur','Die gaat naar Den Haag.',['Dan nog liever dood','DEN HAAG?!']);await G.say('Buschauffeur',h?'Ja, sorry. Ik moet het van de gemeente zeggen.':'Dat zegt iedereen. Hij rijdt al zes jaar leeg heen.','Vervangend vervoer is De Raket. Ja, de snackbar. Wat dacht jij dan dat het was?','Voor de sleutel moet je examen doen op het Westland College.');S.bus2=1;return}
   await G.say('Buschauffeur','Ik ben niet meer in dienst. Ik ben nu decor.')},
  hotel:G=>G.S.form?G.go('hotel'):G.say('Jij','Overnachten? Ik ga juist WEG.'),
  async hagenees(G){const S=G.S,k='Sjonnie uit Den Haag';
   if(S.haag&&S.troon==1&&!S.tip.sjon){S.tip.sjon=1;await G.say(k,'Zeg, die lange daah bè die school. Die met die das. Die ken ik!','Kaâhltje! Zat bè mè in de klas, op de Leyweg. Schèt aan tomate, die gozâh. Wat doet die nâh hieâh?');await G.say('Jij','…Interessant.');return}
   if(!S.haag){S.haag=1;await G.say(k,'Zeg ouwe, waah is hieâh het strand? Ik ben bij die rotonde vekeâhd gegaan.','Dat was in 2019.');const a=await G.ask(k,'Wat kèk je nâh?',['Een Hagenees. Bah.','Ga terug naar je ministerie']);
    await G.say(k,a?'Ministerie? Ik ben van de Schildâhswèk, pannekoek. Ik heb nog nooit een ministeâh gezien.':'Bah? Jullie ruike naah broeikas en gierigheid, tomatenkweekâh!');await G.say('Jij','Jullie eten ónze tomaten.');await G.say(k,'Ja. En ze smake naah wateâh.','(Er valt een stilte. Zelfs de duiven kijken weg.)');return}
   await G.say(k,...veg(G,['Westlandâhs in Den Haag hâh je zo. Die parkeâhe op de stoep en vrage of het tarief een grap is.'],['Weet je wat het mooiste is aan het Westland? De weg naah Den Haag.'],['Jullie zègge altèd dat we arrogant zèn. Kloâhpt. Maah met reden.']))},
  async neel(G){const S=G.S,n=S.loop?'Neel (je denkt: Neel)':'Neel';
   if(!S.bus){await G.say(n,S.loop?'Moh. Plukkie al? Bzzt.':'Moh. Plukkie al?','Ik sta hier sinds 1904. Effe op de bus wachten, zei ik nog. Klerebus.');return}
   if(!S.form){await G.say(n,'Een uitreisformulier? Och kind. Ik heb er zelf ook één gehad.','Drie stempels.\nWERK. FAMILIE. FEEST.\nMeer is er hier niet.','Waar je ze haalt? Dat weet je best. Je woont hier al negentien jaar, lapslans.');S.form=1;G.snd.sfx('goed');G.refresh();await G.say('','Je hebt een uitreisformulier. Er zit een koffiekring op uit 1931.');return}
   if(!S.familie){await roddel(G,'neel',n,'Jouw opa? Die dronk geen druppel. Zonde van het geld.','Alleen op begrafenissen. Dan was het gratis.');return}
   await G.say(n,'Bijna weg? Dat zei ik in 1904 ook. Toen kwam er een licht uit de lucht, en ineens was ik geverfd.')},
  async riek(G){if(!G.S.form){await G.say('Tante Riek','Ik zeg niks hoor. Maar ik heb wel wat gehoord. En ik zeg het tegen iedereen.');return}
   await roddel(G,'riek','Tante Riek','Van wie jij er één bent? Ik zeg niks. Maar jouw opa had hoogtevrees.','Die is z’n leven lang nooit op een kasdek geweest. Stond ie onderaan te schelden: “Kolere, wat hoog!”')},
  async bep(G){if(G.S.roddel.bep){await G.say('Bep','M’n nicht is met een Hagenees getrouwd. We zeggen dat ze overleden is. Dat ligt makkelijker met kerst.');return}if(!G.S.form){await G.say('Bep','Ik ga niet over een ander praten. Kom eens dichterbij.');return}
   await roddel(G,'bep','Bep','Jouw opa had nooit ruzie met de buren. Hij sprak ze gewoon veertig jaar niet.','Da’s geen ruzie. Da’s rust. Behalve toen die schijtlollige lichten boven z’n kas hingen. Toen zwaaide ie.')},
  ...Object.fromEntries([['Leen Lucht, 1899-1961','Viel door het kasdek. Het glas was duurder.'],['Koos Sloot, 1901-1974','Procedeerde 32 jaar over dertig centimeter sloot. Gewonnen. Hij ligt er nu in.'],['Arie Afterbakkie, 1910-1969','Ging nog ééntje halen.'],['Piet Peen, 1905-1988','Liet alles na. Aan zichzelf.']].map(([n,t],i)=>['graf'+i,async G=>{await G.say(n,t);G.S.graf[i]=1}])),
  async kerkdeur(G){await G.say('','Op slot. Er hangt een briefje: “God is overal. Behalve woensdag, dan is het markt.”')},
  async koster(G){const S=G.S;if(S.troon==1&&!S.tip.boek&&S.form){S.tip.boek=1;await G.say('De koster','De rector? Die wou per se in ons doopboek staan. Met terugwerkende kracht.','Bij geboorteplaats staat “’s-G”, en dan een hele dikke inktvlek. ’s-Gravenzande, zei ie. Maar hij werd er wel rood bij.');if(!S.familie)await G.say('De koster','Maar goed. Waar kwam jij voor?');else return}if(!S.form){await G.say('De koster','Zondag twee keer. Doordeweeks mag je zelf weten hoe je je schaamt.');return}
   if(S.familie){await G.say('De koster','Piet Peen z’n kleinkind. Je hebt z’n neus. En hopelijk z’n geld niet, want dat is van de kerk.');return}
   const n=Object.keys(S.roddel).length;await G.say('De koster','Een familiestempel. D’r is maar één vraag die telt: van wie ben jij d’r één?');
   if(n<3)await G.say('De koster',`Je weet het zelf niet eens? Vraag rond. Er wordt hier genoeg geluld.`,'De kandidaten liggen hiernaast. Die lullen niet meer.');
   const o=['Leen Lucht','Koos Sloot','Arie Afterbakkie','Piet Peen','Eh… ik kom nog terug'],a=await G.ask('De koster','Nou? Wie was je opa?',o);
   if(a==4)return;if(a==3){await G.say('De koster','Piet Peen. Ja, dat zie ik. Je kijkt alsof ik iets van je wil lenen.','Dan ben je dus familie van iedereen hier. Ook van je ex.');await stamp(G,'familie','STEMPEL: Familie. Je weet nu wie je bent. Het valt tegen.')}
   else{G.snd.sfx('fout');straf(G,60);await G.say('De koster',['Leen? Die viel van een kasdek. Jouw opa durfde de stoep niet eens op.','Koos? Die had met iedereen ruzie. Vraag Bep nog es.','Arie? Die zoop. Vraag Neel nog es.'][a],'Je eigen opa niet kennen, op heilige grond. Wat ben jij een ongelofelijke lampelul.')}},
  async ans(G){const S=G.S,k='Zuster Ans';
   if(!S.sap){await G.say(k,'Wijkverpleging Westland. Ik heb vandaag 41 adressen en zes minuten per adres. Dus schiet op of word ziek.');return}
   if(S.sap==1&&S.sin.length<4){await G.say(k,'Je ziet zo wit als m’n jas. Suiker te laag? Eten! Sinaasappels liggen hier over het hele plein.',`Je hebt er ${S.sin.length}. Haal er vier.`);return}
   if(S.sap==1){await G.say(k,'Vier. Mooi. Opeten, drie stuks. Hup.');G.snd.sfx('pluk');await G.say('','Je eet drie sinaasappels alsof iemand ze terug wil.');await G.say(k,'Suiker te laag? Dan eet je. Dan spuit je NIET. Insuline maakt het alleen maar erger.');await G.fade(1);await G.wait(.7);await G.fade(0);S.sap=2;G.refresh();await G.say('','Een kwartier later. Het plein staat weer stil. Dat deed het altijd al.');await G.say(k,'Gemeten: weer netjes. En nou je toch zit: je prikt als een tuinder. Dus oefenen.','Niet op jezelf. Op nummer vier. Zo leerden wij het vroeger ook, op een sinaasappel.')}
   if(S.sap==2){await prik(G);S.sap=3;G.snd.sfx('goed');await G.say(k,'Keurig. Die sinaasappel is nu beter verzorgd dan half Naaldwijk.','Er zit een rekening bij. Nee joh. Jawel.');return}
   await G.say(k,'Eet op tijd. En neem altijd iets zoets mee. In Rotterdam verkopen ze alleen haver.')},
  async tedward(G){const S=G.S,k='Tedward Koornicht';
   if(!S.ted){S.ted=1;await G.say(k,'Tedward Koornicht, aangenaam. Mooi plein. Wat mot het kosten?','De kerk heb ik al een bod op gedaan. Goeie toren, goed zichtbaar vanaf de weg. Parkeren ken op het kerkhof.');
    const a=await G.ask(k,'En jij? Ben jij toevallig te koop?',['Nee','Wat biedt u?','De kerk is niet te koop']);await G.say(k,['Jammer. Dan neem ik alleen je schaduw. Daar ken een servicebalie in.','Drie zegels en een dinerbon. Laatste bod. Morgen twee zegels.','Alles is te koop. Ik heb gisteren de donderdag overgenomen.'][a]);return}
   await G.say(k,...veg(G,['Ik zoek nog een maan. Goed bereikbaar, weinig concurrentie.','Er vloog er vannacht één over met lampies. Die had blijkbaar hetzelfde idee.'],['Weet je wat dit plein mist? Een tweede plein. Met mijn naam erop.'],['De pomp doe ik dicht op maandag. Water is een versproduct.']))},
  async zwinkels(G){const S=G.S,k='Eén Zwinkels';
   if(S.subsidie==2){await G.say(k,'Je staat nou al elf seconden op m’n grond. Ik hou het bij.');return}
   if(S.subsidie==1){await G.say('Jij','Ik heb hier een formulier voor subsidie op…');await G.say(k,'WAAR MOT IK TEKENEN.','(Hij heeft al getekend. Vier keer. Ook voor z’n buurman, en die z’n deel houdt ie zelf.)','Overpad geregeld. En krijg ik die pen? Nee? Dan hou ik de dop.');S.subsidie=2;G.snd.sfx('stempel');G.refresh();await G.say('','OVERPAD GEREGELD. Eén Zwinkels heeft vandaag 40.000 euro verdiend en zich beklaagd over de inkt.');return}
   if(!S.sleutel){if(!S.zw){S.zw=1;await G.say(k,'Eén Zwinkels. Ja, Eén. Da’s m’n voornaam.','Eerst heette ik Adrie. Maar dat was te duur.','A-drie. Drie! Wat moet een mens met drie? Dus ik heb er twee ingeleverd bij de gemeente. Kreeg ik nog leges terug ook.','M’n broer Tweewes heeft hetzelfde gedaan. Die loopt nou in de bijstand.','M’n dochter trouwt zaterdag. Entree vijftien euro. Familie zeventien vijftig, die blijve langer plakken.');return}
    await G.say(k,...veg(G,['Ik droog m’n theezakkies aan de lijn. Van de buurman. Zijn lijn, zijn theezakkies.'],['De kerstboom huur ik uit in juni. Dan is de vraag laag, maar de sukkels benne er altijd.'],['Ik heb m’n eigen zoon ontslagen en teruggehuurd als stagiair. Scheelt een kerstpakket.'],['Dat bankie is van mij. De zon erop ook. Schaduw is all-in.']));return}
   if(!S.zwinkels){await G.say(k,'De Raket lostrekken? Van MIJN grond? Me reet!','M’n opa kocht dit stukkie in 1958 voor een krat bier. Leeg. Het statiegeld heb ie zelf nog geïnd.');const a=await G.ask(k,'Wat schuift het?',['Vijftig euro','Een goed gevoel','Is er niks wat je gratis wil?']);
    await G.say(k,['Vijftig? Voor vijftig euro sta ik niet eens op. Ik lig ook niet, dat slijt.','Een goed gevoel. Ken je dat storten?','Gratis? GRATIS? Daar krijg ik gewoon rode wangen van.'][a],'Weet je waar ik wél voor teken? Subsidie. Kan me geen reet schelen waarvoor.','Zoek maar een ambtenaar. Die staan altijd ergens bij wat ze zelf hebben tegengehouden.');S.zwinkels=1;return}
   await G.say(k,'Geen subsidie, geen overpad. En ga van die tegel af, die is nieuw. Uit 1974.')},
  ...Object.fromEntries([0,1,2,3].map(i=>['sin'+i,async G=>{const S=G.S;S.sin=[...S.sin,i];G.snd.sfx('pluk');G.refresh();const n=S.sin.length;await G.say('',['Een sinaasappel. Geïmporteerd. In het Westland is dat landverraad.','Nog één. Je ziet inmiddels twee kerktorens.','Drie. De kerktorens zwaaien naar je.','Vier sinaasappels! Snel naar zuster Ans, bij de pomp.'][n-1])}])),
  async troon(G){const S=G.S,k='De Patatprins';
   if(S.troon>1){await G.say('','Hier stond De Troon. Er staat nog één plastic kroontje. En een rekening van Zwinkels voor het puin.');return}
   await G.say(k,...veg(G,['Welkom bij De Troon. Patat met bladgoud, 38 euro. Mayo is optioneel, net als fatsoen.'],['Bij De Raket eten ze met hun handen. Hier ook, maar dan met een pink omhoog.']));
   if(S.troon==1){const a=await G.ask(k,'Verder nog iets, onderdaan?',['Hoe kom je aan al dat geld?','Je tent moet dicht']);
    if(a)await G.say(k,'Dicht? HAHA. Bel m’n vader maar. Die is rector. Die heb de burgemeester nog laten zittenblijven.');
    else await G.say(k,'Van pa. Pa regelt alles. Rare vogel hoor, pa. Als ie droomt, roept ie “kap nâh, ouwe!” en dan bestelt ie een halve ooievaar.','Als ik vraag wat dat is, krijg ik ineens honderd euro.');S.tip.zoon=1}},
  async rector(G){const S=G.S,k='De rector';
   if(S.troon>1){await G.say(k,'Zeg het tegen niemand, hè ouwe. Eh. Beste leerling.');return}
   if(S.troon<1){await G.say(k,'Rector doctor Van Zwets tot Zwam. Ik ben een rasechte Westlander, al generaties lang.','Dat vroeg je niet? Ik zeg het altijd meteen. Voor de zekerheid.');return}
   await G.say(k,'De Troon sluiten? De zaak van m’n eigen zoon? Eruit. Van m’n plein.');const o=schud(['Uw diploma komt uit een pak hagelslag','U komt uit Den Haag','U eet stiekem bij De Raket','U bent gewoon een heel lange leerling','U heeft nog nooit een tomaat geplukt']),a=await G.ask(k,'Of dacht je dat je iets van me wist?',[...o,'Niks. Laat maar']);
   if(a==5)return;if(o[a]!='U komt uit Den Haag'){G.snd.sfx('fout');straf(G,60);await G.say(k,{'Uw diploma komt uit een pak hagelslag':'Een pak muesli. En dat weet iedereen al.','U eet stiekem bij De Raket':'Wie niet? Volgende.','U bent gewoon een heel lange leerling':'Flauw. En pijnlijk dichtbij. Maar nee.','U heeft nog nooit een tomaat geplukt':'Ik heb er mensen voor. Heel normaal hier.'}[o[a]],'Nablijven. Eén minuut.');return}
   await G.say(k,'…','Wie heb je dat verteld?','(Zijn gezicht vertrekt. Z’n klinkers ook.)','Allejezus, joh. Hâh toch je kâhs! As ze dat hieâh hore ben ik dâhd! Ze zette me op lèn dâhtig!');const b=await G.ask(k,'Wat wil je hebbe?',['De Troon weg. Vandaag nog','Alles. En een tien voor aardrijkskunde']);
   await G.say(k,b?'Die tien ken je vergete. Maah die tent haal ik zelf wel neâh.':'Goed. Goed! M’n ège zoon. Nâh ja, hij had toch al een vier voor economie.');await G.fade(1);S.troon=2;G.snd.sfx('stempel');G.refresh();await G.wait(.3);G.snd.sfx('fout');await G.wait(.6);await G.fade(0);await G.say('','Aan de andere kant van het plein klinkt een krak. Dan een lange zucht van goud plastic.','DE TROON IS GEVALLEN. Iemand bij De Raket gaat hier heel blij mee zijn.')},
  async haantje(G){const S=G.S;if(S.shirt){await G.say("Verkoper van 't Haantje",'Staat je goed. Je lijkt net een neef van mezelf. Ben je waarschijnlijk ook.');return}
   await G.say("Verkoper van 't Haantje","Welkom bij 't Haantje! Bakkie erbij?",'Bloessie voor vanavond zeker? We hebben ze in ruit, streep en ruit.');
   if(S.kaart){await G.say("Verkoper van 't Haantje",'Een volle spaarkaart van Schraper? Dat is hier harder dan de euro. Doen we!');S.shirt=1;G.snd.sfx('goed');await G.say('','Je hebt een net bloesje. Hetzelfde als alle andere mannen in het Westland. Je bent nu onzichtbaar.')}
   else await G.say("Verkoper van 't Haantje",'Geen geld bij je? Geen zegels ook? Dan is het kijken, kijken, niet kopen.')},
  async raket(G){const S=G.S;
   const vet='Vrouw achter het loket';if(S.troon>1&&!S.vet){await G.say(vet,'De Troon… weg? Echt weg?','(Ze pinkt een traan weg met een servetje. Het servetje kost tien cent.)','Hier. Veertig liter frituurvet uit 1958. Daar kom je de dampkring mee uit.');S.vet=1;G.snd.sfx('goed');G.refresh();return}
   if(S.sleutel&&S.tet&&S.subsidie==2&&!S.vet){await G.say(vet,'Je hebt alles, behalve vet. Zonder vet geen vlucht.');if(!S.troon)await troonpraat(G);return}
   if(S.sleutel&&S.tet&&S.subsidie<2){await G.say('Eén Zwinkels','HO. Van m’n grond af met die poten. Eerst papieren.');return}
   if(S.sleutel&&S.tet){await G.say('Jij','De snackbar staat vastgeroest sinds 1958.');await G.say('Sterke Tet','Touw erom. Ik trek, jij doet alsof.');await trek(G);await lancering(G);return}
   if(S.sleutel){await G.say('Vrouw achter het loket','Je hebt de sleutel! Alleen zit ie vast aan de grond. Zestig jaar frituurvet, da’s sterker dan beton.','Je hebt Sterke Tet nodig, van de Ranch. En Eén Zwinkels moet het goedvinden, want die schraalhans bezit de grond eronder.');if(!S.troon)await troonpraat(G);return}
   const a=await G.ask('Vrouw achter het loket','Zeg het maar.',['Patatje oorlog','Waarom heeft deze snackbar vinnen?','Niks']);if(S.form&&!S.troon&&a<2){await troonpraat(G);return}
   if(a==0)await G.say('Vrouw achter het loket','Patatje oorlog. Met mayo, pinda en een erfeniskwestie. Eet smakelijk.');
   if(a==1)await G.say('Vrouw achter het loket','Voor de sier.','(Achter haar telt iets piepend af in een taal met veel klikjes. Ze zet er een frituurmandje overheen.)')},
  async college(G){const S=G.S,w='Docent Verzorgend Weggaan';
   if(!S.bus2){await G.say('Bordje op de deur',all(S)?'Drie stempels? Eerst afmelden bij de bus. Daarna examen. Volgorde is ook een vak.':'WESTLAND COLLEGE\nUitreisexamens alleen op vertoon van drie stempels. Kauwgom in de bak. Dromen ook.');return}
   if(S.sleutel){await G.say(w,'Je bent geslaagd. Dat was nooit de bedoeling, maar gefeliciteerd.');return}
   await G.say(w,'Uitreisexamen. Vijf vragen. Eén fout en je begint opnieuw. Net als je vader.');
   for(const[q,o,f]of schud(EXAMEN).slice(0,5)){const op=schud(o),a=await G.ask(w,q,op);if(op[a]!=o[0]){G.snd.sfx('fout');straf(G,30);await G.say(w,f,'Zakken is geen schande. Blijven zitten wel. Kom maar terug.');return}G.snd.sfx('goed')}
   await G.say(w,'Geslaagd! Hier is de sleutel van De Raket.','Alleen: de grond eronder is van Eén Zwinkels. Zonder zijn krabbel kom je geen centimeter van de aarde.');S.sleutel=1},
  async jordy(G){const S=G.S;
   if(S.bandje){return}
   if(!S.jordy){await G.say('','Een jongen op een bankje. Lijkbleek. Om hem heen lege flügels. Mensen lopen door. Eén zegt “heb ie weer mooi z’n best gedaan”. Een ander maakt een foto.');
    await G.say('Jordy','Kben nie zat. Kben Jordy.','Vijftien. Bijna. Nee, geweest. We zatte in de keet van me oom, bij de kwekerij. Pa had de krat zelluf gebracht.');S.jordy=1;
    await G.say('Jij','Vijftien en nou al as een bal. Die jongen komt er wel.','Hé. Hij heb een Teejater-bandje om. Even oplappen, dan is ie vast in een goeie bui.');if(!S.water)return}
   if(!S.water){await G.say('Jordy','Alles draait. Ook de kerk. Is dat normaal, van de kerk?');await G.say('Jij','Rustig, kampioen. Ik haal effe een watertje voor je.');return}
   if(S.water==1){await G.say('','Je helpt hem overeind en geeft hem kleine slokjes water.');S.water=2;await G.say('Jordy','Held. Bandje is voor jou, als je me moeder belt. Tillefoon zit op slot.','De code is wat we ophadden. Eerst de Heineken. Dan de rooie, maar daar heb ik d’r één van in de sloot gepleurd, die telt mee. Dan de blauwe.','Staat allemaal nog ergens. We benne overal geweest. Bij het water. Bij de kerk. Hier, blijkbaar.')}
   if(S.pin||await pin(G)){S.pin=1;await G.say('Moeder van Jordy','Is ie zat? Ach joh. Precies z’n vader. Leg ’m effe op z’n zij. Hij mot om zes uur in de kas.');
    let a=await G.ask('Moeder van Jordy','Mot ik ’m komen halen?',['Ja, hij ligt in de weg','Nee hoor, hij ligt lekker']);await G.say('Moeder van Jordy',a?'Lekker? Op dat bankie? Dat is van Zwinkels! Die rekent per uur! Ik kom eraan.':'Ik kom al. Effe m’n sloffen zoeken. En de emmer.');
    await G.fade(1);S.bandje=1;G.refresh();await G.wait(.6);await G.fade(0);await G.say('','Ze komt, op sloffen, met een emmer en een kruiwagen. Ze heeft dit vaker gedaan.','Jordy drukt je vanuit de kruiwagen z’n Teejater-bandje in de hand. “Tot vrijdag, maat.”')}},
  rood:leeg('rood','Vier lege rooie flügels, netjes op een rij. Zoete limonade met een kater erin.'),groen:leeg('groen','Twee lege flessies Heineken op de rand van de pomp. Een monument op een monument.'),blauw:leeg('blauw','Eén lege blauwe flügel, tegen de kerk aan. Voor de Heer.'),
  kas:G=>G.S.form?G.go('kas'):G.say('Jij','Ik ga daar niet heen. Ik ga met de BUS.'),veiling:G=>G.S.form?G.go('veiling'):G.say('Jij','Ik heb niks te veilen. Behalve m’n jeugd.'),ranch:G=>G.S.form?G.go('ranch'):G.say('Jij','Geen cowboys vandaag. Bus.'),
  droog:G=>G.go('droog'),super:G=>G.go('super'),
  async teejater(G){const S=G.S;if(!S.form||!S.bandje){await G.say('Uitsmijter','Geen bandje, geen feest.',S.form?'Ze benne op. D’r lopen er nog wel een paar rond. Of leggen.':'Heb je überhaupt een formulier?');return}
   if(!S.shirt){await G.say('Uitsmijter','Bandje is goed. Maar moet je jezelf nou zien. Je ruikt naar kas.','Kom maar terug als je eruitziet als iedereen.');return}await G.go('teejater')}
 },
 kas:{uit,
  async teun(G){const S=G.S;if(S.werk){await G.say('Teun van der Kluit','Ga je weg? En wie doet dan de zaterdag?');return}
   if(S.trossen>=6&&S.brief){await G.say('Teun van der Kluit','Brief? Mooi. Pleur op naar de veiling dan. Daar geven ze je een stempel. Van mij krijg je niks, ik heb het zwaar.','(Hij stapt in een bus van 90.000 euro.)');return}
   if(S.trossen>=6){await G.say('Teun van der Kluit','Zes trossen. M’n oma deed dat met één hand, en met de andere zat ze te bevallen.','Voor de veiling mot je een veilingbrief hebben. Die leg in de keet. Geloof ik.','Vrijdag nog gezien. Toen was ie nog droog.');S.briefvraag=1;return}
   await G.say('Teun van der Kluit','Jij komt werken? Mooi. Zes rijpe trossen. Ze zitten verstopt tussen het groen, loop alle paadjes na.','Betaling gaat per tros, min gereedschap, min zuurstof, min gejank. Rauzen, zak hooi!')},
  async marek(G){await G.say('Marek','Elf jaar tijdelijk hier. Ik huur bed van uitzendbureau, uitzendbureau huurt mij van baas, baas huurt huis aan uitzendbureau.','Is heel duurzaam. Geld blijft in kringloop.','Ik slaap in het Polenhotel, poort onderaan het plein. Als je een keer wil zien waar je huurprijs vandaan komt.');
   const a=await G.ask('Marek','Jij gaat weg uit het Westland?',['Ja, voorgoed','Waarom ga jij niet weg?']);if(a==0)await G.say('Marek','Mooi. Zij klagen hier over mensen die komen. Nooit over tomaten die blijven hangen als wij weg zijn.');else await G.say('Marek','Als ik ontslag neem, ben ik ook huis kwijt. Dat heet hier: all-in.')},
  async dozen(G){await G.say('','Er staat “BLOEMEN”. Het rammelt niet, het ritselt niet, en het kost meer dan de kas.');const a=await G.ask('','Wat doe je?',['Doos openmaken','Ik heb niks gezien']);
   if(a==0)await G.say('Teun van der Kluit','AFBLIJVEN! Dat is… bloemenvoeding.','Heel goeie bloemenvoeding. De buurman heeft er een zwembad van. En een celstraf.');else await G.say('','Correct. Je bent geboren en getogen.')},
  async keet(G){if(G.S.bandje&&G.S.werk){await G.say('Bordje op de deur','KEET DICHT wegens schoonmaak. Getekend: de moeder van Jordy.\n(Eronder, in een ander handschrift: “t/m vrijdag”.)');return}await G.go('keet')},
  async klimaat(G){await G.say('Klimaatcomputer','TEMPERATUUR PLANTEN: OPTIMAAL\nTEMPERATUUR PERSONEEL: NIET INGESTELD\nVERBINDING MET MOEDERSCHIP: STABIEL','Moederschip. Zal wel een merk zijn.')},
  ...Object.fromEntries([0,1,2,3,4,5,6].map(i=>['tros'+i,async G=>{const S=G.S;if(S.trossen>=6)return G.say('','Zes is genoeg. Overwerk is hier geen woord, maar je mag ermee beginnen.');S.geplukt=[...(S.geplukt||[]),i];S.trossen++;G.snd.sfx('pluk');G.refresh();
    if(S.trossen==1)await G.say('','Een tros. Nog vijf. Je handen zijn nu voor altijd groen.');if(S.trossen==4)await G.say('Teun van der Kluit','Ken het wat harder, klojo? Dit is geen wellness!');if(S.trossen==6)await G.say('','Zes trossen. Je rug is nu 61.')}]))
 },
 keet:{uit:G=>G.go('kas'),
  async rinus(G){const S=G.S,k='Rinus, keetbaas';if(S.rin){await G.say(k,...veg(G,['Leeftijd? We hebben een ondergrens. Je mot bij de tap kenne.'],['Statiegeld gaat in de pot. De pot gaat in de tap. Kringloop, noeme ze dat.'],['Vorig jaar mot er één z’n maag leeg in het ziekenhuis. Dertien was ie. Hebben we een bordje voor opgehangen.']));return}
   S.rin=1;await G.say(k,'Moh! Welkom in de keet. Pilsje? Het is al elf uur. ’s Ochtends, ja.','Vierentwintig ben ik. Begonnen op m’n dertiende. Nou geef ik het door aan de jeugd.');const a=await G.ask(k,'Mooi toch, zo’n traditie?',['Hoe oud is de jongste hier?','Is er wel toezicht?']);
   await G.say(k,...(a?['Tuurlijk is er toezicht. Oom Arie. Daar, op de bank.','Hij heb z’n ogen dicht, maar hij hoort alles.']:['Dertien. Maar hij is groot.','Z’n lever ook, zei de dokter.']));await G.say('Jij','Volgens mij staat m’n naam hier nog ergens in de bar gekrast.');if(S.briefvraag&&!S.brief)await G.say(k,'Veilingbrief? Kolere. Zal wel ergens ónder leggen.')},
  async arie(G){await G.say('Oom Arie, toezicht','…zzz… nog ééntje dan… zzz…','(Op z’n trui staat: VERTROUWENSPERSOON.)')},
  async regels(G){await G.say('Keetregels','1. Om elf uur een glas water.\n2. Het water is op.\n3. Pa weet ervan.\n4. Pa heb het gebracht.')},
  async koelkast(G){await G.say('','Achtenveertig bier. Eén tomaat. Een briefje van iemands moeder: “Eten jullie ook wat?”','Het briefje is van 2011.')},
  ...Object.fromEntries([0,1,2].map(i=>['hoop'+i,async G=>{const S=G.S;S.hoop=[...S.hoop,i];if(S.hoop.length==3)S.brief=1;G.snd.sfx('stap');G.refresh();const n=S.hoop.length;await G.say('',['Je ruimt 46 lege flessen op. Statiegeld: meer dan je bij Teun verdient.','Weer 52 stuks. Onderop een schoolrooster, een fietssleutel en een half gebit. Een melkgebit.','Onder de laatste hoop ligt de veilingbrief. En een geboortekaartje, van iemand die hier vrijdag zat.'][n-1]);if(n==3){S.brief=1;G.snd.sfx('goed');G.refresh();await G.say('Jij','Hebbes. Wat een klerezooi. Ik word er bijna sentimenteel van.')}}]))},
 veiling:{uit,
  async meester(G){const S=G.S;if(S.werk){await G.say('Veilingmeester','Volgende!');return}if(S.trossen<6){await G.say('Veilingmeester','Je komt met lege handen naar een veiling. Ga plukken, lampelul. Kwekerij Van der Kluit.');return}
   if(!S.brief){await G.say('Veilingmeester','Zonder veilingbrief geen klok. Regels zijn regels, klootviool. Teun weet waar die brief leg.');return}
   await G.say('Veilingmeester','Zes trossen Van der Kluit! De klok loopt af. Wie het eerst drukt, heeft ze.','Druk op tijd, dan krijg je je stempel. Druk te laat, dan gaan ze de container in. Traditie.');await klok(G);
   await G.say('Veilingmeester','Verkocht! Opbrengst: € 1,80.','Min fust, min klokgeld, min koeling, min kouwe drukte. Je bent ons nog € 4,35 schuldig.');await stamp(G,'werk','STEMPEL: Werk. Je hebt gewerkt, verlies gemaakt en geklaagd. Je bent officieel tuinder.')},
  async koper(G){await G.say('Inkoper','Wij betalen een eerlijke prijs. Die spreken we van tevoren met z’n vieren af.')}},
 droog:{uit,
  async barman(G){const S=G.S;await G.say('Barman','Moh. Officieel benne we al jaren dicht. Dat houdt hier geen hond tegen.');
   if(S.jordy&&!S.water){await G.say('Barman','Water, voor die jongen buiten? Hier. Van het huis.','Hier komt ie er niet in, met z’n vijftien jaar. Hoeft ook niet, ze benne al as een bal als ze ankomme. Ingedronken in de keet, op pa z’n rekening.','Zolang ie praat, blijf je erbij. Reageert ie niet meer, dan bel je 112. Niet eerst z’n moeder.');S.water=1;G.snd.sfx('goed');return}
   const a=await G.ask('Barman','Wat zal het wezen?',['Een biertje','Een flügel','Doe maar niks']);if(a==2)await G.say('Barman','Niks? Wat ben jij, een Hagenees?');
   if(a==0)await G.say('Barman','ID. …Negentien. Mooi. Alsjeblieft, een glas met vooral schuim.','Half Naaldwijk is hier verwekt. Nou ja, hierachter.');if(a==1)await G.say('Barman','Negentien en nog aan de flügel? Dat is limonade voor mensen die zichzelf niet willen herinneren.')},
  async sjaak(G){const S=G.S;await G.say('Vader aan de tap','Die van mij is vijftien. Ik heb liever dat ie thuis drinkt dan stiekem.','Dus ik haal elke vrijdag een krat voor de keet. Heb ik er zicht op.');const a=await G.ask('Vader aan de tap','Toch?',['Waar is ie nu dan?','Verstandig hoor']);
   if(a==0)await G.say('Vader aan de tap','…','Nou, in de keet. Denk ik. Hoezo?');else await G.say('Vader aan de tap','Precies. Van mijn vader mocht ik het ook. En kijk mij.','(Je kijkt. Hij zit hier sinds dinsdag. Die van vorige maand.)')}},
 hotel:{uit,
  async danuta(G){const S=G.S,k='Danuta',n=Object.keys(S.bewijs).length;
   if(S.hotel==2){await G.say(k,'Vrijdag gaan wij verhuizen. Naar een huis. Met een deur die van ons is.');return}
   if(!S.hotel){S.hotel=1;await G.say(k,'Welkom in het Polenhotel. Er slapen ook Roemenen, Bulgaren en één Spanjaard. Maar het bordje was al besteld.','Ik ben bouwkundig ingenieur. Hier pak ik komkommers in. In plastic. Dat is ook een constructie.');const a=await G.ask(k,'Jij komt hier voor…?',['Ik ga zelf weg uit het Westland','Is dit legaal?']);
    await G.say(k,a?'Dat vragen wij ook. Dan zegt Ferry dat we dankbaar moeten zijn.':'Mooi. Jij mag klagen en weggaan. Als ik klaag, ben ik werk én bed kwijt.');await G.say(k,'Ferry rekent overal geld voor. Help je mij? Zoek drie bewijzen: de douche, de rookmelder en het prikbord.','Dan nemen Marek en ik jouw dienst morgenvroeg over. Scheelt je tijd.');return}
   await G.say(k,n<3?`Je hebt ${n} van de 3 bewijzen. Douche, rookmelder, prikbord.`:'Drie bewijzen! Laat maar aan Ferry zien. Ik wil z’n gezicht zien.')},
  ...Object.fromEntries([['douche','Twee euro voor negentig seconden. Warm water komt na tachtig.'],['rookmelder','Geen rookmelder. Het is het deksel van een potje augurken. Goed vastgeplakt, dat wel.'],['loonstrook','Veertig uur gewerkt. Min bed, min busje, min boete voor te hard ademen op zaal. Over: € 38,60.\nEronder heeft iemand geschreven: “en bedankt”.']].map(([i,t])=>[i,async G=>{const S=G.S;await G.say('',t);if(S.hotel==1&&!S.bewijs[i]){S.bewijs[i]=1;G.snd.sfx('goed');const n=Object.keys(S.bewijs).length;await G.say('Jij',n<3?`Foto gemaakt. Bewijs ${n} van 3.`:'Drie bewijzen. Nou Ferry nog.')}}])),
  async ferry(G){const S=G.S,k='Ferry van FlexPlek',n=Object.keys(S.bewijs).length;
   if(S.hotel==2){await G.say(k,'Ik zeg niks meer zonder advocaat. En die huurt een bed bij me.');return}
   if(n<3){await G.say(k,'FlexPlek, wij verhuren mensen én matrassen. Wat kan ik voor je afrekenen?',...veg(G,['Uitbuiting? Joh, ze krijgen gratis zuurstof. Tot vier personen per raam.'],['Heel Nederland eet voor een euro een komkommer. En dan kijken ze míj aan.'],['Vóór de verkiezingen zijn het er te veel, in het oogstseizoen te weinig. Ik doe allebei.']));return}
   await G.say('Jij','Augurkendeksel. Douche van twee euro. Loonstroken. Ik heb foto’s, en het nummer van de arbeidsinspectie.');await G.say(k,'Ho ho ho. Laten we het gezellig houden. Wat wil je?');const a=await G.ask(k,'Een fruitmand?',['Iedereen krijgt z’n geld terug','Ik heb al gebeld']);
   await G.say(k,a?'Al geb… Danuta! Iedereen! Wie wil er z’n borg terug?':'ALLES? Maar dan hou ik alleen nog winst over!');S.hotel=2;S.extra+=300;G.snd.sfx('stempel');await G.say('Danuta','Eindelijk. Dank je. Marek en ik doen jouw eerste uur morgen.','Niet omdat het moet. Omdat wij wél een afspraak nakomen.');await G.say('','VIJF MINUTEN EXTRA op de klok. De eerste keer dat iemand hier overwerk kríjgt.')}},
 super:{uit,
  async schraper(G){const S=G.S,k='Krelis Schraper';if(S.kaart){await G.say(k,'Jij nog hier? Dan ga je van je pauze af. O nee, die had je niet.');return}
   if(!S.baan){await G.say(k,'Schraper. Van de Super Schrapers. Alle supermarkten hier zijn van mij, en de rest heb ik kapotgemaakt.','Jij wilt werken? Mooi. Vier schappen, ACTIE-stickers erop.');const a=await G.ask(k,'Nog vragen?',['Wat verdient het?','Is het dan ook goedkoper?']);
    if(a==0)await G.say(k,'Ervaring.','En minimumjeugdloon. Van 1983.');else await G.say(k,'Goedkoper? Eerst de prijs omhoog, dan de sticker erop. Dat heet service.');S.baan=1;return}
   if(S.plak.length<4){await G.say(k,'Vier schappen, zei ik. Sta je te dagdromen in m’n eigen tijd?');return}
   await G.say(k,'Klaar? Zestien euro. Min bedrijfskleding, min de stickers, min een appel die je hebt bekeken.','Je krijgt niks. Maar ik ben de beroerdste niet: hier, een volle spaarkaart.');S.kaart=1;G.snd.sfx('goed');await G.say('','Een volle spaarkaart. In het Westland zijn hier huwelijken op gesloten.')},
  async kassa(G){await G.say('Meisje van de kassa','Heeft u een klantenkaart? Spaart u zegels? Wilt u het bonnetje? Wilt u mij meenemen?')},
  ...Object.fromEntries([0,1,2,3].map(i=>['schap'+i,async G=>{const S=G.S;S.plak=[...S.plak,i];G.snd.sfx('pluk');G.refresh();await G.say('',['Tomatensoep. Was 0,99. Nu in de actie: 1,49.','Westlandse druiven, uit Peru. Tweede halve prijs, eerste dubbel.','Rookworst. Drie voor de prijs van vier.','Zelfbruiner. Geen actie nodig, die vliegt hier uit het schap.'][i]);if(S.plak.length==4)await G.say('','Vier stickers. Nu je loon nog. Haha. Loon.')}]))},
 teejater:{uit,
  async kees(G){const S=G.S;if(S.feest){await G.say('Kees Klavier','Nog één nummertje dan! Dat zeg ik al sinds ’94. De Scheve Gasten leggen achter de versterker.');return}
   await G.say('Kees Klavier','MOH NAALDWIJK! Zijn jullie er KLAAR VOOR?','(zachtjes) M’n vingers benne stuk. En De Scheve Gasten hebben sinds het derde krat geen maat meer gehouden.','Speel jij het riedeltje na, dan stempel ik je hand. Goed luisteren!');await G.say('De Scheve Gasten','We hebben een nieuw nummer! Het gaat over een vrouw, een koelcel en een BTW-aangifte.','Zonder jou wordt het janken. Nou ja, met jou ook.');await toetsen(G);
   await G.say('Kees Klavier','GODSAMME WAT EEN TALENT! Zonde dat je weggaat. Of blijf je? Je blijft wel.');await stamp(G,'feest','STEMPEL: Feest. Hij staat op je voorhoofd. Die gaat er met wassen niet af.')}},
 ranch:{uit,
  async tet(G){const S=G.S;if(S.vast){await G.say('Sterke Tet','Verrek. Hij blijft staan. Op papier!','Negen jaar vergaderen, en nou dragen ze eindelijk ergens verantwoordelijkheid voor.','Een snackbar lostrekken? Ik heb vrachtwagens getrokken. Ik zie je bij De Raket.');S.tet=1;return}
   await G.say('Sterke Tet','Ken nou geen hand geven. Als ik loslaat, leg de Ranch plat, en dan heb de gemeente d’r zin.');
   if(S.sleutel){await G.say('Sterke Tet','Ik wil best helpen met De Raket. Maar dan moet er iets anders onder dit dak.','Iets zwaars. Iets waar al jaren geen beweging in zit.');S.tetvraag=1}else await G.say('Sterke Tet','Twee meter dertien en ik word gebruikt als steunpilaar van de samenleving. Klerezooi. Kom maar terug als je echt weg mot.')},
  async dossier(G){const S=G.S;if(!S.tetvraag){await G.say('','Dossier “Schuur”. Zeventien ordners. Bijlage 4 is een tekening van een andere schuur.');return}
   const a=await G.ask('','Zeventien ordners gemeentebeleid. Al jaren geen beweging in te krijgen.',['Onder het dak schuiven','Laten staan']);if(a)return;await G.fade(1);S.vast=1;G.refresh();G.snd.sfx('stempel');await G.wait(.4);await G.fade(0);await G.say('','Het past precies. Voor het eerst ondersteunt de gemeente de Ranch. Praat met Tet.')},
  async ambtenaar(G){await G.say('Man met een klembord','De schuur moet weg. Daarna komt er iets. Of niets. Dat staat in de visie.','Eerst zou het een plas worden. Nu misschien huizen. We houden alle opties open en de schuur dicht.');const S=G.S;if(S.zwinkels&&!S.subsidie){await G.say('Jij','Heeft u ook subsidie?');await G.say('Man met een klembord','Subsidie? Waarvoor?');await G.ask('Man met een klembord','Er is een potje “Overig”. Wat zal ik invullen?',['Verticale mobiliteit','Snackbarverduurzaming','Maakt niet uit']);await G.say('Man met een klembord','Prachtig. Goedgekeurd. Niemand leest het, maar het moet wel in drievoud.');S.subsidie=1;G.snd.sfx('goed')}}},
 kamer:{
  async raam(G){await G.say('Jij','De brug! De stad! Kijk nou hoe…');await G.say('','Je kijkt nog eens goed. Achter de brug ligt een kas. En daarachter nog één.','Op de brug staat een file van witte bestelbussen. Allemaal met een aanhanger.');G.S.kamer.raam=1},
  async koelkast(G){await G.say('','Veertien kilo tomaten. Briefje: “Voor als je honger krijgt. Kus, ma. P.S. Zondag gehaktballen.”');await G.say('Jij','Hoe is ze hier BINNENGEKOMEN?');G.S.kamer.koelkast=1},
  async bed(G){await G.say('Familie-app (247 berichten)','Oom Arie: wie kan er zaterdag?\nTante Riek: Hij toch? Hij doet daar toch niks.\nMa: Hij komt.');await G.say('Jij','Ik heb al ja getypt. Waarom heb ik al JA getypt?');G.S.kamer.bed=1;G.refresh();if(G.S.kamer.raam&&G.S.kamer.koelkast){G.snd.sfx('stempel');await G.say('','Er wordt geklopt.')}},
  async deur(G){await G.say('Stem achter de deur','Moh.','Plukkie al?');G.snd.sfx('alien');await G.say('Jij','Nee. Nee nee nee.');await G.say('','Je doet open. Er is geen gang. Er is glas, en daarachter sterren.');await G.go('glas')}},
 glas:{
  async stolp(G){await G.say('','Een plein. Een kerktoren. Een vrouwtje met een wit kapje, zo groot als een rijstkorrel.','Bij de bushalte staat iemand. Diegene lijkt op jou.')},
  async baas(G){const k='De Kweker';await G.say(k,'Moh.','Schrik niet. Jullie hebben die groet van ons.','Wij hebben het Westland in 1531 uitgevonden. Zandgrond, glas erop, warmte erbij, en later bier. Kijken wat er groeit.');
   const a=await G.ask(k,'Vraag maar.',['Kweken jullie… tomaten?','Wat betekent “plukkie al” dan echt?']);
   if(a==0)await G.say(k,'Tomaten? Nee joh. Die tomaten zijn afleiding. Jullie hadden iets nodig om over te klagen.','Wij kweken Westlanders. Winterhard, zuinig, en ze zetten zichzelf om vijf uur aan.');else await G.say(k,'Dat vragen wij elk jaar aan elkaar, boven jullie hoofden: zijn ze al rijp? Kunnen we plukken?','Eén van jullie hoorde het. Sindsdien roepen jullie het elke ochtend zelf. Wij vinden dat enig.');
   await G.say('Jij','En Rotterdam?');await G.say(k,'Rotterdam is afdeling 7. Iets meer beton, zelfde substraat. We gieten daar minder.','Den Haag is onkruid. We spuiten er al vierhonderd jaar tegen. Er groeien alleen maar meer ambtenaren.','Amsterdam is een showroom. En de Achterhoek hebben we ooit laten doordraaien.');
   await G.say('Jij','Dus ik kan nergens heen.');await G.say(k,'Je kunt overal heen. Je neemt het alleen mee.','Je staat straks op Bali en vraagt aan een vreemde van wie hij er één is. Je klaagt over de prijs. Je bent om vijf uur wakker, godsamme.','Een Westlander uit het Westland halen, dat lukt. Andersom hebben we het nooit voor elkaar gekregen. En wij kunnen lichtjaren.');
   const b=await G.ask(k,'Dus. Wat wordt het?',['Ik blijf','Ik ontsnap ALSNOG']);
   if(b==0)await G.say(k,'Goeie keus. Het was dezelfde knop, hoor.');else await G.say(k,'Mooi. Dat zeggen ze allemaal. Daar loopt een heel plein van vol.');
   G.snd.sfx('alien');await G.say(k,'Nog één ding. Zaterdag, zes uur, bij Van der Kluit. Er is iemand ziek.');await G.end()}}
 }};
