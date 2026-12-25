# Sổ Xe

App Android + iOS quản lý xe và chuyến đi. Expo SDK 58, React Native, TypeScript. Dữ liệu lưu trên máy, không cần tài khoản hay mạng.

## Chạy thử

```bash
npm install
npx expo start      # quét mã QR bằng Expo Go
npm test            # kiểm thử phần tính toán
npm run typecheck
```

Expo Go trên Android không hỗ trợ `expo-notifications`, nên muốn thử thông báo cần bản cài thật:

```bash
npx expo run:android                                      # cần Android Studio
npx expo run:ios                                          # cần macOS + Xcode
npx eas-cli build -p android --profile preview            # build trên cloud, cần tài khoản Expo
```

Trước khi phát hành, đổi `com.example.soxe` trong `app.json` thành mã của bạn (không đổi được sau khi lên store).

## APK cài thử

Mỗi lần push lên `main`, GitHub Actions build APK và chạy thử trên máy ảo Android: mở tab **Actions** → lượt chạy mới nhất → **Artifacts** → `so-xe-apk`. APK này ký bằng khoá debug, chỉ để cài thử.

## Cấu trúc

- `src/lib/` – logic thuần: `fuel` (mức tiêu thụ), `calc` (chuyến đi, đường bộ, đỗ xe), `reminders`, `summary`; `store` (lưu trữ), `notifications`
- `src/components/` – giao diện dùng chung
- `src/app/` – mỗi file là một màn hình (Expo Router)
- `tests/` – kiểm thử cho `src/lib`

## Cần cập nhật định kỳ

- `TOLL_RATES` trong `src/lib/calc.ts`: đơn giá cao tốc Nhà nước đầu tư, áp dụng từ 03/2026. Tuyến BOT/VEC có biểu giá riêng, người dùng tự nhập.
- `PRESETS` trong `src/lib/reminders.ts`: chu kỳ bảo dưỡng gợi ý chung, không thay cho sổ tay của xe.
