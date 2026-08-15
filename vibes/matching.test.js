import assert from 'node:assert/strict';
import test from 'node:test';
import { aspectEligibility, chromaticDistance } from './matching.js';

const dark = [0.2, 0, 0];
const light = [0.8, 0, 0];
const targetLabs = [dark, dark, light, dark, light, light, light, light, light];
const target = { whole: { lab: [0.6, 0, 0] }, nonants: targetLabs.map(lab => ({ lab })) };

function fingerprint(labs) {
  return { whole: { lab: [0.6, 0, 0] }, nonants: labs.map(lab => ({ lab })) };
}

test('@oracle spatial matching distinguishes arrangements with the same global mean', () => {
  const matching = fingerprint(targetLabs);
  const reversed = fingerprint([...targetLabs].reverse());
  assert.equal(chromaticDistance(matching, target, 'whole'), chromaticDistance(reversed, target, 'whole'));
  assert.ok(chromaticDistance(matching, target, 'spatial') < chromaticDistance(reversed, target, 'spatial'));
});

test('@oracle-negative-control reversing the target reverses the spatial preference', () => {
  const matching = fingerprint(targetLabs);
  const reversed = fingerprint([...targetLabs].reverse());
  const reversedTarget = { ...target, nonants: [...target.nonants].reverse() };
  assert.ok(chromaticDistance(reversed, reversedTarget, 'spatial') < chromaticDistance(matching, reversedTarget, 'spatial'));
});

test('@property aspect eligibility is symmetric in logarithmic mismatch and tapers to zero', () => {
  assert.equal(aspectEligibility(1, 1), 1);
  assert.ok(Math.abs(aspectEligibility(2, 1) - aspectEligibility(1, 2)) < 1e-12);
  assert.equal(aspectEligibility(4, 1), 0);
});
