import * as T from './vendor/three.module.min.js';
import {makeOrbitalObject,makeStudio} from './model.js';
import {fetchStudioCapture} from './photo-studio.js';

const track=document.getElementById('motion-track'), stage=document.querySelector('.plate');
const slot=document.getElementById('orbital-slot'), host=slot.querySelector('.orbital-canvas');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), small=matchMedia('(max-width:1023px)');
const clamp=T.MathUtils.clamp,smooth=t=>t*t*(3-2*t);
const segment=(p,a,b)=>smooth(clamp((p-a)/(b-a),0,1));
const vecY=new T.Vector3(0,1,0),vecX=new T.Vector3(1,0,0),vecZ=new T.Vector3(0,0,1);
const spin=new T.Quaternion(),parentInverse=new T.Quaternion();
const edge={left:-13,right:10,top:8,bottom:-8};
let renderer,scene,camera,obj,env,active=false,inView=true,dirty=true,frame=0,last=0;
let requested=0,presented=0,time=0,travel=1,start=0,lastReduced=reduced.matches;
let canvasDims='';
const photoRequested=new URLSearchParams(location.search).get('lighting')==='photo';
let awaitingPhoto=false, photoInstalled=false, contextVersion=0;
async function applyPhotoStudio(){
  const token=contextVersion;
  try{
    const hdr=await fetchStudioCapture();
    if(!active||token!==contextVersion){hdr.dispose();return}
    const pmrem=new T.PMREMGenerator(renderer);
    let photographed;
    try{photographed=pmrem.fromEquirectangular(hdr)}
    finally{pmrem.dispose();hdr.dispose()}
    env.dispose();env=photographed;
    scene.environment=env.texture;
    scene.environmentIntensity=.72;
    scene.environmentRotation.set(0,.77,0);
    photoInstalled=true;stage.dataset.orbitalLighting='photo';dirty=true;queue();
  }catch(error){console.info('SGH studio capture unavailable:',error.message)}
  finally{if(token===contextVersion)awaitingPhoto=false}
}
function maybeApplyPhoto(){
  if(photoRequested&&active&&!photoInstalled&&!awaitingPhoto){
    awaitingPhoto=true;void applyPhotoStudio();
  }
}
function applyProcedural(){
  env=makeStudio(renderer,small.matches);scene.environment=env.texture;
  scene.environmentIntensity=1;scene.environmentRotation.set(0,0,0);
  stage.dataset.orbitalLighting='procedural';photoInstalled=false;
}

function configurePin(){
  if(active&&!reduced.matches){
    travel=Math.round(window.innerHeight*(small.matches?.80:.92));
    track.style.setProperty('--orbital-travel',travel+'px');
    track.style.setProperty('--orbital-plate-height',stage.offsetHeight+'px');
    track.style.setProperty('--orbital-pin-top',Math.min(0,window.innerHeight-stage.offsetHeight)+'px');
    track.dataset.orbitalPin='yes';
  }else{
    delete track.dataset.orbitalPin;
    travel=1;
  }
  start=track.getBoundingClientRect().top+scrollY;
}
function queue(){
  if(active&&!frame&&inView&&!document.hidden)frame=requestAnimationFrame(run);
}
function cancel(){if(frame)cancelAnimationFrame(frame);frame=0;last=0}
function scrollChanged(){
  requested=clamp((scrollY-start)/travel,0,1);
  queue();
}
function resize(){
  const changed=lastReduced!==reduced.matches;
  lastReduced=reduced.matches;
  if(changed&&lastReduced){presented=0;time=0}
  configurePin();
  if(!active)return;
  const stageRect=stage.getBoundingClientRect(),slotRect=slot.getBoundingClientRect();
  const W=stage.clientWidth,H=stage.clientHeight,w=slot.clientWidth,h=slot.clientHeight;
  const x=slotRect.left-stageRect.left,y=slotRect.top-stageRect.top;
  if(!W||!H||!w||!h)return;
  // Use MSAA plus modest supersampling at standard 1× display density.
  // A pixel budget prevents the full-stage transparent buffer from ballooning.
  const mobile=small.matches;
  const memory=navigator.deviceMemory||0;
  const lowRAM=memory>0&&memory<=4;
  const target=mobile?(lowRAM?1.40:1.55):1.65;
  const ceiling=mobile?1.70:2.0;
  const pixelBudget=mobile?(lowRAM?1050000:1550000):(lowRAM?3400000:4350000);
  const axisLimit=renderer.capabilities.maxTextureSize/Math.max(W,H);
  const limited=Math.min(Math.max(devicePixelRatio||1,target),ceiling,axisLimit,Math.sqrt(pixelBudget/(W*H)));
  const dims=[W,H,w,h,x,y,limited].join(',');
  if(dims!==canvasDims){
    canvasDims=dims;
    renderer.setPixelRatio(limited);
    renderer.setSize(W,H,false);
    Object.assign(renderer.domElement.style,{left:-x+'px',top:-y+'px',width:W+'px',height:H+'px'});
    const vertical=34,horizontal=2*Math.atan(Math.tan(T.MathUtils.degToRad(vertical)/2)*1.13/(w/h));
    camera.fov=Math.max(vertical,T.MathUtils.radToDeg(horizontal));
    camera.setViewOffset(w,h,-x,-y,W,H);
    const units=2*camera.position.z*Math.tan(T.MathUtils.degToRad(camera.fov)*.5)/h;
    edge.left=-(x+w*.5)*units-5.6;edge.right=(W-x-w*.5)*units+5.6;
    edge.top=(y+h*.5)*units+3.7;edge.bottom=-(H-y-h*.5)*units-3.7;
  }
  dirty=true;scrollChanged();
}
function pose(p,t){
  // 0–45% opens up the crossing; overlapping departure curves carry each
  // object through a different viewport edge. Scroll position owns the pose.
  const unveil=segment(p,0,.57);
  const wide=segment(p,.29,.96), slim=segment(p,.24,.94), chrome=segment(p,.41,1);
  obj.group.rotation.set(-.29*unveil,.65*unveil,-.23*unveil,'YXZ');
  obj.group.position.set((small.matches?0:.08)-.46*unveil,(small.matches?-.055:.13)-.28*unveil,.18*unveil);
  const scale=(small.matches?1.32:1.55)*(1-.09*unveil);
  obj.group.scale.setScalar(scale);
  parentInverse.copy(obj.group.quaternion).invert();
  const place=(part,x,y,z)=>part.position.set(x,y,z).applyQuaternion(parentInverse).multiplyScalar(1/scale);
  place(obj.wide,edge.right*wide,edge.top*(wide*.71+wide*wide*.05),-.8*wide);
  place(obj.slim,edge.left*slim,edge.bottom*(slim*.49+slim*slim*.12),-.65*slim);
  place(obj.orb,edge.right*(chrome*.24+chrome*chrome*.16),edge.bottom*chrome,1.63*chrome);
  const phase=t*.27;
  obj.wide.quaternion.copy(obj.qWide)
    .premultiply(spin.setFromAxisAngle(vecY,Math.sin(phase)*.095-.68*wide))
    .premultiply(spin.setFromAxisAngle(vecZ,.34*wide));
  obj.slim.quaternion.copy(obj.qSlim)
    .premultiply(spin.setFromAxisAngle(vecX,Math.sin(phase*.69)*-.108+.59*slim))
    .premultiply(spin.setFromAxisAngle(vecZ,-.42*slim));
}

