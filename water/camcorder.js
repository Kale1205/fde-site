import * as T from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

export function buildCamcorder() {
  const body = new T.Group();
  const mat = (color, metalness = .4, roughness = .46) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const graphite = mat(0x404749), rubber = mat(0x161b20, .06, .84);
  const shell = mat(0x93999a, .59, .34), trim = mat(0xabb5ba, .78, .28);
  const charcoal = mat(0x292e34), black = mat(0x0a121b, .24, .23);
  const glass = mat(0x10212b, .52, .16);
  const emitter = new T.MeshBasicMaterial({ color: 0x05090d });
  function mesh(geometry, material, x, y, z, parent = body) {
    const part = new T.Mesh(geometry, material);
    part.position.set(x, y, z);
    parent.add(part);
    return part;
  }
  function block(w, h, d, r, material, x, y, z) {
    return mesh(new RoundedBoxGeometry(w, h, d, 2, r), material, x, y, z);
  }
  function drum(radius, depth, material, x, y, z, backRadius = radius) {
    const part = mesh(new T.CylinderGeometry(radius, backRadius, depth, 48), material, x, y, z);
    part.rotation.x = -Math.PI / 2;
    return part;
  }
  // Die-cast chassis, cassette door and rubberised rear battery.
  block(.63, .52, 1.02, .082, graphite, 0, .29, .015);
  block(.59, .12, 1.0, .041, rubber, 0, .07, .025);
  block(.062, .405, .80, .029, charcoal, .306, .292, .04);
  block(.059, .373, .765, .025, shell, .322, .30, .045);
  block(.51, .45, .18, .030, rubber, 0, .264, .592);
  for (let i = 0; i < 7; i++) block(.46, .014, .016, .006, graphite, 0, .11+i*.048, .684);
  // Barrel stages and finely grooved manual focus ring.
  const lensY = .327;
  drum(.244, .26, charcoal, -.026, lensY, -.467);
  drum(.223, .14, shell, -.026, lensY, -.606);
  drum(.232, .135, rubber, -.026, lensY, -.702);
  for (let i=0; i<8; i++) drum(.238, .006, graphite, -.026, lensY, -.648-i*.016);
  drum(.244, .027, trim, -.026, lensY, -.776);
  drum(.229, .016, black, -.026, lensY, -.794);
  drum(.188, .013, glass, -.026, lensY, -.807);
  drum(.137, .006, emitter, -.026, lensY, -.818);
  // Optical finder, eyecup, carry handle, microphone and a recessed record key.
  block(.18, .18, .23, .033, graphite,-.12,.578,.31);
  drum(.105, .34, graphite, -.13, .657, .43);
  drum(.145, .115, rubber, -.13, .657, .632, .105);
  drum(.103, .008, black, -.13, .657, .692);
  for (const z of [-.29, .22]) block(.105,.13,.09,.022,graphite,.038,.565,z);
  block(.14,.08,.63,.032,charcoal,.038,.652,-.035);
  drum(.07,.35,rubber,-.13,.584,-.368);
  for (let i=0;i<6;i++) drum(.072,.008,graphite,-.13,.584,-.40-i*.024);
  block(.105,.022,.13,.012,mat(0x793b36,.23,.52),.177,.55,.365);
  for (let i=0;i<3;i++) block(.057,.022,.057,.008,black,.204,.554,.11-i*.087);
  for (const z of [-.265,.36]) {
    for (const y of [.16,.425]) {
      const s=drum(.013,.012,graphite,.357,y,z);
      s.rotation.set(0,0,-Math.PI/2);
    }
  }
  const label=document.createElement('canvas');
  label.width=768; label.height=312;
  const ctx=label.getContext('2d');
  ctx.fillStyle='#c5cbcb'; ctx.fillRect(0,0,768,312);
  ctx.fillStyle='#4c565d'; ctx.fillRect(32,35,704,2);
  ctx.font='600 35px Helvetica, Arial, sans-serif'; ctx.fillText('BAKED KALE',45,94);
  ctx.font='20px Menlo, monospace'; ctx.fillText('DIGITAL VIDEO',47,131);
  ctx.font='italic bold 34px Georgia, serif'; ctx.fillText('Mini DV',530,239);
  for(let i=0;i<20;i++) ctx.fillRect(49+i*7,203,3,34);
  const decal=new T.CanvasTexture(label);
  decal.colorSpace=T.SRGBColorSpace;
  const plate=mesh(new T.PlaneGeometry(.647,.26),new T.MeshStandardMaterial({
    map:decal, metalness:.55,roughness:.38
  }),.353,.298,.045);
  plate.rotation.y=Math.PI/2;

  // Articulated side finder, folded partway out; the glass stays unpowered.
  const hinge=new T.Group();
  hinge.position.set(.345,.316,-.27);body.add(hinge);hinge.rotation.y=.96;
  mesh(new RoundedBoxGeometry(.044,.274,.405,2,.023),graphite,.025,0,.204,hinge);
  mesh(new RoundedBoxGeometry(.011,.231,.356,2,.009),trim,.049,0,.204,hinge);
  mesh(new RoundedBoxGeometry(.013,.21,.332,2,.006),glass,.056,0,.204,hinge);
  for (const dz of [-.12,.12]) {
    const joint=mesh(new T.CylinderGeometry(.028,.028,.072,18),charcoal,.013,dz,.008,hinge);
    joint.rotation.y=.2;
  }
  for(let i=0;i<4;i++)block(.052,.009,.017,.003,trim,-.218,.533,.15+i*.041);
  const lens=new T.Object3D();
  lens.position.set(-.026,lensY,-.825);
  body.add(lens);
  return { body, lens, emitter };
}
