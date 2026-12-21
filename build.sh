#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
cat media/atlas.tar.gz.* | tar -xzf -
node verify.mjs
node verify-language.mjs
node verify-3d.mjs
