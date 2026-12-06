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

## Build app thật (Expo Build / EAS)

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
