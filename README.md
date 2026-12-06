# TOEIC Mỗi Ngày

App học TOEIC cho iOS và Android (Expo SDK 58, React Native, Expo Router). Chạy offline hoàn toàn.

## Tính năng

- **Từ vựng:** 615 từ TOEIC, 50 chủ đề. Học bằng flashcard lật 3D, ôn lặp lại ngắt quãng (SM-2 như Anki). Có 4 kiểu luyện: chọn nghĩa, chọn từ, nghe chọn từ, gõ chính tả.
- **Ngữ pháp Part 5:** 12 chủ điểm, 124 câu, giải thích bằng tiếng Việt. Có ôn lại câu làm sai và **thi thử 30 câu / 15 phút**, kết quả phân tích theo chủ điểm.
- **Từ điển Anh – Việt offline:** 106.000+ mục, tra 2 chiều. Từ tra được có thể lưu vào "Sổ tay" để ôn.
- **Động lực học:** XP, level, streak, mục tiêu ngày, heatmap 12 tuần, 12 huy hiệu.
- **Thông báo nhắc học hằng ngày:** thông báo local, không cần server.
- **Onboarding:** chọn điểm mục tiêu, app tự đặt lượng từ mới mỗi ngày.
- **Sao lưu / khôi phục tiến độ** bằng file JSON.
- **Giao diện:** dark mode, haptics, tab bar native (SF Symbols trên iOS, Material trên Android). Chọn được giọng đọc Mỹ/Anh và tốc độ đọc.

## Chạy khi phát triển

```bash
npm install
npx expo start          # quét QR bằng Expo Go (iOS: Camera, Android: app Expo Go)
npx expo start --web    # xem nhanh trên trình duyệt
```

Mọi thư viện trong app đều có sẵn trong Expo Go, nên không cần development build.

## Phát hành (GitHub Releases)

Push một tag là GitHub Actions ([.github/workflows/release.yml](.github/workflows/release.yml)) tự làm hết: build APK, ký bằng khoá release, tạo Release kèm file APK.

```bash
git tag v1.0.1 && git push origin v1.0.1
```

Version lấy theo tag: `v1.2.3` → versionName `1.2.3`, versionCode `10203` (script `scripts/set-version.mjs`). Muốn cài đè bản cũ thì tag sau phải lớn hơn tag trước.

### Khoá ký app

- Mọi thứ nằm trong thư mục `keystore/` của project (đã `.gitignore`, không lên GitHub):
  - `release.jks`: khoá ký, alias `upload`
  - `keystore.properties`: mật khẩu
  - `release.jks.base64`: dán vào secret `ANDROID_KEYSTORE_BASE64`
- Clone repo sang máy khác thì thư mục này **không có**. Phải tự chép tay nếu muốn build bản đã ký ở máy đó.
- **Mất keystore hoặc mật khẩu thì không phát hành bản cập nhật được nữa**: người dùng phải gỡ app rồi cài lại, mất tiến độ nếu chưa sao lưu. Hãy cất bản sao ở chỗ an toàn (password manager, USB…).
- Secrets của GitHub Actions (Settings → Secrets and variables → Actions):

  | Secret | Giá trị |
  |---|---|
  | `ANDROID_KEYSTORE_BASE64` | nội dung file `release.jks.base64` |
  | `ANDROID_STORE_PASSWORD` | `TOEIC_UPLOAD_STORE_PASSWORD` |
  | `ANDROID_KEY_ALIAS` | `upload` |
  | `ANDROID_KEY_PASSWORD` | `TOEIC_UPLOAD_KEY_PASSWORD` |

Build APK đã ký ngay trên máy:

```bash
# Windows (Git Bash): JDK 17 thường + thư mục C++ ngắn
JAVA17_HOME=C:/Users/<user>/.jdks/temurin-17 TOEIC_CMAKE_STAGING_DIR=D:/c bash scripts/build-android.sh
# macOS/Linux
bash scripts/build-android.sh
```

File ra: `dist/toeic-moi-ngay-<version>.apk`. Config plugin `plugins/withAndroidReleaseSigning.js` tự gắn cấu hình ký vào Gradle mỗi lần prebuild.

## Build trên máy (không cần tài khoản Expo)

Thư mục `android/` và `ios/` được sinh tự động (đã có trong `.gitignore`). Không sửa tay. Mọi cấu hình nằm trong `app.json`.

### Android → file APK (Windows/Mac/Linux)

Cần Android Studio (có SDK) và một **JDK 17 thường** (Temurin/Zulu). React Native bắt buộc Java 17, còn GraalVM bị lỗi `jlink` (`Module jdk.internal.vm.ci not found`) nên không dùng được.

```bash
npm install
npx expo prebuild -p android --no-install
# android/local.properties  →  sdk.dir=C:/Users/<user>/AppData/Local/Android/Sdk   (dùng dấu /)
cd android
./gradlew assembleRelease -Porg.gradle.java.installations.auto-detect=false -Porg.gradle.java.installations.paths=<đường-dẫn-JDK-17>
```

