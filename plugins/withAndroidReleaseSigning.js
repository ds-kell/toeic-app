// Config plugin: gắn cấu hình ký bản release vào android/app/build.gradle mỗi lần `expo prebuild`.
//
// Đọc từ Gradle properties (đặt trong ~/.gradle/gradle.properties, truyền -P, hoặc biến môi trường
// ORG_GRADLE_PROJECT_<tên> trên CI):
//   TOEIC_UPLOAD_STORE_FILE      đường dẫn tuyệt đối tới file .jks
//   TOEIC_UPLOAD_STORE_PASSWORD
//   TOEIC_UPLOAD_KEY_ALIAS
//   TOEIC_UPLOAD_KEY_PASSWORD
//   TOEIC_CMAKE_STAGING_DIR      (tuỳ chọn) thư mục build C++ ngắn, ví dụ D:/c (né giới hạn 260 ký tự trên Windows)
//
// Thiếu khoá → bản release ký bằng khoá debug và Gradle in cảnh báo (vẫn cài được, nhưng không cập nhật
// đè lên bản đã ký bằng khoá release).
const { withAppBuildGradle } = require('expo/config-plugins');

const MARK = '// [toeic] release signing';

const SIGNING_CONFIG = `
        ${MARK}
        if (findProperty('TOEIC_UPLOAD_STORE_FILE')) {
            release {
                storeFile file(findProperty('TOEIC_UPLOAD_STORE_FILE'))
                storePassword findProperty('TOEIC_UPLOAD_STORE_PASSWORD')
                keyAlias findProperty('TOEIC_UPLOAD_KEY_ALIAS')
                keyPassword findProperty('TOEIC_UPLOAD_KEY_PASSWORD')
            }
        }`;

const RELEASE_SIGNING = `if (findProperty('TOEIC_UPLOAD_STORE_FILE')) {
                signingConfig signingConfigs.release
            } else {
                logger.warn('[toeic] TOEIC_UPLOAD_STORE_FILE chưa được đặt → bản release đang ký bằng khoá DEBUG')
                signingConfig signingConfigs.debug
            }`;

const CMAKE_STAGING = `
    ${MARK} (cmake)
    if (findProperty('TOEIC_CMAKE_STAGING_DIR')) {
        externalNativeBuild { cmake { buildStagingDirectory = file(findProperty('TOEIC_CMAKE_STAGING_DIR')) } }
    }`;

function apply(gradle) {
  if (gradle.includes(MARK)) return gradle;

  // 1) Thêm signingConfigs.release ngay sau khối debug
  const signingRe = /(signingConfigs\s*\{\s*debug\s*\{[^}]*\})/;
  if (!signingRe.test(gradle)) throw new Error('[withAndroidReleaseSigning] Không tìm thấy signingConfigs.debug trong build.gradle');
  gradle = gradle.replace(signingRe, `$1${SIGNING_CONFIG}`);

  // 2) buildTypes.release dùng khoá release nếu có (neo vào buildTypes để không khớp nhầm signingConfigs.release ở trên)
  const releaseRe = /(buildTypes\s*\{[\s\S]*?\brelease\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/;
  if (!releaseRe.test(gradle)) throw new Error('[withAndroidReleaseSigning] Không tìm thấy buildTypes.release trong build.gradle');
  gradle = gradle.replace(releaseRe, `$1${RELEASE_SIGNING}`);

  // 3) Thư mục build C++ tuỳ chọn
  gradle = gradle.replace(/(\nandroid\s*\{)/, `$1${CMAKE_STAGING}`);
  return gradle;
}

module.exports = function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') throw new Error('[withAndroidReleaseSigning] Chỉ hỗ trợ build.gradle (Groovy)');
    cfg.modResults.contents = apply(cfg.modResults.contents);
    return cfg;
  });
};
