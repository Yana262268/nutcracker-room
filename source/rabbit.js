import * as T from 'three';
import { seeded } from './paint.js';
import { group, mesh, ball, line, contact } from './studio.js';

const ivory = new T.Color('#e7dfce');
const caramel = new T.Color('#b98655');
const warmIvory = new T.Color('#f0e7d4');
const furMaterial = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
const strandMaterial = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 1,
  side: T.DoubleSide
});
const innerEar = new T.MeshStandardMaterial({ color: '#bc9580', roughness: 1 });
const eyelid = new T.MeshStandardMaterial({ color: '#604639', roughness: 1 });
const nosePink = new T.MeshStandardMaterial({ color: '#bd8f84', roughness: 1 });
const whiskerMaterial = new T.MeshStandardMaterial({
  color: '#e8dbc0', transparent: true, opacity: .55, roughness: 1
});

function furColor(direction, pattern, color) {
  const { x, y, z } = direction;
  let patch = 0;
  if (pattern === 'body') {
    const saddle = Math.exp(-((x - .25) ** 2 * 3.8 + (z + .68) ** 2 * 2.9));
    const flank = Math.exp(-((x - .72) ** 2 * 7 + (y - .34) ** 2 * 8 + (z - .45) ** 2 * 4));
    patch = T.MathUtils.smoothstep(saddle + flank * .82, .18, .72);
  } else if (pattern === 'head') {
    const blaze = 1 - T.MathUtils.smoothstep(Math.abs(x + .12 + y * .23), .14, .37);
    patch = (1 - blaze) * T.MathUtils.smoothstep(y, -.48, .30);
  } else if (pattern === 'ear') {
    patch = .82 * T.MathUtils.smoothstep(y, -.9, .35);
  } else if (pattern === 'haunch') {
    patch = T.MathUtils.smoothstep(y - z * .2, -.5, .55) * .80;
  }
  const brush = Math.sin(x * 29 + Math.sin(y * 13) * 2) * Math.sin(z * 24 - y * 15);
  return color.copy(ivory).lerp(caramel, patch).multiplyScalar(.97 + brush * .024);
}

function furryOval(parent, name, position, size, pattern, strandCount, seed) {
  const geometry = new T.SphereGeometry(1, 48, 32);
  const vertices = geometry.attributes.position;
  const colors = new Float32Array(vertices.count * 3);
  const direction = new T.Vector3();
  const color = new T.Color();
  for (let i = 0; i < vertices.count; i++) {
    direction.fromBufferAttribute(vertices, i);
    furColor(direction, pattern, color).toArray(colors, i * 3);
  }
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3));
  const part = group(parent, name, ...position);
  mesh(part, geometry, furMaterial).scale.set(...size);

  // Short, tapered wisps follow the coat and soften the silhouette in close views.
  const random = seeded(seed);
  const positions = [], furColors = [];
  const normal = new T.Vector3(), root = new T.Vector3(), tangent = new T.Vector3();
  const flow = new T.Vector3(), tip = new T.Vector3(), side = new T.Vector3();
  for (let i = 0; i < strandCount; i++) {
    const y = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(1 - y * y);
    direction.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    root.set(direction.x * size[0], direction.y * size[1], direction.z * size[2]);
    normal.set(direction.x / size[0], direction.y / size[1], direction.z / size[2]).normalize();
    flow.set(.85, -.24, .05).addScaledVector(normal, -normal.x * .85 + normal.y * .24 - normal.z * .05).normalize();
    const length = .017 + random() * .027;
    tip.copy(root).addScaledVector(normal, length * .48).addScaledVector(flow, length * .8);
    tangent.crossVectors(normal, flow).normalize();
    side.copy(tangent).multiplyScalar(.0024 + random() * .0027);
    root.addScaledVector(normal, .001);
    const left = root.clone().sub(side), right = root.clone().add(side);
    positions.push(left.x,left.y,left.z,right.x,right.y,right.z,tip.x,tip.y,tip.z);
    furColor(direction, pattern, color).lerp(warmIvory, random() * .19);
    for (let vertex = 0; vertex < 3; vertex++) furColors.push(color.r,color.g,color.b);
  }
  const strands = new T.BufferGeometry();
  strands.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  strands.setAttribute('color', new T.Float32BufferAttribute(furColors,3));
  strands.computeVertexNormals();
  mesh(part,strands,strandMaterial,0,0,0,false);
  return part;
}

