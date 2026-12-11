// Distance to the same travelling front on the projection and its reflection.
export const waveFront = `
  vec3 locateFront(vec2 uv, vec2 origin, float aspect, float wave) {
    vec2 units=vec2(aspect,1.);
    vec2 offset=(uv-origin)*units;
    float radius=length(offset);
    float angle=atan(offset.y,offset.x+.00001);
    float reach=length(max(origin,1.-origin)*units);
    float bend=.018*sin(5.*angle+radius*7.)+.009*sin(13.*angle-radius*12.);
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

    float pressure=smoothstep(-.035,.005,behind)*exp(-max(behind-.065,0.)*5.);
    float phase=behind*66.+.35*sin(9.*angle+radius*14.);
    float face=.5+.5*cos(phase);
    float ridge=pow(face,2.9);
    float strength=pressure*smoothstep(0.,.035,wave)*(1.-smoothstep(.81,1.,wave));
    vec2 slope=.068*outward*strength*(sin(phase)+.22*sin(2.*phase+.35));
    vec2 warp=slope/max(fwidth(uv)*bufferSize,vec2(.16));
    vec3 night=texture2D(lake,clamp(screenUV+warp,.0005,.9995)).rgb;
    float flecks=.82+.18*sin(26.*angle+radius*24.+sin(radius*29.));
    float grazing=.66+.34*abs(dot(outward,vec2(-.55,.835)));
    vec3 crest=mix(vec3(.011,.035,.066),vec3(.19,.43,.61),face*face);
    crest=mix(crest,vec3(.74,.88,.97),ridge*grazing*flecks)
          +vec3(.16,.19,.21)*pow(.5+.5*cos(phase+.32),17.);
    float cover=remainingNight(behind);
    return mix(vec4(night*cover,cover),vec4(crest,1.),strength*.97);
  }
`;
