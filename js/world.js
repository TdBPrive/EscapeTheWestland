// Alle plekken. Elke functie bouwt één gebied; het verhaal hangt er later aan.
import * as T from '../vendor/three.min.js';
import {P,mat,skyMat,facade,signMat,treeMat,plantMat,rr,rnd,setSeed,canvas,painterize,tex} from './paint.js';

const M=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
function box(w,h,d,m,s=3){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,n=g.attributes.normal;
 if(s)for(let i=0;i<u.count;i++){const X=Math.abs(n.getX(i))>.5,Y=Math.abs(n.getY(i))>.5;u.setXY(i,u.getX(i)*(X?d:w)/s,u.getY(i)*(Y?d:h)/s)}
 return M(g,m)}
export class Area{
 constructor(o){Object.assign(this,{g:new T.Scene(),col:[],it:[],upd:[],spawn:[0,0,0],bound:[-20,20,-20,20]},o)}
 add(m,x=0,y=0,z=0,ry=0){m.position.set(x,y,z);m.rotation.y=ry;this.g.add(m);return m}
 wall(x,z,w,d,ry=0){this.col.push({x,z,w:w/2,d:d/2,c:Math.cos(ry),s:Math.sin(ry)})}
 // iets waar je iets mee kunt
 use(id,x,z,o={}){const i={id,x,z,y:1.5,r:2.8,...o};this.it.push(i);return i}
 light(amb,ground,sun,pos,i=2,sh){this.g.add(new T.HemisphereLight(amb,ground,sh?2.5:3.6));const l=new T.DirectionalLight(sun,i);l.position.set(...pos);
  if(sh){l.castShadow=true;l.shadow.mapSize.set(2048,2048);const c=l.shadow.camera;c.left=-42;c.right=42;c.top=42;c.bottom=-42;c.near=1;c.far=130;l.shadow.bias=-.002;l.shadow.normalBias=.05;l.shadow.radius=3}
  this.g.add(l,l.target);return l}
}
function prism(w,h,d,m,alongX){ // zadeldak
 const s=new T.Shape(),a=(alongX?d:w)/2;s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(0,h);
 const L=alongX?w:d,g=new T.ExtrudeGeometry(s,{depth:L,bevelEnabled:false});g.translate(0,0,-L/2);if(alongX)g.rotateY(Math.PI/2);
 const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/3,u.getY(i)/3);return M(g,m)}
function house(A,{x,z,ry=0,w=6,h=4,d=6,roof='x',rh=2.4,wall=P.brick,roofCol=P.slate,id,...f}){
 const g=new T.Group(),side=mat(wall,{brick:1}),fr=facade({w,h,wall,...f});
 const b=box(w,h,d,side);b.material=[side,side,side,side,fr,side];b.position.y=h/2;
 const u=b.geometry.attributes.uv;for(let i=16;i<20;i++)u.setXY(i,(i%2),i<18?1:0);g.add(b);
 if(roof=='x'||roof=='z'){const r=prism(w+.5,rh,d+.5,mat(roofCol,{ang:0}),roof=='x');r.position.y=h;g.add(r);
  const c=box(.6,1.5,.6,side);c.position.set(w*.3,h+rh*.75,0);g.add(c)}
 if(roof=='step'){const r=prism(w-.3,rh,d,mat(P.red,{ang:0}));r.position.y=h;g.add(r);
  const s=new T.Shape(),n=5;s.moveTo(-w/2,0);for(let i=0;i<n;i++){const a=w/2-i*w/2/n*.86,y=(i+1)*(rh+1)/n;s.lineTo(-a,y);s.lineTo(-a+w/2/n*.86,y)}
  for(let i=n-1;i>=0;i--){const a=w/2-i*w/2/n*.86,y=(i+1)*(rh+1)/n;s.lineTo(a-w/2/n*.86,y);s.lineTo(a,y)}s.lineTo(w/2,0);
  const e=new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false}),uu=e.attributes.uv;for(let i=0;i<uu.count;i++)uu.setXY(i,uu.getX(i)/3,uu.getY(i)/3);
  g.add(M(e,side,0,h,d/2-.45));
  for(let i=0;i<n;i++)for(const q of[-1,1]){const c=box(w/2/n+.1,.18,.65,mat(P.cream));c.position.set(q*(w/2-(i+.5)*w/2/n*.86-.02),h+(i+1)*(rh+1)/n+.05,d/2-.2);g.add(c)}
  const wn=box(.9,1.5,.12,mat(P.cream));wn.position.set(0,h+1.3,d/2+.06);g.add(wn);const w2=box(.6,1.2,.14,mat('#3f4b4b'));w2.position.set(0,h+1.3,d/2+.08);g.add(w2)}
 if(roof=='flat'){const r=box(w+.4,.35,d+.4,mat(P.cream));r.position.y=h+.1;g.add(r)}
 A.add(g,x,0,z,ry);A.wall(x,z,w,d,ry);return g;
}
// mens als een paar verfklodders
export function person({coat=P.dress,legs='#34322d',skin='#d9ad85',hair='#5b4124',skirt,cap,hat,s=1,wide=1,apron,sit,klomp}={}){
 const g=new T.Group(),a=(m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m},c=mat(coat),k=mat(skin);
 if(skirt){a(M(new T.CylinderGeometry(.2*wide,.46*wide,1,10),mat(skirt)),0,.52,0)}
 else for(const x of[-.12,.12]){a(M(new T.CylinderGeometry(.1*wide,.09,.85,7),mat(legs)),x*wide,.45,0);if(klomp){const q=a(M(new T.SphereGeometry(.13,8,6),mat('#d8a63e')),x*wide,.09,.08);q.scale.z=1.6}}
 a(M(new T.CapsuleGeometry(.235*wide,.36,4,10),c),0,1.14,0);
 for(const x of[-1,1]){const q=a(M(new T.CapsuleGeometry(.075*wide,.48,3,7),c),x*.3*wide,1.1,.03);q.rotation.z=x*.13;q.name='arm'+x;a(M(new T.SphereGeometry(.075*wide,7,6),k),x*.37*wide,.79,.05).name='hand'+x}
 a(M(new T.SphereGeometry(.17,12,10),k),0,1.63,0).scale.y=1.15;
 for(const x of[-.06,.06])a(M(new T.SphereGeometry(.024,5,4),mat('#1a1814')),x,1.66,.155);
 a(M(new T.SphereGeometry(.03,5,4),k),0,1.61,.18);
 if(hair&&!cap){const q=a(M(new T.SphereGeometry(.185,12,8,0,6.3,0,1.75),mat(hair)),0,1.67,-.025);q.rotation.x=-.25}
 if(cap){const q=a(M(new T.SphereGeometry(.235,12,9),mat('#efe6cd')),0,1.71,-.06);q.scale.set(1,1.1,.85);a(M(new T.CylinderGeometry(.14,.33,.24,10),mat('#e9dfc4')),0,1.42,-.03)}
 if(hat){a(M(new T.CylinderGeometry(hat=='cowboy'?.36:.27,hat=='cowboy'?.36:.27,.03,12),mat('#3a2f22')),0,1.77,0);a(M(new T.CylinderGeometry(.16,.18,.2,10),mat('#3a2f22')),0,1.87,0)}
 if(apron){a(box(.34*wide,.75,.03,mat(apron)),0,.98,.24*wide)}
 g.scale.setScalar(s);return g}
