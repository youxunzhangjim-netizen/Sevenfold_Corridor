from pathlib import Path
import sys,math,json,hashlib
import warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
import bpy
sys.path.insert(0,str(Path(__file__).resolve().parent))
from blender_common import *
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'src/assets/generated'
OUT.mkdir(parents=True,exist_ok=True)
rows=[]
def mat(name,color,metal=0,emit=0):
 return make_pbr_material(name,(*color,1),metal,.48,emission=(*color,1),emission_strength=emit)
def cube(name,loc,scale,material,bevel=.03):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);assign_material(o,material);add_bevel_and_smooth(o,bevel,2);smart_uv_unwrap(o);return o
def cyl(name,loc,r,d,material,n=16):
 bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d,location=loc);o=bpy.context.object;o.name=name;assign_material(o,material);add_bevel_and_smooth(o,.015,1);smart_uv_unwrap(o);return o
def finish(name,sprite=True):
 tris=count_scene_triangles()
 if tris>=6000:raise RuntimeError(f'{name} exceeds hero budget: {tris}')
 export_glb(str(OUT/(name+'.glb')))
 if sprite:
  setup_ortho_25d_studio(res_x=256,res_y=256,ortho_scale=2.7,elev_deg=58)
  bpy.context.scene.camera.location.z+=.35
  render_png(str(OUT/(name+'.png')))
  normal=bpy.data.materials.new('World normals');normal.use_nodes=True;n=normal.node_tree.nodes;l=normal.node_tree.links;n.clear();g=n.new('ShaderNodeNewGeometry');v=n.new('ShaderNodeVectorMath');v.operation='MULTIPLY_ADD';v.inputs[1].default_value=(.5,.5,.5);v.inputs[2].default_value=(.5,.5,.5);e=n.new('ShaderNodeEmission');o=n.new('ShaderNodeOutputMaterial');l.new(g.outputs['Normal'],v.inputs[0]);l.new(v.outputs[0],e.inputs[0]);l.new(e.outputs[0],o.inputs[0]);
  for obj in bpy.context.scene.objects:
   if obj.type=='MESH':obj.data.materials.clear();obj.data.materials.append(normal)
  bpy.context.scene.view_settings.view_transform='Standard'
  render_png(str(OUT/(name+'_normal.png')))
 for file in OUT.glob(name+'.*'):
  rows.append({'id':file.stem,'outputPath':str(file.relative_to(ROOT)).replace(chr(92),'/'),'script':str(Path(__file__).relative_to(ROOT)).replace(chr(92),'/'),'type':file.suffix[1:],'status':'ready','license':'CC0-1.0','source':'Local reproducible Blender construction','triangles':tris,'resolution':[256,256] if file.suffix=='.png' else None,'sha256':hashlib.sha256(file.read_bytes()).hexdigest()})
 if sprite:
  file=OUT/(name+'_normal.png');rows.append({'id':file.stem,'outputPath':str(file.relative_to(ROOT)).replace(chr(92),'/'),'type':'normal','status':'ready','license':'CC0-1.0','resolution':[256,256],'sha256':hashlib.sha256(file.read_bytes()).hexdigest()})
def manifest():
 (OUT/'blender-report.json').write_text(json.dumps({'blender':bpy.app.version_string,'assets':rows},indent=2))

for name in ['well','lantern','clock','tatami','pillar']:
 reset_scene();wood=mat('Aged hinoki',(.36,.22,.105));stone=mat('Water-worn stone',(.36,.4,.33));paper=mat('Washi',(.72,.68,.50));dark=mat('Dark water',(.055,.105,.09));brass=mat('Clock brass',(.52,.34,.12),.65)
 if name=='well':
  cyl('Stone rim',(0,0,.05),.7,.38,stone,16);cyl('Water',(0,0,.255),.53,.02,dark)
  for x in [-.73,.73]:cube('Upright',(x,0,.62),(.10,.13,1.3),wood)
  cube('Well beam',(0,0,1.25),(1.7,.16,.18),wood);cyl('Rope',(0,0,.7),.022,1,paper,8)
 elif name=='clock':
  cube('Case',(0,0,.3),(.65,.26,1.65),wood);face=cyl('Dial',(0,-.15,.7),.25,.04,paper);face.rotation_euler.x=math.pi/2
  cube('Minute hand',(0,-.185,.78),(.025,.02,.18),dark,.005);cube('Hour hand',(.06,-.185,.7),(.14,.02,.025),dark,.005)
  cube('Pendulum',(0,-.15,.15),(.03,.03,.65),brass,.005);pend=cyl('Bob',(0,-.16,-.14),.12,.03,brass);pend.rotation_euler.x=math.pi/2
 elif name=='lantern':
  cyl('Pedestal',(0,0,-.18),.55,.16,stone,8);cyl('Column',(0,0,.22),.16,.7,stone,8);cube('Light box',(0,0,.7),(.56,.56,.40),stone)
  cube('Window',(0,-.287,.7),(.3,.015,.22),paper,.005);bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.7,radius2=.12,depth=.3,location=(0,0,1.07));assign_material(bpy.context.object,stone)
 elif name=='tatami':
  for x in [-.52,.52]:
   cube('Woven mat',(x,0,0),(.98,1.8,.12),paper,.02)
   for y in [-.84,.84]:cube('Cloth border',(x,y,.07),(.98,.10,.02),wood,.004)
 else:
  cube('Hinoki post',(0,0,.35),(.40,.40,1.8),wood,.025)
  for x in [-.12,0,.12]:cube('Grain',(x,-.202,.35),(.012,.008,1.7),paper,.002)
 finish(name)
manifest()
