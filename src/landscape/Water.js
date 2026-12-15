import { atmosphereGLSL } from './Air.js';

// The mirror pass belongs to a single basin. Away from its elevation (or
// outside the reflected frustum), intersect the reflected ray with the real
// catchment. This also works on a sloping reach without another render pass.
export const waterFragment = /* glsl */`
  ${atmosphereGLSL}
  uniform sampler2D uMirror;
  uniform mat4 uReflection;
  uniform float uLevel;
  varying vec3 vWorld;
  varying float vDepth;

  vec3 catchment(vec3 origin, vec3 ray) {
    vec3 sky = mix(uHorizon, uZenith, 1. - exp(-3.3 * max(0., ray.y)));
    float stepM = uExtent / (uSize - 1.);
    float distanceM = stepM * .76;
    float previous = 0.;
    vec3 bankColor = sky;
    float cover = 0.;
    for (int i = 0; i < 17; ++i) {
      vec3 p = origin + distanceM * ray;
      if (p.y > 4000. || max(abs(p.x), abs(p.z)) > uExtent * .49) break;
      vec4 field = textureLod(uField, fieldUV(p.xz), 0.);
      float penetration = (elevation(field) - p.y) / max(distanceM, 25.);
      float coverage = smoothstep(-.039, .035, penetration);
      if (coverage > cover) {
        // Refine the first crossing before estimating slope and vegetation.
        for (int j = 0; j < 3; ++j) {
          float d = (previous + distanceM) * .5;
          vec3 test = origin + ray * d;
          if (elevation(textureLod(uField, fieldUV(test.xz), 0.)) > test.y) distanceM = d;
          else previous = d;
        }
        p = origin + distanceM * ray;
        vec2 uv = fieldUV(p.xz);
        field = textureLod(uField, uv, 0.);
        vec2 e = vec2(1. / uSize, 0.);
        float x = elevation(textureLod(uField, uv - e.xy, 0.)) - elevation(textureLod(uField, uv + e.xy, 0.));
        float z = elevation(textureLod(uField, uv - e.yx, 0.)) - elevation(textureLod(uField, uv + e.yx, 0.));
        vec3 normal = normalize(vec3(x, stepM * 2., z));
        float forest = forestCover(p.y, 1. - normal.y, field.b, field.a);
        float snow = smoothstep(uSnowline - 65., uSnowline + 170., p.y) * smoothstep(.38,.92,normal.y);
        vec3 bank = mix(vec3(.38,.355,.31), vec3(.057,.135,.107), forest);
        bank = mix(bank, vec3(.86,.93,.99), snow);
        float key = max(0., dot(normal, uSun)) * (1. - .68 * cloudShadow(p));
        bank *= (.45 + .8 * key * uLight) * (1. - .57 * uNight);
        bankColor = mix(bank, uHorizon, 1. - exp(-distanceM * (.00013 + .00018 * uStorm)));
        cover = coverage;
        if (cover >= 1.) break;
      }
      previous = distanceM;
      distanceM = distanceM * (1.68 - .125 * uQuality) + stepM;
      if (distanceM > 9800.) break;
    }
    if (ray.y > .03) {
      vec2 skyPoint = origin.xz + ray.xz * max(0., cloudBase() + 400. - origin.y) / ray.y;
      float cloud = textureLod(uSkyNoise, cloudUv(skyPoint), 0.).b;
      float bank = smoothstep(.53,.77,cloud + .25 * uStorm);
      sky = mix(sky, uHorizon * .66 + uLight * (.27 - .21 * uNight), bank);
    }
    return mix(sky, bankColor, cover);
  }

  vec3 reflection(vec3 ray, vec2 ripple) {
    float matchLevel = 1. - smoothstep(.35, 3., abs(vWorld.y - uLevel));
    vec4 projected = uReflection * vec4(vWorld, 1.);
    float coverage = 0.;
    vec3 sampleColor = vec3(0.);
    if (matchLevel > .0 && projected.w > .0 && uLevel > -9999.) {
      // Project normal perturbations into the current camera basis. Motion
      // lives in metres and keeps its direction through pans and bank turns.
      vec2 offset = (mat3(viewMatrix) * vec3(ripple.x, 0., ripple.y)).xy;
      vec2 uv = projected.xy / projected.w + vec2(-offset.x, offset.y) * .41;
      vec2 border = min(uv, 1. - uv);
      coverage = matchLevel * smoothstep(.001,.033,min(border.x, border.y));
      sampleColor = textureLod(uMirror, clamp(uv,.001,.999), 0.).rgb;
    }
    if (coverage < 1.) sampleColor = mix(catchment(vWorld, ray), sampleColor, coverage);
    return sampleColor;
  }

  // Sample the shared noise at two independent scales. Crossfading between
  // advected phases prevents indefinite shearing at confluences on long songs.
  vec2 transported(vec2 p, vec2 speed, float t) {
    float a = fract(t / 5.5), b = fract(t / 5.5 + .5);
    vec2 x = textureLod(uSkyNoise, (p - a * 5.5 * speed) / 213., 0.).ba;
    vec2 y = textureLod(uSkyNoise, (p - b * 5.5 * speed) / 213. + .373, 0.).ba;
    return mix(y, x, 1. - abs(2. * a - 1.));
  }
  void main() {
    vec2 p = vWorld.xz;
    vec3 dx = dFdx(vWorld), dy = dFdy(vWorld);
    float pixel = max(length(dx), length(dy));
    if (vDepth <= 0. || vWorld.y < uClip) discard;
    vec4 hydro = textureLod(uFlow, fieldUV(p), 0.);
    vec2 flow = hydro.rg * 2. - 1.;
    float speed = smoothstep(.035,.88,length(flow));
    float whitewater = smoothstep(.27,.95,hydro.b);
    float t = skyClock();
    vec3 eye = normalize(cameraPosition - vWorld);
    float light = sunlight(vWorld);

    // Wind waves move independently of the stream. Suppress wavelengths
    // below a pixel rather than letting them glitter or form moiré at range.
    vec2 axis = normalize(vec2(1., .24 + .37 * sin(uSeed)));
    vec2 wind = vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)));
    vec2 swell = textureLod(uSkyNoise, (wind - vec2(1.43,.04) * t) / vec2(274.,622.), 0.).ba;
    vec2 advect = transported(p, flow * (1.8 + 3.4 * whitewater), t);
    vec2 chop = textureLod(uSkyNoise, (wind - vec2(.74,-.12) * t) / vec2(54.,171.), 0.).ba;
    float detail = 1. - smoothstep(.28, 2.1, pixel);
    float middle = 1. - smoothstep(1.7, 10., pixel);
    vec2 ripple = (swell - .5) * vec2(.42, .59) * middle
      + (chop.yx - .5) * .75 * detail + (advect - .5) * speed * middle;
    float rough = .041 + .044 * uWind + .085 * uStorm + .10 * whitewater;
    float accent = (uAttack + .4 * uBeat) * (1. - .86 * uReducedMotion);
    float strikes = smoothstep(.68,.90,advect.x + .24 * (swell.y - .5));
    ripple *= rough + .058 * strikes * accent;
    vec3 normal = normalize(vec3(ripple.x, 1., ripple.y));
    vec3 ray = reflect(-eye, normal);
    ray.y = abs(ray.y);
    vec3 reflected = reflection(ray, ripple);

    // Beer attenuation exposes a pale gravel bed in shallows. Turquoise
    // pools deepen toward blue, with a slower falloff through clear lakes.
    float depth = vDepth / max(.34,eye.y);
    vec3 bed = mix(vec3(.37,.35,.27),vec3(.61,.57,.46),advect.y);
    vec3 water = mix(vec3(.061,.405,.365),vec3(.019,.147,.209),1. - exp(-depth * .081));
    water = mix(water, bed, exp(-depth * 1.17));
    water *= (.4 + .68 * light) * mix(vec3(1.),vec3(.36,.48,.63),uNight);
    float fresnel = (.13 + .79 * pow(1. - clamp(dot(eye,normal),0.,1.), 3.4))
      * (1. - .18 * speed - .38 * whitewater);
    vec3 color = mix(water, reflected, fresnel);
    // Echo the warm basin light only where an actual shallow bed is
    // visible. Keep the deep lake dark and the transient glints separate.
    float shelf = 1. - smoothstep(1., 14., vDepth);
    color += vec3(.48,.205,.056) * uLead.x * shelf * (.24 + .76*swell.y);

    // A narrow lunar/sun trail and sparse transient glints. The same local
    // light visibility as the land lets ridges interrupt the reflected disc.
    float cosine = clamp(dot(ray, uSun), .0, 1.);
    float spread = .00043 + .19 * rough * rough;
    float glint = exp((cosine - 1.) / spread);
    float glitter = smoothstep(.31,.78,chop.y) * detail + .45 * (1. - detail);
    float lateral = dot(ray.xz, vec2(-uSun.z, uSun.x));
    float trail = exp((cosine - 1.) / (spread * 8.) - lateral * lateral / spread);
    color += uLight * light * glint * (.34 + glitter * (.65 + .44 * accent));
    color += uLight * light * trail * (.035 + .45 * glitter * glitter) * (.23 + .77 * middle);
    color += vec3(.41,.86,.83) * strikes * accent * detail * (.055 + .13 * glitter);

    // Plunging water carries a continuous aerated core. Outside the plunge,
    // the same signal breaks into streaks and small patches at gravel bars.
    float shallows = 1. - smoothstep(.1,1.65,vDepth);
    float fall = smoothstep(.13,.83,hydro.a) * smoothstep(.19,.74,hydro.b);
    vec2 frothNoise = transported(p * 11.7,flow * 31.5,t);
    float bubbles = mix(.5,frothNoise.y,1. - smoothstep(.055,.55,pixel));
    float lace = mix(.46,advect.y * .55 + chop.y * .17 + bubbles * .28,middle);
    float surf = (.19 * uWind + .38 * speed) * shallows;
    float foam = smoothstep(.59,.92,lace + .17 * whitewater + surf * .36) * (whitewater + surf);
    foam = clamp(.70 * foam + .12 * whitewater, 0., .85);
    // Falling ribbons are stretched away from the crest. This coordinate
    // uses world elevation so a steep drop retains visible downward motion.
    float down = (vWorld.y + 25. * t) * .0023;
    float curl = .013 * (advect.y - .5) + .006 * (swell.y - .5);
    // Project onto the vertical rock face. Multiplying world position by
    // changing flow vectors would shear strands at each change of grade.
    vec2 ribbons = mix(
      textureLod(uSkyNoise, vec2(p.x * .006 + curl, down), 0.).ba,
      textureLod(uSkyNoise, vec2(p.y * .006 + curl, down), 0.).ba,
      smoothstep(.42,.76,abs(flow.x)));
    float threads = smoothstep(.23,.70, .62 * ribbons.y + .38 * ribbons.x);
    foam = mix(foam, .38 + .54 * threads, fall);
    vec3 froth = (.55 + .41 * light) * (.71 + .29 * bubbles + .16 * threads)
      * mix(vec3(.88,.99,1.),vec3(.43,.57,.71),uNight);
    color = mix(color, froth, foam);
    gl_FragColor = vec4(aerial(color, vWorld), 1.);
  }
`;
