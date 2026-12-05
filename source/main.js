import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { room, contact } from './studio.js';
import { layout, buildEnvelope, buildLibrary } from './architecture.js';
import { armchair, buildHearth, piano, garland } from './furniture.js';
import { buildTree } from './tree.js';
import { buildToys } from './toys.js';
import { buildSleepingRabbit } from './rabbit.js';
import { loadFramePhotos } from './photoAssets.js';
import { atmosphere } from './atmosphere.js';

const canvas=document.querySelector('#drawing-room');
const status=document.querySelector('#status');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const color=(hex)=>new T.Color(hex);

const lightingStates = {
  day:{ daylight:1, dusk:0, ambient:1.53, ambientColor:color('#c5d8e3'), ground:color('#a67c61'),
    key:286, keyColor:color('#fff1d2'), cold:133, coldColor:color('#add3ff'), fire:33, tree:13, fill:65, exposure:1.19, bloom:.25, fog:color('#555961') },
  dusk:{ daylight:0, dusk:1, ambient:1.22, ambientColor:color('#c3adc1'), ground:color('#94715b'),
    key:222, keyColor:color('#ffd1a0'), cold:110, coldColor:color('#c1b5fb'), fire:45, tree:17, fill:51, exposure:1.16, bloom:.36, fog:color('#342d4c') },
  night:{ daylight:0, dusk:0, ambient:1.02, ambientColor:color('#a4bab5'), ground:color('#93765e'),
    key:174, keyColor:color('#f5cc98'), cold:141, coldColor:color('#85b3ed'), fire:51, tree:22, fill:43, exposure:1.09, bloom:.38, fog:color('#24282c') }
};

function copyLight(state) {
  return Object.fromEntries(Object.entries(state).map(([name,value])=>[name,value.isColor?value.clone():value]));
}

function illuminate(scene) {
  const hemis=new T.HemisphereLight(0xffffff,0xffffff,1);
  scene.add(hemis);
  const target=(x,y,z)=>{
    const o=new T.Object3D();o.position.set(x,y,z);scene.add(o);return o;
  };
  function spot(x,y,z,to,angle,penumbra) {
    const o=new T.SpotLight(0xffffff,1,29,angle,penumbra,2);
    o.position.set(x,y,z);
    o.target=target(...to);
    scene.add(o);
    return o;
  }
  function point(x,y,z,hue,distance) {
    const o=new T.PointLight(hue,1,distance,2);
    o.position.set(x,y,z);scene.add(o);return o;
  }
  const warm=spot(-5.0,7.65,3.37,[-1.7,.8,-2.1],.89,.87);
  warm.castShadow=true;
  warm.shadow.mapSize.set(2048,2048);
  warm.shadow.camera.near=.6;warm.shadow.camera.far=24;
  warm.shadow.bias=-.00023;warm.shadow.normalBias=.033;
  const cold=spot(3.1,5.05,-7.17,[1.18,.14,2.21],.68,.87);
  const other=spot(-2.37,5.92,-7.25,[-4.7,.21,.31],.59,.91);
  const side=spot(8.9,5.84,-2.50,[4.75,.18,1.1],.63,.91);
  const rim=spot(-.93,7.61,-5.75,[.71,2.3,-1.4],.68,.93);
  const fire=point(-6.35,1.03,-6.11,0xff903e,9.4);
  const hearth=spot(-6.25,1.29,-5.74,[-4.90,.07,-2.2],.90,.98);
  hearth.color.set('#ffb56a');
  const amber=point(1.73,4.17,1.01,0xffbb75,10.1);
  const crown=point(1.65,7.84,.19,0xffc57a,8.2);
  const ground=point(-1.14,2.81,3.86,0xffce89,11);
  const wash = new T.DirectionalLight('#9cbab2', .32);
  wash.position.set(2, 7, 11);scene.add(wash);
  const leftWall=spot(-1.63,6.91,1.2,[-9.3,4.45,-2.1],.74,.96);
  leftWall.color.set('#d3bd8c');
  const ceilingFill=point(-4.42,6.78,-.48,0xcaa881,13);
  const fill=point(5.18,4.74,4.8,0xffd4a4,13);
  const mantel=point(-6.48,3.93,-4.20,0xffbc72,7.4);
  const reading=point(5.90,2.98,.80,0xffbe7e,6.1);
  const globe=point(4.21,2.06,3.72,0xffbe85,5.2);
  return (l,t)=>{
    hemis.color.copy(l.ambientColor);hemis.groundColor.copy(l.ground);hemis.intensity=l.ambient;
    warm.color.copy(l.keyColor);warm.intensity=l.key;
    for(const [o,s] of [[cold,1],[other,.64],[side,.66],[rim,.36]]){
      o.color.copy(l.coldColor);o.intensity=l.cold*s;
    }
    const flicker=1+.13*Math.sin(t*7.9)+.047*Math.sin(t*14.3)+.044*Math.sin(t*24.6);
    fire.intensity=l.fire*.57*flicker;
    hearth.intensity=l.fire*.76*flicker;
    amber.intensity=l.tree*.71*(1+.042*Math.sin(t*2.1));
    crown.intensity=l.tree*.38;
    ground.intensity=l.tree*.68;
    fill.intensity=l.fill;
    wash.intensity=l.ambient*.29;
    ceilingFill.intensity=l.fill*.44;
    leftWall.intensity=l.fill*1.89;
    mantel.intensity=l.tree*.38*(1+.084*Math.sin(t*5.8+1));
    reading.intensity=l.tree*.28*(1+.075*Math.sin(t*7.1+3));
    globe.intensity=l.tree*.095*(1+.067*Math.sin(t*7.98+2));
  };
}

