// Primary and secondary pigments in Base16 syntax order (08–0F).
export const syntax = {
  keyword: "hematite",
  number: "burnt-ochre",
  constant: "weld",
  string: "copper-green",
  type: "copper-wash",
  function: "azurite",
  special: "violet-lake",
  escape: "iron-earth",
} as const;
export const partners = {
  hematite: "madder-lake",
  "burnt-ochre": "red-lead",
  weld: "yellow-ochre",
  "copper-green": "malachite",
  "copper-wash": "verdigris",
  azurite: "indigo",
  "violet-lake": "folium",
  "iron-earth": "gall-brown",
} as const;
export const primary = Object.values(syntax);
export const secondary = primary.map((id) => partners[id]);
export const pigments = [...primary, ...secondary];
export const neutrals = ["vellum", "grain", "stain", "faded", "dilute", "ink", "deep", "dense"] as const;
export const base16 = [...neutrals, ...primary];
export const swatches = [...pigments, ...neutrals];

export const ansi = ["Black", "Red", "Green", "Yellow", "Blue", "Magenta", "Cyan", "White"];
export const ansiPigments = [
  "hematite",
  "copper-green",
  "weld",
  "azurite",
  "violet-lake",
  "copper-wash",
] as const;

export function label(id: string) {
  return id.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
