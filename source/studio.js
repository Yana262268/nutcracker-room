import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { paintLibrary, seeded, canvasMap } from './paint.js';

export const TAU = Math.PI*2;
export const room = { width: 19.2, depth: 19.0, height: 9.45, back: -7.7, front: 11.3, middle: 1.8, side: 9.6 };
export const palette = paintLibrary();
const cube=new T.BoxGeometry(1,1,1);
const sphere=new T.SphereGeometry(1,18,12);
const cylinder=new T.CylinderGeometry(1,1,1,20);
const plane=new T.PlaneGeometry(1,1);
const bevels=new Map();

export function paint(color, map=palette.plaster, extra={}) {
  return new T.MeshStandardMaterial({color,map,roughness:.94,...extra});
}

export function hot(color, amount=1) {
  return new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(amount)});
}

export const mats = {
  wall: paint('#37584d',palette.wood), damask:paint('#4d6859',palette.damask),
  panel: paint('#43594d',palette.wood), panelDark:paint('#283f36',palette.wood),
  cornice:paint('#8e8264',palette.wood), gold:paint('#c19555',palette.wood,{roughness:.74}),
  paleGold:paint('#dfbc7e',palette.plaster), oak:paint('#75442e',palette.wood),
  mahogany: paint('#583024',palette.wood), cherry:paint('#955439',palette.wood),
  ink:paint('#231d24',palette.wood), wine:paint('#703140',palette.cloth),
  red:paint('#a53d3a',palette.cloth), cream:paint('#e9d4ab',palette.cloth), paper:paint('#e6d6ab',palette.plaster),
  ivory: paint('#ead5ad',palette.wood), teal: paint('#365c57',palette.cloth),
  iron:paint('#282632',palette.plaster), brick:paint('#92533c',palette.plaster),
  blue:paint('#264962',palette.cloth)
};

export function group(parent, name, x=0,y=0,z=0,yaw=0) {
  const o=new T.Group();
  o.name=name;o.position.set(x,y,z);o.rotation.y=yaw;parent.add(o);
  return o;
}

export function mesh(parent, geo, material, x=0,y=0,z=0, shadow=true) {
  const o=new T.Mesh(geo,material);
  o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);
  return o;
}

export function box(p,m,x,y,z,w,h,d,shadow=true) {
  const o=mesh(p,cube,m,x,y,z,shadow);
  o.scale.set(w,h,d);
  return o;
}

export function softBox(p,m,x,y,z,w,h,d,r=.06,shadow=true) {
  const key=[w,h,d,r].join('/');
  if(!bevels.has(key))bevels.set(key,new RoundedBoxGeometry(w,h,d,2,r));
  return mesh(p,bevels.get(key),m,x,y,z,shadow);
}

export function ball(p,m,x,y,z,w,h,d,shadow=true) {
  const o=mesh(p,sphere,m,x,y,z,shadow);o.scale.set(w,h,d);return o;
}

export function rod(p,m,x,y,z,r,h,shadow=true) {
  const o=mesh(p,cylinder,m,x,y,z,shadow);o.scale.set(r,h,r);return o;
}

export function surface(p,m,x,y,z,w,h) {
  const o=mesh(p,plane,m,x,y,z,false);o.scale.set(w,h,1);return o;
}

export function line(p,material,points,radius=.025,segments=36,sides=6) {
  const curve=new T.CatmullRomCurve3(points.map(v=>v.isVector3?v:new T.Vector3(...v)));
  return mesh(p,new T.TubeGeometry(curve,segments,radius,sides,false),material,0,0,0,false);
}

export function strut(p,m,a,b,r) {
  const v=new T.Vector3(...a), w=new T.Vector3(...b).sub(v);
  const o=rod(p,m,v.x+w.x*.5,v.y+w.y*.5,v.z+w.z*.5,r,w.length());
  o.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP,w.normalize());
  return o;
}

export function lathe(p,m,x,y,z,profile,steps=20) {
  return mesh(p,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),steps),m,x,y,z);
}

export function extrude(p,m,shape,x,y,z,depth=.08,bevel=.022) {
  return mesh(p,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,steps:1,curveSegments:20}),m,x,y,z);
}

export function badge(p,m,x,y,z,r,points=8,inner=.62,depth=.03) {
  const star=new T.Shape();
  for(let i=0;i<points*2;i++){
    const a=i*Math.PI/points-Math.PI/2;
    const l=i%2?r*inner:r;
    if(i===0)star.moveTo(Math.cos(a)*l,Math.sin(a)*l);
    else star.lineTo(Math.cos(a)*l,Math.sin(a)*l);
  }
  star.closePath();
  return extrude(p,m,star,x,y,z,depth,.012);
}

