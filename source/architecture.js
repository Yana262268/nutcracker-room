import * as T from 'three';
import { seeded } from './paint.js';
import { room, palette, mats, paint, group, box, softBox, ball, rod, surface, line, rosette, moulding, batchStatic, portrait } from './studio.js';

const wineShadow = paint('#502432',palette.cloth);
const velvet = paint('#832f3b',palette.cloth,{side:T.DoubleSide,vertexColors:true});
const archShadow = paint('#1c302c',palette.wood);
const paneBlue = new T.MeshBasicMaterial({color:0x7aa8ce,transparent:true,opacity:.08,depthWrite:false});
const floorPaint = paint('#eee1cd',palette.parquet);
const carpet = paint('#fff1d6',palette.rug);
const ceiling = paint('#776d59',palette.plaster);
const bookPaint = ['#764639','#4d645a','#70403c','#a17a4c','#36445c','#9f6448','#573845','#8a8050','#805849'].map(c=>paint(c,palette.wood));

export const layout = {
  windows: [-2.42,2.42],
  hearth: [-6.35,0,-7.56],
  library: [6.49,0,-7.60],
  tree: [.83,0,-2.39],
  piano: [6.24,0,-1.34,-.29],
  armchairs: [[-6.58,0,-.03,.43],[6.02,0,3.19,-.49]],
  rug: [-.15,.033,1.14],
  toyChest: [-6.2,0,3.12]
};

function archPoints(r, spring, y, z) {
  return [[-r,y,z],...Array.from({length:25},(_,i)=>{
    const a=Math.PI-i*Math.PI/24;
    return [Math.cos(a)*r,spring+Math.sin(a)*r,z];
  }),[r,y,z]];
}

