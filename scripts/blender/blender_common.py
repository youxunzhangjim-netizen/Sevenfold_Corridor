"""
Shared headless Blender 5.x asset & 2.5D orthographic baking utilities.
Verified on Blender 5.3.0 (Principled BSDF v2 socket names + BLENDER_EEVEE + glTF 2.0 exporter).
"""
import math
import os
import sys
import bpy


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def ensure_dir(filepath):
    d = os.path.dirname(os.path.abspath(filepath))
    if d and not os.path.exists(d):
        os.makedirs(d, exist_ok=True)


def parse_cli_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    args = {}
    i = 0
    while i < len(argv):
        if argv[i].startswith("--"):
            key = argv[i][2:]
            val = (
                argv[i + 1]
                if (i + 1 < len(argv) and not argv[i + 1].startswith("--"))
                else True
            )
            args[key] = val
            i += 2 if val is not True else 1
        else:
            i += 1
    return args


def make_pbr_material(
    name,
    base_color=(0.9, 0.88, 0.84, 1.0),
    metallic=0.1,
    roughness=0.35,
    ior=1.45,
    transmission=0.0,
    coat_weight=0.0,
    coat_roughness=0.08,
    thin_film_thickness=0.0,
    thin_film_ior=1.33,
    alpha=1.0,
    emission=None,
    emission_strength=0.0,
):
    mat = bpy.data.materials.new(name=name)
    if getattr(mat, "node_tree", None) is None:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = mat.node_tree.nodes.new("ShaderNodeBsdfPrincipled")
    inputs = bsdf.inputs
    inputs["Base Color"].default_value = base_color
    inputs["Metallic"].default_value = float(metallic)
    inputs["Roughness"].default_value = float(roughness)
    if "IOR" in inputs:
        inputs["IOR"].default_value = float(ior)
    if "Alpha" in inputs:
        inputs["Alpha"].default_value = float(alpha)
    if transmission > 0.0:
        key = "Transmission Weight" if "Transmission Weight" in inputs else "Transmission"
        if key in inputs:
            inputs[key].default_value = float(transmission)
    if coat_weight > 0.0:
        ckey = "Coat Weight" if "Coat Weight" in inputs else "Clearcoat"
        rkey = "Coat Roughness" if "Coat Roughness" in inputs else "Clearcoat Roughness"
        if ckey in inputs:
            inputs[ckey].default_value = float(coat_weight)
        if rkey in inputs:
            inputs[rkey].default_value = float(coat_roughness)
    if thin_film_thickness > 0.0 and "Thin Film Thickness" in inputs:
        inputs["Thin Film Thickness"].default_value = float(thin_film_thickness)
        if "Thin Film IOR" in inputs:
            inputs["Thin Film IOR"].default_value = float(thin_film_ior)
    if emission is not None:
        ekey = "Emission Color" if "Emission Color" in inputs else "Emission"
        if ekey in inputs:
            inputs[ekey].default_value = emission
        if "Emission Strength" in inputs:
            inputs["Emission Strength"].default_value = float(emission_strength)
    return mat


def assign_material(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    return obj


def add_bevel_and_smooth(obj, width=0.025, segments=2):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.shade_smooth()
    return obj


def smart_uv_unwrap(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.02)
    bpy.ops.object.mode_set(mode="OBJECT")
    return obj


def count_scene_triangles():
    total = 0
    depsgraph = bpy.context.evaluated_depsgraph_get()
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            eval_obj = obj.evaluated_get(depsgraph)
            mesh = eval_obj.to_mesh()
            mesh.calc_loop_triangles()
            total += len(mesh.loop_triangles)
            eval_obj.to_mesh_clear()
    return total


def export_glb(filepath, draco=False):
    ensure_dir(filepath)
    tris = count_scene_triangles()
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath(filepath),
        export_format="GLB",
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_draco_mesh_compression_enable=draco,
    )
    print(f"[Blender Pipeline] Exported GLB ({tris} tris) -> {filepath}")
    return tris


def setup_ortho_25d_studio(
    res_x=256,
    res_y=256,
    ortho_scale=2.6,
    elev_deg=48.0,
    cam_dist=6.5,
    key_color=(1.0, 0.95, 0.88),
    fill_color=(0.76, 0.88, 1.0),
    rim_color=(1.0, 0.84, 0.64),
):
    elev = math.radians(elev_deg)
    cam_data = bpy.data.cameras.new("OrthoCam")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = ortho_scale
    cam_obj = bpy.data.objects.new("OrthoCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    cam_obj.location = (0.0, -cam_dist * math.cos(elev), cam_dist * math.sin(elev))
    cam_obj.rotation_euler = (math.radians(90.0) - elev, 0.0, 0.0)
    bpy.context.scene.camera = cam_obj

    lights = [
        ("KeyLight", (4.0, -4.0, 6.0), (math.radians(38), math.radians(24), math.radians(22)), 3.6, key_color),
        ("FillLight", (-4.5, -2.5, 3.5), (math.radians(52), math.radians(-30), math.radians(-25)), 1.6, fill_color),
        ("RimLight", (0.0, 5.0, 4.5), (math.radians(-42), 0.0, math.radians(180)), 2.4, rim_color),
    ]
    for name, loc, rot, energy, color in lights:
        ldata = bpy.data.lights.new(name, type="SUN")
        ldata.energy = energy
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        lobj.location = loc
        lobj.rotation_euler = rot
        bpy.context.collection.objects.link(lobj)

    scene = bpy.context.scene
    enum_ids = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in enum_ids else "BLENDER_EEVEE"
    if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = 16
    scene.render.film_transparent = True
    scene.render.resolution_x = int(res_x)
    scene.render.resolution_y = int(res_y)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    return cam_obj


def render_png(filepath):
    ensure_dir(filepath)
    scene = bpy.context.scene
    scene.render.filepath = os.path.abspath(filepath)
    bpy.ops.render.render(write_still=True)
    print(f"[Blender 2.5D Bake] Rendered PNG -> {filepath}")
