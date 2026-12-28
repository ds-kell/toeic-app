// Learn more https://docs.expo.dev/guides/customizing-metro
const fs = require('fs');
const { getDefaultConfig } = require('expo/metro-config');

// App có hơn 11.000 file âm thanh và hình. Lúc đóng gói, Metro mở tất cả cùng lúc nên vượt giới hạn
// file mở của máy build iOS (EMFILE: too many open files). Cho đọc tối đa 256 file một lúc;
// graceful-fs lo phần đọc bằng stream (tự chờ rồi mở lại khi hết lượt).
require('graceful-fs').gracefulify(fs);
const MAX_OPEN_FILES = 256;
const readFile = fs.promises.readFile;
const waiting = [];
let reading = 0;
fs.promises.readFile = async (...args) => {
  if (reading < MAX_OPEN_FILES) reading++;
  else await new Promise((resolve) => waiting.push(resolve)); // nhận lại lượt của file vừa đọc xong
  try {
    return await readFile.apply(fs.promises, args);
  } finally {
    const next = waiting.shift();
    if (next) next();
    else reading--;
  }
};

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Từ điển offline (assets/dict.db) + SQLite chạy trên web (wasm)
config.resolver.assetExts.push('db', 'wasm');

// Header cho SharedArrayBuffer — chỉ cần khi chạy bản web để thử
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  middleware(req, res, next);
};

module.exports = config;
