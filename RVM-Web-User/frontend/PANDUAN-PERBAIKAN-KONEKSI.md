# Panduan koneksi EcoReturn di laptop dan HP

1. Pastikan backend Laravel berjalan di laptop dengan `php artisan serve --host=0.0.0.0 --port=8000`.
2. Jalankan frontend staff dan user dengan `npm install`, lalu `npm run dev -- --host 0.0.0.0`.
3. Buka frontend melalui IP laptop, bukan `localhost`, dari HP yang tersambung ke Wi-Fi yang sama. Frontend sekarang otomatis menggunakan hostname/IP yang sama untuk API port 8000 selama `VITE_API_URL` tidak diisi.
4. Jika laptop menggunakan Windows, izinkan PHP/Laravel pada Windows Defender Firewall untuk jaringan Private. Pastikan port 8000, 5173, dan 5174 dapat diakses.
5. Backend menggunakan CORS yang menerima origin LAN privat. Setelah mengganti `config/cors.php`, jalankan `php artisan optimize:clear`.
6. Akun admin demo dibuat oleh seeder: `admin@demo.io` / `password`. Jalankan `php artisan db:seed` jika akun belum ada. Jangan gunakan akun user biasa untuk login staff.

Jika masih gagal, buka `http://IP-LAPTOP:8000/api` tidak harus menampilkan halaman; yang penting host dapat dijangkau. Untuk memeriksa API login, gunakan DevTools > Network pada browser laptop dan lihat status request `POST /api/auth/login`.
