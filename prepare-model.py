"""Prepare the reviewed GLB for the public viewer without internal annotations."""
import json,struct,sys
from pathlib import Path
b=Path(sys.argv[1]).read_bytes()
end=20+struct.unpack_from('<I',b,12)[0]
d=json.loads(b[20:end])
d['asset']={'version':'2.0'}
# The figurines use a finer position mesh. Keep their normals in a four-byte
# normalized record and the large architectural surfaces in eight bytes.
compact={p['attributes']['NORMAL'] for n in d['nodes']
         if n.get('extras',{}).get('kind') in ('figure','throne')
         for p in d['meshes'][n['mesh']]['primitives']}
compact_views={d['accessors'][i]['bufferView'] for i in compact}
for k in ('meshes','materials','scenes','nodes'):
 for o in d[k]:
  label=o.pop('name','')
  props=o.pop('extras',{})
  if props.get('zone')=='roof':o['extras']={'zone':'roof'}
  if props.get('zone')=='ceiling':
   assert props['kind'] in ('soffit','purlin','crossbeam')
   layer='ceiling' if props['kind']=='soffit' else 'beams'
   o['extras']={layer:True,'finish':True}
  if props.get('kind')=='lintel':o['extras']={'lintel':True}
  if props.get('zone') in ('decoration','dragons','scroll'):o['extras']={'finish':True}
  if label.endswith(('lefteave','lefteave-lip','righteave','righteave-lip')) and props.get('zone')=='decoration':o['extras']={'zone':'roof'}
  if props.get('kind')=='ornament':o['extras']={'zone':'roof','ornament':True}
  if props.get('kind')=='tile-runs':o['extras']={'zone':'roof','tileRuns':True}
  if props.get('kind') in ('relief','portrait','figure','throne','canopy-paint','couplets'):
   o['extras']={'relief':True}
   if props.get('key'):o['extras']['key']=props['key']
  if props.get('kind') in ('mural','frame'):o['extras']['trim']=True
  if props.get('zone')=='ritual':o['extras']={'ritual':True,'key':props['key']}
  if props.get('zone')=='offerings' or (props.get('zone')=='ritual' and props.get('kind')!='vase39') or props.get('kind')=='inlay':o.setdefault('extras',{})['foreTable']=True
  if props.get('kind')=='gate':
   o['extras'].update({key:props[key] for key in ('gate','swing','pivot')})
  if label.startswith(('columns__P-column-','decoration__lotus-','decoration__painted-dragon-')) and label[-2:] in ('40','41') and props.get('zone'):
   o.setdefault('extras',{})['paintedPost']=int(label[-2:])
  if props.get('zone')=='sliders':o['extras']={'closeOffset':props['closeOffset']}
assert sum('closeOffset' in n.get('extras',{}) for n in d['nodes'])==4
assert any(n.get('extras',{}).get('zone')=='roof' for n in d['nodes'])
# Share identical buffer views, including repeated ornament indices.
# Keep the original image bytes as shared textures outside the model.
skip={}
for im in d['images']:
 name=im.pop('name')
 fn={'posts-41':'posts-41.png','facade':'facade-38.png','altar-atlas':'altar-39.png','hall-art':'walls-391.png','interior-v4':'interior-394.png'}.get(name, name+'.jpg')
 assert fn in {'altar-script-413.jpg','canopy-412.jpg','ridge-47.jpg','portals-48.jpg','beams-48.jpg','ridge-468.jpg','eaves-467.jpg','nameboard-463.jpg','portal-465.jpg','craft-46.jpg','daylight-421.jpg','scroll-43.jpg','hall-43.jpg','gates-44.jpg','coils-411.jpg','posts-41.png','deity_pueng.jpg','deity_caishen.jpg','deity_thapthim.jpg','facade-38.png','altar-39.png','walls-391.png','interior-394.png'}
 im['uri']=fn
 skip[im.pop('bufferView')]=fn
# Glazed ornaments use normalized 16-bit linear colour, with opaque alpha
# for 4-byte vertex alignment. No extension or special decoder is needed.
colors=set()
for node in d['nodes']:
 if 'mesh' not in node:continue
 for prim in d['meshes'][node['mesh']]['primitives']:
  if 'COLOR_0' in prim['attributes']:colors.add(prim['attributes']['COLOR_0'])
