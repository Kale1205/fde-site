import * as T from './vendor/three.module.min.js';
import { liquidSurface } from './passage.js?v=13';

export function createWavePane() {
  const uniforms = {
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
      uniform vec2 paneSize,bufferSize,origin;
      uniform sampler2D lake;
      uniform float wave;
      ${liquidSurface}
      void main() {
        vec2 screenUV=gl_FragCoord.xy/bufferSize;
        vec3 background=texture2D(lake,screenUV).rgb;
        gl_FragColor=waveOnPane(coord,screenUV,background);
      }
    `
  });
  const pane = new T.Mesh(new T.PlaneGeometry(1,1),material);
  const scene = new T.Scene();
  scene.add(pane);
  function resize(pixelWidth,pixelHeight) {
    uniforms.paneSize.value.set(pixelWidth,pixelHeight);
  }
  function render(renderer,view,buffer,origin,wave) {
    if(wave<0)return;
    let lake=uniforms.lake.value;
    if(!lake || lake.image.width!==buffer.x || lake.image.height!==buffer.y) {
      lake?.dispose();
      lake=new T.FramebufferTexture(buffer.x,buffer.y);
      lake.minFilter=lake.magFilter=T.LinearFilter;
      uniforms.lake.value=lake;
    }
    uniforms.bufferSize.value.copy(buffer);
    uniforms.origin.value.copy(origin);
    uniforms.wave.value=wave;
    renderer.copyFramebufferToTexture(lake);
    renderer.render(scene,view);
  }
  function dispose() {
    uniforms.lake.value?.dispose(); material.dispose(); pane.geometry.dispose();
  }
  return {pane,resize,render,dispose};
}
