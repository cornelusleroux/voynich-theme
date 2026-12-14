"""Build Xcursor and Hyprcursor archives from the editions supplied by cursors.ts."""

import gzip
import io
import json
import shutil
import subprocess
import sys
import tarfile
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from PIL import Image, ImageColor, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SIZES = (16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96)
DELAY = 80
GOLD = "#DFB36A"

# Older X11 and toolkit names share the same files as their standard counterparts.
ALIASES = {
    "default": "left_ptr arrow top_left_arrow center_ptr draft wayland-cursor",
    "pointer": "hand1 hand2 pointing_hand 9d800788f1b08800ae810202380a0822 e29285e634086352946a0e7090d73106",
    "grab": "openhand open_hand",
    "grabbing": "closedhand closed_hand dnd-move dnd-none 4498f0e0c1937ffe01fd06f973665830 9081237383d90e509aa00f00170e968f fcf21c00b30f7e3f83fe0dfd12e71cff",
    "text": "xterm ibeam",
    "crosshair": "cross cross_reverse diamond_cross tcross",
    "cell": "plus",
    "move": "fleur size_all all-resize all-scroll",
    "ew-resize": "e-resize w-resize left_side right_side size_hor size-hor h_double_arrow sb_h_double_arrow 028006030e0e7ebffc7f7070c0600140",
    "ns-resize": "n-resize s-resize top_side bottom_side size_ver size-ver v_double_arrow sb_v_double_arrow 00008160000006810000408080010102",
    "nwse-resize": "nw-resize se-resize top_left_corner bottom_right_corner size_fdiag size-fdiag bd_double_arrow c7088f0f3e6c8088236ef8e1e3e70000",
    "nesw-resize": "ne-resize sw-resize top_right_corner bottom_left_corner size_bdiag size-bdiag fd_double_arrow fcf1c3c7cd4491d801f1e1c78f100000",
    "col-resize": "split_h",
    "row-resize": "split_v",
    "wait": "watch",
    "progress": "half-busy left_ptr_watch 00000000000000020006000e7e9ffc3f 08e8e1c95fe2fc01f976f1e063a24ccd 3ecb610c1bf2410f44200f48c40d3599",
    "help": "question_arrow left_ptr_help whats_this 5c6cd98b3f3ebcb1f9c7f1c204630408 d9ce0ab605698f320427677b458ad60b",
    "not-allowed": "circle crossed_circle forbidden 03b6e0fcb3499374a867c041f52298f0",
    "no-drop": "dnd-no-drop",
    "copy": "dnd-copy 1081e37283d90000800003c07f3ef6bf 6407b0e94181790501fd1e167b474872 b66166c04f8c3109214a4fbd64a50fc8",
    "alias": "link dnd-link 3085a0e285430894940527032f8b26df 640fb0e74195791501fd1ed57b41487f a2a266d0498c3104214a47bd64ab0fc8",
    "context-menu": "dnd-ask",
    "X_cursor": "x-cursor pirate",
}


def transform(art, operation):
    return f'<g transform="{operation}">{art}</g>'


def rotate(art, degrees):
    return transform(art, f"rotate({degrees} 32 32)")


def mix(first, second, weight):
    channels = zip(ImageColor.getrgb(first), ImageColor.getrgb(second))
    return "#" + bytes(round(a * (1 - weight) + b * weight) for a, b in channels).hex()


