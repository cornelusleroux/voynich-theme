# Voynich palette

Each [edition](palettes/) has eight primary pigments, eight secondary pigments and eight neutrals. The four JSON files contain the working colors and bright variants.

## Pigment pairs

Each primary supplies a syntax color. Its secondary offers a related accent for application themes. Both have [normal and bright variants](#bright-variants).

| Base16 | Primary      | Syntax role | Secondary    |
| ------ | ------------ | ----------- | ------------ |
| 08     | Hematite     | Keywords    | Madder Lake  |
| 09     | Burnt Ochre  | Numbers     | Red Lead     |
| 0A     | Weld         | Constants   | Yellow Ochre |
| 0B     | Copper Green | Strings     | Malachite    |
| 0C     | Copper Wash  | Types       | Verdigris    |
| 0D     | Azurite      | Functions   | Indigo       |
| 0E     | Violet Lake  | Specials    | Folium       |
| 0F     | Iron Earth   | Escapes     | Gall Brown   |

## Vellum and ink

The neutral names and roles stay the same in every edition. Each edition has its own working scale, chosen for readability. Enable **Show references** to see the [sampled scale](#vellum-and-ink-sampling) alongside it.

| Base16 | Material name | Role       |
| ------ | ------------- | ---------- |
| 00     | Vellum        | Background |
| 01     | Grain         | Surface    |
| 02     | Stain         | Selection  |
| 03     | Faded         | Comments   |
| 04     | Dilute        | Secondary  |
| 05     | Ink           | Foreground |
| 06     | Deep          | Strong     |
| 07     | Dense         | Emphasis   |

## Application mapping

Base16 uses the neutrals (`00`–`07`) and primary pigments (`08`–`0F`) above. Application roles stay consistent across editions.

| Role        | Pigment      |
| ----------- | ------------ |
| Accent      | Hematite ([configurable](README.md#custom-accents)) |
| Error       | Hematite     |
| Warning     | Burnt Ochre  |
| Success     | Copper Green |
| Information | Azurite      |
| Link        | Azurite      |
| Hint        | Copper Wash  |
| Added       | Malachite    |
| Modified    | Yellow Ochre |
| Removed     | Madder Lake  |

### ANSI

The terminal specimen in the [showcase](README.md#development) uses normal and bright variants of six primary pigments.

| ANSI normal / bright | Color   | Pigment      |
| -------------------- | ------- | ------------ |
| 1 / 9                | Red     | Hematite     |
| 2 / 10               | Green   | Copper Green |
| 3 / 11               | Yellow  | Weld         |
| 4 / 12               | Blue    | Azurite      |
| 5 / 13               | Magenta | Violet Lake  |
| 6 / 14               | Cyan    | Copper Wash  |

Black (0 / 8) and white (7 / 15) use neutral pairs:

- **Dawn and Noon:** Deep / Dense for black, Faded / Dilute for white.
- **Dusk and Night:** Faded / Dilute for black, Ink / Dense for white.

The generated brights increase contrast against Vellum for all six chromatic slots across the four editions. Substituting secondary pigments sometimes reduces contrast: Noon’s Azurite measures 7.83:1, Indigo 5.96:1 and bright Azurite 10.26:1.

Use Vellum for text on solid pigment backgrounds. Dawn’s Ink on Hematite gives only 1.67:1, while Vellum gives 4.90:1.

## Readability audit

`bun test` runs the [readability tests](tests/palette.test.ts) on the finished palettes, checking for 24 distinct colors per edition and these minimum contrast ratios:

- Ink on Vellum and Grain: **7:1**.
- Comments and all 16 pigments on both grounds: **4.5:1**, with higher contrast for each bright variant.
- Ink on Stain and all 16 ANSI colors on Vellum: **4.5:1**.

Run `bun run report` for selection visibility, ANSI alternatives and the closest pigment pairs in OKLab. The simulations apply the [Machado, Oliveira and Fernandes matrices](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html) at full severity to linear sRGB, clipping to gamut. Grayscale uses relative luminance.

Small distances flag potential confusion. Simulations cannot predict every reader’s experience. The editor themes use bold keywords and constants and italic comments and specials. The terminal specimen pairs status colors with symbols and text.

## Color generation

`bun run generate` runs [the generator](scripts/palette.ts) with the [pigment references](palettes/source/pigments.json) and [edition parameters](palettes/source/editions.json). The neutral scales are hand-picked and copied unchanged.

| Edition | Lightness limit | Chroma multiplier | Hue rotation |
| --- | ---: | ---: | ---: |
| Dawn | 0.490 | 0.94 | 0° |
| Noon | 0.515 | 1.14 | −2° |
| Dusk | 0.720 | 0.91 | +5° |
| Night | 0.735 | 1.16 | −5° |

1. Convert each sRGB reference to [OKLCH](https://www.w3.org/TR/css-color-4/#color-conversion-code). Add the pigment and edition hue rotations and apply both chroma multipliers. For example, Copper Wash turns 44° toward teal before the edition adjustment to distinguish types from green strings.
2. Cap lightness at the edition limit on light backgrounds and use it as a floor on dark backgrounds. Apply the pigment’s `lightnessStep` toward the foreground. Two steps depend on appearance: lower Iron Earth by 0.05 in light editions to separate it from ochre, and raise Weld by 0.06 in dark editions.
3. Multiply chroma by 0.97 until the color fits sRGB. If the rounded color falls below 4.5:1 on Grain, move lightness 0.002 toward the foreground and retry with the original requested chroma.

### Bright variants

Start with the final normal lightness and the requested chroma before gamut adjustment. Hold hue constant.

- **Dawn and Noon:** multiply lightness and chroma by 0.84.
- **Dusk and Night:** move lightness 30% toward white and multiply chroma by 0.60.

Apply the same sRGB gamut adjustment. Edition Comparison in the showcase shows normal on the left and bright on the right.

## Historical references

Eight references come from [Yale’s facsimile](https://collections.library.yale.edu/catalog/2002046): seven painted colors and Gall Brown from handwriting. Scan colors alone cannot establish chemical composition.

- **Material:** Names reflect materials reported in the [McCrone analysis](https://library.yale.edu/sites/default/files/2026-06/voynich_analysis.pdf). Its findings apply only to the samples tested.
- **Derived:** Variations on colors in the scan, including [yellowish passages of uncertain origin](https://www.voynich.nu/origin.html).
- **Extension:** Interpretations of colors from the wider medieval palette.

| Pigment | Classification | Historical inspiration |
| --- | --- | --- |
| Hematite | Material | The iron oxide that gives [red ochre](https://colourlex.com/project/red-ochre/) its color, found in the manuscript’s red-brown paint. |
| Burnt Ochre | Derived | The warm red of yellow ochre after heating. |
| Weld | Derived | A [yellow dye](https://cameo.mfa.org/wiki/Weld_dye) from *Reseda luteola*. The color comes from a tan leaf on folio 1v, where weld has not been identified. |
| Copper Green | Material | The manuscript’s copper-based green paint. Its exact composition remains uncertain. |
| Copper Wash | Derived | A diluted interpretation of Copper Green, inspired by a pale leaf on folio 1v. |
| Azurite | Material | A blue [copper mineral](https://colourlex.com/project/azurite/) ground into pigment for the manuscript’s blue paint. |
| Violet Lake | Extension | A violet interpretation of [lake pigments](https://blog.metmuseum.org/cloistersgardens/2013/02/08/vegetable-gold), made by fixing a dye to a solid base. |
| Iron Earth | Derived | The brown tones of iron-rich earth pigments such as [umber](https://colourlex.com/project/umber/). |
| Madder Lake | Extension | A [red lake](https://colourlex.com/project/madder-lake/) made from dye extracted from madder roots. |
| Red Lead | Extension | An [orange-red lead oxide](https://colourlex.com/project/red-lead/) used to mark headings and initials in manuscripts. |
| Yellow Ochre | Extension | A [yellow earth](https://colourlex.com/project/yellow-ochre/) colored by the iron mineral goethite. |
| Malachite | Extension | A [green copper mineral](https://colourlex.com/project/malachite/) ground into pigment for illumination. |
| Verdigris | Extension | A [blue-green pigment](https://colourlex.com/project/verdigris/) traditionally made by exposing copper to vinegar vapors. |
| Indigo | Extension | A [deep blue dye](https://colourlex.com/project/indigo/) obtained from plants such as woad. |
| Folium | Extension | A [blue-purple watercolor](https://www.science.org/doi/10.1126/sciadv.aaz7772) made from the fruit skins of *Chrozophora tinctoria*. |
| Gall Brown | Material | The brown-black iron gall ink used for both writing and drawing in the manuscript. |

### Sampling methodology and measurements

All coordinates below are top-left pixel offsets from the full-resolution Yale JPEG, without resizing. Use the [Yale manifest](https://collections.library.yale.edu/manifests/2002046) for folio labels. Substitute the image ID, crop dimensions and offsets in this example:

```sh
curl -fL https://collections.library.yale.edu/iiif/2/1006078/full/full/0/default.jpg -o scan.jpg
magick scan.jpg -crop 101x101+800+3260 -depth 8 rgb:patch.rgb
```

#### Vellum and ink sampling

The reference pair is **parchment `#C9B6A2`** and **writing ink `#6F5A45`**. Their contrast is 3.32:1. Dawn’s working ink reaches only 5.58:1 on the sampled parchment, so Dawn uses a lighter ground (`#E9DDCB`).

| Folio | Image ID | Parchment x,y | Median    | Text x,y | Stroke median |
| ----- | -------- | ------------- | --------- | -------- | ------------- |
| 2r    | 1006078  | 800,3260      | `#BEA98F` | 560,2520 | `#705A43`     |
| 3r    | 1006080  | 1110,2800     | `#C9B6A2` | 430,590  | `#6C5A47`     |
| 4v    | 1006083  | 1170,2880     | `#CEB8A3` | 740,540  | `#7B634B`     |
| 14v   | 1006101  | 860,2920      | `#C5B2A0` | 790,520  | `#5E4B3A`     |
| 25r   | 1006122  | 840,3010      | `#CEBBA9` | 450,450  | `#886F58`     |
| 103r  | 1006254  | 1270,3400     | `#C4B09C` | 680,1550 | `#67503F`     |
| 107r  | 1006262  | 1190,3430     | `#D0BBA7` | 880,890  | `#6F5745`     |

1. **Parchment:** take the median of each 8-bit RGB channel in a 101 × 101 patch.
2. **Ink:** sort a 600 × 250 text patch by increasing `2126R + 7152G + 722B`. Take channel medians of the darkest 3,001 pixels (about 2%).
3. For each material, take each channel’s median across the seven folios.

The ink sample balances stroke coverage and parchment showing through. On 14v the darkest 301 pixels give `#453323`, while the darkest 15,001 give `#796552`.

`neutralReferences` places the samples at Vellum (`00`) and Ink (`05`). Each step adds one fifth of the difference in encoded sRGB, rounded to the nearest byte after interpolation. Deep and Dense extend two steps past Ink. Dusk and Night swap the endpoints first. The comparison table always uses manuscript order. The working neutral scales are individually chosen for readability.

#### Pigment sampling

Each painted patch measures 21 × 21 pixels. Take the 221st sorted value in each channel. For red, green and blue, take the channel medians across the three patches in that group. This gives one reference per family while retaining the observed variation below.

| Family       | Folio and area         | Image ID | x,y       | Patch median | Reference |
| ------------ | ---------------------- | -------- | --------- | ------------ | --------- |
| Hematite     | 3r leaf stripe         | 1006080  | 2130,800  | `#984B3E`    | `#985746` |
|              | 99r vessel             | 1006246  | 410,670   | `#B05946`    |           |
|              | 103r marginal star     | 1006254  | 326,1455  | `#96574B`    |           |
| Burnt Ochre  | 3v root                | 1006081  | 1880,3010 | `#A46545`    | `#A46545` |
| Weld         | 1v tan leaf            | 1006077  | 1660,790  | `#C29A6D`    | `#C29A6D` |
| Copper Green | 14v leaf               | 1006101  | 1360,2080 | `#5A745E`    | `#5A745E` |
|              | 25r leaf               | 1006122  | 1530,1230 | `#5B7053`    |           |
|              | 100v–101r leaf         | 1006249  | 2490,1910 | `#5A7A62`    |           |
| Copper Wash  | 1v pale leaf           | 1006077  | 2240,1640 | `#82987D`    | `#82987D` |
| Azurite      | 3v flower              | 1006081  | 2170,460  | `#39495D`    | `#394C5D` |
|              | 4v flower              | 1006083  | 2020,690  | `#3B4C5A`    |           |
|              | 69v–70r radial diagram | 1006199  | 1490,1720 | `#304F62`    |           |
| Iron Earth   | 4v root                | 1006083  | 1770,3060 | `#876845`    | `#876845` |

### Retired pigment studies

| Study       | Reference | Reason for setting it aside                                                                                   |
| ----------- | --------- | ------------------------------------------------------------------------------------------------------------- |
| Rose Earth  | `#C67575` | Close to Hematite across editions.                                                                            |
| Straw       | `#C0A457` | Close to Weld on light paper.                                                                                 |
| Walnut      | `#87603B` | Gall Brown connects the earth tones to sampled ink.                                                           |
| Vermilion   | `#D94E30` | Red Lead fills the vivid orange role.                                                                         |
| Terre Verte | `#819054` | Malachite gives a stronger contrast with olive greens.                                                        |
| Chalk       | `#BCB6A6` | The reported calcium carbonate in white material inspired Chalk. The neutrals already cover its screen roles. |
