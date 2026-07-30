import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/loaders/GLTFLoader.js';

const $ = id => document.getElementById(id);
const inputs = { wing: $('wing'), gear: $('gear'), mass: $('mass') };
const outputs = { wing: $('wingValue'), gear: $('gearValue'), mass: $('massValue') };
let lastMetrics, spin = true;
function calculate(){
  const wing=+inputs.wing.value, gear=+inputs.gear.value, mass=+inputs.mass.value;
  const downforce=Math.round(545+wing*79), cd=.52+wing*.012;
  const topSpeed=Math.round(291-wing*2.05-Math.abs(gear-3.55)*18-(mass-650)*.018);
  const accel=Math.max(3.1,3.47+(mass-650)*.0034+(3.65-gear)*.38).toFixed(2);
  const lap=78.6-Math.min(1,downforce/1220)*1.65+Math.max(0,250-topSpeed)*.048+Math.abs(gear-3.72)*.62+(mass-650)*.006;
  return {wing,gear,mass,downforce,cd,topSpeed,accel,lap};
}
function update(){
  const m=calculate();lastMetrics=m; outputs.wing.textContent=`${m.wing} deg`;outputs.gear.textContent=`${m.gear.toFixed(2)} : 1`;outputs.mass.textContent=`${m.mass} kg`;
  $('downforce').textContent=m.downforce.toLocaleString('ms-MY');$('drag').textContent=m.cd.toFixed(2);$('topSpeed').textContent=m.topSpeed;$('accel').textContent=m.accel;
}
function assess(){
  const m=lastMetrics||calculate(),delta=m.lap-77.4; $('lapTime').textContent=`${m.lap.toFixed(2)} s`;$('timeDelta').textContent=delta<=0?`${Math.abs(delta).toFixed(2)} s LEBIH PANTAS`:`+${delta.toFixed(2)} s VS. SASARAN`;
  const score=Math.max(0,Math.min(100,Math.round(100-Math.abs(m.downforce-1180)/14-Math.abs(m.topSpeed-252)*1.35-Math.abs(m.gear-3.7)*20-Math.max(0,m.mass-650)*.12)));
  $('score').textContent=`${score}/100`;$('scoreStatus').textContent=score>=82?'Imbangan litar sangat baik':score>=65?'Boleh dibaiki lagi':'Semak semula kompromi anda';
  $('challengeTitle').textContent=score>=82?'Tetapan anda memenuhi sasaran litar teknikal.':'Cari imbangan untuk litar teknikal.';
}
Object.values(inputs).forEach(el=>el.addEventListener('input',update));$('raceButton').addEventListener('click',assess);

const canvas=$('carCanvas'),renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(5,3.2,6.5);camera.lookAt(0,.3,0);scene.add(new THREE.HemisphereLight(0xbfeeff,0x11202a,2.1));const light=new THREE.DirectionalLight(0xffffff,2.5);light.position.set(4,6,4);scene.add(light);
const car=new THREE.Group();scene.add(car);const floor=new THREE.Mesh(new THREE.CircleGeometry(3.3,60),new THREE.MeshBasicMaterial({color:0x17313b,transparent:true,opacity:.45}));floor.rotation.x=-Math.PI/2;floor.position.y=-.08;scene.add(floor);
new GLTFLoader().load('./assets/car.glb',gltf=>{
  const model=gltf.scene,box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),centre=box.getCenter(new THREE.Vector3());
  model.position.sub(centre);model.scale.setScalar(3.3/Math.max(size.x,size.z));model.rotation.y=Math.PI;car.add(model);$('arNote').textContent='Model KVTP dimuatkan. Imbas kad penanda untuk pengalaman AR.';
},undefined,()=>{$('arNote').textContent='Model 3D tidak dapat dimuatkan. Semak sambungan internet dan hos HTTPS.'});
function resize(){const r=canvas.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(canvas);resize();
renderer.setAnimationLoop((time,frame)=>{
  if(frame && renderer.xr.isPresenting){
    const referenceSpace=renderer.xr.getReferenceSpace();
    for(const result of frame.getImageTrackingResults()){
      const pose=frame.getPose(result.imageSpace,referenceSpace);
      if(pose && result.trackingState==='tracked'){
        car.visible=true;car.matrix.fromArray(pose.transform.matrix);car.matrix.decompose(car.position,car.quaternion,car.scale);car.scale.setScalar(.72);
      }
    }
  }else if(spin){car.rotation.y+=.006;}
  renderer.render(scene,camera);
});update();
function toast(text){const t=$('toast');t.textContent=text;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3600)}
let arStarted=false,targetUrl;
const closeAR=()=>{ $('arViewport').classList.remove('active'); const sceneEl=$('mindarMount').querySelector('a-scene'); if(sceneEl&&sceneEl.systems['mindar-image-system'])sceneEl.systems['mindar-image-system'].stop(); };
$('closeAR').addEventListener('click',closeAR);
$('arButton').addEventListener('click',async()=>{
  $('arViewport').classList.add('active');const status=$('arStatus');
  try{
    if(!targetUrl){
      status.textContent='Menganalisis kad KVTP...';const image=new Image();image.src='./assets/marker.jpg';await image.decode();
      if(!window.MINDAR||!window.MINDAR.Compiler)throw new Error('MindAR tidak dimuatkan');
      const compiler=new window.MINDAR.Compiler();await compiler.compileImageTargets([image],progress=>status.textContent=`Menyediakan penanda AR... ${Math.round(progress*100)}%`);targetUrl=URL.createObjectURL(new Blob([await compiler.exportData()]));
    }
    if(!arStarted){
      status.textContent='Membuka kamera...';$('mindarMount').innerHTML=`<a-scene mindar-image="imageTargetSrc: ${targetUrl}; autoStart: true; uiLoading: no; uiScanning: no; maxTrack: 1" color-space="sRGB" renderer="colorManagement: true, physicallyCorrectLights" vr-mode-ui="enabled: false" device-orientation-permission-ui="enabled: false"><a-assets><img id="kvtpCard" src="./assets/marker.jpg"><a-asset-item id="racingCar" src="./assets/car.glb"></a-asset-item></a-assets><a-camera position="0 0 0" look-controls="enabled: false"></a-camera><a-entity mindar-image-target="targetIndex: 0"><a-plane src="#kvtpCard" position="0 0 0" height="0.563" width="1" material="opacity: .16; transparent: true"></a-plane><a-gltf-model src="#racingCar" position="0 .13 .13" rotation="0 180 0" scale=".004 .004 .004"></a-gltf-model></a-entity></a-scene>`;
      const sceneEl=$('mindarMount').querySelector('a-scene');sceneEl.addEventListener('arReady',()=>status.textContent='Halakan kamera kepada kad KVTP.');sceneEl.addEventListener('arError',()=>status.textContent='Kamera gagal dibuka. Benarkan akses kamera dalam Chrome.');arStarted=true;
    }else{const sceneEl=$('mindarMount').querySelector('a-scene');await sceneEl.systems['mindar-image-system'].start();status.textContent='Halakan kamera kepada kad KVTP.';}
  }catch(error){status.textContent='Tidak dapat memulakan AR. Sila semak internet dan izin kamera.';}
});
