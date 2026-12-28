# CAKRA SABHA CONNECT 2027

Platform satu pintu untuk HIMA PGSD Universitas Alma Ata · Kabinet Cakra Sabha 2027.

## Struktur Repository

```text
.
├── index.html              # Markup semantik + referensi CSS/JS/aset
├── assets/
│   ├── css/styles.css      # Seluruh gaya tampilan
│   ├── js/                 # Modul JavaScript berurutan
│   │   ├── config.example.js # Contoh konfigurasi Supabase (public)
│   │   ├── config.js         # (tidak di-commit) kredensial public proyek Anda
│   │   ├── api.js            # Abstraksi data dua mode: lokal / Supabase
│   │   ├── 01-core.js
│   │   ├── 02-identity.js
│   │   ├── 03-admin-finance.js
│   │   ├── 04-modules.js
│   │   └── 05-visuals.js
│   ├── wallpaper.jpg
│   ├── gallery/prestasi.jpg
│   ├── logos/              # alma-ata.png, cakra-sabha.png, fitk.png, akreditasi.png, hima-pgsd.png
│   └── qris/qris.jpg
├── supabase/schema.sql     # 9 tabel + RLS + trigger audit + storage privat
├── .env.example            # Contoh variabel lingkungan
└── README.md
```

## Cara Menjalankan Secara Lokal (Mode Lokal)

1. Pastikan `index.html` dan folder `assets/` berada di folder yang sama.
2. Buka `index.html` dengan browser Chrome (perlu internet untuk memuat foto dari Google Drive).
3. Tanpa `assets/js/config.js`, aplikasi memakai `localStorage` / `IndexedDB` dan dropdown **Simulasi peran** seperti biasa.

## Mengaktifkan Mode Supabase

1. Buat proyek di Supabase, lalu jalankan seluruh isi `supabase/schema.sql` di **SQL Editor**.
2. Salin `.env.example` → `.env` (untuk tooling) dan `assets/js/config.example.js` → `assets/js/config.js`.
3. Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` (anon/public key) di `assets/js/config.js`. **Jangan** memasukkan `service_role` key di frontend; `config.js` dan `.env` diabaikan Git.
4. Muat ulang halaman. `api.js` otomatis memuat Supabase JS SDK, mengganti **Simulasi peran** dengan login Supabase Auth, menyinkronkan data ke 9 tabel, dan menerapkan peran dari tabel `members` lewat RLS.
5. Berikan peran pada anggota dengan mengubah kolom `members.role` (Admin / Ketua Umum / Sekretaris / Bendahara / Anggota). Hak tulis diatur sepenuhnya oleh RLS di `supabase/schema.sql`.

## Upload ke GitHub Pages

1. Upload `index.html` **dan** folder `assets/` ke branch `main`.
2. Buka **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)**.
3. Simpan; situs akan tersedia di URL GitHub Pages repo ini.

## Catatan Penting

- Mode Lokal: data hanya tersimpan di browser perangkat tersebut (`localStorage` / `IndexedDB`) dan pilihan peran hanya **simulasi**.
- Mode Supabase: autentikasi & otorisasi sungguhan via Supabase Auth + RLS; kunci `anon` aman di frontend, sedangkan perlindungan data bergantung pada kebijakan RLS.
- Kunci yang belum dipetakan ke 9 tabel (mis. `pro`, `agenda`, `ann`, `events`) tetap tersimpan lokal sebagai cache prototipe sampai migrasi skema lanjutan.
- Foto divisi, galeri, dan foto anggota masih diambil dari Google Drive; sebagian aset lokal tersedia di folder `assets/` sebagai cadangan.
- Repository publik membuat nama anggota, rekening, dan QRIS dapat dilihat siapa saja. Gunakan repo privat atau terapkan proteksi data sebelum dipakai produksi.

---
Sumber panduan: `BACA-SAYA.txt` di dalam `cakra-sabha-connect-2027.zip`.
