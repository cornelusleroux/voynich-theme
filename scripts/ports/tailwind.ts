import type { ExportContext } from "../export";
import { declarations } from "./css";

export default function tailwind({ themes, write }: ExportContext) {
  for (const { slug, colors } of themes) {
    write(`tailwind/${slug}.css`, `@theme {\n${declarations(colors, "--color-voynich")}\n}`);
  }
}
