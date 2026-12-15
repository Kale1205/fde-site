(()=>{ const $=selector=>document.querySelector(selector); const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ---------- 全ビュー共通の Spectrum 流体 ---------- */
(function(){
  var hero=$(".paint-field"), canvas=$("#spectrumGl");
  if(!hero||!canvas) return;
  var gl=null;
  try{ gl=canvas.getContext("webgl",{antialias:false,alpha:false,powerPreference:"low-power"})||canvas.getContext("experimental-webgl"); }catch(e){}
  if(!gl){ hero.classList.add("no-gl"); return; }
  var VERT="attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}";
  var FRAG=[
   "precision highp float;",
   "uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uVel;uniform float uDisrupt;",
   "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}",
   "float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}",
   "float fbm(vec2 p){float v=0.0,a=0.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*noise(p);p=m*p;a*=0.5;}return v;}",
   "vec3 palette(float t){vec3 c=mix(vec3(0.016,0.106,0.043),vec3(0.055,0.294,0.118),smoothstep(0.0,0.38,t));c=mix(c,vec3(0.220,0.545,0.208),smoothstep(0.34,0.62,t));c=mix(c,vec3(0.620,0.820,0.240),smoothstep(0.58,0.85,t));c=mix(c,vec3(0.910,0.960,0.620),smoothstep(0.84,1.0,t));return c;}",
   "void main(){",
   " vec2 uv=(gl_FragCoord.xy*2.0-uRes)/min(uRes.x,uRes.y);",
   " float t=uTime*0.055;",
   " vec2 d=uv-uMouse;float dist=length(d);",
   " float stir=exp(-dist*dist*2.6)*(0.35+uDisrupt*1.5+uVel*0.7);",
   " float ang=stir*1.4;float ca=cos(ang),sa=sin(ang);",
   " uv=uMouse+mat2(ca,-sa,sa,ca)*d;",
   " uv+=normalize(d+0.0001)*stir*0.12*sin(uTime*2.0+dist*9.0);",
   " vec2 p=uv*1.35;",
   " vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t*0.8));",
   " vec2 r=vec2(fbm(p+3.0*q+vec2(1.7,9.2)+0.30*t),fbm(p+3.0*q+vec2(8.3,2.8)-0.26*t));",
   " float f=fbm(p+3.2*r);",
   " float field=clamp(f*1.25+(q.x-0.5)*0.55+(r.y-0.5)*0.45,0.0,1.0);",
   " vec3 col=palette(field);",
   " float vein=smoothstep(0.015,0.0,abs(fract(field*7.0+r.x*1.5)-0.5)-0.44);",
   " col+=vein*0.10*vec3(0.85,1.0,0.6);",
   " float core=exp(-length(uv-vec2(0.0,-0.25))*1.4)*(0.10+0.05*sin(uTime*0.7));",
   " col+=core*vec3(1.0,0.75,0.35);",
   " col+=exp(-dist*dist*5.0)*(0.05+uDisrupt*0.13)*vec3(0.8,1.0,0.55);",
   " vec2 vg=gl_FragCoord.xy/uRes;",
   " col*=0.72+0.28*smoothstep(1.25,0.35,length(vg-0.5)*1.6);",
   " col*=0.82;",
   " gl_FragColor=vec4(col,1.0);}"
  ].join("\n");
  function sh(type,src){ var s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); return gl.getShaderParameter(s,gl.COMPILE_STATUS)? s:null; }
  var vs=sh(gl.VERTEX_SHADER,VERT), fs=sh(gl.FRAGMENT_SHADER,FRAG), prog=null;
  if(vs&&fs){ prog=gl.createProgram(); gl.attachShader(prog,vs); gl.attachShader(prog,fs); gl.linkProgram(prog); if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) prog=null; }
  if(!prog){ hero.classList.add("no-gl"); return; }
  gl.useProgram(prog);
  var uni={}; ["uRes","uTime","uMouse","uVel","uDisrupt"].forEach(function(n){ uni[n]=gl.getUniformLocation(prog,n); });
  var buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(prog,"p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  var W=0,H=0;
  function resize(){
    var r=hero.getBoundingClientRect(); if(r.width<2) return;
    var dpr=Math.min(window.devicePixelRatio||1,1,900/r.width,820/r.height);
    W=Math.max(2,Math.floor(r.width*dpr)); H=Math.max(2,Math.floor(r.height*dpr));
    canvas.width=W; canvas.height=H; gl.viewport(0,0,W,H);
  }
  var mx=0,my=0,tx=0,ty=0,vel=0,velS=0,disrupt=0,rafId=null,until=0;
  var startT=performance.now()-5200;
  // Warm the shader once. Keep the orbit and pointer physics in phase, but
  // submit no hidden frames while the opaque lake covers the whole product.
  var painted=false;
  function draw(now){
    mx+=(tx-mx)*0.065; my+=(ty-my)*0.065;
    vel*=0.94; disrupt*=0.985; velS+=(vel-velS)*0.12;
    if(painted && document.documentElement.classList.contains('water-preparing'))return;
    painted=true;
    gl.uniform2f(uni.uRes,W,H); gl.uniform1f(uni.uTime,(now-startT)/1000);
    gl.uniform2f(uni.uMouse,mx,my); gl.uniform1f(uni.uVel,velS); gl.uniform1f(uni.uDisrupt,disrupt);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  const paused=()=>document.documentElement.hasAttribute('data-lp-motion-paused');
  function loop(now){ if(paused()){rafId=null;return;} draw(now); rafId=(!document.hidden && now<until)?requestAnimationFrame(loop):null; }
  function refresh(){ resize(); painted=false; draw(performance.now()); }
  window.addEventListener("resize",refresh); refresh();
  if(!reduced) window.addEventListener("pointermove",function(e){
    if(e.pointerType!=="mouse" || document.hidden || paused()) return;
    var r=hero.getBoundingClientRect();
    var nx=(e.clientX/r.width*2-1), ny=1-e.clientY/r.height*2;
    var dx=nx-tx, dy=ny-ty, sp=Math.hypot(dx,dy);
    vel=Math.min(vel+sp*3.2,2.2); disrupt=Math.min(disrupt+sp*0.9,1);
    tx=nx; ty=ny; until=performance.now()+550;
    if(rafId===null) rafId=requestAnimationFrame(loop);
  },{passive:true});
  canvas.addEventListener("webglcontextlost",function(e){e.preventDefault();hero.classList.add("no-gl");});
  /* NB: idle drift — the fluid keeps breathing slowly with no pointer input.
     A gentle orbit feeds the same uniforms the pointer feeds. */
  if(!reduced){
    var heroInView=false, orbitT=0;
    if("IntersectionObserver" in window){ new IntersectionObserver(function(es){ heroInView=es[0].isIntersecting; },{threshold:.05}).observe(hero); } else { heroInView=true; }
    setInterval(function(){
      if(document.hidden||!heroInView||paused()) return;
      orbitT+=0.55;
      var nx=Math.sin(orbitT*0.9)*0.55, ny=Math.cos(orbitT*0.63)*0.38;
      var dx=nx-tx, dy=ny-ty, sp=Math.hypot(dx,dy);
      vel=Math.min(vel+sp*0.55,0.85); disrupt=Math.min(disrupt+sp*0.16,0.4);
      tx=nx; ty=ny; until=performance.now()+1250;
      if(rafId===null) rafId=requestAnimationFrame(loop);
    },850);
  }
})();


})();
