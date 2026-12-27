#!/bin/sh
# The app owns the drawings. This copies them for the site.
cd "$(dirname "$0")" && npx --yes esbuild@0.25.12 ../../mobile/src/ui/art.ts --format=esm --outfile=art.gen.mjs --log-level=error
