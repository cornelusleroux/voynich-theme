import type { ExportContext } from "../export";
import { rgb } from "../colors";
import type { PortTheme } from "../themes";

function render({ title, terminal, colors }: PortTheme) {
  const sections: Record<string, string> = {
    Background: colors.vellum,
    BackgroundIntense: colors.vellum,
    Foreground: colors.ink,
    ForegroundIntense: colors.dense,
  };
  terminal.forEach((hex, i) => {
    sections[`Color${i % 8}${i >= 8 ? "Intense" : ""}`] = hex;
  });
  const blocks = Object.entries(sections).map(([key, hex]) => {
    return `[${key}]\nColor=${rgb(hex).join(",")}`;
  });
  return `[General]
Description=${title}
Opacity=1
Wallpaper=

${blocks.join("\n\n")}`;
}

export default function konsole({ themes, write }: ExportContext) {
  for (const theme of themes) write(`konsole/${theme.slug}.colorscheme`, render(theme));
}
