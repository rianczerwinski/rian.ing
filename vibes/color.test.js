import assert from 'node:assert/strict';
import test from 'node:test';
import { linearRgbToOklab, oklabDistance, srgbBytesToOklab } from './color.js';

test('@oracle Oklab conversion matches the published red reference', () => {
  const actual = srgbBytesToOklab([255, 0, 0]);
  const expected = [0.6279553606, 0.2248630611, 0.1258462985];
  actual.forEach((value, index) => assert.ok(Math.abs(value - expected[index]) < 1e-9));
});

test('@oracle-negative-control the red reference rejects a swapped blue input', () => {
  const expectedRed = [0.6279553606, 0.2248630611, 0.1258462985];
  assert.ok(oklabDistance(srgbBytesToOklab([0, 0, 255]), expectedRed) > 0.4);
});

test('@property neutral linear RGB remains neutral in Oklab', () => {
  for (const value of [0, 0.1, 0.5, 1]) {
    const [, a, b] = linearRgbToOklab([value, value, value]);
    assert.ok(Math.abs(a) < 1e-7);
    assert.ok(Math.abs(b) < 1e-7);
  }
});

test('@property Oklab distance is symmetric and self-distance is zero', () => {
  const left = srgbBytesToOklab([20, 170, 220]);
  const right = srgbBytesToOklab([230, 80, 40]);
  assert.equal(oklabDistance(left, left), 0);
  assert.equal(oklabDistance(left, right), oklabDistance(right, left));
});
