import * as T from '../vendor/range/three-range.module.js';
import { atmosphereGLSL } from './Air.js';
import { treeShadowGLSL } from './Forest.js';
import { waterFragment } from './Water.js';

const SIDE = 768;
// At each fraction of the eye-to-tile segment the bundle of rays spans
// at most two rows by two columns. If all four *minimum* ground heights
// exceed the highest possible ray there, every point is behind a ridge.
// Mirrors start under the terrain and cannot use this test.
export function occluded(tiles, eye, target, extent) {
  const stride = extent / SIDE;
  for (const f of [.35,.6,.8]) {
    const y = eye.y + (target.high-eye.y)*f + 1;
    const x = (eye.x + f*(target.x-eye.x) + extent*.5)/SIDE;
    const z = (eye.z + f*(target.z-eye.z) + extent*.5)/SIDE;
    const a = Math.floor(x), b = Math.floor(x+f);
    const row = Math.floor(z)*stride, end = Math.floor(z+f)*stride;
    if (tiles[row+a].low>y && tiles[row+b].low>y && tiles[end+a].low>y && tiles[end+b].low>y) return true;
  }
  return false;
}
// Switch entire tiles only once all their outside vertices have reached
// the coarser triangle. The next transition starts > one tile farther out.
// The odd/odd vertex sits on the same diagonal as the camera height lookup.
const vertexShader = /* glsl */`
  uniform sampler2D uHeight, uSurface;
  uniform float uSize, uExtent;
  uniform vec3 uEye;
  varying vec3 vWorld;
  varying float vDepth;
  vec2 heights(vec2 grid) {
    vec2 uv = (grid + .5)/uSize;
    return vec2(texture2D(uHeight, uv).r, texture2D(uSurface, uv).r);
  }
  void main() {
    vec2 p = modelMatrix[3].xz + position.xz;
    vec2 g = (p + .5 * uExtent) * (uSize-1.) / uExtent;
    vec2 h = heights(g);
    vec2 delta = abs(p - uEye.xz);
    float stepSize = position.y;
    float boundary = 1920. * stepSize;
    float mixHeight = smoothstep(boundary-800., boundary, max(delta.x,delta.y));
    if (mixHeight > 0. && stepSize < 8.) {
      vec2 odd = mod(g, stepSize * 2.);
      vec2 offset = odd * vec2(1.,-1.);
      h = mix(h, .5 * (heights(g+offset) + heights(g-offset)), mixHeight);
    }
    vDepth = h.y-h.x;
    #ifdef WATER_PASS
      vWorld = vec3(p.x, h.y, p.y);
    #else
      vWorld = vec3(p.x, h.x, p.y);
    #endif
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld,1.);
  }
`;

