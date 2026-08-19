#!/usr/bin/env python3
"""Genera el maniquí base (glb) para abrir después en Blender."""
import json
import os
import struct

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "maniqui.glb")
GAME = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "juego", "assets", "maniqui", "maniqui.glb",
)


def pad4(b):
    n = (4 - (len(b) % 4)) % 4
    return b + (b"\x00" * n)


def main():
    # Nodos = huesos + un cubo placeholder por hueso (Blender los importa como jerarquía).
    names = [
        "Hips", "Spine", "Chest", "Neck", "Head",
        "Shoulder.L", "UpperArm.L", "ForeArm.L", "Hand.L",
        "Shoulder.R", "UpperArm.R", "ForeArm.R", "Hand.R",
        "UpLeg.L", "Leg.L", "Foot.L",
        "UpLeg.R", "Leg.R", "Foot.R",
    ]
    local = [
        [0, 0.78, 0], [0, 0.16, 0], [0, 0.18, 0], [0, 0.14, 0], [0, 0.12, 0],
        [0.15, 0.1, 0], [0.12, -0.02, 0.02], [0.02, -0.22, 0], [0.01, -0.16, 0],
        [-0.15, 0.1, 0], [-0.12, -0.02, 0.02], [-0.02, -0.22, 0], [-0.01, -0.16, 0],
        [0.09, 0, 0], [0, -0.34, 0], [0, -0.34, 0.03],
        [-0.09, 0, 0], [0, -0.34, 0], [0, -0.34, 0.03],
    ]
    parent = {
        1: 0, 2: 1, 3: 2, 4: 3,
        5: 2, 6: 5, 7: 6, 8: 7,
        9: 2, 10: 9, 11: 10, 12: 11,
        13: 0, 14: 13, 15: 14,
        16: 0, 17: 16, 18: 17,
    }
    children = {}
    for c, p in parent.items():
        children.setdefault(p, []).append(c)

    nodes = []
    for i, name in enumerate(names):
        node = {"name": name, "translation": local[i]}
        if i in children:
            node["children"] = children[i]
        nodes.append(node)

    gltf = {
        "asset": {"version": "2.0", "generator": "ROL maniqui"},
        "scene": 0,
        "scenes": [{"name": "Maniqui", "nodes": [0]}],
        "nodes": nodes,
    }
    json_bytes = pad4(json.dumps(gltf, separators=(",", ":")).encode("utf-8"))
    glb = b"glTF"
    glb += struct.pack("<I", 2)
    total = 12 + 8 + len(json_bytes)
    glb += struct.pack("<I", total)
    glb += struct.pack("<I", len(json_bytes))
    glb += b"JSON"
    glb += json_bytes

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "wb") as f:
        f.write(glb)
    os.makedirs(os.path.dirname(os.path.abspath(GAME)), exist_ok=True)
    with open(GAME, "wb") as f:
        f.write(glb)
    print("ok", OUT)


if __name__ == "__main__":
    main()
