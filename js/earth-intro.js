/* DEVOCRAT intro, part 1: a South Indian hilltop at night under the Milky Way, then a rise
   through the atmosphere, past the Moon and out into space. universe.js drives the timing
   (ground → lift → ascend → warp) and then hands over to the galaxy scene.
   Units are kilometres. The hill sits on top of the Earth sphere (centre at 0,-R,0). */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V3=THREE.Vector3,Y=new V3(0,1,0);
const clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp,deg=THREE.MathUtils.degToRad;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function makeNoise(seed){
 const r=rng(seed),perm=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]]}
 const p=new Uint8Array(512);for(let i=0;i<512;i++)p[i]=perm[i&255];
 const gr=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:(h===12||h===14?x:z);return((h&1)?-u:u)+((h&2)?-v:v)},fd=t=>t*t*t*(t*(t*6-15)+10);
 return(x,y,z)=>{const X=Math.floor(x)&255,Yi=Math.floor(y)&255,Z=Math.floor(z)&255;x-=Math.floor(x);y-=Math.floor(y);z-=Math.floor(z);const u=fd(x),v=fd(y),w=fd(z);
  const A=p[X]+Yi,AA=p[A]+Z,AB=p[A+1]+Z,B=p[X+1]+Yi,BA=p[B]+Z,BB=p[B+1]+Z;
  return lerp(lerp(lerp(gr(p[AA],x,y,z),gr(p[BA],x-1,y,z),u),lerp(gr(p[AB],x,y-1,z),gr(p[BB],x-1,y-1,z),u),v),lerp(lerp(gr(p[AA+1],x,y,z-1),gr(p[BA+1],x-1,y,z-1),u),lerp(gr(p[AB+1],x,y-1,z-1),gr(p[BB+1],x-1,y-1,z-1),u),v),w)}
}

/* GLSL value noise + fbm, shared by the bakes and the Moon */
const NOISE=`
float hash3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vnoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<OCT;i++){s+=a*vnoise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
`;

