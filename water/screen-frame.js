import * as T from './vendor/three.module.min.js';
import { silverRamp, titleFace } from './silver.js';
import { liquidSurface } from './passage.js';

export function createScreenFrame() {
  const strip = document.createElement('canvas');
  strip.width = 768;
  strip.height = 28;
  const ink = strip.getContext('2d');
  ink.scale(2,2);
  ink.font = `italic bold 8px ${titleFace}`;
  ink.fillStyle = '#e3edf5';
  for(let i=0;i<96;i++) {
    const grain = .5+.32*Math.sin(i*1.77)+.17*Math.sin(i*.21);
    ink.globalAlpha = .58+.42*grain;
    ink.fillText(silverRamp[Math.round(grain*(silverRamp.length-1))],i*4,9.7);
  }
  const glyphs = new T.CanvasTexture(strip);
  glyphs.wrapS = T.RepeatWrapping;
  const uniforms = {
    glyphs:{value:glyphs}, lake:{value:null}, bufferSize:{value:new T.Vector2()},
    paneSize:{value:new T.Vector2()}, origin:{value:new T.Vector2()},
    light:{value:0}, time:{value:0}, wave:{value:-1}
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
      uniform sampler2D glyphs,lake;
      uniform float light,time,wave;
      ${liquidSurface}
      void main() {
        vec2 screenUV=gl_FragCoord.xy/bufferSize;
        vec3 background=texture2D(lake,screenUV).rgb;
        // The grain and the two polished edges are fixed to the object in space.
        vec2 px=coord*paneSize;
        vec2 margins=min(px,paneSize-px);
        float d=min(margins.x,margins.y);
        // Outside the silver edge, the idle pane has no pixels of its own.
        if(wave<0. && d>6.) discard;
        vec4 surface=waveOnPane(coord,screenUV,background);
        float along=margins.x<margins.y ? (coord.x<.5 ? -px.y : paneSize.x+px.y)
                                      : (coord.y<.5 ? px.x : 2.*paneSize.x+paneSize.y-px.x);
        float aa=clamp(fwidth(d),.08,1.5);
        float edge=1.-smoothstep(.65,.75+aa,d);
        float lip=1.-smoothstep(.18,.36+aa,abs(d-3.5));
        float ink=texture2D(glyphs,vec2(along/166.,1.-clamp(d/4.,0.,1.))).a;
        float strip=1.-smoothstep(3.5,4.2+aa,d);
        float highlight=max(edge*.9,max(lip*.56,ink*strip)*(.8+.2*cos(along*.021-time*.42)));
        vec3 metal=mix(vec3(.21,.30,.37),vec3(.85,.91,.96),highlight);
        gl_FragColor=mix(surface,vec4(metal,1.),light*max(strip*.23,highlight));
      }
    `
  });
  const pane = new T.Mesh(new T.PlaneGeometry(1,1),material);
  const scene = new T.Scene();
  scene.add(pane);
  function resize(pixelWidth,pixelHeight) {
    uniforms.paneSize.value.set(pixelWidth,pixelHeight);
  }
  function render(renderer,view,buffer,origin,light,time,wave) {
    if(light<=0)return;
    let lake=uniforms.lake.value;
    if(!lake || lake.image.width!==buffer.x || lake.image.height!==buffer.y) {
      lake?.dispose();
      lake=new T.FramebufferTexture(buffer.x,buffer.y);
      lake.minFilter=lake.magFilter=T.LinearFilter;
      uniforms.lake.value=lake;
    }
    uniforms.bufferSize.value.copy(buffer);
    uniforms.origin.value.copy(origin);
    uniforms.light.value=Math.min(1,light);
    uniforms.time.value=time;
    uniforms.wave.value=wave;
    renderer.copyFramebufferToTexture(lake);
    renderer.render(scene,view);
  }
  function dispose() {
    uniforms.lake.value?.dispose(); glyphs.dispose(); material.dispose(); pane.geometry.dispose();
  }
  return {pane,resize,render,dispose};
}
