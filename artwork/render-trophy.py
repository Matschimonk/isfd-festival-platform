import hashlib
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

source, preview, output = map(Path, sys.argv[sys.argv.index("--") + 1:])
assert hashlib.sha256(source.read_bytes()).hexdigest() == "a65e561d6227716ce65c3e2f7fe86f4f9e6da15d596ed5c7ac5c55db8094187c"
output.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(preview))
prototype = bpy.context.selected_objects[0]
print("V6.1 preview triangles:", len(prototype.data.polygons), flush=True)
bpy.data.objects.remove(prototype, do_unlink=True)
bpy.ops.wm.stl_import(filepath=str(source))
trophy = bpy.context.selected_objects[0]
trophy.name = "TaxiDrivers Cameraman"
print("Original imported faces:", len(trophy.data.polygons), flush=True)
corners = [Vector(corner) for corner in trophy.bound_box]
center = sum(corners, Vector()) / 8
scale = 1.8 / trophy.dimensions.z
for vertex in trophy.data.vertices:
    vertex.co = (vertex.co - center) * scale

def material(name, color, metallic, roughness):
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return result

gold = material("Satin cast gold", (.83, .55, .235), .92, .30)
trophy.data.materials.append(gold)
# Keep the fine sculpt and the inclined sides of the camera legible in the render.
trophy.data.polygons.foreach_set("use_smooth", [True] * len(trophy.data.polygons))

scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.world = bpy.data.worlds.new("Dark studio")
scene.world.use_nodes = True
background = scene.world.node_tree.nodes.get("Background")
background.inputs["Color"].default_value = (.22, .25, .32, 1)
background.inputs["Strength"].default_value = .20

def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat("-Z", "Y").to_euler()

def area(name, location, power, size, color):
    light = bpy.data.lights.new(name, "AREA")
    light.energy = power
    light.shape = "RECTANGLE"
    light.size, light.size_y = size
    light.color = color
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = location
    aim(obj, (0, 0, .05))

area("Warm front softbox", (-2.2, -2.8, 2.6), 510, (2.7, 3.2), (1, .88, .72))
area("Cool edge strip", (2.3, .8, 1.6), 560, (.9, 3.1), (.58, .73, 1))
area("Champagne backlight", (-1, 2, 2.5), 400, (2.6, 1.5), (1, .90, .72))
area("Front fill", (.9, -3.4, .55), 120, (2, 2.3), (.78, .86, 1))
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -.904))
bpy.context.object.name = "Matte charcoal floor"
bpy.context.object.data.materials.append(material("Charcoal", (.025, .029, .043), .05, .68))
bpy.ops.object.camera_add()
camera = bpy.context.object
scene.camera = camera
camera.data.type = "ORTHO"
camera.data.ortho_scale = 2.22
camera.location = (2, -4.3, .93)
aim(camera, (0, 0, -.03))
scene.render.resolution_x = 900
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = str(output / "trophy.png")
bpy.ops.render.render(write_still=True)

# Render a short camera move for optional manual playback.
scene.render.resolution_x = scene.render.resolution_y = 432
scene.cycles.samples = 8
scene.render.fps = 12
scene.frame_start, scene.frame_end = 1, 18
for frame, degrees in [(1, -10), (18, 7)]:
    angle = math.radians(degrees)
    camera.location = (2 * math.cos(angle) + 4.3 * math.sin(angle),
                       2 * math.sin(angle) - 4.3 * math.cos(angle), .93)
    aim(camera, (0, 0, -.03))
    camera.keyframe_insert(data_path="location", frame=frame)
    camera.keyframe_insert(data_path="rotation_euler", frame=frame)
scene.frame_set(scene.frame_start)
scene.render.filepath = "//turn-"
bpy.ops.wm.save_as_mainfile(filepath=str(output / "TaxiDrivers-Cameraman-V6.2.blend"))
scene.render.filepath = str(output / "turn-")
bpy.ops.render.render(animation=True)
