import { describe, expect, test } from "bun:test";
import { contrastRatio } from "../scripts/colors";
import { neutrals, primary, secondary, pigments } from "../scripts/mappings";
import { themes } from "../scripts/themes";

function check(group: Record<string, string>, keys: readonly string[]) {
  expect(Object.keys(group).sort()).toEqual([...keys].sort());
  for (const [id, hex] of Object.entries(group)) expect(hex, id).toMatch(/^#[0-9A-F]{6}$/);
}

test("four editions in display order", () => {
  expect(themes.map(({ name, mode }) => [name, mode])).toEqual([
    ["Dawn", "light"],
    ["Noon", "light"],
    ["Dusk", "dark"],
    ["Night", "dark"],
  ]);
});

for (const { palette, colors, terminal } of themes) {
  const { vellum, grain, stain, faded, ink } = colors;

  describe(palette.name, () => {
    test("complete palette with 24 distinct working colors", () => {
      check(palette.neutrals, neutrals);
      check(palette.primary, primary);
      check(palette.secondary, secondary);
      check(palette.bright, pigments);
      expect(new Set(Object.values(colors)).size).toBe(24);
    });

    for (const background of [vellum, grain]) {
      test(`text and pigment contrast on ${background}`, () => {
        expect(contrastRatio(ink, background), "Ink").toBeGreaterThanOrEqual(7);
        expect(contrastRatio(faded, background), "Faded").toBeGreaterThanOrEqual(4.5);
        for (const name of pigments) {
          const normal = contrastRatio(colors[name], background);
          expect(normal, name).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(palette.bright[name], background), `bright ${name}`).toBeGreaterThan(
            normal,
          );
        }
      });
    }

    test("selection and ANSI contrast", () => {
      expect(contrastRatio(ink, stain)).toBeGreaterThanOrEqual(4.5);
      expect(terminal).toHaveLength(16);
      for (const [i, hex] of terminal.entries())
        expect(contrastRatio(hex, vellum), `ANSI ${i}`).toBeGreaterThanOrEqual(4.5);
    });
  });
}
