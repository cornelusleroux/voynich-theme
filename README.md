# Voynich

Four color themes inspired by the ink, vellum and pigments of the fifteenth-century [Voynich manuscript](https://collections.library.yale.edu/catalog/2002046).

The two light editions pair warm parchment with olive greens in **Dawn** and pale vellum with mineral blues in **Noon**. In the dark editions, the brown ink and muted gold of **Dusk** give way to the charcoal and luminous azurite of **Night**.

![Voynich Dawn and Noon above Dusk and Night, each showing eight pigment pairs and eight neutrals](assets/editions.png)

> [!NOTE]
> Voynich is in public preview. The palettes are mostly established, and the individual application ports are still being tested and refined.

Browse the [finished palettes](palettes/), [build the offline showcase](#development) or see [PALETTE.md](PALETTE.md) for color recipes, manuscript samples and contrast checks.

## Ports

Installation examples use Noon, the default edition. Substitute `dawn`, `dusk` or `night` for other editions.

| Port | Installation |
| --- | --- |
| [Base16](ports/base16/) | Import `voynich-noon.yaml` into a builder that accepts the Tinted Theming Base16 format. |
| [CSS](ports/css/) | Load `voynich-noon.css` before your styles. Use `var(--voynich-ink)` on `var(--voynich-vellum)`. |
| [Ghostty](ports/ghostty/) | Copy `voynich-noon` to `~/.config/ghostty/themes/` and set `theme = voynich-noon` in Ghostty’s configuration. |
| [Hyprcursors](ports/hyprcursors/) | Extract `voynich-noon-hyprcursor.tar.gz` into `~/.local/share/icons/`. Try `hyprctl setcursor voynich-noon 24` in Hyprland. |
| [Inkscape](ports/inkscape/) | Copy `voynich-noon.gpl` to the user palettes directory under **Preferences → System**. Restart and select **Voynich Noon**. |
| [KDE Plasma](ports/kde/) | Copy `voynich-noon.colors` to `~/.local/share/color-schemes/`. Select **Voynich Noon** under **Colors & Themes → Colors**. |
| [Konsole](ports/konsole/) | Copy the `.colorscheme` files to `~/.local/share/konsole/`. Restart Konsole and choose **Voynich Noon** under **Edit Current Profile → Appearance**. |
| [LaTeX](ports/latex/) | Place `voynich.sty` beside your document. Load `\usepackage[noon]{voynich}` and use `\textcolor{VoynichCopperGreen}{Leaves}`. |
| [LibreOffice](ports/libreoffice/) | Copy `voynich-noon.soc` to your profile’s `user/config/` (usually `~/.config/libreoffice/4/user/config/`). Restart and select it in the color picker. |
| [Neovim](ports/nvim/) | Add the absolute path to `ports/nvim` to your runtime path, enable `termguicolors`, then run `:colorscheme voynich-noon`. |
| [Omarchy](ports/omarchy/) | Run `cp -R ports/omarchy/voynich-noon ~/.config/omarchy/themes/`, then select **Voynich Noon** in the theme picker. Use `omarchy theme bg intro enable` or `omarchy theme bg intro disable` to control wallpaper introductions for all themes. |
| [OpenCode v2](ports/opencode/) | Copy `voynich-noon.json` to `~/.config/opencode/themes/`. Choose `voynich-noon` under **Ctrl+P → Open settings → Theme**. |
| [Tailwind CSS v4](ports/tailwind/) | Import `ports/tailwind/voynich-noon.css` after `@import "tailwindcss";`. Try `bg-voynich-vellum text-voynich-ink`. |
| [VS Code](ports/vscode/) | Copy `ports/vscode` to `~/.vscode/extensions/cornelusleroux.voynich-<version>`, using the version in the [extension manifest](ports/vscode/package.json). Reload the window and choose **Voynich Noon** under **Preferences: Color Theme**. |
| [X Cursors](ports/xcursors/) | Extract `voynich-noon-xcursor.tar.gz` into `~/.local/share/icons/`. Select **Voynich Noon** in your desktop’s cursor settings or set `XCURSOR_THEME=voynich-noon`. |

## Cursors

The cursors draw inspiration from the tools and marginalia of medieval scribes. A pen nib forms the pointer, a [manicule](https://en.wikipedia.org/wiki/Manicule) marks links, and a turning celestial wheel indicates activity.

![All 27 Hematite cursors in Dawn and Noon above Dusk and Night](assets/cursors.png)

Both formats include 27 designs. Hyprcursor uses scalable SVGs; Xcursor provides 12 sizes from 16 to 96 px. On Hyprland, extract both archives into the same icons directory.

<details>
<summary>Cursor guide</summary>

![All 27 cursors with their names, identifiers and uses](assets/cursor-guide.png)

</details>

## Omarchy wallpapers

Each edition includes an illustrated 4K wallpaper, matching blank vellum and a silent six-second introduction.

**Germination** (Dawn) and **Herbarium** (Noon) draw on the manuscript’s botanical illustrations. **Solar Wheel** (Dusk) and **Firmament** (Night) take inspiration from its celestial diagrams.

![Illustrated wallpapers: Dawn and Noon above Dusk and Night](assets/wallpapers.jpg)

## Custom accents

Hematite is the default accent. Generate all four editions with another primary pigment using [Bun](https://bun.sh/):

```sh
bun run export --accent azurite             # Omarchy and KDE Plasma
bun run export --accent azurite --cursors   # Include cursor archives
```

Choose `hematite`, `burnt-ochre`, `weld`, `copper-green`, `copper-wash`, `azurite`, `violet-lake` or `iron-earth`.

Install custom variants from `build/`, for example `build/omarchy/voynich-noon-azurite/`. Only the accent changes.

## Development

The [showcase](site/), [port generators](scripts/ports/) and artwork use the committed JSON palettes for [Dawn](palettes/dawn.json), [Noon](palettes/noon.json), [Dusk](palettes/dusk.json) and [Night](palettes/night.json). Run these commands from the repository root with [Bun](https://bun.sh/):

```sh
bun install             # Install development dependencies
bun run check           # Check types, lint Python and verify formatting
bun run format          # Format source files with Prettier and Ruff
bun run dev             # Serve locally with automatic rebuilds and browser reload
bun run build           # Build the standalone showcase in dist/
bun test                # Check palette completeness and readability
bun run report          # Compare color-vision simulations and ANSI alternatives
bun run export          # Write default color themes to ports/
```

`check` and `format` use [uv](https://docs.astral.sh/uv/) to run Ruff. Formatting skips HTML, Markdown and generated files.

The development server uses `build/site/`. Edit the [HTML templates](site/index.html) and [stylesheet](site/style.css) to change the showcase. [render.ts](site/render.ts) creates the swatches and tables once and updates their values when you switch editions.

`bun run build` replaces `dist/` with a standalone copy. Open `dist/index.html` offline or publish `dist/` to a static host. For Cloudflare Pages, use `bun run build` and set the output directory to `dist`.

Each [port module](scripts/ports/) receives all four editions and writes its own files. Register new ports in [export.ts](scripts/export.ts).

To revisit the [color recipes](PALETTE.md#color-generation), edit [the source parameters](palettes/source/), run `bun run generate`, review the JSON changes and run `bun test`. Only `generate` rewrites the palettes.

### Versioning

Voynich follows [ZeroVer](https://0ver.org/). Minor versions introduce new ports, artwork or palette revisions. Patch versions correct existing themes. Git tags such as `v0.1.0` mark releases.

[package.json](package.json) defines the collection version. When bumping it, set the same version in [pyproject.toml](pyproject.toml) and run `uv lock`. `bun run export` writes it to the VS Code extension manifest.

### Artwork

uv manages Python 3.11+ and the locked Pillow and NumPy dependencies.

- **Cursors:** `bun run export --cursors` also builds the archives, preview and guide. Requires `rsvg-convert` and `xcursorgen`.
- **Wallpapers:** `bun run export --wallpapers` rebuilds the default Omarchy artwork with FFmpeg (libx264). For stills alone, run `uv run scripts/ports/wallpapers.py --stills`. Custom accents reuse the default artwork.

## Future work

- Review existing ports in their native applications.
- Explore Chromium, GTK 3, GTK 4 and libadwaita ports.

## Credits

- **Botanical illustration:** [Beinecke MS 408, folio 3r](<https://commons.wikimedia.org/wiki/File:Voynich_Manuscript_(7).jpg>), Yale University, via Wikimedia Commons. Public domain.
- **Wallpapers:** [Original artwork](scripts/ports/wallpapers.py) inspired by folios [3r](https://collections.library.yale.edu/iiif/2/1006080/full/full/0/default.jpg), [3v](https://collections.library.yale.edu/iiif/2/1006081/full/full/0/default.jpg), [4v](https://collections.library.yale.edu/iiif/2/1006083/full/full/0/default.jpg), [14v](https://collections.library.yale.edu/iiif/2/1006101/full/full/0/default.jpg) and [67r](https://collections.library.yale.edu/iiif/2/1006194/full/full/0/default.jpg).
- **Icons:** [Lucide](https://github.com/lucide-icons/lucide/tree/ce9a270af8fc2ad67fb4bec7c86e4bda82180bc8/icons). Include the [ISC and MIT notices](site/assets/icons/LICENSE) when redistributing the icons.
- **Fonts:** EB Garamond, Source Sans 3 and Source Code Pro via [Fontsource](https://fontsource.org/), under the [SIL Open Font License](site/assets/fonts/OFL.txt).

## License

The original theme, code and exports use the [MIT license](LICENSE). The manuscript images, icons and fonts retain their respective terms above.
