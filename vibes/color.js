// Oklab reference conversion: https://bottosson.github.io/posts/oklab/

export function srgbChannelToLinear(channel) {
  const value = channel > 1 ? channel / 255 : channel;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

export function linearChannelToSrgb(channel) {
  const value = Math.max(0, Math.min(1, channel));
  return value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
}

export function linearRgbToOklab([r, g, b]) {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const lRoot = Math.cbrt(l);
  const mRoot = Math.cbrt(m);
  const sRoot = Math.cbrt(s);

  return [
    0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot,
    1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot,
    0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot,
  ];
}

export function srgbBytesToOklab(rgb) {
  return linearRgbToOklab(rgb.map(srgbChannelToLinear));
}

export function linearRgbToBytes(rgb) {
  return rgb.map(channel => Math.round(linearChannelToSrgb(channel) * 255));
}

export function oklabDistance(left, right) {
  return Math.hypot(left[0] - right[0], left[1] - right[1], left[2] - right[2]);
}

export function meanTriples(values) {
  if (values.length === 0) return [0, 0, 0];
  return values.reduce((sum, value) => [sum[0] + value[0], sum[1] + value[1], sum[2] + value[2]], [0, 0, 0]).map(value => value / values.length);
}

export function rgbCss(rgb) {
  return `rgb(${rgb.map(value => Math.round(value)).join(' ')})`;
}
