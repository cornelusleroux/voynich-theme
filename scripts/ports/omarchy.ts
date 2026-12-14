import { execFileSync } from "node:child_process";
import { constants, cpSync } from "node:fs";
import { join } from "node:path";
import type { ExportContext } from "../export";
import { ansi } from "../mappings";
import { rgb, hexColor } from "../colors";
import type { PortTheme } from "../themes";

function render({ mode, colors, terminal, semantic }: PortTheme) {
  const dark = mode === "dark";
  const shade = (factor: number) => hexColor(rgb(colors.vellum).map((c) => Math.min(255, c * factor)));
  const settings: Record<string, string> = {
    mode,
    accent: semantic.accent,
    selection: colors.stain,
    muted: colors.faded,
    background: colors.vellum,
    dark_background: dark ? shade(0.88) : colors.grain,
    darker_background: dark ? shade(0.75) : shade(0.92),
    lighter_background: dark ? colors.grain : shade(1.025),
    foreground: colors.ink,
    dark_foreground: colors.faded,
    light_foreground: colors.dilute,
    bright_foreground: colors.dense,
    orange: colors["burnt-ochre"],
    brown: colors["iron-earth"],
  };
  for (const index of [1, 2, 3, 4, 5, 6]) {
    const key = ansi[index].toLowerCase();
    settings[key] = terminal[index];
    settings[`bright_${key}`] = terminal[index + 8];
  }
  return Object.entries(settings)
    .map(([name, value]) => `${name} = "${value}"`)
    .join("\n");
}

export default function omarchy({ themes, write, output, accent, wallpapers }: ExportContext) {
  for (const theme of themes) {
    const folder = `omarchy/${theme.slug}`;
    write(`${folder}/colors.toml`, render(theme));
    if (accent) {
      // Custom themes ship the original artwork, sharing disk blocks where supported.
      cpSync(
        join(import.meta.dir, "../../ports/omarchy", `voynich-${theme.edition}`, "backgrounds"),
        join(output, folder, "backgrounds"),
        { recursive: true, mode: constants.COPYFILE_FICLONE },
      );
    }
  }
  if (wallpapers)
    execFileSync("uv", ["run", join(import.meta.dir, "wallpapers.py")], { stdio: "inherit" });
}