export function sprite(p,map,color,x,y,z,w,h,opacity=1,blending=T.AdditiveBlending) {
  const m=new T.SpriteMaterial({map,color,opacity,transparent:true,blending,depthWrite:false});
  const o=new T.Sprite(m);
  p.add(o);o.position.set(x,y,z);o.scale.set(w,h,1);return o;
}

export function contact(p,x,z,w,d,strength=.6) {
  const m=new T.MeshBasicMaterial({map:palette.glow,color:0x1a1018,transparent:true,opacity:strength,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const o=surface(p,m,x,.026,z,w,d);o.rotation.x=-Math.PI/2;
  return o;
}

export function rosette(p,x,y,z,r) {
  const g=group(p,'Carved leaf rosette',x,y,z);
  for(let n=0;n<8;n++){
    const a=n*TAU/8;
    ball(g,mats.gold,Math.sin(a)*r*.56,Math.cos(a)*r*.56,0,r*.22,r*.5,r*.22,false).rotation.z=-a;
  }
  ball(g,mats.paleGold,0,0,.015,r*.24,r*.24,r*.19,false);
}

export function moulding(p,x,y,z,w,h,m=mats.cornice,lip=mats.gold) {
  for(const sign of [-1,1]){
    box(p,m,x,y+sign*h/2,z,w+.09,.075,.095,false);
    box(p,m,x+sign*w/2,y,z,.075,h,.095,false);
    box(p,lip,x,y+sign*(h/2-.065),z+.021,w-.10,.014,.03,false);
    box(p,lip,x+sign*(w/2-.065),y,z+.021,.014,h-.10,.03,false);
  }
}

export function portrait(seal) {
  return canvasMap(256,332,(c,w,h)=>{
    c.fillStyle=seal===0?'#423e32':'#514139';c.fillRect(0,0,w,h);
    const grad=c.createRadialGradient(w*.51,h*.47,18,w*.51,h*.47,180);
    grad.addColorStop(0,'#c6aa70a0');grad.addColorStop(1,'#29242c11');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    const r=seeded(721+seal);
    for(let i=0;i<320;i++){
      c.fillStyle=i%2?'#b79a6728':'#2b21202b';
      c.save();c.translate(r()*w,r()*h);c.rotate(-.6+r()*.2);
      c.fillRect(0,0,5+r()*29,2+r()*10);c.restore();
    }
    c.fillStyle='#8c7b57';c.beginPath();c.moveTo(15,253);
    c.bezierCurveTo(68,144,104,204,126,155);c.bezierCurveTo(171,170,212,134,255,178);
    c.lineTo(256,332);c.lineTo(0,332);c.fill();
    c.fillStyle='#524c3c';c.beginPath();c.moveTo(0,265);
    c.bezierCurveTo(53,219,94,266,132,218);c.bezierCurveTo(167,197,209,271,256,245);
    c.lineTo(256,332);c.lineTo(0,332);c.fill();
    for(let i=0;i<24;i++){
      const x=r()*w,y=196+r()*125,s=5+r()*36;
      c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*.33,y);c.lineTo(x-s*.38,y);c.fillStyle=i%2?'#433d31':'#5e5b44';c.fill();
    }
    c.beginPath();c.arc(w*.64,h*.26,20,0,TAU);c.fillStyle='#d7b983';c.fill();
    c.fillStyle='#d9b77762';
    for(let i=0;i<100;i++)c.fillRect(r()*w,r()*h,1+r()*4,.3+r()*1);
  });
}

// Heavy, repeated joinery is batched per room section while moving lights and FX remain separate.
export function batchStatic(root) {
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert();
  const batches=new Map();
  root.traverse(o=>{
    if(!o.isMesh || o.isInstancedMesh || o.material.transparent || o.userData.dynamic)return;
    const byGeometry=batches.get(o.geometry)??new Map();
    batches.set(o.geometry,byGeometry);
    let objects=byGeometry.get(o.material);
    if(!objects){objects=[];byGeometry.set(o.material,objects);}
    objects.push(o);
  });
  for(const [geometry,byGeometry] of batches) for(const [material,objects] of byGeometry){
    if(objects.length<4)continue;
    const casts=objects.filter(o=>o.castShadow);
    const receivers=objects.filter(o=>!o.castShadow);
    for(const collection of [casts,receivers]){
      if(collection.length<2)continue;
      const batch=new T.InstancedMesh(geometry,material,collection.length);
      batch.castShadow=collection[0].castShadow;batch.receiveShadow=true;
      for(const [i,o] of collection.entries()){
        batch.setMatrixAt(i,inverse.clone().multiply(o.matrixWorld));
        o.removeFromParent();
      }
      batch.computeBoundingSphere();
      root.add(batch);
    }
  }
}
