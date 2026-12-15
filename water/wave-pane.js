import * as T from './vendor/three.module.min.js';
import { liquidSurface } from './passage.js?v=21';

export function createWavePane() {
  const uniforms = {
    cropStart:{value:new T.Vector2()}, cropSize:{value:new T.Vector2()},
    lake:{value:null}, bufferSize:{value:new T.Vector2()},
    paneSize:{value:new T.Vector2()}, origin:{value:new T.Vector2()},
    wave:{value:-1}
  };
  const material = new T.ShaderMaterial({
    uniforms, blending:T.NoBlending, depthTest:false, depthWrite:false,
    vertexShader:`
      varying vec2 coord;
      void main(){coord=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      precision highp float;
      varying vec2 coord;
      uniform vec2 paneSize,bufferSize,origin,cropStart,cropSize;
      uniform sampler2D lake;
      uniform float wave;
      vec3 sampleLake(vec2 screenUV) {
        return texture2D(lake,(screenUV*bufferSize-cropStart)/cropSize).rgb;
      }
      ${liquidSurface}
      void main() {
        if(wave>=1.) { gl_FragColor=vec4(0.); return; }
        vec2 screenUV=gl_FragCoord.xy/bufferSize;
        vec3 background=sampleLake(screenUV);
        gl_FragColor=waveOnPane(coord,screenUV,background,fwidth(coord)*bufferSize);
      }
    `
  });
  const pane = new T.Mesh(new T.PlaneGeometry(1,1),material);
  const scene = new T.Scene();
  scene.add(pane);
  function resize(w,h,x,y,width,height,buffer) {
    uniforms.paneSize.value.set(w,h);
    uniforms.bufferSize.value.copy(buffer);
    // During refraction the view is stationary. The largest displacement is
    // .073 * 1.45 * hypot(1+.28+.075,.067) < .145 pane spans in either axis.
    // Include a 20% margin plus two texels for filtering and raster rounding.
    const sx=buffer.x/width, sy=buffer.y/height;
    const left=Math.max(0,Math.floor((x-.7*w)*sx)-2);
    const bottom=Math.max(0,Math.floor((height-y-.7*h)*sy)-2);
    const right=Math.min(buffer.x,Math.ceil((x+.7*w)*sx)+2);
    const top=Math.min(buffer.y,Math.ceil((height-y+.7*h)*sy)+2);
    uniforms.cropStart.value.set(left,bottom);
    uniforms.cropSize.value.set(right-left,top-bottom);
  }
  function prime(renderer,view) {
    // Queue the shader link before the first frame needs refraction.
    renderer.compile(scene,view);
  }
  function render(renderer,view,origin,wave) {
    if(wave<0)return;
    uniforms.wave.value=wave;
    if(wave===1){
      // Transparent aperture only. No refraction or background copy remains.
      renderer.render(scene,view);
      return;
    }
    const buffer=uniforms.cropSize.value;
    let lake=uniforms.lake.value;
    if(!lake || lake.image.width!==buffer.x || lake.image.height!==buffer.y) {
      lake?.dispose();
      lake=new T.FramebufferTexture(buffer.x,buffer.y);
      lake.minFilter=lake.magFilter=T.LinearFilter;
      uniforms.lake.value=lake;
    }
    uniforms.origin.value.copy(origin);
    renderer.copyFramebufferToTexture(lake,uniforms.cropStart.value);
    renderer.render(scene,view);
  }
  function dispose() {
    uniforms.lake.value?.dispose(); material.dispose(); pane.geometry.dispose();
  }
  return {pane,resize,prime,render,dispose};
}
