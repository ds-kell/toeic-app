# TOEIC Mỗi Ngày

App học TOEIC miễn phí cho **iPhone/iPad và Android**. Chạy offline hoàn toàn, không quảng cáo, không cần tài khoản.

**Tải về:** [GitHub Releases](https://github.com/ds-kell/toeic-app/releases/latest) · Trang giới thiệu: [ds-kell.github.io/vi](https://ds-kell.github.io/vi/#toeic)

| Nền tảng | File | Yêu cầu |
|---|---|---|
| Android | `toeic-moi-ngay-<version>.apk` | Android 7.0 trở lên |
| iPhone / iPad | `toeic-moi-ngay-<version>.ipa` | iOS 16.4 trở lên |

## Tính năng

- **Bài học kiểu Duolingo:** mỗi bài gồm 3 từ mới và 3 từ đến hạn ôn. Mỗi từ mới được gặp khoảng 8 lần, khó dần: thẻ giới thiệu, chọn nghĩa (Anh→Việt), chọn từ (Việt→Anh) hoặc nghe, điền từ vào câu ví dụ, dịch câu Anh→Việt, ráp âm tiết thành từ, ráp câu Việt→Anh, tự gõ từ. Giữa bài có một lượt nối từ với nghĩa. Làm sai thì câu đó quay lại cuối bài; hết bài, mỗi từ được xếp lịch ôn theo số lần sai.
- **Từ vựng:** 903 từ TOEIC, 61 chủ đề (138 từ lấy từ đề thật 2026, kèm câu ví dụ trong đề; 150 từ hay gặp trong đề được bổ sung thêm). Flashcard lật 3D, ôn lặp lại ngắt quãng (SM-2 như Anki), 4 kiểu luyện: chọn nghĩa, chọn từ, nghe chọn từ, gõ chính tả.
- **Bộ câu:** 51 bộ, 442 câu tự soạn, gom các từ hay đi cùng nhau trong một tình huống TOEIC và phủ hết 903 từ. Mỗi phiên 5 câu: đọc và nghe, điền từ vào chỗ trống, ráp lại câu từ bản dịch. Câu sai quay lại cuối bài.
- **Luyện nghe Part 2, 3, 4:** 100 câu hỏi đáp, 26 hội thoại, 20 bài nói tự soạn, nhiều giọng Mỹ và Anh. Đổi tốc độ, lùi 5 giây; làm xong xem lời thoại kèm bản dịch, nghe lại từng dòng, chạm từ để tra.
- **Ngữ pháp Part 5:** 19 chủ điểm, mỗi chủ điểm có bài học lý thuyết (công thức, dấu hiệu, bẫy hay gặp, ví dụ song ngữ), gồm 43 cặp **từ dễ nhầm** (affect/effect, raise/rise…); 1.150 câu (430 câu trích từ đề thật ETS 2026, Bộ đề TOEIC 2026 và Ms Hoa; 299 câu từ bộ "300 câu ngữ pháp TOEIC" của Nguyễn Đức), giải thích và bản dịch tiếng Việt, chạm vào từ bất kỳ để tra nghĩa. Ôn lại câu sai, **thi thử 30 câu / 15 phút**, phân tích kết quả theo chủ điểm.
- **Đọc hiểu Part 6 / Part 7:** 264 bài đọc, 970 câu từ đề thật (ETS 2026 Test 1–10, Bộ đề TOEIC 2026 Test 1–3, Ms Hoa): Part 6 có 56 bài / 220 câu, Part 7 có 208 bài / 750 câu, gồm bài đơn, bài kép và bài ba văn bản. Mỗi câu có giải thích và bản dịch tiếng Việt, chạm vào từ trong bài để tra nghĩa.
- **Cụm từ & cấu trúc ngữ pháp:** 162 cụm từ TOEIC theo 10 chủ đề (tab Từ vựng) và 40 cấu trúc ngữ pháp hay thi (tab Ngữ pháp), mỗi thẻ có emoji minh hoạ, câu ví dụ và giọng đọc. Học bằng flashcard ôn ngắt quãng và trắc nghiệm.
- **Từ điển Anh – Việt offline:** hơn 106.000 mục, tra 2 chiều, lưu từ vào "Sổ tay" để ôn.
- **Động lực học:** XP, level, streak, mục tiêu ngày, heatmap 12 tuần, 12 huy hiệu.
- **Nhắc học hằng ngày:** thông báo local, không cần server.
- **Onboarding:** chọn điểm mục tiêu, app tự đặt lượng từ mới mỗi ngày.
- **Sao lưu / khôi phục tiến độ** bằng file JSON.
- **Giao diện:** dark mode, haptics, tab bar native (SF Symbols trên iOS, Material trên Android), chọn giọng đọc Mỹ/Anh và tốc độ đọc.

## Cài đặt

### Android

1. Tải `toeic-moi-ngay-<version>.apk` trên trang Releases bằng điện thoại.
2. Mở file để cài. Lần đầu máy hỏi *Cho phép cài ứng dụng từ nguồn này*: chọn cho phép.
3. Play Protect cảnh báo (vì app không tải từ Google Play): *Thêm chi tiết → Vẫn cài đặt*.

Bản mới cài đè lên bản cũ, giữ nguyên tiến độ học.

### iPhone / iPad

File `.ipa` **chưa ký**. Apple chỉ cho cài app ngoài App Store khi app đã được ký, nên bạn ký bằng Apple ID của mình lúc cài.

**Cách 1: Sideloadly (Apple ID miễn phí, cần máy tính Windows hoặc Mac)**

1. Cài [Sideloadly](https://sideloadly.io) trên máy tính (Windows cần thêm iTunes và iCloud bản tải từ web Apple), cắm iPhone bằng cáp.
2. Kéo file `.ipa` vào Sideloadly → nhập Apple ID → **Start**.
3. Trên iPhone: Cài đặt → Cài đặt chung → **VPN & Quản lý thiết bị** → tin cậy Apple ID của bạn.
4. Lần đầu mở app, iOS yêu cầu bật **Chế độ nhà phát triển**: Cài đặt → Quyền riêng tư & Bảo mật → Chế độ nhà phát triển → bật, rồi khởi động lại máy.

Với Apple ID miễn phí, app **hết hạn sau 7 ngày**: chỉ cần cài lại file `.ipa` bằng Sideloadly, tiến độ học vẫn giữ. Muốn tự gia hạn thì dùng [AltStore](https://altstore.io) thay cho Sideloadly.

**Cách 2: TrollStore** (máy có hỗ trợ): mở file `.ipa` bằng TrollStore, không hết hạn.

**Cách 3: Tài khoản Apple Developer (99 USD/năm):** ký bằng chứng chỉ của bạn (Sideloadly, Xcode) hoặc phát hành qua TestFlight / EAS (xem [Build trên server](#build-trên-server-eas)). App dùng được 1 năm.

## Chạy khi phát triển

```bash
npm install
npx expo start          # quét QR bằng Expo Go (iOS: Camera, Android: app Expo Go)
npx expo start --web    # xem nhanh trên trình duyệt
```

Mọi thư viện trong app đều có sẵn trong Expo Go, không cần development build.

Kiểm tra trước khi commit:

```bash
node scripts/build-sentences.mjs --check && node scripts/build-listening.mjs --check && npx tsc --noEmit && npx expo lint && npx expo-doctor
```

## Phát hành (GitHub Actions)

Push một tag là [release.yml](.github/workflows/release.yml) tự build **song song** rồi tạo Release kèm cả hai file:

- **Android** (Ubuntu): APK ký bằng khoá release.
- **iOS** (macOS, Xcode mới nhất): IPA chưa ký. Không cần tài khoản hay secret Apple nào.

```bash
git tag v1.2.0 && git push origin v1.2.0
```

Nếu job iOS lỗi, Release vẫn được tạo với APK; xem tóm tắt lỗi trong tab Actions.

Version lấy theo tag (`scripts/set-version.mjs`): `v1.2.3` → version `1.2.3`, versionCode / buildNumber `10203`. Tag sau phải lớn hơn tag trước thì mới cài đè được.

### Khoá ký Android

- Nằm trong thư mục `keystore/` của project (đã `.gitignore`, không lên GitHub):
  - `release.jks`: khoá ký, alias `upload`
  - `keystore.properties`: mật khẩu
  - `release.jks.base64`: dán vào secret `ANDROID_KEYSTORE_BASE64`
- Clone sang máy khác thì thư mục này **không có**, phải chép tay.
- **Mất keystore hoặc mật khẩu thì không phát hành bản cập nhật được nữa**: người dùng phải gỡ app rồi cài lại, mất tiến độ nếu chưa sao lưu. Cất bản sao ở chỗ an toàn (password manager, USB…).
- Secrets của GitHub Actions (Settings → Secrets and variables → Actions):

  | Secret | Giá trị |
  |---|---|
  | `ANDROID_KEYSTORE_BASE64` | nội dung file `release.jks.base64` |
  | `ANDROID_STORE_PASSWORD` | `TOEIC_UPLOAD_STORE_PASSWORD` |
  | `ANDROID_KEY_ALIAS` | `upload` |
  | `ANDROID_KEY_PASSWORD` | `TOEIC_UPLOAD_KEY_PASSWORD` |

## Build trên máy (không cần tài khoản Expo)

Thư mục `android/` và `ios/` được sinh tự động bằng `expo prebuild` (đã `.gitignore`). Không sửa tay: mọi cấu hình nằm trong `app.json` và `plugins/`.

### Android → APK (Windows / macOS / Linux)

Cần Android Studio (có SDK) và **JDK 17 thường** (Temurin/Zulu). GraalVM lỗi `jlink` (`Module jdk.internal.vm.ci not found`) nên không dùng được.

Trên macOS không cần Android Studio, chỉ cần command-line tools (~3 GB):

```bash
brew install --cask android-commandlinetools
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses
$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "platform-tools" "platforms;android-37.0" "build-tools;37.0.0" "ndk;27.1.12297006" "cmake;3.22.1"
export JAVA17_HOME=<đường-dẫn-JDK-17>   # xem: /usr/libexec/java_home -V
```

Build lần đầu mất khoảng 10 phút.

```bash
npm install
bash scripts/build-android.sh                     # macOS / Linux
ABIS=arm64-v8a bash scripts/build-android.sh      # chỉ arm64, nhanh hơn khoảng 4 lần
```

```bash
# Windows (Git Bash): chỉ định JDK 17 + thư mục build C++ ngắn
JAVA17_HOME=C:/Users/<user>/.jdks/temurin-17 TOEIC_CMAKE_STAGING_DIR=D:/c bash scripts/build-android.sh
```

File ra: `dist/toeic-moi-ngay-<version>.apk`. Có `keystore/keystore.properties` thì ký bằng khoá release (plugin `plugins/withAndroidReleaseSigning.js`); không có thì ký bằng khoá debug (cài dùng được, nhưng không cài đè lên bản release).

Lỗi `ninja: error: mkdir(...)` trên Windows là do đường dẫn vượt 260 ký tự: đặt project ở thư mục ngắn (vd `D:\tb`) và dùng `TOEIC_CMAKE_STAGING_DIR` như trên. `react-native-gesture-handler` đã bị loại khỏi autolinking (`react-native.config.js`) vì app không dùng và đường dẫn codegen của nó quá dài.

### iOS → IPA (bắt buộc macOS)

Cần Xcode (bản mới nhất, không chỉ Command Line Tools), Node 20+ và CocoaPods (`brew install cocoapods`).

```bash
npm install
bash scripts/build-ios.sh       # → dist/toeic-moi-ngay-<version>.ipa (chưa ký)
```

Chạy thử hoặc cài thẳng lên iPhone đang cắm cáp:

```bash
npx expo run:ios                                       # Simulator
npx expo run:ios --device --configuration Release      # iPhone thật
```

Cài lên iPhone bằng Xcode: mở `ios/TOEICMoiNgay.xcworkspace` → target app → **Signing & Capabilities** → bật *Automatically manage signing* → chọn **Team** (Xcode → Settings → Accounts). Trùng Bundle ID thì đổi `ios.bundleIdentifier` trong `app.json` rồi chạy `npx expo prebuild -p ios --clean`.

## Build trên server (EAS)

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview      # file .apk cài thẳng
npx eas-cli@latest build -p ios --profile preview          # cài nội bộ lên iPhone đã đăng ký (cần Apple Developer)
npx eas-cli@latest build -p all --profile production       # bản lên Google Play / App Store
```

Bundle ID / package: `com.toeicmoingay.app`.

## Cấu trúc

```
src/app/                 Màn hình (file-based routing, Expo Router)
  _layout.tsx            Root stack, onboarding guard, splash
  onboarding.tsx
  (tabs)/                5 tab: home, vocab, grammar, dictionary, profile
  learn/                 Màn học toàn màn hình: flashcards, vocab, quiz, test
src/components/          UI kit (ui.tsx, learn.tsx, Icon.tsx)
src/lib/                 store, srs, session, dictionary, reminders, backup, achievements
src/data/                toeic600.json, grammar.ts
assets/dict.db           Từ điển SQLite (24 MB)
plugins/                 Config plugin (ký APK release)
scripts/                 Build Android/iOS, đặt version, sinh dữ liệu + icon
```

## Dữ liệu

| File | Nguồn | Cập nhật |
|---|---|---|
| `src/data/toeic600.json` | [toeic-600-words-dataset](https://github.com/tranngocminhhieu/toeic-600-words-dataset). Không ghi license, nội dung gốc của TFLAT: **chỉ dùng cá nhân** | `node scripts/convert-toeic600.mjs <csv>` |
| `assets/dict.db` | [english-vietnamese-dictionary](https://github.com/skypediacode/english-vietnamese-dictionary), CC BY-SA 4.0 | `node scripts/build-dict.mjs <db>`, rồi tăng `DICT_DB_NAME` trong `src/lib/dictionary.ts` |
| `src/data/grammar.ts`, `grammar-vi.json` | Tự soạn | Thêm câu vào `questions` hoặc `EXTRA` |
| `src/data/part5-extra.json` | 43 cặp từ dễ nhầm (129 câu) và 120 câu cho 8 chủ điểm ít câu, tự soạn | Sửa `scripts/part5/*.txt` rồi `node scripts/build-part5.mjs` (`--check` để chỉ kiểm tra). Thêm câu ở cuối chủ điểm, đừng chèn giữa: danh sách câu sai lưu theo vị trí |
| `src/data/grammar-lessons.ts` | Bài học lý thuyết tự soạn (bám dàn ý sách ngữ pháp TOEIC Thầy Tuấn, Grammar in Use) | Thêm mục vào `LESSONS[idChủĐiểm]` |
| `src/data/exam-part5.json`, `exam-vocab.json` | Trích từ đề ETS 2026, Bộ đề TOEIC 2026, Ms Hoa TOEIC và "300 câu ngữ pháp TOEIC" – Nguyễn Đức (tài liệu gốc để ở `docs/`, không commit): **chỉ dùng cá nhân** | Sửa `scripts/exam/*.txt`, rồi `node scripts/build-exam.mjs` |
| `src/data/reading.json` | Bài đọc Part 6/7 trích từ cùng các đề trên: **chỉ dùng cá nhân** | Sửa `scripts/reading/*.txt` (định dạng ghi ở đầu `scripts/build-reading.mjs`), rồi `node scripts/build-reading.mjs` |
| `src/data/sentence-sets.json` | Bộ câu ôn tập tự soạn | Sửa `scripts/sentences.txt` rồi `node scripts/build-sentences.mjs` (tự kiểm tra; thêm `--check` để chỉ kiểm tra, `--list` để xem từ chưa có câu), sau đó chạy lại `scripts/gen-audio.mjs` để có giọng đọc |
| `src/data/extra-vocab.json` | Từ hay gặp trong đề mà hai bộ trên chưa có. Chọn theo tần suất trong dữ liệu đề của app, đối chiếu [TOEIC Service List 1.2](https://newgeneralservicelist.com/toeic-service-list) (Browne & Culligan, CC BY-SA 4.0); định nghĩa và ví dụ tự soạn | Sửa `scripts/extra-vocab.txt` rồi `node scripts/build-sentences.mjs` |
| `src/data/listening.json` | Bài nghe Part 2, 3, 4 tự soạn (100 câu, 26 hội thoại, 20 bài nói); chỉ theo cấu trúc đề, không chép đề. | Sửa `scripts/listening/part*.txt` rồi `node scripts/build-listening.mjs` (`--check` để chỉ kiểm tra), sau đó chạy `scripts/gen-listening-audio.mjs` |
| `assets/audio/listening/*.m4a`, `src/data/listening-audio.ts` | Giọng đọc bài nghe, nhiều người nói (Mỹ + Anh), sinh bằng [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0) | `node scripts/gen-listening-audio.mjs <thư-mục-có-kokoro-js>`; chỉ sinh bài thay đổi, tự xoá file thừa |
| `src/data/phrases.json` | Cụm từ + cấu trúc ngữ pháp tự soạn | Sửa `scripts/phrases.txt` rồi `node scripts/build-phrases.mjs`, sau đó chạy lại `scripts/gen-audio.mjs` để có giọng đọc |
| `assets/audio/{us,gb}/*.m4a`, `src/data/audio-index.ts` | Giọng đọc từ vựng + câu ví dụ, và giọng Mỹ cho mọi từ chạm-để-tra trong bài Part 5 / bài đọc / bài học (~6.200 từ), sinh sẵn bằng [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0), giọng `af_heart` (Mỹ) / `bf_emma` (Anh) | Thêm/sửa từ xong chạy `node scripts/gen-audio.mjs <thư-mục-có-kokoro-js>` (cài trước: `npm i kokoro-js` ở thư mục riêng; cần macOS vì dùng `afconvert`). Chỉ sinh file còn thiếu, tự xoá file thừa. **Quên chạy thì từ mới sẽ đọc bằng giọng của máy** |
| `assets/illustrations/*.webp`, `src/data/illustrations.ts` | Hình minh hoạ từ vựng TOEIC, tự vẽ (SVG) | Sửa/thêm cảnh trong `scripts/illustrations/scenes/*.mjs` (hình biểu tượng kiểu cũ ở `scripts/illustrations/*.mjs`), rồi `node scripts/build-illustrations.mjs <thư-mục-có-@resvg/resvg-js>` (cần `cwebp`; thêm `--only từ1,từ2` để chỉ vẽ lại vài từ). Từ chưa có hình vẫn hiện bình thường |
| `assets/images/*` | Tự vẽ (SVG) | `node scripts/make-icons.mjs <thư-mục-có-@resvg/resvg-js>` |

## License

Mã nguồn: [MIT](LICENSE). Dữ liệu từ vựng và từ điển theo license của nguồn gốc ở bảng trên.
