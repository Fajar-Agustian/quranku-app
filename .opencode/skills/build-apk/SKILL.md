---
name: build-apk
description: Membuat file APK, lewat laptop atau GitHub Actions.
---
- Syarat: Node 22+, font `www/fonts/lpmq.ttf`, data sudah diambil.
- Laptop (Android Studio 2025.2.1+): `npm install && npm run data && npx cap add android && npx cap sync`, lalu `cd android && ./gradlew assembleDebug`.
- Tanpa laptop kuat: unggah proyek ke GitHub, tab Actions, "Buat APK", Run workflow, unduh artifact.
- APK debug hanya untuk uji. Untuk disebarkan: buat keystore rilis, simpan cadangannya, jangan unggah ke GitHub.
