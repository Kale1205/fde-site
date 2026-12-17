// Camera exposure follows Tokyo, including seasonal day length. This function is
// also serialized into the initial <head>, before the first poster can be requested.
// Solar coordinates: Meeus equations of time and apparent declination, JST UTC+9.
// The civil-day origin is Tokyo's, even if the visitor is on the previous date.
export function skylight(epoch, minuteOverride) {
  const day = 86400000, jst = 9 * 3600000;
  const local = epoch + jst;
  const midnight = Math.floor(local / day) * day;
  const minute = Number.isFinite(minuteOverride) ? minuteOverride : (local - midnight) / 60000;
  const rad = Math.PI / 180;
  const {cos,sin,asin,acos,tan,min,max} = Math;
  const T = ((midnight - jst) / day - 10957) / 36525;
  const omega = (125.04 - 1934.136 * T) * rad;
  const tilt = (23.439291 - T*(.01300417 + T*(.00000016 - T*.00000050)) + .00256 * cos(omega)) * rad;
  const anomaly = (357.52911 + T * (35999.05029 - .0001537*T)) * rad;
  const mean = (280.46646 + T * (36000.76983 + .0003032*T)) * rad;
  const center = (1.914602-T*(.004817+.000014*T))*sin(anomaly)
    + (.019993-.000101*T)*sin(2*anomaly) + .000289*sin(3*anomaly);
  const apparent = mean + (center - .00569 - .00478*sin(omega))*rad;
  const dec = asin(sin(tilt)*sin(apparent));
  const ecc = .016708634 - T*(.000042037+.0000001267*T);
  const y = tan(tilt/2)**2;
  const eq = (y*sin(2*mean)-2*ecc*sin(anomaly)+4*ecc*y*sin(anomaly)*cos(2*mean)
    - y*y*sin(4*mean)/2-1.25*ecc*ecc*sin(2*anomaly))*4/rad;
  const lat = 35.6581*rad, longitude = 139.7414;
  const noon = 720 - 4*(longitude-135) - eq;
  const A=sin(lat)*sin(dec), B=cos(lat)*cos(dec);
  const half = acos((cos(90.833*rad)-A)/B)*4/rad;
  const rise = noon-half, set = noon+half;
  const height=asin(A+B*cos((minute-noon)*rad/4))/rad;
  const east=minute<noon, clearance=east ? minute-rise : set-minute;
  // Each lighting rig casts a different real grille shadow onto the floor.
  // Exposure varies continuously between the selected camera takes.
  const edge=min(145,half*.395);
  const period=clearance < -17 ? 'night' : clearance < edge ? (east ? 'dawn':'amber') : 'day';
  function fade(t) { const a=max(0,min(1,t));return a*a*(3-2*a); }
  const sunlight=period==='night'?.77+.20*fade((height+31)/28)
    :period==='day'?.88+.12*fade((clearance-edge)/(half-edge))
    :.51+.46*fade((clearance+17)/(edge*.79));
  const exposure=sunlight*({dawn:.85,day:.83,amber:.85,night:.88})[period];
  return {period,minute,rise,set,noon,height,exposure};
}
