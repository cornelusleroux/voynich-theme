import { ansi, base16, label, neutrals, primary, secondary, syntax } from "../scripts/mappings";
import type { Edition } from "./build";

type Pigment = keyof Edition["bright"];
type Color = keyof Edition["colors"];

// Bun embeds the finished colors and measurements for offline use.
declare const EDITIONS: Edition[];
declare const REFERENCES: Record<Pigment, string>;
export const editions = EDITIONS;
const references = REFERENCES;

function clone<T extends HTMLElement>(id: string) {
  const template = document.querySelector<HTMLTemplateElement>(`#${id}`)!;
  return template.content.firstElementChild!.cloneNode(true) as T;
}

function paint(button: HTMLButtonElement, name: string, hex: string) {
  button.dataset.copy = hex;
  button.ariaLabel = `Copy ${name} ${hex}`;
  button.style.background = hex;
}

function tone(name: string, hex: string) {
  const button = clone<HTMLButtonElement>("tone");
  paint(button, name, hex);
  return button;
}

function isPigment(id: Color): id is Pigment {
  return id in references;
}

function comparison(table: HTMLTableElement, ids: readonly Color[]) {
  const paired = isPigment(ids[0]);
  const head = clone<HTMLTableRowElement>("comparison-head");
  head.cells[0].textContent = paired ? "Pigment" : "Color";
  table.createTHead().append(head);
  for (const { name } of editions) {
    const column = clone<HTMLTableCellElement>("column");
    column.dataset.column = name;
    if (paired) column.prepend(name);
    else column.textContent = name;
    head.append(column);
  }
  const body = table.createTBody();
  ids.forEach((id, index) => {
    const row = clone<HTMLTableRowElement>("comparison-row");
    const name = label(id);
    row.cells[0].textContent = name;
    const reference = isPigment(id) ? references[id] : editions[0].references[index];
    row.cells[1].append(tone(`${name} reference`, reference));
    for (const edition of editions) {
      const cell = row.insertCell();
      cell.dataset.column = edition.name;
      const title = `${edition.name} ${name}`;
      if (isPigment(id)) {
        const pair = document.createElement("div");
        pair.className = "tones";
        pair.append(
          tone(`${title} normal`, edition.colors[id]),
          tone(`${title} bright`, edition.bright[id]),
        );
        cell.append(pair);
      } else {
        cell.append(tone(title, edition.colors[id]));
      }
    }
    body.append(row);
  });
}

function swatches(grid: HTMLElement, ids: readonly Color[]) {
  return ids.map((id, index) => {
    const swatch = clone("swatch");
    const name = label(id);
    const reference = swatch.querySelector<HTMLButtonElement>(".reference")!;
    const button = swatch.querySelector<HTMLButtonElement>(".color")!;
    const hex = button.querySelector("small")!;
    button.querySelector(".name")!.textContent = name;
    button.querySelector<HTMLElement>(".chip")!.style.background = `var(--${id})`;
    if (isPigment(id)) paint(reference, `${name} reference`, references[id]);
    grid.append(swatch);
    return (edition: Edition) => {
      if (!isPigment(id)) paint(reference, `${name} reference`, edition.references[index]);
      const value = edition.colors[id];
      button.dataset.copy = value;
      button.ariaLabel = `Copy ${name} ${value}`;
      hex.textContent = value;
    };
  });
}

function metrics() {
  const roles = [
    "Background",
    "Surface",
    "Selection",
    "Comments",
    "Secondary",
    "Foreground",
    "Strong",
    "Emphasis",
    ...Object.keys(syntax).map((role) => label(role) + "s"),
  ];
  const grid = document.querySelector("#metrics")!;
  return base16.map((id, i) => {
    const row = clone("metric");
    row.firstElementChild!.textContent = `base0${i.toString(16).toUpperCase()}`;
    const role = row.querySelector("span")!;
    role.textContent = roles[i];
    role.style.color = i < 3 ? "var(--ink)" : `var(--${id})`;
    role.style.background = i < 3 ? `var(--${id})` : "var(--vellum)";
    grid.append(row);
    return (edition: Edition) => {
      row.lastElementChild!.textContent = `${edition.ratios[i]}:1`;
    };
  });
}

function terminal() {
  const table = document.querySelector<HTMLTableElement>("#ansi")!;
  for (const name of ansi) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = name;
    table.rows[0].append(th);
  }
  return ["Normal", "Bright"].flatMap((variant, row) =>
    ansi.map((name, i) => {
      const button = clone<HTMLButtonElement>("tone");
      table.rows[row + 1].insertCell().append(button);
      return (edition: Edition) =>
        paint(button, `${variant} ${name}`, edition.terminal[row * ansi.length + i]);
    }),
  );
}

export function initialize() {
  const picker = document.querySelector("#accent-options")!;
  for (const id of primary) {
    const input = clone<HTMLInputElement>("accent");
    input.value = id;
    input.ariaLabel = label(id);
    input.style.setProperty("--pigment", `var(--${id})`);
    picker.append(input);
  }
  comparison(document.querySelector("#core")!, primary);
  comparison(document.querySelector("#alternatives")!, secondary);
  comparison(document.querySelector("#paper")!, neutrals);
  const updates = [
    ...swatches(document.querySelector("#primary")!, primary),
    ...swatches(document.querySelector("#secondary")!, secondary),
    ...swatches(document.querySelector("#neutrals")!, neutrals),
    ...metrics(),
    ...terminal(),
  ];
  return (edition: Edition) => updates.forEach((update) => update(edition));
}
