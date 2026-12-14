import type { ExportContext } from "../export";

export default function ghostty({ themes, write }: ExportContext) {
  for (const { slug, title, terminal, colors, semantic } of themes) {
    write(
      `ghostty/${slug}`,
      `# ${title}
background = ${colors.vellum}
foreground = ${colors.ink}
selection-background = ${colors.stain}
selection-foreground = ${colors.ink}
cursor-color = ${semantic.accent}
cursor-text = ${colors.vellum}
${terminal.map((hex, i) => `palette = ${i}=${hex}`).join("\n")}`,
    );
  }
}
