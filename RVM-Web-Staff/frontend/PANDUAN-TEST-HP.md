# Panduan pengujian Web RVM melalui HP (jaringan lokal)

## Syarat
- Laptop dan HP terhubung ke Wi-Fi yang sama.
- Gunakan alamat IPv4 laptop (contoh `192.168.1.10`), bukan `localhost` atau `127.0.0.1`.
- Izinkan Node/Vite dan Apache/PHP pada Windows Firewall untuk jaringan Private.
- Untuk uji lokal, akses hanya dari jaringan tepercaya. Jangan membuka port router ke internet.

## Konfigurasi alamat
1. Jalankan `ipconfig` di CMD laptop, catat IPv4 adapter Wi-Fi.
2. Pada `.env` Backend, set:
   - `APP_URL=http://IP_LAPTOP`
   - `FRONTEND_URL=http://IP_LAPTOP:5173`
   - `USER_FRONTEND_URL=http://IP_LAPTOP:5174`
3. Pada `.env` Web User, set `VITE_API_URL=http://IP_LAPTOP:8000`.
4. Pada `.env` Web Staff, set `VITE_API_URL=http://IP_LAPTOP:8000`.
5. Ganti semua `IP_LAPTOP` dengan IPv4 yang sama. Jangan tulis kata `IP_LAPTOP` secara literal.
6. Setelah mengubah `.env`, jalankan `php artisan config:clear` pada Backend dan restart seluruh server Vite/Laravel.

## Jalankan server
- Backend Laravel: `php artisan serve --host=0.0.0.0 --port=8000`
- Web User: `npm run dev -- --host 0.0.0.0 --port 5174`
- Web Staff: `npm run dev -- --host 0.0.0.0 --port 5173`

## Tes dari HP
- Buka `http://IP_LAPTOP:5174` di browser HP. Jika tidak terbuka, cek Wi-Fi dan Windows Firewall.
- QR dari menu Manajemen Mesin harus berisi URL `http://IP_LAPTOP:5174/start?code=...`.
- Scan QR dengan kamera HP. Login; aplikasi menyimpan kode mesin selama proses login dan melanjutkan ke dashboard/setoran.

## Catatan
`localhost` pada HP menunjuk ke HP itu sendiri, bukan laptop. Karena itu QR yang berisi `localhost` hanya dapat dibuka di laptop yang menjalankan server. Untuk akses dari luar jaringan lokal, deploy ke hosting dengan domain dan HTTPS; jangan gunakan port-forwarding router untuk server pengembangan.
