import { generateRegion } from './Region.js';

// These maps are shared by all topology levels. Normals, humidity, flow
// and the horizon lookup must not be resampled on a per-tile basis.
self.onmessage = ({ data: { seed, size } }) => {
  const region = generateRegion(seed, size);
  const { ground, water, moisture, rock, flowX, flowZ, foam, extent } = region;
  const normals = new Uint8Array(size * size * 4);
  const field = new Uint8Array(normals.length);
  const flow = new Uint8Array(normals.length);
  const pitch = extent / (size - 1);
  for (let z = 0, i = 0; z < size; z++) {
    for (let x = 0; x < size; x++, i++) {
      const j = 4 * i;
      const h = Math.max(0, Math.min(65535, Math.round((ground[i] + 1024) * 8)));
      field[j] = h >> 8;
      field[j+1] = h & 255;
      field[j+2] = Math.round(moisture[i] * 255);
      field[j+3] = Math.round(rock[i] * 255);
      const a = ground[x ? i-1 : i], b = ground[x<size-1 ? i+1 : i];
      const c = ground[z ? i-size : i], d = ground[z<size-1 ? i+size : i];
      const dx = a - b, dz = c - d;
      const scale = 127.5 / Math.sqrt(dx*dx + dz*dz + 4*pitch*pitch);
      normals[j] = 128 + dx * scale;
      normals[j+1] = 128 + 2 * pitch * scale;
      normals[j+2] = 128 + dz * scale;
      normals[j+3] = Math.max(36, Math.min(255, 210 - (a+b+c+d-4*ground[i]) * 27 / pitch));
      flow[j] = 128 + flowX[i] * 127;
      flow[j+1] = 128 + flowZ[i] * 127;
      flow[j+2] = 255 * foam[i];
      // Smooth hydraulic grade across triangle edges. Restrict to
      // neighbouring channels so dry-ground sentinels never make surf.
      let steep = 0;
      if (foam[i] > .08) {
        for (const n of [i-1,i+1,i-size,i+size]) {
          if (water[n] > ground[n]) steep = Math.max(steep,Math.abs(water[i]-water[n])/pitch);
        }
      }
      flow[j+3] = Math.round(255 * Math.min(1,steep));
    }
  }

  const tiles = [];
  const span = 768 / pitch;
  for (let z=0; z<size-1; z+=span) for (let x=0; x<size-1; x+=span) {
    let high = -Infinity, low = Infinity, count = 0, surface = 0;
    for (let j=z; j<=z+span; j++) for (let i=j*size+x; i<=j*size+x+span; i++) {
      high = Math.max(high, ground[i], water[i]);
      low = Math.min(low, ground[i]);
      if (water[i] > ground[i]) {
        surface += water[i];
        count++;
      }
    }
    tiles.push({ x: x*pitch-extent/2, z: z*pitch-extent/2, high, low, count, level: count ? surface/count : null });
  }
  const result = { seed, size, extent, ground, water, moisture, rock, snowline: region.snowline,
    landmarks: region.landmarks, field, normals, flow, tiles };
  self.postMessage(result, [ground, water, moisture, rock, field, normals, flow].map(a => a.buffer));
};