def drawings(theme):
    accent = theme["accent"]
    colors = theme["colors"]
    # Keep paper light and outlines dark even when the edition reverses their roles.
    dark = theme["mode"] == "dark"
    if dark:
        vellum, ink = colors["ink"], colors["vellum"]
        # Lift the outline off the desktop while keeping the interior pen strokes dark.
        edge = mix(ink, vellum, 0.28)
        wash = accent
    else:
        vellum, ink = colors["vellum"], colors["dense"]
        edge = ink
        # Lighten dark pigments inside narrow strokes so they stand out against the outline.
        wash = mix(accent, vellum, 0.45)

    def path(d, fill="none", width=2.4, stroke=ink):
        return (
            f'<path d="{d}" fill="{fill}" fill-rule="evenodd" stroke="{stroke}" stroke-width="{width}"/>'
        )

    def shape(d, fill, detail=""):
        return path(d, fill, 3.2, edge) + detail

    arrow = shape(
        "M5 4Q27 19 54 31Q39.9 34.7 36.9 35.7L48 51L36 59L24.9 43.7Q20.9 42.7 12 56Q12 31 5 4Z",
        vellum,
        path("M36.9 35.7L48 51L36 59L24.9 43.7Z", accent, 2.5, edge)
        + path("M6 6L22 28")
        + f'<circle cx="22" cy="28" r="3" fill="{ink}"/>',
    )
    sleeve = path("M22 47Q32 51 43 46L46 57Q34 61 20 58Z", vellum, 2.8, edge)
    sleeve += path("M24 53Q33 56 42 52", width=3, stroke=accent)
    pointer = shape(
        "M29 51Q23 46 16 43L8 35Q6 29 12 30L22 35L12 9Q11 2 16 4L20 10L29 25Q34 20 39 25Q46 22 49 29Q56 29 55 35Q53 42 46 47Z",
        vellum,
        path("M29 25L33 33M39 25L42 33M49 29L50 34M22 35Q29 35 32 41", width=2.5)
        + path("M26 49Q38 48 48 42L55 54L30 60Z", vellum, 2.8, edge)
        + path("M31 54L49 49", width=3, stroke=accent),
    )
    hand = shape(
        "M24 50L11 35Q4 25 12 28L21 35L14 13Q14 7 19 10L28 26L25 6Q27 1 31 5L36 25L39 9Q42 3 45 9L43 27L51 16Q56 13 56 19L50 33Q49 41 42 49Z",
        vellum,
        path("M21 35Q27 34 30 42M27 30Q31 33 40 31", width=2) + sleeve,
    )
    fist = shape(
        "M24 50L14 39L11 26Q11 22 16 21L17 15Q20 10 26 13Q30 7 36 12Q43 10 45 16Q52 15 53 22L51 34L42 49Z",
        vellum,
        path(
            "M16 21L31 23Q38 29 29 31L21 30Q28 34 29 40M26 13L25 22M36 12L35 26Q39 31 43 27L45 16M43 27Q46 32 51 29",
            width=2.2,
        )
        + sleeve,
    )
    text = path(
        "M17 6Q26 5 32 11Q38 5 47 6L47 11Q36 11 36 19V45Q36 53 47 53L47 58Q37 59 32 53Q26 59 17 58L17 53Q28 53 28 45V19Q28 11 17 11Z",
        wash,
        width=2 if dark else 3.2,
        stroke=edge,
    )
    resize = shape("M3 32L21 20L18 29Q32 27 46 29L43 20L61 32L43 44L46 35Q32 37 18 35L21 44Z", wash)
    split = resize + shape("M28 10H36V54H28Z", vellum)
    diagonal = transform(resize, "translate(32 32) scale(1.18) translate(-32 -32)")
    move = shape(
        "M32 3L42 19L35 17V29H47L45 22L61 32L45 42L47 35H35V47L42 45L32 61L22 45L29 47V35H17L19 42L3 32L19 22L17 29H29V17L22 19Z",
        wash,
    )
    cross = shape("M29 6H35V29H58V35H35V58H29V35H6V29H29Z", wash)
    aim = "M32 6V21M32 43V58M6 32H21M43 32H58"
    crosshair = (
        path(aim, width=8, stroke=edge)
        + path(aim, width=3, stroke=vellum)
        + path("M32 29A3 3 0 1 0 32 35A3 3 0 1 0 32 29Z", vellum, 2.5, ink)
    )
    stop = shape(
        "M32 6A26 26 0 1 0 32 58A26 26 0 1 0 32 6ZM24 17L47 40A17 17 0 0 0 24 17ZM40 47L17 24A17 17 0 0 0 40 47Z",
        wash,
    )
    lens = shape(
        "M39 45A21.5 21.5 0 1 1 45 39L59 52Q61 55 55 59L52 59Z",
        accent,
        path("M27 10A17 17 0 1 0 27 44A17 17 0 1 0 27 10Z", vellum, 2) + path("M18 27H36", width=4),
    )
    ring = "M32 10A22 22 0 1 0 32 54A22 22 0 1 0 32 10ZM32 16A16 16 0 1 1 32 48A16 16 0 1 1 32 16Z"
    star = (
        "M32 4L36 22L50 14L42 28L60 32L42 36L50 50L36 42L32 60L28 42L14 50L22 36L4 32L22 28L14 14L28 22Z"
    )
    wheel = (
        shape(ring, wash) + path(star, GOLD, 2) + path("M32 27A5 5 0 1 0 32 37A5 5 0 1 0 32 27Z", ink, 0)
    )
    # The wheel repeats after a quarter turn.
    frames = [rotate(wheel, angle) for angle in range(0, 90, 9)]
    small = transform(arrow, "translate(1 1) scale(.72)")

    def badge(symbol):
        return small + transform(symbol, "translate(30 30) scale(.53)")

    def seal(mark):
        symbol = path(mark, width=6, stroke=ink)
        return badge(shape("M32 6A26 26 0 1 0 32 58A26 26 0 1 0 32 6Z", vellum, symbol))

    # Hotspots use the same 64-unit coordinates as the artwork.
    icons = {
        "default": (5, 4, arrow),
        "right_ptr": (59, 4, transform(arrow, "translate(64 0) scale(-1 1)")),
        "pointer": (14, 5, pointer),
        "grab": (32, 32, hand),
        "grabbing": (32, 32, fist),
        "text": (32, 32, text),
        "vertical-text": (32, 32, rotate(text, 90)),
        "ew-resize": (32, 32, resize),
        "ns-resize": (32, 32, rotate(resize, 90)),
        "nesw-resize": (32, 32, rotate(diagonal, -45)),
        "nwse-resize": (32, 32, rotate(diagonal, 45)),
        "col-resize": (32, 32, split),
        "row-resize": (32, 32, rotate(split, 90)),
        "move": (32, 32, move),
        "cell": (32, 32, cross),
        "crosshair": (32, 32, crosshair),
        "X_cursor": (32, 32, rotate(cross, 45)),
        "zoom-in": (27, 27, lens + path("M27 18V36", width=4)),
        "zoom-out": (27, 27, lens),
        "not-allowed": (32, 32, stop),
        "no-drop": (5, 4, badge(stop)),
        "copy": (5, 4, seal("M17 32H47M32 17V47")),
        "alias": (5, 4, seal("M20 44L44 20M22 20H44V42")),
        "help": (5, 4, seal("M21 24C21 8 51 12 42 28L32 36V38M32 48V49")),
        "context-menu": (5, 4, seal("M18 20H46M18 32H46M18 44H46")),
        "wait": (32, 32, frames),
        "progress": (5, 4, [badge(frame) for frame in frames]),
    }
    return {name: (x, y, [art] if isinstance(art, str) else art) for name, (x, y, art) in icons.items()}


