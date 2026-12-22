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
 return cache[k]=m;
}
export function skyMat(top,low,cl){
 const c=canvas(1024,512),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,300);
 g.addColorStop(0,top);g.addColorStop(1,low);x.fillStyle=g;x.fillRect(0,0,1024,512);
 for(let i=0;i<70;i++){x.fillStyle=cl[i%cl.length];x.globalAlpha=.3;const a=rnd()*1024,b=rr(20,270);
  for(const o of[0,-1024,1024]){x.beginPath();x.ellipse(a+o,b,rr(50,160),rr(8,30),rr(-.2,.1),0,7);x.fill()}}
 x.globalAlpha=1;painterize(c,{size:16,jit:20,ang:-.15});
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
 const s=1024/Math.max(w,h)/1.6,c=canvas(w*s|0,h*s|0),x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);
 painterize(c,{size:12,ang:0});x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';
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
  this.r=r;this.rt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType});
  const c=canvas(256),x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,256);x.lineCap='round';
  for(let i=0;i<2600;i++){const v=rnd()*255|0,a=rr(-.9,.3),l=rr(4,13),px=rnd()*256,py=rnd()*256;x.strokeStyle=`rgba(${v},${rnd()*255|0},${v},.5)`;x.lineWidth=rr(1,3.4);
   for(const o of[0,256,-256])for(const p of[0,256,-256]){x.beginPath();x.moveTo(px+o,py+p);x.lineTo(px+o+Math.cos(a)*l,py+p+Math.sin(a)*l);x.stroke()}}
  const nt=new T.CanvasTexture(c);nt.wrapS=nt.wrapT=T.RepeatWrapping;
  this.u={t:{value:this.rt.texture},n:{value:nt},px:{value:new T.Vector2()},mad:{value:0},time:{value:0}};
  this.s=new T.Scene();this.c=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const m=new T.ShaderMaterial({uniforms:this.u,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`precision highp float;varying vec2 v;uniform sampler2D t,n;uniform vec2 px;uniform float mad,time;
  void q(vec2 uv,vec2 d,inout vec3 best,inout float mv){vec3 m=vec3(0.),s=vec3(0.);
   for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=min(texture2D(t,uv+vec2(float(i),float(j))*d*px).rgb,4.);c=sqrt(max(c,0.));m+=c;s+=c*c;}
   m/=16.;s=abs(s/16.-m*m);float k=s.r+s.g+s.b;if(k<mv){mv=k;best=m;}}
  void main(){vec2 nu=v/px/256.;vec4 w=texture2D(n,nu*.6);
   vec2 uv=v+(w.rg-.5)*px*7.;uv+=mad*vec2(sin(v.y*24.+time*9.),cos(v.x*20.+time*7.))*.006;
   vec3 c=vec3(0.);float mv=1e9;q(uv,vec2(1.,1.),c,mv);q(uv,vec2(-1.,1.),c,mv);q(uv,vec2(1.,-1.),c,mv);q(uv,vec2(-1.,-1.),c,mv);
   float a=texture2D(n,nu).r,b=texture2D(n,nu+vec2(.006,.006)).r;
   c*=1.+(a-b)*.3+(w.r-.5)*.1;
   vec2 f=v/px;c*=1.+.025*sin(f.x*2.1)*sin(f.y*2.1);
   float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.86);c=mix(c*vec3(.96,1.,1.04),c*vec3(1.03,1.,.94),smoothstep(.2,.8,l));
   vec2 e=v-.5;c*=1.-dot(e,e)*.55;
   gl_FragColor=vec4(pow(c,vec3(.86)),1.);}`});
  this.s.add(new T.Mesh(new T.PlaneGeometry(2,2),m));
 }
 size(w,h){this.rt.setSize(w,h);this.u.px.value.set(1/w,1/h)}
 render(s,c){this.r.setRenderTarget(this.rt);this.r.render(s,c);this.r.setRenderTarget(null);this.r.render(this.s,this.c)}
}