function restingEar(parent, x, y, z, length, roll, turn, seed) {
  const ear = group(parent, 'Relaxed caramel ear', x, y, z, turn);
  ear.rotation.z = roll;
  furryOval(ear,'Soft ear rim',[0,length * .43,0],[.126,length * .51,.055],'ear',800,seed);
  const lining = ball(ear,innerEar,0,length * .46,.047,.080,length * .39,.012,false);
  lining.rotation.x = -.08;
  return ear;
}

export function buildSleepingRabbit(scene) {
  const rabbit = group(scene,'Sleeping cream-and-caramel pet rabbit',2.32,.055,2.06,-.12);
  rabbit.scale.setScalar(1.05);
  const breathing = group(rabbit,'Breathing chest and abdomen');
  furryOval(breathing,'White flank with caramel saddle',[.22,.405,-.025],[.75,.385,.414],'body',9200,401);
  furryOval(breathing,'Relaxed hind haunch',[.68,.335,-.015],[.405,.304,.365],'haunch',2800,402);
  furryOval(rabbit,'Cotton tail',[.977,.255,-.21],[.175,.166,.179],'white',1100,403);
  furryOval(rabbit,'Far hind foot',[.72,.102,-.22],[.30,.089,.13],'white',650,404).rotation.y = -.18;
  furryOval(rabbit,'Outstretched hind foot',[.91,.118,.34],[.335,.105,.155],'white',900,405).rotation.y = -.27;
  furryOval(rabbit,'Lower forepaw',[-.57,.075,.29],[.24,.062,.115],'white',600,406).rotation.y = -.26;
  furryOval(rabbit,'Upper forepaw',[-.30,.125,.39],[.245,.082,.121],'white',650,407).rotation.y = .21;

  const head = group(rabbit,'Resting head',-.66,.283,.155);
  head.rotation.set(-.09,-.28,.15);
  furryOval(head,'Round sleeping face',[0,0,0],[.338,.271,.278],'head',3700,408);
  furryOval(head,'White cheek',[-.154,-.084,.165],[.20,.152,.136],'white',1100,409);
  furryOval(head,'Soft muzzle',[-.267,-.077,.071],[.12,.102,.137],'white',600,410);
  ball(head,nosePink,-.356,-.048,.099,.040,.030,.031,false).rotation.z = -.25;
  line(head,eyelid,[[-.38,-.065,.095],[-.37,-.108,.10],[-.329,-.133,.119]],.005,14,5);
  line(head,eyelid,[[-.212,.044,.214],[-.165,.022,.257],[-.105,.019,.272],[-.054,.038,.269]],.009,20,6);
  line(head,eyelid,[[.186,.055,-.175],[.155,.036,-.207],[.110,.037,-.223]],.007,14,5);
  for (let i = 0; i < 3; i++) {
    const start = [-.27,-.077+i*.020,.183];
    line(head,whiskerMaterial,[start,[-.40,-.061+i*.024,.29],[-.56,-.09+i*.039,.34]],.0018,12,4);
  }
  restingEar(head,.033,.167,-.159,.70,-1.06,-.37,411);
  restingEar(head,.048,.141,.010,.77,-1.34,.12,412);
  for (const [x,z] of [[.99,.36],[-.39,.43]]) {
    for (const offset of [-.037,.037]) {
      line(rabbit,innerEar,[[x-.09,.165,z+offset],[x+.015,.163,z+offset],[x+.095,.14,z+offset]],.0032,10,4);
    }
  }
  contact(scene,rabbit.position.x,rabbit.position.z,2.84,1.50,.48);

  return time => {
    const breath = .5 - .5 * Math.cos(time * Math.PI * 2 / 3.65);
    // The feet and head rest on the rug while the upper flank expands.
    breathing.scale.set(1 + breath * .006,1 + breath * .031,1 + breath * .018);
  };
}
