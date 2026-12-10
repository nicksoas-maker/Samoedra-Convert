# AUDIOCONVERT MP3 & MP4

Aplikasi web untuk mengonversi file audio/video yang diunggah pengguna menjadi MP3 atau MP4.

## Menjalankan
1. Pasang Node.js 18+ dan FFmpeg pada server.
2. Ekstrak folder ini.
3. Jalankan `npm install`.
4. Jalankan `npm start`.
5. Buka `http://localhost:3000`.

## Catatan penting
- Ini adalah konverter file unggahan, bukan pengunduh stream YouTube.
- YouTube tidak menyediakan API resmi umum untuk mengunduh file audio/video dari URL. Aplikasi ini sengaja tidak membypass pembatasan atau mekanisme platform.
- Untuk video milik sendiri, gunakan fitur unduh resmi YouTube Studio jika tersedia, lalu unggah file hasilnya ke AudioConvert.
- Batas unggahan default 500 MB. Untuk server publik, tambahkan autentikasi, HTTPS, rate limiting, pembatasan ukuran, dan kebijakan retensi file.
