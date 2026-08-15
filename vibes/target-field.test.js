import assert from 'node:assert/strict';
import test from 'node:test';
import { hslToRgb, sampleTarget, targetRgbAt } from './target-field.js';

test('@oracle HSL primaries match their analytic sRGB values', () => {
  assert.deepEqual(hslToRgb(0, 1, 0.5), [255, 0, 0]);
  assert.deepEqual(hslToRgb(120, 1, 0.5), [0, 255, 0]);
  assert.deepEqual(hslToRgb(240, 1, 0.5), [0, 0, 255]);
});

test('@oracle-negative-control a one-sector hue mutation fails the red reference', () => {
  assert.notDeepEqual(hslToRgb(60, 1, 0.5), [255, 0, 0]);
});

test('@property target RGB remains inside the display gamut', () => {
  for (let time = 0; time <= 60; time += 7.5) {
    for (let y = 0; y <= 1; y += 0.2) {
      for (let x = 0; x <= 1; x += 0.2) {
        targetRgbAt(x, y, time).forEach(channel => assert.ok(channel >= 0 && channel <= 255));
      }
    }
  }
});

test('@contract target sampling returns an ordered 3×3 field and whole summary', () => {
  const target = sampleTarget({ x: 0, y: 0, width: 1, height: 1 }, 0);
  assert.equal(target.nonants.length, 9);
  assert.equal(target.whole.lab.length, 3);
  target.nonants.forEach(nonant => {
    assert.equal(nonant.rgb.length, 3);
    assert.equal(nonant.lab.length, 3);
  });
});
