import { execFileSync } from "node:child_process";
import { join } from "node:path";
import type { ExportContext } from "../export";

export default function cursors({ themes, output }: ExportContext) {
  execFileSync("uv", ["run", join(import.meta.dir, "cursors.py"), output], {
    input: JSON.stringify(
      themes.map(({ slug, title, mode, edition, colors, semantic }) => ({
        slug,
        title,
        mode,
        edition,
        accent: semantic.accent,
        colors,
      })),
    ),
    stdio: ["pipe", "inherit", "inherit"],
  });
}
