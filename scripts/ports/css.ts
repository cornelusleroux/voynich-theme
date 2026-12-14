import type { ExportContext } from "../export";
import { swatches } from "../mappings";
import type { Theme } from "../themes";

export function declarations(colors: Theme["colors"], prefix: string) {
  return swatches.map((id) => `  ${prefix}-${id}: ${colors[id]};`).join("\n");
}

export default function css({ themes, write }: ExportContext) {
  for (const { slug, colors } of themes) {
    write(`css/${slug}.css`, `:root {\n${declarations(colors, "--voynich")}\n}`);
  }
}
