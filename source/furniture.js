import * as T from 'three';
import { canvasMap, seeded } from './paint.js';
import { layout } from './architecture.js';
import { palette, mats, paint, hot, group, mesh, box, softBox, ball, rod, line, lathe, extrude, rosette, moulding, contact, sprite, surface, batchStatic, TAU } from './studio.js';

const hearthstone=paint('#524043',palette.plaster);
const ember = hot('#ff7326',2.6);
const charcoal=paint('#342326',palette.wood);
const fireBrick=paint('#a15738',palette.plaster);
const wax=paint('#ecceb2');
const flameCore=hot('#ffd38b',4.15);
const flameEdge=hot('#ef7430',3.0);
const garnet=paint('#803b42',palette.cloth);
const cord=paint('#b77950',palette.cloth);
const pianoWood=paint('#38262a',palette.wood);
const knob=paint('#211d22',palette.wood);

export function candle(parent,x,y,z,scale,flames) {
  const q=group(parent,'Brass candlestick',x,y,z);q.scale.setScalar(scale);
  lathe(q,mats.gold,0,.0,0,[[.008,0],[.21,0],[.226,.035],[.15,.08],[.08,.12],[.045,.21],[.068,.29],[.039,.37],[.052,.48],[.144,.51],[.15,.55],[.007,.55]]);
  const stick=.39;
  rod(q,wax,0,.54+stick*.5,0,.077,stick);
  ball(q,wax,.06,.803,.022,.023,.093,.022,false);
  rod(q,mats.ink,0,.944,0,.012,.041,false);
  const f=group(q,'Flickering candle flame',0,.98,0);
  ball(f,flameEdge,0,.065,0,.044,.093,.037,false);
  ball(f,flameCore,.003,.055,.028,.030,.068,.029,false);
  const haze=sprite(q,palette.glow,'#ff9b44',0,1.04,.047,.6,.76,.38);
  flames.push({flame:f,haze,phase:flames.length*2.199});
}

function clock(parent) {
  const p=group(parent,'Ormolu mantel clock',.04,2.96,.57);
  softBox(p,mats.mahogany,0,.082,0,.99,.16,.40,.046);
  softBox(p,mats.gold,0,.167,0,.89,.068,.33,.022);
  const s=new T.Shape();
  s.moveTo(-.42,.16);s.lineTo(.42,.16);s.bezierCurveTo(.24,.32,.37,.81,0,.94);
  s.bezierCurveTo(-.37,.81,-.24,.32,-.42,.16);s.closePath();
  extrude(p,mats.oak,s,0,0,-.16,.35,.026);
  const dial=canvasMap(256,256,(c,w,h)=>{
    c.fillStyle='#e8d7b3';c.fillRect(0,0,w,h);
    c.textBaseline='middle';c.textAlign='center';
    c.fillStyle='#352823';c.font='19px Georgia';
    const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
    for(let i=0;i<12;i++) {
      const a=i*TAU/12;
      c.fillText(roman[i],w*.5+Math.sin(a)*w*.353,h*.5-Math.cos(a)*h*.353);
    }
    c.strokeStyle='#442b22';c.lineCap='round';
    for(const [x,y,a] of [[83,86,7],[179,128,4]]){
      c.lineWidth=a;c.beginPath();c.moveTo(128,128);c.lineTo(x,y);c.stroke();
    }
    c.beginPath();c.arc(128,128,6,0,TAU);c.fill();
  });
  mesh(p,new T.CircleGeometry(.245,40),paint('#fff3d6',dial),0,.585,.219,false);
  mesh(p,new T.TorusGeometry(.255,.028,9,35),mats.gold,0,.585,.237);
  rosette(p,0,.893,.20,.09);
  for(const sign of [-1,1]) line(p,mats.gold,[[sign*.39,.19,.23],[sign*.24,.34,.24],[sign*.31,.48,.24],[sign*.26,.71,.22]],.019,26);
}