def svg(art, size=64, count=1):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {64 * count} 64" '
        f'width="{size * count}" height="{size}" stroke-linecap="round" stroke-linejoin="round">{art}</svg>'
    )


def render(art, size):
    # Rasterize all frames in one pass per size.
    cells = "".join(transform(item, f"translate({64 * i} 0)") for i, item in enumerate(art))
    data = subprocess.check_output(["rsvg-convert"], input=svg(cells, size, len(art)).encode())
    return Image.open(io.BytesIO(data)).convert("RGBA")


def xcursor(folder, icons, title):
    work = folder.parent
    cursors = folder / "cursors"
    cursors.mkdir()
    (folder / "index.theme").write_text(f"[Icon Theme]\nName={title}\nComment=Voynich cursors\n")
    configs = {name: [] for name in icons}
    frames = [(name, x, y, frame) for name, (x, y, art) in icons.items() for frame in art]
    for size in SIZES:
        atlas = render([frame for _, _, _, frame in frames], size)
        for i, (name, x, y, _) in enumerate(frames):
            file = f"{size}-{i}.png"
            atlas.crop((i * size, 0, (i + 1) * size, size)).save(work / file)
            configs[name].append(f"{size} {x * size // 64} {y * size // 64} {file} {DELAY}\n")
    for name, lines in configs.items():
        subprocess.run(
            ["xcursorgen", "-", cursors / name], input="".join(lines), text=True, check=True, cwd=work
        )
        for alias in ALIASES.get(name, "").split():
            (cursors / alias).symlink_to(name)


