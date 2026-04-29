#!/bin/bash
# Detect system Chrome/Chromium for cloud environments (Railway, Render, etc.)
CHROME=$(which chromium 2>/dev/null || which chromium-browser 2>/dev/null || which google-chrome-stable 2>/dev/null || echo "")
if [ -n "$CHROME" ]; then
  export PUPPETEER_EXECUTABLE_PATH="$CHROME"
  echo "[Start] Using system Chrome: $CHROME"
else
  echo "[Start] Using Puppeteer bundled Chrome"
fi

# Use /data for persistent storage if available (Railway volume mount)
if [ -d "/data" ]; then
  export DATA_DIR=/data
  echo "[Start] Persistent storage: /data"
fi

node server.js
