import type { ExportContext } from "../export";

import { rgb, hexColor } from "../colors";
import { syntax } from "../mappings";
import type { Theme } from "../themes";

function mix(from: string, to: string, amount: number) {
  const target = rgb(to);
  return hexColor(rgb(from).map((c, i) => c + (target[i] - c) * amount));
}

function scale(...steps: string[]) {
  return Object.fromEntries(steps.map((color, i) => [(i + 1) * 100, color]));
}

function render({ mode, colors: n, semantic: s }: Theme) {
  const { vellum: paper, grain: surface, stain: selection, faded: muted, ink } = n;
  const aliases = {
    gray: scale(
      n.dense,
      n.deep,
      ink,
      n.dilute,
      muted,
      mix(muted, selection, 0.5),
      selection,
      surface,
      paper,
    ),
    neutral: "$hue.gray",
    accent: "$hue.red",
    interactive: "$hue.accent",
  };
  const pigments = {
    red: n.hematite,
    orange: n["burnt-ochre"],
    yellow: n.weld,
    green: n["copper-green"],
    cyan: n["copper-wash"],
    blue: n.azurite,
    purple: n["violet-lake"],
  };
  // Both modes progress from strong ink to pale washes, keeping the writing color at 400.
  const hue: Record<string, ReturnType<typeof scale>> = {};
  for (const [name, color] of Object.entries(pigments)) {
    hue[name] = scale(
      ...[0.72, 0.48, 0.24].map((amount) => mix(color, n.dense, amount)),
      color,
      ...[0.2, 0.4, 0.6, 0.8, 0.94].map((amount) => mix(color, paper, amount)),
    );
  }

  const feedback = { error: s.error, warning: s.warning, success: s.success, info: s.information };
  const message = Object.entries(feedback).map(([key, base]) => [key, { base }]);
  const fills = Object.keys(feedback).map((key) => [key, { base: "$background.base" }]);
  const action = { base: ink, $disabled: muted, $selected: ink };
  const button = { base: "transparent", $hovered: selection, $focused: selection, $selected: selection };
  const changes = { added: hue.green[900], removed: hue.red[900] };
  const base = {
    categorical: Object.keys(pigments),
    text: {
      base: ink,
      muted,
      faint: muted,
      selection: ink,
      action: { primary: action, secondary: action, destructive: { base: paper } },
      formfield: { base: ink, $disabled: muted },
      feedback: Object.fromEntries(message),
    },
    background: {
      base: paper,
      selection,
      raised: { base: surface, high: mix(paper, surface, 0.5), max: paper },
      action: { primary: button, secondary: button, destructive: { base: s.error } },
      formfield: { base: "$background.base" },
      feedback: Object.fromEntries(fills),
    },
    border: { base: selection },
    scrollbar: { base: muted },
    diff: {
      text: { added: hue.green[300], removed: hue.red[300], context: ink, hunkHeader: s.link },
      background: { ...changes, context: "$background.base" },
      highlight: { added: hue.green[800], removed: hue.red[800] },
      lineNumber: { text: n.dilute, background: changes },
    },
    syntax: {
      comment: muted,
      keyword: n[syntax.keyword],
      function: n[syntax.function],
      variable: ink,
      string: n[syntax.string],
      number: n[syntax.number],
      type: n[syntax.type],
      operator: n[syntax.special],
      punctuation: n.dilute,
    },
    markdown: {
      text: ink,
      heading: s.accent,
      link: s.link,
      linkText: s.hint,
      code: n["copper-green"],
      blockQuote: muted,
      emphasis: n["violet-lake"],
      strong: n.deep,
      horizontalRule: muted,
      listItem: s.accent,
      listEnumeration: n["burnt-ochre"],
      image: s.link,
      imageText: ink,
      codeBlock: ink,
    },
    "@dialog": { background: { base: "$background.raised.base" } },
  };
  return { base, [mode]: { hue: { ...aliases, ...hue } } };
}

export default function opencode({ themes, write }: ExportContext) {
  for (const theme of themes)
    write(`opencode/${theme.slug}.json`, JSON.stringify(render(theme), null, 2));
}
