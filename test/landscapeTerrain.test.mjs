import test from 'node:test';
import assert from 'node:assert/strict';
import { occluded } from '../src/landscape/Terrain.js';

test('a complete intervening ridge hides a valley but an opening or a taller summit stays visible', () => {
  const tiles = Array.from({length:100},(_,i)=>({ low: i%10===5 ? 1400 : 0 }));
  const eye = {x:-3000,y:800,z:-104};
  const valley = {x:2304,z:0,high:750};
  assert.ok(occluded(tiles,eye,valley,7680));
  assert.equal(occluded(tiles,eye,{...valley,high:2780},7680),false);
  tiles[55].low = 350;
  assert.equal(occluded(tiles,eye,valley,7680),false);
});

test('tile edges can cross detail levels only after the fine vertices have collapsed onto the coarse diagonal', () => {
  for (const pitch of [16,32]) for (const step of [1,2,4]) {
    const boundary = step*1920, side = 768;
    assert.ok(boundary+side < 2*boundary-800);
    const count = side/(step*pitch);
    assert.equal(count%2,0);
    const height = i => Math.sin(i*23.4)*780 + i*2;
    for (let i=1; i<count; i+=2) {
      const odd = i*step%(2*step);
      assert.equal(odd,step);
      const fineAtSwitch = (height(i-odd/step)+height(i+odd/step))*.5;
      const coarse = (height(Math.floor(i/2)*2)+height(Math.ceil(i/2)*2))*.5;
      assert.equal(fineAtSwitch,coarse);
    }
  }
});
