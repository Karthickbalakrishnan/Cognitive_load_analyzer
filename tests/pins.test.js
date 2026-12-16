import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutPins } from '../src/utils/pins.js';
import { buildSampleResult } from '../src/services/sample.js';

const box = { x: 0, y: 12.8, w: 25, h: 72.5 };

test('a lone marker sits at the centre of its box', () => {
  const [pin] = layoutPins([{ id: 'a', bbox: { x: 10, y: 20, w: 20, h: 10 } }]);
  assert.deepEqual(pin, { id: 'a', x: 20, y: 25 });
});

test('issues without a box get no marker', () => {
  assert.equal(layoutPins([{ id: 'a', bbox: null }]).length, 0);
});

test('markers that share a box are separated so each can be clicked', () => {
  const pins = layoutPins([
    { id: 'a', bbox: box },
    { id: 'b', bbox: box },
    { id: 'c', bbox: box },
  ]);
  for (let i = 0; i < pins.length; i += 1) {
    for (let j = i + 1; j < pins.length; j += 1) {
      const apart = Math.abs(pins[i].x - pins[j].x) >= 4 || Math.abs(pins[i].y - pins[j].y) >= 5.5;
      assert.ok(apart, `${pins[i].id} and ${pins[j].id} overlap`);
    }
  }
  // the first (most severe) marker keeps the centre position
  assert.deepEqual([pins[0].x, pins[0].y], [12.5, 49.05]);
});

test('no two markers overlap in the bundled sample', () => {
  const pins = layoutPins(buildSampleResult().issues);
  assert.equal(pins.length, 6);
  for (let i = 0; i < pins.length; i += 1) {
    for (let j = i + 1; j < pins.length; j += 1) {
      const apart = Math.abs(pins[i].x - pins[j].x) >= 4 || Math.abs(pins[i].y - pins[j].y) >= 5.5;
      assert.ok(apart, `${pins[i].id} and ${pins[j].id} overlap`);
    }
  }
});
