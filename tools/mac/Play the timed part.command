#!/bin/bash
# Double-click me. Opens the prologue and the Great Woods with the clock. Closing this window stops the game's little server.
cd "$(dirname "$0")/../.." || exit 1
PORT=8123; URL="http://localhost:$PORT/timed.html"
show() { for _ in $(seq 1 40); do curl -s -o /dev/null "$URL" && break; sleep .25; done; if [ -d "/Applications/Google Chrome.app" ]; then open -a "Google Chrome" "$URL"; else open "$URL"; fi; }
if curl -s "$URL" | grep -q "Royal Dragon Rescue"; then show; exit 0; fi
NODE=$(command -v node || ls /opt/homebrew/bin/node /usr/local/bin/node "$HOME"/.nvm/versions/node/*/bin/node 2>/dev/null | tail -1)
show &
if [ -n "$NODE" ]; then PORT=$PORT "$NODE" tools/serve.mjs
else echo "Leave this window open while you play. Close it to stop."; echo "At the end, press 'Save the times as a file'."; python3 -m http.server $PORT --bind 127.0.0.1; fi