function run(now){
  frame=0;
  if(!active||!inView||document.hidden){last=0;return}
  if(lastReduced!==reduced.matches)resize();
  const dt=last?Math.min(.12,(now-last)/1000):1/60;last=now;
  const motion=!reduced.matches,target=motion?requested:0,prev=presented;
  presented=motion?T.MathUtils.damp(presented,target,7.7,dt):0;
  if(Math.abs(presented-target)<.00045)presented=target;
  const idling=motion&&presented<.993;
  if(idling)time+=dt;
  if(dirty||prev!==presented||idling){
    pose(presented,motion?time:0);
    renderer.render(scene,camera);
    dirty=false;
  }
  if(idling||presented!==target)queue();else last=0;
}
function posterOnly(){
  active=false;contextVersion++;awaitingPhoto=false;photoInstalled=false;cancel();delete stage.dataset.orbitalLive;delete stage.dataset.orbitalLighting;configurePin();
}
try{
  if(new URLSearchParams(location.search).has('poster'))throw Error('Static preview');
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'default'});
  renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;
  renderer.domElement.setAttribute('aria-hidden','true');
  scene=new T.Scene();camera=new T.PerspectiveCamera(34,1,.1,60);
  camera.position.set(0,0,13.5);camera.lookAt(0,0,0);
  obj=makeOrbitalObject(small.matches);applyProcedural();
  scene.add(obj.group);host.append(renderer.domElement);
  active=true;resize();pose(0,0);renderer.render(scene,camera);stage.dataset.orbitalLive='yes';maybeApplyPhoto();
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();posterOnly()});
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
    try{
      env.dispose();applyProcedural();
      active=true;canvasDims='';resize();pose(presented,time);
      renderer.render(scene,camera);stage.dataset.orbitalLive='yes';maybeApplyPhoto();
    }catch{posterOnly()}
  });
}catch(error){
  renderer?.domElement.remove();obj?.dispose();env?.dispose();renderer?.dispose();posterOnly();
  console.info('SGH orbital poster:',error.message);
}
document.querySelector('.brand').addEventListener('click',event=>{
  if(!active||reduced.matches||scrollY<=start)return;
  event.preventDefault();
  window.scrollTo({top:start,behavior:'instant'});
});
window.addEventListener('scroll',scrollChanged,{passive:true});
window.addEventListener('resize',resize,{passive:true});
reduced.addEventListener('change',resize);
const observer=new ResizeObserver(resize);observer.observe(stage);observer.observe(slot);
new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;if(inView)queue();else cancel();
}).observe(stage);
document.addEventListener('visibilitychange',()=>document.hidden?cancel():queue());
