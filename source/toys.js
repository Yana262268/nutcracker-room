import * as T from 'three';
import { layout } from './architecture.js';
import { TAU,palette,mats,paint,hot,group,mesh,box,softBox,ball,rod,strut,line,lathe,extrude,contact,badge,batchStatic } from './studio.js';
import { gift } from './tree.js';
import { candle } from './furniture.js';
import { seeded } from './paint.js';

const maple=paint('#b88d66',palette.wood);
const hatWood=paint('#45342e',palette.wood);
const redWood=paint('#783937',palette.wood);
const warmWood=paint('#966041',palette.wood);
const muzzle=paint('#e4ba87',palette.cloth);
const bearFur=paint('#a97554',palette.cloth);
const lionFur=paint('#c89760',palette.cloth);
const maneFur=paint('#90553b',palette.cloth);
const snow=paint('#e3dac9',palette.cloth);
const eye=paint('#2b2025');
const black=paint('#211d25',palette.cloth);
const biscuit=paint('#ae6943');
const sugar=paint('#f3d5a9');
const mouseFur=paint('#8a7b79',palette.cloth);
const pink=paint('#b47772',palette.cloth);
const scarf=paint('#853a45',palette.cloth);
const glass=new T.MeshPhysicalMaterial({color:0xa9cee0,transparent:true,opacity:.18,depthWrite:false,roughness:.48,metalness:.0});
const iris=paint('#567f9d');
const white=paint('#e8dfcd');

function nutcracker(scene) {
  const g=group(scene,'NC • film-inspired jointed wooden nutcracker',-2.06,0,1.06,.105);
  softBox(g,hatWood,0,.039,0,.83,.077,.54,.032);
  softBox(g,redWood,0,.089,0,.73,.036,.48,.012);
  for(const side of [-1,1]){
    softBox(g,hatWood,side*.128,.146,.052,.222,.118,.322,.026);
    softBox(g,hatWood,side*.128,.255,-.028,.169,.23,.184,.025);
    strut(g,maple,[side*.128,.326,-.019],[side*.134,.718,-.020],.063);
    rod(g,maple,side*.134,.385,-.020,.070,.074);
    rod(g,maple,side*.134,.607,-.020,.067,.066);
  }
  lathe(g,redWood,0,0,0,[[.15,.70],[.21,.75],[.205,.86],[.253,.91],[.267,1.19],[.245,1.35],[.19,1.418],[.104,1.435]]);
  softBox(g,hatWood,0,.939,0,.506,.085,.419,.035);
  for(const y of [1.023,1.146,1.27])ball(g,mats.ivory,.064,y,.254,.048,.05,.019,false);
  rod(g,hatWood,0,1.462,0,.117,.082);
  for(const side of [-1,1]){
    const elbow=[side*.422,1.027,.011],hand=[side*.458,.770,.128];
    ball(g,redWood,side*.264,1.32,.007,.101,.088,.088);
    strut(g,redWood,[side*.277,1.31,.006],elbow,.072);
    ball(g,hatWood,...elbow,.075,.071,.073);
    strut(g,warmWood,elbow,hand,.062);
    softBox(g,maple,...hand,.126,.137,.094,.036);
    ball(g,hatWood,side*.475,.752,.177,.041,.026,.012,false);
  }
  ball(g,maple,0,1.727,0,.306,.262,.238);
  ball(g,maple,0,1.577,.019,.281,.114,.218);
  for(const side of [-1,1]){
    ball(g,maple,side*.311,1.69,.002,.102,.082,.051);
    ball(g,hatWood,side*.119,1.775,.200,.088,.090,.050);
    ball(g,white,side*.119,1.779,.220,.074,.077,.044);
    ball(g,iris,side*.115+.009,1.777,.262,.030,.032,.013,false);
    ball(g,black,side*.115+.009,1.777,.275,.015,.016,.006,false);
    ball(g,white,side*.115+.021,1.79,.281,.006,.007,.003,false);
  }
  const nose=new T.Shape();nose.moveTo(-.043,0);nose.lineTo(.05,0);nose.lineTo(.003,.101);nose.closePath();
  extrude(g,maple,nose,0,1.660,.226,.047,.007);
  line(g,hatWood,[[-.246,1.585,.144],[-.162,1.584,.205],[0,1.591,.241],[.162,1.584,.205],[.246,1.585,.144]],.019,29);
  for(let n=0;n<12;n++) {
    const x=(n-5.5)*.032;
    box(g,mats.ivory,x,1.589-Math.pow(x,2)*.21,.246-Math.pow(x,2)*1.39,.018,.007,.008,false);
  }
  const hat=new T.Shape();
  hat.moveTo(-.485,.008);hat.bezierCurveTo(-.48,.112,-.38,.131,-.295,.204);
  hat.bezierCurveTo(-.20,.297,-.12,.413,.006,.415);
  hat.bezierCurveTo(.165,.414,.235,.275,.317,.194);hat.bezierCurveTo(.389,.121,.48,.094,.49,.008);
  hat.quadraticCurveTo(.37,-.044,.21,-.017);hat.quadraticCurveTo(-.15,.012,-.485,.008);hat.closePath();
  extrude(g,hatWood,hat,0,1.931,-.110,.274,.041);
  line(g,mats.gold,hat.getPoints(21).map(v=>[v.x,1.931+v.y,.181]),.021,104);
  for(let i=0;i<5;i++){
    const a=i*TAU/5;
    ball(g,mats.red,-.173+Math.sin(a)*.048,2.172+Math.cos(a)*.048,.201,.035,.044,.023).rotation.z=-a;
  }
  ball(g,mats.paleGold,-.173,2.172,.226,.025,.028,.016);
  contact(scene,-2.06,1.06,1.27,.94,.59);
  batchStatic(g);
}

