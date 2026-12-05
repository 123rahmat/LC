#!/usr/bin/env bash
# Build one clean, complete static website for Cloudflare Workers or GitHub Pages.
set -euo pipefail
python3 scripts/build_site.py

required=(
  index.html 404.html robots.txt sitemap.xml site.webmanifest og-image.png _headers
  assets/site.css assets/site.js assets/logo.svg assets/favicon-32.png
  fonts/plex-sans-var.woff2 fonts/plex-mono-400.woff2 fonts/plex-mono-500.woff2
  services/index.html product-design/index.html embedded-systems/index.html pcb-design/index.html
  about/index.html contact/index.html privacy/index.html terms/index.html
)
for item in "${required[@]}"; do
  if [[ ! -f "public/$item" ]]; then
    echo "Build output is missing: public/$item" >&2
    exit 1
  fi
done

echo "Prepared the complete public site:"
find public -type f | sort