export function garland(parent,x,y,z,width,drop,seed) {
  const p=group(parent,'Evergreen garland',x,y,z);
  const r=seeded(seed), frame=new T.Object3D();
  const needles = paint('#435139',palette.plaster);
  const stem = new T.InstancedMesh(new T.SphereGeometry(1,7,4),needles,164);
  for(let i=0;i<164;i++) {
    const u=r(), a=(r()-.5)*1.68;
    frame.position.set((u-.5)*width,-Math.sin(Math.PI*u)*drop+(r()-.5)*.26,(r()-.38)*.29);
    frame.scale.set(.043+r()*.06,.12+r()*.15,.059+r()*.07);
    frame.rotation.set(a,a,a+(u-.5)*2.1);frame.updateMatrix();
    stem.setMatrixAt(i,frame.matrix);stem.setColorAt(i,new T.Color(['#b3b484','#88a18b','#c2bc83','#e7c383'][i%4]));
  }
  stem.castShadow=false;stem.receiveShadow=true;p.add(stem);
  const bulb=hot('#ffd18b',2.9);
  for(let i=0;i<34;i++){
    const t=(i+.4)/34;
    const bx=(t-.5)*width, by=-Math.sin(Math.PI*t)*drop+(r()-.5)*.17;
    if(i%3===0)ball(p,mats.red,bx,by-.12,.16,.06,.066,.055,false);
    ball(p,bulb,bx,by,.164,.019,.020,.018,false);
  }
  batchStatic(p);
}

function stocking(p,x,z,height,tone,angle) {
  const g=group(p,'Knitted stocking',x,height,z);
  g.rotation.z=angle;
  const shape=new T.Shape();
  shape.moveTo(-.15,.03);shape.lineTo(.15,.03);shape.lineTo(.15,-.37);
  shape.bezierCurveTo(.34,-.36,.36,-.61,.12,-.62);
  shape.bezierCurveTo(-.03,-.66,-.21,-.62,-.22,-.51);
  shape.lineTo(-.15,.03);shape.closePath();
  extrude(g,tone,shape,0,0,0,.09,.041);
  softBox(g,mats.cream,0,0,.065,.355,.127,.17,.035,false);
  for(let i=0;i<5;i++)box(g,mats.gold,-.135+i*.06,-.15,.128,.025,.027,.01,false).rotation.z=Math.PI/4;
  line(g,mats.gold,[[-.12,.03,.06],[-.21,.16,.005],[-.12,.22,-.13]],.016,12);
}

