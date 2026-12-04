#!/usr/bin/env bash
# Builds the site the same way the deploy does (in a temp copy, the repo is not touched),
# serves it on localhost:8770 and runs the layout/quality audits on every page.
# Usage: bash scripts/audit/run.sh [outdir]   (needs Node + Playwright with Chromium)
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="${1:-${TMPDIR:-/tmp}/cpm-audit}"
rm -rf "$OUT"; mkdir -p "$OUT/site"
cd "$REPO"
(git ls-files; git ls-files -o --exclude-standard) | sort -u | while read -r f; do
  [ -f "$f" ] && mkdir -p "$OUT/site/$(dirname "$f")" && cp "$f" "$OUT/site/$f"
done
cd "$OUT/site"
for s in enhance-seo-pages generate-brand-model-pages apply-seo-meta add-new-car-pdi-links add-nearby-area-links unify-layout minify-css check-website check-brand-model-pages; do
  node "scripts/$s.js" | tail -1
done
# Every indexable page, as a URL path.
find . -name '*.html' -not -path './admin-panel/*' -not -path './functions/*' -not -path './node_modules/*' -not -name '*backup*' \
  | while read -r f; do grep -q 'http-equiv="refresh"' "$f" || echo "$f"; done \
  | sed -e 's#^\.##' -e 's#/index\.html$#/#' | sort > "$OUT/pages.txt"
if curl -s -o /dev/null localhost:8770; then echo "Port 8770 is busy: stop the other server first."; exit 1; fi
python3 -m http.server 8770 >/dev/null 2>&1 & SERVER=$!
trap 'kill $SERVER 2>/dev/null || true' EXIT
sleep 1
A="$REPO/scripts/audit"
echo "== JS errors / horizontal overflow (390px)"; node "$A/errors.js" "$OUT/pages.txt" | tail -3
echo "== Low-contrast text"; node "$A/contrast.js" "$OUT/pages.txt" | head -15
echo "== Light (white) cards left"; node "$A/light-cards.js" "$OUT/pages.txt" | head -15
echo "== Blue text inside cards"; node "$A/blue-text.js" "$OUT/pages.txt" | head -15
echo "== Squeezed cards on phones"; node "$A/narrow-cards.js" "$OUT/pages.txt" | head -15
echo "== Big empty gaps, desktop"; node "$A/spacing.js" "$OUT/pages.txt" 1366 | awk '$3>190' | grep -v 'before footer' | head -15
echo "== Big empty gaps, phone"; node "$A/spacing.js" "$OUT/pages.txt" 390 | awk '$3>160' | grep -v 'before footer' | head -15
echo "Audit done. Built site: $OUT/site"