export function alien({s=1.25,cap}={}){
 const g=new T.Group(),a=(m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m},k=mat('#7fa04c'),o=mat('#2f5583');
 for(const x of[-.13,.13]){a(M(new T.CylinderGeometry(.08,.07,.8,7),o),x,.45,0);a(M(new T.SphereGeometry(.14,8,6),mat('#d8a63e')),x,.1,.08).scale.z=1.7}
 a(M(new T.CapsuleGeometry(.2,.42,4,10),o),0,1.12,0);
 for(const x of[-1,1]){const q=a(M(new T.CapsuleGeometry(.05,.85,3,7),k),x*.32,1.02,.08);q.rotation.z=x*.16}
 const h=a(M(new T.SphereGeometry(.34,14,12),mat('#b9331f')),0,1.88,0);h.scale.set(1.05,.9,1); // tomatenhoofd
 for(const x of[-.14,.14]){const e=a(M(new T.SphereGeometry(.1,10,8),mat('#0f0f12')),x,1.9,.28);e.scale.set(.8,1.4,.5);e.rotation.z=x*2.4}
 for(let i=0;i<6;i++){const q=a(M(new T.ConeGeometry(.06,.34,5),k),Math.cos(i*1.05)*.13,2.2,Math.sin(i*1.05)*.13);q.rotation.set(Math.sin(i*1.05)*1.2,0,-Math.cos(i*1.05)*1.2)}
 a(M(new T.CylinderGeometry(.03,.04,.2,5),k),0,2.27,0);
 if(cap){const q=a(M(new T.SphereGeometry(.4,12,9),mat('#efe6cd')),0,1.97,-.12);q.scale.set(1,1,.8)}
 g.scale.setScalar(s);return g}
function put(A,m,x,z,ry=0,sway=1){A.add(m,x,0,z,ry);const p=rnd()*6;if(sway)A.upd.push(t=>{m.rotation.z=Math.sin(t*1.3+p)*.018*sway;m.position.y=Math.abs(Math.sin(t*1.1+p))*.02*sway});return m}
function room(A,w,d,h,wall,floor,ceil=wall){A.g.add(new T.AmbientLight('#fff1d8',1.1));const f=box(w,.1,d,floor);f.position.y=-.05;A.g.add(f);A.add(box(w,.1,d,ceil),0,h,0);
 for(const[x,z,a,b]of[[0,-d/2,w,.3],[0,d/2,w,.3],[-w/2,0,.3,d],[w/2,0,.3,d]]){A.add(box(a,h,b,wall),x,h/2,z);A.wall(x,z,a+.3,b+.3)}A.bound=[-w/2,w/2,-d/2,d/2]}
function sign(A,l,w,h,x,y,z,ry=0,bg,ink){const m=M(new T.BoxGeometry(w,h,.08),signMat(l,w,h,bg,ink));return A.add(m,x,y,z,ry)}
function door(A,x,z,ry,txt='NAAR HET PLEIN'){A.add(box(1.5,2.5,.2,mat(P.green,{plank:'v'})),x,1.25,z,ry);sign(A,txt,1.9,.45,x+Math.sin(ry)*.12,2.85,z+Math.cos(ry)*.12,ry)}
function sky(A,...a){const s=new T.Mesh(new T.SphereGeometry(260,24,14),skyMat(...a));A.g.add(s);return s}
function kasField(A,x0,x1,z0,z1,st=16){ // horizon vol glas
 const g=new T.BufferGeometry,m=[mat('#93a596',{glow:1}),mat('#d9a651',{glow:1}),mat('#7c8f86',{glow:1})];const geo=prism(st*.8,2,st*.8,m[0]).geometry;
 const n=[[],[],[]];for(let x=x0;x<x1;x+=st)for(let z=z0;z<z1;z+=st){if(Math.abs(x-4)<44&&Math.abs(z-3)<46)continue;n[rnd()*3|0].push([x,z])}
 n.forEach((l,i)=>{const I=new T.InstancedMesh(geo,m[i],l.length),q=new T.Matrix4;l.forEach((p,j)=>I.setMatrixAt(j,q.makeTranslation(p[0],2,p[1])));I.frustumCulled=false;A.g.add(I)})}

