import * as T from 'three';

export function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function canvasMap(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  draw(c, w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

function stroke(c, x, y, length, width, angle, color) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-length * .53, width * .2);
  c.quadraticCurveTo(-length * .42, -width * .66, length * .26, -width * .42);
  c.lineTo(length * .53, -width * .14);
  c.quadraticCurveTo(length * .42, width * .38, -length * .29, width * .54);
  c.fill();
  c.restore();
}

function brush(c, w, h, seed, angle, strength = 1, count = 3500) {
  const r = seeded(seed);
  for (let i = 0; i < count; i++) {
    const light = r() > .46 ? '255,248,218' : '30,24,29';
    const color = 'rgba(' + light + ',' + ((.015 + r() * .083) * strength) + ')';
    stroke(c, r()*w, r()*h, 4+r()*91, .7+r()*9, angle+(r()-.5)*.58, color);
  }
}

function ground(c, w, h, values) {
  const gradient = c.createLinearGradient(0, h, w*.12, 0);
  values.forEach((value, index) => gradient.addColorStop(index/(values.length-1), value));
  c.fillStyle = gradient;
  c.fillRect(0,0,w,h);
}

function wood() {
  return canvasMap(512, 512, (c,w,h) => {
    ground(c,w,h,['#877873','#e0cfb4','#ad9689']);
    const r = seeded(286);
    for (let i=0;i<540;i++) {
      const x=r()*w, y=r()*h, length=12+r()*195, bend=(r()-.5)*5;
      c.beginPath();
      c.moveTo(x,y);
      c.bezierCurveTo(x+bend,y+length*.2,x-bend,y+length*.68,x+bend*.3,y+length);
      c.lineWidth=.25+r()*1.65;
      c.strokeStyle=r()>.52?'#4b30282b':'#fff1cc30';
      c.stroke();
    }
    brush(c,w,h,28,1.5,.81);
  });
}

function damask() {
  return canvasMap(512,768,(c,w,h)=>{
    ground(c,w,h,['#575e54','#b2b5a5','#d9dbcb']);
    for (let y=55;y<h;y+=110) for(let x=-24;x<w+50;x+=112) {
      c.save(); c.translate(x+(Math.floor(y/110)%2)*56,y);
      c.strokeStyle='#faf3d639'; c.lineWidth=2;
      for(const side of [-1,1]){
        c.beginPath();
        c.moveTo(0,47); c.bezierCurveTo(22*side,25,7*side,16,17*side,4);
        c.bezierCurveTo(35*side,-7,28*side,-30,0,-49);
        c.bezierCurveTo(8*side,-23,25*side,-15,9*side,-8);
        c.bezierCurveTo(2*side,-5,0,-2,0,16);
        c.stroke();
        for(let k=0;k<3;k++) stroke(c,side*(23-k*4),13+k*7,18,5,side*.78,'#efe6c932');
      }
      for(let n=0;n<6;n++) stroke(c,Math.sin(n*Math.PI/3)*7,Math.cos(n*Math.PI/3)*7,9,4,-n*Math.PI/3+1.57,'#efe6c944');
      c.restore();
    }
    brush(c,w,h,740,-.28,.85,5200);
  });
}

function cloth() {
  return canvasMap(512,512,(c,w,h)=>{
    ground(c,w,h,['#9c8f89','#e5d6cb','#ede5d1']);
    for(let y=0;y<h;y+=4){c.fillStyle=y%8?'#eacfa426':'#584e471f';c.fillRect(0,y,w,1);}
    for(let x=0;x<w;x+=3){c.fillStyle='#69625924';c.fillRect(x,0,1,h);}
    brush(c,w,h,548,1.37,1,3100);
  });
}

