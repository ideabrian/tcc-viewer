#!/bin/bash
set -euo pipefail

VERSION="${1:?Usage: ./scripts/release.sh <version>}"

echo "Building tcc-viewer v${VERSION}..."

mkdir -p dist

# Build for Apple Silicon
bun build --compile src/index.ts --outfile dist/tcc-viewer

# Create tarball
cd dist
tar -czf "tcc-viewer-${VERSION}-darwin-arm64.tar.gz" tcc-viewer
SHA=$(shasum -a 256 "tcc-viewer-${VERSION}-darwin-arm64.tar.gz" | cut -d' ' -f1)

echo ""
echo "Built: dist/tcc-viewer-${VERSION}-darwin-arm64.tar.gz"
echo "SHA256: ${SHA}"
echo ""
echo "Next steps:"
echo "  1. git tag v${VERSION} && git push --tags"
echo "  2. gh release create v${VERSION} dist/tcc-viewer-${VERSION}-darwin-arm64.tar.gz --title \"v${VERSION}\""
echo "  3. Update homebrew-tap formula with new SHA: ${SHA}"
