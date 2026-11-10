#!/usr/bin/env bash
# Publish the current main branch to the public GitHub Pages repo (info-303-site).
# The site repo gets a clean snapshot of the files, without this repo's history.
set -euo pipefail
cd "$(dirname "$0")/.."

git remote get-url site >/dev/null 2>&1 || git remote add site https://github.com/allisonqiu10/info-303-site.git
git fetch -q site main 2>/dev/null || true

tree=$(git rev-parse 'HEAD^{tree}')
if git rev-parse -q --verify site/main >/dev/null; then
  if [ "$(git rev-parse 'site/main^{tree}')" = "$tree" ]; then echo "Site is already up to date."; exit 0; fi
  commit=$(git commit-tree "$tree" -p site/main -m "Publish $(git rev-parse --short HEAD)")
else
  commit=$(git commit-tree "$tree" -m "Publish $(git rev-parse --short HEAD)")
fi
git push -q site "$commit:refs/heads/main"
echo "Published. It goes live at https://allisonqiu10.github.io/info-303-site/ in a minute or two."
