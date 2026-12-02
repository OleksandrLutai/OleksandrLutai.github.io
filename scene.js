import * as THREE from 'three';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {penState as state,cubic,tangent} from './pen-model.js';

const root=document.documentElement,canvas=document.querySelector('#scene');
const mobile=matchMedia('(max-width:760px)').matches;
let renderer,scene,camera,objects=[],last=0,frames=0;
const timings=[],intervals=[];
let previousFrame=0;

// Rounded connector studies: one family of substantial, sculpted solids.
function connector(arms){
 const points=[],radius=.81,neck=.29;
 for(let i=0;i<arms;i++){
  const a=i*Math.PI*2/arms;
  for(const [x,y] of [[radius,-neck],[radius,neck],[neck,neck]]){
   points.push(new THREE.Vector2(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)));
  }
 }
 const shape=new THREE.Shape(),round=.14;
 points.forEach((p,i)=>{
  const prev=points[(i+points.length-1)%points.length],next=points[(i+1)%points.length];
  const a=p.clone().add(prev.clone().sub(p).normalize().multiplyScalar(round));
  const b=p.clone().add(next.clone().sub(p).normalize().multiplyScalar(round));
  if(i===0)shape.moveTo(a.x,a.y);else shape.lineTo(a.x,a.y);
  shape.quadraticCurveTo(p.x,p.y,b.x,b.y);
 });
 shape.closePath();
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:.38,bevelEnabled:true,bevelThickness:.13,bevelSize:.12,bevelSegments:mobile?2:4,curveSegments:mobile?3:6,steps:1});
 geometry.center();return geometry;
}

