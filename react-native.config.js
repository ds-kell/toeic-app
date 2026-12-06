// react-native-gesture-handler bị npm tự cài kèm expo-router (peer tuỳ chọn), nhưng app không dùng
// (chỉ JSStack/Drawer của expo-router cần nó, app dùng Stack native). Bỏ phần native của nó để:
// - app nhẹ hơn
// - tránh lỗi đường dẫn quá dài (>260 ký tự) khi build Android trên Windows
module.exports = {
  dependencies: {
    'react-native-gesture-handler': {
      platforms: { android: null, ios: null },
    },
  },
};
