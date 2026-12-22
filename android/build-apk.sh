#!/usr/bin/env bash
# Builds the signed release APK and copies it to the project folder.
set -euo pipefail
cd "$(dirname "$0")"
./gradlew --no-daemon assembleRelease "$@"
version=$(node -p 'require("../package.json").version')
cp app/build/outputs/apk/release/app-release.apk "../sixfold-$version.apk"
echo "Built sixfold-$version.apk"
