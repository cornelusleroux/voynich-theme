import type { ExportContext } from "../export";
import { base16 as base16Keys } from "../mappings";

export default function base16({ themes, write }: ExportContext) {
  for (const { slug, title, mode, colors } of themes) {
    const entries = base16Keys.map((id, i) => `  base0${i.toString(16).toUpperCase()}: "${colors[id]}"`);
    write(
      `base16/${slug}.yaml`,
      `system: "base16"
name: "${title}"
author: "Cornelus Le Roux"
variant: "${mode}"
palette:
${entries.join("\n")}`,
    );
  }
}