const fragmentShader = /* glsl */`
  ${atmosphereGLSL}
  ${treeShadowGLSL}
  varying vec3 vWorld;
  varying float vDepth;
  uniform sampler2D uNormals, uCliff, uCanopy, uGravel, uSnow;
  // Blend independent projections. A single xz projection compresses into
  // parallel scratches wherever a valley wall becomes nearly vertical.
  vec4 outcrop(vec3 p, vec3 weights, vec2 warp) {
    vec4 east = texture2D(uCliff, p.zy + warp);
    vec4 top = texture2D(uCliff, p.xz - warp.yx);
    vec4 south = texture2D(uCliff, vec2(-p.x,p.y) + warp.yx);
    return east * weights.x + top * weights.y + south * weights.z;
  }
  void main() {
    vec3 p = vWorld;
    vec2 uv = fieldUV(p.xz);
    vec4 soil = texture2D(uField, uv);
    vec4 normals = texture2D(uNormals, uv);
    vec3 north = normalize(normals.xyz * 2. - 1.);
    float steep = 1.-north.y;
    float moist = soil.b;
    float cover = forestCover(p.y, steep, moist, soil.a);
    vec2 q = p.xz + p.y * vec2(.26,-.31);
    vec2 warp = texture2D(uSkyNoise, q / 6840.).ba - .5;
    vec2 fracture = texture2D(uSkyNoise, vec2(p.z-.64*p.y,p.x+p.z*.42)/1550.).ba - .5;
    vec3 weights = pow(abs(north),vec3(3.));
    weights /= dot(weights,vec3(1.));
    vec4 rock = outcrop(p / 464.,weights, warp * .29 + .053*fracture);
    vec4 grit = texture2D(uGravel, p.xz/51. + warp * .42);
    vec4 tufts = texture2D(uCanopy, p.xz/152. + .09*warp);
    vec4 snow = texture2D(uSnow, q/205. + warp*.04);
    vec4 crags = outcrop(p.zxy / vec3(91.,82.,97.),weights.zxy,fracture*.24);
    if (p.y < uClip) discard;

    float groove = .86*(rock.a-.52) + .67*(crags.a-.5) + .68*warp.y + .43*fracture.y;
    float ridge = .12*soil.a + .16*groove;
    float bare = smoothstep(.20,.41,steep+ridge);
    float drift = .48*(.8-normals.a) + .4*warp.x + .22*fracture.x - .34*groove;
    float snowHeight = uSnowline - 262. + 212.*north.z + 120.*north.x
      + 980. * max(steep-.23,0.) - 1350.*drift + 135.*(snow.a-.5);
    float ice = smoothstep(-64.,63.,p.y-snowHeight)
      * (1.-smoothstep(.37,.63,steep-.46*drift));
    float scree = smoothstep(uSnowline-592., uSnowline-190.,p.y+warp.x*370.);
    vec3 stone = mix(vec3(.219,.232,.251), vec3(.38,.339,.302), soil.a);
    stone *= .93 + .87*groove + .27*fracture.x + .22*(grit.a-.5);
    vec3 meadow = mix(vec3(.56,.49,.31), vec3(.265,.36,.18),smoothstep(.08,.57,moist));
    meadow *= .73 + .43*grit.a + .45*warp.x;
    vec3 base = mix(meadow, stone*1.09, scree);
    float trees = smoothstep(.065,.49,cover + .14*warp.y);
    vec3 woods = vec3(.106,.213,.151) * (.46 + .86*tufts.a + .19*grit.a + .49*warp.x);
    base = mix(base, woods, trees);
    base = mix(base, stone, bare);
    float shore = smoothstep(-6.,0.,vDepth) * (1.-smoothstep(.08,.3,steep));
    base = mix(base, vec3(.52,.481,.379)*(.6+.72*grit.a),shore);
    base = mix(base, vec3(.91,.948,.99) * (.84+.22*snow.a+.11*groove), ice);
    vec2 detail = mix(grit.rg, tufts.rg,trees);
    detail = mix(detail, .62*rock.rg + .38*crags.rg, bare);
    detail = mix(detail,snow.rg,ice);
    vec3 n = normalize(north + vec3(detail.x-.5,0.,detail.y-.5)*mix(1.62,.62,ice));
    float occlusion = treeShadow(p);
    float sun = sunlight(p) * (1.-.69*occlusion);
    float diffuse = max(0.,dot(n,uSun));
    float ao = (.38 + .72*normals.a)*(1.-.36*occlusion);
    vec3 ambient = mix(vec3(.32,.41,.55),vec3(.088,.142,.236), uNight);
    ambient *= (.54 + .46*north.y) * ao * (1.-.32*uStorm);
    vec3 direct = uLight * sun * (1.17*diffuse + .042) * (.74 + .31*ao);
    vec3 lit = base * (ambient + direct);
    lit += resonance(p) * (.23 + .68*soil.a + .37*bare) * (.88-.42*ice);
    lit = lit / (1.+max(lit-.71,vec3(0.))*.83);
    gl_FragColor = vec4(aerial(lit,p),1.);
  }
`;

