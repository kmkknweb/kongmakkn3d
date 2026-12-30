"""Bind structural rear surfaces to the same materials as the front wing."""
def match_finishes(doc):
    def face(i):
        return doc['meshes'][doc['nodes'][i]['mesh']]['primitives'][0]

    floor, wall = face(0)['material'], face(5)['material']
    assert wall == face(7)['material'] and floor != wall
    # In this export the annex platform and walls share the provisional grey.
    # Keep the slab separate from the walls and leave roofs and trim alone.
    for i in [1, *range(20, 26), *range(37, 66)]:
        prim = face(i)
        pos = doc['accessors'][prim['attributes']['POSITION']]
        assert pos['max'][2] <= 10.51 and not doc['nodes'][i].get('extras', {}).get('zone')
        assert 'baseColorTexture' not in doc['materials'][prim['material']]['pbrMetallicRoughness']
        assert (pos['max'][1] < .56) == (i == 1)
        prim['material'] = floor if i == 1 else wall

if __name__ == '__main__':
    # An existing prepared model needs only equal-width material index edits.
    import json, struct
    from pathlib import Path
    path = Path('dist/shrine.glb')
    with path.open('r+b') as f:
        f.seek(12)
        n = struct.unpack('<I',f.read(4))[0]
        f.seek(20)
        old = f.read(n)
        doc = json.loads(old)
        assert json.dumps(doc,separators=(',', ':')).encode() == old.rstrip()
        match_finishes(doc)
        new = json.dumps(doc,separators=(',', ':')).encode()
        assert len(new) == len(old.rstrip())
        f.seek(20)
        f.write(new)
