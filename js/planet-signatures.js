/* DEVOCRAT 3D planet signatures: one big recognisable shape per world that bursts out of the planet
   or cuts into it. The group is fixed on the spinning globe (universe.js adds it to the planet's spin
   group), so it turns with the planet. `anchor` is the side the hover view brings round to the camera;
   `avoid` keeps towns out of the signature's area. Frame: the planet's own (spin) frame, R = radius.
   opts: {env: reflection texture, rad(dir): ground radius (incl. water) in that direction}. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const V3=THREE.Vector3;
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const glow=(hex,k=2.4)=>new THREE.MeshBasicMaterial({color:new THREE.Color(hex).multiplyScalar(k),toneMapped:false});
// put an object on the planet surface: local +Y points out along `dir`
function onSurface(obj,dir,dist,spin=0){const d=dir.clone().normalize();obj.position.copy(d).multiplyScalar(dist);obj.quaternion.setFromUnitVectors(new V3(0,1,0),d);if(spin)obj.rotateY(spin);return obj}
function rock(r,seed){const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,rr=rng(seed);for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*(.75+rr()*.5),p.getY(i)*(.6+rr()*.4),p.getZ(i)*(.75+rr()*.5));g.computeVertexNormals();g.scale(r,r,r);return g}
/* ---------- shared helpers ---------- */
const UP=new V3(0,1,0),A=(x,y,z)=>new V3(x,y,z).normalize();
// the hover view turns the planet so the anchor faces the camera; the camera sits ~33° above the planet's equator
const HOV=A(0,0,1),CAM=A(0,.545,.839);
// a direction `ang` away from the camera point on the globe, `side` turns it from straight up (0) toward the right (+)
function view(ang,side=0){const up=UP.clone().addScaledVector(CAM,-UP.dot(CAM)).normalize(),rt=new V3().crossVectors(up,CAM);
 return CAM.clone().multiplyScalar(Math.cos(ang)).add(up.multiplyScalar(Math.cos(side)*Math.sin(ang))).add(rt.multiplyScalar(Math.sin(side)*Math.sin(ang))).normalize()}
// right/up tangents at a point of the globe, and a point shifted along them
function tangents(D){const t1=new V3().crossVectors(UP,D);if(t1.lengthSq()<1e-5)t1.set(1,0,0);t1.normalize();return {t1,t2:new V3().crossVectors(D,t1)}}
function along(D,dx,dy){const {t1,t2}=tangents(D);return D.clone().addScaledVector(t1,dx).addScaledVector(t2,dy).normalize()}
// stand an object on the ground: local +Y out of the ground, local +Z turned toward `face`
function stand(obj,dir,dist,face=CAM){const up=dir.clone().normalize();let z=face.clone().addScaledVector(up,-face.dot(up));if(z.lengthSq()<1e-6)z=tangents(up).t2;z.normalize();
 obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(up,z),up,z));obj.position.copy(up).multiplyScalar(dist);return obj}
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.5,...o});
const tube=(pts,r,mat,closed=false)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),Math.max(16,pts.length*3),r,8,closed),mat);
// wedge cut frame: floor tilted toward us, the removed corner (x,y,z > 0 in `cut`) faces the camera on hover
function cutFrame(){const Yc=A(0,1,.75),f=new V3(0,0,1).addScaledVector(Yc,-Yc.z).normalize(),rt=new V3().crossVectors(Yc,f);
 const Xc=f.clone().add(rt).normalize(),Zc=f.clone().sub(rt).normalize(),cut=new THREE.Group();cut.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xc,Yc,Zc));
 return {cut,anchor:Xc.clone().add(Yc).add(Zc).normalize()}}
// a cut face texture: inner picture plus a rim band (soil, concrete, metal…) round the edge
const SOIL=[[.02,'#6b4a2e'],[.35,'#8a6240'],[.6,'#5b4030'],[1,'#3a2a20']];
function faceTex(inner,draw,stops){return tex(512,512,(g,w)=>{const c=w/2;draw(g,w);
 const ring=g.createRadialGradient(c,c,c*inner,c,c,c);ring.addColorStop(0,'rgba(0,0,0,0)');stops.forEach(([s,col])=>ring.addColorStop(s,col));
 g.save();g.beginPath();g.arc(c,c,c,0,Math.PI*2);g.arc(c,c,c*inner,0,Math.PI*2,true);g.clip();g.fillStyle=ring;g.fillRect(0,0,w,w);g.restore()})}
// the three quarter-disc faces of the cut (floor, back, side); outer edges follow the real ground so no gaps show
function fanFaces(cut,rad,[mFloor,mBack,mSide]){
 const fan=(Ax,Bx)=>{const S=6,N=40,pos=[],uv=[],idx=[],d=new V3();
  for(let j=0;j<=N;j++){const th=j/N*Math.PI/2,c=Math.cos(th),s=Math.sin(th);d.copy(Ax).multiplyScalar(c).addScaledVector(Bx,s);const e=rad(d.clone().applyQuaternion(cut.quaternion))*1.004;
   for(let i=0;i<=S;i++){const k=i/S;pos.push(d.x*e*k,d.y*e*k,d.z*e*k);uv.push(.5+.5*k*c,.5+.5*k*s)}}
  for(let j=0;j<N;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g};
 const X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1);
 cut.add(new THREE.Mesh(fan(X,Z),mFloor),new THREE.Mesh(fan(X,Y),mBack),new THREE.Mesh(fan(Z,Y),mSide))}
// extrude a side profile (points along length z, height y) to a given width, centred on x
function profile(pts,width,bevel){const s=new THREE.Shape();pts.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:width,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:8});g.translate(0,0,-width/2);g.rotateY(-Math.PI/2);g.computeVertexNormals();return g}

