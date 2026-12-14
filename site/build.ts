import { cpSync, rmSync } from "node:fs";
import pigments from "../palettes/source/pigments.json";
import { contrast, hexColor, rgb } from "../scripts/colors";
import { base16, neutrals, primary } from "../scripts/mappings";
import { themes } from "../scripts/themes";

function neutralReferences(dark: boolean) {
  const parchment = "#C9B6A2";
  const writingInk = pigments["gall-brown"].reference;
  const start = rgb(dark ? writingInk : parchment);
  const end = rgb(dark ? parchment : writingInk);
  // Vellum and Ink are the sampled anchors; Deep and Dense extend past Ink.
  return neutrals.map((_, i) => hexColor(start.map((c, j) => c + ((end[j] - c) * i) / 5)));
}

const editions = themes.map(({ name, mode, colors, palette, terminal }) => ({
  name,
  mode,
  colors,
  bright: palette.bright,
  terminal,
  references: neutralReferences(mode === "dark"),
  ratios: base16.map((id, i) => contrast(colors[id], i < 3 ? colors.ink : colors.vellum)),
}));
export type Edition = (typeof editions)[number];

const styles = themes.map(({ name, colors, semantic }) => {
  const properties = Object.entries(colors).map(([id, hex]) => `--${id}: ${hex};`);
  for (const role of ["error", "warning", "success", "modified"] as const)
    properties.push(`--${role}: ${semantic[role]};`);
  return `:root[data-edition="${name}"], [data-column="${name}"] {\n  ${properties.join("\n  ")}\n}`;
});
for (const id of primary) {
  styles.push(`:root[data-accent="${id}"] { --accent: var(--${id}); }`);
}

const html = (await Bun.file("site/index.html").text()).replace(
  /<code>(.*?)<\/code><\/pre>/gs,
  (_, code: string) =>
    `<code>${code
      .split("\n")
      .map((line) => `<span class="line">${line}</span>`)
      .join("\n")}</code></pre>`,
);
const css = styles.join("\n") + "\n" + (await Bun.file("site/style.css").text());
const references = Object.fromEntries(Object.entries(pigments).map(([id, p]) => [id, p.reference]));
const {
  outputs: [script],
} = await Bun.build({
  entrypoints: ["site/theme.ts"],
  format: "iife",
  target: "browser",
  define: { EDITIONS: JSON.stringify(editions), REFERENCES: JSON.stringify(references) },
});

const dev = Bun.argv.includes("--dev");
const output = dev ? "build/site" : "dist";
if (!dev) {
  rmSync("dist", { recursive: true, force: true });
  cpSync("site/assets", "dist/assets", { recursive: true });
}
await Bun.write(`${output}/index.html`, html);
await Bun.write(`${output}/style.css`, css);
await Bun.write(`${output}/theme.js`, script);
