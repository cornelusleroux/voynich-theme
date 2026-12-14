import type { ExportContext } from "../export";
import { swatches, label } from "../mappings";

export default function libreoffice({ themes, write }: ExportContext) {
  for (const { slug, colors } of themes) {
    const entries = swatches.map(
      (id) => `  <draw:color draw:name="${label(id)}" draw:color="${colors[id]}"/>`,
    );
    write(
      `libreoffice/${slug}.soc`,
      `<?xml version="1.0" encoding="UTF-8"?>
<ooo:color-table xmlns:ooo="http://openoffice.org/2004/office"
                 xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0">
${entries.join("\n")}
</ooo:color-table>`,
    );
  }
}