color_views=set()
for idx in colors:
 acc=d['accessors'][idx]
 assert acc['type']=='VEC3' and acc['componentType']==5126 and not acc.get('byteOffset')
 assert not ('max' in acc or 'min' in acc)
 acc.update(type='VEC4',componentType=5123,normalized=True)
 color_views.add(acc['bufferView'])
assert all(i in colors or a['bufferView'] not in color_views for i,a in enumerate(d['accessors']))
# UV16 keeps sub-texel accuracy even on the 4096-pixel atlases.
uv_views=set()
for acc in d['accessors']:
 if acc['type']!='VEC2' or acc['componentType']!=5126 or acc.get('byteOffset'):continue
 idx=acc['bufferView'];view=d['bufferViews'][idx]
 if view.get('byteStride',8)!=8:continue
 start=end+8+view['byteOffset']
 if any(not 0<=x<=1 for x, in struct.iter_unpack('<f',b[start:start+view['byteLength']])):continue
 acc.update(componentType=5123,normalized=True)
 uv_views.add(idx)
# Normalized, 4-byte-aligned SNORM16 normals. Position geometry remains float32.
normal_ids={p['attributes']['NORMAL'] for m in d['meshes'] for p in m['primitives'] if 'NORMAL' in p['attributes']}
normal_views=set()
for i in normal_ids:
 acc=d['accessors'][i];idx=acc['bufferView']
 assert acc['type']=='VEC3' and acc['componentType']==5126 and not acc.get('byteOffset')
 assert d['bufferViews'][idx].get('byteStride',12)==12
 normal_views.add(idx)
 acc.update(componentType=5120 if idx in compact_views else 5122,normalized=True)
assert all(i in normal_ids or a['bufferView'] not in normal_views for i,a in enumerate(d['accessors']))
for key in ['extensionsUsed','extensionsRequired']:
 d.setdefault(key,[]).append('KHR_mesh_quantization')
binary=bytearray()
views=[]
mapping={}
seen={}
for old,view in enumerate(d['bufferViews']):
 start=end+8+view['byteOffset']
 data=b[start:start+view['byteLength']]
 if old in skip:
  (Path('dist')/skip[old]).write_bytes(data)
  continue
 if old in normal_views:
  packed=bytearray()
  scale,fmt,stride=(127,'<3bx',4) if old in compact_views else (32767,'<3hxx',8)
  for row in struct.iter_unpack('<fff',data):
   packed.extend(struct.pack(fmt,*(max(-scale,min(scale,round(c*scale))) for c in row)))
  data=bytes(packed)
  view.update(byteLength=len(data),byteStride=stride)
 if old in uv_views:
  data=b''.join(struct.pack('<H',round(x*65535)) for x, in struct.iter_unpack('<f',data))
  view.update(byteLength=len(data),byteStride=4)
 if old in color_views:
  assert view.get('byteStride',12)==12
  packed=bytearray()
  for r,g,bv in struct.iter_unpack('<fff',data):
   packed.extend(struct.pack('<4H',round(r*65535),round(g*65535),round(bv*65535),65535))
  data=bytes(packed)
  view.update(byteLength=len(data),byteStride=8)
 key=(data,view.get('target'),view.get('byteStride'))
 if key not in seen:
  seen[key]=len(views)
  views.append(dict(view,byteOffset=len(binary)))
  binary.extend(data)
  binary.extend(bytes(-len(binary)%4))
 mapping[old]=seen[key]
for ref in d['accessors']+d['images']:
 assert 'sparse' not in ref
 if 'uri' in ref:continue
 ref['bufferView']=mapping[ref['bufferView']]
d['bufferViews']=views
d['buffers'][0]['byteLength']=len(binary)
from grounds import match_finishes
match_finishes(d)
a=json.dumps(d,separators=(',',':')).encode()
a+=b' '*(-len(a)%4)
out=struct.pack('<4sIII4s',b'glTF',2,28+len(a)+len(binary),len(a),b'JSON')+a+struct.pack('<I4s',len(binary),b'BIN\0')+binary
assert len(out)<26214400,len(out)
Path('dist/shrine.glb').write_bytes(out)
