#!/bin/bash
# Launcher for the Agents Office event log: finds node (nvm included) and exits quietly if it can't.
NODE="$(command -v node 2>/dev/null)"
if [ -z "$NODE" ]; then
  NODE="$(ls -d "$HOME"/.nvm/versions/node/*/bin/node 2>/dev/null | sort -V | tail -1)"
fi
[ -x "$NODE" ] || exit 0
exec "$NODE" "$(dirname "$0")/log-event.mjs" 2>/dev/null || exit 0