def hyprcursor(folder, icons, title):
    cursors = folder / "hyprcursors"
    cursors.mkdir()
    (folder / "manifest.hl").write_text(
        f"name = {folder.name}\ndescription = {title} cursors\nversion = 1.0\ncursors_directory = hyprcursors\n"
    )
    for name, (x, y, frames) in icons.items():
        meta = [f"hotspot_x = {x / 64}", f"hotspot_y = {y / 64}"]
        meta.extend(f"define_override = {alias}" for alias in ALIASES.get(name, "").split())
        # Each .hlc is a ZIP with one SVG per frame. ZipInfo fixes timestamps for reproducible output.
        with ZipFile(cursors / f"{name}.hlc", "w") as archive:
            for i, frame in enumerate(frames):
                meta.append(f"define_size = 64, {i}.svg, {DELAY}")
                archive.writestr(ZipInfo(f"{i}.svg"), svg(frame), ZIP_DEFLATED)
            archive.writestr(ZipInfo("meta.hl"), "\n".join(meta) + "\n", ZIP_DEFLATED)


def package(folder, archive):
    def normalize(info):
        info.mtime = info.uid = info.gid = 0
        info.uname = info.gname = ""
        info.mode = 0o644 if info.isfile() else 0o755
        return info

    archive.parent.mkdir(parents=True, exist_ok=True)
    with gzip.GzipFile(archive, "wb", mtime=0) as stream, tarfile.open(fileobj=stream, mode="w") as tar:
        tar.add(folder, arcname=folder.name, filter=normalize)