export function createEarthIntro({renderer,small=false,PR=1,portrait=false}){
 const R=6371,C=new V3(0,-R,0);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x000000);
 const camera=new THREE.PerspectiveCamera(portrait?68:55,innerWidth/innerHeight,.0005,300);camera.rotation.order='YXZ';
 const disposables=[];const keep=o=>(disposables.push(o),o);
 const additive={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
 const OCT=small?5:6;

 /* where things are: night at the hill, Sun hiding behind the Earth for the view from space */
 const nEnd=new V3(.25,.75,.6).normalize();
 const perpY=Y.clone().addScaledVector(nEnd,-nEnd.dot(Y)).normalize();
 const sunDir=nEnd.clone().negate().addScaledVector(perpY,.32).normalize();
 const right=new V3().crossVectors(nEnd,Y).normalize().negate();
 const moonPos=C.clone().addScaledVector(nEnd,30500).addScaledVector(right,5600).addScaledVector(perpY,-900);
 const DEND=43000;
 // galactic centre: low over the hills, a little right of straight ahead; the band climbs up-left
 const gc=new V3(Math.sin(deg(11))*Math.cos(deg(17)),Math.sin(deg(17)),-Math.cos(deg(11))*Math.cos(deg(17))).normalize();
 const tUp=new V3(-.55,.85,-.1).normalize();tUp.addScaledVector(gc,-tUp.dot(gc)).normalize();
 const gPole=new V3().crossVectors(gc,tUp).normalize(),gZ=new V3().crossVectors(gc,gPole).normalize();
 const town=new V3(-.7,0,-.7).normalize();

 /* one-off GPU bakes so the per-frame shaders stay cheap */
 function bake(w,h,frag){
  const rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.ClampToEdgeWrapping});
  const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const g=new THREE.PlaneGeometry(2,2),m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`#define OCT ${OCT}\n${NOISE}\n${frag}`});
  sc.add(new THREE.Mesh(g,m));const prev=renderer.getRenderTarget();renderer.setRenderTarget(rt);renderer.render(sc,cam);renderer.setRenderTarget(prev);g.dispose();m.dispose();keep(rt);return rt.texture;
 }
 const BMAX=.8;
 // Milky Way in galactic coordinates (x: longitude, y: latitude -BMAX..BMAX), linear light
 const mwTex=bake(small?2048:3072,small?512:768,`varying vec2 vUv;
 void main(){float L=(vUv.x*2.-1.)*3.14159265,B=(vUv.y*2.-1.)*${BMAX.toFixed(2)};
  vec3 d=vec3(cos(B)*cos(L),sin(B),cos(B)*sin(L));
  float n1=fbm(d*3.),n2=fbm(d*9.+5.),n3=fbm(d*26.+11.),n4=fbm(d*60.+2.);
  float wid=.085+.075*exp(-L*L*1.4)+.035*(n1-.5);
  float disk=exp(-pow(B/wid,2.)),outer=exp(-pow(B/(wid*2.8),2.))*.4;
  float bul=exp(-L*L/.07-B*B/.02)+exp(-L*L/.45-B*B/.07)*.45;
  float lum=(disk*(.35+1.1*n2*n1)+outer*(.4+n1))*(.45+.55*exp(-L*L*.3));
  lum*=.55+.8*n3*(.7+.6*n4);
  vec3 col=vec3(.56,.62,.78)*lum*.3+vec3(1.,.78,.52)*bul*.42*(.75+.5*n3);
  float rf=fbm(d*7.+17.),rf2=fbm(d*22.+3.),rf3=fbm(d*48.+9.);
  float off=.014*sin(L*2.3)+.03*(rf-.5);
  float rift=exp(-pow((B-off)/(.016+.034*rf),2.))*smoothstep(2.4,.1,abs(L));
  float patches=smoothstep(.5,.78,rf*.65+rf2*.45)*exp(-pow(B/(wid*1.6),2.));
  float tau=(rift*(1.+.9*rf2)+patches*1.1)*(.75+.5*rf3);
  col*=exp(-tau*vec3(1.5,1.85,2.4));
  float h2=smoothstep(.64,.8,fbm(d*15.+40.))*disk;col+=vec3(.8,.16,.3)*h2*.14*exp(-tau);
  col+=vec3(.035,.04,.055)*exp(-B*B/.25)*.5;
  gl_FragColor=vec4(col,1.);}`);
 // Earth surface data: r land, g city lights, b clouds, a land tone. Texture poles sit on the limb of every view.
 const bx=Y.clone().add(nEnd).normalize(),by=new V3().crossVectors(Y,nEnd).normalize(),bz=new V3().crossVectors(bx,by).normalize();
 const earthTex=bake(small?1536:2048,small?768:1024,`varying vec2 vUv;
 void main(){float L=(vUv.x*2.-1.)*3.14159265,B=(vUv.y-.5)*3.14159265;vec3 n=vec3(cos(B)*cos(L),sin(B),cos(B)*sin(L));
  float k=fbm(n*1.7)*.72+fbm(n*5.+3.)*.28;float land=smoothstep(.535,.555,k);
  float coast=1.-clamp(abs(k-.545)/.025,0.,1.);
  float urb=smoothstep(.48,.72,fbm(n*8.+7.)),sp=fbm(n*55.+13.),sp2=fbm(n*150.+5.);
  float lights=land*(urb*smoothstep(.52,.8,sp)*.9+smoothstep(.75,.9,sp2)*.35*urb*urb+coast*smoothstep(.55,.8,sp)*.6);
  float cl=smoothstep(.5,.75,fbm(n*3.+20.)*.68+fbm(n*12.+2.)*.32);
  gl_FragColor=vec4(land,lights,cl,fbm(n*6.+30.));}`);

 /* ---------- sky: baked Milky Way dome + real stars + meteor ---------- */
 const sky=new THREE.Group();scene.add(sky);
 const skyU={uTex:{value:mwTex},uGC:{value:gc},uPole:{value:gPole},uZ:{value:gZ},uAtm:{value:1},uMW:{value:1},uFade:{value:0},uTown:{value:town}};
 const skyMat=keep(new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,
  vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D uTex;uniform vec3 uGC,uPole,uZ,uTown;uniform float uAtm,uMW,uFade;varying vec3 vD;
  void main(){vec3 d=normalize(vD);vec3 g=vec3(dot(d,uGC),dot(d,uPole),dot(d,uZ));float L=atan(g.z,g.x),B=asin(clamp(g.y,-1.,1.));
   vec3 mw=vec3(0.);if(abs(B)<${BMAX.toFixed(2)})mw=texture2D(uTex,vec2(L/6.2831853+.5,B/${(2*BMAX).toFixed(2)}+.5)).rgb*smoothstep(${BMAX.toFixed(2)},${(BMAX-.12).toFixed(2)},abs(B));
   float h=d.y,hp=max(h,0.);
   vec3 col=mw*uMW*mix(1.,smoothstep(-.02,.32,h),uAtm);
   float tw=pow(max(dot(normalize(vec3(d.x,0.,d.z)+1e-5),uTown),0.),5.);
   col+=uAtm*(vec3(.016,.024,.046)*exp(-hp*3.5)+vec3(.02,.034,.022)*exp(-hp*16.)*.7+vec3(.08,.042,.018)*tw*exp(-hp*9.));
   if(h<0.)col=mix(col,vec3(.012,.016,.026)*(1.+tw),uAtm*smoothstep(0.,-.02,h));
   gl_FragColor=vec4(col*uFade,1.);}`}));
 const dome=new THREE.Mesh(keep(new THREE.SphereGeometry(1,64,40)),skyMat);dome.renderOrder=-10;dome.frustumCulled=false;sky.add(dome);
 const starU={uPR:{value:PR},uAtm:{value:1},uTime:{value:0},uFade:{value:0}};
 const starMat=keep(new THREE.ShaderMaterial({...additive,uniforms:starU,
  vertexShader:`attribute float aMag,aPh;attribute vec3 aCol;uniform float uPR,uAtm,uTime,uFade;varying vec3 vC;varying float vA;
  void main(){vec3 d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   float ext=mix(1.,smoothstep(-.01,.22,d.y),uAtm),vis=mix(1.,smoothstep(.3,.62,aMag),uAtm);
   float tw=1.+uAtm*(.25+.5*(1.-clamp(d.y*3.,0.,1.)))*sin(uTime*(4.+aPh*6.)+aPh*40.);
   vA=uFade*ext*vis*tw*(.22+aMag*1.1);vC=aCol;gl_PointSize=(1.+aMag*aMag*2.8)*uPR*(1.15-.15*uAtm);}`,
  fragmentShader:`varying vec3 vC;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float a=exp(-dot(c,c)*14.)*vA;if(a<.01)discard;gl_FragColor=vec4(vC,a);}`}));
 {
  const r=rng(77),n=small?6000:12000,p=new Float32Array(n*3),m=new Float32Array(n),ph=new Float32Array(n),col=new Float32Array(n*3);
  const cs=['#9bb0ff','#aabfff','#cad7ff','#f8f7ff','#fff4ea','#ffd2a1','#ffcc6f'].map(h=>new THREE.Color(h)),g=()=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
  const d=new V3();
  for(let i=0;i<n;i++){
   if(r()<.45){const L=g()*1.2,B=g()*.12;d.copy(gc).multiplyScalar(Math.cos(B)*Math.cos(L)).addScaledVector(gPole,Math.sin(B)).addScaledVector(gZ,Math.cos(B)*Math.sin(L))}
   else d.set(g(),g(),g());
   d.normalize();p.set([d.x,d.y,d.z],i*3);m[i]=Math.pow(r(),5.5);ph[i]=r();const c=cs[Math.min(cs.length-1,Math.floor(Math.pow(r(),.8)*cs.length))];col.set([c.r,c.g,c.b],i*3);
  }
  const geo=keep(new THREE.BufferGeometry());geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.setAttribute('aMag',new THREE.BufferAttribute(m,1));geo.setAttribute('aPh',new THREE.BufferAttribute(ph,1));geo.setAttribute('aCol',new THREE.BufferAttribute(col,3));
  const pts=new THREE.Points(geo,starMat);pts.frustumCulled=false;pts.renderOrder=-9;sky.add(pts);
 }
 // shooting star: a short trail of points sliding along a great circle
 const metU={uS:{value:new V3(.35,.62,-.7).normalize()},uE:{value:new V3(-.05,.36,-.93).normalize()},uU:{value:-1},uPR:{value:PR},uFade:{value:0}};
 const metMat=keep(new THREE.ShaderMaterial({...additive,uniforms:metU,
  vertexShader:`attribute float aT;uniform vec3 uS,uE;uniform float uU,uPR,uFade;varying float vA;
  void main(){float t=uU-aT*.22;vec3 d=normalize(mix(uS,uE,clamp(t,0.,1.)));gl_Position=projectionMatrix*modelViewMatrix*vec4(d,1.);
   vA=uFade*step(0.,t)*step(t,1.)*(1.-aT)*sin(clamp(uU,0.,1.)*3.14159);gl_PointSize=(2.4-aT*1.6)*uPR;}`,
  fragmentShader:`varying float vA;void main(){vec2 c=gl_PointCoord-.5;float a=exp(-dot(c,c)*12.)*vA;if(a<.01)discard;gl_FragColor=vec4(vec3(1.4,1.5,1.6),a);}`}));
 {const n=60,a=new Float32Array(n),p=new Float32Array(n*3);for(let i=0;i<n;i++)a[i]=i/n;const g=keep(new THREE.BufferGeometry());g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aT',new THREE.BufferAttribute(a,1));
  const m=new THREE.Points(g,metMat);m.frustumCulled=false;m.renderOrder=-8;sky.add(m)}

 /* ---------- the hill: terrain with haze, coconut palms, grass, a far gopuram, village lights ---------- */
 const land=new THREE.Group();scene.add(land);
 const nz=makeNoise(5150);
 const fbm2=(x,z,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*nz(x*f,.37*i,z*f);f*=2.03;a*=.5}return s};
 const H=(x,z)=>{const r=Math.hypot(x,z);let h=-.42*ss(.035,1.5,r)+nz(x*6,1.3,z*6)*.012*(1-ss(.02,.3,r));
  const m=ss(1.3,7,r),rid=1-Math.abs(fbm2(x/7,z/7));return h+m*(.12+.95*rid*rid*(.5+.5*ss(4,26,r))+.2*fbm2(x/2,z/2,3))};
 const eye0=new V3(0,H(0,0)+.0017,0);
 const hazeU={uFade:{value:0},uHaze:{value:new THREE.Color(.014,.019,.032)},uK:{value:16}};
 const terrMat=keep(new THREE.ShaderMaterial({uniforms:hazeU,
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uHaze;uniform float uFade,uK;varying vec3 vW;void main(){float d=distance(vW,cameraPosition);vec3 c=mix(vec3(.0016,.002,.0032),uHaze,1.-exp(-d/uK));gl_FragColor=vec4(c*uFade,1.);}`}));
 {
  const rings=[0];let r=.003;while(r<75){rings.push(r);r*=small?1.13:1.085}
  const SEG=small?180:300,pos=new Float32Array(rings.length*SEG*3),idx=[];
  rings.forEach((rr,i)=>{for(let j=0;j<SEG;j++){const a=j/SEG*Math.PI*2,x=Math.cos(a)*rr,z=Math.sin(a)*rr;pos.set([x,H(x,z),z],(i*SEG+j)*3)}});
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<SEG;j++){const a=i*SEG+j,b=i*SEG+(j+1)%SEG,c=a+SEG,d=b+SEG;idx.push(a,b,c,b,d,c)}
  const g=keep(new THREE.BufferGeometry());g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);
  land.add(new THREE.Mesh(g,terrMat));
 }
 const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=keep(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
 /* real 3D coconut palms: tapered ringed trunk, arching fronds with single leaflets, dead fronds, coconuts.
    Built at height 1 (crown) and scaled to kilometres per tree; lit by the night sky, swaying in the wind. */
 function buildPalm(r){
  const parts=[],col=new THREE.Color();
  const paint=(g,fn)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){fn(col,p.getY(i),i);c.set([col.r,col.g,col.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));parts.push(g)};
  // trunk
  const lean=new V3((r()-.5)*.5,0,(r()-.5)*.5),bend=(r()-.5)*.25;
  const curve=new THREE.CatmullRomCurve3([new V3(0,-.02,0),new V3(lean.x*.25+bend*.1,.35,lean.z*.25),new V3(lean.x*.65+bend*.15,.7,lean.z*.65),new V3(lean.x,1,lean.z)]);
  const S=46,RS=9,fr=curve.computeFrenetFrames(S,false),tp=[],ti=[];
  for(let i=0;i<=S;i++){const t=i/S,c=curve.getPointAt(t),rad=lerp(.03,.017,Math.pow(t,.6))*(1+.09*Math.max(0,Math.sin(t*150)))*(1+.7*Math.exp(-t*22));
   for(let j=0;j<=RS;j++){const a=j/RS*Math.PI*2;tp.push(c.x+(Math.cos(a)*fr.normals[i].x+Math.sin(a)*fr.binormals[i].x)*rad,c.y+(Math.cos(a)*fr.normals[i].y+Math.sin(a)*fr.binormals[i].y)*rad,c.z+(Math.cos(a)*fr.normals[i].z+Math.sin(a)*fr.binormals[i].z)*rad)}}
  for(let i=0;i<S;i++)for(let j=0;j<RS;j++){const a=i*(RS+1)+j,b=a+RS+1;ti.push(a,b,a+1,a+1,b,b+1)}
  const trunk=new THREE.BufferGeometry();trunk.setAttribute('position',new THREE.Float32BufferAttribute(tp,3));trunk.setIndex(ti);trunk.computeVertexNormals();
  paint(trunk,(c,y)=>c.setRGB(.32,.27,.22).multiplyScalar(.75+.35*Math.abs(Math.sin(y*150))));
  const crown=curve.getPointAt(1);
  // a leaf strip: a list of centre points + side vector → thin ribbon
  const ribbon=(pts,side,w0,w1,tone)=>{const pos=[];for(let i=0;i<pts.length-1;i++){const wa=lerp(w0,w1,i/(pts.length-1)),wb=lerp(w0,w1,(i+1)/(pts.length-1)),a=pts[i],b=pts[i+1];
    const a0=a.clone().addScaledVector(side,-wa),a1=a.clone().addScaledVector(side,wa),b0=b.clone().addScaledVector(side,-wb),b1=b.clone().addScaledVector(side,wb);pos.push(...a0.toArray(),...b0.toArray(),...a1.toArray(),...a1.toArray(),...b0.toArray(),...b1.toArray())}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));paint(g,c=>c.copy(tone));};
  const frond=(az,el,len,droop,dead)=>{
   const h=new V3(Math.cos(az),0,Math.sin(az)),sideH=new V3(-h.z,0,h.x),N=dead?10:20,rach=[];
   const P=s=>crown.clone().addScaledVector(h,len*s*Math.cos(el)).add(new V3(0,len*s*Math.sin(el)-droop*s*s,0));
   for(let i=0;i<=N;i++)rach.push(P(i/N));
   const green=new THREE.Color().setRGB(.16+r()*.05,.27+r()*.07,.1),brown=new THREE.Color(.33,.24,.14),tone=dead?brown:green;
   ribbon(rach,sideH,.006,.0015,tone);
   for(let i=1;i<N;i++){const s=i/N,p=rach[i],tan=rach[i+1].clone().sub(rach[i-1]).normalize();
    for(const sd of [-1,1]){const ll=(dead?.06:.13)*(1-s*.55)*(.8+r()*.4),out=sideH.clone().multiplyScalar(sd).addScaledVector(tan,.35).normalize(),pts=[p];
     for(let k=1;k<=3;k++){const q=k/3;pts.push(p.clone().addScaledVector(out,ll*q).add(new V3(0,-(dead?.05:.045)*q*q-(dead?ll*q*.8:0),0)))}
     const w=tan.clone().cross(out).normalize().cross(out).normalize();ribbon(pts,tan,.006,.0012,tone.clone().multiplyScalar(.85+r()*.3))}}
  };
  const n=15+Math.floor(r()*5);
  for(let k=0;k<n;k++){const az=k/n*Math.PI*2+(r()-.5)*.35,ring=k%3,el=[.75,.35,-.05][ring]+(r()-.5)*.2;frond(az,el,.36+r()*.12,[.06,.16,.24][ring]+r()*.06,false)}
  for(let k=0;k<2+Math.floor(r()*2);k++)frond(r()*Math.PI*2,-1.1-r()*.25,.28,.02,true);
  const nut=new THREE.IcosahedronGeometry(.022,1);
  for(let k=0;k<7;k++){const a=r()*Math.PI*2,g=nut.clone();g.translate(crown.x+Math.cos(a)*.03,crown.y-.035-r()*.02,crown.z+Math.sin(a)*.03);paint(g,c=>c.setRGB(.3,.32,.12))}
  const geo=mergeGeometries(parts);parts.forEach(g=>g.dispose());nut.dispose();return keep(geo);
 }
 const windU={value:0};
 const palmMat=keep(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,side:THREE.DoubleSide}));
 palmMat.onBeforeCompile=sh=>{sh.uniforms.uWind=windU;sh.vertexShader='uniform float uWind;\n'+sh.vertexShader.replace('#include <begin_vertex>',
  `#include <begin_vertex>
  float hh=max(position.y,0.);vec3 o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;float ph=o.x*700.+o.z*530.;
  transformed.x+=(sin(uWind*.9+ph)*.018+sin(uWind*2.7+ph*1.7+position.x*30.)*.006*hh)*hh*hh;
  transformed.z+=(cos(uWind*.7+ph)*.012+cos(uWind*3.1+ph+position.z*30.)*.006*hh)*hh*hh;`)};
 const palmGeos=[rng(42),rng(7),rng(99)].map(buildPalm);
 const PALMS=[[-33,.03,.018],[-23,.052,.0145],[31,.036,.019],[43,.058,.016],[13,.125,.014],[-11,.17,.013],[-44,.095,.015],[55,.085,.0155],[22,.3,.016],[-27,.42,.015],[60,.2,.014],[-60,.07,.017],[70,.04,.018],[-72,.05,.017],[9,.06,.012],[-8,.075,.0125]];
 PALMS.forEach(([az,r,h],i)=>{const x=Math.sin(deg(az))*r,z=-Math.cos(deg(az))*r;const m=new THREE.Mesh(palmGeos[i%3],palmMat);m.position.set(x,H(x,z)-.0005,z);m.scale.setScalar(h);m.rotation.y=i*2.4;land.add(m)});
 // night light for the palms: starry sky above, faint warm glow from the town, cool airglow from the other side
 const skyLight=new THREE.HemisphereLight(0x7d8fc4,0x0a0806,0),townLight=new THREE.DirectionalLight(0xffa860,0),airLight=new THREE.DirectionalLight(0x9fb4ff,0);
 townLight.position.copy(town).multiplyScalar(10).setY(1.2);airLight.position.set(.6,2.5,-1);land.add(skyLight,townLight,airLight);
 // grass and weeds in the foreground
 const grassTex=canvasTex(1024,160,(g,w,h)=>{const r=rng(9);g.strokeStyle=g.fillStyle='#fff';g.lineCap='round';
  for(let i=0;i<520;i++){const x=r()*w,hh=h*(.18+Math.pow(r(),1.6)*.75),b=(r()-.5)*40;g.lineWidth=1+r()*2.2;g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+b*.3,h-hh*.6,x+b,h-hh);g.stroke()}
  for(let i=0;i<16;i++){const x=r()*w,hh=h*(.6+r()*.35);g.lineWidth=1.4;g.beginPath();g.moveTo(x,h);g.lineTo(x+(r()-.5)*14,h-hh);g.stroke();g.beginPath();g.arc(x+(r()-.5)*14,h-hh,2.5+r()*2.5,0,Math.PI*2);g.fill()}
  g.fillRect(0,h-6,w,6)});
 const grassMat=keep(new THREE.MeshBasicMaterial({map:grassTex,color:0x010204,transparent:true,alphaTest:.04,side:THREE.DoubleSide,toneMapped:false}));
 for(let i=0;i<9;i++){const az=-80+i*20,r=.0055+(i%3)*.0012,x=Math.sin(deg(az))*r,z=-Math.cos(deg(az))*r;const g=keep(new THREE.PlaneGeometry(.0068,.00105));g.translate(0,.00052,0);
  const m=new THREE.Mesh(g,grassMat);m.position.set(x,H(x,z)-.00015,z);m.rotation.y=Math.atan2(-x,-z);land.add(m)}
 // temple tower on a distant ridge, with a lamp at its top
 const gopTex=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#fff';const base=h*.82;g.fillRect(w*.12,base,w*.76,h-base);let y=base,hw=w*.36;
  for(let i=0;i<7;i++){const th=h*(.085-i*.006);g.fillRect(w/2-hw,y-th,hw*2,th);g.fillRect(w/2-hw-4,y-th,hw*2+8,4);y-=th;hw*=.86}
  g.beginPath();g.ellipse(w/2,y,hw*1.1,h*.05,0,Math.PI,0);g.fill();for(const dx of [-.5,0,.5]){g.beginPath();g.moveTo(w/2+dx*hw-5,y-h*.04);g.lineTo(w/2+dx*hw,y-h*.085);g.lineTo(w/2+dx*hw+5,y-h*.04);g.fill()}});
 let gop=null;
 {
  const az=-24,dx=Math.sin(deg(az)),dz=-Math.cos(deg(az));let best=-1e9,br=6;
  for(let r=2;r<30;r+=.1){const e=(H(dx*r,dz*r)-eye0.y)/r;if(e>best){best=e;br=r}}
  const x=dx*br,z=dz*br,s=br*.013,m=new THREE.Mesh(keep(new THREE.PlaneGeometry(.5,1).translate(0,.5,0)),keep(new THREE.MeshBasicMaterial({map:gopTex,color:new THREE.Color(.004,.005,.008),transparent:true,alphaTest:.05,toneMapped:false})));
  m.position.set(x,H(x,z)-s*.04,z);m.scale.setScalar(s);m.rotation.y=Math.atan2(-x,-z);land.add(m);gop={top:new V3(x,H(x,z)+s*.93,z)};
 }
 // village lights in the valley, a road, and the temple lamp
 const lightU={uPR:{value:PR},uTime:{value:0},uFade:{value:0}};
 const lightMat=keep(new THREE.ShaderMaterial({...additive,uniforms:lightU,
  vertexShader:`attribute float aS,aPh;attribute vec3 aCol;uniform float uPR,uTime,uFade;varying vec3 vC;varying float vA;
  void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float d=-mv.z;vC=aCol;
   vA=uFade*(.75+.25*sin(uTime*(2.+aPh*3.)+aPh*20.))*(1.-smoothstep(25.,60.,d));gl_PointSize=aS*uPR*clamp(4./max(d,.4),.6,1.8);}`,
  fragmentShader:`varying vec3 vC;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float a=exp(-dot(c,c)*10.)*vA;if(a<.01)discard;gl_FragColor=vec4(vC,a);}`}));
 {
  const r=rng(31),p=[],s=[],ph=[],col=[],warm=new THREE.Color(1.6,.9,.42),white=new THREE.Color(1.3,1.25,1.15),amber=new THREE.Color(1.7,.7,.25);
  const add=(x,z,size,c,lift=.003)=>{p.push(x,H(x,z)+lift,z);s.push(size);ph.push(r());col.push(c.r,c.g,c.b)};
  for(let k=0;k<9;k++){const az=deg(-75+r()*150),rr=.9+r()*7,cx=Math.sin(az)*rr,cz=-Math.cos(az)*rr,n=14+Math.floor(r()*40),sp=.12+r()*.35;
   for(let i=0;i<n;i++){const a=r()*6.283,q=Math.pow(r(),.7)*sp;add(cx+Math.cos(a)*q,cz+Math.sin(a)*q,1.6+r()*2.2,r()<.6?warm:(r()<.5?white:amber))}}
  for(let t=0;t<1;t+=.012){const x=lerp(-3.5,2.8,t)+Math.sin(t*9)*.4,z=lerp(-1.4,-5.5,t);if(r()<.55)add(x,z,1.3+r(),r()<.7?amber:warm)}
  if(gop){p.push(gop.top.x,gop.top.y,gop.top.z);s.push(3.4);ph.push(.3);col.push(2,1.1,.45)}
  const g=keep(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(s,1));g.setAttribute('aPh',new THREE.Float32BufferAttribute(ph,1));g.setAttribute('aCol',new THREE.Float32BufferAttribute(col,3));
  const pts=new THREE.Points(g,lightMat);pts.frustumCulled=false;land.add(pts);
 }

 /* ---------- Earth from space: baked surface, night lights, atmosphere shell, Moon, Sun ---------- */
 const earthU={uTex:{value:earthTex},uSun:{value:sunDir},uBX:{value:bx},uBY:{value:by},uBZ:{value:bz},uFade:{value:0}};
 const earthMat=keep(new THREE.ShaderMaterial({uniforms:earthU,
  vertexShader:`varying vec3 vN,vW;void main(){vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D uTex;uniform vec3 uSun,uBX,uBY,uBZ;uniform float uFade;varying vec3 vN,vW;
  void main(){vec3 n=normalize(vN),t3=vec3(dot(n,uBX),dot(n,uBY),dot(n,uBZ));
   vec4 t=texture2D(uTex,vec2(atan(t3.z,t3.x)/6.2831853+.5,asin(clamp(t3.y,-1.,1.))/3.14159265+.5));
   vec3 V=normalize(cameraPosition-vW);float ndl=dot(n,uSun),mu=max(dot(n,V),0.),day=smoothstep(-.1,.16,ndl);
   vec3 base=mix(vec3(.004,.018,.05),mix(vec3(.045,.065,.025),vec3(.2,.15,.08),t.a),t.r);base=mix(base,vec3(.72,.75,.78),t.b*.85);
   vec3 col=base*max(ndl,0.)*1.5;
   vec3 Hh=normalize(uSun+V);col+=vec3(1.,.82,.62)*pow(max(dot(n,Hh),0.),90.)*(1.-t.r)*(1.-t.b)*.7*step(0.,ndl);
   col+=vec3(1.,.58,.24)*t.g*2.*(1.-day)*(1.-t.b*.75);
   float rim=pow(1.-mu,2.4);col=mix(col,vec3(.22,.46,1.)*.55*smoothstep(-.2,.45,ndl),rim*.75*smoothstep(-.3,.2,ndl));
   col+=vec3(1.,.38,.1)*exp(-pow(ndl/.07,2.))*.05*(.3+rim);col+=base*.01;
   gl_FragColor=vec4(col*uFade,1.);}`}));
 const earth=new THREE.Mesh(keep(new THREE.SphereGeometry(R,small?128:192,small?96:144)),earthMat);earth.position.copy(C);earth.visible=false;scene.add(earth);
 const ATM_H=55;
 const shellU={uC:{value:C},uSun:{value:sunDir},uR:{value:R},uH:{value:ATM_H},uOp:{value:0}};
 const shellMat=keep(new THREE.ShaderMaterial({...additive,side:THREE.BackSide,uniforms:shellU,
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uC,uSun;uniform float uR,uH,uOp;varying vec3 vW;
  void main(){vec3 rd=normalize(vW-cameraPosition);float tc=dot(uC-cameraPosition,rd);vec3 cp=cameraPosition+rd*tc;float h=length(cp-uC),alt=max(h-uR,0.);
   float dens=exp(-alt/uH);vec3 up=normalize(cp-uC);float s=dot(up,uSun),lit=smoothstep(-.25,.35,s);
   float f=max(dot(rd,uSun),0.),fwd=pow(f,6.)*2.2+pow(f,64.)*5.;
   vec3 col=(vec3(.26,.5,1.)*lit+vec3(1.,.42,.12)*exp(-pow(s/.2,2.))*(.8+fwd))*dens*(1.+fwd*.6);
   col+=vec3(.1,.4,.16)*exp(-pow((alt-uH*1.7)/(uH*.2),2.))*.3*(1.-lit);
   gl_FragColor=vec4(col*uOp,1.);}`}));
 const shell=new THREE.Mesh(keep(new THREE.SphereGeometry(R+ATM_H*6,128,96)),shellMat);shell.position.copy(C);shell.visible=false;scene.add(shell);
 const moonU={uSun:{value:sunDir},uFade:{value:0}};
 const moonMat=keep(new THREE.ShaderMaterial({uniforms:moonU,
  vertexShader:`varying vec3 vN;void main(){vN=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`#define OCT 5\n${NOISE}\nuniform vec3 uSun;uniform float uFade;varying vec3 vN;
  void main(){vec3 n=normalize(vN);float mar=smoothstep(.46,.6,fbm(n*1.8+4.)),c=fbm(n*9.),c2=fbm(n*28.+3.);
   float cr=smoothstep(.62,.7,c2)*.25-smoothstep(.7,.78,c2)*.12;float alb=mix(.62,.32,mar)*(.78+.45*c)+cr;
   float l=max(dot(n,uSun),0.);gl_FragColor=vec4((vec3(1.,.97,.93)*l*1.25+vec3(.03,.04,.06))*alb*uFade,1.);}`})); // + earthshine on the night side
 const moon=new THREE.Mesh(keep(new THREE.SphereGeometry(1737,96,64)),moonMat);moon.position.copy(moonPos);moon.visible=false;scene.add(moon);
 const sunTex=canvasTex(256,256,(g,w)=>{const c=w/2,gr=g.createRadialGradient(c,c,0,c,c,c);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.04,'rgba(255,250,235,1)');gr.addColorStop(.12,'rgba(255,225,170,.45)');gr.addColorStop(.4,'rgba(255,190,120,.08)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,w);
  g.globalCompositeOperation='lighter';for(let k=0;k<6;k++){g.save();g.translate(c,c);g.rotate(k*Math.PI/6+.2);const l=g.createLinearGradient(-c,0,c,0);l.addColorStop(0,'rgba(255,255,255,0)');l.addColorStop(.5,`rgba(255,245,225,${k%3?.12:.32})`);l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(-c,-1.2,w,2.4);g.restore()}});
 const sun=new THREE.Sprite(keep(new THREE.SpriteMaterial({...additive,map:sunTex,depthTest:false,sizeAttenuation:false,opacity:0,toneMapped:false})));sun.renderOrder=20;scene.add(sun);

 /* ---------- camera poses ---------- */
 let alt=eye0.y,fov0=camera.fov,fade=0,tilt=portrait?12:0; // tall screens look higher so the sky fills them
 const qA=new THREE.Quaternion(),qB=new THREE.Quaternion(),mtx=new THREE.Matrix4(),eul=new THREE.Euler(0,0,0,'YXZ'),tgt=new V3(),dir=new V3(),qd=new THREE.Quaternion().setFromUnitVectors(Y,nEnd),qi=new THREE.Quaternion();
 const upHint=new V3(0,.6,-1).normalize();
 const groundEnd=new V3();
 function look(pitch,yaw){eul.set(deg(pitch),-deg(yaw),0,'YXZ');camera.quaternion.setFromEuler(eul)}
 function ground(p){const e=easeInOut(p);camera.position.copy(eye0).add(new V3(0,0,-.003*e));look(10+tilt+3.5*e,4+2*e);alt=camera.position.y;groundEnd.copy(camera.position)}
 function lift(p){
  const e=Math.pow(p,2.3);alt=Math.exp(lerp(Math.log(eye0.y),Math.log(160),e));
  camera.position.set(groundEnd.x,alt,groundEnd.z);
  look(13.5+tilt*(1-ss(.42,1,p))-7*Math.sin(Math.PI*Math.min(p/.5,1))+58.5*ss(.42,1,p),6);
 }
 function ascend(p){
  const e=1-Math.pow(1-p,2.2),dist=Math.exp(lerp(Math.log(R+160),Math.log(DEND),e));
  qi.identity().slerp(qd,ss(0,1,p));dir.copy(Y).applyQuaternion(qi);
  camera.position.copy(C).addScaledVector(dir,dist);camera.position.x+=groundEnd.x*(1-p);camera.position.z+=groundEnd.z*(1-p);
  alt=dist-R;
  eul.set(deg(72),-deg(6),0,'YXZ');qA.setFromEuler(eul);
  tgt.copy(C).lerp(moonPos,.32*ss(.7,1,p));mtx.lookAt(camera.position,tgt,upHint);qB.setFromRotationMatrix(mtx);
  camera.quaternion.copy(qA).slerp(qB,ss(.08,.72,p));
 }
 function warp(p){
  ascend(1);const e=p*p;camera.position.sub(C).multiplyScalar(1+.9*e).add(C);alt=camera.position.distanceTo(C)-R;
  camera.fov=fov0+62*Math.pow(p,2.2);camera.updateProjectionMatrix();
 }
 function setFade(v){fade=v}

 /* ---------- per frame ---------- */
 const ro=new V3();
 function tick(dt){
  const t=starU.uTime.value+=dt;lightU.uTime.value=t;windU.value=t;skyLight.intensity=.55*fade;townLight.intensity=.35*fade;airLight.intensity=.18*fade;
  const atm=1-ss(4,110,alt);skyU.uAtm.value=starU.uAtm.value=atm;skyU.uMW.value=.55+.5*(1-atm);
  hazeU.uFade.value=lightU.uFade.value=skyU.uFade.value=starU.uFade.value=metU.uFade.value=fade;
  earthU.uFade.value=moonU.uFade.value=fade;
  const near=clamp(alt*.02,.0005,600),far=Math.max(250,(camera.position.distanceTo(C)+R)*1.6+70000*ss(100,600,alt));
  if(Math.abs(camera.near-near)>1e-7||camera.far!==far){camera.near=near;camera.far=far;camera.updateProjectionMatrix()}
  sky.position.copy(camera.position);sky.scale.setScalar(far*.88);
  land.visible=alt<90;earth.visible=alt>40;moon.visible=alt>2000;
  shell.visible=alt>380;shellU.uOp.value=ss(380,1600,alt)*fade;
  // Sun: hidden behind the Earth until the camera has backed far enough away
  ro.copy(C).sub(camera.position);const tc=ro.dot(sunDir),h=tc>0?Math.sqrt(Math.max(0,ro.lengthSq()-tc*tc)):1e9;
  const vis=ss(R*.998,R*1.035,h);sun.position.copy(camera.position).addScaledVector(sunDir,far*.8);sun.material.opacity=vis*fade;sun.scale.setScalar(.16+.12*vis);
  if(metU.uU.value>=0){metU.uU.value+=dt/1.1;if(metU.uU.value>1.3)metU.uU.value=-1}
 }
 function meteor(){metU.uU.value=0}
 function resize(w,h,port){camera.aspect=w/h;fov0=port?68:55;tilt=port?12:0;camera.fov=fov0;camera.updateProjectionMatrix()}
 function dispose(){disposables.forEach(o=>o.dispose&&o.dispose());scene.clear()}
 ground(0);tick(0);
 return {scene,camera,ground,lift,ascend,warp,tick,setFade,meteor,resize,dispose};
}
