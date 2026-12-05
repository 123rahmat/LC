#!/usr/bin/env bash
# Generate the static site and prepare the exact public directory for Cloudflare or GitHub Pages.
set -euo pipefail
python3 scripts/build_site.py
rm -rf public
mkdir -p public
items=(index.html 404.html robots.txt sitemap.xml site.webmanifest og-image.png _headers assets fonts services product-design embedded-systems pcb-design about contact privacy terms)
for item in "\${items[@]}"; do
  if [[ -e "$item" ]]; then
    cp -R "$item" public/
  else
    echo "Required public item is missing: $item" >&2
    exit 1
  fi
done
echo "Prepared public site:"
find public -type f | sort