export function buildHearth(scene,flames) {
  const p=group(scene,'Carved mahogany fireplace',...layout.hearth);
  const backdrop=new T.Shape();
  backdrop.moveTo(-1.92,.10);backdrop.lineTo(1.92,.10);backdrop.lineTo(1.92,2.84);backdrop.lineTo(-1.92,2.84);backdrop.closePath();
  const opening=new T.Path();
  opening.moveTo(-1.15,.16);opening.lineTo(-1.15,1.26);opening.quadraticCurveTo(-1.1,1.97,0,1.98);
  opening.quadraticCurveTo(1.1,1.97,1.15,1.26);opening.lineTo(1.15,.16);opening.closePath();
  backdrop.holes.push(opening);
  extrude(p,mats.mahogany,backdrop,0,0,.16,.65,.025);
  softBox(p,hearthstone,0,.085,.93,4.07,.17,1.81,.046);
  softBox(p,mats.ink,0,1.12,.104,2.38,2.09,.12,.036);
  for(let j=0;j<7;j++)for(let i=0;i<8;i++) {
    const x=-1.01+i*.265-(j%2)*.08,y=.27+j*.241;
    box(p,j%3===0?mats.brick:fireBrick,x,y,.189,.246,.212,.05,false);
  }
  for(const side of [-1,1]){
    softBox(p,mats.cherry,side*1.52,1.48,.91,.35,2.35,.235,.049);
    moulding(p,side*1.52,1.45,1.057,.205,1.99,mats.mahogany,mats.gold);
    for(let i=-1;i<=1;i++)box(p,mats.mahogany,side*1.52+i*.067,1.41,1.091,.013,1.78,.019,false);
    softBox(p,mats.mahogany,side*1.52,.32,.94,.63,.25,.48,.039);
    softBox(p,mats.cherry,side*1.52,2.49,.95,.48,.25,.35,.048);
    rosette(p,side*1.52,2.49,1.154,.139);
  }
  const arc=[[-1.13,.16,1],[-1.13,1.18,1]];
  for(let i=0;i<=24;i++){const a=Math.PI-i*Math.PI/24;arc.push([1.123*Math.cos(a),1.28+.705*Math.sin(a),.944]);}
  arc.push([1.13,1.18,1],[1.13,.16,1]);
  line(p,mats.brick,arc,.108,68,9);
  line(p,mats.gold,arc.map(([x,y,z])=>[x*1.045,y+.025,z+.084]),.031,68);
  for(const [y,w,h,d,m] of [[2.76,3.91,.17,.98,mats.cherry],[2.89,4.14,.115,1.27,mats.mahogany],[2.954,4.2,.041,1.30,mats.cherry]]){
    box(p,m,0,y,.59,w,h,d);
  }
  moulding(p,0,2.32,.91,2.29,.33,mats.cherry,mats.gold);
  for(let i=-2;i<=2;i++)rosette(p,i*.36,2.34,.975,i===0?.15:.10);
  garland(p,0,2.77,1.24,3.99,.28,148);
  const tones=[garnet,mats.teal,mats.red,mats.wine];
  for(let i=0;i<4;i++)stocking(p,-1.52+i*1.01,1.32,2.60-Math.sin(i*Math.PI/3)*.19,tones[i],.1-i*.13);
  clock(p);
  candle(p,-1.55,2.98,.76,.73,flames);candle(p,-1.01,2.98,.68,.51,flames);
  candle(p,1.42,2.98,.78,.91,flames);candle(p,1.84,2.98,.66,.60,flames);

  const mantleArt=canvasMap(320,400,(c,w,h)=>{
    const g=c.createRadialGradient(158,173,15,160,220,220);
    g.addColorStop(0,'#d7b87d');g.addColorStop(.5,'#87815d');g.addColorStop(1,'#332b32');c.fillStyle=g;c.fillRect(0,0,w,h);
    const r=seeded(61);
    for(let i=0;i<644;i++){
      const x=r()*w,y=r()*h;
      c.fillStyle=i%3===0?'#d9bc8636':'#382d2b3d';
      c.save();c.translate(x,y);c.rotate(-.26+(r()-.5)*1.2);c.fillRect(0,0,5+r()*30,1+r()*6);c.restore();
    }
    const ridges=[[190,'#756956'],[249,'#605747'],[308,'#413941']];
    for(const [y,color] of ridges){
      c.beginPath();c.moveTo(0,y+27);
      for(let x=0;x<=w;x+=8)c.lineTo(x,y+Math.sin(x*.022+y)*32+(r()-.5)*21);
      c.lineTo(w,h);c.lineTo(0,h);c.fillStyle=color;c.fill();
    }
    for(let i=0;i<102;i++){
      const y=228+r()*171,x=r()*w,len=7+r()*56;
      c.fillStyle=i%3===0?'#a98c5d88':'#302e2b6c';c.fillRect(x,y,1.3,len);
    }
    c.fillStyle='#ada379';c.fillRect(161,249,39,34);
    c.fillStyle='#422e32';c.beginPath();c.moveTo(149,252);c.lineTo(180,220);c.lineTo(211,252);c.fill();
    c.fillStyle='#d7b876';c.fillRect(165,260,5,7);c.fillRect(189,260,5,7);
  });
  const portrait=group(p,'Winter landscape above mantel',0,4.75,.192);
  surface(portrait,paint('#dabd86',mantleArt),0,0,0,2.22,2.31);
  moulding(portrait,0,0,.03,2.34,2.45,mats.cherry,mats.gold);
  moulding(portrait,0,0,.019,2.55,2.64,mats.mahogany,mats.gold);
  for(const x of [-1.20,1.20])for(const y of [-1.23,1.23])rosette(portrait,x,y,.102,.135);

  for(let i=0;i<8;i++) {
    const x=-.96+i*.272;
    const bar=rod(p,mats.iron,x,.252,.87,.028,.19);bar.rotation.x=Math.PI/2-.34;
    ball(p,ember,x,.24,.75,.10,.033,.095,false);
  }
  for(const [x,y,z,length,r] of [[-.07,.33,.79,1.48,.12],[.10,.45,.71,1.48,-.17],[-.13,.51,.58,1.12,.24]]){
    const log=rod(p,charcoal,x,y,z,.139,length);log.rotation.z=Math.PI/2+r;
    for(const sign of [-1,1]){
      const cut=rod(p,mats.cherry,x+sign*length*.505,y+sign*length*.5*Math.sin(r),z,.11,.026,false);
      cut.rotation.z=log.rotation.z;
    }
  }
  batchStatic(p);
  return { hearth: p };
}

