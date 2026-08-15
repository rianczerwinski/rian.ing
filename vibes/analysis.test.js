import assert from 'node:assert/strict';
import test from 'node:test';
import { fingerprintPixels } from './analysis.js';
import { oklabDistance } from './color.js';

function pixels(colors) {
  return {
    width: 3,
    height: 3,
    data: new Uint8ClampedArray(colors.flatMap(color => [...color, 255])),
  };
}

const orderedColors = [
  [255, 0, 0], [0, 255, 0], [0, 0, 255],
  [255, 255, 0], [0, 255, 255], [255, 0, 255],
  [255, 255, 255], [128, 128, 128], [0, 0, 0],
];

test('@oracle every pixel of a 3×3 image occupies its corresponding nonant', () => {
  const result = fingerprintPixels(pixels(orderedColors));
  result.nonants.forEach((nonant, index) => assert.deepEqual(nonant.rgb, orderedColors[index]));
});

test('@oracle-negative-control rearrangement changes nonants without changing the whole-image mean', () => {
  const forward = fingerprintPixels(pixels(orderedColors));
  const reversed = fingerprintPixels(pixels([...orderedColors].reverse()));
  assert.ok(oklabDistance(forward.whole.lab, reversed.whole.lab) < 1e-12);
  assert.ok(oklabDistance(forward.nonants[0].lab, reversed.nonants[0].lab) > 0.2);
});

test('@property a uniform image produces nine identical nonants with no luminance spread', () => {
  const color = [73, 144, 211];
  const result = fingerprintPixels(pixels(Array.from({ length: 9 }, () => color)));
  result.nonants.forEach(nonant => {
    assert.deepEqual(nonant.rgb, color);
    assert.ok(nonant.luminanceSpread < 1e-12);
  });
});