function paintPass() {
  return new ShaderPass({
    uniforms:{tDiffuse:{value:null},resolution:{value:new T.Vector2(1,1)}},
    vertexShader:`
      varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      uniform sampler2D tDiffuse;
      uniform vec2 resolution;
      varying vec2 vUv;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float wash(vec2 p) {
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 uv=vUv, res=resolution;
        vec2 pos=uv*res;
        vec2 pigment=mat2(.92,-.39,.39,.92)*pos;
        float strokes=wash(vec2(pigment.x*.073,pigment.y*.36));
        float lift=wash(vec2(pigment.x*.017,pigment.y*.065));
        uv += (vec2(strokes,lift)-.5)/res * 1.55;
        vec2 q=1./res;
        vec2 edge=vec2(.92,.56)*q*(1.28+2.0*strokes);
        vec3 original=texture2D(tDiffuse,uv).rgb;
        vec3 soft=texture2D(tDiffuse,uv+edge).rgb+texture2D(tDiffuse,uv-edge).rgb;
        soft+=(texture2D(tDiffuse,uv+edge.yx*.56).rgb+texture2D(tDiffuse,uv-edge.yx*.56).rgb);
        vec3 pigmentColor=mix(original,soft*.25,.31);
        float level=dot(pigmentColor,vec3(.23,.68,.09));
        float drybrush=(strokes-.5)*.099+(lift-.5)*.092;
        pigmentColor*=1.+drybrush;
        float fabric=sin(pigment.x*2.1+strokes*.98)*sin(pigment.y*2.45+lift*2.4);
        pigmentColor+= fabric*.008*min(.22,level);
        vec2 frame=(vUv-vec2(.505,.478))*vec2(.91,1.0);
        float vignette=smoothstep(.16,.68,length(frame));
        pigmentColor*=1.-vignette*.48;
        pigmentColor=mix(pigmentColor,vec3(dot(pigmentColor,vec3(.23,.66,.11))),.063);
        gl_FragColor=vec4(max(pigmentColor,0.),1.);
      }
    `
  });
}

function constrainView(view, orbit, target) {
  const lower = [-room.side+.24,.24,room.back+.24];
  const upper = [room.side-.24,room.height-.24,room.front-.24];
  const delta = new T.Vector3();
  const focus = new T.Vector3();
  return () => {
    for(let i=0;i<3;i++){
      const value=target.getComponent(i);
      const bounded=T.MathUtils.clamp(value,lower[i]+.4,upper[i]-.4);
      orbit.position.setComponent(i,orbit.position.getComponent(i)+bounded-value);
      target.setComponent(i,bounded);
    }
    focus.copy(target);
    const length=delta.copy(orbit.position).sub(focus).length();
    delta.normalize();
    let wallDistance=Infinity;
    for(let axis=0;axis<3;axis++){
      const slope=delta.getComponent(axis);
      if(Math.abs(slope)<.0001)continue;
      const edge=slope>0?upper[axis]:lower[axis];
      wallDistance=Math.min(wallDistance,(edge-focus.getComponent(axis))/slope);
    }
    // Slow the rendered dolly near surfaces while keeping OrbitControls' full angular range.
    const pad=Math.min(.28,wallDistance*.23);
    const start=wallDistance-pad;
    const distance=length<=start?length:start+pad*(1-Math.exp(-(length-start)/pad));
    view.position.copy(focus).addScaledVector(delta,distance);
    view.lookAt(focus);
  };
}

