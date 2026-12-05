#!/bin/bash
# Starts the Agents Office dashboard and opens it in the browser. Just double-click it.
cd "$(dirname "$0")" || exit 1
PORT=8200
URL="http://127.0.0.1:$PORT"

NODE="$(command -v node 2>/dev/null)"
if [ -z "$NODE" ]; then
  NODE="$(ls -d "$HOME"/.nvm/versions/node/*/bin/node 2>/dev/null | sort -V | tail -1)"
fi
if [ ! -x "$NODE" ]; then
  echo "Node not found. Install Node.js first."
  read -r -p "Press Enter to close." _
  exit 1
fi

if curl -s -o /dev/null "$URL/health"; then
  echo "Dashboard already running, opening in the browser: $URL"
  open "$URL"
  exit 0
fi

( sleep 1; open "$URL" ) &
echo "Starting Agents Office: $URL"
echo "Close this Terminal window to stop the dashboard."
exec "$NODE" server.mjs