/* ---------- Automotive: the front of a red sports car punching out of the planet, a tyre for a ring ---------- */
function automotive(R,{env,rad}){
 const grp=new THREE.Group(),anim=[];
 const car=new THREE.Group();
 const paint=new THREE.MeshPhysicalMaterial({color:'#c8102e',metalness:.45,roughness:.28,clearcoat:1,clearcoatRoughness:.08,envMap:env,envMapIntensity:1.1,emissive:'#2a0006'});
 const glass=new THREE.MeshPhysicalMaterial({color:'#5a7090',metalness:.9,roughness:.06,clearcoat:1,envMap:env,envMapIntensity:1.8,emissive:'#0c1a30'});
 const black=new THREE.MeshStandardMaterial({color:'#121214',roughness:.7}),chrome=new THREE.MeshStandardMaterial({color:'#d9dde3',metalness:1,roughness:.22,envMap:env,envMapIntensity:1.2});
 const W=.66;
 // body up to the waistline, then a narrower glass cabin with a red roof on top
 car.add(new THREE.Mesh(profile([[-.8,.04],[-.8,.3],[-.62,.315],[.2,.295],[.58,.22],[.76,.16],[.79,.06],[.72,0],[-.72,0]],W,.035),paint));
 car.add(new THREE.Mesh(profile([[-.6,.29],[-.38,.425],[-.06,.425],[.2,.285]],W*.84,.012),glass));
 const roof=new THREE.Mesh(new THREE.BoxGeometry(W*.8,.016,.3),paint);roof.position.set(0,.432,-.22);car.add(roof);
 // headlights (glow on hover), daytime running lights, grille, bonnet vents
 const lights=[];
 for(const s of [-1,1]){
  const hl=new THREE.Mesh(new THREE.BoxGeometry(.17,.045,.07),glow('#dfeaff',2.2));hl.position.set(s*W*.33,.175,.73);hl.rotation.x=-.32;car.add(hl);lights.push(hl);
  const drl=new THREE.Mesh(new THREE.BoxGeometry(.2,.012,.03),glow('#9fd0ff',2));drl.position.set(s*W*.31,.14,.765);car.add(drl);
  const vent=new THREE.Mesh(new THREE.BoxGeometry(.05,.012,.16),black);vent.position.set(s*.09,.252,.38);vent.rotation.x=-.2;car.add(vent);
 }
 const grille=new THREE.Mesh(new THREE.BoxGeometry(.42,.07,.04),black);grille.position.set(0,.075,.775);car.add(grille);
 for(let k=0;k<5;k++){const bar=new THREE.Mesh(new THREE.BoxGeometry(.4,.006,.045),chrome);bar.position.set(0,.05+k*.013,.778);car.add(bar)}
 const badge=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.01,16),new THREE.MeshStandardMaterial({color:'#f2c94c',metalness:1,roughness:.25}));badge.rotation.x=Math.PI/2;badge.position.set(0,.2,.775);car.add(badge);
 // front wheels: tyre, chrome rim, five spokes
 const wheels=[];
 for(const s of [-1,1]){const w=new THREE.Group();
  const tyre=new THREE.Mesh(new THREE.TorusGeometry(.105,.045,12,28),black);tyre.rotation.y=Math.PI/2;w.add(tyre);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.05,24),chrome);rim.rotation.z=Math.PI/2;w.add(rim);
  for(let k=0;k<5;k++){const sp=new THREE.Mesh(new THREE.BoxGeometry(.012,.15,.024),new THREE.MeshStandardMaterial({color:'#2a2c31',metalness:.8,roughness:.3}));sp.position.x=s*.028;sp.rotation.x=k/5*Math.PI*2;w.add(sp)}
  w.position.set(s*(W/2+.012),.105,.44);car.add(w);wheels.push(w)}
 car.scale.setScalar(R*1.05);
 // aim the nose out of the planet toward the front-right, so we see it at three-quarters
 const dir=new V3(.62,.02,.78).normalize(),upH=new V3(-.1,1,.62),up=upH.addScaledVector(dir,-upH.dot(dir)).normalize(),right=new V3().crossVectors(up,dir);
 car.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,up,dir));car.position.copy(dir).multiplyScalar(R*1.12).addScaledVector(up,-R*.12);
 grp.add(car);
 // broken ground and flying rubble where it came through
 const rubble=new THREE.MeshStandardMaterial({color:'#5b4a3a',roughness:.95,flatShading:true}),r=rng(77);
 const out=dir.clone().addScaledVector(up,-.12).normalize(),t1=new V3().crossVectors(out,up).normalize(),t2=new V3().crossVectors(out,t1);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2+r()*.3,ring=.42+r()*.1,d=out.clone().addScaledVector(t1,Math.cos(a)*ring).addScaledVector(t2,Math.sin(a)*ring).normalize();
  const m=new THREE.Mesh(rock(R*(.03+r()*.04),k+3),rubble);onSurface(m,d,rad(d)+R*r()*.02,r()*6);m.rotateX((r()-.5)*.9);grp.add(m)}
 for(let k=0;k<7;k++){const d=out.clone().addScaledVector(t1,(r()-.5)*.9).addScaledVector(t2,(r()-.5)*.9).normalize();const m=new THREE.Mesh(rock(R*(.025+r()*.03),k+40),rubble);m.position.copy(d).multiplyScalar(R*(1.15+r()*.35));grp.add(m);anim.push({m,base:m.position.clone(),ph:r()*6})}
 // a raised, cracked rim of torn ground around the hole
 for(let k=0;k<26;k++){const a=k/26*Math.PI*2,d=out.clone().addScaledVector(t1,Math.cos(a)*.3).addScaledVector(t2,Math.sin(a)*.3).normalize();
  const m=new THREE.Mesh(rock(R*(.045+r()*.03),k+90),rubble);onSurface(m,d,rad(d)+R*.01,r()*6);m.rotateZ((r()-.5)*.6);grp.add(m)}
 // a racing tyre as the planet's ring, with tread blocks and a chrome rim edge
 const ring=new THREE.Group();ring.rotation.set(-1.25,0,.38);
 ring.add(new THREE.Mesh(new THREE.TorusGeometry(R*1.62,R*.1,14,120),new THREE.MeshStandardMaterial({color:'#1a1a1d',roughness:.85})));
 const tread=new THREE.InstancedMesh(new THREE.BoxGeometry(R*.07,R*.05,R*.16),new THREE.MeshStandardMaterial({color:'#101012',roughness:.9}),96),m4=new THREE.Matrix4(),q=new THREE.Quaternion();
 for(let k=0;k<96;k++){const a=k/96*Math.PI*2;q.setFromAxisAngle(new V3(0,0,1),a);m4.compose(new V3(Math.cos(a)*R*1.71,Math.sin(a)*R*1.71,0),q,new V3(1,1,1));tread.setMatrixAt(k,m4)}ring.add(tread);
 const lip=new THREE.Mesh(new THREE.TorusGeometry(R*1.51,R*.022,8,120),new THREE.MeshStandardMaterial({color:'#9aa0a8',metalness:1,roughness:.35,envMap:env,envMapIntensity:.45}));ring.add(lip);
 const stripe=new THREE.Mesh(new THREE.TorusGeometry(R*1.62,R*.104,4,120,Math.PI*2),new THREE.MeshBasicMaterial({color:'#e10600',transparent:true,opacity:0}));ring.add(stripe);
 grp.add(ring);
 return {group:grp,update(dt,hl,t){
  wheels.forEach(w=>w.rotation.x+=dt*(.6+hl*9));
  const b=1.6+hl*2.6+Math.max(0,Math.sin(t*9))*hl*1.2;lights.forEach(l=>l.material.color.setRGB(.87*b,.92*b,b));
  ring.rotation.z+=dt*(.05+hl*.6);
  anim.forEach(a=>{a.m.position.copy(a.base).multiplyScalar(1+.04*Math.sin(t*1.3+a.ph));a.m.rotation.x+=dt*.4;a.m.rotation.y+=dt*.3});
 },anchor:new V3(.3,.12,.95).normalize(),avoid:[{dir:out.clone(),ang:.62}]};
}

