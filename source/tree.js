import * as T from 'three';
import { seeded, paper } from './paint.js';
import { layout } from './architecture.js';
import { TAU, mats, paint, palette, hot, group, mesh, box, softBox, ball, rod, line, badge, contact, sprite, surface, rosette, batchStatic } from './studio.js';

const greens = ['#1d4635','#2b553b','#365d43','#42654a','#687849','#183b31','#314d37'].map(c=>new T.Color(c));
const berry = paint('#ae443e',palette.plaster);
const garnet = paint('#773541',palette.plaster);
const yellow = paint('#dcab5e',palette.plaster,{roughness:.71});
const bronze = paint('#b78255',palette.plaster);
const cream = paint('#ded0a7',palette.plaster);
const ribbon = paint('#b48853',palette.cloth,{side:T.DoubleSide,vertexColors:true});

function radiusAt(y) {
  const fraction=(y-.47)/8;
  return .22 + 2.42 * Math.pow(Math.max(0,1-fraction),1.18);
}

function firBranches(p,random) {
  const positions=[], colors=[];
  const hangPoints=[];
  const start=new T.Vector3(), tip=new T.Vector3(), v=new T.Vector3(), normal=new T.Vector3();
  const shade=new T.Color();
  function dab(center, direction, width, length, tone, variance) {
    const stride=direction.clone().multiplyScalar(length);
    const end=center.clone().add(stride);
    normal.set(-direction.z,(random()-.5)*.4,direction.x).normalize().multiplyScalar(width);
    const middle=center.clone().addScaledVector(stride,.52);
    const a=middle.clone().add(normal), b=middle.clone().sub(normal);
    const ridge=middle.clone();ridge.y+=width*.38;
    for(const point of [center,a,ridge,a,end,ridge,end,b,ridge,b,center,ridge]){
      positions.push(point.x,point.y,point.z);
      shade.copy(tone).multiplyScalar(variance*(point===ridge?1.16:(point===center?.78:1.02)));
      colors.push(shade.r,shade.g,shade.b);
    }
  }

  let tier=0;
  for(let base=.59;base<8.38;base+=.359){
    const radius=radiusAt(base);
    const count=Math.ceil(radius*6.8)+4;
    for(let n=0;n<count;n++){
      const a=n/count*TAU+tier*2.383+(random()-.5)*.36;
      const length=radius*(.80+random()*.28);
      const y=base+(random()-.5)*.275;
      const endY=y+(.03+random()*.13)*length;
      const dx=Math.cos(a), dz=Math.sin(a);
      for(let j=0;j<9;j++){
        const f=.18+j*.095;
        start.set(dx*length*f,y+(endY-y)*f-(1-f)*.07,dz*length*f);
        for(const side of [-1,1]) {
          const lateral=(.14+random()*.20)*length*(1-f*.58)+.037;
          const angle=a+side*(.56+random()*.65);
          tip.set(Math.cos(angle),-.16+random()*.45,Math.sin(angle)).normalize();
          const tone=greens[Math.floor(random()*greens.length)];
          dab(start,tip,(.08+random()*.055)*Math.sqrt(length),lateral*1.42,tone,.69+random()*.43);
          for(let k=0;k<6;k++){
            const cut=angle+(random()-.5)*1.8;
            v.set(Math.cos(cut),.05+random()*.49,Math.sin(cut)).normalize();
            const root=start.clone().addScaledVector(tip,lateral*(k+1)/7);
            root.y+=(random()-.64)*.10;
            dab(root,v,.014+random()*.032,(.07+random()*.12)*Math.sqrt(length)+.035,greens[Math.floor(random()*greens.length)],.73+random()*.68);
          }
        }
      }
      start.set(dx*length*.78,endY-.032,dz*length*.78);
      tip.set(dx,.18,dz).normalize();
      const tipLength=length*.26+.12;
      dab(start,tip,.09*Math.sqrt(length),tipLength,greens[tier%greens.length],.95);
      hangPoints.push({angle:a,root:start.clone(),tip:start.clone().addScaledVector(tip,tipLength*.86)});
    }
    tier++;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const normals=geometry.attributes.normal;
  for(let i=0;i<normals.count;i++){
    const sign=normals.getY(i)<0?-1:1;
    normals.setXYZ(i,normals.getX(i)*.59,sign*.63+normals.getY(i)*.37,normals.getZ(i)*.59);
  }
  const needles=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
  mesh(p,geometry,needles,0,0,0,false).name='Painted fir boughs';
  return hangPoints;
}

function strings(p,random) {
  const root=[];
  for(let i=0;i<=308;i++){
    const u=i/308;
    const a=u*TAU*10.7-.7, y=.71+u*7.59, rr=radiusAt(y)*.91;
    root.push([Math.cos(a)*rr,y,Math.sin(a)*rr]);
  }
  const lights=new T.InstancedMesh(new T.SphereGeometry(1,7,5),hot('#ffd395'),491);
  lights.name='Twinkling fairy lights';
  const bulb=new T.Object3D();
  const twinkleRandom=seeded(2871);
  const bulbColors=['#e9aa68','#fff2d1','#d9a15c','#ffd187'].map(c=>new T.Color(c));
  const bulbs=[];
  for(let i=0;i<lights.count;i++){
    const seed=i<309?root[i]:null;
    const y=seed?seed[1]+(random()-.48)*.32:.76+Math.pow(random(),1.17)*7.46;
    const a=random()*TAU, r=radiusAt(y)*(.69+random()*.37);
    const x=seed?seed[0]+(random()-.5)*.30:Math.cos(a)*r;
    const z=seed?seed[2]+(random()-.5)*.30:Math.sin(a)*r;
    bulb.position.set(x,y,z);bulb.scale.setScalar(.015+random()*.027);
    bulb.updateMatrix();lights.setMatrixAt(i,bulb.matrix);
    const tint=bulbColors[i%bulbColors.length].clone().multiplyScalar(.75+random()*.58);
    lights.setColorAt(i,tint);
    const halo=i%11===0?sprite(p,palette.glow,'#ffc070',x,y,z,.39,.37,0):null;
    bulbs.push({
      tint,
      halo,
      phase:twinkleRandom()*TAU,
      speed:2.05+twinkleRandom()*3.15,
      base:i%4===0?1.44:.31,
      peak:3.25+twinkleRandom()*2.56
    });
  }
  p.add(lights);
  lights.instanceColor.setUsage(T.DynamicDrawUsage);
  const animatedColor=new T.Color();
  return (time,daylight)=>{
    const gain=1-daylight*.24;
    for(let i=0;i<bulbs.length;i++){
      const {tint,halo,phase,speed,base,peak}=bulbs[i];
      const wave=.5+.5*Math.sin(time*speed+phase+.27*Math.sin(time*.73+phase));
      const glint=T.MathUtils.smoothstep(wave,.57,.98);
      const brightness=(base+.42*wave+peak*glint)*gain;
      lights.setColorAt(i,animatedColor.copy(tint).multiplyScalar(brightness));
      if(halo)halo.material.opacity=(.025+.055*wave+.56*glint)*gain;
    }
    lights.instanceColor.needsUpdate=true;
  };
}

function sash(p) {
  const vertices=[], indices=[], colors=[], uv=[];
  const count=330;
  const hem1=[],hem2=[];
  for(let i=0;i<=count;i++){
    const t=i/count, a=t*TAU*5.26+1.73;
    const y=.92+t*6.99-.115*Math.sin(t*TAU*17);
    const radius=radiusAt(y)*(.916+.063*Math.sin(t*TAU*17));
    const width=.052+(1-t)*.07;
    for(let j=0;j<3;j++){
      const cross=j-1, r=radius+Math.sin(t*TAU*13+cross*.51)*.056+cross*.033;
      const pos=[Math.cos(a+cross*.052)*r,y+cross*width,Math.sin(a+cross*.052)*r];
      vertices.push(...pos);uv.push(t*6,j/2);
      const value=(.71+.28*Math.cos(t*TAU*15+cross*.86))*(j===1?1:.87);
      colors.push(value,value,value);
      if(i%3===0&&j===0)hem1.push(pos);
      if(i%3===0&&j===2)hem2.push(pos);
    }
    if(i<count){const j=i*3;indices.push(j,j+3,j+1,j+3,j+4,j+1,j+1,j+4,j+2,j+4,j+5,j+2);}
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(indices);geom.computeVertexNormals();
  mesh(p,geom,ribbon,0,0,0,false);
  line(p,mats.paleGold,hem1,.011,284);line(p,bronze,hem2,.010,284);
}

function candyCane(p,x,y,z,s,yaw,roll) {
  const g=group(p,'Striped candy cane',x,y,z,yaw);g.scale.setScalar(s);g.rotation.z=roll;
  const path=[[0,-.30,0],[0,-.14,0],[0,0,0],[0,.14,0]];
  for(let i=0;i<14;i++){
    const a=Math.PI-i*Math.PI/13;
    path.push([.114+Math.cos(a)*.114,.19+Math.sin(a)*.114,0]);
  }
  const curve=new T.CatmullRomCurve3(path.map(t=>new T.Vector3(...t)));
  const geo=new T.TubeGeometry(curve,48,.041,9,false);
  geo.clearGroups();
  for(let k=0;k<48;k+=4)geo.addGroup(k*54,4*54,(k/4)%3===0?1:0);
  mesh(g,geo,[cream,berry],0,0,0,false);
  ball(g,cream,0,-.30,0,.040,.04,.04,false);
}

function ornaments(p,random) {
  for(let i=0;i<146;i++){
    const a=i*2.399+(random()-.5)*.39;
    const y=.91+Math.pow(random(),1.06)*7.08;
    const d=radiusAt(y)*(.82+random()*.18);
    const x=Math.cos(a)*d,z=Math.sin(a)*d;
    const size=(.077+random()*.077)*(1.13-y*.035);
    const material=[berry,yellow,garnet,bronze,cream][i%5];
    if(i%13===0){candyCane(p,x,y,z,.71+random()*.33,Math.PI*.5-a,(random()-.5)*.75);continue;}
    if(i%12===0) {
      const g=group(p,'Gilded hanging star',x,y,z,Math.PI*.5-a);
      g.rotation.z=random()*.5-.25;
      badge(g,yellow,0,0,0,size*1.63,5,.52);continue;
    }
    ball(p,material,x,y,z,size,size*(i%7===0?1.33:1),size,false);
    rod(p,mats.gold,x,y+size*.91,z,size*.31,.039,false);
    if(i%3===0) {
      const ring = rod(p,mats.paleGold,x,y-size*.12,z,size*1.006,.019,false);
      ring.rotation.z=Math.sin(a)*.2;
    }
  }
}

const frameStories = [
  { title: 'Family photograph', photoIndex: 0, height: 3.88, azimuth: -.34, tilt: -.065 },
  { title: 'Sailing photograph', photoIndex: 1, height: 3.12, azimuth: -.34 + TAU / 3, tilt: .075 },
  { title: 'Together photograph', photoIndex: 2, height: 4.66, azimuth: -.34 + 2 * TAU / 3, tilt: -.05 },
  { title: 'Family photograph', photoIndex: 0, height: 2.00, azimuth: -.70, tilt: .055 },
  { title: 'Sailing photograph', photoIndex: 1, height: 2.16, azimuth: .40, tilt: -.07 },
  { title: 'Together photograph', photoIndex: 2, height: 4.22, azimuth: .70, tilt: .06 },
  { title: 'Sailing photograph', photoIndex: 1, height: 5.65, azimuth: -.30, tilt: -.055 },
  { title: 'Together photograph', photoIndex: 2, height: 5.55, azimuth: 2.20, tilt: .05 },
  { title: 'Family photograph', photoIndex: 0, height: 2.18, azimuth: 4.08, tilt: -.06 }
];

function memoryFrame(parent, story, index, hangPoints, map) {
  const azimuth = story.azimuth;
  const radius = radiusAt(story.height - .50) + .13;
  const mount = group(parent, `Memory ornament ${index + 1}`, Math.sin(azimuth) * radius, story.height, Math.cos(azimuth) * radius, azimuth);
  const frame = group(mount, story.title);
  frame.rotation.set(-.07, 0, story.tilt);
  const border = .115;
  const height = story.photoIndex === 0 ? 1.10 : 1.22;
  const pictureHeight = height - .28;
  const pictureWidth = pictureHeight * map.image.width / map.image.height;
  const width = pictureWidth + .28;
  const wood = paint(story.photoIndex === 1 ? '#6c3d2f' : '#4f3029', palette.wood);
  const trim = story.photoIndex === 1 ? mats.paleGold : mats.gold;

  softBox(frame, wood, 0, 0, 0, width, height, .095, .032);
  softBox(frame, mats.mahogany, 0, 0, -.052, width - .19, height - .18, .026, .016, false);
  for (const side of [-1, 1]) {
    box(frame, mats.iron, side * (width / 2 - .093), 0, -.071, .085, .025, .016, false);
    ball(frame, trim, side * (width / 2 - .067), 0, -.081, .014, .014, .008, false);
  }
  box(frame, mats.paper, 0, 0, .056, width - .18, height - .18, .015, false);
  const photograph = mesh(frame, new T.PlaneGeometry(pictureWidth, pictureHeight), new T.MeshBasicMaterial({ map, toneMapped: false }), 0, 0, .067, false);
  photograph.name = story.title;
  softBox(frame, wood, 0, height / 2 - border / 2, .084, width - .035, border, .055, .015, false);
  softBox(frame, wood, 0, -height / 2 + border / 2, .084, width - .035, border, .055, .015, false);
  softBox(frame, wood, -width / 2 + border / 2, 0, .084, border, height - border * 2, .055, .015, false);
  softBox(frame, wood, width / 2 - border / 2, 0, .084, border, height - border * 2, .055, .015, false);
  box(frame, trim, 0, height / 2 - .132, .118, width - .17, .017, .018, false);
  box(frame, trim, 0, -height / 2 + .132, .118, width - .17, .017, .018, false);
  box(frame, trim, -width / 2 + .132, 0, .118, .017, height - .17, .018, false);
  box(frame, trim, width / 2 - .132, 0, .118, .017, height - .17, .018, false);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) rosette(frame, sx * (width / 2 - .105), sy * (height / 2 - .105), .135, .042);

  const glass = new T.MeshPhysicalMaterial({ color: 0xfff4dd, transparent: true, opacity: .075, roughness: .62, metalness: 0, depthWrite: false, side: T.DoubleSide });
  mesh(frame, new T.PlaneGeometry(width - border * 2.55, height - border * 2.6), glass, 0, -.005, .137, false);
  const ring = mesh(frame, new T.TorusGeometry(.068, .011, 7, 18), mats.gold, 0, height / 2 + .095, .075, false);
  ring.rotation.z = .14 * (story.photoIndex - 1);
  ball(frame, mats.red, -.075, height / 2 + .13, .078, .064, .044, .032, false).rotation.z = -.35;
  ball(frame, mats.red, .075, height / 2 + .13, .078, .064, .044, .032, false).rotation.z = .35;
  ball(frame, mats.gold, 0, height / 2 + .14, .095, .027, .027, .022, false);

  // Tie the hanger to the nearest actual fir tip above this frame.
  const branchAngle = Math.PI / 2 - azimuth;
  const hangHeight = story.height + height / 2 + .43;
  let anchor, best = Infinity;
  for (const branch of hangPoints) {
    const angularDistance = Math.atan2(Math.sin(branch.angle - branchAngle), Math.cos(branch.angle - branchAngle));
    const score = angularDistance ** 2 * 3 + (branch.tip.y - hangHeight) ** 2 * 2;
    if (score < best) {
      best = score;
      anchor = branch;
    }
  }
  mount.updateMatrix();
  frame.updateMatrix();
  const toMount = mount.matrix.clone().invert();
  const root = anchor.root.clone().applyMatrix4(toMount);
  const tip = anchor.tip.clone().applyMatrix4(toMount);
  const branchDirection = tip.clone().sub(root).normalize();
  const knot = tip.clone().addScaledVector(branchDirection,-.065);
  const hook = new T.Vector3(0, height / 2 + .15, .075).applyMatrix4(frame.matrix);
  line(mount, mats.mahogany, [root, root.clone().lerp(tip,.56), tip], .021, 10, 6);
  line(mount, trim, [hook, hook.clone().lerp(knot,.46).add(new T.Vector3(.015,-.028,.025)), knot], .016, 14, 6);
  const tie = mesh(mount, new T.TorusGeometry(.035,.009,6,14), trim, knot.x,knot.y,knot.z,false);
  tie.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),branchDirection);
}

