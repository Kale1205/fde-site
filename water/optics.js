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
      const card=.74*Math.exp(-14*(x-.91)**2-48*(y+.14)**2-6*(z+.22)**2);
      const strip=1.65*Math.exp(-12*(x+.63)**2-144*(y-.13)**2-5*(z-.65)**2);
      const i = 4*(row*w+col);
      data[i] = .57*blue+sun+sky*.68+edge*.59+card*.64+strip*.36;
      data[i+1] = .76*blue+sun*.79+sky*.85+edge*.8+card*.77+strip*.60;
      data[i+2] = blue*1.12+sun*.68+sky+edge+card+strip;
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
