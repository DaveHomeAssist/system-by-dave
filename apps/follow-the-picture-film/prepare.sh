#!/bin/sh
# Assemble the render inputs from canonical repository sources (all ignored by git).
# Run from the repository root after `npm ci`:  sh apps/follow-the-picture-film/prepare.sh
set -eu
here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$here/../.." && pwd)
mkdir -p "$here/input" "$here/vendor/addons/loaders" "$here/vendor/addons/utils" "$here/vendor/addons/environments" "$here/vendor/addons/lights"
cp "$repo/node_modules/three/build/three.module.js" "$repo/node_modules/three/build/three.core.js" "$here/vendor/"
cp "$repo/node_modules/three/LICENSE" "$here/vendor/THREE-LICENSE.txt"
for f in loaders/GLTFLoader.js utils/BufferGeometryUtils.js utils/SkeletonUtils.js; do
  cp "$repo/ProjectorThrow/vendor/three/addons/$f" "$here/vendor/addons/$f"
done
for f in environments/RoomEnvironment.js lights/RectAreaLightUniformsLib.js lights/RectAreaLightTexturesLib.js; do
  cp "$repo/node_modules/three/examples/jsm/$f" "$here/vendor/addons/$f"
done
cp "$repo/equipment-lab/data/models/blackmagic.atemtvshd8iso.inspection/blackmagic.atemtvshd8iso.inspection.glb" "$here/input/atem.glb"
cp "$repo/equipment-lab/data/models/barco.udm4k22.inspection/barco.udm4k22.inspection.glb" "$here/input/barco.glb"
cp "$repo/wst/stage/room.glb" "$here/input/wst.glb"
(cd "$here" && python3 prepare-room.py > /dev/null)
(cd "$here" && sha256sum -c inputs.sha256)
