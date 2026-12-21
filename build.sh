#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
cat media/atlas.tar.gz.* | tar -xzf -
cat media/micro.tar.* | tar -xf -
cat media/detail.tar.* | tar -xf -
node verify.mjs
node verify-language.mjs
node verify-3d.mjs
node verify-micro.mjs