export function armchair(scene,placement) {
  const p=group(scene,'Burgundy wingback armchair',...placement);
  const wood=mats.mahogany;
  for(const x of [-.52,.52])for(const z of [-.43,.44]){
    lathe(p,wood,x,.01,z,[[.06,0],[.097,.045],[.073,.105],[.046,.20],[.09,.26],[.094,.32]]);
  }
  softBox(p,wood,0,.31,0,1.44,.18,1.20,.097);
  softBox(p,mats.wine,0,.52,0,1.44,.29,1.19,.12);
  softBox(p,garnet,0,.71,.09,1.15,.20,1.07,.096);
  const back=softBox(p,mats.wine,0,1.17,-.48,1.46,1.63,.35,.17);back.rotation.x=-.11;
  const head=ball(p,mats.wine,0,1.87,-.53,.70,.28,.202);head.rotation.x=-.11;
  const pillow=softBox(p,garnet,0,1.27,-.299,1.11,1.13,.22,.11);pillow.rotation.x=-.11;
  const seam=[[-.55,.78,-.206],[-.57,1.1,-.22],[-.58,1.57,-.29],[-.46,1.85,-.3],[0,1.93,-.33],[.46,1.85,-.3],[.58,1.57,-.29],[.57,1.1,-.22],[.55,.78,-.206]];
  line(p,cord,seam,.019,34);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++) {
    const x=(i-1.5)*.25+(j%2)*.06, y=.91+j*.235;
    ball(p,mats.wine,x,y,-.171-(y-.8)*.10,.043,.038,.019,false);
  }
  for(const side of [-1,1]){
    const x=side*.63;
    const wing=ball(p,mats.wine,x,1.43,-.39,.195,.52,.35);wing.rotation.x=.27;
    softBox(p,garnet,x,.86,.053,.279,.44,1.072,.122);
    ball(p,mats.wine,x,.917,.489,.169,.152,.186);
    ball(p,wood,x,.887,.579,.09,.096,.07);
    line(p,cord,[[x,.988,.537],[x+side*.11,.96,.39],[x+side*.135,1.015,-.03],[x+side*.083,1.14,-.37]],.017,21);
    for(let k=0;k<13;k++)ball(p,mats.gold,x+side*.131,.67,.49-k*.072,.017,.017,.017,false);
  }
  batchStatic(p);
  return p;
}

