#!/bin/bash
# Opens this Astro theme on this Mac. Double-click (or right-click > Open the first time).
cd "$(dirname "$0")"
if command -v node >/dev/null 2>&1 && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ]; then
  echo "Node found: starting the Astro dev server..."
  # Install (again) when packages are missing or package-lock.json is newer (e.g. after an update).
  if [ ! -d node_modules ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then npm install; fi
  npm run dev -- --open
elif [ -d dist ] && command -v python3 >/dev/null 2>&1; then
  echo "No Node 22+: showing the built site instead at http://localhost:4321"
  (sleep 1; open "http://localhost:4321/") &
  cd dist && python3 -m http.server 4321
else
  echo "Install Node 22+ from https://nodejs.org (LTS), then double-click START.command again."
  read -r -p "Press Enter to close."
fi