function pinecone(parent, x, y, z, scale, yaw) {
  const cone = group(parent, 'Painted pinecone', x, y, z, yaw);
  const base = paint('#73523d', palette.wood);
  const scales = paint('#aa7a4d', palette.wood);
  ball(cone, base, 0, 0, 0, .12 * scale, .29 * scale, .12 * scale);
  for (let row = 0; row < 4; row++) {
    const rowY = -.12 * scale + row * .065 * scale;
    const count = 5 + row * 2;
    const rowRadius = (.035 + row * .018) * scale;
    for (let i = 0; i < count; i++) {
      const a = i * TAU / count + row * .43;
      const s = ball(cone, scales, Math.cos(a) * rowRadius, rowY, Math.sin(a) * rowRadius + .025 * scale, .045 * scale, .068 * scale, .024 * scale, false);
      s.rotation.z = Math.cos(a) * .22;
      s.rotation.y = a;
    }
  }
  return cone;
}

const giftPapers = [
  ['#a34e43',0],['#586e68',2],['#be9965',1],['#8c5945',2],['#503946',0],['#365c55',1],['#aa7966',0],['#6b4944',2]
].map(([color,pattern])=>paint('#eee3ce',paper(color,pattern)));

export function gift(p,x,z,w,h,d,yaw,order,y=0) {
  const g=group(p,'Wrapped present',x,y,z,yaw);
  const material=giftPapers[order%giftPapers.length], bow=[mats.gold,cream,mats.red][order%3];
  softBox(g,material,0,h*.5,0,w,h,d,.034);
  softBox(g,material,0,h*.87,0,w+.027,h*.20,d+.022,.024);
  const ribbonWidth=Math.min(w,d)*.14;
  box(g,bow,0,h+.021,0,ribbonWidth,.015,d+.035,false);
  box(g,bow,0,h+.023,0,w+.034,.015,ribbonWidth,false);
  for(const side of [-1,1]){
    box(g,bow,0,h*.5,side*(d*.5+.013),ribbonWidth,h,.019,false);
    box(g,bow,side*(w*.5+.013),h*.5,0,.020,h,ribbonWidth,false);
    line(g,bow,[[0,h+.031,0],[side*w*.215,h+.14,.055],[side*w*.235,h+.115,-.055],[side*w*.116,h+.046,-.025],[0,h+.036,0]],.024,21);
    line(g,bow,[[0,h+.05,0],[side*w*.094,h+.053,d*.15],[side*w*.23,h+.067,d*.24]],.015,13);
  }
  ball(g,bow,0,h+.062,0,.046,.045,.039,false);
  if(order%3===0) {
    const tag=box(g,mats.paper,w*.17,h+.051,d*.24,w*.20,.019,d*.14,false);tag.rotation.y=-.35;
  }
  return g;
}

