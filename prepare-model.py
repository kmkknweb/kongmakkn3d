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
  if props.get('zone')=='sliders':o['extras']={'closeOffset':props['closeOffset']}
assert sum('closeOffset' in n.get('extras',{}) for n in d['nodes'])==4
assert any(n.get('extras',{}).get('zone')=='roof' for n in d['nodes'])
a=json.dumps(d,separators=(',',':')).encode()
a+=b' '*(-len(a)%4)
Path('dist/shrine.glb').write_bytes(struct.pack('<4sIII4s',b'glTF',2,20+len(a)+len(b)-end,len(a),b'JSON')+a+b[end:])
