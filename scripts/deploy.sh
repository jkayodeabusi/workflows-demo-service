#!/usr/bin/env bash
# Called by platform-workflows deploy.yml as deploy-command, once per Environment (dev, staging, prod).
# Demo service: the live site is GitHub Pages, published by .github/workflows/pages.yml.
# Here the deploy job records the release in the GitHub Environment (approvals, history) and
# checks the build artifact it was given. A real service would push dist/ or an image here.
set -euo pipefail
test -f dist/index.html || { echo "dist/index.html missing: build artifact not downloaded"; exit 1; }
echo "Environment: ${DEPLOY_ENV}  ref: ${DEPLOY_REF}"
echo "Files in artifact: $(find dist -type f | wc -l)"
