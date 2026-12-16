# ECORETURN Web Staff - Final

Workspace khusus Staff: frontend dan backend Staff.

## Instalasi
1. Ekstrak folder proyek ini ke lokasi kerja masing-masing.
2. Salin `backend/.env.example` menjadi `backend/.env` lalu isi kredensial lokal yang sudah dirotasi.
3. Jalankan `composer install` di folder backend.
4. Jalankan `php artisan key:generate` hanya jika APP_KEY belum diisi.
5. Jalankan `php artisan optimize:clear`.
6. Jalankan backend pada port yang tercantum di konfigurasi lokal.
7. Jalankan `npm install` lalu `npm run dev -- --host 0.0.0.0` di folder frontend.

Jangan jalankan `php artisan migrate:fresh` pada database yang berisi data penting.
Jangan menyimpan `.env` berisi kredensial ke Git atau membagikannya.
