import type { ExportContext } from "../export";
import { swatches, label } from "../mappings";
import { rgb } from "../colors";

export default function inkscape({ themes, write }: ExportContext) {
  for (const { slug, title, colors } of themes) {
    const entries = swatches.map((id) => {
      const channels = rgb(colors[id]).map((value) => String(value).padStart(3));
      return `${channels.join(" ")}  ${label(id)}`;
    });
    write(
      `inkscape/${slug}.gpl`,
      `GIMP Palette
Name: ${title}
Columns: 8
#
${entries.join("\n")}`,
    );
  }
}
