// De uitslag: een titel op basis van hoe je speelde, en een plaatje om te delen.
import {doekUrl} from './paint.js';
// de eerste die klopt, wint
const TITELS=[
 [u=>u.laat==2,'Echt Weg','De eerste sinds 1531. Hij mist het nu al.'],
 [u=>u.laat==3,'Vrijwillig Teruggekeerd','Kon weg. Ging weg. Kreeg trek.'],
 [u=>u.laat,'Eeuwige Zaterdaghulp','Bijna weg. Toen belde Teun.'],
 [u=>u.S.econ==3&&u.S.hints>=6,'Bulldozer met Berouw','Alles gesloopt, alles gevraagd, alles hersteld.'],
 [u=>u.S.econ==3,'Sloper van het Westland','Eén hotel plat, één economie erachteraan.'],
 [u=>u.S.rek>=3,'Beroepssmeker','Teun neemt niet meer op.'],
 [u=>u.S.hints>=8,'Halve Hagenees','Vroeg de weg. In zijn eigen dorp.'],
 [u=>u.S.tijd<720,'Vlugge Vlerk','Zo snel weg dat z’n moeder het nog niet weet.'],
 [u=>u.S.torenbetrapt,'Klokkenluider van Naaldwijk','Betrapt door de koster. En door God.'],
 [u=>u.S.dienstn>=24,'Tuinder in Hart en Nieren','Sorteert foutloos. Komt dus nooit meer weg.'],
 [u=>u.S.gokwinst>=240,'Handelaar in Minuten','Tedward wil hem overnemen.'],
 [u=>u.S.inge>=12,'Statiegeldbaron','Liep rinkelend de ruimte in.'],
 [u=>u.S.mis>=14,'Lampelul met Doorzettingsvermogen','Alles fout, toch ontsnapt.'],
 [u=>u.S.mis<=2,'Onberispelijke Neef','Bijna geen fout gemaakt. Verdacht.'],
 [u=>u.S.hotel==2,'Geweten van het Plein','Deed iets goeds. Kreeg er niks voor.'],
 [u=>u.S.loop>1,'Vaste Collectie','Kent iedereen. Iedereen kent hem.'],
 [()=>1,'Doorsnee Westlander','Geklaagd, gewerkt, en toch gebleven.']];
export const titel=u=>TITELS.find(t=>t[0](u));
const klok=t=>(t/60|0)+':'+String(t%60|0).padStart(2,'0');
export async function kaart(u,img){
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),S=u.S,[,naam,zin]=titel(u);
 const bg=new Image;bg.src=doekUrl();await bg.decode().catch(()=>{});x.drawImage(bg,-140,0,1350,1350);
 // schilderij in lijst, met jou erop
 const X=70,Y=70,W=940,H=526,lijst=(k,a,b)=>{x.fillStyle=a;x.fillRect(X-k,Y-k,W+2*k,H+2*k);x.strokeStyle=b;x.lineWidth=3;x.strokeRect(X-k+2,Y-k+2,W+2*k-4,H+2*k-4)};x.shadowColor='#000a';x.shadowBlur=40;x.shadowOffsetY=16;lijst(38,'#6d4f24','#c79a52');x.shadowColor='transparent';lijst(27,'#b58a45','#e2bd72');lijst(12,'#5a401c','#2a1d0b');
 const r=Math.max(W/img.naturalWidth,H/img.naturalHeight),iw=img.naturalWidth*r,ih=img.naturalHeight*r;x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.drawImage(img,X+(W-iw)/2,Y+(H-ih)/2,iw,ih);
 if(u.laat!=2){x.translate(X+W*.535,Y+H*.71);x.scale(H*.2/100,H*.2/100);x.filter='blur(1px)';x.fillStyle='#2c3a44';x.fill(new Path2D('M11 32q9-9 18 0l3 32-5 1-2-14 0 47H21l-1-28-2 28h-5l0-47-2 14-5-1z'));x.fillStyle='#5b4632';x.fill(new Path2D('M13 14q7-11 14 0v9q-7 6-14 0z'));x.fillStyle='#8d3f2a';x.fillRect(10,40,20,14)}x.restore();
 // bordje
 const by=690;x.shadowColor='#0009';x.shadowBlur=20;x.shadowOffsetY=8;x.fillStyle='#e3d3a9';x.fillRect(70,by,940,580);x.shadowColor='transparent';x.strokeStyle='#a5895a';x.lineWidth=2;x.strokeRect(86,by+16,908,548);
 const tekst=(t,y,f,k,font='Fell,Georgia,serif',mx=850)=>{x.font=f+'px '+font;const b=x.measureText(t).width;if(b>mx)x.font=f*mx/b+'px '+font;x.fillStyle=k;x.textAlign='center';x.fillText(t,540,y)};
 tekst('Ontsnap uit het Westland',by+72,34,'#4d4531');tekst(naam,by+162,84,'#8d3f2a');tekst(zin,by+214,33,'#1c211e','Alegreya,Georgia,serif');
 const rij=[[u.laat==1?'Aan het werk na':u.laat?'Echt weg na':'Ontsnapt na',klok(S.tijd)],['Gesmeekt bij Teun',S.rek?S.rek+' keer':'nooit'],['Hints gevraagd',S.hints||'geen'],['Fouten gemaakt',S.mis||'geen'],['Losgelaten',`${u.los} van 3`],['Echt weg uit het Westland',(u.weg||0)+' keer']];x.font='34px Alegreya,Georgia,serif';
 rij.forEach(([a,b],i)=>{const y=by+276+i*43;x.fillStyle='#1c211e';x.font='34px Alegreya,Georgia,serif';x.textAlign='left';x.fillText(a,150,y);const p=150+x.measureText(a).width+12;x.font='38px Fell,Georgia,serif';x.textAlign='right';x.fillText(String(b),930,y);const e=930-x.measureText(String(b)).width-12;x.fillStyle='#a5895a';for(let k=p;k<e;k+=12)x.fillRect(k,y-6,3,3)});
 tekst('Kom jij wel weg?  tdbprive.github.io/EscapeTheWestland',by+538,30,'#21392e','Alegreya,Georgia,serif');
 return new Promise(ok=>c.toBlob(ok,'image/jpeg',.92));
}
// delen via de telefoon; lukt dat niet, dan het plaatje laten zien om te bewaren
export async function deel(u,img,toon){const b=await kaart(u,img),f=new File([b],'westland-uitslag.jpg',{type:'image/jpeg'}),t=`Ik ben een “${titel(u)[1]}” in Ontsnap uit het Westland. Kom jij wel weg? https://tdbprive.github.io/EscapeTheWestland/`;
 if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],text:t});return}catch(e){if(e.name=='AbortError')return}}toon(URL.createObjectURL(b))}