function windowCloth(p, side, w, y) {
  const positions=[], uvs=[], indices=[], colors=[];
  const rows=40, columns=34;
  for(let j=0;j<=rows;j++) for(let i=0;i<=columns;i++){
    const v=j/rows,u=i/columns;
    const gather=Math.exp(-Math.pow((v-.61)/.127,2));
    const flare=.87-.48*gather+.09*v;
    const fold= Math.cos(u*Math.PI*12+.3*Math.sin(v*7))*.5+.5;
    const edge= .1+v*.68+.24*gather+Math.sin(v*Math.PI)*.09;
    const x=side*(w*(.47+edge*.49)+(u-.55)*flare*w*.48);
    const yy=y-v*5.62+Math.sin(u*Math.PI*6)*.065*v*v;
    const z=.31+fold*(.12+.14*(1-gather))+.06*v-.04*u;
    positions.push(x,yy,z);uvs.push(u*.9+.08,v);
    const shade=.48+fold*.49+.04*Math.sin(v*7+u*24);
    colors.push(shade,shade*.94,shade*.94);
    if(j<rows&&i<columns){
      const n=j*(columns+1)+i;
      indices.push(n,n+1,n+columns+1,n+1,n+columns+2,n+columns+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  const fabric=new T.Mesh(g,velvet);
  fabric.castShadow=true;fabric.receiveShadow=true;p.add(fabric);
  const edge=[];
  for(let j=0;j<=rows;j+=2){
    const i=(j*(columns+1))*3;
    edge.push([positions[i],positions[i+1],positions[i+2]+.012]);
  }
  line(p,mats.gold,edge,.014,48);
  const a=side*w*.92;
  line(p,mats.gold,[[a-side*.3,y-3.3,.54],[a-side*.1,y-3.51,.66],[a+side*.23,y-3.5,.64],[a+side*.40,y-3.3,.47]],.038,22);
  const tassel=side*(w*.91-.19);
  line(p,mats.paleGold,[[tassel,y-3.44,.66],[tassel-side*.08,y-3.7,.68],[tassel-side*.03,y-3.88,.68]],.022,13);
  ball(p,mats.gold,tassel-side*.03,y-3.94,.68,.079,.14,.073);
}

function pelmet(p,w,y) {
  const positions=[],uvs=[],indices=[],colors=[];
  for(let j=0;j<=7;j++) for(let i=0;i<=72;i++){
    const u=i/72,v=j/7,x=(u-.5)*w*2.49;
    const fold=.5+.5*Math.cos(u*Math.PI*34-v*2);
    const sag=.18+.49*Math.pow(Math.abs(Math.sin(Math.PI*2*u)),1.25)+.12*Math.sin(u*Math.PI);
    positions.push(x,y-v*sag,.53+.17*Math.sin(Math.PI*v*.78)+fold*.072);
    uvs.push(u,v);const shade=.55+.44*fold;colors.push(shade,shade,shade);
    if(i<72 && j<7){const n=j*73+i;indices.push(n,n+1,n+73,n+1,n+74,n+73);}
  }
  const g=new T.BufferGeometry();
  for(const [name,array,size] of [['position',positions,3],['uv',uvs,2],['color',colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(array,size));
  g.setIndex(indices);g.computeVertexNormals();
  const mesh=new T.Mesh(g,velvet);mesh.castShadow=true;p.add(mesh);
  const trim=[];
  for(let i=0;i<=72;i+=2){const a=(7*73+i)*3;trim.push([positions[a],positions[a+1],positions[a+2]+.009]);}
  line(p,mats.gold,trim,.021,69);
  for(const x of [-w,0,w]) rosette(p,x,y-.13,.64,.13);
  const pole=rod(p,mats.gold,0,y+.074,.49,.057,w*2.59);pole.rotation.z=Math.PI/2;
  for(const x of [-w*1.34,w*1.34]) ball(p,mats.paleGold,x,y+.074,.49,.115,.112,.104);
}

function archWindow(p,w,y0,spring) {
  const r=w*.5;
  const inner=archPoints(r,spring,y0,0);
  const shape=new T.Shape();
  inner.forEach((point,i)=>i ? shape.lineTo(point[0],point[1]) : shape.moveTo(point[0],point[1]));
  shape.closePath();
  const frame=archPoints(r+.118,spring,y0,.144);
  line(p,mats.panelDark,frame,.13,78,8);
  line(p,mats.cornice,archPoints(r+.095,spring,y0,.215),.065,78,8);
  line(p,mats.gold,archPoints(r-.01,spring,y0,.244),.024,78,6);
  line(p,mats.gold,archPoints(r+.174,spring,y0,.194),.022,78,6);
  const glass=new T.Mesh(new T.ShapeGeometry(shape),paneBlue);
  glass.position.z=.107;p.add(glass);
  for (const x of [-r*.50,0,r*.50]) {
    const top=spring+Math.sqrt(r*r-x*x);
    box(p,archShadow,x,(y0+top)*.5,.153,x===0?.102:.063,top-y0,.10,false);
    box(p,mats.cornice,x,(y0+top)*.5,.209,.021,top-y0,.014,false);
  }
  for (const y of [y0+.86,y0+1.75,y0+2.62,spring]){
    box(p,archShadow,0,y,.161,w+.02,.078,.12,false);
    box(p,mats.cornice,0,y+.023,.230,w-.012,.013,.018,false);
  }
  box(p,mats.panelDark,0,y0-.09,.203,w+.5,.18,.52);
  box(p,mats.cornice,0,y0-.018,.238,w+.58,.053,.54,false);
  const height=spring+r+.27;
  for(const side of [-1,1])windowCloth(p,side,r,height);
  pelmet(p,r,height+.052);
  return {w,y0,spring};
}

function wall(p,length,openings) {
  const {height}=room;
  const left=-length/2,right=length/2;
  const y0=1.48, spring=5.57;
  const outline=new T.Shape();
  outline.moveTo(left,0);outline.lineTo(right,0);outline.lineTo(right,height);outline.lineTo(left,height);outline.closePath();
  for(const {x,w} of openings) {
    const hole=new T.Path();
    archPoints(w/2,spring,y0,0).forEach(([xx,yy],i)=>i?hole.lineTo(x+xx,yy):hole.moveTo(x+xx,yy));
    hole.closePath();outline.holes.push(hole);
  }
  const wallGeo=new T.ShapeGeometry(outline,32);
  const uv=wallGeo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+length/2)/5.02,uv.getY(i)/height);
  const damask=mats.damask.clone();
  palette.damask.wrapS=T.RepeatWrapping;
  const fill=new T.Mesh(wallGeo,damask);
  fill.receiveShadow=true;p.add(fill);
  const shellMaterial=mats.wall.clone();shellMaterial.side=T.BackSide;
  const shell=new T.Mesh(wallGeo,shellMaterial);shell.position.z=-.115;p.add(shell);
  for(const {x,w} of openings){
    const window=group(p,'Arched sash and velvet',x,0,0);
    archWindow(window,w,y0,spring);
  }
  for(const [y,h,d,m] of [[.10,.2,.22,mats.panelDark],[.26,.085,.15,mats.cornice],[.31,.045,.16,mats.gold],[1.27,.11,.21,mats.panelDark],[1.37,.045,.24,mats.cornice],[7.72,.095,.16,mats.panelDark],[7.81,.035,.20,mats.gold],[8.95,.22,.23,mats.panelDark],[9.09,.108,.36,mats.cornice],[9.19,.11,.50,mats.gold],[9.30,.14,.66,mats.cornice],[9.40,.15,.78,mats.panelDark]]){
    box(p,m,0,y,d*.4,length,h,d,false);
  }
  const n=Math.round(length/1.42);
  for(let i=0;i<n;i++){
    const width=length/n,x=left+(i+.5)*width;
    box(p,mats.panelDark,x,.78,.035,width-.025,.92,.10,false);
    box(p,mats.panel,x,.78,.094,width-.27,.65,.06,false);
    moulding(p,x,.78,.126,width-.17,.79,mats.panel,mats.cornice);
  }
  const posts=[left+.17,right-.17, ...openings.flatMap(({x,w})=>[x-w*.78,x+w*.78])];
  for(const x of posts){
    box(p,mats.panelDark,x,4.66,.06,.18,6.62,.18,false);
    box(p,mats.cornice,x-.066,4.66,.16,.026,6.5,.03,false);
    box(p,mats.gold,x+.066,4.66,.16,.014,6.5,.02,false);
    for(const y of [1.59,7.61]) {
      softBox(p,mats.panel,x,y,.16,.31,.22,.20,.035,false);
      rosette(p,x,y,.27,.088);
    }
  }
  const panelWidth=1.58;
  for(let x=left+1.15;x<right-.72;x+=1.89) {
    if(openings.some(o=>Math.abs(x-o.x) < o.w*.79+panelWidth*.60)) continue;
    moulding(p,x,4.52,.053,panelWidth,5.59,mats.panel,mats.cornice);
    box(p,mats.panel,x,1.68,.072,panelWidth-.36,.036,.055,false);
    for(const s of [-1,1]) {
      rosette(p,x+s*(panelWidth*.5-.098),7.19,.104,.085);
      rosette(p,x+s*(panelWidth*.5-.098),1.86,.104,.078);
    }
  }
  for(let x=left+.34;x<right-.1;x+=.34) {
    box(p,mats.cornice,x,8.88,.15,.093,.17,.093,false);
    if(Math.round((x-left)/.34)%5===0)rosette(p,x,8.31,.055,.171);
  }
}

export function buildEnvelope(scene) {
  const envelope=group(scene,'Single-storey drawing room');
  const floor=box(envelope,floorPaint,0,-.088,room.middle,room.width,.174,room.depth,false);
  // Box UVs on the upper face run along the whole room.
  floor.name='Hand-brushed parquet planks';
  const walls=[
    group(envelope,'North wall',0,0,room.back),
    group(envelope,'West wall',-room.side,0,room.middle, Math.PI/2),
    group(envelope,'East wall',room.side,0,room.middle,-Math.PI/2),
    group(envelope,'South wall',0,0,room.front,Math.PI)
  ];
  wall(walls[0],room.width,layout.windows.map(x=>({x,w:3.28})));
  wall(walls[1],room.depth,[{x:4.3,w:3.23}]);
  wall(walls[2],room.depth,[{x:-4.3,w:3.23}]);
  wall(walls[3],room.width,[]);
  const westArt = group(walls[1],'Framed winter studies',-2.93,4.18,.124);
  for(const [i,x] of [-1.11,1.07].entries()){
    surface(westArt,paint('#efe0ba',portrait(i)),x,.04,.012,1.23,1.64);
    moulding(westArt,x,.04,.025,1.32,1.74,mats.cherry,mats.gold);
    moulding(westArt,x,.04,.016,1.48,1.89,mats.mahogany,mats.cornice);
  }
  const roof=group(envelope,'Closed coffered plaster ceiling',0,room.height,room.middle);
  const lid=surface(roof,ceiling,0,0,0,room.width,room.depth);lid.rotation.x=Math.PI/2;
  box(roof,mats.panelDark,0,.115,0,room.width,.12,room.depth,false).material=mats.panelDark;
  for(const [w,d,y] of [[18.25,18.05,-.068],[17.89,17.71,-.092],[16.91,16.76,-.04],[16.57,16.42,-.049],[11.0,8.15,-.043],[10.68,7.83,-.07]]){
    for(const s of [-1,1]){
      box(roof,mats.cornice,0,y,s*d/2,w,.09,.072,false);
      box(roof,mats.cornice,s*w/2,y,0,.072,.09,d,false);
    }
  }
  for(const z of [-5.74,5.74]) for(const x of [-7.48,0,7.48]){
    const deco=group(roof,'Plaster ceiling ornament',x,-.11,z);deco.rotation.x=Math.PI/2;
    rosette(deco,0,0,0,.38);
  }
  for (const w of walls) batchStatic(w);
  batchStatic(roof);
  const rug=surface(envelope,carpet,...layout.rug,12.4,10.25);rug.rotation.x=-Math.PI/2;rug.name='Woven oriental carpet';
  const fringe=group(envelope,'Worn fringe');
  const random=seeded(413);
  for(const sign of [-1,1]) for(let i=0;i<189;i++){
    const x=-6.26+i*.065+(random()-.5)*.015;
    const len=.067+random()*.11;
    box(fringe,mats.cornice,x,.035,1.14+sign*(5.13+len/2),.017,.013,len,false).rotation.y=(random()-.5)*.44;
  }
  batchStatic(fringe);
  return {walls};
}

export function buildLibrary(scene) {
  const p=group(scene,'Glazed mahogany bookcase',...layout.library);
  box(p,mats.ink,0,3.36,.23,3.64,6.53,.48);
  box(p,mats.mahogany,0,.39,.49,3.86,.69,.79);
  box(p,mats.cherry,0,.75,.53,3.86,.095,.81);
  for(const x of [-1.78,0,1.78]){
    box(p,mats.mahogany,x,3.61,.57,.14,5.85,.45);
    box(p,mats.cherry,x,3.61,.81,.041,5.60,.024,false);
    for(const s of [-1,1]) box(p,mats.gold,x+s*.06,3.62,.801,.011,5.57,.02,false);
  }
  for(const [y,w,h,d] of [[6.51,3.91,.19,.77],[6.66,4.03,.12,.86],[6.79,3.74,.18,.72]]){
    box(p,mats.mahogany,0,y,.49,w,h,d);
    box(p,mats.cherry,0,y+h*.46,.54,w+.05,.045,d+.045,false);
  }
  for(const x of [-1.27,0,1.27]) rosette(p,x,6.49,.91,.14);
  const random=seeded(328);
  for(let row=0;row<7;row++){
    const ledge=.93+row*.80;
    box(p,mats.oak,0,ledge,.50,3.6,.10,.66);
    box(p,mats.cherry,0,ledge-.013,.844,3.53,.032,.047,false);
    for(let side=0;side<2;side++) {
      let x=-1.67+side*1.74, i=0;
      while(x<-0.16+side*1.74) {
        const w=.075+random()*.105,h=.25+random()*.34,z=.64+random()*.13;
        const volume=bookPaint[Math.floor(random()*bookPaint.length)];
        const bk=group(p,'Cloth-bound volume',x+w*.5,ledge+.054,z);
        bk.rotation.z=i%6===4?(random()-.5)*.17:0;
        box(bk,volume,0,h*.5,0,w,h,.27,false);
        for(const yy of [h*.15,h*.22,h*.76,h*.90]) box(bk,mats.gold,0,yy,.139,w*.81,.011,.01,false);
        if(i%3===0)box(bk,mats.paleGold,0,h*.62,.14,w*.52,.027,.01,false);
        x+=w+.014+random()*.019;i++;
      }
    }
  }
  for(const x of [-.88,.88]) {
    moulding(p,x,.39,.904,1.58,.49,mats.cherry,mats.gold);
    ball(p,mats.gold,x*.67,.45,.95,.039,.036,.034,false);
  }
  batchStatic(p);
}
