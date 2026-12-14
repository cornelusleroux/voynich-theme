import { themes } from "./themes";
import { primary, partners, ansiPigments, label } from "./mappings";
import { contrast as ratio, oklab, linearRGB } from "./colors";
type Matrix = number[][] | null;
// Machado, Oliveira and Fernandes (2009), severity 1.0, linear sRGB.
const simulations = {
  Standard: null,
  Protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  Deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  Tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
  Grayscale: Array(3).fill([0.2126, 0.7152, 0.0722]),
};

function simulate(hex: string, matrix: Matrix) {
  const rgb = linearRGB(hex);
  if (!matrix) return oklab(rgb);
  return oklab(
    matrix.map((row) =>
      Math.max(
        0,
        Math.min(
          1,
          row.reduce((sum, c, i) => sum + c * rgb[i], 0),
        ),
      ),
    ),
  );
}

function closest(colors: Record<string, string>, matrix: Matrix) {
  const points = Object.entries(colors).map(([name, hex]) => [name, simulate(hex, matrix)] as const);
  let min = Infinity,
    pair;
  for (const [i, [a, x]] of points.entries()) {
    for (const [b, y] of points.slice(i + 1)) {
      const distance = Math.hypot(...x.map((v, j) => v - y[j]));
      if (distance < min) {
        min = distance;
        pair = `${a} / ${b}`;
      }
    }
  }
  return `${pair} (${min.toFixed(4)})`;
}

for (const { name, colors, terminal: ansi } of themes) {
  const { vellum: paper, grain: surface, stain: selection, faded: comments, ink } = colors;
  const pigments = Object.fromEntries(
    primary.flatMap((id) => [id, partners[id]]).map((id) => [label(id), colors[id]]),
  );
  console.log(
    `Voynich ${name} · Ink/Grain ${ratio(ink, surface)}:1 · Ink/Stain ${ratio(ink, selection)}:1`,
  );
  const syntax = Object.fromEntries(primary.map((id) => [label(id), colors[id]]));
  console.log(
    `Selection visibility ${ratio(paper, selection)}:1 · Comments on Grain ${ratio(comments, surface)}:1`,
  );
  console.table(
    Object.entries(simulations).map(([vision, matrix]) => ({
      vision,
      syntax: closest(syntax, matrix),
      all: closest(pigments, matrix),
    })),
  );
  console.table(
    ansiPigments.map((name, i) => {
      const accent = partners[name];
      return {
        name: label(name),
        normal: ratio(paper, ansi[i + 1]),
        bright: ratio(paper, ansi[i + 9]),
        accent: label(accent),
        alternative: ratio(paper, colors[accent]),
        inkOnColor: ratio(ink, ansi[i + 1]),
      };
    }),
  );
}
