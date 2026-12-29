# Checklist Deploy & Keamanan Produksi (`DEPLOY.md`)

Panduan singkat menyiapkan **CAKRA SABHA CONNECT 2027** untuk produksi (Supabase + GitHub Pages) tanpa mengekspos data sensitif di repository publik.

## 1. Kredensial & Backend Supabase

- [ ] Buat proyek Supabase baru.
- [ ] Jalankan seluruh isi [`supabase/schema.sql`](supabase/schema.sql) di **SQL Editor** (aman dijalankan ulang / idempoten).
- [ ] Pastikan tabel `attendance_sessions` dan RPC berikut aktif:
  - `public.csa_issue_attendance_token`
  - `public.csa_verify_attendance_token`
- [ ] Salin `assets/js/config.example.js` → `assets/js/config.js` (sudah diabaikan oleh `.gitignore`).
- [ ] Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` (kunci **anon/public**) di `assets/js/config.js`.
- [ ] **Jangan pernah** menaruh `service_role` key di frontend, `config.js`, atau GitHub Pages.
- [ ] Untuk deploy otomatis GitHub Pages, tambahkan `SUPABASE_URL` dan `SUPABASE_ANON_KEY` pada **Settings → Secrets and variables → Actions** (tab *Variables* atau *Secrets*).
- [ ] Daftarkan akun pengurus, lalu ubah kolom `members.role` di Supabase menjadi `Admin`, `Ketua Umum`, `Sekretaris`, `Bendahara`, atau `Koordinator Divisi`.

## 2. Data Sensitif di Storage Privat & Pemisahan Konfigurasi

- [ ] **Nomor rekening & kontak pengurus**: pindahkan/override blok `FINANCE` dan `CONTACTS` ke `assets/js/config.js` (atau simpan di tabel Supabase dengan RLS).
- [ ] **QRIS resmi**: unggah gambar QRIS ke bucket privat Supabase Storage `csa-files` (mis. `keuangan/qris.jpg`), lalu gunakan signed URL (`CSA_API.signedUrl`) atau akses terbatas pengurus/anggota terautentikasi.
- [ ] **Foto anggota & bukti pembayaran**: unggah ke bucket privat `csa-files` dengan prefix `<user_id>/...` agar sesuai kebijakan RLS `csa_files_insert_own`.
- [ ] Sebelum repository dijadikan **publik**:
  - [ ] Ganti nilai asli di `assets/js/config.example.js` (`ACCOUNT_NUMBER`, `ACCOUNT_HOLDER`, `QRIS_HOLDER`, `CHAIR_PHONE`, `VICE_PHONE`) menjadi placeholder.
  - [ ] Hapus `assets/qris/qris.jpg` dari repo publik jika tidak ingin QRIS dapat diunduh bebas.
  - [ ] Cek riwayat Git (`git log`) — jika data sensitif pernah ter-commit, pertimbangkan repo privat atau bersihkan riwayat Git sebelum publikasi.
  - [ ] Pastikan `.env`, `assets/js/config.js`, dan `*.zip` tidak ikut ter-commit.

## 3. Deploy ke GitHub Pages

- [ ] Push perubahan ke branch `main`.
- [ ] Buka **Settings → Pages → Build and deployment → Source** lalu pilih **GitHub Actions**.
- [ ] Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) hanya menyalin `index.html`, `assets/` (tanpa `assets/js/config.js` lokal), dan `CNAME` (jika ada) ke artefak Pages.
- [ ] Folder `supabase/`, `.env*`, `*.zip`, dan file internal lainnya tidak ikut dipublikasikan.

## 4. Domain Kustom (`CNAME`)

File `CNAME` **belum ditambahkan** pada repo ini karena:
- Tidak ada file `CNAME` atau referensi DNS `cakrasabhaconnect.com` yang terkonfirmasi aktif di kode.
- Menambahkan `CNAME` sebelum DNS diarahkan akan memutus akses sementara URL default GitHub Pages.

Tambahkan file `CNAME` berisi `cakrasabhaconnect.com` **hanya setelah** DNS dikonfigurasi:

- [ ] Buat record `A` apex domain ke IP GitHub Pages:
  - `185.199.108.153`
  - `185.199.109.153`
  - `185.199.110.153`
  - `185.199.111.153`
- [ ] (Opsional) Buat record `CNAME` untuk `www` ke `qolbifadlan.github.io`.
- [ ] Tambahkan file `CNAME` di root repo berisi satu baris nama domain, lalu aktifkan **Enforce HTTPS** di **Settings → Pages**.

## 5. Verifikasi Akhir P2

- [ ] Uji **Form Presensi** dan **QR Dinamis** (token valid, token salah/kedaluwarsa, penolakan duplikat per sesi/user).
- [ ] Uji validasi unggahan file: tolak `.svg`/`.html`/`.js`, file > batas ukuran (gambar 3 MB, dokumen 5 MB, video 10 MB), dan file dengan header biner tidak cocok.
- [ ] Verifikasi favicon (`assets/logos/cakra-sabha.png`) dan meta SEO tampil di tab browser & inspeksi `<head>`.
