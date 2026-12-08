// Chỉ áp phần Android của config plugin expo-widgets.
// Plugin gốc luôn thêm target extension + App Group cho iOS khi có ios.bundleIdentifier, dù không có
// widget iOS nào → dễ làm hỏng bản build IPA. Widget iOS chưa làm nên bỏ qua hẳn phần iOS.
// Khi làm widget iOS: thay plugin này bằng "expo-widgets" kèm cấu hình ios.supportedFamilies.
const withAndroidWidgets = require('expo-widgets/plugin/build/android/withAndroidWidgets').default;

module.exports = function withAndroidWidgetsOnly(config, props = {}) {
  return withAndroidWidgets(config, { ...props, widgets: props.widgets ?? [] });
};
