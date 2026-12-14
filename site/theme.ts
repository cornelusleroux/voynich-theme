import { editions, initialize } from "./render";

const updateColors = initialize();
const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const buttons = document.querySelectorAll<HTMLButtonElement>("button[data-edition]");
const picker = $("#accent-options");
const options = picker.querySelectorAll<HTMLInputElement>("input");
const url = new URL(location.href);
function preference(key: string, options: string[], fallback: string) {
  const value = url.searchParams.get(key);
  if (value && options.includes(value)) return value;
  try {
    const saved = localStorage.getItem(key);
    if (saved && options.includes(saved)) return saved;
  } catch {}
  return fallback;
}

let edition = preference(
  "edition",
  editions.map(({ name }) => name),
  document.documentElement.dataset.edition!,
);
let accent = preference(
  "accent",
  Array.from(options, (o) => o.value),
  document.documentElement.dataset.accent!,
);

function savePreferences() {
  url.hash = location.hash;
  url.searchParams.set("edition", edition);
  url.searchParams.set("accent", accent);
  try {
    history.replaceState(null, "", url);
  } catch {}
  try {
    localStorage.setItem("edition", edition);
    localStorage.setItem("accent", accent);
  } catch {}
}

function renderAccent() {
  const selected = $<HTMLInputElement>(`#accent-options [value="${accent}"]`);
  selected.checked = true;
  document.documentElement.dataset.accent = accent;
  $("#command-accent").textContent = selected.ariaLabel;
  $("#command-slug").textContent = accent;
}

picker.addEventListener("change", (event) => {
  accent = (event.target as HTMLInputElement).value;
  savePreferences();
  renderAccent();
});

function render() {
  const root = document.documentElement;
  const current = editions.find(({ name }) => name === edition)!;
  root.dataset.edition = edition;
  root.classList.toggle("dark", current.mode === "dark");
  $("#edition").textContent = edition;
  buttons.forEach((button) => {
    const selected = button.dataset.edition === edition;
    button.setAttribute("aria-pressed", String(selected));
  });
  updateColors(current);
}

let timer: ReturnType<typeof setTimeout>;
async function copy(text: string, command = false) {
  try {
    await navigator.clipboard.writeText(text);
    const toast = $("output");
    toast.style.setProperty("--swatch", command ? "var(--accent)" : text);
    toast.textContent = command ? "Command copied" : `Copied ${text}`;
    toast.classList.add("visible");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("visible"), 1800);
  } catch {
    prompt(command ? "Copy this command:" : "Copy this color:", text);
  }
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button");
  if (!button) return;
  const data = button.dataset;
  if (button.id === "copy-command") return copy($("#command").textContent!, true);
  if (data.copy) return copy(data.copy);
  if (data.edition) {
    edition = data.edition;
    savePreferences();
    render();
  }
});

renderAccent();
render();

function openComparison() {
  if (location.hash === "#comparison") {
    $<HTMLDetailsElement>("#comparison details").open = true;
    $("#comparison").scrollIntoView();
  }
}
window.addEventListener("hashchange", openComparison);
openComparison();
