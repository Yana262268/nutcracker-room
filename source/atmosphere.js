import * as T from 'three';
import { seeded } from './paint.js';
import { palette, group, mesh, surface, sprite } from './studio.js';

function skyMaterial() {
  return new T.ShaderMaterial({
    uniforms:{
      nightMap:{value:palette.sky}, time:{value:0}, daylight:{value:0}, dusk:{value:0}
    },
    vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader:`
      uniform sampler2D nightMap;
      uniform float time;
      uniform float daylight;
      uniform float dusk;
      varying vec2 vUv;
      void main() {
        vec3 painted = texture2D(nightMap, vUv).rgb;
        vec2 p = vUv;
        float wave = .51 + .095 * sin(p.x * 7.1 + time * .125) + .038 * sin(p.x * 19.0 - time * .24);
        float dy = p.y - wave;
        float drapery = .57 + .16 * cos(p.x * 26. - time * .25) + .24 * sin(p.x * 11. + time * .42);
        float green = exp(-abs(dy) * 19.) * smoothstep(-.037, .012, dy) * drapery;
        float violet = exp(-abs(dy - .066) * 23.) * smoothstep(-.025, .028, dy) * drapery;
        vec3 night = painted * vec3(.71, .94, 1.37)
          + vec3(.055, .43, .29) * green * .68 + vec3(.075, .060, .22) * violet;
        vec3 winter = painted * .65 + vec3(.32, .44, .59) * (1. - p.y * .62);
        vec3 evening = painted * vec3(.83, .71, 1.04) +
          vec3(.36, .108, .082) * exp(-pow((p.y - .38) * 4.0, 2.0)) + vec3(.05, .025, .057);
        gl_FragColor = vec4(mix(mix(night, evening, dusk), winter, daylight), 1.);
      }`
  });
}

function particles(parent,count,seed,dimensions,center,isSnow) {
  const r=seeded(seed);
  const origin=new Float32Array(count*3);
  const variation=new Float32Array(count);
  for(let i=0;i<count;i++){
    for(let axis=0;axis<3;axis++)origin[i*3+axis]=center[axis]+(r()-.5)*dimensions[axis];
    variation[i]=r();
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(origin,3));
  geo.setAttribute('offset',new T.BufferAttribute(variation,1));
  const material=new T.ShaderMaterial({
    uniforms:{
      time:{value:0}, size:{value:isSnow?4.6:4.3}, span:{value:dimensions[1]}, centerY:{value:center[1]},
      direction:{value:isSnow?-.89:.10}, color:{value:new T.Color(isSnow?'#dfedfb':'#edba7d')}, strength:{value:isSnow?.76:.25}
    },
    vertexShader:`
      attribute float offset;
      uniform float time;
      uniform float size;
      uniform float span;
      uniform float centerY;
      uniform float direction;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p.y = mod(p.y - centerY + span * .5 + time * direction * (.45 + offset * .91), span) + centerY - span * .5;
        p.x += .27 * sin(offset * 45.0 + time * (.3 + offset * .4));
        p.z += .14 * cos(offset * 36.0 + time * .19);
        vec4 view = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * view;
        gl_PointSize = clamp(size * (.42 + offset * .72) * 11.0 / max(.1,-view.z), 1., 10.0);
        vAlpha = (.35 + offset * .65) * (.73 + .27 * sin(time * 1.2 + offset * 60.));
      }`,
    fragmentShader:`
      uniform vec3 color;
      uniform float strength;
      varying float vAlpha;
      void main() {
        vec2 d = gl_PointCoord - vec2(.5);
        float a = pow(max(0., 1. - length(d) * 2.), .9);
        gl_FragColor = vec4(color * 1.55, a * vAlpha * strength);
      }`,
    transparent:true, depthWrite:false, blending:T.AdditiveBlending
  });
  const points=new T.Points(geo,material);
  points.frustumCulled=false;
  parent.add(points);
  return material.uniforms;
}