function softToy(chair,lion) {
  const g=group(chair,lion?'Plush lion':'Teddy bear',.015,.803,.10,lion?-.13:.14);
  const f=lion?lionFur:bearFur;
  ball(g,f,0,.285,0,.282,.325,.226);
  ball(g,muzzle,0,.24,.186,.17,.212,.067,false);
  for(const side of [-1,1]){
    ball(g,f,side*.272,.309,.02,.118,.23,.116).rotation.z=side*.55;
    ball(g,f,side*.168,.093,.196,.136,.12,.177);
    ball(g,muzzle,side*.168,.103,.332,.093,.083,.034,false);
  }
  if(lion) {
    for(let i=0;i<19;i++) {
      const a=i*TAU/19;
      const r=.277+.016*Math.sin(i*1.7);
      ball(g,maneFur,Math.sin(a)*r,.674+Math.cos(a)*r,.015,.107,.132,.156,false).rotation.z=-a;
    }
    line(g,maneFur,[[.18,.30,-.10],[.34,.22,-.23],[.49,.32,-.30],[.49,.58,-.27]],.035,26);
    ball(g,maneFur,.49,.58,-.264,.078,.11,.071).rotation.z=.18;
  }
  ball(g,f,0,.688,.038,.267,.25,.220);
  for(const side of [-1,1]){
    ball(g,f,side*.20,.863,.017,.105,.109,.066);
    ball(g,muzzle,side*.20,.865,.073,.060,.070,.025,false);
    ball(g,eye,side*.094,.720,.240,.029,.036,.019,false);
    ball(g,white,side*.091-.008,.732,.258,.008,.008,.003,false);
  }
  ball(g,muzzle,0,.628,.222,.139,.101,.081,false);
  ball(g,eye,0,.658,.293,.038,.029,.018,false);
  line(g,eye,[[-.06,.608,.287],[-.032,.59,.293],[0,.608,.304],[.032,.591,.293],[.06,.609,.287]],.0065,17);
  if(!lion){
    for(const side of [-1,1])ball(g,mats.red,side*.067,.48,.241,.084,.042,.031,false).rotation.z=side*.29;
    ball(g,mats.gold,0,.48,.272,.027,.026,.014,false);
  }
  batchStatic(g);
}

function snowman(scene) {
  const g=group(scene,'Snowman doll in a knitted scarf',-3.62,0,-.47,.12);
  for(const [y,s] of [[.29,.29],[.66,.22],[.94,.193]]) ball(g,snow,0,y,0,s,s*.95,s);
  for(const [y,z] of [[.39,.265],[.58,.202],[.70,.212]])ball(g,eye,0,y,z,.029,.031,.017,false);
  for(const x of [-.075,.075]) ball(g,eye,x,1.003,.174,.023,.029,.016,false);
  const nose=new T.ConeGeometry(.049,.19,10);
  const n=mesh(g,nose,paint('#cb7d45'),.009,.955,.253);n.rotation.x=Math.PI*.42;n.rotation.z=-.23;
  rod(g,scarf,0,.81,0,.195,.105);
  const tail=softBox(g,scarf,.125,.665,.19,.115,.312,.05,.019);tail.rotation.z=.30;
  for(let i=0;i<4;i++)line(g,mats.red,[[.11+i*.024,.530,.209],[.125+i*.024,.477,.223]],.008,3);
  rod(g,mats.ink,0,1.098,0,.249,.052);
  rod(g,mats.ink,-.02,1.222,0,.158,.233);
  rod(g,scarf,-.015,1.136,0,.166,.041);
  for(const s of [-1,1])line(g,hatWood,[[s*.15,.67,0],[s*.32,.76,-.013],[s*.46,.84,.015]],.024,14);
  contact(scene,-3.62,-.47,1.0,.77,.48);
}

