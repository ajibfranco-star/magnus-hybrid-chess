# Magnus Hybrid Chess

Versi sumber aplikasi Android berbasis Capacitor dan Stockfish.

## Fitur
- Pilihan bermain sebagai Putih atau Hitam. Mengubah warna otomatis memulai game baru.
- Papan 8x8 dengan petak berukuran sama.
- Mode Magnus maksimal: Stockfish tanpa pembatasan Elo/Skill, waktu pencarian 2,5 detik per langkah.
- Mode mudah/menengah/sulit untuk latihan.
- Undo, putar papan, promosi bidak, dan status skak/skakmat/remis.

## Build APK
Repositori ini memakai GitHub Actions. Setelah mengunggah isi ZIP ini ke repositori GitHub (mengganti file lama), buka tab **Actions**, pilih **Build Magnus Hybrid Chess APK**, lalu tekan **Run workflow**. Setelah selesai, unduh artifact `Magnus-Hybrid-Chess-debug-apk`.

Catatan: engine dan chess.js dimuat dari CDN, jadi koneksi internet diperlukan saat aplikasi berjalan. Build APK belum dijalankan atau diverifikasi dalam paket ini.