/* ---------- Interior: a wedge cut out of the planet shows a warm, furnished room inside ---------- */
function interior(R,{rad}){
 const grp=new THREE.Group(),{cut,anchor}=cutFrame();grp.add(cut);
 // cut faces: a soil/rock rim around the edge, wood floor and painted walls inside
 const face=(inner,draw)=>faceTex(inner,draw,SOIL);
 const floorT=face(.86,(g,w)=>{g.fillStyle='#a8754a';g.fillRect(0,0,w,w);for(let y=0;y<w;y+=18){g.fillStyle=`hsl(28,${38+(y*7)%14}%,${40+(y*13)%10}%)`;g.fillRect(0,y,w,16);g.fillStyle='rgba(60,35,20,.5)';g.fillRect(0,y+16,w,2);for(let x=((y*37)%120);x<w;x+=120)g.fillRect(x,y,2,16)}});
 const wallT=(col,deco)=>face(.86,(g,w)=>{g.fillStyle=col;g.fillRect(0,0,w,w);g.fillStyle='rgba(255,255,255,.05)';for(let x=0;x<w;x+=22)g.fillRect(x,0,10,w);deco(g,w)});
 const backT=wallT('#e9dcc8',(g,w)=>{ // framed painting above the sofa (texture quarter is x>.5,y<.5)
  g.fillStyle='#6b4a2e';g.fillRect(w*.6,w*.2,w*.2,w*.13);g.fillStyle='#f2c94c';g.fillRect(w*.61,w*.21,w*.18,w*.11);
  const sky=g.createLinearGradient(0,w*.21,0,w*.32);sky.addColorStop(0,'#3b6fa8');sky.addColorStop(1,'#f0b070');g.fillStyle=sky;g.fillRect(w*.615,w*.215,w*.17,w*.1);g.fillStyle='#2e4a2e';g.beginPath();g.moveTo(w*.615,w*.315);g.lineTo(w*.68,w*.26);g.lineTo(w*.74,w*.3);g.lineTo(w*.785,w*.27);g.lineTo(w*.785,w*.315);g.fill()});
 const sideT=wallT('#d9c3a5',(g,w)=>{g.fillStyle='#5c4632';g.fillRect(w*.58,w*.12,w*.2,w*.24);const win=g.createLinearGradient(0,w*.13,0,w*.35);win.addColorStop(0,'#0e1838');win.addColorStop(1,'#3a5a9a');g.fillStyle=win;g.fillRect(w*.595,w*.135,w*.17,w*.21);
  g.fillStyle='#fff8';for(let k=0;k<14;k++)g.fillRect(w*(.6+((k*37)%16)/100),w*(.14+((k*53)%18)/100),2,2);g.fillStyle='#5c4632';g.fillRect(w*.675,w*.135,4,w*.21);g.fillRect(w*.595,w*.235,w*.17,4)});
 const wallMat=t=>new THREE.MeshStandardMaterial({map:t,roughness:.9,side:THREE.DoubleSide});
 fanFaces(cut,rad,[floorT,backT,sideT].map(wallMat));
 // furniture (sizes in R; the back corner of the room is the planet centre)
 const room=new THREE.Group();room.scale.setScalar(R);cut.add(room);
 const M=(c,ro=.8,me=0)=>new THREE.MeshStandardMaterial({color:c,roughness:ro,metalness:me});
 const box=(w,h,d,mat,x,y,z,ry=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y+h/2,z);m.rotation.y=ry;room.add(m);return m};
 const rug=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.006,40),M('#b5523b',.95));rug.position.set(.42,.003,.4);room.add(rug);
 const rugIn=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.008,40),M('#e8c98f',.95));rugIn.position.set(.42,.004,.4);room.add(rugIn);
 const sofaC=M('#4f6b5a',.95);box(.44,.07,.15,sofaC,.42,0,.09);box(.44,.13,.04,sofaC,.42,.05,.025);box(.04,.1,.15,sofaC,.2,0,.09);box(.04,.1,.15,sofaC,.64,0,.09);
 box(.13,.05,.04,M('#d9a441',.9),.34,.07,.06,.0);box(.13,.05,.04,M('#c97b5a',.9),.5,.07,.06);
 box(.16,.012,.1,M('#6b4a2e',.6),.42,.07,.4);for(const [x,z] of [[.36,.36],[.48,.36],[.36,.44],[.48,.44]])box(.012,.07,.012,M('#3a2a20'),x,0,z);
 const mug=new THREE.Mesh(new THREE.CylinderGeometry(.012,.011,.025,12),M('#f4f0e8',.4));mug.position.set(.4,.095,.39);room.add(mug);
 // floor lamp in the corner: the warm light of the room
 box(.008,.3,.008,M('#2a2522',.4,.6),.1,0,.1);
 const shade=new THREE.Mesh(new THREE.CylinderGeometry(.035,.06,.07,20,1,true),new THREE.MeshStandardMaterial({color:'#f6e2b8',emissive:'#ffb860',emissiveIntensity:.4,side:THREE.DoubleSide}));shade.position.set(.1,.32,.1);room.add(shade);
 const lamp=new THREE.PointLight('#ffc27a',0,R*2.4,1.2);lamp.position.set(.12,.3,.14);room.add(lamp);
 // plant, bookshelf, side table with a little lamp
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(.04,.03,.07,16),M('#c0603a',.8));pot.position.set(.06,.035,.62);room.add(pot);
 const leafM=M('#3f7a3a',.8);for(let k=0;k<9;k++){const l=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8).scale(.5,1.4,.25),leafM);l.position.set(.06,.13,.62);l.rotation.set((k%3-1)*.5,k*.7,(k%2?.45:-.45));l.translateY(.04);room.add(l)}
 box(.03,.36,.2,M('#7a5a3c',.7),.015,0,.32);const books=['#b5523b','#2f5d8a','#d9a441','#4f6b5a','#7b4f8a'];
 for(let s=0;s<3;s++){box(.032,.008,.2,M('#5c4632'),.017,.08+s*.1,.32);for(let k=0;k<7;k++)box(.022,.06+((k*7)%3)*.012,.022,M(books[(k+s)%5]),.022,.088+s*.1,.24+k*.026)}
 return {group:grp,cut,anchor,avoid:[{dir:anchor.clone(),ang:1.05}],update(dt,hl,t){lamp.intensity=(.8+hl*1.1)*(1+.04*Math.sin(t*7));shade.material.emissiveIntensity=.35+hl*.35}};
}

