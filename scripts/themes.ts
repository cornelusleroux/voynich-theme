import dawn from "../palettes/dawn.json";
import noon from "../palettes/noon.json";
import dusk from "../palettes/dusk.json";
import night from "../palettes/night.json";
import { ansiPigments } from "./mappings";

export const themes = [dawn, noon, dusk, night].map((palette) => {
  const { name, appearance: mode, bright } = palette;
  const colors = { ...palette.neutrals, ...palette.primary, ...palette.secondary };
  const dark = mode === "dark";
  const terminal = [
    dark ? colors.faded : colors.deep,
    ...ansiPigments.map((id) => colors[id]),
    dark ? colors.ink : colors.faded,
    dark ? colors.dilute : colors.dense,
    ...ansiPigments.map((id) => bright[id]),
    dark ? colors.dense : colors.dilute,
  ];
  const semantic = {
    error: colors.hematite,
    warning: colors["burnt-ochre"],
    success: colors["copper-green"],
    information: colors.azurite,
    hint: colors["copper-wash"],
    accent: colors.hematite,
    link: colors.azurite,
    added: colors.malachite,
    modified: colors["yellow-ochre"],
    removed: colors["madder-lake"],
  };
  return { palette, name, mode, colors, terminal, semantic };
});

export type Theme = (typeof themes)[number];
export type PortTheme = Theme & { edition: string; slug: string; title: string };
