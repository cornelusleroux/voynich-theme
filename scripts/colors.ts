export function rgb(hex: string) {
  return hex.match(/[\da-f]{2}/gi)!.map((pair) => parseInt(pair, 16));
}

export function hexColor(channels: number[]) {
  return (
    "#" +
    channels
      .map((c) => Math.round(c).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function linearRGB(hex: string) {
  return rgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
}

export function oklab([r, g, blue]: number[]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * blue);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * blue);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * blue);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [lightness, a, b];
}

export function contrastRatio(a: string, b: string) {
  function luminance(hex: string) {
    const [r, g, b] = linearRGB(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
  }
  const ratio = luminance(a) / luminance(b);
  return Math.max(ratio, 1 / ratio);
}

export function contrast(a: string, b: string) {
  return contrastRatio(a, b).toFixed(2);
}