export const build={
plein(S){
 setSeed(11);const A=new Area({id:'plein',name:'Het plein',spawn:[-1,18,0],bound:[-24,33,-22,28.5],outside:1,fog:[P.low,45,190]});
 sky(A,'#b5ab95','#dcb877',['#e4d5b0','#a59d8c','#d2aa70','#e9e0c6']);
 A.sun=A.light('#e9dcc0','#8d7650','#ffe0b0',[26,20,-34],2.6,1);
 // grond
 const gc=canvas(1024),x=gc.getContext('2d');x.fillStyle=P.ground;x.fillRect(0,0,1024,1024);
 for(let i=0;i<90;i++){x.fillStyle=['#c9a86c','#9d865c','#d6b775','#8b8069','#a77d50'][i%5];x.globalAlpha=.45;x.beginPath();x.ellipse(rnd()*1024,rnd()*1024,rr(20,120),rr(8,34),rr(-.2,.2),0,7);x.fill()}
 x.globalAlpha=1;painterize(gc,{size:15,ang:0,jit:34});const gt=tex(gc,true);gt.repeat.set(2.5,2.5);
 const gr=M(new T.PlaneGeometry(90,90),new T.MeshLambertMaterial({map:gt}));gr.rotation.x=-Math.PI/2;gr.position.set(4,0,3);A.g.add(gr);
 const far=M(new T.PlaneGeometry(700,700),mat('#6f7a4e'));far.rotation.x=-Math.PI/2;far.position.y=-.15;far.material=far.material.clone();far.material.map=far.material.map.clone();far.material.map.repeat.set(60,60);A.g.add(far);
 kasField(A,-260,270,-260,270,18);
 // raadhuis
 house(A,{x:-15.5,z:1,ry:.95,w:8.5,h:6.2,d:10,roof:'step',rh:4.6,floors:2,cols:4,door:1,wall:'#8d4c33'});
 for(let i=0;i<11;i++){const q=box(.07,1.2,.07,mat(P.ink));A.add(q,-11.4+i*.38,.6,6.7-i*.52)}A.wall(-9.5,4.1,6.4,.4,.94);
 // Oude Kerk
 const st=mat('#77736a',{brick:1}),sl=mat('#5f6e78',{ang:1.2});
 A.add(box(6.4,17,6.4,st),-6,8.5,-19);A.wall(-6,-19,6.8,6.8);
 const sp=M(new T.ConeGeometry(4.9,5.6,4),sl);A.add(sp,-6,19.8,-19,Math.PI/4);
 for(const[a,b,r]of[[0,3.25,0],[3.25,0,Math.PI/2]]){const c=M(new T.CylinderGeometry(1,1,.12,20),mat('#33566b'));c.rotation.x=Math.PI/2;const g=new T.Group;g.add(c);const h1=box(.1,.75,.05,mat('#e2bd62'));h1.position.set(0,.3,.1);const h2=box(.55,.1,.05,mat('#e2bd62'));h2.position.set(.22,0,.1);g.add(h1,h2);A.add(g,-6+a,14.6,-19+b,r);
  for(const o of[-1.25,1.25])A.add(box(.95,2.9,.12,mat('#37424a')),-6+a+(r?0:o),11,-19+b+(r?o:0),r)}
 A.add(box(1.5,4.6,.15,mat('#4a5356')),-6.9,6.6,-15.76);A.add(box(1.9,3,.2,mat(P.dress)),-5.2,1.5,-15.75);
 A.add(box(13,8,16,st),-6,4,-30);const nr=prism(14,6,17,sl);A.add(nr,-6,8,-30);
 // graven
 [[-20,-11.5],[-17.4,-12.4],[-14.8,-13.2],[-12.2,-13.8]].forEach(([a,b],i)=>{const g=new T.Group,s=box(1,1.3,.2,mat('#8d897b'));s.position.y=.65;const c=M(new T.CylinderGeometry(.5,.5,.2,14,1,false,-Math.PI/2,Math.PI),mat('#8d897b'));c.rotation.x=-Math.PI/2;c.rotation.y=Math.PI;c.position.y=1.3;const m=box(1.1,.12,1.9,mat('#5f6b43'));m.position.set(0,.05,1.1);g.add(s,c,m);A.add(g,a,0,b,.25);A.wall(a,b,1.1,.4);
  A.use('graf'+i,a+.2,b+.9,{y:1,r:1.7,label:'Grafsteen'})});
 // achterste huizen
 house(A,{x:6.5,z:-21,w:8,h:4.6,d:6,rh:2.6,cols:4,door:1,wall:'#7d5a40',sign:'DE OUWE DROOG',shop:1,lit:1,doorCol:'#6d2c1f'});
 house(A,{x:13.6,z:-21,w:5.4,h:3.6,d:6,wall:P.brick2,cols:2,door:0,rh:3});
 house(A,{x:20,z:-21,w:6.6,h:4.6,d:6,wall:'#b29a63',cols:3,door:1,sign:"'T HAANTJE",shop:1,signCol:'#8d3f2a'});
 house(A,{x:26.6,z:-21.5,w:6,h:6,d:6,wall:'#8b8779',floors:2,cols:3,door:2,roof:'z',rh:3});
 // rechterkant
 house(A,{x:34,z:-1.5,ry:-Math.PI/2,w:14,h:6.4,d:6,roof:'flat',wall:'#a99468',floors:2,cols:5,door:2,sign:'WINKELCENTRUM DE TUINEN',shop:1,lit:1});
 house(A,{x:34,z:13,ry:-Math.PI/2,w:11,h:6,d:6,roof:'x',rh:2,wall:'#4e4a4b',floors:1,cols:4,door:1,sign:"'T TEEJATER",signCol:'#5c2036',lit:1});
 house(A,{x:34,z:-14,ry:-Math.PI/2,w:7,h:5,d:6,wall:P.brick,cols:3,door:0});
 // onderkant
 house(A,{x:15,z:31,ry:Math.PI,w:17,h:7.4,d:6,roof:'flat',wall:'#9a6a49',floors:2,cols:7,door:3,sign:'WESTLAND COLLEGE'});
 house(A,{x:28,z:31,ry:Math.PI,w:6.5,h:4,d:6,wall:P.brick2,cols:3});
 house(A,{x:-22,z:14.5,ry:Math.PI/2,w:8,h:4,d:5,wall:'#7d5a40',cols:3});house(A,{x:-23,z:23,ry:Math.PI/2,w:7,h:4.4,d:5,wall:P.brick,cols:3});
 // wegwijzers naar buiten
 [['KWEKERIJ',-15,'kas'],['VEILING',-8.5,'veiling'],['DE RANCH',-2,'ranch']].forEach(([t,a,id])=>{for(const o of[-1.7,1.7]){A.add(box(.3,3.4,.3,mat(P.wood)),a+o,1.7,27.5);A.wall(a+o,27.5,.4,.4)}sign(A,t,4,.95,a,3.3,27.5,Math.PI);
  const q=M(new T.PlaneGeometry(3.1,2.8),mat(id=='ranch'?'#d28b45':id=='kas'?'#e8b85a':'#8fa6a0',{glow:1,op:.75}));A.add(q,a,1.4,27.9,Math.PI);A.use(id,a,27.4,{label:id=='kas'?'Naar de kwekerij':id=='veiling'?'Naar de veiling':'Naar de Ranch',r:2.6,go:1})});
 A.add(box(6,2,.5,mat(P.brick,{brick:1})),4,1,28.6);
 // bomen
 const tm=[treeMat('#4b453a'),treeMat('#574f42'),treeMat('#3f3b34')],card=(a,b,s,m,r=0)=>{const g=new T.Group;for(const q of[0,Math.PI/2]){const p=M(new T.PlaneGeometry(s,s),m);p.position.y=s/2-.05;p.rotation.y=q;p.receiveShadow=false;g.add(p)}A.add(g,a,0,b,r)};
 [[0,-12.5,15],[2.6,-14.5,17],[-1.6,-15,14],[4.6,-12.2,13],[1.2,-17,16],[-22,6,13],[-21,-5,14]].forEach(([a,b,s],i)=>{card(a,b,s,tm[i%3],i*.7);A.wall(a,b,.7,.7)});
 const ym=[treeMat('#5a4c38',1),treeMat('#4d4436',1)];
 [[4,3],[9,6],[21,2],[24,8],[5,12],[17,12],[-4,10],[11,17],[-9,14]].forEach(([a,b],i)=>{card(a,b,7.5,ym[i%2],i);A.add(M(new T.CylinderGeometry(.24,.3,2.1,8),mat(P.green)),a,1.05,b);for(const o of[-.4,.4]){const q=box(.06,.8,.06,mat(P.green));A.add(q,a+o,.35,b);q.rotation.z=o}A.wall(a,b,.6,.6)});
 // wit hek uit het schilderij
 for(const[a,b]of[[-1,9.2],[15.5,22]]){for(let i=a;i<=b;i+=1.6)A.add(box(.2,1.05,.2,mat('#c9bd99')),i,.52,-8.8);A.add(box(b-a,.1,.1,mat('#ddd0a8')),(a+b)/2,.95,-8.8);A.wall((a+b)/2,-8.8,b-a+.2,.3)}
 // pomp
 {const g=new T.Group,s=mat('#a39a7f');for(const[w,h,y]of[[2.6,.4,.2],[1.6,1.7,1.2],[2,.25,2.1],[1.1,.6,2.5]]){const b=box(w,h,w,s);b.position.y=y;g.add(b)}const k=M(new T.ConeGeometry(.75,.9,4),s,0,3.2,0);k.rotation.y=.78;g.add(k);A.add(g,15.5,0,-2.5);A.wall(15.5,-2.5,2.8,2.8)}
 // De Raket: snackbar én raket
 {const g=A.raket=new T.Group,r=mat('#a23b24'),w=mat('#e3d3a9');const b=M(new T.CylinderGeometry(1.75,1.95,5.6,14),w,0,3.4,0),n=M(new T.ConeGeometry(1.75,3,14),r,0,7.7,0);g.add(b,n,M(new T.CylinderGeometry(1.8,1.8,.4,14),r,0,4.4,0));
  for(let i=0;i<4;i++){const f=box(.2,2.6,1.7,r);const p=new T.Group;f.position.z=2.2;f.position.y=1.3;f.rotation.x=.25;p.add(f);p.rotation.y=i*Math.PI/2+.78;g.add(p)}
  const l=M(new T.BoxGeometry(2.4,1.3,.3),mat('#f2c465',{glow:1}),0,1.9,1.75);const pl=box(2.8,.16,.8,mat(P.wood));pl.position.set(0,1.2,2.05);g.add(l,pl);
  const s=M(new T.BoxGeometry(3.8,.95,.12),signMat('DE RAKET',3.8,.95,'#a23b24'),0,3.35,2);g.add(s);const pt=M(new T.CircleGeometry(.6,16),mat('#33566b'),0,5.6,1.86);g.add(pt);
  A.flame=M(new T.ConeGeometry(1.2,5,10),mat('#f0a53c',{glow:1}),0,-2,0);A.flame.rotation.x=Math.PI;A.flame.visible=false;g.add(A.flame);
  A.add(g,24.6,0,-12.4,-.5);A.wall(24.6,-12.4,4,4,-.5);
  const f=person({coat:'#e9e2cd',hair:'#8a7a63',apron:'#c9bd99'});f.position.set(0,.35,1.2);}
 // bushalte
 A.add(box(.12,3,.12,mat(P.ink)),27.2,1.5,20);sign(A,['LIJN 31','ROTTERDAM'],1.7,1.1,27.2,2.7,20,-1.2,'#d9ab58','#1c211e');A.add(box(3,.12,1.6,mat(P.slate)),29.6,2.6,22.4,-1);A.add(box(3,2.6,.1,mat('#8fa6a0',{op:.6})),30.2,1.3,22.8,-1);A.add(box(2,.5,.5,mat(P.wood)),29.8,.4,22.3,-1);A.wall(30.2,22.9,3,.9,-1);
 A.use('bus',27.2,20,{label:'Bushalte',y:2,r:3});
 // bankje met Jordy en de lege flügels
 A.add(box(2.6,.12,.7,mat(P.wood)),11.3,.55,-13.4);for(const o of[-1,1])A.add(box(.12,.5,.6,mat(P.ink)),11.3+o,.27,-13.4);A.wall(11.3,-13.4,2.8,.9);
 A.jordy=person({coat:'#4f6072',legs:'#2a2d33',hair:'#b98f4d',s:.93});A.jordy.rotation.order='YXZ';A.add(A.jordy,10.4,.85,-13.35,Math.PI/2);A.jordy.rotation.x=-1.5;
 A.use('jordy',11.3,-13,{label:'Jongen op het bankje',y:1.1,r:2.6});
 const fl=(c,a,y,b)=>{const g=new T.Group,m=mat(c);g.add(M(new T.CylinderGeometry(.1,.11,.26,8),m,0,.13,0),M(new T.CylinderGeometry(.045,.08,.14,8),m,0,.33,0),M(new T.CylinderGeometry(.06,.06,.08,8),mat('#ece0bd'),0,.43,0));A.add(g,a,y,b,rnd()*3)};
 for(let i=0;i<4;i++)fl('#c22a1c',12.6+i*.34,0,-12.6+(i%2)*.25);for(let i=0;i<2;i++)fl('#4e9a3a',14.75+i*.36,.4,-1.35);fl('#3566a8',-4,0,-15.1);
 A.use('rood',13.1,-12.4,{label:'Lege rooie flügels',y:.4,r:1.9});A.use('groen',14.9,-.8,{label:'Lege groene flügels',y:.8,r:2});A.use('blauw',-3.8,-14.8,{label:'Lege blauwe flügel',y:.4,r:1.6});
 // mensen
 const lp=S.loop>0;
 put(A,lp?alien({s:.95,cap:1}):person({coat:P.dress,skirt:P.dress,cap:1}),0,7,Math.PI);A.use('neel',0,7,{label:'Neel uit het schilderij'});
 put(A,person({coat:'#6b4a3a',skirt:'#4a4038',hair:'#a59d8e'}),-8.6,-7,.6);A.use('riek',-8.6,-7,{label:'Tante Riek'});
 put(A,person({coat:'#56615a',skirt:'#3c3a35',hair:'#8b8172',wide:1.25}),19.5,-6.2,-.3);A.use('bep',19.5,-6.2,{label:'Bep van hiernaast'});
 put(A,person({coat:'#23241f',legs:'#23241f',hair:'#b9b09b'}),-6.9,-14.6,0);A.use('koster',-6.9,-14.4,{label:'De koster',r:2.4});
 put(A,person({coat:'#7d3b2c',hair:'#3a2a1c'}),21.3,-17.2,-.2);A.use('haantje',21,-17,{label:"Verkoper van 't Haantje"});
 put(A,person({coat:'#1d1d20',legs:'#1d1d20',hair:'#1d1d20',s:1.13,wide:1.35}),30.2,16.6,-1.6);
 A.tet=put(A,person({coat:'#8d3f2a',legs:'#3b3a36',hair:'#a5834f',s:1.42,wide:1.35}),21.2,-10,1);A.tet.visible=false;
 for(const[a,b,r]of[[13,9,2],[8,-5,1],[-12,20,.5],[20,20,3],[26,3,4],[2,22,2],[-14,-6,1]]){const q=person({coat:['#33404a','#5c4433','#454b3c','#2b2a26'][rnd()*4|0],hat:rnd()<.5,skirt:rnd()<.4?'#33312c':0});put(A,q,a,b,r);A.wall(a,b,.5,.5)}
 // zuster Ans en de sinaasappels
 put(A,person({coat:'#e6e0cd',skirt:'#5d7f8a',hair:'#8d7a5b'}),12.6,3.4,-.6);A.use('ans',12.6,3.4,{label:'Zuster Ans'});
 A.sin=[];[[17.9,-4.6,.15],[29.6,3.6,.75],[-5.6,13.2,.15],[9.4,-10.2,.15]].forEach(([a,b,y],i)=>{const g=new T.Group,o=M(new T.SphereGeometry(.23,12,10),mat('#e8821e'),0,y+.1,0),l=M(new T.SphereGeometry(.07,6,5),mat('#3f6b3d'),.03,y+.33,0);l.scale.set(1.7,.5,1);g.add(o,l);
  if(y>.5){const k=box(.9,.7,.7,mat('#b39a63',{plank:1}));k.position.y=.35;A.add(k,a,.35,b)}A.add(g,a,0,b);A.sin.push(A.use('sin'+i,a,b,{label:'Sinaasappel pakken',y:y+.2,r:2,g}))});
 // deuren
 A.use('droog',5.5,-17.7,{label:'De Ouwe Droog in',r:2.2,go:1});A.use('super',30.8,-1.5,{label:'De Tuinen in',r:2.6,go:1});A.use('teejater',30.8,14.3,{label:"'t Teejater in",r:2.4,go:1});
 A.use('college',15,27.7,{label:'Westland College',r:2.8});A.use('raket',23.3,-9.9,{label:'Loket van De Raket',r:2.8});
 A.use('kerkdeur',-4.6,-15.2,{label:'Kerkdeur',r:1.3});
 return A;
},
kas(){
 setSeed(23);const A=new Area({id:'kas',name:'Kwekerij Van der Kluit',spawn:[0,12.5,0],bound:[-9.6,9.6,-15.5,14],fog:['#e0a550',10,60],heat:1});
 sky(A,'#c98a3e','#efc36a',['#e9a94a','#f1d08a']);A.light('#ffe3a8','#7d6a35','#ffc66b',[4,12,6],1.7);
 const f=box(20,.1,32,mat('#c9bf9f'));A.add(f,0,-.05,-.7);const gl=mat('#c4d0b4',{op:.34}),wt=mat('#e9e0c4');
 for(const x of[-10,10]){A.add(box(.08,4,32,gl),x,2,-.7);for(let z=-16;z<=15;z+=3.1)A.add(box(.12,4,.12,wt),x,2,z)}
 for(const z of[-16.2,14.8]){A.add(box(20,4,.08,gl),0,2,z)}
 for(let z=-16;z<=15;z+=3.1){for(const x of[-5,5])for(const q of[-1,1]){const b=box(5.3,.1,.1,wt);A.add(b,x+q*2.5,4.65,z);b.rotation.z=-q*.26}A.add(box(20,.12,.12,wt),0,4,z);
  if(z>-14&&z<11)for(const x of[-6.4,-2.2,2.2,6.4]){A.add(box(.9,.22,.45,mat('#ffd98a',{glow:1})),x,3.85,z)}}
 const pm=plantMat(),pg=new T.PlaneGeometry(1.7,3.5),n=[],X=[-7.6,-4.6,-1.6,1.6,4.6,7.6];
 for(const x of X){for(let z=-13;z<7.5;z+=.95)for(const q of[.5,-.8])n.push([x+rr(-.1,.1),z,q+rr(-.2,.2)]);A.wall(x,-2.9,1.1,21)}
 const I=new T.InstancedMesh(pg,pm,n.length),o=new T.Object3D;n.forEach((p,i)=>{o.position.set(p[0],1.75,p[1]);o.rotation.y=p[2];o.updateMatrix();I.setMatrixAt(i,o.matrix)});A.g.add(I);
 const tg=new T.SphereGeometry(.12,9,7),fill=(c,k)=>{const J=new T.InstancedMesh(tg,mat(c),k),m=new T.Matrix4;for(let i=0;i<k;i++)J.setMatrixAt(i,m.makeTranslation(X[rnd()*6|0]+(rnd()<.5?-.5:.5)*rr(.7,1.1),rr(.4,2.9),rr(-13,7)));A.g.add(J)};fill('#6f9440',170);fill('#cf7d2f',60);
 A.trossen=[];[[-6.1,3],[-3.1,-4],[-.1,1],[2.9,-7],[6.1,4],[.2,-10],[-6.2,-9]].forEach(([x,z],i)=>{const g=new T.Group;for(let k=0;k<6;k++)g.add(M(new T.SphereGeometry(.17,10,8),mat('#d3281a'),(k%2-.5)*.26,-(k>>1)*.25,rr(-.05,.05)));
  const sx=x+(i%2?.75:-.75);A.add(g,sx,1.9,z);const u=A.use('tros'+i,sx,z,{label:'Pluk rijpe tros',y:1.7,r:1.8,g});A.trossen.push(u)});
 put(A,person({coat:'#4c6b7a',legs:'#33424d',hair:'#7a5630',klomp:1,wide:1.35,s:1.05}),-3,11,.3);A.use('teun',-3,11,{label:'Teun van der Kluit'});
 put(A,person({coat:'#6f7f59',hair:'#2c2119'}),3.1,8.8,-.4);A.use('marek',3.1,8.8,{label:'Marek'});
 put(A,person({coat:'#86694a',hair:'#8d7240'}),-3.1,-11,1);put(A,person({coat:'#59697a',hair:'#3a2a1c'}),3.1,-2,2);
 for(let i=0;i<5;i++)A.add(box(1.1,.6,.8,mat(i%2?'#b39a63':'#9f8450',{plank:1})),8.2-(i%2)*1.2,.3+(i>>1)*.62,11.6);sign(A,'BLOEMEN  ENGELAND',2,.4,7.6,1.1,11.1,Math.PI,'#e3d3a9','#1c211e');A.wall(7.6,11.7,2.6,1.1);A.use('dozen',7.6,11,{label:'Verdachte dozen',r:2.2,y:.9});
 A.add(box(1.4,1.8,.2,mat(P.slate)),-8.6,1.5,13);A.use('klimaat',-8.4,12.6,{label:'Klimaatcomputer',r:2});door(A,0,14.5,Math.PI);A.use('uit',0,14,{label:'Naar het plein',go:1,r:2});
 return A;
},
veiling(){
 setSeed(31);const A=new Area({id:'veiling',name:'De veiling',spawn:[0,9,0],fog:['#8d8367',18,60]});room(A,26,21,7,mat('#8b8570'),mat('#8f8a7a'),mat('#5f5d54'));A.light('#efe0ba','#6a5f45','#ffe0a0',[5,9,8],1.4);
 const g=new T.Group;g.add(M(new T.CylinderGeometry(2.5,2.5,.3,32),mat(P.dress)));for(let i=0;i<40;i++){const b=box(.09,.1,i%5?.2:.42,mat('#f0e2bd'));const a=i/40*6.283;b.position.set(Math.sin(a)*2.15,.16,Math.cos(a)*2.15);b.rotation.y=a;g.add(b)}
 A.hand=box(.14,.1,2,mat('#d9ab58',{glow:1}));A.hand.geometry.translate(0,.22,-.95);g.add(A.hand);g.rotation.x=Math.PI/2;A.add(g,0,4.1,-10.2);A.upd.push(t=>A.hand.rotation.y=t*.9);
 sign(A,'DE KLOK LIEGT NOOIT',6,.7,0,1.15,-10.25);
 const fc=['#c2473a','#e0b44a','#d9a2a0','#e9e0c4','#8b5f93','#d97d35'];
 for(const[x,z]of[[-9,-6],[-9,-1.5],[-9,3],[9,-6],[9,-1.5],[9,3],[-5.4,-1.5],[5.4,-1.5],[-5.4,3],[5.4,3]]){const k=new T.Group;for(const y of[.35,1.15,1.95]){const b=box(2.3,.08,1.3,mat('#9b9a8f'));b.position.y=y;k.add(b);const c=mat(fc[rnd()*6|0]);for(let i=0;i<12;i++)k.add(M(new T.SphereGeometry(rr(.15,.24),7,5),c,-.95+(i%6)*.38,y+.38,i<6?-.3:.3));const lf=box(2.1,.25,1,mat('#3f6b3d'));lf.position.y=y+.17;k.add(lf)}
  for(const a of[-1.1,1.1])for(const b of[-.6,.6]){const p=box(.06,2.6,.06,mat('#9b9a8f'));p.position.set(a,1.3,b);k.add(p)}A.add(k,x,0,z);A.wall(x,z,2.5,1.5)}
 A.add(box(3,1.1,.9,mat(P.wood,{plank:1})),0,.55,-6.6);A.wall(0,-6.6,3.1,1);put(A,person({coat:'#2f3e4d',hair:'#8b8172',wide:1.2}),0,-7.7,0);A.use('meester',0,-6.4,{label:'Veilingmeester',r:3});
 put(A,person({coat:'#5a5a52',hat:1}),3.6,-5,-.8);A.use('koper',3.6,-5,{label:'Inkoper',r:2});door(A,0,10.3,Math.PI);A.use('uit',0,9.9,{label:'Naar het plein',go:1,r:2});return A;
},
droog(){
 setSeed(41);const A=new Area({id:'droog',name:'De Ouwe Droog',spawn:[0,4.6,0],fog:['#4d3a22',8,30]});room(A,13,11,3.5,mat('#7a5a38',{plank:'v'}),mat('#4f3b28',{plank:1}),mat('#5e4a2e'));A.light('#f1cd8a','#4a3520','#ffd389',[3,6,5],1.2);
 A.add(box(7,1.15,.8,mat('#55341f',{plank:'v'})),-1,.57,-2.7);A.add(box(7.2,.1,1,mat('#2f1f14')),-1,1.2,-2.7);A.wall(-1,-2.7,7.2,1);A.add(box(7,2,.3,mat('#3b2819',{plank:1})),-1,2,-5.2);
 for(let i=0;i<22;i++)A.add(M(new T.CylinderGeometry(.07,.08,.38,7),mat(['#c22a1c','#4e9a3a','#c98a3e','#3566a8','#d9ceb0'][i%5])),-4.2+(i%11)*.63,1.7+(i>10?.75:0),-4.95);
 sign(A,['GEEN 18? GEEN DRANK.','OOK NIET ALS IK JE OPA KEN'],3.4,.8,-1,3,-5,0,'#e3d3a9','#1c211e');
 for(const[x,z]of[[-4.6,1.4],[4.3,1.2],[4.6,-2.6]]){A.add(M(new T.CylinderGeometry(.62,.62,.08,14),mat('#55341f')),x,.95,z);A.add(M(new T.CylinderGeometry(.08,.2,.95,8),mat(P.ink)),x,.47,z);A.wall(x,z,1.2,1.2);for(let i=0;i<3;i++)A.add(M(new T.CylinderGeometry(.07,.06,.2,8),mat('#e0a83c')),x+rr(-.4,.4),1.09,z+rr(-.4,.4))}
 for(const x of[-3,2.5])A.add(M(new T.ConeGeometry(.4,.35,12,1,true),mat('#efbd5c',{glow:1,two:1})),x,2.8,-1.6);
 put(A,person({coat:'#d8ccab',hair:'#5b4124',apron:'#23241f'}),-1,-3.8,0);A.use('barman',-1,-2.4,{label:'Barman'});
 put(A,person({coat:'#4c5a48',hair:'#8d7a5b',wide:1.4,klomp:1}),3.6,.2,-.9);A.use('sjaak',3.6,.4,{label:'Vader aan de tap',r:2.3});
 put(A,person({coat:'#6d3a34',hair:'#40301f'}),-4,.3,-.5);put(A,person({coat:'#3c4b57',hair:'#6b4b28'}),-5.4,1.9,1.4);
 sign(A,['HIER BEGON UW HUWELIJK','KLACHTEN AAN DE BAR'],2.6,.7,6.3,2.2,1,-Math.PI/2,'#55341f');door(A,0,5.3,Math.PI);A.use('uit',0,4.9,{label:'Naar het plein',go:1,r:1.8});return A;
},
super(){
 setSeed(51);const A=new Area({id:'super',name:'Super Schraper',spawn:[0,8,0],fog:['#b6ab8c',14,50]});room(A,18,19,4,mat('#c2b48c'),mat('#a99f86'),mat('#d8ccab'));A.light('#fff0cc','#8b7d5b','#fff',[2,8,6],1.1);
 sign(A,['SUPER SCHRAPER','WIJ LETTEN OP DE KLEINTJES. DIE ZIJN GOEDKOPER.'],10,1.3,0,3.1,-9.3,0,'#a23b24');
 A.schap=[];[[-6.2,-4],[-6.2,2.4],[6.2,-4],[6.2,2.4]].forEach(([x,z],k)=>{const g=new T.Group;const b=box(1,2.2,4.8,mat('#8d8a7d'));b.position.y=1.1;g.add(b);for(let y=0;y<4;y++)for(let i=0;i<9;i++)for(const q of[-.55,.55]){const c=box(.22,.36,.38,mat(['#a23b24','#d9ab58','#33566b','#e3d3a9','#4e6f5b'][rnd()*5|0]));c.position.set(q,.4+y*.52,-2+i*.5);g.add(c)}
  A.add(g,x,0,z);A.wall(x,z,1.5,5);const s=x<0?1:-1,l=M(new T.BoxGeometry(.06,.6,1.2),signMat('ACTIE',1.2,.6,'#d9ab58','#8d2a1a'));l.visible=false;A.add(l,x+s*.8,1.5,z,0);A.schap.push(A.use('schap'+k,x+s*1,z,{label:'Plak ACTIE-sticker',r:2,g:l}))});
 A.add(box(2.6,1,1,mat('#4b4a44')),2.6,.5,4.6);A.wall(2.6,4.6,2.7,1.1);put(A,person({coat:'#a23b24',hair:'#b98f4d',s:.95}),2.6,3.7,0);A.use('kassa',2.6,4.8,{label:'Meisje van de kassa',r:2.4});
 put(A,person({coat:'#26292e',legs:'#26292e',hair:'#77736a',wide:1.15}),-1,-6.6,0);A.use('schraper',-1,-6.6,{label:'Krelis Schraper'});door(A,0,9.3,Math.PI);A.use('uit',0,8.9,{label:'Naar het plein',go:1,r:2});return A;
},
teejater(){
 setSeed(61);const A=new Area({id:'teejater',name:"'t Teejater",spawn:[0,9,0],fog:['#2a1420',10,42],mad:1});room(A,20,21,6,mat('#3a2430'),mat('#2c2226',{plank:1}),mat('#1c1618'));A.light('#b98a9a','#3a2430','#ffb070',[2,6,8],1);
 const L=[['#ff5a36',-5],['#f0c048',0],['#5c8bd6',5]].map(([c,x])=>{const l=new T.PointLight(c,60,18,1.4);A.add(l,x,4.4,-4);return l});
 const bm=['#ff6a3c','#f2c465','#7ca4e0'].map(c=>mat(c,{glow:1,op:.2}));const B=[-6,-2,2,6].map((x,i)=>{const b=M(new T.ConeGeometry(1.1,7,12,1,true),bm[i%3]);b.geometry.translate(0,-3.5,0);b.castShadow=b.receiveShadow=false;A.add(b,x,5.9,-6);return b});
 A.upd.push(t=>{const k=t*174/60,p=1-k%1;L.forEach((l,i)=>l.intensity=30+90*p*((k+i|0)%3==0));B.forEach((b,i)=>b.rotation.set(Math.sin(t*1.6+i)*.5,0,Math.cos(t*1.2+i*2)*.6))});
 A.add(box(14,1,5,mat('#55341f',{plank:'v'})),0,.5,-8);A.wall(0,-8,14.2,5.2);sign(A,'KEES KLAVIER & DE SCHEVE GASTEN',11,1.1,0,4.7,-10.2,0,'#a23b24');
 const jump=(m,y,s=1)=>{const o=rnd()*.2;A.upd.push(t=>{const k=t*174/60;m.position.y=y+Math.abs(Math.sin((k+o)*Math.PI/2))*.24*s;m.rotation.z=Math.sin(k*Math.PI/2)*.08})};
 const kk=person({coat:'#d9ab58',hair:'#4b3a26'});A.add(kk,0,1,-7.4);jump(kk,1,.5);A.add(box(1.9,.16,.55,mat('#e9e2cd')),0,2,-6.7);A.add(box(1.9,.05,.2,mat('#1a1814')),0,2.1,-6.82);A.add(box(.1,1,.1,mat(P.ink)),0,1.5,-6.7);
 for(const[x,c]of[[-4,'#33566b'],[-2.3,'#4e6f5b'],[3.4,'#8d3f2a']]){const m=person({coat:c,hair:'#5b4124',hat:x>0});A.add(m,x,1,-8);jump(m,1,.6)}for(const x of[-6,6])A.add(box(1.4,2.6,1.2,mat('#1d1a1a')),x,2.3,-7.6);
 A.use('kees',0,-5.2,{label:'Kees Klavier',y:2.4,r:3});
 for(let i=0;i<26;i++){const x=rr(-8.6,8.6),z=rr(-3,6);if(Math.abs(x)<1.7)continue;const m=person({coat:['#7a5a68','#4d5a72','#8a6a40','#5a4a4a','#a98d6a'][i%5],hair:['#5b4124','#b98f4d','#2c2119'][i%3],s:rr(.93,1.08)});A.add(m,x,0,z,Math.PI+rr(-.5,.5));jump(m,0);A.wall(x,z,.55,.55)}
 door(A,0,10.3,Math.PI);A.use('uit',0,9.9,{label:'Naar het plein',go:1,r:2});return A;
},
ranch(){
 setSeed(71);const A=new Area({id:'ranch',name:'De Olsthoorn Ranch',spawn:[0,13,0],bound:[-17,17,-9,15],outside:1,fog:['#c97f45',24,120]});sky(A,'#6d5a5a','#e08a3e',['#e9a94a','#8a5a4a','#f0c878']);A.sun=A.light('#e7b98a','#6d4a30','#ff9d4c',[-24,12,-14],3,1);
 const g=M(new T.PlaneGeometry(300,300),mat('#b0854f').clone());g.material.map=g.material.map.clone();g.material.map.repeat.set(45,45);g.rotation.x=-Math.PI/2;A.g.add(g);
 const w=mat('#8a5a35',{plank:'v'});A.add(box(16,5,.4,w),0,2.5,-14);for(const x of[-8,8]){A.add(box(.4,5,9,w),x,2.5,-9.7);A.wall(x,-9.7,.7,9)}A.wall(0,-14,16,.8);A.add(box(15,.1,9,mat('#6d4a30',{plank:1})),0,.02,-9.5);
 {const l=new T.PointLight('#ffc98a',22,16,1.3);A.add(l,0,3.4,-1)}A.dak=new T.Group;const r=prism(17.5,3,10.5,mat('#5b3a28',{plank:1}),1);A.dak.add(r);A.add(A.dak,0,4.9,-9.7);A.dak.rotation.z=-.05;A.upd.push(t=>{if(!A.vast)A.dak.position.y=4.9+Math.sin(t*2.3)*.06});
 sign(A,'DE OLSTHOORN RANCH',9,1.2,0,5.8,-4.35,0,'#6d2c1f');for(const x of[-7.6,7.6])A.add(box(.35,5,.35,mat(P.wood)),x,2.5,-5);
 A.tet=person({coat:'#8d3f2a',legs:'#3b3a36',hair:'#a5834f',s:1.62,wide:1.35});A.add(A.tet,0,0,-5.6);for(const c of A.tet.children)if(c.name){const q=+c.name.slice(-1)*(c.name.includes('-')?-1:1);if(c.name[0]=='a'){c.rotation.z=q*2.85;c.position.set(q*.42,1.68,.03)}else c.position.set(q*.52,2.1,.03)}A.wall(0,-5.7,1.1,1);A.use('tet',0,-4.8,{label:'Sterke Tet',y:2.8,r:3});
 A.dos=new T.Group;for(let i=0;i<17;i++){const b=box(1.4+rr(-.15,.15),.27,1.05,mat(['#e3d3a9','#cbb988','#d9c79c','#a99468'][i%4]));b.position.set(rr(-.1,.1),.14+i*.275,rr(-.08,.08));b.rotation.y=rr(-.2,.2);A.dos.add(b)}A.add(A.dos,6,0,1);A.dosW={x:6,z:1,w:.8,d:.65,c:1,s:0};A.col.push(A.dosW);A.use('dossier',6,1.4,{label:'Dossier van de gemeente'});
 for(const[x,z,s]of[[-10,4,1],[11,-2,1.3],[-13,-4,.9]]){const c=new T.Group,m=mat('#4e6f3f');c.add(M(new T.CapsuleGeometry(.35,2.2,4,9),m,0,1.4,0));for(const q of[-1,1]){const a=M(new T.CapsuleGeometry(.2,.8,4,8),m,q*.75,1.6+q*.2,0);c.add(a);const b=M(new T.CapsuleGeometry(.18,.4,4,8),m,q*.5,1.35+q*.2,0);b.rotation.z=1.57;c.add(b)}c.scale.setScalar(s);A.add(c,x,0,z);A.wall(x,z,1,1)}
 for(let i=-15;i<16;i+=2.5)if(Math.abs(i)>2.5){A.add(box(.18,1.2,.18,mat(P.wood)),i,.6,10);A.add(box(2.5,.12,.1,mat(P.wood)),i,.95,10);A.wall(i,10,2.6,.3)}
 put(A,person({coat:'#77736a',legs:'#33312c',hair:'#c9bd99'}),-5,3,.6);A.use('ambtenaar',-5,3,{label:'Man met een klembord'});for(const x of[-1.8,1.8])A.add(box(.3,3.4,.3,mat(P.wood)),x,1.7,14.6);sign(A,'NAAR HET PLEIN',4,.8,0,3.3,14.6,Math.PI);A.use('uit',0,14.4,{label:'Naar het plein',go:1,r:2.2});return A;
},
kamer(){
 setSeed(81);const A=new Area({id:'kamer',name:'Rotterdam?',spawn:[0,2.6,0],fog:['#c9c4b4',8,40]});room(A,7.4,7.4,2.9,mat('#c6c2b2'),mat('#a08a68'),mat('#d6d2c2'));A.light('#e9ecec','#8b8474','#dfe8f0',[3,5,4],1);
 const c=canvas(512,320),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,220);g.addColorStop(0,'#8f9aa0');g.addColorStop(1,'#d5c09a');x.fillStyle=g;x.fillRect(0,0,512,320);x.fillStyle='#6b7276';for(let i=0;i<13;i++)x.fillRect(i*42,rr(90,170),rr(20,38),150);x.fillStyle='#5b6c74';x.fillRect(0,225,512,95);
 x.strokeStyle='#e6e2d4';x.lineWidth=7;x.beginPath();x.moveTo(0,222);x.lineTo(512,212);x.stroke();x.lineWidth=11;x.beginPath();x.moveTo(300,220);x.lineTo(262,120);x.lineTo(292,30);x.stroke();x.lineWidth=2;for(let i=0;i<12;i++){x.beginPath();x.moveTo(290,36+i*3);x.lineTo(20+i*20,221);x.stroke()}painterize(c,{size:8});
 A.add(M(new T.BoxGeometry(3.3,1.9,.1),new T.MeshBasicMaterial({map:tex(c)})),0,1.65,-3.5);A.add(box(.08,1.9,.14,mat(P.cream)),0,1.65,-3.46);A.add(box(3.6,.12,.3,mat(P.cream)),0,.68,-3.4);A.use('raam',0,-3.1,{label:'Uit het raam kijken',r:2});
 A.add(box(1,1.9,.9,mat('#e3ddc9')),2.9,.95,-2.6);A.wall(2.9,-2.6,1.1,1);A.use('koelkast',2.6,-2.1,{label:'Koelkast',r:1.9});
 A.add(box(1.5,.5,2.6,mat('#7d8c93')),-2.7,.3,-1.6);A.add(box(1.4,.14,.6,mat('#ece6d4')),-2.7,.6,-2.5);A.wall(-2.7,-1.6,1.6,2.7);A.use('bed',-2.2,-1.4,{label:'Telefoon op bed',y:.8,r:1.8});
 for(let i=0;i<5;i++)A.add(box(.6,.5,.6,mat('#b39a63')),-2.9+(i%2)*.65,.25+(i>>1)*.5,2.6);A.wall(-2.6,2.6,1.4,.8);A.add(box(1.2,2.3,.16,mat('#6b7276',{plank:'v'})),0,1.15,3.5);A.use('deur',0,3.1,{label:'Er wordt geklopt',r:1.9});return A;
},
glas(){
 setSeed(91);const A=new Area({id:'glas',name:'Buiten het glas',spawn:[0,7,0],bound:[-9,9,-3,9],fog:['#1a1c26',14,120]});sky(A,'#0d0f18','#3a2c3a',['#1f2434','#4a3340','#141823']);A.light('#aab6c9','#4a4030','#ffd08a',[3,9,8],1.7);
 for(let i=0;i<130;i++){const a=rnd()*6.3,e=rr(.1,1.4),s=M(new T.SphereGeometry(rr(.3,.8),5,4),mat('#f3e2b4',{glow:1}),Math.cos(a)*Math.cos(e)*180,Math.sin(e)*180,Math.sin(a)*Math.cos(e)*180);s.material=s.material.clone();s.material.fog=false;s.castShadow=false;A.g.add(s)}
 const f=M(new T.CylinderGeometry(11,11,.4,40),mat('#4b5257'),0,-.2,3);A.g.add(f);const n=[[],[]];for(let x=-15;x<16;x++)for(let z=-20;z<9;z++)n[rnd()<.6?0:1].push([x*9,z*9-4]);
 const kg=prism(7,2.4,7,mat('#e3a94e',{glow:1})).geometry;['#e3a94e','#b9c49a'].forEach((c,k)=>{const I=new T.InstancedMesh(kg,mat(c,{glow:1}),n[k].length),m=new T.Matrix4;n[k].forEach((p,i)=>I.setMatrixAt(i,m.makeTranslation(p[0],-9,p[1])));I.frustumCulled=false;A.g.add(I)});
 // mini-Naaldwijk onder een stolp
 const s=mat('#77736a'),k=new T.Group;const t=box(.5,1.3,.5,s);t.position.y=.65;const cp=M(new T.ConeGeometry(.4,.5,4),mat('#5f6e78'),0,1.55,0);cp.rotation.y=.78;k.add(t,cp);for(let i=0;i<7;i++){const h=box(.42,.3,.35,mat(P.brick));h.position.set(-1.1+i*.36,.15,.6+(i%2)*.3);const r=prism(.46,.2,.4,mat(P.slate),1);r.position.set(h.position.x,.3,h.position.z);k.add(h,r)}k.add(M(new T.CylinderGeometry(1.5,1.5,.1,24),mat(P.ground)));
 const dm=M(new T.SphereGeometry(1.6,20,10,0,6.3,0,1.57),mat('#cfe0d4',{op:.28}));dm.castShadow=false;k.add(dm);A.add(k,2.9,1,1.6);A.add(M(new T.CylinderGeometry(1.2,1.5,1,16),mat(P.wood)),2.9,.5,1.6);A.wall(2.9,1.6,2.8,2.8);A.use('stolp',2.9,1.8,{label:'De stolp',r:3});
 A.baas=put(A,alien({s:1.35}),0,1.2,0,2);put(A,alien(),-3,-.4,.5,2);put(A,alien({s:1.1}),5.6,-.6,-.6,2);A.use('baas',0,1.2,{label:'De Kweker',y:2.4,r:3.2});return A;
}};
