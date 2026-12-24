// Alles wat "schilderij" is: verfstreek-texturen en de olieverf-nabewerking.
import * as T from '../vendor/three.min.js';

// Kleuren gemeten in het schilderij
export const P={sky:'#d5c09a',low:'#e0b566',ground:'#b3935f',shade:'#8b8069',brick:'#8a5038',brick2:'#6d5a44',stone:'#7b7668',
 slate:'#56585a',green:'#21392e',dress:'#182926',cream:'#e6d6ae',wood:'#5b4530',glass:'#8fa6a0',red:'#a23b24',ink:'#23241f'};

let seed=7;
export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
export const rr=(a,b)=>a+rnd()*(b-a);
export const setSeed=s=>{seed=s};

export function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}

// Maakt van elke platte tekening een laag korte, dikke verfstreken.
export function painterize(cv,{size=9,n,jit=26,ang=null,alpha=.8}={}){
 const x=cv.getContext('2d',{willReadFrequently:true}),w=cv.width,h=cv.height,d=x.getImageData(0,0,w,h).data;
 x.lineCap='round';
 for(const s of[size,size*.5]){
  const k=n||(w*h/(s*s)*1.5)|0;
  for(let i=0;i<k;i++){
   const px=rnd()*w|0,py=rnd()*h|0,o=(py*w+px)*4;if(d[o+3]<40)continue;
   const j=(rnd()-.5)*jit,q=(rnd()-.5)*jit*.4;
   x.strokeStyle=`rgba(${d[o]+j+q|0},${d[o+1]+j|0},${d[o+2]+j-q|0},${alpha})`;
   x.lineWidth=s*rr(.35,.8);
   const a=ang===null?rnd()*6.3:ang+rr(-.4,.4),l=s*rr(.5,1.3);
   x.beginPath();x.moveTo(px-Math.cos(a)*l,py-Math.sin(a)*l);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke();
  }
 }
 return cv;
}
export function tex(cv,rep=false){
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}
const cache={};
// Effen verf in één kleur, met vlekken
export function mat(col,o={}){
 const k=col+JSON.stringify(o);if(cache[k])return cache[k];
 if(!o.glow&&!o.op&&!o.two){const kind=o.brick?'brick':o.plank=='v'?'plankv':o.plank?'plank':o.tile?'tile':'vlak',q=new T.MeshLambertMaterial({map:sharedMat(kind).map});q.color.set(col).multiplyScalar(1.22);q.userData={col,kind};return cache[k]=q}
 const c=canvas(256),x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,256,256);
 const cc=new T.Color(col);
 for(let i=0;i<14;i++){const q=cc.clone().offsetHSL(rr(-.02,.02),rr(-.05,.05),rr(-.06,.06));x.fillStyle='#'+q.getHexString();
  x.globalAlpha=.5;x.beginPath();x.ellipse(rnd()*256,rnd()*256,rr(20,70),rr(12,40),rnd()*3,0,7);x.fill()}
 x.globalAlpha=1;
 if(o.brick){x.globalAlpha=.35;x.fillStyle='#d8b58a';for(let y=0;y<256;y+=16)x.fillRect(0,y,256,2)}
 if(o.plank){x.globalAlpha=.5;x.fillStyle='#1d160e';for(let y=0;y<256;y+=32)x.fillRect(o.plank=='v'?y:0,o.plank=='v'?0:y,o.plank=='v'?3:256,o.plank=='v'?256:3)}
 x.globalAlpha=1;
 painterize(c,{jit:o.jit||24,size:o.size||13,ang:o.ang??(o.brick?0:null)});
 const m=o.glow?new T.MeshBasicMaterial({map:tex(c,true)}):new T.MeshLambertMaterial({map:tex(c,true)});
 if(o.op){m.transparent=true;m.opacity=o.op;m.depthWrite=false}
 if(o.two)m.side=T.DoubleSide;
 m.userData={col,kind:o.glow||o.op||o.two?null:o.brick?'brick':o.plank=='v'?'plankv':o.plank?'plank':o.tile?'tile':'vlak'};
 return cache[k]=m;
}
// Eén gedeelde verftextuur per soort oppervlak; de kleur zit per hoekpunt.
const shared={};
function sharedMat(kind){
 if(shared[kind])return shared[kind];
 const c=canvas(512),x=c.getContext('2d'),n=512;x.fillStyle='#dcdcdc';x.fillRect(0,0,n,n);
 const blot=(k,a,b,w,h)=>{for(let i=0;i<k;i++){const v=rr(a,b)|0;x.fillStyle=`rgb(${v+rr(-8,8)|0},${v|0},${v+rr(-10,6)|0})`;x.globalAlpha=.45;x.beginPath();x.ellipse(rnd()*n,rnd()*n,rr(w*.4,w),rr(h*.4,h),rnd()*3,0,7);x.fill()}x.globalAlpha=1};
 blot(60,185,250,70,34);
 if(kind=='brick'){const H=512/24,W=512/8;x.fillStyle='#f2e6cc';x.globalAlpha=.55;x.fillRect(0,0,n,n);x.globalAlpha=1;for(let r=0;r<24;r++)for(let k=-1;k<9;k++){const v=rr(150,238)|0;x.fillStyle=`rgb(${v+rr(0,16)|0},${v|0},${v-rr(0,14)|0})`;x.fillRect(k*W+(r%2)*W/2+1.5,r*H+1.5,W-3,H-3.5)}}
 if(kind=='tile'){const H=32,W=32;for(let r=0;r<16;r++)for(let k=0;k<16;k++){const v=rr(165,240)|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(k*W,r*H,W,H);x.fillStyle='rgba(40,34,30,.55)';x.fillRect(k*W,r*H+H-7,W,7);x.fillStyle='rgba(40,34,30,.3)';x.fillRect(k*W+W-6,r*H,6,H);x.fillStyle='rgba(255,255,245,.35)';x.fillRect(k*W+6,r*H,8,H-8)}}
 if(kind[0]=='p')for(let i=0;i<10;i++){const v=rr(170,240)|0,a=i*51.2;x.fillStyle=`rgb(${v},${v-4|0},${v-10|0})`;kind=='plankv'?x.fillRect(a,0,49,n):x.fillRect(0,a,n,49);x.fillStyle='rgba(30,22,14,.7)';kind=='plankv'?x.fillRect(a+48,0,3.5,n):x.fillRect(0,a+48,n,3.5);
  x.strokeStyle='rgba(60,45,30,.25)';for(let k=0;k<4;k++){const b=a+rr(4,46);x.beginPath();kind=='plankv'?(x.moveTo(b,0),x.lineTo(b+rr(-4,4),n)):(x.moveTo(0,b),x.lineTo(n,b+rr(-4,4)));x.lineWidth=rr(1,3);x.stroke()}}
 painterize(c,{size:kind=='vlak'?15:7,jit:26,alpha:kind=='vlak'?.7:.45,ang:kind=='plankv'?1.57:kind=='vlak'?null:0});
 return shared[kind]=new T.MeshLambertMaterial({map:tex(c,true),vertexColors:true});
}
// Smelt een groep losse vormen samen tot een paar meshes. Zo mag er veel detail in.
export function bake(root,{ao=0}={}){
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),G=new Map,keep=[],m4=new T.Matrix4,cc=new T.Color;
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;if(Array.isArray(o.material)){keep.push(o);return}
  const k=o.material.userData.kind,key=k||o.material.uuid,mt=k?sharedMat(k):o.material;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(m4.multiplyMatrices(inv,o.matrixWorld));
  for(const n in g.attributes)if(!['position','normal','uv'].includes(n)&&!(n=='color'&&mt.vertexColors&&!k))g.deleteAttribute(n);
  if(k){cc.set(o.material.userData.col).multiplyScalar(1.22);const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=ao?.66+.34*Math.min(1,Math.max(0,p.getY(i))/ao):1;c[i*3]=cc.r*q;c[i*3+1]=cc.g*q;c[i*3+2]=cc.b*q}g.setAttribute('color',new T.BufferAttribute(c,3))}
  if(m4.determinant()<0){const p=g.attributes.position;for(let i=0;i<p.count;i+=3)for(const a of Object.values(g.attributes))for(let d=0;d<a.itemSize;d++){const t=a.array[(i+1)*a.itemSize+d];a.array[(i+1)*a.itemSize+d]=a.array[(i+2)*a.itemSize+d];a.array[(i+2)*a.itemSize+d]=t}}
  const e=G.get(key)||{mt,l:[],sh:0};e.l.push(g);e.sh|=o.castShadow;G.set(key,e)});
 const out=new T.Group;out.position.copy(root.position);out.rotation.copy(root.rotation);out.scale.copy(root.scale);
 for(const e of G.values()){const o=new T.Mesh(T.mergeGeometries(e.l),e.mt);o.castShadow=!!e.sh;o.receiveShadow=true;out.add(o)}
 for(const o of keep){const q=new T.Mesh(o.geometry,o.material);q.applyMatrix4(m4.multiplyMatrices(inv,o.matrixWorld));q.castShadow=q.receiveShadow=true;out.add(q)}
 return out;
}
// klinkers van dichtbij, over de grote grondschildering heen
export function klinkers(m){const n=1024,c=canvas(n),x=c.getContext('2d');x.fillStyle='#6f6a5e';x.fillRect(0,0,n,n);const H=n/16,W=n/8;for(let r=0;r<16;r++)for(let k=0;k<9;k++){const v=rr(108,150),q=(k==8?0:k)*97+r*31,z=((Math.sin(q)*43758.5)%1+1)%1*46-23;x.fillStyle=`rgb(${v+z+6|0},${v+z|0},${v+z-5|0})`;const X=k*W-(r%2)*W/2,Y=r*H;x.beginPath();x.roundRect(X+4,Y+4,W-8,H-9,9);x.fill();x.fillStyle='rgba(255,248,226,.2)';x.fillRect(X+10,Y+7,W-22,7);x.fillStyle='rgba(30,26,22,.22)';x.fillRect(X+8,Y+H-16,W-18,8)}
 for(let i=0;i<260;i++){x.fillStyle=rnd()<.5?'rgba(96,106,62,.4)':'rgba(60,54,46,.35)';x.beginPath();x.ellipse(rr(20,1004),(rnd()*16|0)*H+rr(-3,3)+1,rr(5,16),rr(2,5),0,0,7);x.fill()}painterize(c,{size:9,n:5200,jit:16,alpha:.4,ang:0});const t=tex(c,true);t.colorSpace=T.NoColorSpace;
 m.onBeforeCompile=s=>{s.uniforms.dt={value:t};s.fragmentShader='uniform sampler2D dt;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 k=texture2D(dt,vMapUv*25.).rgb*2.05;float a=smoothstep(.36,.6,texture2D(dt,vMapUv*.83+.2).g+diffuseColor.r*.12);diffuseColor.rgb*=mix(vec3(1.),k,.55+.4*a);}')};return m}
