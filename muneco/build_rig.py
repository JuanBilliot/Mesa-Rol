#!/usr/bin/env python3
"""
Maniquí ROL — vinyl amable (cara con párpados + sonrisa, sin stare).

  ~/.local/bin/blender --background --python build_rig.py
"""
import math
import os
import shutil
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_BLEND = os.path.join(HERE, "maniqui.blend")
OUT_GLB = os.path.join(HERE, "maniqui.glb")
OUT_PREVIEW = os.path.join(HERE, "preview.png")
OUT_GAME = os.path.normpath(os.path.join(HERE, "..", "juego", "assets", "maniqui", "maniqui.glb"))
OUT_GAME_PREVIEW = os.path.normpath(
    os.path.join(HERE, "..", "juego", "assets", "maniqui", "preview.png")
)


def wipe():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for coll in (
        bpy.data.meshes,
        bpy.data.metaballs,
        bpy.data.armatures,
        bpy.data.materials,
        bpy.data.cameras,
        bpy.data.lights,
    ):
        for block in list(coll):
            coll.remove(block)


def mat(name, color, rough=0.45):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes.get("Principled BSDF")
    if n:
        n.inputs["Base Color"].default_value = (*color, 1.0)
        n.inputs["Roughness"].default_value = rough
    return m


def ellipsoid(name, loc, radii):
    r = max(radii)
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=28, ring_count=16, radius=r, location=loc
    )
    o = bpy.context.object
    o.name = name
    o.scale = (radii[0] / r, radii[1] / r, radii[2] / r)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return o


def capsule(name, a, b, radius):
    a, b = Vector(a), Vector(b)
    mid = (a + b) * 0.5
    length = (b - a).length
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=20, radius=radius, depth=max(length, 0.01), location=mid
    )
    cyl = bpy.context.object
    cyl.name = name + "_c"
    direction = b - a
    if direction.length > 1e-6:
        cyl.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    s1 = ellipsoid(name + "_a", a, (radius, radius, radius))
    s2 = ellipsoid(name + "_b", b, (radius, radius, radius))
    bpy.ops.object.select_all(action="DESELECT")
    for o in (cyl, s1, s2):
        o.select_set(True)
    bpy.context.view_layer.objects.active = cyl
    bpy.ops.object.join()
    out = bpy.context.object
    out.name = name
    return out


def fuse(parts, name, voxel=0.015):
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    mesh = bpy.context.object
    mesh.name = name

    rem = mesh.modifiers.new("Remesh", "REMESH")
    rem.mode = "VOXEL"
    rem.voxel_size = voxel
    bpy.ops.object.modifier_apply(modifier="Remesh")

    for factor, it in ((0.6, 14), (0.3, 8)):
        sm = mesh.modifiers.new("Smooth", "SMOOTH")
        sm.factor = factor
        sm.iterations = it
        bpy.ops.object.modifier_apply(modifier="Smooth")

    sub = mesh.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = 1
    bpy.ops.object.modifier_apply(modifier="Subsurf")

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.mesh.remove_doubles(threshold=0.0005)
    bpy.ops.object.mode_set(mode="OBJECT")

    dec = mesh.modifiers.new("Decimate", "DECIMATE")
    dec.ratio = 0.25
    bpy.ops.object.modifier_apply(modifier="Decimate")

    bpy.ops.object.shade_smooth()
    for p in mesh.data.polygons:
        p.use_smooth = True
    return mesh


def ball_mat(name, loc, radius, material, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=24, ring_count=14, radius=radius, location=loc
    )
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.clear()
    o.data.materials.append(material)
    bpy.ops.object.shade_smooth()
    return o


