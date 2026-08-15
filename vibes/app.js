import { analyzeFiles } from './analysis.js';
import { Comparator } from './comparator.js';
import { MosaicController } from './mosaic.js';
import { TargetFieldRenderer } from './target-field.js';

const elements = {
  canvas: document.querySelector('#target-field'),
  mosaic: document.querySelector('#mosaic'),
  onboarding: document.querySelector('#onboarding'),
  fileInput: document.querySelector('#file-input'),
  folderInput: document.querySelector('#folder-input'),
  compareButton: document.querySelector('#compare-button'),
  clearButton: document.querySelector('#clear-button'),
  statusCopy: document.querySelector('#status-copy'),
  imageCount: document.querySelector('#image-count'),
  dropveil: document.querySelector('#dropveil'),
};

const fieldRenderer = new TargetFieldRenderer(elements.canvas);
const mosaic = new MosaicController(elements.mosaic, fieldRenderer);
const comparator = new Comparator({
  dialog: document.querySelector('#comparator'),
  comparison: document.querySelector('#comparison'),
  targetSwatch: document.querySelector('#target-swatch'),
  ratingActions: document.querySelector('#rating-actions'),
  ratingCount: document.querySelector('#rating-count'),
  exportButton: document.querySelector('#export-ratings'),
  fieldRenderer,
});

let corpus = [];
let ingesting = false;

fieldRenderer.start();

function updateControls() {
  elements.onboarding.classList.toggle('hidden', corpus.length > 0 || ingesting);
  elements.compareButton.disabled = corpus.length < 8 || ingesting;
  elements.clearButton.disabled = corpus.length === 0 || ingesting;
  elements.imageCount.textContent = corpus.length > 0 ? `${corpus.length.toLocaleString()} indexed` : '';
}

async function ingest(files) {
  if (ingesting) return;
  const existingIds = new Set(corpus.map(image => image.id));
  const incoming = [...files].filter(file => file.type.startsWith('image/') && !existingIds.has(`${file.name}:${file.size}:${file.lastModified}`));
  if (incoming.length === 0) return;

  ingesting = true;
  updateControls();
  elements.statusCopy.textContent = `reading 0 of ${incoming.length.toLocaleString()}`;
  const result = await analyzeFiles(incoming, (complete, total) => {
    elements.statusCopy.textContent = `reading ${complete.toLocaleString()} of ${total.toLocaleString()}`;
  });
  corpus = corpus.concat(result.images);
  ingesting = false;
  elements.statusCopy.textContent = result.failures.length > 0 ? `${result.failures.length} unreadable · mosaic moving` : 'mosaic moving';
  mosaic.setCorpus(corpus);
  comparator.setCorpus(corpus);
  updateControls();
}

function clearCorpus() {
  corpus.forEach(image => URL.revokeObjectURL(image.url));
  corpus = [];
  mosaic.setCorpus(corpus);
  comparator.setCorpus(corpus);
  elements.statusCopy.textContent = 'waiting for images';
  elements.fileInput.value = '';
  elements.folderInput.value = '';
  updateControls();
}

for (const input of [elements.fileInput, elements.folderInput]) {
  input.addEventListener('change', () => ingest(input.files));
}

elements.compareButton.addEventListener('click', () => comparator.open());
elements.clearButton.addEventListener('click', clearCorpus);

let dragDepth = 0;
window.addEventListener('dragenter', event => {
  event.preventDefault();
  dragDepth += 1;
  elements.dropveil.classList.add('visible');
});
window.addEventListener('dragover', event => event.preventDefault());
window.addEventListener('dragleave', () => {
  dragDepth -= 1;
  if (dragDepth <= 0) {
    dragDepth = 0;
    elements.dropveil.classList.remove('visible');
  }
});
window.addEventListener('drop', event => {
  event.preventDefault();
  dragDepth = 0;
  elements.dropveil.classList.remove('visible');
  ingest(event.dataTransfer.files);
});

window.addEventListener('beforeunload', () => {
  corpus.forEach(image => URL.revokeObjectURL(image.url));
  mosaic.destroy();
  fieldRenderer.stop();
});

updateControls();
