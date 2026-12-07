#!/usr/bin/env bash
# Build APK release đã ký bằng khoá release (chạy được trên Git Bash/Windows, macOS, Linux).
#
#   scripts/build-android.sh                 # arm64 + armeabi-v7a
#   ABIS=arm64-v8a scripts/build-android.sh  # chỉ arm64 (nhanh hơn)
#
# Biến môi trường:
#   TOEIC_KEYSTORE_PROPERTIES  file chứa TOEIC_UPLOAD_* (mặc định keystore/keystore.properties, đã gitignore)
#   JAVA17_HOME                JDK 17 thường, không dùng GraalVM (mặc định: để Gradle tự tìm)
#   TOEIC_CMAKE_STAGING_DIR    Windows: thư mục ngắn cho build C++, ví dụ D:/c
set -euo pipefail
cd "$(dirname "$0")/.."

PROPS="${TOEIC_KEYSTORE_PROPERTIES:-keystore/keystore.properties}"
ABIS="${ABIS:-armeabi-v7a,arm64-v8a}"
ARGS=(assembleRelease --console=plain "-PreactNativeArchitectures=$ABIS")

if [[ -f "$PROPS" ]]; then
  while IFS='=' read -r k v; do
    # Đường dẫn khoá tương đối → tính từ thư mục chứa file properties
    if [[ "$k" == TOEIC_UPLOAD_STORE_FILE && "$v" != /* && "$v" != ?:* ]]; then v="$(cd "$(dirname "$PROPS")" && (pwd -W 2>/dev/null || pwd))/$v"; fi  # pwd -W: dạng D:/... cho Java trên Windows
    [[ "$k" =~ ^TOEIC_ ]] && ARGS+=("-P$k=$v")
  done < <(grep -E '^TOEIC_' "$PROPS" | tr -d '\r')
  echo "→ Ký bằng khoá release từ $PROPS"
else
  echo "⚠ Không thấy $PROPS → APK sẽ ký bằng khoá DEBUG" >&2
fi

[[ -n "${TOEIC_CMAKE_STAGING_DIR:-}" ]] && ARGS+=("-PTOEIC_CMAKE_STAGING_DIR=$TOEIC_CMAKE_STAGING_DIR")
if [[ -n "${JAVA17_HOME:-}" ]]; then
  ARGS+=(-Porg.gradle.java.installations.auto-detect=false -Porg.gradle.java.installations.auto-download=false "-Porg.gradle.java.installations.paths=$JAVA17_HOME")
fi

npx expo prebuild -p android --no-install
(cd android && ./gradlew "${ARGS[@]}")

VERSION=$(node -p "require('./app.json').expo.version")
mkdir -p dist
OUT="dist/toeic-moi-ngay-$VERSION.apk"
cp android/app/build/outputs/apk/release/app-release.apk "$OUT"
echo "✔ $OUT"