export function skyMat(top,low,cl,sun){
 const c=canvas(1024,512),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,300);
 g.addColorStop(0,top);g.addColorStop(1,low);x.fillStyle=g;x.fillRect(0,0,1024,512);
 for(let i=0;i<70;i++){x.fillStyle=cl[i%cl.length];x.globalAlpha=.3;const a=rnd()*1024,b=rr(20,270);
  for(const o of[0,-1024,1024]){x.beginPath();x.ellipse(a+o,b,rr(50,160),rr(8,30),rr(-.2,.1),0,7);x.fill()}}
 x.globalAlpha=1;if(sun!==undefined){for(const o of[0,-1024,1024]){const g=x.createRadialGradient(sun+o,232,4,sun+o,232,210);g.addColorStop(0,'rgba(255,244,205,1)');g.addColorStop(.16,'rgba(252,214,138,.85)');g.addColorStop(1,'rgba(240,180,90,0)');x.fillStyle=g;x.fillRect(0,0,1024,512)}}
 painterize(c,{size:15,jit:22,ang:-.15});
 return new T.MeshBasicMaterial({map:tex(c),side:T.BackSide,fog:false,depthWrite:false});
}
// Gevel met ramen, deur en eventueel een uithangbord
export function facade({w=6,h=4,wall=P.brick,trim=P.cream,floors=1,cols=3,door=1,sign,signCol=P.green,signInk='#f3e2b4',lit=0,doorCol=P.green,shop=0}){
 const s=Math.min(100,1024/Math.max(w,h)),c=canvas(w*s|0,h*s|0),x=c.getContext('2d'),W=c.width,H=c.height;
 x.fillStyle=wall;x.fillRect(0,0,W,H);
 const cc=new T.Color(wall);
 for(let i=0;i<30;i++){x.fillStyle='#'+cc.clone().offsetHSL(rr(-.02,.02),0,rr(-.07,.07)).getHexString();x.globalAlpha=.5;x.fillRect(rnd()*W,rnd()*H,rr(20,120),rr(8,40))}
 x.globalAlpha=1;x.fillStyle='#4b4234';x.fillRect(0,H-.35*s,W,.35*s);
 const fh=(h-(sign?.9:.2))/floors,cw=w/cols;
 for(let f=0;f<floors;f++)for(let i=0;i<cols;i++){
  const cx=(i+.5)*cw*s,by=H-f*fh*s,isD=f==0&&i==door;
  if(isD){const dw=1.15*s,dh=Math.min(2.4,fh*.85)*s;x.fillStyle=trim;x.fillRect(cx-dw/2-.13*s,by-dh-.13*s,dw+.26*s,dh+.13*s);x.fillStyle=doorCol;x.fillRect(cx-dw/2,by-dh,dw,dh);
   x.fillStyle=lit?'#f2c465':'#46514b';x.fillRect(cx-dw*.32,by-dh*.92,dw*.64,dh*.3);continue}
  const ww=Math.min(shop&&!f?cw*.82:1.15,cw*.82)*s,wh=fh*(shop&&!f?.6:.55)*s,ty=by-fh*(shop&&!f?.84:.82)*s;
  x.fillStyle=trim;x.fillRect(cx-ww/2-.09*s,ty-.09*s,ww+.18*s,wh+.2*s);
  x.fillStyle=lit&&(i+f)%2==0?'#efbd5c':rnd()<.5?'#3f4b4b':'#5a6a66';x.fillRect(cx-ww/2,ty,ww,wh);
  x.fillStyle=trim;if(!shop||f){x.fillRect(cx-.03*s,ty,.06*s,wh);x.fillRect(cx-ww/2,ty+wh*.4,ww,.06*s)}
 }
 painterize(c,{size:.09*s,jit:28,ang:0});
 if(sign){x.fillStyle=signCol;x.fillRect(W*.05,.08*s,W*.9,.78*s);let f=.62*s;
  x.font=`${f}px Fell,Georgia,serif`;const m=x.measureText(sign).width;if(m>W*.84)f*=W*.84/m;
  x.font=`${f}px Fell,Georgia,serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=signInk;x.fillText(sign,W/2,.49*s)}
 return new T.MeshLambertMaterial({map:tex(c)});
}
export function signMat(lines,w,h,bg=P.green,ink='#f3e2b4'){
 const s=1024/Math.max(w,h),c=canvas(w*s|0,h*s|0),x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);
 painterize(c,{size:15,ang:0});x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';
 lines=[].concat(lines);const lh=c.height/lines.length;
 lines.forEach((l,i)=>{let f=lh*.68;x.font=`${f}px Fell,Georgia,serif`;const m=x.measureText(l).width;if(m>c.width*.9)f*=c.width*.9/m;x.font=`${f}px Fell,Georgia,serif`;x.fillText(l,c.width/2,lh*(i+.54))});
 return new T.MeshLambertMaterial({map:tex(c),emissive:0x3a3628});
}
// Kale boom als geschilderde silhouetkaart
export function treeMat(col,young){
 const c=canvas(512),x=c.getContext('2d');x.lineCap='round';
 const br=(a,b,an,l,w)=>{const q=a+Math.cos(an)*l,z=b+Math.sin(an)*l;x.strokeStyle=rnd()<.25?'#8b7550':col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);
  x.quadraticCurveTo((a+q)/2+rr(-6,6),(b+z)/2,q,z);x.stroke();if(l<(young?10:17))return;
  const n=young?2:3;for(let i=0;i<n;i++)br(q,z,an+rr(-.62,.62),l*rr(.62,.84),Math.max(1.5,w*.6));
  if(rnd()<.35)br((a+q)/2,(b+z)/2,an+rr(-1,1),l*.55,Math.max(1.5,w*.45))};
 br(256,512,-1.57,young?104:92,young?7:18);
 x.globalAlpha=.3;for(let i=0;i<0;i++){const a=rnd()*6.3,r=Math.sqrt(rnd());x.fillStyle=rnd()<.5?col:'#a98f5f';x.beginPath();x.ellipse(256+Math.cos(a)*r*190,215+Math.sin(a)*r*180,rr(5,14),rr(3,8),rnd()*3,0,7);x.fill()}
 const t=tex(c);return new T.MeshLambertMaterial({map:t,emissive:0x4a4236,emissiveMap:t,alphaTest:.22,side:T.DoubleSide});
}
export function plantMat(){
 const c=canvas(256,512),x=c.getContext('2d');
 for(let i=0;i<230;i++){x.fillStyle=['#2f5236','#3f6b3d','#557d43','#1f3d2c','#76914c'][i%5];const y=rnd()*500;x.beginPath();x.ellipse(128+rr(-95,95),y,rr(10,30),rr(5,12),rr(-1,1),0,7);x.fill()}
 painterize(c,{size:8,jit:30});
 return new T.MeshLambertMaterial({map:tex(c),alphaTest:.4,side:T.DoubleSide});
}

// Olieverf: Kuwahara-filter + golvende streek + reliëf + linnen + warme toon
export class Oil{
 constructor(r){
  this.r=r;this.rt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const c=canvas(256),x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,256);x.lineCap='round';
  for(let i=0;i<2600;i++){const v=rnd()*255|0,a=rr(-.9,.3),l=rr(4,13),px=rnd()*256,py=rnd()*256;x.strokeStyle=`rgba(${v},${rnd()*255|0},${v},.5)`;x.lineWidth=rr(1,3.4);
   for(const o of[0,256,-256])for(const p of[0,256,-256]){x.beginPath();x.moveTo(px+o,py+p);x.lineTo(px+o+Math.cos(a)*l,py+p+Math.sin(a)*l);x.stroke()}}
  const nt=new T.CanvasTexture(c);nt.wrapS=nt.wrapT=T.RepeatWrapping;
  this.u={t:{value:this.rt.texture},n:{value:nt},px:{value:new T.Vector2()},mad:{value:0},time:{value:0},gloed:{value:.5},nacht:{value:0},fijn:{value:1}};
  this.s=new T.Scene();this.c=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const m=new T.ShaderMaterial({uniforms:this.u,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`precision highp float;varying vec2 v;uniform sampler2D t,n;uniform vec2 px;uniform float mad,time,gloed,nacht,fijn;
  vec3 g(vec2 u){return sqrt(clamp(textureLod(t,u,0.).rgb,0.,4.));}
  vec3 br(vec2 u,float l){vec3 c=min(textureLod(t,u,l).rgb,3.);return c*smoothstep(mix(.78,.4,nacht),mix(1.5,1.,nacht),max(c.r,max(c.g,c.b)));}
  vec3 bl(vec2 u,float l){float r=exp2(l)*.55;vec2 a=px*r;return(br(u+a*vec2(1.,.4),l)+br(u+a*vec2(-.4,1.),l)+br(u+a*vec2(-1.,-.4),l)+br(u+a*vec2(.4,-1.),l))*.25;}
  float lu(vec2 u){return dot(g(u),vec3(.3,.59,.11));}
  void q(vec2 uv,vec2 d1,vec2 d2,inout vec3 best,inout float mv){vec3 m=vec3(0.),s=vec3(0.);
   for(int i=0;i<4;i++)for(int j=0;j<3;j++){vec3 c=g(uv+(float(i)*d1+float(j)*d2)*px);m+=c;s+=c*c;}
   m/=12.;s=abs(s/12.-m*m);float k=s.r+s.g+s.b;if(k<mv){mv=k;best=m;}}
  void main(){vec2 nu=v/px/256.;vec4 w=texture2D(n,nu*.7);
   vec2 uv=v+(w.rg-.5)*px*3.4;uv+=mad*vec2(sin(v.y*24.+time*9.),cos(v.x*20.+time*7.))*.006;
   vec2 e1=vec2(px.x*2.,0.),e2=vec2(0.,px.y*2.);vec2 gr=vec2(lu(uv+e1)-lu(uv-e1),lu(uv+e2)-lu(uv-e2));float gl=length(gr);
   float rest=(w.g-.5)*2.4-.35;vec2 ta=gl>.03?vec2(-gr.y,gr.x)/gl:vec2(cos(rest),sin(rest));vec2 no=vec2(-ta.y,ta.x);ta*=1.12*fijn;no*=.8*fijn;
   vec3 c=vec3(0.);float mv=1e9;q(uv,ta,no,c,mv);q(uv,-ta,no,c,mv);q(uv,ta,-no,c,mv);q(uv,-ta,-no,c,mv);
   c=mix(c,g(uv),.3+.22*smoothstep(.05,.3,gl));c*=1.-.16*smoothstep(.12,.5,gl);c+=(w.rgb-.5)*vec3(.05,.035,.06);
   float a=texture2D(n,nu).r,b=texture2D(n,nu+vec2(.006,.006)).r;
   c*=1.+(a-b)*.3+(w.r-.5)*.1;
   vec2 f=v/px;c*=1.+.025*sin(f.x*2.1)*sin(f.y*2.1);
   vec2 bu=v+(w.rg-.5)*px*26.;vec3 bm=bl(bu,3.)*.4+bl(bu,4.5)*.38+bl(bu,6.)*.3;c+=bm*gloed*vec3(1.05,.86,.6)*(.75+w.g*.5);
   float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.95);c=mix(c*vec3(.86,.98,1.16),c*vec3(1.04,1.,.93),smoothstep(.12,.72,l));c=mix(c,c*vec3(.93,.98,1.1),nacht*.32);
   vec2 e=v-.5;c*=1.-dot(e,e)*.55;
   gl_FragColor=vec4(pow(c,vec3(.86)),1.);}`});
  this.s.add(new T.Mesh(new T.PlaneGeometry(2,2),m));
 }
 size(w,h){this.rt.setSize(w,h);this.u.px.value.set(1/w,1/h)}
 render(s,c){this.r.setRenderTarget(this.rt);this.r.render(s,c);this.r.setRenderTarget(null);this.r.render(this.s,this.c)}
}

// geschilderde achtergrond voor de puzzels
export function doekUrl(){const c=canvas(512),x=c.getContext('2d'),g=x.createRadialGradient(256,190,30,256,256,380);g.addColorStop(0,'#4a4a36');g.addColorStop(.55,'#2b3029');g.addColorStop(1,'#14140f');x.fillStyle=g;x.fillRect(0,0,512,512);painterize(c,{size:20,jit:16,ang:-.3,alpha:.5});return c.toDataURL('image/jpeg',.85)}

// glas: glimt in de zon en bij lamplicht
const gl={};export function glas(c){if(gl[c])return gl[c];const q=new T.Color(c);return gl[c]=new T.MeshPhongMaterial({color:q.clone().multiplyScalar(1.25),emissive:q.clone().multiplyScalar(.22),specular:'#fff3d0',shininess:46})}
// eigen etiketten, met de hand geletterd
const et={};export function etiket(t,c){const k=t+c;if(et[k])return et[k];const v=canvas(512,192),x=v.getContext('2d'),q=new T.Color(c),d='#'+q.clone().multiplyScalar(.6).getHexString();x.fillStyle='#f3ead2';x.fillRect(0,0,512,192);x.fillStyle=c;x.fillRect(0,0,512,30);x.fillRect(0,162,512,30);x.fillStyle=d;x.fillRect(0,30,512,6);x.fillRect(0,156,512,6);x.textAlign='center';x.textBaseline='middle';
 for(const X of[128,384]){x.fillStyle=d;let f=74;x.font=f+'px Fell,Georgia,serif';const w=x.measureText(t).width;if(w>205)f*=205/w;x.font=f+'px Fell,Georgia,serif';x.fillText(t,X,88);x.font='22px Fell,Georgia,serif';x.fillText('uit het Westland',X,136)}for(const X of[0,256]){x.fillStyle=c;x.beginPath();x.arc(X,96,20,0,7);x.arc(X+512,96,20,0,7);x.fill()}
 painterize(v,{size:5,n:2600,jit:12,alpha:.22,ang:0});const m=tex(v);m.anisotropy=8;return et[k]=new T.MeshPhongMaterial({map:m,specular:'#3a3526',shininess:18})}
