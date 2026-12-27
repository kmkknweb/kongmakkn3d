"""Prepare the reviewed GLB for the public viewer without internal annotations."""
import json,struct,sys
from pathlib import Path
b=Path(sys.argv[1]).read_bytes()
end=20+struct.unpack_from('<I',b,12)[0]
d=json.loads(b[20:end])
d['asset']={'version':'2.0'}
for k in ('meshes','materials','scenes','nodes'):
 for o in d[k]:
  o.pop('name',None)
  props=o.pop('extras',{})
  if props.get('zone')=='roof':o['extras']={'zone':'roof'}
  if props.get('kind')=='lintel':o['extras']={'lintel':True}
  if props.get('zone') in ('decoration','dragons'):o['extras']={'finish':True}
  if props.get('kind')=='ornament':o['extras']={'zone':'roof','ornament':True}
  if props.get('kind')=='tile-runs':o['extras']={'zone':'roof','tileRuns':True}
  if props.get('kind') in ('relief','portrait','figure','throne'):
   o['extras']={'relief':True}
   if props.get('key'):o['extras']['key']=props['key']
  if props.get('kind') in ('mural','frame'):o['extras']['trim']=True
  if props.get('kind')=='gate':
   o['extras'].update({key:props[key] for key in ('gate','swing','pivot')})
  if props.get('zone')=='sliders':o['extras']={'closeOffset':props['closeOffset']}
assert sum('closeOffset' in n.get('extras',{}) for n in d['nodes'])==4
assert any(n.get('extras',{}).get('zone')=='roof' for n in d['nodes'])
# Share identical buffer views, including repeated ornament indices.
# Use the original PNG as an external glTF texture, preserving its pixels.
external=next(i for i in d['images'] if i['mimeType']=='image/png')
skip=external.pop('bufferView')
external['uri']='facade-38.png'
binary=bytearray()
views=[]
mapping={}
seen={}
for old,view in enumerate(d['bufferViews']):
 start=end+8+view['byteOffset']
 data=b[start:start+view['byteLength']]
 if old==skip:
  Path('dist/facade-38.png').write_bytes(data)
  continue
 key=(data,view.get('target'),view.get('byteStride'))
 if key not in seen:
  seen[key]=len(views)
  views.append(dict(view,byteOffset=len(binary)))
  binary.extend(data)
  binary.extend(bytes(-len(binary)%4))
 mapping[old]=seen[key]
for ref in d['accessors']+d['images']:
 assert 'sparse' not in ref
 if ref is external:continue
 ref['bufferView']=mapping[ref['bufferView']]
d['bufferViews']=views
d['buffers'][0]['byteLength']=len(binary)
a=json.dumps(d,separators=(',',':')).encode()
a+=b' '*(-len(a)%4)
out=struct.pack('<4sIII4s',b'glTF',2,28+len(a)+len(binary),len(a),b'JSON')+a+struct.pack('<I4s',len(binary),b'BIN\0')+binary
assert len(out)<26214400
Path('dist/shrine.glb').write_bytes(out)