export function piano(scene,flames) {
  const p=group(scene,'Open-lid grand piano',...layout.piano);
  const plan=new T.Shape();
  plan.moveTo(-1.25,-.98);plan.lineTo(1.25,-.98);
  plan.bezierCurveTo(1.30,-.08,1.10,.22,1.07,.66);
  plan.bezierCurveTo(1.08,1.23,.65,2.18,.11,2.3);
  plan.bezierCurveTo(-.8,2.56,-1.04,1.91,-1.17,1.27);
  plan.bezierCurveTo(-1.24,.76,-1.25,-.3,-1.25,-.98);
  const casework=extrude(p,pianoWood,plan,0,1.31,0,.432,.04);
  casework.rotation.x=Math.PI/2;
  softBox(p,pianoWood,0,1.06,1.25,2.57,.22,.52,.064);
  for(let i=0;i<42;i++){
    const x=(i-20.5)*.0518;
    box(p,mats.ivory,x,1.184,1.38,.049,.039,.309,false);
    if(![2,6].includes(i%7) && i<41)box(p,knob,x+.026,1.212,1.325,.026,.047,.186,false);
  }
  for (const x of [-1.19,1.19]) softBox(p,pianoWood,x,1.195,1.370,.16,.18,.382,.046);
  for(const [x,z] of [[-1.0,.89],[1.0,.89],[-.27,-1.80]]) {
    lathe(p,pianoWood,x,.075,z,[[.056,0],[.065,.159],[.101,.465],[.084,.615],[.137,.76],[.14,1.01]]);
    rod(p,mats.gold,x,.108,z,.071,.101,false);
  }
  const lid=group(p,'Raised grand piano lid',1.23,1.345,0);
  lid.rotation.z=-.54;
  const top=extrude(lid,pianoWood,plan,-1.23,0,0,.079,.027);
  top.rotation.x=Math.PI/2;
  const curved=[];
  for (const v of plan.getPoints(19))curved.push([v.x-1.23,.029,-v.y]);
  line(lid,mats.cherry,curved,.014,97);
  line(p,mats.gold,[[-.8,1.266,-.2],[-.64,1.81,-.25],[-.56,2.19,-.27]],.028,14);
  const goldInside=extrude(p,mats.gold,plan,0,1.271,0,.02,0);
  goldInside.rotation.x=Math.PI/2;goldInside.scale.set(.94,.91,1);
  for(let i=0;i<25;i++){
    const x=-.85+i*.067;
    line(p,i%3===0?mats.oak:mats.paleGold,[[x,1.287,.48],[x*.82,1.287,-.48],[x*.26,1.287,-1.47]],.006,6,4);
  }
  const music=group(p,'Open sheet music',0,1.74,.78);
  music.rotation.x=-.27;
  softBox(music,pianoWood,0,.02,-.042,.87,.58,.08,.024);
  for(const sign of [-1,1]){
    const leaf=box(music,mats.paper,sign*.197,.025,.02,.39,.49,.029,false);leaf.rotation.y=sign*.11;
    for(let i=0;i<17;i++){
      const row=Math.floor(i/5),col=i%5;
      box(music,mats.oak,sign*.201,.177-row*.124-col*.011,.039,.284,.003,.002,false);
      ball(music,mats.mahogany,sign*.200+Math.sin(i*37)*.123,.177-row*.124-col*.011,.042,.010,.007,.005,false);
    }
  }
  const bench=group(p,'Velvet piano bench',0,0,2.14);
  softBox(bench,pianoWood,0,.48,0,1.22,.15,.65,.046);
  softBox(bench,mats.wine,0,.59,0,1.22,.14,.66,.075);
  for(const x of [-.49,.49])for(const z of [-.24,.24])lathe(bench,pianoWood,x,0,z,[[.035,0],[.071,.07],[.044,.21],[.075,.42],[.095,.46]]);
  candle(p,-1.14,1.32,.815,.67,flames);
  batchStatic(p);
  contact(scene,p.position.x,p.position.z,3.7,4.6,.6);
}
