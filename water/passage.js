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
  vec4 waveOnPane(vec2 uv, vec2 screenUV, vec3 background, vec2 uvScale) {
    if(wave<=0.) return vec4(background,1.);
    if(wave>=1.) return vec4(0.);

    vec3 front=locateFront(uv,origin,paneSize.x/paneSize.y,wave);
    float radius=front.x, angle=front.y, behind=front.z;
    vec2 outward=vec2(cos(angle),sin(angle));
    // A bead catches the sky before the first crest. Smaller droplets lift
    // from that crest, slow down and merge back into it. The monitor shares
    // the same origin, distances, refraction and timing as the projection.
    if(behind<.018 && behind>-.21 && wave<.72){
      vec2 point=outward*radius;
      vec2 offset=point;
      float bead=.048*(1.-smoothstep(.025,.063,wave));
      if(wave>.043 && radius>.057){
        const float sector=6.2831853/13.;
        float id=floor((angle+3.14159265)/sector);
        float seed=fract(sin(7.32+id*46.2)*735.31);
        float theta=(id+.25+.5*seed)*sector-3.14159265;
        float life=clamp((wave-.045-seed*.04)/(.23+.46*seed),0.,1.);
        float arc=4.*life*(1.-life);
        float flight=mix(-.055,length(max(origin,1.-origin)*vec2(16./9.,1.))+.49,wave);
        vec2 center=vec2(cos(theta),sin(theta))*(flight+arc*(.05+.126*seed));
        offset=point-center;
        bead=(.008+.018*seed)*arc;
      }
      if(bead>.001 && dot(offset,offset)<bead*bead){
        vec2 normal=offset/bead;
        float edge=length(normal);
        float facing=sqrt(max(.0,1.-edge*edge));
        vec3 glass=sampleLake(clamp(screenUV-.053*normal*facing/max(uvScale,vec2(.16)),.001,.999));
        float key=dot(normal,vec2(-.55,.83));
        float highlight=1.-smoothstep(.04,.29,length(normal-vec2(-.32,.52)));
        float rim=smoothstep(.54,.91,edge)*(.57+.43*abs(key));
        vec3 color=glass*(.62-.24*key)+vec3(.54,.78,1.)*(rim+1.3*highlight);
        float opacity=(1.-smoothstep(.85,1.,edge))*smoothstep(.0,.009,wave);
        background=mix(background,color,opacity);
        if(behind<-.034)return vec4(background,1.);
      }
    }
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
    vec2 displacement=.073*gradient*strength/max(uvScale,vec2(.16));
    vec2 refracted=clamp(screenUV+displacement,.0005,.9995);
    vec3 night=sampleLake(refracted);
    vec3 reflected=sampleLake(clamp(screenUV-1.45*displacement,.0005,.9995));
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
