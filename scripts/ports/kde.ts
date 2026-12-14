import type { ExportContext } from "../export";
import { contrastRatio, rgb } from "../colors";
import type { PortTheme } from "../themes";

function render({ title, slug, colors, semantic: s }: PortTheme) {
  const { vellum: paper, grain, stain, faded, dilute, ink, deep, dense } = colors;
  const groups = {
    Button: [paper, grain],
    Complementary: [deep, dense],
    Header: [grain, paper],
    Selection: [stain, stain],
    Tooltip: [paper, grain],
    View: [paper, grain],
    Window: [grain, paper],
  };
  const sections = Object.entries(groups).map(([group, [background, alternate]]) => {
    const foreground = group === "Complementary" ? paper : ink;
    // Strongly tinted selections and inverse panels need their own readable foregrounds.
    const readable = (hex: string, minimum = 4.5) =>
      Math.min(contrastRatio(hex, background), contrastRatio(hex, alternate)) >= minimum
        ? hex
        : foreground;
    const accent = readable(s.accent, 3);
    const roles = {
      BackgroundNormal: background,
      BackgroundAlternate: alternate,
      DecorationFocus: accent,
      DecorationHover: accent,
      ForegroundNormal: foreground,
      ForegroundInactive: readable(faded),
      ForegroundActive: readable(s.accent),
      ForegroundLink: readable(s.link),
      ForegroundVisited: readable(colors["violet-lake"]),
      ForegroundNegative: readable(s.error),
      ForegroundNeutral: readable(s.warning),
      ForegroundPositive: readable(s.success),
    };
    const lines = Object.entries(roles).map(([key, hex]) => `${key}=${rgb(hex).join(",")}`);
    return `[Colors:${group}]\n${lines.join("\n")}`;
  });
  return `[General]
ColorScheme=${slug}
Name=${title}

${sections.join("\n\n")}

[WM]
activeBackground=${rgb(grain)}
activeForeground=${rgb(ink)}
inactiveBackground=${rgb(paper)}
inactiveForeground=${rgb(dilute)}`;
}

export default function kde({ themes, write }: ExportContext) {
  for (const theme of themes) write(`kde/${theme.slug}.colors`, render(theme));
}
