import { version } from "../../package.json";
import type { ExportContext } from "../export";
import { ansi, syntax } from "../mappings";
import type { PortTheme } from "../themes";

function render({ title, mode, colors, terminal, semantic: s }: PortTheme) {
  const {
    vellum: bg,
    grain: surface,
    stain: selection,
    faded: muted,
    dilute: secondary,
    ink: fg,
    deep: strong,
  } = colors;
  const ui: Record<string, string> = {
    foreground: fg,
    focusBorder: s.accent,
    "textLink.foreground": s.link,
    "editor.background": bg,
    "editor.foreground": fg,
    "editorCursor.foreground": strong,
    "editor.selectionBackground": selection,
    "editor.selectionForeground": fg,
    "editor.inactiveSelectionBackground": selection,
    "editor.lineHighlightBackground": surface,
    "editorLineNumber.foreground": muted,
    "editorLineNumber.activeForeground": strong,
    "editor.findMatchBackground": selection,
    "editor.findMatchBorder": s.warning,
    "editor.findMatchHighlightBorder": s.hint,
    "editorWidget.background": surface,
    "editorError.foreground": s.error,
    "editorWarning.foreground": s.warning,
    "editorInfo.foreground": s.information,
    "editorHint.foreground": s.hint,
    "editorGutter.addedBackground": s.added,
    "editorGutter.modifiedBackground": s.modified,
    "editorGutter.deletedBackground": s.removed,
    "sideBar.background": surface,
    "sideBar.foreground": secondary,
    "sideBar.border": selection,
    "panel.border": selection,
    "activityBar.background": bg,
    "activityBar.foreground": fg,
    "activityBarBadge.background": s.accent,
    "activityBarBadge.foreground": bg,
    "button.background": s.accent,
    "button.foreground": bg,
    "list.activeSelectionBackground": selection,
    "list.activeSelectionForeground": fg,
    "list.inactiveSelectionBackground": surface,
    "list.inactiveSelectionForeground": fg,
    "tab.activeBackground": bg,
    "tab.activeForeground": fg,
    "tab.inactiveBackground": surface,
    "tab.inactiveForeground": secondary,
    "tab.activeBorderTop": s.accent,
    "statusBar.background": surface,
    "statusBar.foreground": fg,
    "terminal.background": bg,
    "terminal.foreground": fg,
    "terminalCursor.foreground": strong,
    "terminal.selectionBackground": selection,
    "terminal.selectionForeground": fg,
  };
  terminal.forEach((hex, i) => {
    ui[`terminal.ansi${i >= 8 ? "Bright" : ""}${ansi[i % 8]}`] = hex;
  });
  const token = (scope: string, foreground: string, fontStyle = "") => ({
    scope,
    settings: { foreground, fontStyle },
  });
  return JSON.stringify(
    {
      name: title,
      type: mode,
      colors: ui,
      tokenColors: [
        token("comment", muted, "italic"),
        token("keyword, storage", colors[syntax.keyword], "bold"),
        token("constant.numeric", colors[syntax.number]),
        token("constant.language, variable.other.constant", colors[syntax.constant], "bold"),
        token("string", colors[syntax.string]),
        token("entity.name.type, support.type, support.class, storage.type", colors[syntax.type]),
        token("entity.name.function, support.function, variable.function", colors[syntax.function]),
        token(
          "entity.name.tag, entity.name.decorator, keyword.operator",
          colors[syntax.special],
          "italic",
        ),
        token("constant.character.escape", colors[syntax.escape]),
        token("invalid", s.error, "underline"),
      ],
    },
    null,
    2,
  );
}

export default function vscode({ themes, write }: ExportContext) {
  const manifest = {
    name: "voynich",
    displayName: "Voynich",
    publisher: "cornelusleroux",
    version,
    license: "MIT",
    engines: { vscode: "^1.85.0" },
    categories: ["Themes"],
    contributes: {
      themes: themes.map(({ title, mode, slug }) => ({
        label: title,
        uiTheme: mode === "dark" ? "vs-dark" : "vs",
        path: `./themes/${slug}.json`,
      })),
    },
  };
  write("vscode/package.json", JSON.stringify(manifest, null, 2));
  for (const theme of themes) write(`vscode/themes/${theme.slug}.json`, render(theme));
}
