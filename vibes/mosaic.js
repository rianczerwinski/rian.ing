import { pickCandidate, rankCandidates } from './matching.js';
import { sampleTarget } from './target-field.js';

const DESKTOP_COLUMNS = [0.72, 1.12, 0.86, 1.38, 0.76, 1.02, 1.24, 0.82];
const MOBILE_COLUMNS = [0.78, 1.15, 0.9, 1.28, 0.82];

function seededUnit(index) {
  const value = Math.sin(index * 91.317 + 17.11) * 43758.5453;
  return value - Math.floor(value);
}

export class MosaicController {
  constructor(element, fieldRenderer) {
    this.element = element;
    this.fieldRenderer = fieldRenderer;
    this.corpus = [];
    this.slots = [];
    this.timer = null;
    this.resizeTimer = null;
    this.onResize = () => {
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => this.rebuild(), 180);
    };
    window.addEventListener('resize', this.onResize);
  }

  setCorpus(corpus) {
    this.corpus = corpus;
    this.rebuild();
  }

  rebuild() {
    window.clearInterval(this.timer);
    this.element.replaceChildren();
    this.slots = [];
    if (this.corpus.length === 0) {
      this.element.classList.remove('ready');
      return;
    }

    const widths = window.innerWidth < 700 ? MOBILE_COLUMNS : DESKTOP_COLUMNS;
    this.element.style.setProperty('--columns', widths.map(width => `${width}fr`).join(' '));
    let seed = 0;

    widths.forEach((_, columnIndex) => {
      const column = document.createElement('div');
      column.className = 'mosaic-column';
      let remaining = window.innerHeight - 6;
      while (remaining > 0) {
        const desired = 105 + seededUnit(seed += 1) * 180;
        const height = Math.min(remaining, Math.max(72, desired));
        const slotElement = document.createElement('div');
        slotElement.className = 'mosaic-slot';
        slotElement.style.height = `${height}px`;
        slotElement.dataset.column = String(columnIndex);
        column.append(slotElement);
        this.slots.push({ element: slotElement, imageId: null });
        remaining -= height + 3;
      }
      this.element.append(column);
    });

    requestAnimationFrame(() => {
      this.refresh(true);
      this.element.classList.add('ready');
      this.timer = window.setInterval(() => this.refresh(false), 6500);
    });
  }

  refresh(all) {
    if (this.corpus.length === 0) return;
    const used = new Set(this.slots.map(slot => slot.imageId).filter(Boolean));
    const candidates = all ? this.slots : this.slots.filter((_, index) => index % 4 === Math.floor(this.fieldRenderer.seconds / 6.5) % 4);

    for (const slot of candidates) {
      if (slot.imageId) used.delete(slot.imageId);
      const rect = slot.element.getBoundingClientRect();
      const normalized = {
        x: rect.left / window.innerWidth,
        y: rect.top / window.innerHeight,
        width: rect.width / window.innerWidth,
        height: rect.height / window.innerHeight,
      };
      const target = sampleTarget(normalized, this.fieldRenderer.seconds);
      const geometry = { width: rect.width, height: rect.height, aspectRatio: rect.width / rect.height };
      const ranked = rankCandidates(this.corpus, target, geometry, 'spatial', used);
      const selection = pickCandidate(ranked);
      if (!selection) {
        if (slot.imageId) used.add(slot.imageId);
        continue;
      }
      this.replaceImage(slot, selection.image);
      slot.imageId = selection.image.id;
      used.add(selection.image.id);
    }
  }

  replaceImage(slot, image) {
    if (slot.imageId === image.id) return;
    const next = document.createElement('img');
    next.src = image.url;
    next.alt = '';
    next.decoding = 'async';
    slot.element.append(next);
    requestAnimationFrame(() => next.classList.add('visible'));
    const previous = [...slot.element.querySelectorAll('img')].filter(candidate => candidate !== next);
    previous.forEach(candidate => {
      candidate.classList.remove('visible');
      window.setTimeout(() => candidate.remove(), 1900);
    });
  }

  destroy() {
    window.clearInterval(this.timer);
    window.removeEventListener('resize', this.onResize);
  }
}