export function buildTree(scene, framePhotos) {
  const p=group(scene,'Ceiling-high Christmas fir',...layout.tree);
  const random=seeded(1061);
  rod(p,mats.mahogany,0,1.16,0,.159,2.22);
  const hangPoints=firBranches(p,random);
  const shadowMaterial=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  const shadowTree=mesh(p,new T.ConeGeometry(2.06,7.28,15),shadowMaterial,0,4.13,0);
  shadowTree.name='Fir shadow silhouette';shadowTree.receiveShadow=false;
  sash(p);
  const updateLights=strings(p,random);
  ornaments(p,random);
  for(const [index,story] of frameStories.entries()) memoryFrame(p,story,index,hangPoints,framePhotos[story.photoIndex]);
  pinecone(p, 1.92, 4.42, 1.05, .78, .4);
  pinecone(p, -1.95, 3.23, 1.46, .68, -.4);
  pinecone(p, .52, 1.68, 2.28, .55, .2);
  const fairy=group(p,'Silver wand-and-wings tree ornament',-1.46,4.39,1.19,-.12);
  const silver=paint('#c7bc9c',palette.cloth);
  mesh(fairy,new T.ConeGeometry(.18,.234,11),silver,0,-.11,0,false);
  ball(fairy,mats.ivory,0,.103,.002,.057,.066,.053,false);
  ball(fairy,mats.gold,0,.149,-.014,.057,.039,.049,false);
  for(const side of [-1,1]){
    const wing=ball(fairy,silver,side*.096,-.01,-.053,.060,.121,.019,false);
    wing.rotation.z=-side*.58;
    line(fairy,mats.gold,[[0,.023,.006],[side*.073,.013,.008],[side*.142,.056,.028]],.013,8);
  }
  line(fairy,silver,[[.14,.056,.031],[.227,.159,.042]],.007,7);
  badge(fairy,mats.paleGold,.231,.165,.041,.042,5,.53,.011);
  line(fairy,mats.gold,[[0,.172,.002],[.026,.290,-.042],[.091,.350,-.094]],.006,11);
  const peak=group(p,'Radiant golden tree topper',0,8.64,.036,.035);
  badge(peak,mats.gold,0,0,-.049,.429,8,.455,.103);
  badge(peak,hot('#ffd081',3.8),0,0,.066,.345,8,.445,.033);
  badge(peak,hot('#ffe2ae',5.2),0,0,.116,.21,8,.42,.022);
  sprite(peak,palette.glow,'#ffac54',0,0,.16,1.31,1.35,.40);
  let index=0;
  const boxes=[
    [-2.24,.38,.98,.56,.71,.25],[-1.84,1.04,.72,.47,.62,-.2],[-1.24,.60,1.04,.62,.82,-.12],[-.38,1.13,.87,.34,.64,.22],
    [.27,1.22,.48,.45,.43,-.21],[1.03,.64,.96,.58,.59,.32],[1.77,1.26,.82,.46,.56,-.13],[2.42,.80,.66,.79,.56,.20],
    [-1.3,1.62,.63,.38,.52,.33],[-.73,1.82,.55,.39,.61,-.28],[.37,1.84,.91,.41,.63,-.10],[1.16,1.90,.68,.45,.53,.27],
    [2.24,1.43,.54,.37,.48,.44],[-2.6,-.10,.42,.41,.54,-.15],[-2.26,-.72,.82,.42,.51,-.22],[2.22,-.51,.78,.51,.64,.12],
    [.56,2.44,.67,.31,.43,.34],[-1.81,2.26,.50,.40,.49,-.27],[2.72,1.72,.42,.35,.45,.33]
  ];
  for(const args of boxes) gift(p,...args,index++);
  gift(p,-1.24,.60,.61,.32,.50,.18,index++,.62);
  gift(p,1.03,.64,.53,.36,.47,-.09,index++,.58);
  gift(p,-2.24,.38,.55,.32,.43,-.28,index++,.56);
  contact(scene,p.position.x,p.position.z,5.5,4.8,.62);
  batchStatic(p);
  return updateLights;
}
