import type { ExportContext } from "../export";
import { swatches, label } from "../mappings";

export default function latex({ themes, write }: ExportContext) {
  const options = themes.map(({ edition, colors }) => {
    const definitions = swatches.map(
      (id) => `  \\definecolor{Voynich${label(id).replaceAll(" ", "")}}{HTML}{${colors[id].slice(1)}}%`,
    );
    return `\\DeclareOption{${edition}}{%\n${definitions.join("\n")}\n}`;
  });
  write(
    "latex/voynich.sty",
    String.raw`\NeedsTeXFormat{LaTeX2e}
\ProvidesPackage{voynich}[Voynich manuscript colors]
\RequirePackage{xcolor}
${options.join("\n")}
\ExecuteOptions{noon}
\ProcessOptions\relax
\endinput`,
  );
}