async function install() {
  const framePhotos = await loadFramePhotos();
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene();
  scene.background=new T.Color('#211c23');
  const camera=new T.PerspectiveCamera(62,1,.075,88);
  const orbit=camera.clone();
  const controls=new OrbitControls(orbit,canvas);
  controls.enableDamping=true;controls.dampingFactor=.066;
  controls.rotateSpeed=.58;controls.panSpeed=.71;controls.zoomSpeed=.68;
  controls.minDistance=.53;controls.maxDistance=34;
  const widePosition = new T.Vector3(-.06,3.98,10.81);
  const wideAim = new T.Vector3(.045,3.79,-4.80);
  orbit.position.copy(widePosition);controls.target.copy(wideAim);controls.update();

  const updateView=constrainView(camera,orbit,controls.target);
  const world=buildEnvelope(scene);
  const flames=[];
  const {hearth}=buildHearth(scene,flames);
  buildLibrary(scene);
  piano(scene,flames);
  const chairs=layout.armchairs.map(placement=>armchair(scene,placement));
  for (const chair of chairs)contact(scene,chair.position.x,chair.position.z,2.38,2.24);
  const updateTreeLights=buildTree(scene,framePhotos);
  buildToys(scene,chairs,flames);
  const updateRabbit=buildSleepingRabbit(scene);
  for(const wall of world.walls.slice(0,1)){
    garland(wall,0,7.83,.48,9.6,.32,140);
  }
  const setAtmosphere=atmosphere(scene,world.walls,hearth);
  const setLights=illuminate(scene);
  const compositor=new EffectComposer(renderer);
  compositor.addPass(new RenderPass(scene,camera));
  const bloom=new UnrealBloomPass(new T.Vector2(1,1),.40,.49,1.24);
  compositor.addPass(bloom);
  const paint=paintPass();
  compositor.addPass(paint);
  compositor.addPass(new OutputPass());

  let lighting=copyLight(lightingStates.night);
  let lightingGoal=lightingStates.night;
  let lastInput=performance.now();
  let idlePhase=0,idleAngle=0;
  let motion=null,usingControls=false, clean=false;
  const idlePivot=new T.Vector3();
  function resize() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w<1||h<1)return;
    const ratio=Math.min(window.devicePixelRatio || 1,1.6,Math.sqrt(2340000/(w*h)));
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
    compositor.setPixelRatio(ratio);compositor.setSize(w,h);
    camera.aspect=w/h;
    // Preserve the full set width on narrow viewports without widening the lens indefinitely.
    const a=Math.min(1.30,Math.max(.79,camera.aspect));
    orbit.fov=camera.fov=2*Math.atan(Math.tan(T.MathUtils.degToRad(62*.5))*1.30/a)*180/Math.PI;
    orbit.aspect=camera.aspect;
    orbit.updateProjectionMatrix();camera.updateProjectionMatrix();
    paint.uniforms.resolution.value.set(w*ratio,h*ratio);
  }
  window.addEventListener('resize',resize);
  resize();

  function interrupt(){
    lastInput=performance.now();
    idleAngle=0;idlePhase=0;
    motion=null;
  }
  controls.addEventListener('start',()=>{interrupt();usingControls=true;});
  controls.addEventListener('end',()=>{usingControls=false;lastInput=performance.now();});
  canvas.addEventListener('pointercancel',()=>{usingControls=false;lastInput=performance.now();});
  function reframe() {
    interrupt();
    motion={at:performance.now(),from:orbit.position.clone(),target:controls.target.clone()};
  }
  function changeLight(name) {
    lightingGoal=lightingStates[name];
    for(const b of document.querySelectorAll('[data-light]'))b.setAttribute('aria-pressed',String(b.dataset.light===name));
    lastInput=performance.now();idleAngle=idlePhase=0;
  }
  const frameButton=document.querySelector('#frame');
  function toggleClean(){
    clean=!clean;
    document.body.classList.toggle('clean',clean);
    document.querySelector('#return-ui').hidden=!clean;
    const focusTarget=clean?document.querySelector('#return-ui'):frameButton;
    focusTarget.focus({preventScroll:true});
  }
  for(const b of document.querySelectorAll('[data-light]'))b.addEventListener('click',()=>changeLight(b.dataset.light));
  frameButton.addEventListener('click',reframe);
  document.querySelector('#hide-ui').addEventListener('click',toggleClean);
  document.querySelector('#return-ui').addEventListener('click',toggleClean);
  document.addEventListener('keydown',(e)=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    if(e.key==='Escape'&&clean){toggleClean();return;}
    const modes={'1':'day','2':'dusk','3':'night'};
    if(modes[e.key])changeLight(modes[e.key]);
    if(e.key.toLowerCase()==='r')reframe();
    if(e.key.toLowerCase()==='h')toggleClean();
  });
  document.querySelector('#capture').addEventListener('click',()=>{
    compositor.render();
    canvas.toBlob((blob)=>{
      if(!blob){status.textContent='The frame could not be saved.';return;}
      const path=URL.createObjectURL(blob);
      const a=document.createElement('a');a.href=path;a.download='marys-drawing-room.png';a.click();
      window.setTimeout(()=>URL.revokeObjectURL(path),1000);
      status.textContent='Frame saved';
    },'image/png');
  });

  const t0=performance.now();
  let then=t0,first=true;
  function animate(now) {
    const t=(now-t0)*.001;
    const dt=Math.min(.1,Math.max(0,(now-then)*.001));then=now;
    const ease=1-Math.exp(-dt*2.26);
    for(const [key,goal] of Object.entries(lightingGoal)){
      if(goal.isColor)lighting[key].lerp(goal,ease);
      else lighting[key]=T.MathUtils.lerp(lighting[key],goal,ease);
    }
    setLights(lighting,t);
    setAtmosphere(t,lighting);
    for(const {flame,haze,phase} of flames){
      const flicker=Math.sin(t*7.92+phase)*.14+Math.sin(t*13.63-phase*.7)*.07;
      flame.scale.set(1+flicker*.32,1+flicker,1+flicker*.40);
      flame.rotation.z=.16*Math.sin(t*5.46+phase)+.085*Math.sin(t*11.14-phase);
      haze.material.opacity=.31+flicker*.47;
    }
    updateTreeLights(t,lighting.daylight);
    updateRabbit(t);
    renderer.toneMappingExposure=lighting.exposure;
    bloom.strength=lighting.bloom;
    scene.fog.color.copy(lighting.fog);
    scene.background.copy(lighting.fog).multiplyScalar(.54);

    if(motion){
      const u=Math.min(1,(now-motion.at)/(reduced.matches?360:1380));
      const e=u*u*(3-2*u);
      orbit.position.lerpVectors(motion.from,widePosition,e);
      controls.target.lerpVectors(motion.target,wideAim,e);
      if(u===1){motion=null;lastInput=now;}
    }else if(!usingControls&&!reduced.matches&&now-lastInput>=3000){
      idlePhase+=dt;
      const angle=.031*Math.sin(idlePhase*.39)*T.MathUtils.smoothstep(idlePhase,0,1.4);
      idlePivot.copy(orbit.position).sub(controls.target).applyAxisAngle(T.Object3D.DEFAULT_UP,angle-idleAngle);
      orbit.position.copy(controls.target).add(idlePivot);
      idleAngle=angle;
    }
    controls.update();
    updateView();
    compositor.render();
    if(first){
      first=false;
      document.body.classList.add('ready');
      status.textContent='Drawing room ready';
    }
  }
  renderer.setAnimationLoop(animate);
  canvas.addEventListener('webglcontextlost',()=>{status.textContent='WebGL stopped. Reload to restore the room.';status.classList.add('notice');});
}

install().catch(error=>{
  console.error(error);
  status.textContent='The drawing room could not load. Check WebGL 2 support and reload.';
  status.classList.add('notice');
});
