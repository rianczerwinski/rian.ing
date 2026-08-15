import { linearRgbToBytes, linearRgbToOklab, srgbChannelToLinear } from './color.js';

const SAMPLE_LONG_EDGE = 120;

function blankAccumulator() {
  return { rgb: [0, 0, 0], weight: 0, luminance: 0, luminanceSquared: 0 };
}

function finishAccumulator(accumulator) {
  if (accumulator.weight === 0) {
    return { rgb: [0, 0, 0], lab: [0, 0, 0], luminanceSpread: 0 };
  }

  const linearRgb = accumulator.rgb.map(value => value / accumulator.weight);
  const meanLuminance = accumulator.luminance / accumulator.weight;
  const variance = Math.max(0, accumulator.luminanceSquared / accumulator.weight - meanLuminance ** 2);

  return {
    rgb: linearRgbToBytes(linearRgb),
    lab: linearRgbToOklab(linearRgb),
    luminanceSpread: Math.sqrt(variance),
  };
}

export function fingerprintPixels(imageData) {
  const { data, width, height } = imageData;
  const whole = blankAccumulator();
  const nonants = Array.from({ length: 9 }, blankAccumulator);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      const alpha = data[offset + 3] / 255;
      if (alpha <= 0.01) continue;

      const linear = [
        srgbChannelToLinear(data[offset]),
        srgbChannelToLinear(data[offset + 1]),
        srgbChannelToLinear(data[offset + 2]),
      ];
      const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
      const nonantX = Math.min(2, Math.floor((x * 3) / width));
      const nonantY = Math.min(2, Math.floor((y * 3) / height));

      for (const accumulator of [whole, nonants[nonantY * 3 + nonantX]]) {
        accumulator.rgb[0] += linear[0] * alpha;
        accumulator.rgb[1] += linear[1] * alpha;
        accumulator.rgb[2] += linear[2] * alpha;
        accumulator.luminance += luminance * alpha;
        accumulator.luminanceSquared += luminance ** 2 * alpha;
        accumulator.weight += alpha;
      }
    }
  }

  return { whole: finishAccumulator(whole), nonants: nonants.map(finishAccumulator) };
}

async function decodeImage(file) {
  if ('createImageBitmap' in window) return createImageBitmap(file, { imageOrientation: 'from-image' });

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function analyzeFile(file) {
  const image = await decodeImage(file);
  const sourceWidth = image.width;
  const sourceHeight = image.height;
  const scale = Math.min(1, SAMPLE_LONG_EDGE / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(3, Math.round(sourceWidth * scale));
  const height = Math.max(3, Math.round(sourceHeight * scale));
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  canvas.width = width;
  canvas.height = height;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, width, height);
  const fingerprint = fingerprintPixels(context.getImageData(0, 0, width, height));

  if (typeof image.close === 'function') image.close();

  return {
    id: `${file.name}:${file.size}:${file.lastModified}`,
    name: file.name,
    url: URL.createObjectURL(file),
    width: sourceWidth,
    height: sourceHeight,
    aspectRatio: sourceWidth / sourceHeight,
    whole: fingerprint.whole,
    nonants: fingerprint.nonants,
  };
}

export async function analyzeFiles(files, onProgress = () => {}) {
  const images = [];
  const failures = [];
  const accepted = [...files].filter(file => file.type.startsWith('image/'));

  for (let index = 0; index < accepted.length; index += 1) {
    try {
      images.push(await analyzeFile(accepted[index]));
    } catch (err) {
      console.warn(`Could not analyze ${accepted[index].name}:`, err);
      failures.push({ name: accepted[index].name, cause: err instanceof Error ? err.message : String(err) });
    }
    onProgress(index + 1, accepted.length);
    if (index % 8 === 7) await new Promise(resolve => requestAnimationFrame(resolve));
  }

  return { images, failures };
}
