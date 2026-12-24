"""Prepare the Act Decoder sheets for a local build. Output stays in local/, never in Git.

The sheets belong to Exile-UI (MIT). They are to be published only if they are
accurate, and docs/motor-v64.md tells why that could not be shown. Only this
generator and the pinned inventory are versioned.
"""
import csv
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha1
import json
from pathlib import Path
from urllib.parse import quote

from PIL import Image, ImageChops
from audit_decoder import BASE, REV, fetch

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "local/sheets"
# Area codes of the game by AEON zone. Checked against the official Spanish names.
ZONES = {
    "g1": {2: "clear", 3: "mud", 4: "wood", 5: "red", 6: "tangle", 7: "cemetery", 8: "mausoleum", 9: "tomb",
           11: "hunt", 12: "frey", "13_1": "farms", "13_2": "village", 14: "walls", 15: "manor"},
    "g2": {1: "vastiri", 2: "traitor", 3: "halani", "4_1": "keth", "4_2": "lost", "4_3": "shrines",
           "5_1": "mastodon", "5_2": "bones", 6: "titans", 7: "grotto", 8: "deshar", "9_1": "mourning",
           "9_2": "spires", "10_1": "quarry", "10_2": "mine", "12_1": "dread"},
    "g3": {1: "marsh", "2_1": "barrens", 3: "jungle", 4: "venom", 5: "wetlands", "6_1": "machinery",
           "6_2": "sanctum", 7: "azak", 8: "drowned", 9: "molten", 11: "apex", 12: "kopec", 14: "utzaal",
           16: "aggorat", 17: "black"},
    "g4": {"1_1": "kin", "1_2": "warrens", "2_1": "kedge", "2_2": "journey", "3_1": "whakapanu",
           "3_2": "singing", "4_1": "eye", "4_2": "halls", "5_1": "prison", "5_2": "solitary", 7: "shrike",
           10: "excavation", "11_2": "heart"},
}
AREAS = {f"{act}_{code}": zone for act, codes in ZONES.items() for code, zone in codes.items()}
# Every symbol sits on a dark plate. Its colour tells the role of the symbol.
PLATES = {
    "goal": lambda r, g, b: r > 23 and b > 24 and g < 28 and r > g + 16 and b > g + 16,
    "maybe": lambda r, g, b: 28 <= r <= 62 and 28 <= g <= 62 and b < 20 and abs(r - g) < 14,
    "extra": lambda r, g, b: 30 <= min(r, g, b) and max(r, g, b) <= 62 and max(r, g, b) - min(r, g, b) < 8,
    "floor": lambda r, g, b: r < 30 and 45 <= g <= 90 and b < 60 and g > r + 25 and g > b + 12,
}


def groups(points):
    points = set(points)
    while points:
        group = [points.pop()]
        for x, y in group:
            for p in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if p in points:
                    points.remove(p)
                    group.append(p)
        yield group


def marks(rgb):
    pixels = list(rgb.get_flattened_data())
    found = []
    for role, plate in PLATES.items():
        for group in groups((i % 600, i // 600) for i, c in enumerate(pixels) if plate(*c)):
            xs, ys = zip(*group)
            w, h = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1
            if len(group) < 200 or not (24 <= min(w, h) <= max(w, h) <= 76 and abs(w - h) <= 12):
                continue
            x, y, r = (min(xs) + max(xs)) // 2, (min(ys) + max(ys)) // 2, max(w, h) // 2
            if any(abs(x - m["x"]) < r and abs(y - m["y"]) < r for m in found):
                continue
            core = [((i, j), pixels[j * 600 + i]) for j in range(max(0, y - r + 4), min(600, y + r - 3))
                    for i in range(max(0, x - r + 4), min(600, x + r - 3))]
            light = [p for p, c in core if min(c) > 176 or role == "maybe" and c[0] > 170 and c[1] > 170]
            orange = sum(c[0] > 190 and 70 < c[1] < 140 and c[2] < 70 for _, c in core)
            gold = sum(c[0] > 150 and c[1] > 110 and c[2] < 140 and c[0] - c[2] > 50 for _, c in core)
            dots = [g for g in groups(light) if 5 <= len(g) <= 60]
            if orange > 40:
                kind = "door"
            elif gold > 90 and role != "maybe" or gold > 260:
                kind = "boss"
            elif len(light) > 260:
                kind = "boss"
            elif len(light) < 5:
                kind = "start" if role == "goal" else "spot"
            else:
                kind = "step" if len(dots) <= 6 and len(light) < 200 else "item"
            found.append({"role": role, "kind": kind, "n": len(dots) if kind == "step" else 0, "x": x, "y": y, "r": r + 3})
    return found


def lines(rgb):
    """One bit per pixel for tools/measure.mjs, with the colour rule of TabSheet.model()."""
    r, g, b = rgb.split()
    low = ImageChops.darker(ImageChops.darker(r, g), b)
    span = ImageChops.subtract(ImageChops.lighter(ImageChops.lighter(r, g), b), low)
    line = ImageChops.darker(low.point(lambda v: 255 * (v > 70)), span.point(lambda v: 255 * (v < 28)))
    return line.convert("1", dither=Image.Dither.NONE).tobytes()


def prepare(row):
    name = f"{row['area']} {row['sheet']}"
    path = OUT / "img" / (name.replace(" ", "_") + ".jpg")
    if path.exists():
        data = path.read_bytes()
    else:
        data = fetch(BASE + "zones%202/" + quote(name + ".jpg"))
        path.write_bytes(data)
    if sha1(f"blob {len(data)}\0".encode() + data).hexdigest() != row["git_blob"]:
        path.unlink()
        raise ValueError(name)
    with Image.open(path) as image:
        rgb = image.convert("RGB")
    return lines(rgb), [AREAS[row["area"]], path.name, row["sheet"].split("_"), row["border"],
                        [[m["role"], m["kind"], m["n"], m["x"], m["y"], m["r"]] for m in marks(rgb)]]


if __name__ == "__main__":
    (OUT / "img").mkdir(parents=True, exist_ok=True)
    with (ROOT / "docs/act-decoder-audit.csv").open(encoding="utf-8") as file:
        rows = [row for row in csv.DictReader(file) if row["area"] in AREAS]
    with ThreadPoolExecutor(max_workers=8) as pool:
        outlines, sheets = zip(*pool.map(prepare, rows))
    (OUT / "lines.bin").write_bytes(b"".join(outlines))
    code = ["'use strict';", f"// Act Decoder / Exile-UI {REV}. MIT License, Copyright (c) 2022 Lailloken.",
            "// Generated by tools/sheets.py for a local build. Not for Git, see docs/motor-v64.md.",
            "// zone, image, position in the tree of clues, border, marks [role, kind, number, x, y, half size]",
            "const Sheets=["]
    code += ["  " + json.dumps(s, separators=(",", ":")) + "," for s in sheets]
    code += ["];", "if(typeof module!=='undefined')module.exports=Sheets;", ""]
    (OUT / "sheets.js").write_text("\n".join(code), encoding="utf-8", newline="\n")
    print(len(sheets), "sheets in", len({s[0] for s in sheets}), "zones")
