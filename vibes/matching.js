import { oklabDistance } from './color.js';

export const MATCHING_STRATEGIES = {
  whole: 'whole-image mean',
  spatial: '3×3 nonant field',
};

export function aspectEligibility(imageAspect, slotAspect) {
  const mismatch = Math.abs(Math.log(imageAspect / slotAspect));
  if (mismatch > 1.05) return 0;
  return Math.exp(-((mismatch / 0.42) ** 2));
}

export function resolutionEligibility(image, renderedWidth, renderedHeight) {
  const effectiveScale = Math.min(image.width / renderedWidth, image.height / renderedHeight);
  if (effectiveScale < 0.32) return 0;
  return Math.min(1, effectiveScale / 1.15);
}

export function chromaticDistance(image, target, strategy = 'spatial') {
  const wholeDistance = oklabDistance(image.whole.lab, target.whole.lab);
  if (strategy === 'whole') return wholeDistance;
  const spatialDistance = image.nonants.reduce((sum, nonant, index) => sum + oklabDistance(nonant.lab, target.nonants[index].lab), 0) / 9;
  return spatialDistance * 0.78 + wholeDistance * 0.22;
}

export function scoreCandidate(image, target, slot, strategy = 'spatial') {
  const aspect = aspectEligibility(image.aspectRatio, slot.aspectRatio);
  const resolution = resolutionEligibility(image, slot.width, slot.height);
  if (aspect === 0 || resolution === 0) return Number.POSITIVE_INFINITY;
  const eligibilityPenalty = (1 - aspect) * 0.16 + (1 - resolution) * 0.05;
  return chromaticDistance(image, target, strategy) + eligibilityPenalty;
}

export function rankCandidates(corpus, target, slot, strategy = 'spatial', excludedIds = new Set()) {
  return corpus
    .filter(image => !excludedIds.has(image.id))
    .map(image => ({ image, score: scoreCandidate(image, target, slot, strategy) }))
    .filter(candidate => Number.isFinite(candidate.score))
    .sort((left, right) => left.score - right.score);
}

export function pickCandidate(ranked) {
  if (ranked.length === 0) return null;
  const pool = ranked.slice(0, Math.min(10, ranked.length));
  const temperature = 0.065;
  const weights = pool.map(candidate => Math.exp(-(candidate.score - pool[0].score) / temperature));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let cursor = Math.random() * total;
  for (let index = 0; index < pool.length; index += 1) {
    cursor -= weights[index];
    if (cursor <= 0) return pool[index];
  }
  return pool[0];
}