def guide(theme, icons):
    labels = [
        ("default", "Arrow", "Point and select"),
        ("right_ptr", "Right arrow", "Point from the opposite side"),
        ("pointer", "Link", "Follow a link"),
        ("grab", "Open hand", "An object can be dragged"),
        ("grabbing", "Closed hand", "Drag or pan"),
        ("move", "Move", "Reposition in any direction"),
        ("text", "Text", "Place the insertion point"),
        ("vertical-text", "Vertical text", "Edit vertical writing"),
        ("cell", "Cell", "Select a spreadsheet cell"),
        ("ew-resize", "Horizontal", "Resize left or right"),
        ("ns-resize", "Vertical", "Resize up or down"),
        ("col-resize", "Column", "Adjust column width"),
        ("nwse-resize", "Diagonal", "Resize from top left or bottom right"),
        ("nesw-resize", "Diagonal", "Resize from top right or bottom left"),
        ("row-resize", "Row", "Adjust row height"),
        ("crosshair", "Crosshair", "Target a precise point"),
        ("zoom-in", "Zoom in", "Magnify the view"),
        ("zoom-out", "Zoom out", "Show a wider area"),
        ("copy", "Copy", "Drop to make a copy"),
        ("alias", "Shortcut", "Drop to create a link"),
        ("no-drop", "No drop", "Cannot drop here"),
        ("not-allowed", "Forbidden", "Action unavailable"),
        ("help", "Help", "Request context-sensitive help"),
        ("context-menu", "Menu", "Open contextual options"),
        ("X_cursor", "X cursor", "Classic X11 root pointer"),
        ("wait", "Wait", "Busy; input is blocked"),
        ("progress", "Progress", "Busy; input is still available"),
    ]
    colors = theme["colors"]
    sheet = Image.new("RGB", (1800, 1810), colors["vellum"])
    draw = ImageDraw.Draw(sheet)

    def font(name, size):
        face = ImageFont.truetype(ROOT / f"site/assets/fonts/{name}.woff2", size)
        if name.startswith("source"):
            face.set_variation_by_axes([450])
        return face

    title = font("eb-garamond", 40)
    body = font("source-sans-3", 25)
    code = font("source-code-pro", 20)
    ink, accent, muted = colors["ink"], theme["accent"], colors["faded"]
    draw.text((64, 83), "Voynich", ink, font("eb-garamond", 78), anchor="lm")
    draw.text((355, 83), "Cursors", accent, font("eb-garamond-italic", 78), anchor="lm")
    draw.text((1736, 65), "Noon  /  Hematite", accent, title, anchor="rm")
    draw.text((1736, 110), "Xcursor   ·   Hyprcursor", muted, body, anchor="rm")
    strip = render([icons[name][2][0] for name, _, _ in labels], 104)
    for i, (name, label, detail) in enumerate(labels):
        row, col = divmod(i, 3)
        x, y = 60 + 568 * col, 165 + row * 174
        if not col:
            draw.line((60, y, 1740, y), colors["stain"], width=2)
        image = strip.crop((104 * i, 0, 104 * (i + 1), 104))
        sheet.paste(image, (x, y + 35), image)
        draw.text((x + 130, y + 54), label, ink, title, anchor="lm")
        draw.text((x + 130, y + 95), detail, muted, body, anchor="lm")
        draw.text((x + 130, y + 130), name, accent, code, anchor="lm")
    draw.line((60, 1731, 1740, 1731), colors["stain"], width=2)
    note = (
        "The wheel turns in Wait and Progress. The name below each description is the cursor identifier."
    )
    draw.text((60, 1770), note, muted, body, anchor="lm")
    sheet.save(ROOT / "assets/cursor-guide.png")


def preview(themes):
    sheet = Image.new("RGB", (1288, 728), "#827A70")
    for i, theme in enumerate(themes):
        left, top = 644 * (i % 2) + 2, 364 * (i // 2) + 2
        sheet.paste(theme["colors"]["vellum"], (left, top, left + 640, top + 360))
        icons = drawings(theme)
        if theme["edition"] == "noon":
            guide(theme, icons)
        strip = render([frames[0] for _, _, frames in icons.values()], 52)
        for j in range(len(icons)):
            image = strip.crop((52 * j, 0, 52 * j + 52, 52))
            sheet.paste(image, (left + 22 + j % 9 * 68, top + 54 + j // 9 * 100), image)
    sheet.save(ROOT / "assets/cursors.png")


if __name__ == "__main__":
    output = Path(sys.argv[1])
    for command in ("rsvg-convert", "xcursorgen"):
        if not shutil.which(command):
            sys.exit(f"Cursor generation requires {command}.")
    themes = json.load(sys.stdin)
    with TemporaryDirectory() as tmp:
        for theme in themes:
            icons = drawings(theme)
            for kind, build in (("xcursor", xcursor), ("hyprcursor", hyprcursor)):
                folder = Path(tmp) / kind / theme["slug"]
                folder.mkdir(parents=True)
                shutil.copyfile(ROOT / "LICENSE", folder / "LICENSE")
                build(folder, icons, theme["title"])
                package(folder, output / f"{kind}s" / f"{folder.name}-{kind}.tar.gz")
    if output == ROOT / "ports":
        preview(themes)
