import * as T from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { viewfinder } from './optics.js?v=13';

export function buildCamcorder(photo) {
  const body = new T.Group();
  const mat = (color, metalness = .4, roughness = .46) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const graphite = mat(0x343c43,.52,.35), rubber = mat(0x10151b,.04,.7);
  const silver = mat(0x919ca4,.82,.32), trim = mat(0xb3c0c8,.84,.2);
  const charcoal = mat(0x232930,.35,.41), black = mat(0x07090e,.1,.42);
  const glass = mat(0x101a2d,.38,.13), red = mat(0x9f2823,.35,.32);
  const emitter = new T.MeshBasicMaterial({color:0x05090d});
  const display = viewfinder(photo);
  function mesh(geometry, material, x, y, z, parent=body) {
    const part = new T.Mesh(geometry, material);
    part.position.set(x, y, z);
    parent.add(part);
    return part;
  }
  function block(w,h,d,r,material,x,y,z,parent) {
    return mesh(new RoundedBoxGeometry(w,h,d,2,r),material,x,y,z,parent);
  }
  function drum(radius,depth,material,x,y,z,backRadius=radius) {
    const part=mesh(new T.CylinderGeometry(radius,backRadius,depth,40),material,x,y,z);
    part.rotation.x=-Math.PI/2;
    return part;
  }
  function rim(radius, tube, material, x, y, z) {
    mesh(new T.TorusGeometry(radius,tube,8,48),material,x,y,z);
  }
  function label(width,height,paint,material) {
    const canvas=document.createElement('canvas');
    canvas.width=width; canvas.height=height;
    paint(canvas.getContext('2d'));
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    return new T.MeshStandardMaterial({...material,map,transparent:true,alphaTest:.05});
  }

  // Bevels, stepped seams and a magnesium top cover catch the river's horizon.
  block(.61,.504,1.025,.087,graphite,0,.29,.015);
  block(.59,.126,1.01,.044,rubber,0,.077,.019);
  block(.602,.182,.988,.068,silver,0,.466,.012);
  block(.63,.397,.875,.069,charcoal,.001,.306,.027);
  block(.056,.382,.848,.027,black,.302,.312,.027);
  block(.054,.361,.824,.025,silver,.31,.314,.027);
  block(.023,.307,.773,.011,graphite,.331,.31,.028);
  const print=label(1024,384,ctx=>{
    ctx.fillStyle='#eef3f7';
    ctx.font='bold 76px Helvetica, Arial';ctx.fillText('BAKED KALE',22,92);
    ctx.font='38px monospace';ctx.fillText('DIGITAL VIDEO',24,150);
    ctx.fillRect(24,180,972,4);
    ctx.font='italic bold 78px Georgia';ctx.fillText('Mini DV',25,310);
    ctx.font='40px monospace';ctx.fillText('OPTICAL  12×',620,315);
  },{metalness:.14,roughness:.49});
  const plate=mesh(new T.PlaneGeometry(.71,.26),print,.344,.309,.027);
  plate.rotation.y=Math.PI/2;
  for(const z of [-.353,.41])for(const y of [.195,.425]){
    const screw=drum(.014,.009,trim,.344,y,z);
    screw.rotation.set(0,0,-Math.PI/2);
    block(.004,.004,.021,.001,black,.349,y,z);
  }

  // Stepped battery, release latch, rocker switch and rear control wheel.
  block(.455,.46,.207,.038,black,-.056,.267,.576);
  block(.42,.407,.162,.032,charcoal,-.056,.27,.624);
  block(.395,.385,.036,.015,rubber,-.056,.267,.696);
  block(.169,.061,.084,.018,graphite,-.056,.483,.604);
  for(let i=0;i<5;i++)block(.13,.004,.006,.002,silver,-.056,.508,.58+i*.011);
  for(let i=0;i<4;i++)block(.325,.012,.012,.005,graphite,-.056,.154+i*.026,.716);
  const rear=label(384,160,ctx=>{
    ctx.fillStyle='#b0b8c0';ctx.font='bold 36px Helvetica';ctx.fillText('Li-ion',20,58);
    ctx.font='22px monospace';ctx.fillText('7.2V   NP-550',20,94);
    ctx.fillRect(20,114,335,2);
    for(let i=0;i<23;i++)ctx.fillRect(205+i*6,20,2+i%3,48);
  },{metalness:.18,roughness:.54});
  mesh(new T.PlaneGeometry(.332,.137),rear,-.056,.35,.715);
  block(.12,.324,.061,.026,graphite,.226,.287,.528);
  drum(.062,.036,black,.224,.374,.562);
  rim(.045,.008,trim,.224,.374,.582);
  drum(.036,.019,red,.224,.374,.582);
  drum(.046,.037,rubber,.224,.226,.563);
  rim(.033,.006,silver,.224,.226,.585);
  drum(.02,.009,graphite,.224,.226,.588);

  const lensY=.337;
  drum(.257,.24,graphite,-.026,lensY,-.47);
  drum(.25,.123,silver,-.026,lensY,-.592);
  drum(.254,.026,trim,-.026,lensY,-.644);
  drum(.245,.164,rubber,-.026,lensY,-.717);
  for(let i=0;i<10;i++)drum(.25,.007,graphite,-.026,lensY,-.653-i*.014);
  drum(.257,.023,trim,-.026,lensY,-.796);
  drum(.247,.018,black,-.026,lensY,-.814);
  drum(.215,.01,glass,-.026,lensY,-.827);
  drum(.164,.006,emitter,-.026,lensY,-.836);
  rim(.225,.006,silver,-.026,lensY,-.824);
  const lens=new T.Object3D();
  lens.position.set(-.026,lensY,-.846);
  body.add(lens);

  // A recessed, coated viewfinder instead of a solid black end cap.
  block(.205,.18,.21,.039,graphite,-.133,.585,.305);
  drum(.105,.295,silver,-.137,.666,.381);
  drum(.11,.184,graphite,-.137,.666,.488);
  drum(.087,.098,black,-.137,.666,.582);
  for(let i=0;i<4;i++)rim(.089,.008,rubber,-.137,.666,.575+.014*i);
  drum(.093,.1,rubber,-.137,.666,.66,.139);
  rim(.115,.027,rubber,-.137,.666,.708);
  drum(.093,.007,black,-.137,.666,.712);
  rim(.066,.006,graphite,-.137,.666,.719);
  const eyepiece=mesh(new T.SphereGeometry(.057,24,16),glass,-.137,.666,.719);
  eyepiece.scale.z=.15;
  for(const z of [-.275,.21])block(.094,.126,.088,.018,graphite,.035,.602,z);
  block(.148,.07,.626,.024,graphite,.035,.683,-.034);
  block(.116,.053,.43,.022,rubber,.035,.704,-.045);
  block(.103,.014,.454,.006,silver,.035,.646,-.022);
  drum(.082,.326,black,-.125,.609,-.365);
  for(let i=0;i<9;i++)drum(.084,.008,graphite,-.125,.609,-.334-i*.022);
  block(.114,.047,.165,.019,black,.188,.556,.32);
  block(.087,.032,.146,.012,silver,.188,.583,.32).rotation.x=-.07;
  for(let i=0;i<3;i++)block(.052,.025,.054,.01,rubber,.205,.561,.12-i*.094);

  const hinge=new T.Group();
  hinge.position.set(.351,.311,-.291);body.add(hinge);
  hinge.rotation.y=1.77;
  block(.046,.313,.479,.021,graphite,.015,0,.242,hinge);
  block(.014,.29,.448,.007,black,-.009,0,.242,hinge);
  const lcd=mesh(new T.PlaneGeometry(.395,.241),display,-.017,0,.234,hinge);
  lcd.rotation.y=-Math.PI/2;
  for(const y of [-.113,.113]) {
    mesh(new T.CylinderGeometry(.033,.033,.092,20),silver,.009,y,.008,hinge);
  }
  for(let i=0;i<3;i++)block(.005,.025,.012,.002,silver,-.018,.056-i*.054,.448,hinge);

  // Small beads stay attached to the wet equipment as it rocks.
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,8,6),mat(0x52677d,.58,.09),92);
  const bead=new T.Object3D();
  for(let i=0;i<drops.count;i++) {
    const u=(i*.618034)%1, v=(i*.42331)%1;
    const r=.003+.008*(.5+.5*Math.cos(3.719*i))**4;
    if(i<35)bead.position.set(-.226+u*.445,.557,v*.77-.37);
    else if(i<73)bead.position.set(.344,.193+v*.237,.387-u*.71);
    else bead.position.set(-.225+u*.32,.155+v*.24,.715);
    bead.scale.set(r,r*(i<35?.61:1.32),r);
    bead.updateMatrix();
    drops.setMatrixAt(i,bead.matrix);
  }
  body.add(drops);
  return {body,lens,emitter,display,drops};
}
