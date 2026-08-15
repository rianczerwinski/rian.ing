import { meanTriples, srgbBytesToOklab } from './color.js';

export function hslToRgb(hue, saturation, lightness) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const sector = (((hue % 360) + 360) % 360) / 60;
  const intermediate = chroma * (1 - Math.abs((sector % 2) - 1));
  const options = [[chroma, intermediate, 0], [intermediate, chroma, 0], [0, chroma, intermediate], [0, intermediate, chroma], [intermediate, 0, chroma], [chroma, 0, intermediate]];
  const [r, g, b] = options[Math.floor(sector) % 6];
  const match = lightness - chroma / 2;
  return [(r + match) * 255, (g + match) * 255, (b + match) * 255];
}

export function targetRgbAt(x, y, seconds) {
  const drift = seconds * 0.72;
  const curl = 0.12 * Math.sin(x * 7.1 - y * 4.2 + seconds * 0.16);
  const eddy = 0.08 * Math.sin(Math.hypot(x - 0.62, y - 0.42) * 18 - seconds * 0.22);
  const hue = 360 * (x * 0.58 + y * 0.31 + curl + eddy) + drift;
  const saturation = 0.68 + 0.17 * Math.sin(y * 5.4 + seconds * 0.09);
  const lightness = 0.45 + 0.11 * Math.sin(x * 4.7 - y * 3.8 - seconds * 0.12);
  return hslToRgb(hue, saturation, lightness);
}

export function sampleTarget(bounds, seconds) {
  const nonants = [];
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      const x = bounds.x + bounds.width * ((column + 0.5) / 3);
      const y = bounds.y + bounds.height * ((row + 0.5) / 3);
      const rgb = targetRgbAt(x, y, seconds);
      nonants.push({ rgb, lab: srgbBytesToOklab(rgb) });
    }
  }

  return { nonants, whole: { lab: meanTriples(nonants.map(nonant => nonant.lab)) } };
}

export class TargetFieldRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.startedAt = performance.now();
    this.animationFrame = null;
  }

  get seconds() {
    return (performance.now() - this.startedAt) / 1000;
  }

  start() {
    const draw = () => {
      const width = Math.max(48, Math.round(window.innerWidth / 14));
      const height = Math.max(36, Math.round(window.innerHeight / 14));
      if (this.canvas.width !== width || this.canvas.height !== height) {
        this.canvas.width = width;
        this.canvas.height = height;
      }
      const image = this.context.createImageData(width, height);
      const seconds = this.seconds;
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const rgb = targetRgbAt(x / width, y / height, seconds);
          const offset = (y * width + x) * 4;
          image.data[offset] = rgb[0];
          image.data[offset + 1] = rgb[1];
          image.data[offset + 2] = rgb[2];
          image.data[offset + 3] = 255;
        }
      }
      this.context.putImageData(image, 0, 0);
      this.animationFrame = requestAnimationFrame(draw);
    };
    draw();
  }

  stop() {
    if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
  }
}
