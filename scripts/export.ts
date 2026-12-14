import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { label, primary } from "./mappings";
import { themes, type PortTheme } from "./themes";
import base16 from "./ports/base16";
import css from "./ports/css";
import cursors from "./ports/cursors";
import ghostty from "./ports/ghostty";
import inkscape from "./ports/inkscape";
import kde from "./ports/kde";
import konsole from "./ports/konsole";
import latex from "./ports/latex";
import libreoffice from "./ports/libreoffice";
import nvim from "./ports/nvim";
import omarchy from "./ports/omarchy";
import opencode from "./ports/opencode";
import tailwind from "./ports/tailwind";
import vscode from "./ports/vscode";

export interface ExportContext {
  themes: PortTheme[];
  output: string;
  accent?: string;
  wallpapers: boolean;
  write(path: string, content: string): void;
}

const { values } = parseArgs({
  options: { accent: { type: "string" }, cursors: { type: "boolean" }, wallpapers: { type: "boolean" } },
});
const accent = primary.find((id) => id === values.accent);
if (values.accent !== undefined && !accent) {
  console.error(`Choose an accent: ${primary.join(", ")}`);
  process.exit(1);
}
if (accent && values.wallpapers) {
  console.error("Regenerate the default wallpapers before exporting custom accents.");
  process.exit(1);
}
const output = join(import.meta.dir, "..", accent ? "build" : "ports");

const variants = themes.map((theme) => {
  const edition = theme.name.toLowerCase();
  return {
    ...theme,
    edition,
    slug: `voynich-${edition}${accent ? "-" + accent : ""}`,
    title: `Voynich ${theme.name}${accent ? " " + label(accent) : ""}`,
    semantic: accent ? { ...theme.semantic, accent: theme.colors[accent] } : theme.semantic,
  };
});

function write(path: string, content: string) {
  const file = join(output, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content.trimEnd() + "\n");
}

const context: ExportContext = {
  themes: variants,
  output,
  accent,
  wallpapers: !!values.wallpapers,
  write,
};
const accentPorts = [kde, omarchy];
const ports = [
  ...accentPorts,
  base16,
  css,
  ghostty,
  inkscape,
  konsole,
  latex,
  libreoffice,
  nvim,
  opencode,
  tailwind,
  vscode,
];
for (const generate of accent ? accentPorts : ports) generate(context);
if (values.cursors) cursors(context);
if (accent) console.log(`Generated ${label(accent)} editions in build/.`);
