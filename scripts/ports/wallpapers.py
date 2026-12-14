"""Render the Voynich Omarchy backgrounds and their one-shot introductions."""

import json
import random
import subprocess
import sys
from cmath import rect
from math import pi, sin, tau
from pathlib import Path

import numpy as np
from PIL import Image, ImageColor, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
OMARCHY = ROOT / "ports/omarchy"
EDITIONS = {"dawn": "germination", "noon": "herbarium", "dusk": "solar-wheel", "night": "firmament"}
VELLUM = "2-vellum"
CENTER = (2963, 1064)
INK = "ink"
SIZE = (3840, 2160)


def noise(rng, size, spacing):
    w, h = size
    field = rng.standard_normal((h // spacing + 1, w // spacing + 1), dtype=np.float32)
    return np.asarray(Image.fromarray(field).resize(size, Image.Resampling.BICUBIC))


def vellum(edition, rng, colors):
    # Broad variations in thickness and smaller patches of uneven surface grain.
    texture = [(540, 3), (160, 2), (48, 1.7), (12, 1.9), (3, 2.5), (1, 3)]
    grain = sum(noise(rng, SIZE, spacing) * weight for spacing, weight in texture)
    grain -= grain.mean()
    grain *= [6.1, 5.5, 5.9, 5.6][edition] / grain.std()
    tint = [0.84, 1, 1.23] if edition < 2 else [1.12, 1, 0.88]
    paper = colors["vellum"] + grain[:, :, None] * np.array(tint, np.float32)
    sheet = Image.fromarray(paper.round().clip(0, 255).astype("uint8"))
    marks = ImageDraw.Draw(sheet, "RGBA")
    material = random.Random(408 + edition)
    fleck = colors[["burnt-ochre", "iron-earth", "hematite", "azurite"][edition]]
    for _ in range(3400):
        x, y = (material.randrange(n) for n in SIZE)
        v = rect(material.uniform(5, 38), material.uniform(-pi, pi))
        points = [
            (x, y),
            (x + v.real / 2, y + v.imag / 2 + material.uniform(-3, 3)),
            (x + v.real, y + v.imag),
        ]
        marks.line(points, (*colors[INK], material.randint(6, 18)))
    for _ in range(640):
        x, y = (material.randrange(n) for n in SIZE)
        r = material.uniform(0.5, 2.6)
        marks.ellipse((x - r, y - r / 2, x + r, y + r / 2), (*fleck, material.randint(12, 43)))

    if edition < 2:
        # A short run of slightly uneven pricks along the outer margin.
        for i in range(15):
            x = 137 + material.randint(-3, 3)
            y = 425 + 86 * i + material.randint(-4, 4)
            marks.ellipse((x - 3, y - 2, x + 3, y + 4), (255, 255, 255, 95))
            marks.ellipse(
                (x - 2, y - 3, x + 2, y + 1), (*colors["iron-earth"], material.randint(52, 98))
            )
    else:
        x, y = CENTER
        marks.ellipse((x - 3, y - 3, x + 3, y + 3), (*colors[INK], 72))
        for r, start, end in [(647, 193, 262), (651, 211, 243), (647, 23, 53), (718, 76, 149)]:
            marks.arc((x - r, y - r, x + r, y + r), start, end, (*colors["iron-earth"], 25), width=2)
    return sheet


def curve(a, b, c, d):
    return [
        a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t**3
        for t in (i / 32 for i in range(33))
    ]


def draw(points, width=2, ink=INK, fill=None, opacity=0.55, strength=0.78):
    # Complex coordinates place the origin at the center; positive imaginary points down.
    # Interpolate small pen deviations along long strokes.
    path = []
    for a, b in zip(points, points[1:] + ([points[0]] if fill else [])):
        steps = 1 + int(abs(b - a) / 6)
        for j in range(steps):
            p = a + (b - a) * j / steps + complex(random.gauss(0, 0.52), random.gauss(0, 0.52))
            path.append((1600 + p.real * 2, 1600 + p.imag * 2))
    if fill:
        pen.polygon(path, (*colors[fill], int(255 * opacity)))
    path.append(path[0] if fill else (1600 + points[-1].real * 2, 1600 + points[-1].imag * 2))
    if width:
        pen.line(path, (*colors[ink], int(255 * strength)), round(2 * width), joint="curve")


def circle(p, r, **kwargs):
    n = int(r * 1.2) + 16
    draw(
        [p + rect(r + 0.003 * r * sin(5 * t), t) for t in (tau * j / n for j in range(n + 1))], **kwargs
    )


def star(p, r, pigment="weld", count=7, opacity=0.72):
    turn = random.random()
    draw(
        [
            p + rect(r * (0.36 if j % 2 else random.uniform(0.8, 1.2)), turn + j * pi / count)
            for j in range(2 * count)
        ],
        1.5,
        fill=pigment,
        opacity=opacity,
    )


def stalk(path, start, end, pigment="copper-green"):
    # Offset both sides along the local normal so curved stems taper around bends.
    edges = []
    for side in (1, -1):
        edge = []
        for i, p in enumerate(path):
            tangent = path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]
            radius = start + (end - start) * i / (len(path) - 1)
            edge.append(p + side * 1j * tangent / abs(tangent) * radius)
        edges.extend(edge[::side])
    draw(edges, 2, "iron-earth", pigment, 0.65)


def germination():
    # The paired, swept-back bands of f. 3r meet on a single crooked stem.
    base = -82 + 396j
    stalk(curve(base, -125 + 230j, 90 + 322j, 38 + 69j), 14, 10)
    for j in range(-3, 4):
        p = base + j * 18 + 45j
        tip = base + complex(98 * j + random.uniform(-32, 32), 316 - 19 * j * j)
        stalk(curve(p, p + 126j + 32 * j, tip + 76j - j * 45, tip), 21 - abs(j) * 2, 1, "burnt-ochre")
    draw(
        curve(base - 11, base - 95 + 34j, base - 94 + 111j, base + 94j)
        + curve(base + 94j, base + 98 + 95j, base + 73 + 13j, base + 12),
        2.5,
        "iron-earth",
        "burnt-ochre",
        0.73,
    )
    for j in range(-2, 3):
        draw(
            curve(base + 12j, base + j * 19 + 35j, base + j * 24 + 61j, base + j * 19 + 87j),
            1.6,
            "iron-earth",
        )
    spine = curve(38 + 69j, 5 - 118j, -64 - 350j, -14 - 563j)
    stalk(spine, 11, 4)
    for j in range(10):
        for side in (-1, 1):
            p = spine[j * 3] + random.uniform(-6, 6) * 1j
            length = (312 - 2.1 * j * j) * random.uniform(0.94, 1.06)
            tip = p + side * length - 1j * (60 + 5 * j + random.uniform(-12, 12))
            mid = p + side * length * 0.48 - 1j * (101 + 3 * j)
            top = curve(p, mid - 50 * side - 24j, tip + 69j - side * 38, tip)
            bottom = curve(
                tip, tip + side * 2 + 1j * (138 if j == 0 else 94), mid + 1j * (202 if j == 0 else 59), p
            )
            draw(
                top + bottom,
                2.2,
                "iron-earth",
                "hematite" if j % 3 == 1 else "copper-green",
                random.uniform(0.53, 0.78),
            )
            if j:
                hook = tip + side * 7 - 34j
                draw(
                    curve(top[27], tip - 16 * side + 10j, tip + side * 10 - 12j, hook) + [tip],
                    1.5,
                    "iron-earth",
                )
            else:
                draw(curve(p, mid + 132j, tip + 75j - side * 49, tip), 1.6, "iron-earth")
    shoot = spine[-1]
    stalk(curve(shoot, shoot - 40j, shoot - 72 - 58j, shoot - 39 - 104j), 6, 5)
    stalk([shoot + rect(43 - 0.48 * i, pi + i * 0.104) - 104j + 4 for i in range(75)], 5, 1, "hematite")


def split_leaf(base, axis, pigment):
    # Long, hooked lobes like the green silhouettes on f. 3v.
    edges = []
    veins = []
    for side in (1, -1):
        edge = [base]
        for i in range(4):
            t = 0.08 + i * 0.19
            tip = base + axis * (t + 0.22 + side * 1j * random.uniform(0.23, 0.34))
            notch = base + axis * (t + 0.19 + side * 0.105j)
            edge += curve(edge[-1], tip - axis * 0.19, tip - axis * (0.05 + side * 0.13j), tip)
            edge += curve(tip, tip - axis * side * 0.12j, notch - axis * 0.09, notch)
            veins.append(
                curve(base + axis * t, base + axis * (t + 0.14), tip - axis * side * 0.16j, tip)
            )
        edge += curve(
            edge[-1], edge[-1] + axis * 0.12, base + axis * (1.08 + side * 0.14j), base + axis * 1.22
        )
        edges.extend(edge[::side])
    draw(edges, 2.6, "iron-earth", pigment, 0.68)
    draw([base, base + axis * 1.19], 3, "iron-earth")
    for vein in veins:
        draw(vein, 1.6, "iron-earth", strength=0.62)


def crown(p, axis, pigment):
    # A flared blue or red calyx with a small star suspended above it, after f. 4v.
    for j in range(-3, 4):
        tip = p + axis * (1.12 - 0.036 * j * j + 0.21j * j)
        draw([p + axis * 0.55, tip], 2, "iron-earth")
        circle(tip, 5, fill="weld", opacity=0.86)
    for j in (-2, 2, -1, 1, 0):
        tip = p + axis * (0.83 - 0.039 * j * j + 0.31j * j)
        draw(
            curve(p, p + axis * (0.27 + 0.13j * j), tip - axis * (0.13 + 0.42j), tip)
            + curve(tip, tip - axis * (0.1 - 0.42j), p + axis * (0.3 + 0.14j * j), p),
            2.4,
            "iron-earth",
            pigment,
            random.uniform(0.57, 0.85),
        )
        draw([p, tip - axis * 0.08], 1.4, "iron-earth")
    star(p + axis * 1.38, abs(axis) * 0.18, "weld", 8)


def herbarium():
    base = -46 + 431j
    # The cut ends and recurved arms of the rhizome borrow from f. 14v.
    for side in (-1, 1):
        for j in range(3):
            tip = base + side * [208, 280, 182][j] + 1j * ([-46, 109, 222][j] + side * 16)
            stalk(
                curve(
                    base + 66j,
                    base + side * 155 + 111j,
                    tip + side * (122 if not j else -70) + j * 18j,
                    tip,
                ),
                34,
                22,
                "hematite",
            )
            cut = rect(23, side * (0.3 - j * 0.38))
            draw(
                curve(tip - cut * 1j, tip - cut, tip - cut, tip + cut * 1j)
                + curve(tip + cut * 1j, tip + cut * 0.4, tip + cut * 0.4, tip - cut * 1j),
                2,
                "iron-earth",
                "vellum",
                1,
            )
            draw([tip - cut * 0.4j, tip - cut * 0.25 + cut * 0.24j], 2, "burnt-ochre")
    stem = curve(base + 85j, -117 + 196j, 90 - 151j, -48 - 436j)
    stalk(stem, 19, 9)
    for i, side, length in [(7, -1, 330), (8, 1, 332), (15, -1, 269), (16, 1, 253)]:
        p = stem[i]
        joint = p + side * 109 - 47j
        stalk(curve(p, p + side * 33 - 62j, joint + 32j, joint), 8, 6)
        split_leaf(joint, complex(side * length, -139), "copper-green" if i < 10 else "copper-wash")
    for side in (-1, 1):
        bud = complex(side * 285, -360 + side * 23)
        stalk(curve(stem[20], stem[20] - 164j, bud + 56j, bud), 9, 6)
        crown(bud, complex(side * 61, -118), "hematite")
    crown(stem[-1], -27 - 193j, "azurite")


def wheel(moon):
    # Keep the spokes and ticks registered to the same slightly uneven compass rings.
    phase = random.uniform(0, tau)

    def point(r, angle):
        drift = 0.011 * sin(2 * angle + phase) + 0.006 * sin(5 * angle + r / 110)
        return rect(r * (1 + drift) + 1.5 * sin(9 * angle + r / 10), angle)

    def chart_star(p, r, pigment="weld"):
        star(
            p, r * random.uniform(0.86, 1.12), pigment, random.randint(6, 9), random.uniform(0.54, 0.86)
        )

    for r in [152, 164, 395, 406, 520, 570, 577]:
        draw(
            [point(r, i * tau / 720) for i in range(721)], 2.6 if r in (164, 570) else 1.6, strength=0.68
        )
    angles = [j * tau / 24 + random.uniform(-0.012, 0.012) for j in range(24)]
    angles.append(angles[0] + tau)
    for j, angle in enumerate(angles[:-1]):
        step = (angles[j + 1] - angle) / 6
        middle = angle + 3 * step
        for k, length in enumerate([49, 13, 13, 25, 13, 13]):
            tick = angle + k * step
            draw(
                [
                    point(520, tick),
                    point(520 + length + random.uniform(-2, 2), tick + random.uniform(-0.005, 0.005)),
                ],
                1.6,
            )
        circle(point(555, middle), 5, fill="weld")
        draw([point(406, angle), point(520, angle)], 1.5, strength=0.5)
        chart_star(
            point(random.uniform(456, 468), middle), 31 if j % 2 else 20, "weld" if j % 2 else "azurite"
        )
        if moon:
            draw([point(164, angle), point(395, angle)], 1.5, strength=0.4)
            for k in range(3):
                p = point(218 + k * 68 + random.uniform(-9, 9), middle + random.uniform(-0.026, 0.026))
                chart_star(p, random.uniform(8, 23), random.choice(["weld", "azurite", INK]))
        else:
            tip = point(random.uniform(376, 394), angle + random.uniform(-0.018, 0.018))
            draw(
                [point(164, angle + 0.112), tip, point(164, angle - 0.112)],
                2,
                fill="hematite" if j % 2 else "azurite",
                opacity=random.uniform(0.43, 0.69),
            )
            draw([tip, point(164, angle)], 1.5)
            chart_star(point(random.uniform(321, 339), middle), 17)
    if moon:
        draw(
            curve(42 - 124j, -169 - 115j, -175 + 119j, 52 + 125j)
            + curve(52 + 125j, -52 + 74j, -64 - 77j, 42 - 124j),
            3,
            fill="weld",
            opacity=0.85,
        )
        star(68 - 18j, 42, "azurite", 8)
        for j in range(17):
            chart_star(rect(random.uniform(615, 740), j * 2.4), random.uniform(7, 27))
    else:
        circle(0, 126, fill="weld", opacity=0.31, width=3)
        for s in [-1, 1]:
            draw(curve(s * 19 - 31j, s * 29 - 48j, s * 54 - 44j, s * 72 - 32j), 3)
            draw(curve(s * 20 - 22j, s * 36 - 12j, s * 47 - 13j, s * 62 - 23j), 3)
            circle(s * 40 - 21j, 4, fill=INK)
        draw(curve(-17 - 33j, -9 - 23j, -23 + 12j, -26 + 19j) + [-4 + 23j, 9 + 19j], 3)
        draw(curve(-32 + 52j, -12 + 58j, 13 + 61j, 32 + 48j), 3, "hematite")
        draw([-14 + 65j, 12 + 65j], 2)


def composite(paper, canvas, edition, rng):
    pigment = ["burnt-ochre", "copper-green", "weld", "azurite"][edition]
    spots = [-427 + 172j, 352 + 355j] if edition < 2 else [-564 + 332j, 507 - 390j]
    if edition == 1:
        spots = [-480 + 337j, 392 + 371j]
    for spot in spots:
        for r in [6, 3, 2, 1.5]:
            offset = rect(random.uniform(0, 50), random.random() * tau)
            circle(spot + offset, r, width=0, fill=pigment, opacity=random.uniform(0.22, 0.52))

    # Vary pigment density at several scales while keeping the vellum stationary.
    art = canvas.resize((1600, 1600), Image.Resampling.LANCZOS)
    alpha = np.asarray(art.getchannel("A"), np.float32)
    wash = 0.91
    for spacing, weight in [(33, 0.105), (6, 0.085), (1, 0.09)]:
        wash = wash + noise(rng, art.size, spacing) * weight
    art.putalpha(Image.fromarray((alpha * wash).clip(0, 255).astype("uint8")))
    output = paper.copy()
    output.paste(art, tuple(c - 800 for c in CENTER), art)
    return output


def intro(folder, name, edition, rng):
    video = folder / "intros" / f"{name}.mp4"
    size = (2560, 1440)

    def still(stem):
        with Image.open(folder / f"{stem}.jpg") as image:
            return image.resize(size, Image.Resampling.LANCZOS)

    frame = still(VELLUM)
    finish = still(name)
    box = (1440, 174, 2510, 1244)
    start = np.asarray(frame.crop(box), np.float32)
    delta = np.asarray(finish.crop(box), np.float32) - start
    y, x = np.mgrid[-535:535, -535:535].astype(np.float32)
    if edition < 2:
        timing = (535 - y) / 1070 + abs(x) / 2000
    else:
        radius = np.hypot(x, y)
        turn = (np.arctan2(x, -y) / tau) % 1
        timing = 0.08 + 0.44 * turn + 0.37 * radius / 500
        timing[radius < 111] = 0.77 + y[radius < 111] / 1000
        timing[radius > 396] = 0.06 + 0.4 * turn[radius > 396]
    timing += noise(rng, (1070, 1070), 23) * 0.018
    # Strong outlines arrive ahead of the translucent pigment.
    timing += 0.2 * np.clip(1 - np.abs(delta).mean(axis=2) / 115, 0, 1)
    timing = timing.clip(0, 1.12)
    width, height = size
    command = (
        f"ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s {width}x{height} -r 30 -i - "
        "-an -c:v libx264 -crf 15 -preset fast -pix_fmt yuv420p -movflags +faststart"
    ).split()
    command.append(video)
    with subprocess.Popen(command, stdin=subprocess.PIPE) as process:
        for i in range(180):
            if i >= 166:
                frame = finish
            elif i:
                t = np.clip((i / 166 * 1.24 - timing) / 0.12, 0, 1)
                layer = start + delta * (t * t * (3 - 2 * t))[:, :, None]
                frame.paste(Image.fromarray(layer.round().astype("uint8")), box)
            process.stdin.write(frame.tobytes())
    if process.returncode:
        raise RuntimeError(f"Could not encode {video}")


def render(edition, slug):
    global colors, pen
    folder = OMARCHY / f"voynich-{slug}" / "backgrounds"
    (folder / "intros").mkdir(parents=True, exist_ok=True)
    palette = json.loads((ROOT / f"palettes/{slug}.json").read_text())
    colors = {k: ImageColor.getrgb(v) for k, v in (palette["neutrals"] | palette["primary"]).items()}
    rng = np.random.default_rng(408 + edition)
    paper = vellum(edition, rng, colors)
    signature = "1-" + EDITIONS[slug]
    random.seed(signature + slug)
    canvas = Image.new("RGBA", (3200, 3200))
    pen = ImageDraw.Draw(canvas)
    if edition == 0:
        germination()
    elif edition == 1:
        herbarium()
    else:
        wheel(edition == 3)
    image = composite(paper, canvas, edition, rng)
    for name, still in [(VELLUM, paper), (signature, image)]:
        still.save(folder / f"{name}.jpg", quality=94, subsampling=0, optimize=True)
    if "--stills" not in sys.argv:
        intro(folder, signature, edition, rng)


def preview():
    sheet = Image.new("RGB", (2 * 644, 2 * 364), "#827a70")
    for index, (slug, signature) in enumerate(EDITIONS.items()):
        row, col = divmod(index, 2)
        folder = OMARCHY / f"voynich-{slug}" / "backgrounds"
        with Image.open(folder / f"1-{signature}.jpg") as image:
            image.thumbnail((640, 360), Image.Resampling.LANCZOS)
            sheet.paste(image, (col * 644 + 2, row * 364 + 2))
    sheet.save(ROOT / "assets/wallpapers.jpg", quality=95, subsampling=0)


if __name__ == "__main__":
    for index, slug in enumerate(EDITIONS):
        render(index, slug)
    preview()
