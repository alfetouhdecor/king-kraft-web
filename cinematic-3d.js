/* Live WebGL scene and independently animated engineering stages.
   Existing controls remain connected through the application's shared state. */
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const host=document.getElementById('view'), legacy=document.getElementById('lab');
const common={white:0xe5ecf2,steel:0x91a4b3,dark:0x263745,orange:0xff7c12,blue:0x56caff};
function surface(color,metalness=.12,roughness=.36){return new T.MeshStandardMaterial({color,metalness,roughness})}
const mats=new Map();
function material(color){if(!mats.has(color))mats.set(color,surface(color));return mats.get(color)}
function block(g,w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function cylinder(g,rt,rb,h,x,y,z,m,n=32){const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,n),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
const glass=new T.MeshPhysicalMaterial({color:0x81c5e8,roughness:.17,metalness:.08,transparent:true,opacity:.47,side:T.DoubleSide});
const metal=surface(common.steel,.68,.26),black=surface(common.dark,.25,.3),porcelain=surface(common.white,.16,.25),accent=new T.MeshStandardMaterial({color:common.orange,emissive:0xd14d00,emissiveIntensity:.28,roughness:.32});
function labModel(config,stage=2){
const G=new T.Group(), groups=[];const L=config.L,W=config.W,fin=material(config.finish),equip=config.equip;
function layer(y){const g=new T.Group();g.userData.lift=y;G.add(g);groups.push(g);return g}
const floor=layer(0);block(floor,L,.18,W,0,-.09,0,material('#aabcca'));
const grid=new T.GridHelper(Math.max(L,W),Math.round(Math.max(L,W)*2),0x70badd,0x758a9b);grid.position.y=.012;grid.material.transparent=true;grid.material.opacity=stage===0?.9:.21;floor.add(grid);
if(stage===0){const wire=new T.LineBasicMaterial({color:0x6ed5ff,transparent:true,opacity:.85});for(const [w,h,d,x,y,z] of [[L,2.7,.1,0,1.35,-W/2],[.1,2.7,W,-L/2,1.35,0],[L-1.2,.95,.7,0,.475,-W/2+.44],...Array.from({length:config.layout},(_,k)=>[Math.min(3.2,(L-2)/config.layout*.82),.95,1.1,(k-(config.layout-1)/2)*(L-2)/config.layout,.475,.35])]){const line=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,h,d)),wire);line.position.set(x,y,z);floor.add(line)}return {G,groups}}
const shell=layer(.22);block(shell,L,.12,.12,0,2.68,-W/2,porcelain);block(shell,.12,.12,W,-L/2,2.68,0,porcelain);block(shell,L,.75,.12,0,.375,-W/2,porcelain);block(shell,.12,.75,W,-L/2,.375,0,porcelain);
for(let i=0;i<=Math.floor(L/1.65);i++){let x=-L/2+i*L/Math.floor(L/1.65);block(shell,.07,2.65,.1,x,1.35,-W/2,metal)}
for(let i=0;i<Math.floor(L/1.65);i++){let n=Math.floor(L/1.65),x=-L/2+(i+.5)*L/n;block(shell,L/n-.09,1.86,.035,x,1.71,-W/2,glass)}
for(let i=0;i<=Math.floor(W/1.55);i++){let n=Math.floor(W/1.55),z=-W/2+i*W/n;block(shell,.1,2.65,.07,-L/2,1.35,z,metal)}
for(let i=0;i<Math.floor(W/1.55);i++){let n=Math.floor(W/1.55),z=-W/2+(i+.5)*W/n;block(shell,.035,1.86,W/n-.09,-L/2,1.71,z,glass)}
if(stage===1)return {G,groups};
const furniture=layer(.75), instruments=layer(1.45);
function microscope(parent,x,z){const g=new T.Group();g.position.set(x,0,z);parent.add(g);block(g,.31,.055,.26,0,1.04,0,black);const arm=new T.Mesh(new T.TorusGeometry(.105,.031,12,32,Math.PI*1.28),porcelain);arm.position.set(-.045,1.22,.025);arm.rotation.z=.45;g.add(arm);block(g,.19,.04,.16,.03,1.15,0,black);const tube=cylinder(g,.05,.055,.17,.025,1.36,0,porcelain);tube.rotation.z=-.50;const eyepiece=cylinder(g,.041,.041,.065,.074,1.44,0,black);eyepiece.rotation.z=-.5;cylinder(g,.03,.035,.08,.017,1.25,0,metal);return g}
function bench(x,z,w,d){block(furniture,w*.98,.07,d*.92,x,.08,z,black);for(const side of [-1,1]){let xx=x+side*w*.32;block(furniture,w*.27,.82,d*.92,xx,.47,z,fin);for(let j=0;j<3;j++){block(furniture,w*.265,.225,.022,xx,.24+j*.245,z+d*.47,fin);block(furniture,w*.13,.025,.04,xx,.29+j*.245,z+d*.49,metal)}}block(furniture,w,.07,d,x,.96,z,porcelain);block(furniture,w,.022,.025,x,.918,z+d*.50,accent);block(furniture,w,.022,.025,x,.918,z-d*.50,accent);
for(const a of [-1,1]){const sx=x+a*w*.24,sz=z+d*.89;cylinder(furniture,.16,.16,.065,sx,.51,sz,black);cylinder(furniture,.028,.028,.43,sx,.28,sz,metal);cylinder(furniture,.14,.14,.035,sx,.045,sz,black)}
if(equip.includes('mic')){if(config.type.includes('ICT')){block(instruments,.42,.27,.035,x-w*.26,1.25,z,black);block(instruments,.05,.20,.05,x-w*.26,1.13,z,metal);block(instruments,.34,.025,.13,x-w*.26,1.01,z+.14,black)}else microscope(instruments,x-w*.26,z)}
if(equip.includes('sink')){block(instruments,.33,.035,.26,x+w*.25,1.01,z,metal);cylinder(instruments,.016,.016,.22,x+w*.25,1.13,z-.12,metal);block(instruments,.025,.025,.12,x+w*.25,1.24,z-.07,metal)}
for(let i=0;i<3;i++){let xx=x-w*.03+i*.11;cylinder(instruments,.04,.052,.14,xx,1.07,z-.15,glass);cylinder(instruments,.038,.049,.045,xx,1.015,z-.15,accent)}}
bench(0,-W/2+.45,L-1.5,.72);for(let i=0;i<config.layout;i++){const x=(i-(config.layout-1)/2)*(L-2)/config.layout;bench(x,.3,Math.min(3.2,(L-2)/config.layout*.79),1.2)}
if(equip.includes('hood')){let x=L/2-.85,z=-W/2+.8;block(furniture,1.23,.87,.75,x,.47,z,fin);block(instruments,1.23,1.35,.75,x,1.65,z,porcelain);block(instruments,1.05,.77,.035,x,1.62,z+.39,glass);block(instruments,1.1,.045,.05,x,1.20,z+.40,accent);block(instruments,1.23,.14,.79,x,2.25,z,metal)}
/* Leaf geometry and pots give architectural miniature detail. */
for(const [x,z] of [[-L/2+.4,-W/2+.45],[-L/2+.45,W/2-.45],[L/2-.45,W/2-.45]]){cylinder(furniture,.16,.12,.32,x,.16,z,material('#c2b5a5'));cylinder(instruments,.015,.02,.65,x,.55,z,material('#386343'));for(let i=0;i<9;i++){const leaf=new T.Mesh(new T.SphereGeometry(.12,12,8),material(i%2?'#4c7951':'#6d9455'));leaf.scale.set(.55,1.65,.22);leaf.position.set(x+Math.cos(i*2.4)*.13,.49+i*.06,z+Math.sin(i*2.4)*.13);leaf.rotation.set(.5,i*2.4,.45);instruments.add(leaf)}}
if(stage===3){const indicator=new T.MeshBasicMaterial({color:0xff9a37,transparent:true,opacity:.9});for(let i=0;i<config.layout;i++){const tor=new T.Mesh(new T.TorusGeometry(.31,.012,8,48),indicator);tor.rotation.x=-Math.PI/2;tor.position.set((i-(config.layout-1)/2)*(L-2)/config.layout,1.03,.3);instruments.add(tor)}}
return {G,groups}
}
function makeRenderer(el,mini=false){const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio||1,mini?1.5:2));r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.35;if(!mini){r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap}el.appendChild(r.domElement);return r}
function lighting(scene,main=false){scene.add(new T.HemisphereLight(0xdaf1ff,0x425168,2.8));const key=new T.DirectionalLight(0xffffff,3.1);key.position.set(4,10,8);if(main){key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-18;key.shadow.camera.right=18;key.shadow.camera.top=18;key.shadow.camera.bottom=-18;key.shadow.normalBias=.04}scene.add(key);const fill=new T.DirectionalLight(0x8dd1ff,2.2);fill.position.set(-8,5,-6);scene.add(fill);const rim=new T.DirectionalLight(0xffa360,1.6);rim.position.set(8,4,-7);scene.add(rim)}
function clean(g){g.traverse(x=>{if(x.geometry)x.geometry.dispose()})}
try{
const renderer=makeRenderer(host),scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,120);lighting(scene,true);
const shadow=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.23}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.185;shadow.receiveShadow=true;scene.add(shadow);
const canvas=renderer.domElement;canvas.className='webgl-lab';canvas.setAttribute('aria-label','Live interactive 3D conceptual laboratory');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab';legacy.style.display='none';
let active=true,model=null,key='',last=0,stageTime=0;const resize=()=>{let w=host.clientWidth,h=host.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}};new ResizeObserver(resize).observe(host);resize();new IntersectionObserver(e=>active=e[0].isIntersecting).observe(host);
let drag=null;canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];state.rotate=false;canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(!drag)return;state.yaw+=(e.clientX-drag[0])*.009;state.pitch=Math.max(.20,Math.min(1.19,state.pitch+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY]};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;canvas.addEventListener('wheel',e=>{e.preventDefault();state.zoom=Math.max(.65,Math.min(1.8,state.zoom*Math.exp(-e.deltaY*.001)))},{passive:false});
function loop(t){requestAnimationFrame(loop);let dt=Math.min(50,t-last||0);last=t;canvas.style.visibility=state.live?'visible':'hidden';if(!active||!state.live)return;const c=cfg(),next=JSON.stringify([c,state.stage]);if(next!==key){if(model){scene.remove(model.G);clean(model.G)}model=labModel(c,state.stage);scene.add(model.G);key=next;stageTime=t;for(const g of model.groups)g.position.y=reducedMotion?0:-.22*g.userData.lift}
for(const g of model.groups){const target=state.exploded?g.userData.lift:0;g.position.y+=(target-g.position.y)*(reducedMotion?1:Math.min(1,dt*.0065));if(!reducedMotion){let f=Math.min(1,(t-stageTime+250-g.userData.lift*110)/550);g.scale.setScalar(.96+.04*Math.max(0,f))}}
const dist=Math.max(c.L,c.W)*1.85/state.zoom;camera.position.set(Math.sin(state.yaw)*Math.cos(state.pitch)*dist,Math.sin(state.pitch)*dist+1,Math.cos(state.yaw)*Math.cos(state.pitch)*dist);camera.lookAt(0,.75,0);renderer.render(scene,camera)}
requestAnimationFrame(loop);document.documentElement.classList.add('webgl-ready');document.getElementById('viewLabel').textContent='Live WebGL 3D';
}catch(e){console.warn('WebGL unavailable, using local 3D projection',e)}
/* Four animated three-dimensional construction thumbnails, independent from studio controls.
   Use one renderer per small scene, stop work when offscreen. */
for(const step of document.querySelectorAll('[data-stage-scene]')){
try{const n=Number(step.dataset.stageScene),wrap=step.parentElement;const r=new T.WebGLRenderer({canvas:step,antialias:true,alpha:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.4;const s=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,90);lighting(s);const m=labModel({L:7,W:4.5,layout:2,finish:'#edf1f4',equip:['mic','sink','hood'],type:'Chemistry Lab'},n);s.add(m.G);let visible=true;new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(step);function resize(){let w=step.clientWidth,h=step.clientHeight;if(w&&h){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}}new ResizeObserver(resize).observe(step);resize();wrap.classList.add('stage-ready');function go(t){requestAnimationFrame(go);if(!visible)return;let a=.64+(reducedMotion?0:Math.sin(t*.00065+n*.45)*.15);cam.position.set(Math.sin(a)*15,9,Math.cos(a)*15);cam.lookAt(0,.7,0);if(!reducedMotion&&n>0)for(const g of m.groups)g.position.y=g.userData.lift*.10*(1+Math.sin(t*.0013+n));r.render(s,cam)}requestAnimationFrame(go)
}catch(e){console.warn('Stage renderer fallback',e)}
}
