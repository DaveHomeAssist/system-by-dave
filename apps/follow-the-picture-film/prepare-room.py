"""Make a render-only derivative of the WST room with valid normals and material bindings."""

from copy import deepcopy
import hashlib
import json
import math
from pathlib import Path
import struct

source = Path('input/wst.glb')
output = Path('input/wst-preview.glb')
data = source.read_bytes()
magic, version, size = struct.unpack_from('<4sII', data)
assert (magic, version, size) == (b'glTF', 2, len(data))
json_size, kind = struct.unpack_from('<I4s', data, 12)
assert kind == b'JSON'
document = json.loads(data[20:20 + json_size])
bin_length, bin_kind = struct.unpack_from('<I4s', data, 20 + json_size)
assert bin_kind == b'BIN\x00'
original = data[28 + json_size:]
assert bin_length == len(original)
payload = bytearray(original)

primitives = [primitive for mesh in document['meshes'] for primitive in mesh['primitives']]
position_ids = {p['attributes']['POSITION'] for p in primitives}
normal_ids = {p['attributes']['NORMAL'] for p in primitives if 'NORMAL' in p['attributes']}
assert position_ids.isdisjoint(normal_ids)

def layout(accessor_id):
    accessor = document['accessors'][accessor_id]
    view = document['bufferViews'][accessor['bufferView']]
    assert accessor['type'] == 'VEC3' and accessor['componentType'] == 5126
    assert view['buffer'] == 0 and 'sparse' not in accessor
    offset = view.get('byteOffset', 0) + accessor.get('byteOffset', 0)
    return accessor, offset, view.get('byteStride', 12)

changed = 0
for accessor_id in normal_ids:
    accessor, offset, stride = layout(accessor_id)
    minimum, maximum = [math.inf] * 3, [-math.inf] * 3
    for index in range(accessor['count']):
        at = offset + stride * index
        vector = struct.unpack_from('<3f', original, at)
        norm = math.hypot(*vector)
        if abs(norm - 1) > 1e-5:
            normalized = tuple(value / norm for value in vector) if norm else (0.0, 1.0, 0.0)
            struct.pack_into('<3f', payload, at, *normalized)
            vector = struct.unpack_from('<3f', payload, at)
            changed += 1
        minimum = [min(a, b) for a, b in zip(minimum, vector)]
        maximum = [max(a, b) for a, b in zip(maximum, vector)]
    if 'min' in accessor:
        accessor['min'] = minimum
    if 'max' in accessor:
        accessor['max'] = maximum

for accessor_id in position_ids:
    accessor, offset, stride = layout(accessor_id)
    for index in range(accessor['count']):
        at = offset + stride * index
        assert payload[at:at + 12] == original[at:at + 12]

fallbacks = {}
bindings = 0
for primitive in primitives:
    original_id = primitive.get('material')
    if original_id is None:
        continue
    material = document['materials'][original_id]
    occlusion = material.get('occlusionTexture')
    if occlusion is None or f"TEXCOORD_{occlusion.get('texCoord', 0)}" in primitive['attributes']:
        continue
    if original_id not in fallbacks:
        fallback = deepcopy(material)
        fallback.pop('occlusionTexture')
        fallback['name'] += ' (no AO coordinates)'
        fallbacks[original_id] = len(document['materials'])
        document['materials'].append(fallback)
    primitive['material'] = fallbacks[original_id]
    bindings += 1

encoded = json.dumps(document, separators=(',', ':')).encode()
encoded += b' ' * ((-len(encoded)) % 4)
chunks = struct.pack('<I4s', len(encoded), b'JSON') + encoded + struct.pack('<I4s', len(payload), b'BIN\x00') + payload
output.write_bytes(struct.pack('<4sII', b'glTF', 2, 12 + len(chunks)) + chunks)
print(json.dumps({
    'source': hashlib.sha256(data).hexdigest(),
    'derivative': hashlib.sha256(output.read_bytes()).hexdigest(),
    'normalizedVectors': changed,
    'bindingsWithoutOcclusion': bindings,
    'positionAccessorsVerifiedIdentical': len(position_ids),
}, indent=2))
