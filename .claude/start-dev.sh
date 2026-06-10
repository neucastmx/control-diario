#!/bin/sh
# Wrapper so preview_start can find node + next regardless of system PATH
NODE="/Users/danielcastrorodriguez/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
NEXT="/Users/danielcastrorodriguez/Desktop/control-diario/node_modules/.bin/next"
cd "/Users/danielcastrorodriguez/Desktop/control-diario"
exec "$NODE" "$NEXT" dev
