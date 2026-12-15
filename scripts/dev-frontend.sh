#!/usr/bin/env bash
# Start the Next.js site in development mode.
# /api/py/* requests are proxied to the FastAPI backend on port 8000
# (start it with ./scripts/dev-backend.sh).
set -e

cd "$(dirname "$0")/.."

[ -d node_modules ] || npm install

echo "   Starting Next.js on http://localhost:3000"
echo ""

npm run dev