def join_mats(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    body = bpy.context.object
    body.name = name
    bpy.ops.object.shade_smooth()
    return body


def build_body_parts():
    p = []
    p.append(ellipsoid("Head", (0, 0.03, 1.30), (0.25, 0.23, 0.26)))
    p.append(ellipsoid("Cheek.L", (0.10, 0.15, 1.22), (0.085, 0.075, 0.075)))
    p.append(ellipsoid("Cheek.R", (-0.10, 0.15, 1.22), (0.085, 0.075, 0.075)))
    p.append(ellipsoid("Chin", (0, 0.14, 1.13), (0.085, 0.075, 0.065)))
    p.append(ellipsoid("Nose", (0, 0.25, 1.25), (0.028, 0.04, 0.032)))
    p.append(ellipsoid("Ear.L", (0.24, 0.0, 1.30), (0.032, 0.045, 0.07)))
    p.append(ellipsoid("Ear.R", (-0.24, 0.0, 1.30), (0.032, 0.045, 0.07)))
    p.append(ellipsoid("Neck", (0, 0.03, 1.06), (0.09, 0.085, 0.085)))
    p.append(ellipsoid("Chest", (0, 0.05, 0.88), (0.21, 0.16, 0.17)))
    p.append(ellipsoid("Belly", (0, 0.06, 0.70), (0.16, 0.13, 0.13)))
    p.append(ellipsoid("Hips", (0, 0.03, 0.54), (0.18, 0.14, 0.12)))
    for s, x in (("L", 1.0), ("R", -1.0)):
        p.append(ellipsoid(f"Shoulder.{s}", (0.19 * x, 0.03, 0.94), (0.095, 0.085, 0.095)))
        p.append(capsule(f"UpperArm.{s}", (0.21 * x, 0.04, 0.90), (0.30 * x, 0.06, 0.64), 0.07))
        p.append(ellipsoid(f"Elbow.{s}", (0.30 * x, 0.06, 0.62), (0.065, 0.065, 0.065)))
        p.append(capsule(f"ForeArm.{s}", (0.31 * x, 0.07, 0.60), (0.34 * x, 0.10, 0.40), 0.055))
        p.append(ellipsoid(f"Hand.{s}", (0.35 * x, 0.12, 0.34), (0.065, 0.08, 0.05)))
        p.append(ellipsoid(f"Thumb.{s}", (0.29 * x, 0.13, 0.36), (0.028, 0.04, 0.028)))
    for s, x in (("L", 1.0), ("R", -1.0)):
        p.append(capsule(f"Thigh.{s}", (0.10 * x, 0.03, 0.50), (0.10 * x, 0.05, 0.26), 0.085))
        p.append(ellipsoid(f"Knee.{s}", (0.10 * x, 0.05, 0.24), (0.07, 0.07, 0.065)))
        p.append(capsule(f"Shin.{s}", (0.10 * x, 0.06, 0.22), (0.10 * x, 0.08, 0.08), 0.06))
        p.append(ellipsoid(f"Foot.{s}", (0.10 * x, 0.14, 0.035), (0.065, 0.11, 0.04)))
        p.append(ellipsoid(f"Toe.{s}", (0.10 * x, 0.19, 0.03), (0.05, 0.045, 0.03)))
    return p


def build_hair_parts():
    p = []
    p.append(ellipsoid("H.Cap", (0, -0.04, 1.44), (0.25, 0.22, 0.16)))
    p.append(ellipsoid("H.Top", (0, -0.02, 1.55), (0.16, 0.14, 0.10)))
    p.append(ellipsoid("H.Bang", (0, 0.14, 1.46), (0.14, 0.05, 0.07)))
    p.append(ellipsoid("H.Side.L", (0.20, 0.01, 1.34), (0.085, 0.09, 0.13)))
    p.append(ellipsoid("H.Side.R", (-0.20, 0.01, 1.34), (0.085, 0.09, 0.13)))
    p.append(ellipsoid("H.Back", (0, -0.16, 1.32), (0.14, 0.09, 0.13)))
    # cejas finas de pelo (no máscara de piel)
    p.append(ellipsoid("H.Brow.L", (0.08, 0.24, 1.36), (0.055, 0.025, 0.018)))
    p.append(ellipsoid("H.Brow.R", (-0.08, 0.24, 1.36), (0.055, 0.025, 0.018)))
    p.append(capsule("H.Strand.L", (0.15, 0.04, 1.22), (0.13, 0.05, 1.10), 0.045))
    p.append(capsule("H.Strand.R", (-0.15, 0.04, 1.22), (-0.13, 0.05, 1.10), 0.045))
    return p


def build_beard_parts():
    p = []
    p.append(ellipsoid("B.Chin", (0, 0.17, 1.10), (0.08, 0.07, 0.06)))
    p.append(ellipsoid("B.Jaw.L", (0.08, 0.13, 1.14), (0.055, 0.06, 0.055)))
    p.append(ellipsoid("B.Jaw.R", (-0.08, 0.13, 1.14), (0.055, 0.06, 0.055)))
    p.append(ellipsoid("B.Mustache", (0, 0.23, 1.19), (0.06, 0.035, 0.025)))
    return p


def build_face_bits(skin, eye_w, eye_i, lip):
    bits = []
    for s, x in (("L", 1.0), ("R", -1.0)):
        bits.append(
            ball_mat(f"EyeWhite.{s}", (0.08 * x, 0.268, 1.302), 0.036, eye_w, (1.2, 0.28, 0.8))
        )
        bits.append(
            ball_mat(f"Iris.{s}", (0.08 * x, 0.282, 1.302), 0.03, eye_i, (1.1, 0.26, 1.1))
        )
        bits.append(
            ball_mat(f"Pupil.{s}", (0.08 * x, 0.292, 1.302), 0.013, eye_i, (0.95, 0.3, 0.95))
        )
        bits.append(
            ball_mat(f"Catch.{s}", (0.065 * x, 0.300, 1.315), 0.007, eye_w, (1, 0.5, 1))
        )
        # párpados — matan el stare
        bits.append(
            ball_mat(f"Lid.{s}", (0.08 * x, 0.260, 1.322), 0.038, skin, (1.25, 0.32, 0.5))
        )
        bits.append(
            ball_mat(f"LidLow.{s}", (0.08 * x, 0.260, 1.282), 0.03, skin, (1.15, 0.28, 0.38))
        )
    # boca cerrada (una sola pieza, sin agujero)
    bits.append(ball_mat("Lip", (0, 0.238, 1.158), 0.028, lip, (1.7, 0.35, 0.28)))
    return bits


def build_character(skin, hair_mat, eye_w, eye_i, beard_mat, lip):
    body_skin = fuse(build_body_parts(), "BodySkin", voxel=0.014)
    body_skin.data.materials.clear()
    body_skin.data.materials.append(skin)
    face = build_face_bits(skin, eye_w, eye_i, lip)
    body = join_mats([body_skin] + face, "Body")

    hair = fuse(build_hair_parts(), "Hair", voxel=0.013)
    hair.data.materials.clear()
    hair.data.materials.append(hair_mat)

    beard = fuse(build_beard_parts(), "Beard", voxel=0.014)
    beard.data.materials.clear()
    beard.data.materials.append(beard_mat)
    return body, hair, beard


def build_armature():
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm_obj = bpy.context.object
    arm_obj.name = "Armature"
    arm = arm_obj.data
    arm.name = "ManiquiRig"
    for b in list(arm.edit_bones):
        arm.edit_bones.remove(b)

    def bone(name, head, tail, parent=None):
        b = arm.edit_bones.new(name)
        b.head = Vector(head)
        b.tail = Vector(tail)
        if parent:
            b.parent = arm.edit_bones[parent]
        return b

    bone("Root", (0, 0, 0), (0, 0, 0.06))
    bone("Hips", (0, 0, 0.50), (0, 0, 0.62), "Root")
    bone("Spine", (0, 0, 0.62), (0, 0, 0.78), "Hips")
    bone("Chest", (0, 0, 0.78), (0, 0, 0.96), "Spine")
    bone("Neck", (0, 0, 0.96), (0, 0, 1.08), "Chest")
    bone("Head", (0, 0, 1.08), (0, 0, 1.42), "Neck")
    bone("UpperArm.L", (0.20, 0, 0.94), (0.30, 0.05, 0.60), "Chest")
    bone("ForeArm.L", (0.30, 0.05, 0.60), (0.35, 0.10, 0.34), "UpperArm.L")
    bone("UpperArm.R", (-0.20, 0, 0.94), (-0.30, 0.05, 0.60), "Chest")
    bone("ForeArm.R", (-0.30, 0.05, 0.60), (-0.35, 0.10, 0.34), "UpperArm.R")
    bone("UpLeg.L", (0.10, 0, 0.50), (0.10, 0.04, 0.22), "Hips")
    bone("Leg.L", (0.10, 0.04, 0.22), (0.10, 0.12, 0.03), "UpLeg.L")
    bone("UpLeg.R", (-0.10, 0, 0.50), (-0.10, 0.04, 0.22), "Hips")
    bone("Leg.R", (-0.10, 0.04, 0.22), (-0.10, 0.12, 0.03), "UpLeg.R")
    bpy.ops.object.mode_set(mode="OBJECT")
    return arm_obj


def feet_to_ground(objs):
    bpy.context.view_layer.update()
    zmin = None
    for obj in objs:
        for c in obj.bound_box:
            w = obj.matrix_world @ Vector(c)
            zmin = w.z if zmin is None else min(zmin, w.z)
    for obj in objs:
        obj.location.z -= zmin
    bpy.context.view_layer.update()


def aabb(obj):
    coords = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    xs = [c.x for c in coords]
    ys = [c.y for c in coords]
    zs = [c.z for c in coords]
    return (min(xs), max(xs)), (min(ys), max(ys)), (min(zs), max(zs))


def setup_preview():
    bpy.ops.object.light_add(type="SUN", location=(2.5, -3, 5))
    bpy.context.object.data.energy = 2.8
    bpy.ops.object.light_add(type="AREA", location=(-2, 1.5, 3))
    bpy.context.object.data.energy = 50
    bpy.ops.object.camera_add(location=(0.3, -2.7, 0.95))
    cam = bpy.context.object
    direction = Vector((0.0, 0.0, 0.85)) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = 55
    sc = bpy.context.scene
    sc.camera = cam
    sc.render.resolution_x = 512
    sc.render.resolution_y = 768
    sc.render.filepath = OUT_PREVIEW
    sc.render.image_settings.file_format = "PNG"
    sc.render.engine = "BLENDER_WORKBENCH"
    sc.display.shading.light = "STUDIO"
    sc.display.shading.color_type = "MATERIAL"
    try:
        bpy.ops.render.render(write_still=True)
        print("OK preview", OUT_PREVIEW)
    except Exception as e:
        print("WARN preview", e)


def main():
    wipe()
    skin = mat("Skin", (0.92, 0.74, 0.58), 0.52)
    hair_mat = mat("Hair", (0.18, 0.11, 0.07), 0.6)
    beard_mat = mat("Beard", (0.15, 0.09, 0.05), 0.64)
    eye_w = mat("EyeWhite", (0.98, 0.97, 0.95), 0.35)
    eye_i = mat("Eye", (0.28, 0.16, 0.10), 0.4)
    lip = mat("Lip", (0.72, 0.42, 0.40), 0.5)

    body, hair, beard = build_character(skin, hair_mat, eye_w, eye_i, beard_mat, lip)
    build_armature()
    body.parent = None
    hair.parent = None
    beard.parent = None
    feet_to_ground([body, hair, beard])

    xb, yb, zb = aabb(body)
    print(f"Body AABB x{xb} y{yb} z{zb} verts={len(body.data.vertices)}")
    if zb[1] - zb[0] < 1.1:
        raise RuntimeError("Body too short")

    setup_preview()
    os.makedirs(os.path.dirname(OUT_GAME), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)

    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    hair.select_set(True)
    beard.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
    )
    shutil.copy2(OUT_GLB, OUT_GAME)
    if os.path.isfile(OUT_PREVIEW):
        shutil.copy2(OUT_PREVIEW, OUT_GAME_PREVIEW)
    print("OK glb", OUT_GLB, os.path.getsize(OUT_GLB), "bytes")


if __name__ == "__main__":
    try:
        main()
    except Exception:
        import traceback

        traceback.print_exc()
        sys.exit(1)
