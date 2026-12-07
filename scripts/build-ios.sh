#!/usr/bin/env bash
# Build file .ipa CHƯA KÝ cho iPhone/iPad (chỉ chạy trên macOS có Xcode + CocoaPods).
#
#   bash scripts/build-ios.sh
#
# File ra: dist/toeic-moi-ngay-<version>.ipa
# File này chưa ký nên không cài thẳng được. Người dùng ký lại + cài bằng Sideloadly / AltStore
# (Apple ID miễn phí, gia hạn mỗi 7 ngày), TrollStore, hoặc chứng chỉ Apple Developer của bạn.
set -euo pipefail
cd "$(dirname "$0")/.."

[[ "$(uname)" == Darwin ]] || { echo "✘ Build iOS cần macOS" >&2; exit 1; }
xcodebuild -version >/dev/null || { echo "✘ Cần Xcode (không phải chỉ Command Line Tools): sudo xcode-select -s /Applications/Xcode.app" >&2; exit 1; }

npx expo prebuild -p ios   # sinh ios/ và chạy pod install

WS=$(ls -d ios/*.xcworkspace | head -1)
SCHEME=$(basename "$WS" .xcworkspace)
DERIVED=build/ios
echo "→ $WS (scheme $SCHEME)"

xcodebuild -workspace "$WS" -scheme "$SCHEME" -configuration Release \
  -sdk iphoneos -destination 'generic/platform=iOS' -derivedDataPath "$DERIVED" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" \
  build

APP=$(ls -d "$DERIVED"/Build/Products/Release-iphoneos/*.app | head -1)
VERSION=$(node -p "require('./app.json').expo.version")
OUT="$PWD/dist/toeic-moi-ngay-$VERSION.ipa"
STAGE=$(mktemp -d)
mkdir -p "$STAGE/Payload" dist
cp -R "$APP" "$STAGE/Payload/"
rm -f "$OUT"
(cd "$STAGE" && zip -qry "$OUT" Payload)
rm -rf "$STAGE"
echo "✔ $OUT ($(du -h "$OUT" | cut -f1))"
