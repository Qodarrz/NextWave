# Ujikom Mobile App (APK)

Ini adalah aplikasi mobile untuk proyek Ujikom, dibangun menggunakan **Flutter**.

## Tech Stack

- **Framework**: Flutter
- **Language**: Dart
- **Platform**: Android, iOS (tergantung konfigurasi build environment)

## Prasyarat

- [Flutter SDK](https://flutter.dev/docs/get-started/install) terinstal dan terkonfigurasi di PATH.
- Android Studio / VS Code dengan ekstensi Flutter.
- Emulator Android atau Device fisik yang terhubung.

## Instalasi & Setup

1.  **Masuk ke direktori apk**:
    ```bash
    cd apk
    ```
2.  **Ambil dependencies**:
    ```bash
    flutter pub get
    ```

## Menjalankan Aplikasi

1.  Pastikan emulator berjalan atau device terhubung:
    ```bash
    flutter devices
    ```
2.  **Jalankan aplikasi** di mode debug:
    ```bash
    flutter run
    ```

## Build APK (Production)

Untuk membuat file APK siap instal (Android):

```bash
flutter build apk --release
```

Hasil output biasanya berada di `build/app/outputs/flutter-apk/app-release.apk`.
