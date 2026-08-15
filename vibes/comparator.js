import { MATCHING_STRATEGIES, rankCandidates } from './matching.js';
import { rgbCss } from './color.js';
import { sampleTarget } from './target-field.js';

const STORAGE_KEY = 'vibes-comparator-ratings-v1';

function readRatings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch (err) {
    console.warn('Could not read comparator ratings:', err);
    return [];
  }
}

function writeRatings(ratings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ratings));
  } catch (err) {
    console.warn('Could not persist comparator ratings:', err);
  }
}

function randomBounds() {
  return {
    x: Math.random() * 0.55,
    y: Math.random() * 0.55,
    width: 0.25 + Math.random() * 0.2,
    height: 0.25 + Math.random() * 0.2,
  };
}

export class Comparator {
  constructor({ dialog, comparison, targetSwatch, ratingActions, ratingCount, exportButton, fieldRenderer }) {
    this.dialog = dialog;
    this.comparison = comparison;
    this.targetSwatch = targetSwatch;
    this.ratingCount = ratingCount;
    this.fieldRenderer = fieldRenderer;
    this.corpus = [];
    this.trial = null;
    this.ratings = readRatings();
    this.updateRatingCount();

    ratingActions.addEventListener('click', event => {
      const button = event.target.closest('[data-choice]');
      if (button) this.rate(button.dataset.choice);
    });
    exportButton.addEventListener('click', () => this.exportRatings());
  }

  setCorpus(corpus) {
    this.corpus = corpus;
  }

  open() {
    if (this.corpus.length < 8) return;
    this.nextTrial();
    this.dialog.showModal();
  }

  nextTrial() {
    const bounds = randomBounds();
    const target = sampleTarget(bounds, this.fieldRenderer.seconds);
    const slot = {
      width: window.innerWidth * bounds.width,
      height: window.innerHeight * bounds.height,
      aspectRatio: (window.innerWidth * bounds.width) / (window.innerHeight * bounds.height),
    };
    const strategies = Math.random() > 0.5 ? ['whole', 'spatial'] : ['spatial', 'whole'];
    const count = Math.min(12, Math.max(6, Math.floor(this.corpus.length / 4)));
    const groups = strategies.map(strategy => rankCandidates(this.corpus, target, slot, strategy).slice(0, count));

    this.trial = { bounds, target, slot, strategies, groups, openedAt: new Date().toISOString() };
    this.renderTrial();
  }

  renderTrial() {
    this.targetSwatch.replaceChildren(...this.trial.target.nonants.map(nonant => {
      const cell = document.createElement('span');
      cell.style.background = rgbCss(nonant.rgb);
      return cell;
    }));

    this.comparison.replaceChildren(...this.trial.groups.map((group, index) => {
      const sheet = document.createElement('section');
      sheet.className = 'candidate-group';
      sheet.dataset.label = index === 0 ? 'A' : 'B';
      for (const candidate of group) {
        const image = document.createElement('img');
        image.src = candidate.image.url;
        image.alt = '';
        image.loading = 'lazy';
        sheet.append(image);
      }
      return sheet;
    }));
  }

  rate(choice) {
    if (!this.trial) return;
    this.ratings.push({
      schemaVersion: 1,
      recordedAt: new Date().toISOString(),
      openedAt: this.trial.openedAt,
      corpusSize: this.corpus.length,
      leftStrategy: this.trial.strategies[0],
      rightStrategy: this.trial.strategies[1],
      choice,
      targetRgb: this.trial.target.nonants.map(nonant => nonant.rgb.map(Math.round)),
      leftImageIds: this.trial.groups[0].map(candidate => candidate.image.id),
      rightImageIds: this.trial.groups[1].map(candidate => candidate.image.id),
    });
    writeRatings(this.ratings);
    this.updateRatingCount();
    this.nextTrial();
  }

  updateRatingCount() {
    this.ratingCount.textContent = `${this.ratings.length} judgment${this.ratings.length === 1 ? '' : 's'} retained locally`;
  }

  exportRatings() {
    const blob = new Blob([JSON.stringify({ schemaVersion: 1, strategies: MATCHING_STRATEGIES, ratings: this.ratings }, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `vibes-ratings-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
}
