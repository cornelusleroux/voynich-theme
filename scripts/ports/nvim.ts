import type { ExportContext } from "../export";
import { neutrals, primary } from "../mappings";

export default function nvim({ themes, write }: ExportContext) {
  for (const { slug, mode, colors, terminal, semantic } of themes) {
    const list = (values: string[]) => values.map((value) => `"${value}"`).join(", ");
    write(
      `nvim/colors/${slug}.lua`,
      `require("voynich").apply("${slug}", "${mode}", {
  ${list(neutrals.map((id) => colors[id]))},
  ${list(primary.map((id) => colors[id]))},
}, {
  ${list(terminal.slice(0, 8))},
  ${list(terminal.slice(8))},
}, {
${Object.entries(semantic)
  .map(([role, hex]) => `  ${role} = "${hex}",`)
  .join("\n")}
})`,
    );
  }
}