function rockingHorse(scene) {
  const g=group(scene,'Carved dapple rocking horse',-3.46,0,3.12,.42);
  const horse=paint('#c6a278',palette.wood);
  const ash=paint('#86573c',palette.wood);
  const motif=paint('#737754',palette.wood);
  for(const side of [-1,1]){
    const rocker=[];
    for(let i=0;i<=16;i++){
      const x=-.96+i*.12;
      rocker.push([x,.066+.245*Math.pow(x,2),side*.31]);
    }
    line(g,redWood,rocker,.058,27);
    line(g,mats.gold,rocker.map(([x,y,z])=>[x,y+.02,z+side*.046]),.011,28);
    for(const x of [-.56,.54])box(g,ash,x,.181,side*.31,.126,.19,.12);
  }
  for(const x of [-.57,.54])strut(g,ash,[x,.15,-.36],[x,.15,.36],.045);
  ball(g,horse,-.073,.91,0,.62,.269,.26);
  const neck=ball(g,horse,.414,1.156,0,.193,.428,.184);neck.rotation.z=-.45;
  const head=ball(g,horse,.622,1.423,0,.196,.238,.148);head.rotation.z=.37;
  ball(g,muzzle,.734,1.330,0,.174,.128,.138).rotation.z=.41;
  for(const side of [-1,1]){
    ball(g,ash,.55,1.622,side*.101,.045,.133,.050).rotation.z=-.33;
    ball(g,eye,.671,1.477,side*.130,.030,.035,.015,false);
    line(g,redWood,[[.738,1.33,side*.14],[.682,1.51,side*.128],[.565,1.582,side*.105]],.018,16);
    line(g,redWood,[[.729,1.36,side*.135],[.46,1.138,side*.23],[.14,1.138,side*.21],[-.10,1.17,side*.15]],.021,25);
    const hooves=[
      [[-.48,.83,side*.126],[-.61,.58,side*.215],[-.56,.231,side*.29]],
      [[.342,.86,side*.145],[.53,.62,side*.225],[.54,.248,side*.29]]
    ];
    for(const [a,b,c] of hooves){
      strut(g,horse,a,b,.100);strut(g,horse,b,c,.07);
      ball(g,ash,c[0],c[1],c[2],.095,.058,.075);
    }
    for(let i=0;i<10;i++){
      const x=-.49+(i%5)*.153,y=.88+Math.floor(i/5)*.132;
      ball(g,motif,x,y,side*(.243-Math.pow(x+.05,2)*.16),.035+(i%3)*.014,.023,.014,false);
    }
  }
  ball(g,redWood,-.132,1.136,0,.28,.085,.256);
  for(let i=0;i<10;i++){
    const u=i/9;
    ball(g,ash,.283+u*.20,1.088+u*.513,0,.099,.113,.171).rotation.z=-.43;
  }
  line(g,ash,[[-.60,1.02,0],[-.78,.99,0],[-.90,.80,0],[-.96,.59,.10],[-1.09,.49,.14]],.071,30);
  contact(scene,-3.46,3.12,2.64,1.49,.58);
  batchStatic(g);
}

function gingerbread(parent,x,y,z,yaw,scale) {
  const g=group(parent,'Iced gingerbread man',x,y,z,yaw);
  g.scale.setScalar(scale);
  ball(g,biscuit,0,.148,0,.116,.153,.057);
  ball(g,biscuit,0,.322,0,.113,.103,.051);
  for(const side of [-1,1]){
    const a=ball(g,biscuit,side*.133,.209,0,.108,.049,.054);a.rotation.z=side*.22;
    const b=ball(g,biscuit,side*.069,.034,0,.059,.106,.055);b.rotation.z=side*.40;
    ball(g,sugar,side*.037,.337,.048,.017,.017,.013,false);
    line(g,sugar,[[side*.165,.166,.041],[side*.176,.189,.061],[side*.175,.211,.054]],.010,7);
    line(g,sugar,[[side*.058,-.004,.045],[side*.107,-.006,.05]],.009,3);
  }
  line(g,sugar,[[-.048,.298,.043],[0,.277,.055],[.048,.301,.043]],.011,8);
  ball(g,mats.red,0,.191,.053,.018,.018,.012,false);
  ball(g,mats.teal,0,.126,.056,.018,.018,.012,false);
  return g;
}

