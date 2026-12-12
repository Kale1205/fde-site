import * as T from './vendor/three.module.min.js';

const gravity = 9.81;
const up = new T.Vector3(0,1,0);

// A thin, broken sheet rises around the footprint. Each tip has its own launch
// speed and comes down under gravity, then the detached beads land farther out.
export function createImpact(uniforms) {
  const group = new T.Group();
  const wall = new T.PlaneGeometry(1,1,384,9);
  const film = new T.ShaderMaterial({
    uniforms, transparent:true, side:T.DoubleSide, depthWrite:false,
    vertexShader:`
      uniform float uSinceImpact, uScale;
      varying vec3 point;
      varying float heightFraction, strength;
      void main() {
        float a = uv.x*6.283185;
        float age = max(0.,uSinceImpact);
        float lobe = .5+.5*cos(7.*a+1.1*sin(3.*a));
        float spray = .5+.5*sin(17.*a+sin(6.*a));
        float fringe = .5+.5*cos(47.*a+sin(32.*a));
        float velocity = (.587+.165*lobe+.091*spray+.046*fringe)*sqrt(uScale/.12);
        float top = velocity*age-4.905*age*age;
        float r = age*(.39+.065*lobe+.021*spray+.013*fringe)
                +age*(.11*uv.y+.16*pow(uv.y,5.));
        r += .0015*sin(27.*a+uv.y*5.31+fringe*2.)*uv.y;
        vec2 base = uScale*vec2(.36,.66);
        vec2 xz = vec2(cos(a),sin(a))*(base+r);
        point = (modelMatrix*vec4(xz.x,mix(-.006,max(-.005,top),uv.y),xz.y,1.)).xyz;
        heightFraction = uv.y;
        strength = smoothstep(.0,.012,top);
        gl_Position = projectionMatrix*viewMatrix*vec4(point,1.);
      }`,
    fragmentShader:`
      varying vec3 point;
      varying float heightFraction, strength;
      void main(){
        vec3 n=normalize(cross(dFdx(point),dFdy(point)));
        vec3 v=normalize(cameraPosition-point);
        float fresnel=pow(max(0.,1.-abs(dot(v,n))),3.);
        vec3 ray=reflect(-v,n);
        float rim=smoothstep(.90,.997,heightFraction);
        float shine=pow(max(0.,dot(ray,normalize(vec3(-.42,.48,-.8)))),9.);
        float flow=sin(281.*point.x+588.*point.y+373.*point.z+sin(800.*point.z));
        float lace=.46+.54*smoothstep(-.45,.85,flow);
        vec3 col=mix(vec3(.032,.079,.121),vec3(.50,.69,.81),fresnel+.18*rim);
        col+=vec3(.63,.80,.97)*(shine+.69*rim)*lace;
        gl_FragColor=vec4(col,strength*(.19+.63*rim+.32*fresnel+.17*shine)*lace);
      }`
  });
  const crown = new T.Mesh(wall,film);
  crown.renderOrder=1;
  crown.frustumCulled=false;
  group.add(crown);

  const count=370;
  const beads=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.ShaderMaterial({
    vertexShader:`
      varying vec3 axis;
      void main() {
        axis=normalize(mat3(viewMatrix*modelMatrix*instanceMatrix)*normal);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 axis;
      void main(){
        vec3 n=normalize(axis);
        float rim=pow(1.-abs(n.z),2.);
        float shine=pow(max(dot(n,normalize(vec3(-.5,.6,.66))),0.),7.);
        gl_FragColor=vec4(vec3(.17,.30,.44)+vec3(.74,.86,.98)*(rim*.72+shine+.45*max(0.,-n.y)),.86);
      }`,
    transparent:true,depthWrite:false
  }),count);
  beads.frustumCulled=false;
  beads.renderOrder=2;
  group.add(beads);
  let seed=1979;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const paths=Array.from({length:count},(_,i)=>{
    const angle=i*2.399963+.24*random();
    const speed=.30+.73*random();
    return {x:Math.cos(angle),z:Math.sin(angle),speed,
      vy:.55+.96*random()**2,delay:random()*.085,radius:.00027+.00112*random()**3};
  });
  const dot=new T.Object3D(),direction=new T.Vector3();
  function update(contact,yaw,scale,age) {
    group.position.set(contact.x,0,contact.y);
    group.rotation.y=yaw;
    group.visible=age>=0 && age<.46;
    if(!group.visible)return;
    crown.visible=age<.255;
    const energy=Math.sqrt(scale/.12);
    paths.forEach((p,i)=>{
      const t=age-p.delay;
      const h=t*(energy*p.vy-.5*gravity*t);
      const run=energy*p.speed*t;
      dot.position.set(p.x*(.36*scale+run),h,p.z*(.66*scale+run));
      const r=h>0?p.radius*energy*T.MathUtils.smoothstep(h,0,.004):0;
      direction.set(p.x*p.speed*energy,p.vy*energy-gravity*t,p.z*p.speed*energy);
      dot.quaternion.setFromUnitVectors(up,direction.normalize());
      dot.scale.set(r,r*(1.+1.08*Math.abs(p.vy*energy-gravity*t)),r);
      dot.updateMatrix();
      beads.setMatrixAt(i,dot.matrix);
    });
    beads.instanceMatrix.needsUpdate=true;
  }
  return {group,update};
}
