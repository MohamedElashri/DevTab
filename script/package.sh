#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")/.."
browser="${1:-firefox}"
case "$browser" in
    firefox|chrome) ;;
    *) echo "Usage: bash script/package.sh [firefox|chrome]" >&2; exit 1 ;;
esac

command -v zip >/dev/null || { echo 'Install zip to package extensions.' >&2; exit 1; }
case "$#" in
    0|1)
        bash script/build.sh "$browser"
        extension="$PWD/dist/$browser"
        archive="$PWD/${browser}_extension.zip"
        ;;
    3)
        extension="$2"
        archive="$3"
        test -f "$extension/manifest.json"
        ;;
    *)
        echo "Usage: bash script/package.sh [firefox|chrome] [extension-directory output-zip]" >&2
        exit 1
        ;;
esac

# Build the ZIP from scratch so removed files cannot survive from an old release.
# Only replace the last package once the new archive passes its integrity check.
staging_dir="$(mktemp -d "$(dirname "$archive")/.devtab-package.XXXXXX")"
trap 'rm -rf "$staging_dir"' EXIT
staging_archive="$staging_dir/${browser}_extension.zip"
(
    cd "$extension"
    zip -qr "$staging_archive" . \
        -x '*.DS_Store' 'web_manifest.json' 'screenshots/*' 'images/*' 'robots.txt'
)
zip -T "$staging_archive"
mv "$staging_archive" "$archive"
echo "Packaged: $archive"