function mouse(parent,x,z) {
  const g=group(parent,'Little gray mouse',x,0,z,-.41);
  ball(g,mouseFur,0,.125,0,.125,.11,.178);
  ball(g,mouseFur,0,.157,.145,.106,.089,.111);
  const cone=new T.ConeGeometry(.065,.15,15);
  const nose=mesh(g,cone,mouseFur,0,.140,.229,false);nose.rotation.x=Math.PI/2;
  ball(g,pink,0,.136,.308,.028,.024,.026,false);
  line(g,pink,[[0,.087,-.14],[.054,.075,-.25],[.18,.104,-.28],[.261,.088,-.17],[.24,.093,-.107]],.015,22);
  for(const s of [-1,1]){
    ball(g,mouseFur,s*.077,.24,.103,.060,.072,.028,false).rotation.z=s*.42;
    ball(g,pink,s*.080,.244,.127,.041,.051,.015,false).rotation.z=s*.42;
    ball(g,eye,s*.065,.174,.206,.022,.024,.017,false);
    ball(g,pink,s*.065,.041,.116,.040,.028,.048,false);
    for(let i=0;i<3;i++)line(g,mats.cream,[[s*.023,.138,.268],[s*.126,.124+i*.019,.290],[s*.160,.108+i*.032,.283]],.0033,6,4);
  }
}

function globe(p) {
  const g=group(p,'Snow globe with a tiny winter house',-.11,.753,.11);
  lathe(g,mats.mahogany,0,0,0,[[.27,0],[.31,.025],[.306,.098],[.26,.132],[.248,.17]]);
  rod(g,mats.gold,0,.116,0,.280,.025);
  ball(g,snow,0,.198,0,.247,.050,.247,false);
  const cabin=paint('#856851',palette.wood);
  box(g,cabin,0,.244,0,.163,.119,.134,false);
  const peak=new T.Shape();peak.moveTo(-.104,0);peak.lineTo(.104,0);peak.lineTo(0,.098);peak.closePath();
  extrude(g,snow,peak,0,.303,-.082,.165,.008);
  box(g,hot('#ffc27e',1.9),.036,.258,.071,.029,.031,.012,false);
  for(const [x,z] of [[-.15,-.029],[.141,-.018],[.114,.094]]){
    const shape=new T.ConeGeometry(.057,.16,8);
    mesh(g,shape,mats.teal,x,.286,z,false);
    mesh(g,shape,snow,x,.318,z,false).scale.set(.65,.67,.65);
  }
  const r=seeded(1);
  for(let i=0;i<44;i++) {
    const a=r()*TAU,h=.24+r()*.325,rad=r()*.206;
    ball(g,mats.cream,Math.cos(a)*rad,h,Math.sin(a)*rad,.008,.008,.008,false);
  }
  ball(g,glass,0,.407,0,.272,.272,.272,false);
  line(g,mats.cream,[[-.209,.493,.112],[-.165,.572,.133],[-.113,.610,.144]],.006,13);
}

export function buildToys(scene,chairs,flames) {
  softToy(chairs[0],false);softToy(chairs[1],true);
  nutcracker(scene);snowman(scene);rockingHorse(scene);
  const sideTable=group(scene,'Carved side table',3.8,0,3.15,.11);
  for(const x of [-.33,.33])for(const z of [-.29,.29]){
    lathe(sideTable,mats.mahogany,x,0,z,[[.046,0],[.084,.061],[.045,.14],[.061,.48],[.098,.63],[.1,.72]]);
  }
  softBox(sideTable,mats.cherry,0,.708,0,1.03,.121,.92,.068);
  globe(sideTable);
  candle(sideTable,.31,.767,-.26,.51,flames);
  const tableCookie=gingerbread(sideTable,.214,.812,.263,.7,.48);tableCookie.rotation.x=-1.45;tableCookie.position.y=.817;
  contact(scene,3.8,3.15,1.70,1.53,.52);
  const cookies=group(scene,'Biscuits and tiny mouse');
  const flat=gingerbread(cookies,.09,.112,3.46,-.47,.82);flat.rotation.x=-1.55;
  const flat2=gingerbread(cookies,.42,.107,3.69,1.2,.7);flat2.rotation.x=-1.57;
  mouse(cookies,-.18,3.29);
  gift(scene,2.76,2.46,.57,.34,.51,.17,3);
  gift(scene,3.12,2.85,.41,.255,.38,-.32,2);
  const chest=group(scene,'Painted toy chest',...layout.toyChest);
  softBox(chest,mats.teal,0,.32,0,1.45,.60,.73,.069);
  softBox(chest,mats.cherry,0,.66,0,1.56,.125,.80,.041);
  for(const x of [-.55,.55]){
    box(chest,mats.gold,x,.34,.378,.065,.61,.017,false);
    box(chest,mats.gold,x,.728,0,.073,.009,.78,false);
  }
  badge(chest,mats.gold,0,.37,.382,.13,8,.61);
  gift(chest,-.31,-.03,.56,.275,.46,-.21,1,.73);
  gift(chest,.25,.06,.39,.232,.35,.42,5,.73);
  contact(scene,-6.2,3.12,1.97,1.23,.54);
  batchStatic(sideTable);batchStatic(cookies);
}
