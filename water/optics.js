import * as T from './vendor/three.module.min.js';

// A dusk sky and the broken reflection under it light the PBR materials together.
// Filtering this small HDR panorama once keeps the brushed metal soft at glancing angles.
export function riverLight(renderer) {
  const w = 256, h = 128;
  const data = new Float32Array(w*h*4);
  for (let row = 0; row < h; row++) {
    const elevation = Math.PI * ((row+.5)/h-.5);
    const y = Math.sin(elevation);
    for (let col = 0; col < w; col++) {
      const angle = 2*Math.PI*((col+.5)/w-.5);
      const x = Math.cos(angle)*Math.cos(elevation);
      const z = Math.sin(angle)*Math.cos(elevation);
      const reed = Math.sin(15*angle)+.32*Math.sin(33*angle+.7);
      const shore = T.MathUtils.smoothstep(y-.027*reed,.014,.18);
      const blue = .017 + .48*shore + (y<0 ? .095+.035*Math.cos(80*y+reed) : 0);
      const opening = Math.exp(-3.8*((x+.55)**2+(z+.83)**2));
      const sun = opening*(3.5*Math.exp(-190*(y-.12)**2)+.7*Math.exp(-7*(y-.44)**2));
      const sky = 1.9*Math.exp(-24*((x-.52)**2+(y-.76)**2+(z-.37)**2));
      const edge = .8*Math.exp(-100*(y-.095)**2)*Math.max(0,x);
      const i = 4*(row*w+col);
      data[i] = .57*blue+sun+sky*.68+edge*.59;
      data[i+1] = .76*blue+sun*.79+sky*.85+edge*.8;
      data[i+2] = blue*1.12+sun*.68+sky+edge;
      data[i+3] = 1;
    }
  }
  const panorama = new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);
  panorama.mapping = T.EquirectangularReflectionMapping;
  panorama.needsUpdate = true;
  const pmrem = new T.PMREMGenerator(renderer);
  const lighting = pmrem.fromEquirectangular(panorama);
  pmrem.dispose();
  panorama.dispose();
  return lighting;
}

// Mount the LCD on the inside of the hinged panel. Only the backlight is powered.
export function viewfinder(photo) {
  const screen = document.createElement('canvas');
  screen.width=384; screen.height=240;
  const ctx=screen.getContext('2d');
  ctx.drawImage(photo,136,110,992,610,0,0,384,240);
  const shade=ctx.createLinearGradient(0,0,0,240);
  shade.addColorStop(0,'rgba(8,16,24,.44)');
  shade.addColorStop(.55,'rgba(10,25,38,.08)');
  shade.addColorStop(1,'rgba(0,8,20,.47)');
  ctx.fillStyle=shade;
  ctx.fillRect(0,0,384,240);
  ctx.strokeStyle='rgba(233,245,248,.88)';
  ctx.lineWidth=3;
  for (const x of [-1,1]) for (const y of [-1,1]) {
    ctx.beginPath();
    ctx.moveTo(192+28*x,120+27*y);
    ctx.lineTo(192+42*x,120+27*y);
    ctx.lineTo(192+42*x,120+14*y);
    ctx.stroke();
  }
  ctx.fillStyle='#ecf7ff';ctx.font='bold 19px monospace';
  ctx.fillText('STBY',20,32);
  ctx.fillText('16:9',20,218);
  ctx.strokeRect(309,20,42,15);
  ctx.fillRect(313,24,26,7);
  ctx.fillRect(352,24,4,6);
  ctx.fillStyle='rgba(0,12,18,.18)';
  for(let y=1;y<240;y+=3)ctx.fillRect(0,y,384,1);
  const texture=new T.CanvasTexture(screen);
  texture.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({
    color:0x06141b, roughness:.16, metalness:.18,
    emissive:0xa7d7ff, emissiveMap:texture, emissiveIntensity:0
  });
}
