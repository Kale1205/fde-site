import * as THREE from './vendor/three.module.min.js';

// Each grain occupies a persistent position in the volume lit by the lens.
// A few broad, faint sprites model unresolved dust between the brighter grains.
export function makeDust(lens, target, size, sceneUniforms) {
  const grains = 1150, clouds = 30;
  const positions = [], variation = [];
  let seed = 73;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < grains + clouds; i++) {
    const angle = random() * 2 * Math.PI;
    const radius = Math.sqrt(random());
    positions.push(radius * Math.cos(angle), radius * Math.sin(angle), random());
    variation.push(random(), random(), i >= grains ? 1 : 0);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('variation', new THREE.Float32BufferAttribute(variation, 3));
  const uniforms = {
    lens: {value: lens}, target: {value: target}, size: {value: size},
    pixelRatio: {value: 1}, uTime: sceneUniforms.uTime,
    uLamp: sceneUniforms.uLamp, uShaft: sceneUniforms.uShaft
  };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform vec3 lens,target;
      uniform vec2 size;
      uniform float uTime,uLamp,uShaft,pixelRatio;
      attribute vec3 variation;
      varying float brightness;
      void main() {
        float t = position.z, phase = variation.y * 6.2832;
        vec3 axis = normalize(target-lens);
        vec3 right = normalize(cross(axis,vec3(0.,1.,0.)));
        vec3 up = cross(right,axis);
        vec2 drift = .09*vec2(sin(uTime*.43+phase),cos(uTime*.31+phase+t*4.));
        vec2 xy = position.xy + drift;
        float radius = .005 + t*(.045+.22*size.x);
        vec3 p = mix(lens,target,t) + radius*(right*xy.x+up*xy.y);
        vec4 eye = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*eye;
        float cloud = variation.z;
        float grainSize = mix(1.1,3.2,variation.x*variation.x);
        gl_PointSize = pixelRatio*mix(grainSize,26.+48.*variation.y,cloud)/max(.72,-eye.z);
        float spread = exp(-1.85*dot(xy,xy)) * (1.-smoothstep(.71,1.,t));
        float power = max(uLamp*(1.-smoothstep(.025,.30,t)),uShaft*uLamp);
        float glint = .72+.28*sin(uTime*.78+phase+t*9.);
        brightness = power*spread*glint*mix(.19+.74*variation.x,.027,cloud)*smoothstep(0.,.022,p.y);
      }`,
    fragmentShader: `
      varying float brightness;
      void main() {
        vec2 p = 2.*gl_PointCoord-1.;
        float r = dot(p,p);
        if(r>=1.) discard;
        gl_FragColor=vec4(.74,.84,.98,brightness*exp(-3.1*r)*(1.-smoothstep(.55,1.,r)));
      }`
  });
  const points = new THREE.Points(geometry, material);
  points.renderOrder = 2;
  points.frustumCulled = false;
  return points;
}
