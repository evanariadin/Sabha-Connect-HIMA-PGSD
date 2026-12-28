# CAKRA SABHA CONNECT 2027

Platform satu pintu untuk HIMA PGSD Universitas Alma Ata · Kabinet Cakra Sabha 2027.

## Struktur Repository

```text
.
├── index.html              # Markup semantik + referensi CSS/JS/aset
├── assets/
│   ├── css/styles.css      # Seluruh gaya tampilan
│   ├── js/                 # Modul JavaScript berurutan
│   │   ├── 01-core.js
│   │   ├── 02-identity.js
│   │   ├── 03-admin-finance.js
│   │   ├── 04-modules.js
│   │   └── 05-visuals.js
│   ├── wallpaper.jpg
│   ├── gallery/prestasi.jpg
│   ├── logos/              # alma-ata.png, cakra-sabha.png, fitk.png, akreditasi.png, hima-pgsd.png
│   └── qris/qris.jpg
└── README.md
```

## Cara Menjalankan Secara Lokal

1. Pastikan `index.html` dan folder `assets/` berada di folder yang sama.
2. Buka `index.html` dengan browser Chrome (perlu internet untuk memuat foto dari Google Drive).

## Upload ke GitHub Pages

1. Upload `index.html` **dan** folder `assets/` ke branch `main`.
2. Buka **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)**.
3. Simpan; situs akan tersedia di URL GitHub Pages repo ini.

## Catatan Penting

- Data yang diisi hanya tersimpan di browser perangkat tersebut (`localStorage` / `IndexedDB`), belum tersinkron ke server.
- Pilihan peran (Admin dan lainnya) hanya **simulasi**, bukan login atau otorisasi sungguhan.
- Foto divisi, galeri, dan foto anggota masih diambil dari Google Drive; sebagian aset lokal tersedia di folder `assets/` sebagai cadangan.
- Repository publik membuat nama anggota, rekening, dan QRIS dapat dilihat siapa saja. Gunakan repo privat atau terapkan proteksi data sebelum dipakai produksi.

---
Sumber panduan: `BACA-SAYA.txt` di dalam `cakra-sabha-connect-2027.zip`.