File ra: `android/app/build/outputs/apk/release/app-release.apk`. Bản này ký bằng khóa debug, đủ để cài dùng cá nhân. Lên Google Play thì cần khóa riêng.

Thêm `-PreactNativeArchitectures=arm64-v8a` thì chỉ build cho điện thoại đời mới, nhanh hơn khoảng 4 lần.

**Lỗi `ninja: error: mkdir(...): No such file or directory` trên Windows** nghĩa là đường dẫn vượt 260 ký tự, do CMake 3.22 trong SDK không hỗ trợ đường dẫn dài. Cách xử lý:

1. Đặt project ở thư mục ngắn, ví dụ `D:\tb`. `subst` không giúp được vì Node quy về đường dẫn thật.
2. Trong `android/app/build.gradle`, ngay dưới `android {`, thêm dòng sau (file này sinh lại mỗi lần prebuild nên phải thêm lại):
   ```gradle
   externalNativeBuild { cmake { buildStagingDirectory = file("D:/c") } }
   ```

`react-native-gesture-handler` đã được loại khỏi autolinking trong `react-native.config.js`. App không dùng thư viện này, còn đường dẫn codegen của nó quá dài.

### iOS (bắt buộc macOS)

Cần Xcode (bản mới nhất từ App Store), Node 20+ và CocoaPods (`sudo gem install cocoapods` hoặc `brew install cocoapods`).

```bash
git clone https://github.com/ds-kell/toeic-app.git && cd toeic-app
npm install
npx expo prebuild -p ios          # sinh ios/ và chạy pod install
npx expo run:ios                  # chạy thử trên Simulator
npx expo run:ios --device --configuration Release   # cài lên iPhone đang cắm cáp
```

Cài lên iPhone thật:

1. Mở `ios/*.xcworkspace` bằng Xcode → chọn target app → **Signing & Capabilities** → bật *Automatically manage signing* → chọn **Team** (đăng nhập Apple ID trong Xcode → Settings → Accounts).
2. Nếu báo trùng Bundle ID thì đổi `ios.bundleIdentifier` trong `app.json` (ví dụ `com.<tên>.toeic`), rồi chạy `npx expo prebuild -p ios --clean`.
3. Trên iPhone: bật **Developer Mode** (Cài đặt → Quyền riêng tư & Bảo mật) và tin cậy nhà phát triển (Cài đặt → Cài đặt chung → VPN & Quản lý thiết bị).

Dùng **Apple ID miễn phí** thì app tự hết hạn sau **7 ngày**, phải cắm máy build lại (dữ liệu học vẫn giữ). Có tài khoản Apple Developer (99 USD/năm) thì app dùng được 1 năm, và cài được qua TestFlight.

## Build trên server (Expo Build / EAS)

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview      # ra file .apk cài thẳng
npx eas-cli@latest build -p ios --profile preview          # cài nội bộ lên iPhone đã đăng ký
npx eas-cli@latest build -p all --profile production       # bản lên Google Play / App Store
```

- **Android:** chỉ cần tài khoản Expo miễn phí.
- **iOS trên máy thật:** cần tài khoản **Apple Developer Program** (99 USD/năm). Không có thì vẫn dùng app qua Expo Go được.
- Bundle ID / package: `com.toeicmoingay.app` (đổi trong `app.json` trước khi build lần đầu nếu muốn).

## Cấu trúc

```
src/app/                 Màn hình (file-based routing)
  _layout.tsx            Root stack, onboarding guard, splash
  onboarding.tsx
  (tabs)/                5 tab: home, vocab, grammar, dictionary, profile
  learn/                 Màn học toàn màn hình: flashcards, vocab, quiz, test
src/components/          UI kit (ui.tsx, learn.tsx, Icon.tsx)
src/lib/                 store, srs, session, dictionary, reminders, backup, achievements
src/data/                toeic600.json, grammar.ts
assets/dict.db           Từ điển SQLite (24 MB)
scripts/                 Script sinh dữ liệu + icon
```

## Dữ liệu

| File | Nguồn | Cập nhật |
|---|---|---|
| `src/data/toeic600.json` | [toeic-600-words-dataset](https://github.com/tranngocminhhieu/toeic-600-words-dataset). Không ghi license, nội dung gốc của TFLAT: **chỉ dùng cá nhân** | `node scripts/convert-toeic600.mjs <csv>` |
| `assets/dict.db` | [english-vietnamese-dictionary](https://github.com/skypediacode/english-vietnamese-dictionary), CC BY-SA 4.0 | `node scripts/build-dict.mjs <db>`, rồi tăng `DICT_DB_NAME` trong `src/lib/dictionary.ts` |
| `src/data/grammar.ts` | Tự soạn | Thêm câu vào `questions` hoặc `EXTRA` |
| `assets/images/*` | Tự vẽ (SVG) | `node scripts/make-icons.mjs <thư-mục-có-@resvg/resvg-js>` |

## Kiểm tra

```bash
npx tsc --noEmit && npx expo lint && npx expo-doctor
```
