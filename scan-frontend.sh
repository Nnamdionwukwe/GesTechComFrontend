#!/usr/bin/env bash
set -euo pipefail

ROOT="${1:-.}"
cd "$ROOT"

echo "=========================================="
echo "1. TOP-LEVEL STRUCTURE"
echo "=========================================="
find . -maxdepth 2 -not -path '*/node_modules*' -not -path '*/.git*' -not -path '*/dist*' -not -path '*/build*' | sort

echo
echo "=========================================="
echo "2. PACKAGE.JSON"
echo "=========================================="
[ -f package.json ] && cat package.json || echo "No package.json"

echo
echo "=========================================="
echo "3. ROUTER / APP ENTRY FILES"
echo "=========================================="
find src -maxdepth 3 -type f \( -iname 'App.*' -o -iname '*router*' -o -iname '*routes*' -o -iname 'main.*' \) 2>/dev/null | sort

echo
echo "=========================================="
echo "4. ROUTE DEFINITIONS (path= / createBrowserRouter)"
echo "=========================================="
grep -rnE "path=|createBrowserRouter|<Route" src 2>/dev/null | head -100 || true

echo
echo "=========================================="
echo "5. ALL LINKS TO /services"
echo "=========================================="
grep -rnE "/services" src 2>/dev/null | head -50 || true

echo
echo "=========================================="
echo "6. GOOGLE OAUTH / GSI INITIALIZATION"
echo "=========================================="
grep -rnE "google\.accounts|GSI|googleLogin|GoogleLogin|client_id|VITE_GOOGLE" src index.html 2>/dev/null | head -80 || true

echo
echo "=========================================="
echo "7. API BASE URL / FETCH / AXIOS CONFIG"
echo "=========================================="
grep -rnE "VITE_API_URL|API_URL|baseURL|fetch\(|axios\." src 2>/dev/null | head -80 || true

echo
echo "=========================================="
echo "8. AUTH LOGIN CALLS"
echo "=========================================="
grep -rnE "/auth/login|login\(" src 2>/dev/null | head -50 || true

echo
echo "=========================================="
echo "9. ENV FILES"
echo "=========================================="
for f in .env .env.local .env.production .env.development; do
  if [ -f "$f" ]; then
    echo "--- $f ---"
    cat "$f"
  fi
done

echo
echo "=========================================="
echo "10. INDEX.HTML (GSI script tags, meta tags)"
echo "=========================================="
[ -f index.html ] && cat index.html || echo "No index.html"

echo
echo "=========================================="
echo "DONE"
echo "=========================================="