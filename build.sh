#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
cat media/atlas.tar.gz.* | tar -xzf -
cat media/micro.tar.* | tar -xf -
cat media/detail.tar.* | tar -xf -
cat media/volumes.* | tar -xf -
cat media/oct.* | tar -xf -
cat media/retina.* | tar -xf -
cat media/tissue.* | tar -xf -
cat media/lamella.* >dist/scans/6948.gz
node verify.mjs
node verify-language.mjs
node verify-3d.mjs
node verify-micro.mjs