function plaster() {
  return canvasMap(512,512,(c,w,h)=>{
    ground(c,w,h,['#a7988a','#e8ded0','#bcad9b']);
    const r=seeded(629);
    for(let i=0;i<155;i++){
      const x=r()*w,y=r()*h,radius=12+r()*110;
      const glaze=c.createRadialGradient(x,y,0,x,y,radius);
      glaze.addColorStop(0,r()>.5?'#d0a67729':'#6556582c');
      glaze.addColorStop(1,'#61504b00');
      c.fillStyle=glaze; c.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    brush(c,w,h,401,.27,1.04);
  });
}

function parquet() {
  return canvasMap(1536,1280,(c,w,h)=>{
    const r=seeded(69);
    c.fillStyle='#30201c'; c.fillRect(0,0,w,h);
    for(let row=0;row<24;row++){
      const length=169, height=h/24;
      for(let col=-1;col<9;col++){
        const x=col*length+row%3*length/3, y=row*height;
        const shade=0.73+r()*.30;
        c.save();c.beginPath();c.rect(x+1,y+1,length-2,height-2);c.clip();
        const g=c.createLinearGradient(x,y,x,y+height);
        g.addColorStop(0,'#b5774a');g.addColorStop(.24,'#986140');g.addColorStop(.8,'#865338');g.addColorStop(1,'#72412b');
        c.globalAlpha=shade;c.fillStyle=g;c.fillRect(x,y,length,height);
        c.globalAlpha=1;
        for(let k=0;k<54;k++){
          const xx=x+r()*length, yy=y+r()*height, ll=11+r()*113;
          c.strokeStyle=r()>.5?'#efbb8040':'#37211742';
          c.lineWidth=.24+r()*.95;
          c.beginPath();c.moveTo(xx,yy);
          c.bezierCurveTo(xx+ll*.22,yy+1.2,xx+ll*.45,yy-1.35,xx+ll,yy+.2);c.stroke();
        }
        c.restore();
      }
    }
    brush(c,w,h,37,.025,.46,6300);
  });
}

function rug() {
  return canvasMap(1280,1000,(c,w,h)=>{
    ground(c,w,h,['#421f26','#744149','#492b30']);
    const gold='#ad8b5b', blue='#29464a', pearl='#d0b689', rose='#9a5249', moss='#677c65';
    function flower(x,y,scale,n,color,turn=0){
      c.save();c.translate(x,y);c.rotate(turn);c.scale(scale,scale);
      for(let i=0;i<n;i++){
        c.rotate(Math.PI*2/n);
        c.fillStyle=color;c.strokeStyle='#dab57d9a';c.lineWidth=.61;
        c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(-11,-7,-2,-18);
        c.quadraticCurveTo(9,-15,6,-7);c.closePath();c.fill();c.stroke();
      }
      c.fillStyle=pearl;c.beginPath();c.arc(0,0,3.1,0,Math.PI*2);c.fill();c.restore();
    }
    function border(m,width,color){
      c.lineWidth=width;c.strokeStyle=color;c.strokeRect(m,m,w-m*2,h-m*2);
    }
    border(8,15,'#241e26');border(19,5,gold);border(59,71,blue);
    border(31,2,pearl);border(95,4,pearl);border(112,18,'#a47b54');border(123,3,blue);
    for(let i=0;i<28;i++) {
      const x=47+i*44;
      for(const y of [59,h-59]) {
        flower(x,y,1.1,7,i%2?rose:moss,i*.24);flower(x+22,y, .52,5,gold);
      }
    }
    for(let i=0;i<20;i++) {
      const y=89+i*43;
      for(const x of [58,w-58]) {
        flower(x,y,1.02,7,i%2?rose:moss,i*.24);flower(x,y+21,.54,5,gold);
      }
    }
    for(let j=0;j<8;j++) for(let i=0;i<12;i++) {
      const x=164+i*85+(j%2)*22,y=161+j*93;
      c.strokeStyle='#ae865d88';c.lineWidth=2;
      for(const d of [-1,1]){
        c.beginPath();c.moveTo(x,y+28);c.quadraticCurveTo(x+d*44,y+19,x+d*25,y-26);
        c.quadraticCurveTo(x+d*9,y-49,x+d*5,y-20);c.stroke();
        flower(x+26*d,y-14,.64,5,moss,d*.7);flower(x+15*d,y+19,.49,6,gold);
      }
      flower(x,y,.9,7,(j+i)%2?'#944c4d':'#47706b',i*.19);
    }
    function medallion(rx,ry,fill,outline){
      c.beginPath();
      for(let i=0;i<=288;i++){
        const a=i*Math.PI/144;
        const d=1+Math.cos(12*a)*.055+Math.cos(4*a)*.094;
        const x=w*.5+rx*Math.cos(a)*d,y=h*.5+ry*Math.sin(a)*d;
        if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=outline;c.lineWidth=4;c.stroke();
    }
    medallion(320,236,blue,pearl);medallion(297,217,'#514e45',gold);
    medallion(267,192,'#aa8d61',pearl);medallion(240,171,'#733f3c','#5c4440');
    for(let i=0;i<18;i++) {
      const a=i*Math.PI/9;
      flower(w/2+222*Math.cos(a),h/2+155*Math.sin(a),1.15,7,i%2?gold:moss,a);
      flower(w/2+117*Math.cos(a),h/2+77*Math.sin(a),.83,6,pearl,a);
    }
    flower(w/2,h/2,3.75,12,gold);flower(w/2,h/2,1.7,9,blue);
    for(let y=0;y<h;y+=3){c.fillStyle='#edcca020';c.fillRect(0,y,w,1);}
    brush(c,w,h,404,.08,.61,9900);
  });
}

export function paper(color, pattern) {
  return canvasMap(256,256,(c,w,h)=>{
    c.fillStyle=color;c.fillRect(0,0,w,h);
    for(let y=10;y<h+24;y+=29) for(let x=-20;x<w+20;x+=34) {
      c.save();c.translate(x+(Math.floor(y/29)%2)*17,y);
      c.strokeStyle='#f1d3a381';c.fillStyle='#f1d3a362';c.lineWidth=1.6;
      if(pattern===0){c.beginPath();c.moveTo(-4,0);c.lineTo(0,-6);c.lineTo(4,0);c.lineTo(0,6);c.closePath();c.fill();}
      if(pattern===1){c.beginPath();c.arc(0,0,2.2,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(-6,9);c.lineTo(6,-9);c.stroke();}
      if(pattern===2){for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.fillRect(-.8,0,1.6,6);}}
      c.restore();
    }
    brush(c,w,h,228+pattern,-.4,.85,1300);
  });
}

export function skyPainting() {
  return canvasMap(768,1024,(c,w,h)=>{
    ground(c,w,h,['#c0c2c8','#577c93','#253959','#161e39','#0f182f']);
    const r=seeded(38);
    for(let j=0;j<210;j++) {
      let x=r()*w,y=r()*h*.83;
      stroke(c,x,y,15+r()*132,3+r()*22,-.1,'#7890a012');
    }
    for(let j=0;j<138;j++) {
      c.fillStyle=j%7===0?'#f7e5c0b0':'#c8daec61';c.beginPath();
      c.arc(r()*w,r()*h*.73,.3+r()*1.6,0,Math.PI*2);c.fill();
    }
    const haze=c.createRadialGradient(455,265,13,455,265,112);
    haze.addColorStop(0,'#f6e1c19e');haze.addColorStop(1,'#f1ddba00');
    c.fillStyle=haze;c.fillRect(330,145,252,242);
    c.beginPath();c.arc(455,265,29,0,Math.PI*2);c.fillStyle='#f7e9d6';c.fill();
    for(let b=0;b<4;b++){
      for(let j=0;j<16;j++){
        const x=(j+(r()-.5)*1.1)*w/15,y=h*(.74+b*.09)+r()*62;
        const len=57+r()*101+b*27;
        const color=['#687f95','#4d677f','#334e69','#253e56'][b];
        stroke(c,x,y+100,112,40,.05,color);
        stroke(c,x,y,11,len,.0,color);
        for(let k=0;k<11;k++){
          const layer=k/11, yy=y-len*.58+layer*len, width=len*(.05+.37*layer);
          stroke(c,x-width*.24,yy,width,7+layer*12,-.27,color);
          stroke(c,x+width*.24,yy+4,width,7+layer*11,.28,color);
          stroke(c,x-width*.23,yy-5,width*.56,3+layer*5,-.25,'#b7c5d55c');
        }
      }
    }
    brush(c,w,h,73,-.28,.43,4400);
  });
}

export function glowMap() {
  return canvasMap(64,64,(c)=>{
    const g=c.createRadialGradient(32,32,1,32,32,32);
    g.addColorStop(0,'#ffffffff');g.addColorStop(.22,'#ffffffad');g.addColorStop(.57,'#ffffff44');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
}

export function paintLibrary() {
  return { wood:wood(), damask:damask(), cloth:cloth(), plaster:plaster(), parquet:parquet(), rug:rug(), sky:skyPainting(), glow:glowMap() };
}