function flameSurface(parent,index,r) {
  const w=.12+r()*.21,h=.53+r()*.56;
  const pos=[],uvs=[],id=[];
  for(let j=0;j<=20;j++){
    const t=j/20;
    const swell=Math.pow(Math.sin(Math.PI*t),.74)*(1.07-t*.42)+.002;
    const a=t*t*(.18*Math.sin(index*3.62))+.074*Math.sin(t*5.1+index)*t;
    pos.push(a-w*swell,h*t,0,a+w*swell,h*t,0);
    uvs.push(0,t,1,t);
    if(j<20){const n=j*2;id.push(n,n+1,n+2,n+1,n+3,n+2);}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geo.setIndex(id);
  const mat=new T.ShaderMaterial({
    uniforms:{ time:{value:0}, phase:{value:index*1.97} },
    vertexShader:`
      varying vec2 vUv;
      uniform float time;
      uniform float phase;
      void main() {
        vUv = uv;
        vec3 p = position;
        float t = time * 4.4 + phase;
        p.x += (sin(t + uv.y * 6.0) * .068 + sin(t * 1.7) * .044) * uv.y;
        p.y *= .87 + .18 * sin(t * .81) + .11 * sin(t * 1.87);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader:`
      varying vec2 vUv;
      void main() {
        float x = abs(vUv.x - .5) * 2.0, y = vUv.y;
        float fade = smoothstep(1., .48, x) * smoothstep(0., .11, y) * smoothstep(1.0, .60, y);
        vec3 color = mix(vec3(2.52,.93,.13),vec3(1.19,.17,.027),smoothstep(.06,.81,y) * .85 + x * .14);
        gl_FragColor = vec4(color,fade * .82);
      }`,
    transparent:true, side:T.DoubleSide, blending:T.AdditiveBlending, depthWrite:false
  });
  const o=mesh(parent,geo,mat,(index%6-2.5)*.238+(r()-.5)*.13,.38+r()*.22,.58+r()*.53,false);
  o.rotation.y=(r()-.5)*2.48;
  return mat.uniforms;
}

export function atmosphere(scene,walls,hearth) {
  scene.fog=new T.FogExp2('#24282c',.019);
  const sky=skyMaterial();
  const snow=[];
  for(const [i,wall] of walls.slice(0,3).entries()){
    const distance=i===0?4.25:3.45;
    surface(wall,sky,i===0?-4.44:i===1?4.3:-4.3,4.6,-distance,i===0?25:24,12.3);
    snow.push(particles(wall,i===0?530:280,76+i,[i===0?17:9.1,9.1,distance-1],[i===0?0:i===1?4.3:-4.3,4.5,-distance*.53],true));
  }
  const dust=particles(scene,157,102,[16.5,7.8,12],[.1,4,-.25],false);
  const random=seeded(404);
  const fire=Array.from({length:15},(_,i)=>flameSurface(hearth,i,random));
  const coals=sprite(hearth,palette.glow,'#ff721e',0,.45,.99,2.83,1.31,.73);
  const sparks=group(hearth,'Rising ember sparks',0,.18,.94);
  const sparkGeo=new T.BufferGeometry();
  const sparkPos=new Float32Array(39*3);
  const offsets=Array.from({length:39},()=>[random(),random(),random()]);
  sparkGeo.setAttribute('position',new T.BufferAttribute(sparkPos,3).setUsage(T.DynamicDrawUsage));
  const sparkMat=new T.PointsMaterial({map:palette.glow,size:.055,color:new T.Color('#ffa05c').multiplyScalar(2.24),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const sparksObject=new T.Points(sparkGeo,sparkMat);sparksObject.frustumCulled=false;sparks.add(sparksObject);
  return (time,l)=>{
    sky.uniforms.time.value=time;
    sky.uniforms.daylight.value=l.daylight;
    sky.uniforms.dusk.value=l.dusk;
    snow.forEach(o=>{o.time.value=time;o.strength.value=.64+l.daylight*.16;});
    dust.time.value=time;dust.strength.value=.32-l.daylight*.14;
    fire.forEach(o=>{o.time.value=time;});
    coals.material.opacity=.66+.095*Math.sin(6.21*time)+.043*Math.sin(12.6*time);
    for(let i=0;i<offsets.length;i++){
      const [x,y,z]=offsets[i], f=(y+time*(.33+z*.27))%1;
      sparkPos[i*3]=(x-.5)*1.6+Math.sin(time*2.1+i)*f*.168;
      sparkPos[i*3+1]=.24+f*1.58;
      sparkPos[i*3+2]=.066+z*.32-f*.13;
    }
    sparkGeo.attributes.position.needsUpdate=true;
  };
}
