import { CLOUD_GLSL } from './Sky.js';

function fade(a, b, v) {
  const f = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return f * f * (3 - 2 * f);
}

// Same habitat and treeline for canopy shading and individual trees.
export function forestDensity(height, slope, moisture, rock, snowline) {
  return (.16 + .81 * fade(.12, .49, moisture))
    * (1 - .79 * fade(.76, 1, moisture))
    * (1 - fade(snowline - 590, snowline - 210, height))
    * (1 - fade(.09, .33, slope)) * (1 - .64 * fade(.55, 1, rock));
}

export const atmosphereGLSL = /* glsl */`
  uniform vec3 uSun, uLight, uHorizon, uZenith, uEye;
  uniform float uTime, uNight, uStorm, uWind, uEnergy, uBeat, uAttack, uPhrase, uTransition;
  uniform float uTreble, uBass, uSeed, uSnowline, uQuality, uReducedMotion, uClip, uMist;
  uniform float uBands[16], uEcho[16], uLean;
  uniform vec3 uLead;
  uniform float uExtent, uSize;
  uniform sampler2D uField, uFlow;
  ${CLOUD_GLSL}

  vec2 fieldUV(vec2 point) {
    return .5 + (point / uExtent) * (1. - 1. / uSize);
  }
  // Packed unsigned metres with a 1/8 metre vertical quantisation. Hardware
  // bilinear interpolation is linear after unpacking, including byte carries.
  float elevation(vec4 field) {
    return dot(field.rg, vec2(8160., 31.875)) - 1024.;
  }
  float forestCover(float height, float slope, float moisture, float rock) {
    return (.16 + .81 * smoothstep(.12, .49, moisture))
      * (1. - .79 * smoothstep(.76, 1., moisture))
      * (1. - smoothstep(uSnowline - 590., uSnowline - 210., height))
      * (1. - smoothstep(.09, .33, slope)) * (1. - .64 * smoothstep(.55, 1., rock));
  }
  float sunlight(vec3 world) {
    float shade = 0.;
    #ifdef FOREST_PASS
      float strideM = 115.;
      const int limit = 5;
    #else
      float strideM = 28.;
      const int limit = 12;
    #endif
    for (int k = 0; k < limit; k++) {
      vec3 q = world + uSun * strideM;
      float terrain = elevation(textureLod(uField, fieldUV(q.xz),0.));
      shade = max(shade, smoothstep(-.065, .115, (terrain - q.y - 3.) / strideM));
      #ifdef FOREST_PASS
        strideM *= 2.62;
      #else
        strideM *= 1.65 + .22 * (2. - uQuality);
        if (strideM > 5900.) break;
      #endif
    }
    return (1. - .92 * shade) * (1. - .72 * cloudShadow(world));
  }
  // Project the spectrum into irregular rock exposures. The high-frequency
  // lights keep their coordinates as the camera moves. The longer wave
  // crosses contours on beats. There is no screen-space trace.
  vec3 resonance(vec3 p) {
    vec2 q = (p.xz + p.y * vec2(.45,-.66)) * .000186 + uSeed;
    vec2 n = texture2D(uSkyNoise, q).ba;
    float band = clamp(15. * n.x + .9 * sin(p.y * .003), 0., 14.99);
    int i = int(band);
    float gain = mix(uBands[i], uBands[i+1], fract(band));
    // Sparse sites emerge where two independent scales of rock intersect.
    // A large face should never act as a single lamp.
    vec2 seam = textureLod(uSkyNoise, (p.xz * vec2(.72,-.91) + vec2(.31,.18)*p.y) / 1940.,0.).ba;
    float ore = smoothstep(.60,.82,n.y + .10 * (n.x-.5))
      * smoothstep(.29,.74,seam.x + .28 * (seam.y-.5));
    float wave = .5 + .5 * sin(dot(p,vec3(.0023,.008,.001)) - skyClock() * .95 + n.x * 4.);
    float k = ore * (.22 + .78 * wave * wave) * (.17 + gain * .99)
      * (.64 * uEnergy + .38 * uBeat + .95 * uAttack + .34 * gain);
    vec3 hue = mix(vec3(.025,.86,.81), vec3(1.,.48,.11), smoothstep(.50,.59,n.x));
    vec3 flecks = hue * min(.81,k) * (.92-.22*uNight) * (1. - .8 * uReducedMotion);

    // Three responses share one slow envelope. Each follows the same rock
    // coordinates on the ground, the trees above it and the reflected pass.
    // Only the sparse mineral flecks above follow short attacks directly.
    float high = smoothstep(uSnowline-830.,uSnowline-240.,p.y + 315. * (n.y-.5));
    float low = 1. - smoothstep(440.,970.,p.y + 290. * (seam.x-.5));
    float echo = mix(uEcho[i],uEcho[i+1],fract(band));
    float fold = smoothstep(.31,.72,seam.y + .44 * (n.x-.5));
    float hem = 1. - smoothstep(.025,.19,abs(n.y + .22 * (seam.x-.5) - .56));
    float side = dot(vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x),
                     normalize(p-cameraPosition));
    float ridge = uLead.y + uLean * clamp(3. * side,-1.,1.);
    vec3 banks = vec3(.49,.203,.057) * uLead.x * low * (.25 + .75 * fold);
    vec3 faces = vec3(.04,.38,.31) * ridge * (1.-.78*low) * (1.-.72*high) * fold;
    vec3 peaks = vec3(.17,.30,.51) * uLead.z * high * (.15 + .85 * (1.-fold));
    // The held contour and its later, narrower rim read two different
    // instants in the same band. No clock-driven travel in this layer.
    float facets = (.27 + .56 * gain) * smoothstep(.24,.73,n.y)
                 + hem * (.24 + .69 * echo);
    return flecks + (banks + faces + peaks) * facets;
  }

  vec3 aerial(vec3 color, vec3 world) {
    vec3 path = world - cameraPosition;
    float d = max(length(path), .01);
    vec3 ray = path / d;
    float toward = max(dot(ray, uSun), 0.);
    float glare = pow(toward, 9.);
    float mid = cameraPosition.y + path.y * .5;
    float density = exp(-max(mid - 600.,0.) * .00047);
    float optical = d * (.000076 + .00012 * uStorm) * (.36 + density);
    float fog = 0.;
    float shafts = 0.;
    #ifdef FOREST_PASS
      const int count = 3;
    #else
      const int count = 9;
    #endif
    float steps = min(float(count), 3. + 3. * uQuality);
    // Integrate over actual terrain, not the visible fragment height. Cold
    // air collects immediately over wet ground, the deck has a level cap.
    for (int j=0; j<count; ++j) {
      if (float(j) >= steps) break;
      float t = (float(j) + .5) / steps;
      vec3 p = cameraPosition + t * path;
      if (p.y > 3880.) continue;
      vec4 basin = textureLod(uField, fieldUV(p.xz),0.);
      float h = max(p.y - elevation(basin), 0.);
      vec2 upstream = textureLod(uFlow,fieldUV(p.xz),0.).rg*2.-1.;
      vec2 a = p.xz - skyClock() * vec2(4.8,2.8)
        + upstream * (160. + 90. * sin(.042*skyClock() + p.y*.0013));
      vec2 billow = textureLod(uSkyNoise, a / 8830. + vec2(.00008,-.00004)*p.y,0.).ba;
      float n = billow.x + .29 * (billow.y - .5);
      float layer = 900. + uMist * 710. + 310. * (n - .5);
      float pool = (1. - smoothstep(38., 220. + 330. * uMist, h)) * (.2 + .8 * basin.b);
      float bank = (1. - smoothstep(60.,340.,abs(p.y-layer))) * smoothstep(.26,.73,n);
      float deck = 1. - smoothstep(170.,510.,abs(p.y - cloudBase() - 320.));
      fog += pool * (.17 + n) + bank * (.17 + 1.48 * uMist)
        + deck * smoothstep(.51,.75,textureLod(uSkyNoise, cloudUv(p.xz),0.).b + .23*uStorm) * (1. + uStorm);
      shafts += smoothstep(.49,.7,n) * (.18 + pool);
    }
    optical += d * fog / steps * (.000065 + .00078 * uMist);
    float edge = max(abs(world.x), abs(world.z)) / uExtent;
    optical += 3. * smoothstep(.414,.50,edge);
    vec3 haze = mix(uHorizon*vec3(.52,.69,.95),uZenith, .24*(1.-uNight));
    vec3 scatter = mix(haze,uHorizon, smoothstep(.28,2.7,optical));
    float glow = smoothstep(.09,.31,uSun.y)*(1.-smoothstep(.31,.62,uSun.y));
    scatter += glow * vec3(.32,.123,.019) * (1.-uNight) * (1.-uStorm)
      * smoothstep(.14,.87,fog/steps);
    scatter += uLight * glare * (.14 + .58 * shafts / steps) * (1. - .6 * uStorm);
    return mix(color, scatter, 1. - exp(-optical));
  }
`;
