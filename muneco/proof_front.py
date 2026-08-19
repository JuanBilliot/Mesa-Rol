import bpy
import math
from mathutils import Vector, Euler

cam = bpy.data.objects.get("Camera")
if not cam:
    bpy.ops.object.camera_add()
    cam = bpy.context.object

cam.hide_render = False
cam.location = (0.2, -3.5, 1.05)
direction = Vector((0.0, 0.0, 0.85)) - cam.location
cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

scene = bpy.context.scene
scene.camera = cam
scene.render.resolution_x = 512
scene.render.resolution_y = 720
scene.render.engine = "BLENDER_WORKBENCH"
scene.render.filepath = "/home/juanbilliot/Escritorio/Desarrollo Juan/ROL/juego/assets/maniqui/proof-front.png"
bpy.ops.render.render(write_still=True)
print("WROTE", scene.render.filepath)