/* ---------- Hospital: a big red cross rising over the horizon, a helipad, a circling helicopter, a heartbeat ring ---------- */
function hospital(R,{env,rad}){
 const grp=new THREE.Group(),anim=[];
 const red=new THREE.MeshPhysicalMaterial({color:'#e5383b',roughness:.28,clearcoat:.8,envMap:env,envMapIntensity:.6,emissive:'#5a0008',emissiveIntensity:.4});
 const white=std('#ffffff',{roughness:.35,envMap:env,envMapIntensity:.4});
 const cross=new THREE.Group(),a=R*.3,L=R*.9,d=R*.16;
 cross.add(new THREE.Mesh(new RoundedBoxGeometry(a,L,d,3,R*.04),red),new THREE.Mesh(new RoundedBoxGeometry(L,a,d,3,R*.04),red));
 const rim=new THREE.Group();rim.add(new THREE.Mesh(new RoundedBoxGeometry(a*1.35,L*1.1,d*.7,3,R*.05),white),new THREE.Mesh(new RoundedBoxGeometry(L*1.1,a*1.35,d*.7,3,R*.05),white));rim.position.z=-d*.25;cross.add(rim);
 cross.children.forEach(m=>m.position.y+=L*.5);rim.position.y=L*.5;
 const cd=view(1.28,0);stand(cross,cd,rad(cd)-R*.12);grp.add(cross);
 // helipad
 const pd=along(CAM,-.32,-.12),padT=tex(256,256,(g,w)=>{g.fillStyle='#2f7de1';g.fillRect(0,0,w,w);g.strokeStyle='#ffffff';g.lineWidth=w*.05;g.beginPath();g.arc(w/2,w/2,w*.38,0,Math.PI*2);g.stroke();g.fillStyle='#ffffff';g.font=`bold ${w*.5}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('H',w/2,w/2+w*.02)});
 const pad=new THREE.Mesh(new THREE.CylinderGeometry(R*.24,R*.27,R*.1,40),[std('#d7eef2'),std('#ffffff',{map:padT}),std('#d7eef2')]);stand(pad,pd,rad(pd)+R*.01);grp.add(pad);
 const padLight=[];for(let k=0;k<8;k++){const l=new THREE.Mesh(new THREE.SphereGeometry(R*.018,8,6),glow('#9ff3ff',2));const an=k/8*Math.PI*2;l.position.set(Math.cos(an)*R*.25,R*.055,Math.sin(an)*R*.25);pad.add(l);padLight.push(l)}
 // helicopter on an inclined orbit
 const piv=new THREE.Group();piv.rotation.set(.5,0,-.25);grp.add(piv);const heli=new THREE.Group();
 heli.add(new THREE.Mesh(new THREE.SphereGeometry(R*.1,16,12).scale(1,.8,1.5),white));
 const glassH=new THREE.Mesh(new THREE.SphereGeometry(R*.07,14,10).scale(1,.8,1.1),new THREE.MeshPhysicalMaterial({color:'#5a8fb0',metalness:.8,roughness:.08,envMap:env}));glassH.position.set(0,R*.02,R*.08);heli.add(glassH);
 const boom=new THREE.Mesh(new THREE.CylinderGeometry(R*.018,R*.03,R*.3,8).rotateX(Math.PI/2),red);boom.position.z=-R*.25;heli.add(boom);
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(R*.005,R*.05,R*.12),red);stripe.position.set(R*.1,0,0);heli.add(stripe);
 const rotor=new THREE.Group();rotor.position.y=R*.1;for(let k=0;k<2;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(R*.5,R*.006,R*.03),std('#2a2c31'));b.rotation.y=k*Math.PI/2;rotor.add(b)}heli.add(rotor);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(R*.006,R*.14,R*.03),std('#2a2c31'));tail.position.set(R*.02,0,-R*.4);heli.add(tail);
 for(const s of [-1,1]){const sk=new THREE.Mesh(new THREE.CylinderGeometry(R*.008,R*.008,R*.26,6).rotateX(Math.PI/2),std('#8a8f98'));sk.position.set(s*R*.07,-R*.1,0);heli.add(sk)}
 heli.position.set(R*1.55,0,0);heli.rotation.y=Math.PI;piv.add(heli);
 // heartbeat ring
 const pts=[];for(let k=0;k<=320;k++){const an=k/320*Math.PI*2,ph=(an*4/(Math.PI*2))%1;let y=0;
  if(ph>.3&&ph<.36)y=Math.sin((ph-.3)/.06*Math.PI)*.05;else if(ph>.42&&ph<.45)y=-(ph-.42)/.03*.08;else if(ph>=.45&&ph<.49)y=-.08+(ph-.45)/.04*.4;else if(ph>=.49&&ph<.53)y=.32-(ph-.49)/.04*.42;else if(ph>=.53&&ph<.56)y=-.1+(ph-.53)/.03*.1;else if(ph>.64&&ph<.76)y=Math.sin((ph-.64)/.12*Math.PI)*.08;
  pts.push(new V3(Math.cos(an)*R*1.5,y*R,Math.sin(an)*R*1.5))}
 const ecg=new THREE.Group();ecg.rotation.set(.3,0,.12);ecg.add(tube(pts,R*.012,glow('#38f2c8',2.2),true));grp.add(ecg);
 return {group:grp,anchor:HOV,avoid:[{dir:cd,ang:.35},{dir:pd,ang:.32}],update(dt,hl,t){
  piv.rotation.y+=dt*(.35+hl*.4);rotor.rotation.y+=dt*30;ecg.rotation.y-=dt*(.15+hl*.5);red.emissiveIntensity=.35+hl*.5+.25*hl*Math.max(0,Math.sin(t*6));
  padLight.forEach((l,i)=>l.visible=((t*4|0)%8)!==i)}};
}

/* ---------- Mandala: a golden lotus blooming on the north pole, a turning halo, floating sky lanterns ---------- */
function mandala(R,{env,rad}){
 const grp=new THREE.Group(),top=rad(UP),lotus=new THREE.Group();lotus.position.y=top-R*.03;grp.add(lotus);
 const gold=new THREE.MeshStandardMaterial({color:'#f2c14e',metalness:.85,roughness:.28,envMap:env,envMapIntensity:1,emissive:'#4a2a00',emissiveIntensity:.3});
 const saffron=new THREE.MeshPhysicalMaterial({color:'#f28c28',roughness:.4,clearcoat:.6,envMap:env,envMapIntensity:.5,emissive:'#5a1c00',emissiveIntensity:.25,side:THREE.DoubleSide});
 const pink=new THREE.MeshPhysicalMaterial({color:'#e0457b',roughness:.4,clearcoat:.6,envMap:env,envMapIntensity:.5,emissive:'#4a0020',emissiveIntensity:.2,side:THREE.DoubleSide});
 const petal=new THREE.SphereGeometry(1,18,12).scale(R*.11,R*.34,R*.035).translate(0,R*.32,0);
 [[16,1.05,pink,1.1],[12,.6,saffron,1],[10,.25,gold,.8]].forEach(([n,tilt,mat,s],L)=>{for(let k=0;k<n;k++){const az=new THREE.Group();az.rotation.y=k/n*Math.PI*2+L*.3;const pv=new THREE.Group();pv.rotation.x=tilt;const m=new THREE.Mesh(petal,mat);m.scale.setScalar(s);pv.add(m);az.add(pv);lotus.add(az)}});
 const bud=new THREE.Mesh(new THREE.SphereGeometry(R*.1,20,14),gold);bud.position.y=R*.12;lotus.add(bud);
 const jewel=new THREE.Mesh(new THREE.OctahedronGeometry(R*.045),glow('#ffd34d',2.4));jewel.position.y=R*.27;lotus.add(jewel);
 // halo: a gold ring with little lamps
 const halo=new THREE.Group();halo.position.y=top+R*.62;grp.add(halo);
 halo.add(new THREE.Mesh(new THREE.TorusGeometry(R*.5,R*.02,10,80).rotateX(Math.PI/2),gold));
 for(let k=0;k<24;k++){const an=k/24*Math.PI*2,l=new THREE.Mesh(new THREE.SphereGeometry(R*.022,8,6),glow(k%2?'#ffb347':'#ffd34d',2.2));l.position.set(Math.cos(an)*R*.5,0,Math.sin(an)*R*.5);halo.add(l)}
 // sky lanterns drifting round the planet
 const r=rng(31),lanterns=[],lm=glow('#ff9a3c',1.8);
 for(let k=0;k<14;k++){const g=new THREE.Group(),d=A(r()-.5,r()*.9-.2,r()-.5);g.add(new THREE.Mesh(new THREE.CylinderGeometry(R*.045,R*.035,R*.08,10),lm));
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(R*.047,R*.047,R*.008,10),std('#8a3a10'));cap.position.y=R*.044;g.add(cap);g.position.copy(d).multiplyScalar(R*(1.25+r()*.4));grp.add(g);lanterns.push({g,base:g.position.clone(),ph:r()*6})}
 return {group:grp,avoid:[{dir:UP.clone(),ang:.5}],update(dt,hl,t){
  halo.rotation.y+=dt*(.2+hl*.5);lotus.rotation.y-=dt*.05;const b=1+.04*Math.sin(t*1.5);lotus.scale.set(b,1,b);jewel.rotation.y+=dt*2;
  lanterns.forEach(l=>{l.g.position.copy(l.base).multiplyScalar(1+.03*Math.sin(t*.8+l.ph))});gold.emissiveIntensity=.3+hl*.35}};
}

/* ---------- Architect: a cut-away section of floors, the removed part drawn as a wireframe, a tower crane ---------- */
function arch(R,{env,rad}){
 const grp=new THREE.Group(),{cut,anchor}=cutFrame();grp.add(cut);
 const CONC=[[.02,'#cfd6de'],[.4,'#9aa5b1'],[.7,'#7b8794'],[1,'#56606b']];
 const plan=(extra)=>faceTex(.88,(g,w)=>{g.fillStyle='#0f4580';g.fillRect(0,0,w,w);g.strokeStyle='rgba(214,232,255,.25)';g.lineWidth=1;for(let x=0;x<w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,w);g.stroke();g.beginPath();g.moveTo(0,x);g.lineTo(w,x);g.stroke()}
  g.strokeStyle='#d6e8ff';g.lineWidth=3;extra(g,w)},CONC);
 const floorT=plan((g,w)=>{g.strokeRect(w*.56,w*.08,w*.36,w*.36);g.beginPath();g.moveTo(w*.74,w*.08);g.lineTo(w*.74,w*.44);g.moveTo(w*.56,w*.26);g.lineTo(w*.92,w*.26);g.stroke();g.beginPath();g.arc(w*.74,w*.26,w*.06,0,Math.PI/2);g.stroke()});
 const elevT=plan((g,w)=>{for(let y=.12;y<.48;y+=.09)g.strokeRect(w*.58,w*y,w*.3,w*.07);g.beginPath();g.moveTo(w*.56,w*.46);g.lineTo(w*.92,w*.46);g.stroke()});
 const m=t=>new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide,emissive:'#0b2a55',emissiveIntensity:.25});
 fanFaces(cut,rad,[m(floorT),m(elevT),m(elevT)]);
 // floor slabs and columns inside the section
 const slab=std('#cfe3ff',{roughness:.4,transparent:true,opacity:.55,depthWrite:false}),col=std('#e9eef5');
 [.24,.48,.72].forEach(y=>{const rr=Math.sqrt(1-y*y)*R*.8,s=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,R*.025,32,1,false,0,Math.PI/2),slab);s.position.y=y*R;cut.add(s);
  for(const [x,z] of [[.2,.2],[.45,.2],[.2,.45]])if(Math.hypot(x,z,y)<.93){const c=new THREE.Mesh(new THREE.BoxGeometry(R*.03,R*.24,R*.03),col);c.position.set(x*R,(y-.12)*R,z*R);cut.add(c)}});
 // the removed corner as a blueprint wireframe
 const lp=[],P=(la,lo)=>{const d=new V3(Math.cos(la)*Math.cos(lo),Math.sin(la),Math.cos(la)*Math.sin(lo));return d.multiplyScalar(rad(d.clone().applyQuaternion(cut.quaternion)))};
 for(let la=0;la<=6;la++)for(let k=0;k<24;k++){const a=la/6*Math.PI/2;lp.push(P(a,k/24*Math.PI/2),P(a,(k+1)/24*Math.PI/2))}
 for(let lo=0;lo<=6;lo++)for(let k=0;k<24;k++){const o=lo/6*Math.PI/2;lp.push(P(k/24*Math.PI/2,o),P((k+1)/24*Math.PI/2,o))}
 const wire=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lp),new THREE.LineBasicMaterial({color:'#cfe3ff',transparent:true,opacity:.75,toneMapped:false}));cut.add(wire);
 // tower crane over the horizon
 const crane=new THREE.Group(),yel=std('#f5c542',{roughness:.45,metalness:.3});
 const mast=new THREE.Mesh(new THREE.BoxGeometry(R*.06,R*1.0,R*.06),yel);mast.position.y=R*.5;crane.add(mast);
 crane.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(R*.07,R*1.0,R*.07,1,8,1)).translate(0,R*.5,0),new THREE.LineBasicMaterial({color:'#3a3020'})));
 const jib=new THREE.Group();jib.position.y=R*1.0;crane.add(jib);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(R*1.0,R*.05,R*.05),yel);arm.position.x=R*.35;jib.add(arm);
 const counter=new THREE.Mesh(new THREE.BoxGeometry(R*.14,R*.08,R*.09),std('#5a6270'));counter.position.x=-R*.12;jib.add(counter);
 const cab=new THREE.Mesh(new THREE.BoxGeometry(R*.08,R*.07,R*.08),std('#f4f6fa'));cab.position.set(R*.04,-R*.06,0);jib.add(cab);
 const cable=new THREE.Mesh(new THREE.CylinderGeometry(R*.003,R*.003,R*.36,4),std('#222'));cable.position.set(R*.7,-R*.18,0);jib.add(cable);
 const beam=new THREE.Mesh(new THREE.BoxGeometry(R*.22,R*.035,R*.035),std('#e5383b'));beam.position.set(R*.7,-R*.37,0);jib.add(beam);
 const cd=view(1.3,-.8);stand(crane,cd,rad(cd)-R*.04);grp.add(crane);
 return {group:grp,cut,anchor,avoid:[{dir:anchor.clone(),ang:1.05},{dir:cd,ang:.2}],update(dt,hl,t){jib.rotation.y=Math.sin(t*.4)*.6;beam.rotation.y+=dt*.6;wire.material.opacity=.55+.4*hl}};
}

/* ---------- Illustrative: a hand-inked outline round the planet and a giant pencil doodling on it ---------- */
function illus(R,{rad}){
 const grp=new THREE.Group();
 // drawn after the atmosphere glow so the ink stays dark
 const ink=new THREE.Mesh(new THREE.SphereGeometry(R*1.1,72,48),new THREE.MeshBasicMaterial({color:'#141a24',side:THREE.BackSide,transparent:true,depthWrite:false}));ink.renderOrder=5;grp.add(ink);
 const pencil=new THREE.Group(),flat={flatShading:true,roughness:.7};
 const tip=new THREE.Mesh(new THREE.ConeGeometry(R*.028,R*.07,6).rotateX(Math.PI).translate(0,R*.035,0),std('#2b2b30',flat));pencil.add(tip);
 const wood=new THREE.Mesh(new THREE.CylinderGeometry(R*.08,R*.026,R*.2,6).translate(0,R*.17,0),std('#f1d6a8',flat));pencil.add(wood);
 const body=new THREE.Mesh(new THREE.CylinderGeometry(R*.08,R*.08,R*1.2,6).translate(0,R*.87,0),std('#f4c430',flat));pencil.add(body);
 const stripeP=new THREE.Mesh(new THREE.CylinderGeometry(R*.082,R*.082,R*.02,6).translate(0,R*1.4,0),std('#243b4a',flat));pencil.add(stripeP);
 const fer=new THREE.Mesh(new THREE.CylinderGeometry(R*.084,R*.084,R*.12,16).translate(0,R*1.53,0),std('#c9ccd2',{metalness:.9,roughness:.3}));pencil.add(fer);
 const eraser=new THREE.Mesh(new THREE.CylinderGeometry(R*.08,R*.08,R*.13,16).translate(0,R*1.655,0),std('#ff8fa3',{roughness:.8}));pencil.add(eraser);
 [tip,wood,body,fer,eraser].forEach(m=>{const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,30),new THREE.LineBasicMaterial({color:'#1d2430'}));pencil.add(e)});
 const pd=view(.95,.75),{t1,t2}=tangents(pd);const axis=pd.clone().multiplyScalar(.45).addScaledVector(t1,.6).addScaledVector(t2,.45).normalize();
 const holder=new THREE.Group();holder.position.copy(pd).multiplyScalar(rad(pd)+R*.005);holder.quaternion.setFromUnitVectors(UP,axis);holder.add(pencil);grp.add(holder);
 // the doodle it is drawing: a loopy ink line on the ground
 const pts=[];for(let k=0;k<=70;k++){const s=k/70,dx=-.05-s*.55+.07*Math.cos(s*24),dy=-.05-s*.1+.07*Math.sin(s*24);const d=along(pd,dx,dy);pts.push(d.multiplyScalar(rad(d)+R*.01))}
 grp.add(tube(pts,R*.012,new THREE.MeshBasicMaterial({color:'#1d2430'})));
 return {group:grp,anchor:HOV,avoid:[{dir:pd,ang:.25}],update(dt,hl,t){const s=(1+hl)*t;pencil.rotation.set(Math.sin(s*3)*.08,Math.sin(s*1.3)*.2,Math.cos(s*3)*.08)}};
}

/* ---------- Salon: giant scissors snipping over the horizon, a turning barber pole, a hand mirror in orbit ---------- */
function salon(R,{env,rad}){
 const grp=new THREE.Group();
 const chrome=new THREE.MeshStandardMaterial({color:'#e3e6eb',metalness:1,roughness:.18,envMap:env,envMapIntensity:1.2});
 const rose=new THREE.MeshPhysicalMaterial({color:'#d4607c',metalness:.6,roughness:.3,clearcoat:.8,envMap:env,envMapIntensity:.7});
 const bladeS=new THREE.Shape();[[0,0],[.075,.06],[.06,.75],[0,1],[-.03,.45]].forEach(([x,y],i)=>i?bladeS.lineTo(x*R,y*R):bladeS.moveTo(x*R,y*R));bladeS.closePath();
 const bladeG=new THREE.ExtrudeGeometry(bladeS,{depth:R*.02,bevelEnabled:true,bevelThickness:R*.005,bevelSize:R*.005,bevelSegments:2});
 const arms=[-1,1].map(s=>{const a=new THREE.Group(),b=new THREE.Mesh(bladeG,chrome);b.scale.x=s;b.position.z=s*R*.012;a.add(b);
  const shank=new THREE.Mesh(new THREE.BoxGeometry(R*.04,R*.22,R*.025),chrome);shank.position.set(-s*R*.04,-R*.11,s*R*.012);shank.rotation.z=s*.35;a.add(shank);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(R*.1,R*.025,10,28),rose);ring.position.set(-s*R*.11,-R*.29,s*R*.012);a.add(ring);return a});
 const scissors=new THREE.Group();arms.forEach(a=>scissors.add(a));const screw=new THREE.Mesh(new THREE.CylinderGeometry(R*.025,R*.025,R*.07,16).rotateX(Math.PI/2),std('#c9a24a',{metalness:1,roughness:.3}));scissors.add(screw);
 const sw=new THREE.Group();scissors.position.y=R*.45;sw.add(scissors);const sd=view(1.3,-.75);stand(sw,sd,rad(sd)-R*.08);grp.add(sw);
 // barber pole
 const stripes=tex(128,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);const cols=['#c62828','#ffffff','#1e3a8a','#ffffff'];for(let k=-8;k<16;k++){g.fillStyle=cols[((k%4)+4)%4];g.beginPath();g.moveTo(0,k*32);g.lineTo(w,k*32-w*.6);g.lineTo(w,k*32-w*.6+32);g.lineTo(0,k*32+32);g.fill()}});
 stripes.wrapT=THREE.RepeatWrapping;stripes.repeat.set(2,1.2);
 const pole=new THREE.Group(),goldM=std('#c9a24a',{metalness:1,roughness:.25,envMap:env});
 const cyl=new THREE.Mesh(new THREE.CylinderGeometry(R*.08,R*.08,R*.66,24),new THREE.MeshStandardMaterial({map:stripes,roughness:.3,emissive:'#ffffff',emissiveMap:stripes,emissiveIntensity:.25}));cyl.position.y=R*.45;pole.add(cyl);
 const glassP=new THREE.Mesh(new THREE.CylinderGeometry(R*.095,R*.095,R*.66,24),new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.18,roughness:.05,envMap:env,envMapIntensity:1}));glassP.position.y=R*.45;pole.add(glassP);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(R*.11,R*.13,R*.14,24),goldM);base.position.y=R*.07;pole.add(base);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(R*.11,20,12,0,Math.PI*2,0,Math.PI/2),goldM);cap.position.y=R*.78;pole.add(cap);
 const knob=new THREE.Mesh(new THREE.SphereGeometry(R*.035,12,8),glow('#ffe0a0',2));knob.position.y=R*.9;pole.add(knob);
 const pd=view(1.3,.75);stand(pole,pd,rad(pd)-R*.04);grp.add(pole);
 // hand mirror orbiting
 const piv=new THREE.Group();piv.rotation.set(.35,0,.2);grp.add(piv);const mir=new THREE.Group();
 mir.add(new THREE.Mesh(new THREE.TorusGeometry(R*.16,R*.025,10,40).scale(1,1.3,1),rose));
 mir.add(new THREE.Mesh(new THREE.CircleGeometry(R*.16,40).scale(1,1.3,1),new THREE.MeshStandardMaterial({color:'#ffffff',metalness:1,roughness:.03,envMap:env,envMapIntensity:1.4})));
 const handle=new THREE.Mesh(new THREE.CylinderGeometry(R*.022,R*.03,R*.26,12),rose);handle.position.y=-R*.33;mir.add(handle);
 mir.position.set(R*1.55,0,0);mir.rotation.y=Math.PI/2;piv.add(mir);
 return {group:grp,anchor:HOV,avoid:[{dir:sd,ang:.22},{dir:pd,ang:.2}],update(dt,hl,t){
  const o=.22+.2*Math.abs(Math.sin(t*(1.2+hl*3)));arms[0].rotation.z=o;arms[1].rotation.z=-o;stripes.offset.y-=dt*(.15+hl*.5);piv.rotation.y+=dt*.3;mir.rotation.z=Math.sin(t)*.2}};
}

/* ---------- Elegant: a gold-and-marble colonnade ring round the planet and a domed rotunda on the pole ---------- */
function elegant(R,{env,rad}){
 const grp=new THREE.Group();
 const gold=new THREE.MeshStandardMaterial({color:'#d4af37',metalness:.95,roughness:.25,envMap:env,envMapIntensity:1.1});
 const marble=new THREE.MeshPhysicalMaterial({color:'#f6efe4',roughness:.35,clearcoat:.5,envMap:env,envMapIntensity:.4});
 const ring=new THREE.Group();ring.rotation.set(.12,0,-.08);grp.add(ring);
 const r0=R*1.58,r1=R*1.78,band=(y,h,mat)=>{const g=new THREE.LatheGeometry([new THREE.Vector2(r0,y),new THREE.Vector2(r1,y),new THREE.Vector2(r1,y+h),new THREE.Vector2(r0,y+h),new THREE.Vector2(r0,y)],120);ring.add(new THREE.Mesh(g,mat))};
 band(-R*.17,R*.04,marble);band(-R*.13,R*.012,gold);band(R*.13,R*.04,marble);band(R*.118,R*.012,gold);
 const n=36,colG=new THREE.CylinderGeometry(R*.022,R*.026,R*.25,12),capG=new THREE.BoxGeometry(R*.06,R*.02,R*.06),cols=new THREE.InstancedMesh(colG,marble,n*2),caps=new THREE.InstancedMesh(capG,gold,n*4),M=new THREE.Matrix4();
 for(let k=0;k<n;k++)for(let j=0;j<2;j++){const an=k/n*Math.PI*2+j*Math.PI/n,rr=j?r1-R*.04:r0+R*.04;M.makeTranslation(Math.cos(an)*rr,0,Math.sin(an)*rr);cols.setMatrixAt(k*2+j,M);
  M.makeTranslation(Math.cos(an)*rr,R*.12,Math.sin(an)*rr);caps.setMatrixAt(k*4+j*2,M);M.makeTranslation(Math.cos(an)*rr,-R*.12,Math.sin(an)*rr);caps.setMatrixAt(k*4+j*2+1,M)}
 ring.add(cols,caps);
 // rotunda on the pole
 const ro=new THREE.Group();ro.position.y=rad(UP)-R*.02;grp.add(ro);
 const plinth=new THREE.Mesh(new THREE.CylinderGeometry(R*.34,R*.38,R*.06,40),marble);plinth.position.y=R*.03;ro.add(plinth);
 for(let k=0;k<14;k++){const an=k/14*Math.PI*2,c=new THREE.Mesh(new THREE.CylinderGeometry(R*.018,R*.02,R*.2,10),marble);c.position.set(Math.cos(an)*R*.28,R*.16,Math.sin(an)*R*.28);ro.add(c)}
 const drum=new THREE.Mesh(new THREE.CylinderGeometry(R*.24,R*.24,R*.2,40),marble);drum.position.y=R*.16;ro.add(drum);
 const ent=new THREE.Mesh(new THREE.CylinderGeometry(R*.31,R*.31,R*.03,40),gold);ent.position.y=R*.275;ro.add(ent);
 const dome=new THREE.Mesh(new THREE.SphereGeometry(R*.25,40,20,0,Math.PI*2,0,Math.PI/2),gold);dome.position.y=R*.29;ro.add(dome);
 const lan=new THREE.Mesh(new THREE.CylinderGeometry(R*.04,R*.05,R*.08,16),marble);lan.position.y=R*.57;ro.add(lan);
 const fin=new THREE.Mesh(new THREE.SphereGeometry(R*.03,12,8),glow('#ffd58a',2.2));fin.position.y=R*.64;ro.add(fin);
 return {group:grp,avoid:[{dir:UP.clone(),ang:.4}],update(dt,hl){ring.rotation.y+=dt*(.04+hl*.2);gold.envMapIntensity=1.1+hl*.5}};
}

/* ---------- Modern: a field of raised hexagon tiles rippling, and a cluster of glass towers on the horizon ---------- */
function modern(R,{env,rad}){
 const grp=new THREE.Group(),D=along(CAM,.05,-.08),{t1,t2}=tangents(D),s=R*.09,tiles=[];
 for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){const x=(i+(j&1)*.5)*s,y=j*s*.866;if(Math.hypot(x,y)>R*.62)continue;tiles.push({dir:D.clone().multiplyScalar(R).addScaledVector(t1,x).addScaledVector(t2,y).normalize(),x,y})}
 const hexM=new THREE.MeshStandardMaterial({roughness:.3,metalness:.15,envMap:env,envMapIntensity:.5});
 const hex=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,6),hexM,tiles.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color(),c0=new THREE.Color('#5b4ff5'),c1=new THREE.Color('#f4f5ff');
 tiles.forEach((tl,k)=>{tl.base=rad(tl.dir)-R*.02;tl.q=new THREE.Quaternion().setFromUnitVectors(UP,tl.dir);tl.ph=Math.hypot(tl.x,tl.y)/R*9;const f=.5+.5*Math.sin(tl.x/R*8)*Math.cos(tl.y/R*8);tl.h=R*(.03+.16*f);hex.setColorAt(k,c.copy(c0).lerp(c1,f))});
 const place=(t,amp)=>{tiles.forEach((tl,k)=>{const h=tl.h*(1+amp*Math.sin(t*2-tl.ph));M.compose(tl.dir.clone().multiplyScalar(tl.base+h/2),tl.q,new V3(s*.53,h+R*.02,s*.53));hex.setMatrixAt(k,M)});hex.instanceMatrix.needsUpdate=true};
 place(0,0);grp.add(hex);
 // glass towers
 const glass=new THREE.MeshPhysicalMaterial({color:'#9ec9ff',metalness:.75,roughness:.06,clearcoat:1,envMap:env,envMapIntensity:1.2,emissive:'#1a1450',emissiveIntensity:.35});
 const towers=new THREE.Group(),edge=new THREE.LineBasicMaterial({color:'#9ef5e5',transparent:true,opacity:.8,toneMapped:false});
 [[0,0,.95,.14],[.17,.06,.7,.11],[-.15,.05,.62,.1],[.06,-.15,.5,.12],[-.06,.17,.8,.09],[.2,-.12,.4,.09],[-.2,-.1,.45,.1]].forEach(([x,z,h,w])=>{const g=new THREE.BoxGeometry(w*R,h*R,w*R).translate(x*R,h*R/2,z*R);towers.add(new THREE.Mesh(g,glass),new THREE.LineSegments(new THREE.EdgesGeometry(g),edge))});
 const td=view(1.3,.15);stand(towers,td,rad(td)-R*.05);grp.add(towers);
 return {group:grp,anchor:HOV,avoid:[{dir:D,ang:.68},{dir:td,ang:.3}],update(dt,hl,t){if(hl>.02)place(t,.45*hl);glass.emissiveIntensity=.3+hl*.4}};
}

/* ---------- Funny: googly eyes and a big grin on the planet, which wobbles like jelly ---------- */
function funny(R,{rad}){
 const grp=new THREE.Group(),eyes=[];
 const ball=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.2,clearcoat:1}),pupilM=new THREE.MeshPhysicalMaterial({color:'#1a1024',roughness:.15,clearcoat:1});
 for(const s of [-1,1]){const d=along(CAM,s*.3,.14),g=new THREE.Group();stand(g,d,rad(d)+R*.05);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R*.26,28,20),ball));const p=new THREE.Mesh(new THREE.SphereGeometry(R*.12,20,14),pupilM);g.add(p);
  const shine=new THREE.Mesh(new THREE.SphereGeometry(R*.03,10,8),new THREE.MeshBasicMaterial({color:'#ffffff'}));p.add(shine);shine.position.set(R*.05,R*.08,R*.04);
  const lid=new THREE.Mesh(new THREE.SphereGeometry(R*.275,28,14,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#ff5d8f',roughness:.5}));lid.rotation.x=-1.25;g.add(lid);
  grp.add(g);eyes.push({g,p,lid,ph:s*1.7})}
 const pts=[];for(let k=0;k<=24;k++){const x=-.32+k/24*.64,d=along(CAM,x,-.13-.9*(.1-x*x));pts.push(d.multiplyScalar(rad(d)+R*.02))}
 grp.add(tube(pts,R*.04,new THREE.MeshStandardMaterial({color:'#2b1b3d',roughness:.4})));
 const td=along(CAM,.04,-.24),tongue=new THREE.Mesh(new THREE.SphereGeometry(R*.08,16,12).scale(1,.5,1.2),new THREE.MeshStandardMaterial({color:'#ff7aa2',roughness:.5}));stand(tongue,td,rad(td)+R*.01);grp.add(tongue);
 for(const s of [-1,1]){const d=along(CAM,s*.46,-.08),b=new THREE.Mesh(new THREE.CircleGeometry(R*.08,24),new THREE.MeshBasicMaterial({color:'#ff7aa2',transparent:true,opacity:.6,depthWrite:false}));stand(b,d,rad(d)+R*.015);b.rotateX(-Math.PI/2);grp.add(b)}
 let blink=0;
 return {group:grp,anchor:HOV,avoid:[{dir:CAM.clone(),ang:.6}],update(dt,hl,t){
  eyes.forEach(e=>{const a=t*(2+hl*5)+e.ph;const lx=Math.sin(a)*.5+Math.sin(a*2.3)*.2,lz=Math.cos(a*1.4)*.45;e.p.position.copy(new V3(lx,1,lz).normalize().multiplyScalar(R*.2))});
  blink=(t%4)<.15?1:0;eyes.forEach(e=>e.lid.rotation.x=-1.25+blink*1.25)},
  wobble(t,hl){const k=.025+.05*hl,s=1+k*Math.sin(t*(5+hl*4));return [1/Math.sqrt(s),s,1/Math.sqrt(s)]}};
}

/* ---------- Kids: a LEGO brick popping out, a rainbow over the top, a toy rocket in orbit, a balloon ---------- */
function kids(R,{env,rad}){
 const grp=new THREE.Group(),plastic=c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:.8,envMap:env,envMapIntensity:.4});
 const brick=new THREE.Group(),bm=plastic('#ff3b30');brick.add(new THREE.Mesh(new RoundedBoxGeometry(R*.84,R*.34,R*.42,3,R*.02),bm));
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){const st=new THREE.Mesh(new THREE.CylinderGeometry(R*.065,R*.065,R*.07,20),bm);st.position.set((i-1.5)*R*.21,R*.2,(j-.5)*R*.21);brick.add(st)}
 brick.position.y=R*.16;brick.rotation.set(.25,.2,-.3);const bw=new THREE.Group();bw.add(brick);const bd=view(1.3,-.7);stand(bw,bd,rad(bd)-R*.06);grp.add(bw);
 // rainbow arching over the planet
 const rain=new THREE.Group(),{t1}=tangents(CAM),upT=UP.clone().addScaledVector(CAM,-UP.dot(CAM)).normalize();rain.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(t1,upT,CAM));
 ['#ff4d4d','#ff9f1c','#ffd23f','#7ac943','#4d9dff','#b36bff'].forEach((c,k)=>rain.add(new THREE.Mesh(new THREE.TorusGeometry(R*(1.5-k*.055),R*.028,8,80,Math.PI),new THREE.MeshStandardMaterial({color:c,roughness:.5,emissive:c,emissiveIntensity:.25}))));
 const cloudM=std('#ffffff',{roughness:.9});for(const s of [-1,1])for(let k=0;k<4;k++){const p=new THREE.Mesh(new THREE.SphereGeometry(R*(.09+k%2*.04),14,10),cloudM);p.position.set(s*R*1.36+(k-1.5)*R*.08,(k%2)*R*.05,0);rain.add(p)}
 grp.add(rain);
 // toy rocket
 const piv=new THREE.Group();piv.rotation.set(-.45,0,.3);grp.add(piv);const rocket=new THREE.Group();
 rocket.add(new THREE.Mesh(new THREE.CylinderGeometry(R*.06,R*.07,R*.3,16),plastic('#ffffff')));
 const nose=new THREE.Mesh(new THREE.ConeGeometry(R*.06,R*.14,16),plastic('#ff4d4d'));nose.position.y=R*.22;rocket.add(nose);
 const win=new THREE.Mesh(new THREE.SphereGeometry(R*.03,12,8),plastic('#4d9dff'));win.position.set(0,R*.05,R*.06);rocket.add(win);
 for(let k=0;k<3;k++){const f=new THREE.Mesh(new THREE.BoxGeometry(R*.012,R*.1,R*.08),plastic('#ff4d4d'));const an=k/3*Math.PI*2;f.position.set(Math.cos(an)*R*.07,-R*.12,Math.sin(an)*R*.07);f.rotation.y=-an+Math.PI/2;rocket.add(f)}
 const flame=new THREE.Mesh(new THREE.ConeGeometry(R*.05,R*.16,12).rotateX(Math.PI),glow('#ffb347',2.4));flame.position.y=-R*.23;rocket.add(flame);
 rocket.position.set(R*1.7,0,0);rocket.rotation.x=-Math.PI/2;piv.add(rocket);
 // balloon on a string
 const ld=along(CAM,.5,.25),{t1:b1}=tangents(ld),bal=new THREE.Group(),bAt=ld.clone().multiplyScalar(rad(ld)+R*.55).addScaledVector(b1,R*.05);
 bal.add(new THREE.Mesh(new THREE.SphereGeometry(R*.12,20,16).scale(1,1.2,1),plastic('#b36bff')));const knot=new THREE.Mesh(new THREE.ConeGeometry(R*.02,R*.04,8),plastic('#b36bff'));knot.position.y=-R*.15;bal.add(knot);
 bal.position.copy(bAt);bal.quaternion.setFromUnitVectors(UP,ld);grp.add(bal);
 const strG=new THREE.BufferGeometry().setFromPoints([ld.clone().multiplyScalar(rad(ld)),bAt.clone().addScaledVector(ld,-R*.17)]),str=new THREE.Line(strG,new THREE.LineBasicMaterial({color:'#ffffff'}));grp.add(str);
 return {group:grp,anchor:HOV,avoid:[{dir:bd,ang:.3},{dir:ld,ang:.12}],update(dt,hl,t){piv.rotation.y+=dt*(.4+hl*.6);flame.scale.y=1+.3*Math.sin(t*30);
  const bob=Math.sin(t*1.6)*R*.04;bal.position.copy(bAt).addScaledVector(ld,bob);strG.attributes.position.setXYZ(1,...bal.position.clone().addScaledVector(ld,-R*.17).toArray());strG.attributes.position.needsUpdate=true}};
}

/* ---------- Futuristic: the planet split open to a glowing energy core, with neon circuitry inside ---------- */
function future(R,{env,rad}){
 const grp=new THREE.Group(),{cut,anchor}=cutFrame();grp.add(cut);
 const METAL=[[.02,'#00e5ff'],[.06,'#1b2340'],[.5,'#2a3560'],[.94,'#141b33'],[1,'#ff2bd6']];
 const circuit=seed=>faceTex(.9,(g,w)=>{g.fillStyle='#0b0f22';g.fillRect(0,0,w,w);const r=rng(seed);g.lineWidth=2;
  for(let k=0;k<60;k++){let x=w*(.5+r()*.5),y=w*r()*.5;g.strokeStyle=r()<.6?'rgba(0,229,255,.85)':'rgba(255,43,214,.8)';g.beginPath();g.moveTo(x,y);for(let s=0;s<4;s++){if(r()<.5)x+=(r()-.5)*w*.15;else y+=(r()-.5)*w*.15;g.lineTo(x,y)}g.stroke();g.fillStyle=g.strokeStyle;g.fillRect(x-3,y-3,6,6)}},METAL);
 const m=t=>new THREE.MeshStandardMaterial({map:t,roughness:.4,metalness:.6,side:THREE.DoubleSide,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.5});
 fanFaces(cut,rad,[m(circuit(3)),m(circuit(7)),m(circuit(11))]);
 const core=new THREE.Mesh(new THREE.SphereGeometry(R*.3,32,24),new THREE.MeshBasicMaterial({color:new THREE.Color('#7ff6ff').multiplyScalar(2.2),toneMapped:false}));cut.add(core);
 const shell=new THREE.Mesh(new THREE.SphereGeometry(R*.38,32,24),new THREE.MeshBasicMaterial({color:'#ff2bd6',transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));cut.add(shell);
 const rings=[[.5,'#00e5ff'],[.62,'#ff2bd6']].map(([s,c],k)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(R*s,R*.012,8,90),glow(c,2.2));t.rotation.set(k?.9:-.5,k*.7,0);cut.add(t);return t});
 const light=new THREE.PointLight('#5ff0ff',0,R*3,1.2);light.position.set(R*.25,R*.25,R*.25);cut.add(light);
 const r=rng(91),shards=[],sm=new THREE.MeshStandardMaterial({color:'#141b33',metalness:.9,roughness:.25,envMap:env,emissive:'#00e5ff',emissiveIntensity:.15,flatShading:true});
 for(let k=0;k<10;k++){const s=new THREE.Mesh(new THREE.OctahedronGeometry(R*(.04+r()*.05)),sm);const d=anchor.clone().add(new V3(r()-.5,r()-.5,r()-.5).multiplyScalar(.9)).normalize();s.position.copy(d).multiplyScalar(R*(1.15+r()*.3));s.scale.y=1.8;grp.add(s);shards.push({s,base:s.position.clone(),ph:r()*6})}
 return {group:grp,cut,anchor,avoid:[{dir:anchor.clone(),ang:1.05}],update(dt,hl,t){const p=1+.06*Math.sin(t*3);core.scale.setScalar(p);shell.scale.setScalar(p*(1+.05*Math.sin(t*5)));
  rings[0].rotation.z+=dt*.8;rings[1].rotation.x+=dt*.6;light.intensity=1.2+hl*1.6;shards.forEach(o=>{o.s.position.copy(o.base).multiplyScalar(1+.05*Math.sin(t+o.ph));o.s.rotation.y+=dt*.7})}};
}

const BUILDERS={auto:automotive,interior,hospital,mandala,arch,illus,salon,elegant,modern,funny,kids,future};
export function buildSignature(id,R,opts){const b=BUILDERS[id];return b?b(R,opts):null}
