"""Offline product, optional online research only. Stream public JPGs, emit metrics, never assets."""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import csv
import hashlib
from io import BytesIO
import json
import re
import sys
import time
from urllib.parse import quote
from urllib.request import urlopen
from PIL import Image

REV = "9685d0110fa518f7a38b09dee959810c57f9d43a"
BASE = f"https://raw.githubusercontent.com/Lailloken/Exile-UI/{REV}/img/GUI/act-decoder/"


def fetch(url):
    for attempt in range(3):
        try:
            with urlopen(url, timeout=25) as response:
                return response.read(8_000_000)
        except OSError:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def color(pixel):
    r, g, b = pixel
    if min(pixel) > 180:
        return "white"
    if r > 165 and 45 < g < 185 and b < 95 and r > g + 40:
        return "orange"
    if max(pixel) < 70:
        return "dark"
    return "other"


def inspect(item):
    filename, sha = item
    area, stem = filename[:-4].split(" ")
    data = fetch(BASE + "zones%202/" + quote(filename))
    blob = hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
    if blob != sha:
        raise ValueError(filename)
    with Image.open(BytesIO(data)) as original:
        if original.format != "JPEG":
            raise ValueError(filename)
        im = original.convert("RGB")
    w, h = im.size
    colors = Counter(color(im.getpixel(p)) for k in range(1, 100)
                     for p in [(w*k//100, 1), (w*k//100, h-2),
                               (1, h*k//100), (w-2, h*k//100)])
    border, n = colors.most_common(1)[0]
    parent = "" if stem.startswith("x") else stem.rpartition("_")[0]
    if parent and (area, parent) not in keys:
        raise ValueError(filename, "missing parent")
    return (area, stem, parent, w, h, border if n >= 317 else "mixed",
            round(100*n/396), blob)


if __name__ == "__main__":
    tree = json.loads(fetch(f"https://api.github.com/repos/Lailloken/Exile-UI/git/trees/{REV}?recursive=1"))
    files = {f["path"].split("/")[-1]: f["sha"] for f in tree["tree"]
             if f["path"].startswith("img/GUI/act-decoder/zones 2/")}
    manifest = json.loads(fetch(BASE + "file-list%202.json"))
    if tree["truncated"] or set(files) != set(manifest):
        raise ValueError("Incomplete tree or manifest mismatch")
    del files["explanation.jpg"]
    if len(files) != 331 or not all(re.fullmatch(r"[gp]\w+ [0-9_x]+\.jpg", f) for f in files):
        raise ValueError("Unexpected filenames", [f for f in files if not re.fullmatch(r"[gp]\w+ [0-9_x]+\.jpg", f)])
    keys = {tuple(f[:-4].split(" ")) for f in files}
    with ThreadPoolExecutor(max_workers=4) as pool:
        rows = list(pool.map(inspect, sorted(files.items())))
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(["area", "sheet", "parent", "width", "height", "border", "majority_pct", "git_blob"])
    writer.writerows(rows)
