// Distance to the same travelling front on the projection and its reflection.
export const waveFront = `
  vec3 locateFront(vec2 uv, vec2 origin, float aspect, float wave) {
    vec2 units=vec2(aspect,1.);
    vec2 offset=(uv-origin)*units;
    float radius=length(offset);
    float angle=atan(offset.y,offset.x+.00001);
    float reach=length(max(origin,1.-origin)*units);
    float bend=.009*sin(3.*angle+radius*7.)+.005*sin(9.*angle-radius*12.)
               +.002*sin(23.*angle+radius*6.+sin(13.*angle));
    float behind=mix(-.055,reach+.49,wave)-radius+bend*smoothstep(.015,.19,radius);
    return vec3(radius,angle,behind);
  }
  float remainingNight(float behind) { return 1.-smoothstep(-.006,.105,behind); }
`;

// Alpha is the amount of the night scene that still covers the live product page.
// Use the same front for the refraction, the bright crests and the reveal.
export const liquidSurface = `
  ${waveFront}
  vec4 waveOnPane(vec2 uv, vec2 screenUV, vec3 background) {
    if(wave<=0.) return vec4(background,1.);
    if(wave>=1.) return vec4(0.);

    vec3 front=locateFront(uv,origin,paneSize.x/paneSize.y,wave);
    float radius=front.x, angle=front.y, behind=front.z;
    vec2 outward=vec2(cos(angle),sin(angle));
    if(behind < -.04) return vec4(background,1.);

    // Different wavelengths travel at slightly different speeds. The leading
    // crest is broad, with tighter capillary rings in the receding water.
    float tail=max(behind,0.);
    float pressure=smoothstep(-.035,.012,behind)*exp(-max(behind-.032,0.)*6.9);
    float eddy=sin(angle*19.+radius*12.+1.8*cos(angle*7.-wave*8.));
    float phase=behind*(49.+tail*49.)+.24*eddy;
    float strength=pressure*smoothstep(0.,.035,wave)*(1.-smoothstep(.82,1.,wave));
    float slope=sin(phase)+.28*sin(2.*phase+.62)+.075*cos(3.*phase+eddy);
    vec2 gradient=outward*slope+vec2(-outward.y,outward.x)*.067*eddy;
    vec2 displacement=.073*gradient*strength/max(fwidth(uv)*bufferSize,vec2(.16));
    vec2 refracted=clamp(screenUV+displacement,.0005,.9995);
    vec3 night=texture2D(lake,refracted).rgb;
    vec3 reflected=texture2D(lake,clamp(screenUV-1.45*displacement,.0005,.9995)).rgb;
    float fresnel=pow(clamp(abs(slope)*.825,0.,1.),3.);
    float key=.5+.5*dot(outward,vec2(-.6,.8));
    float light=.24+.76*abs(2.*key-1.);
    float crest=pow(.5+.5*cos(phase+.14*eddy-.6),19.);
    float caustic=pow(.5+.5*cos(phase+.27*eddy+1.05),42.);
    float glint=.63+.37*sin(48.*angle+radius*41.+2.*eddy);
    vec3 film=mix(night*.59,reflected*1.21,fresnel);
    film+=vec3(.15,.22,.30)*fresnel*light;
    film+=vec3(.55,.77,.99)*crest*light*(.68+.32*glint);
    film+=vec3(.66,.83,1.)*caustic*glint;
    float cover=remainingNight(behind);
    return mix(vec4(night*cover,cover),vec4(film,1.),strength);
  }
`;