try{
 renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!mobile,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.1:1.5));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;
 scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-8,8,5,-5,.1,80);camera.position.z=20;
 const pmrem=new THREE.PMREMGenerator(renderer);
 scene.environment=pmrem.fromScene(new RoomEnvironment(),.025).texture;pmrem.dispose();
 const key=new THREE.DirectionalLight(0xffffff,2.1);key.position.set(-4,5,8);scene.add(key);
 const fill=new THREE.DirectionalLight(0x90baff,.7);fill.position.set(4,-2,5);scene.add(fill);
 scene.add(new THREE.AmbientLight(0xffffff,.2));
 const geometries=[connector(4),connector(3)];
 const count=mobile?3:4,scale=mobile?.57:1.05;
 for(let i=0;i<count;i++){
  const mat=new THREE.MeshPhysicalMaterial({color:0x124ae8,metalness:.05,roughness:.29,clearcoat:.65,clearcoatRoughness:.22,iridescence:mobile?0:.18,iridescenceIOR:1.3,iridescenceThicknessRange:[180,320],envMapIntensity:.5});
  const mesh=new THREE.Mesh(geometries[i%2],mat);mesh.scale.setScalar(scale);scene.add(mesh);
  objects.push({mesh,mat,velocity:new THREE.Vector3(),force:new THREE.Vector3(),phase:i<2?.19+i*.065:.63+(i-2)*.065,curve:i<2?0:1,scale,previousT:0});
 }
 function resize(){
  const w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;
  renderer.setSize(w,h,false);const aspect=w/h;
  camera.left=-5*aspect;camera.right=5*aspect;camera.top=5;camera.bottom=-5;camera.updateProjectionMatrix();render(true,1);
 }
 function targetPoint(c,t){const p=cubic(c,t);return new THREE.Vector3((p[0]-.5)*(camera.right-camera.left),(.5-p[1])*10,0)}
 function render(force=false,step=1){
  if(document.hidden||(!state.visible&&!force))return;
  const spread=THREE.MathUtils.smoothstep(state.progress,.15,.8);
  const moving=!state.paused;
  objects.forEach((o,i)=>{
   const t=(state.clock*.024+o.phase)%1,c=state.curves[o.curve],point=targetPoint(c,t);
   point.x+=Math.sign(point.x||1)*spread*8;point.y+=Math.sign(point.y||1)*spread*3;
   if(frames===0||t<o.previousT){o.mesh.position.copy(point);o.velocity.set(0,0,0)}
   o.previousT=t;o.force.copy(point).sub(o.mesh.position).multiplyScalar(.026);
   const born=Math.min(1,t*9,(1-t)*9);
   o.mesh.scale.setScalar(o.scale*(.1+born*.9)*(1-spread*.3));
   const dir=tangent(c,t);
   o.mesh.rotation.set(.35+Math.cos(state.clock*.18+i)*.3,Math.sin(state.clock*.24+i)*.55,Math.atan2(-dir[1],dir[0])*.25+i*.7);
   // The blue body remains readable; AI iridescence lives in the coating and curves.
   const rgb=state.discipline==='ai'?[.065,.23,.91]:state.color;
   o.mat.color.setRGB(...rgb,THREE.SRGBColorSpace);
  });
  let contacts=0,minGap=Infinity,maxAttraction=0;
  // Equal and opposite pair forces: attraction outside contact, repulsion inside.
  // Forces use the same positions before integration, so order never changes the result.
  for(let i=0;i<objects.length;i++)for(let j=i+1;j<objects.length;j++){
   const a=objects[i],b=objects[j],delta=b.mesh.position.clone().sub(a.mesh.position),distance=delta.length();
   if(distance<.001)continue;
   const rest=(a.mesh.scale.x+b.mesh.scale.x)*.72,gap=distance-rest;
   minGap=Math.min(minGap,gap);
   const envelope=1-THREE.MathUtils.smoothstep(distance,rest+1,rest+3.8);
   const strength=gap<0?gap*.16:Math.min(gap,.9)*.026*envelope*(1-spread);
   if(gap<.15)contacts++;
   maxAttraction=Math.max(maxAttraction,strength);
   delta.multiplyScalar(strength/distance);a.force.add(delta);b.force.sub(delta);
  }
  if(moving||force)objects.forEach(o=>{
   o.velocity.addScaledVector(o.force,step).multiplyScalar(Math.pow(.77,step));
   o.velocity.clampLength(0,.14);o.mesh.position.addScaledVector(o.velocity,step);
  });
  const start=performance.now();renderer.render(scene,camera);timings.push(performance.now()-start);
  if(timings.length>90)timings.shift();frames++;
  if(frames%20===0){
   const sorted=[...timings].sort((a,b)=>a-b),cadence=[...intervals].sort((a,b)=>a-b);
   root.dataset.renderMedianMs=sorted[Math.floor(sorted.length/2)].toFixed(2);
   root.dataset.frameP95Ms=(cadence[Math.floor(cadence.length*.95)]||0).toFixed(1);
   root.dataset.renderFrames=String(frames);root.dataset.sceneTriangles=String(renderer.info.render.triangles);
  }
  root.dataset.sceneObjects=String(objects.length);
  root.dataset.curveSample=objects[0].mesh.position.toArray().map(v=>v.toFixed(3)).join(',');
  root.dataset.attractionForce=maxAttraction.toFixed(4);root.dataset.contactPairs=String(contacts);
  root.dataset.pairGap=minGap.toFixed(3);
 }
 function loop(ts){
  requestAnimationFrame(loop);const elapsed=ts-last;if(elapsed<(mobile?45:24))return;last=ts;
  if(!state.paused&&state.progress<.9&&state.visible&&!document.hidden){
   if(previousFrame){intervals.push(ts-previousFrame);if(intervals.length>120)intervals.shift()}
   previousFrame=ts;render(false,Math.min(elapsed/33.333,1.8));
  }else previousFrame=0;
 }
 addEventListener('resize',resize);addEventListener('site-scroll',()=>render(true));addEventListener('site-motion',()=>render(true));
 resize();requestAnimationFrame(loop);root.dataset.scene='ready';root.dataset.sceneMode=mobile?'pen-lightweight':'pen-full';root.dataset.sceneVersion='blue-attraction-2';
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.add('no-webgl');root.dataset.scene='fallback'});
}catch(error){root.classList.add('no-webgl');root.dataset.scene='fallback';console.warn('Static pen composition enabled.',error)}