function grid(pitch, stride) {
  const n = SIDE / (pitch * stride);
  const vertices = [], indices = [];
  for (let z=0; z<=n; z++) for (let x=0; x<=n; x++) {
    vertices.push(x * pitch * stride, stride, z * pitch * stride);
    if (z < n && x < n) {
      const a = z * (n+1) + x, b = a + n+1;
      indices.push(a,b,a+1, a+1,b,b+1);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  return geometry;
}

let images;
export function surfaceImages() {
  images ??= Promise.all(['cc0-rock029','cc0-ground022','proc-canopy','proc-snow'].map(async name => {
    const image = new Image();
    image.src = new URL('../assets/range/v2/textures/' + name + '.webp', import.meta.url);
    await image.decode();
    return image;
  }));
  return images;
}

export function createTerrain(scene, region, uniforms, surfaces) {
  const { size, extent } = region;
  const textures = [];
  function add(name, texture) {
    uniforms[name] ??= {};
    uniforms[name].value = texture;
    texture.needsUpdate = true;
    textures.push(texture);
  }
  for (const [name, data] of [['uField',region.field],['uNormals',region.normals],['uFlow',region.flow]]) {
    const tex = new T.DataTexture(data,size,size);
    tex.magFilter = tex.minFilter = T.LinearFilter;
    add(name,tex);
  }
  add('uHeight', new T.DataTexture(region.ground,size,size,T.RedFormat,T.FloatType));
  add('uSurface', new T.DataTexture(region.water,size,size,T.RedFormat,T.FloatType));
  surfaces.forEach((image,i) => {
    const tex = new T.Texture(image);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    add(['uCliff','uGravel','uCanopy','uSnow'][i],tex);
  });
  const land = new T.ShaderMaterial({ vertexShader,fragmentShader,uniforms });
  const water = new T.ShaderMaterial({
    vertexShader,fragmentShader:waterFragment,uniforms,defines:{ WATER_PASS:1 },side:T.DoubleSide,
  });
  const levels = [1,2,4,8].map(step => grid(extent/(size-1),step));
  const frustum = new T.Frustum(), projection = new T.Matrix4();
  const tiles = region.tiles.map(t => {
    function mesh(material) {
      const m = new T.Mesh(levels[0],material);
      m.position.set(t.x,0,t.z);
      m.updateMatrix();
      m.matrixAutoUpdate = m.frustumCulled = m.visible = false;
      return m;
    }
    const box = new T.Box3(new T.Vector3(t.x,t.low,t.z), new T.Vector3(t.x+SIDE,t.high,t.z+SIDE));
    return { ...t, box, ground:mesh(land), lake:t.count ? mesh(water) : null };
  });
  const basin = region.landmarks.find(p => p.type === 'lake');
  // Only the frustum's active set is submitted to Three. All instances
  // point to four immutable grids. Front-to-back submission uses early Z.
  function update(camera, reflecting = false) {
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const { x,z } = camera.position;
    let plane = null, best = 0;
    for (const t of tiles) {
      const dist = Math.max(Math.abs(x-t.x-SIDE/2), Math.abs(z-t.z-SIDE/2))-SIDE/2;
      const visible = frustum.intersectsBox(t.box) &&
        (reflecting || dist < 1850 || !occluded(tiles,camera.position,t,extent));
      const geo = levels[dist<1920 ? 0 : dist<3840 ? 1 : dist<7680 ? 2 : 3];
      for (const m of [t.ground,t.lake]) {
        if (!m) continue;
        const show = visible && (!reflecting || (m===t.ground && t.high>=uniforms.uClip.value));
        if (show !== m.visible) {
          m.visible = show;
          if (show) scene.add(m);
          else scene.remove(m);
        }
        if (show) {
          m.geometry = geo;
          m.renderOrder = Math.floor(dist / 200) + (m===t.lake ? 100 : 0);
        }
      }
      if (!t.lake?.visible || t.level >= camera.position.y) continue;
      const score = t.count / (600 + Math.max(0,dist))**2;
      if (score > best) {
        best = score;
        plane = Math.abs(t.level-basin.y)<12 ? basin.y : t.level;
      }
    }
    return plane;
  }
  return {
    update,
    dispose() {
      for (const t of tiles) {
        scene.remove(t.ground);
        if (t.lake) scene.remove(t.lake);
      }
      for (const resource of [...levels,...textures,land,water]) resource.dispose();
    },
  };
}
