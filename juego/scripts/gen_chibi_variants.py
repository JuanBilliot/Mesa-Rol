#!/usr/bin/env python3
"""Genera variants/{raza}-{pelo}.png (numpy, rápido)."""
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "assets" / "chibi"
OUT = ROOT / "variants"
OUT.mkdir(parents=True, exist_ok=True)

RACES = [
    "hobbit", "umli", "enano", "wose", "humano", "dunedain",
    "rohir", "beornida", "medio-elfo", "silvano", "sindar", "noldor",
]
HAIR = {
    "castano": np.array([122, 74, 40], dtype=np.float32),
    "oscuro": np.array([58, 36, 22], dtype=np.float32),
    "negro": np.array([26, 20, 16], dtype=np.float32),
    "rubio": np.array([212, 180, 106], dtype=np.float32),
    "cobrizo": np.array([176, 74, 36], dtype=np.float32),
    "plateado": np.array([200, 196, 184], dtype=np.float32),
    "blanco": np.array([239, 232, 220], dtype=np.float32),
}
CANON = {
    "hobbit": "castano", "umli": "oscuro", "enano": "negro", "wose": "oscuro",
    "humano": "castano", "dunedain": "oscuro", "rohir": "rubio", "beornida": "oscuro",
    "medio-elfo": "castano", "silvano": "cobrizo", "sindar": "plateado", "noldor": "negro",
}


def process(arr, target):
    r, g, b = arr[:, :, 0].astype(np.float32), arr[:, :, 1].astype(np.float32), arr[:, :, 2].astype(np.float32)
    L = 0.2126 * r + 0.7152 * g + 0.0722 * b
    h, _w = L.shape
    yy = np.linspace(0, 1, h, endpoint=False)[:, None]
    green = (g > r + 10) & (g > b + 6)
    skin = (L > 95) & (r > 110) & (g > 75) & (b > 55) & (r >= g - 8)
    # Máscara de pelo más amplia (cabeza + hombros altos)
    hair = (~green) & (~skin) & (yy < 0.58) & (
        ((yy < 0.48) & (L < 145) & (r < 220))
        | ((yy >= 0.22) & (yy <= 0.55) & (L < 110) & (r < 150))
        | ((yy < 0.38) & (L < 170) & (r > 140) & (g > 110) & (b < 120))  # rubios/cobrizos claros
    )
    tL = max(float(0.2126 * target[0] + 0.7152 * target[1] + 0.0722 * target[2]), 8.0)
    k = (L / tL)[..., None]
    # Tinte más marcado: mezcla 85% color objetivo
    tinted = np.clip(target[None, None, :] * (0.55 + 0.45 * k), 0, 255)
    out = arr.astype(np.float32)
    out[hair] = tinted[hair] * 0.88 + out[hair] * 0.12
    return np.clip(out, 0, 255).astype(np.uint8)


def main():
    n = 0
    for race in RACES:
        src = ROOT / f"chibi-{race}.png"
        if not src.is_file():
            print("SKIP", race)
            continue
        base = np.array(Image.open(src).convert("RGB"))
        for hid, target in HAIR.items():
            dest = OUT / f"{race}-{hid}.png"
            if CANON.get(race) == hid:
                Image.fromarray(base).save(dest, "PNG", optimize=False, compress_level=3)
            else:
                Image.fromarray(process(base, target)).save(dest, "PNG", optimize=False, compress_level=3)
            n += 1
            print("OK", dest.name)
    print("DONE", n, "→", OUT)


if __name__ == "__main__":
    main()
