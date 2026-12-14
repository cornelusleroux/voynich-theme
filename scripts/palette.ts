import pigments from "../palettes/source/pigments.json";
import editions from "../palettes/source/editions.json";
import { contrastRatio, hexColor, linearRGB, oklab } from "./colors";
import { primary, secondary } from "./mappings";

// Convert OKLCH via Oklab to linear sRGB.
function toRGB(lightness: number, chroma: number, hue: number) {
  const angle = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(angle);
  const b = chroma * Math.sin(angle);
  const l = (lightness + 0.3963377784 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function toHex(lightness: number, chroma: number, hue: number) {
  if (lightness <= 0) return "#000000";
  if (lightness >= 1) return "#FFFFFF";
  let rgb = toRGB(lightness, chroma, hue);
  // Taper chroma instead of clipping individual channels and shifting hue.
  while (rgb.some((c) => c < 0 || c > 1)) {
    chroma *= 0.97;
    rgb = toRGB(lightness, chroma, hue);
  }
  return hexColor(
    rgb.map((channel) => {
      const value = channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
      return value * 255;
    }),
  );
}

type Edition = (typeof editions)[keyof typeof editions];
type Pigment = {
  reference: string;
  hueRotation?: number;
  chromaMultiplier?: number;
  lightnessStep?: number | { light?: number; dark?: number };
};

const recipes: Record<string, Pigment> = pigments;

function writingColor(edition: Edition, name: string) {
  const dark = edition.appearance === "dark";
  const { lightnessLimit: limit, chromaMultiplier: saturation, hueRotation: turn } = edition;
  const {
    reference,
    hueRotation: rotation = 0,
    chromaMultiplier: strength = 1,
    lightnessStep = 0,
  } = recipes[name];
  const step =
    typeof lightnessStep === "number" ? lightnessStep : (lightnessStep[dark ? "dark" : "light"] ?? 0);
  const [lightness, a, b] = oklab(linearRGB(reference));
  const hue = (Math.atan2(b, a) * 180) / Math.PI + rotation;
  const chroma = Math.hypot(a, b) * strength;
  let l = dark ? Math.max(lightness, limit) + step : Math.min(lightness, limit) - step;
  const c = chroma * saturation;
  const h = hue + turn;
  const surface = edition.neutrals.grain;
  let hex = toHex(l, c, h);
  while (contrastRatio(hex, surface) < 4.5) {
    if (l <= 0 || l >= 1) throw new RangeError(`Insufficient contrast on ${edition.name} surface`);
    l += dark ? 0.002 : -0.002;
    hex = toHex(l, c, h);
  }
  // Move toward ink on light paper and toward white on dark paper, holding hue fixed.
  const bright = dark ? toHex(l + (1 - l) * 0.3, c * 0.6, h) : toHex(l * 0.84, c * 0.84, h);
  return { normal: hex, bright };
}

for (const [id, edition] of Object.entries(editions)) {
  const bright: Record<string, string> = {};
  function group(names: string[]) {
    return Object.fromEntries(
      names.map((name) => {
        const color = writingColor(edition, name);
        bright[name] = color.bright;
        return [name, color.normal];
      }),
    );
  }
  const { name, appearance, neutrals } = edition;
  const palette = {
    name,
    appearance,
    neutrals,
    primary: group(primary),
    secondary: group(secondary),
    bright,
  };
  await Bun.write(
    import.meta.dir + "/../palettes/" + id + ".json",
    JSON.stringify(palette, null, 2) + "\n",
  );
}
