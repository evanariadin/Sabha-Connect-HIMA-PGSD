/* =====================================================================
 * CAKRA SABHA CONNECT 2027 — Contoh konfigurasi & pemisahan data sensitif
 *
 * Cara mengaktifkan mode produksi (Supabase):
 *   1. Jalankan supabase/schema.sql di Supabase SQL Editor.
 *   2. Salin file ini menjadi assets/js/config.js (diabaikan oleh Git).
 *   3. Isi SUPABASE_URL dan SUPABASE_ANON_KEY dengan nilai public proyek Anda.
 *   4. Ganti nilai FINANCE / CONTACTS di assets/js/config.js (atau simpan
 *      nomor rekening, QRIS, dan foto anggota di storage privat Supabase).
 *   5. Muat ulang halaman. api.js akan otomatis mengganti "Simulasi peran"
 *      dengan login Supabase Auth.
 *
 * Jika config.js tidak ada atau kredensial masih kosong, aplikasi berjalan
 * dalam Mode Lokal (localStorage/IndexedDB) seperti sebelumnya.
 *
 * PENTING:
 *   - JANGAN memasukkan service_role key di sini — kode dikirim ke browser.
 *   - Sebelum repo dipublikasikan, ganti nilai sensitif di bawah ini dengan
 *     placeholder atau muat dari storage privat Supabase (lihat DEPLOY.md).
 *   - Di assets/js/config.js gunakan Object.assign seperti di bawah agar
 *     nilai override menimpa default dari config.example.js.
 * ===================================================================== */
window.CSA_CONFIG = Object.assign({}, window.CSA_CONFIG, {
  // --- Kredensial Public Supabase (kosongkan untuk Mode Lokal) ---
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  SUPABASE_SDK_URL: "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js",
  STORAGE_BUCKET: "csa-files",

  // --- Konfigurasi Keuangan & QRIS (override di config.js / storage privat) ---
  FINANCE: {
    BANK_NAME: "BNI",
    ACCOUNT_NUMBER: "1906304458",
    ACCOUNT_HOLDER: "Ninis Ratna Ningsi",
    QRIS_PATH: "assets/qris/qris.jpg",
    QRIS_HOLDER: "Fadlan qolbi",
    QRIS_DRIVE_URL: "https://drive.google.com/file/d/1tamgW3ZSJFrwMVgg8RCPAaCm7ij3KFUb/view"
  },

  // --- Kontak Pengurus Inti (override di config.js / storage privat) ---
  CONTACTS: {
    CHAIR_NAME: "Abdul Fahrul",
    CHAIR_PHONE: "62812035331608",
    CHAIR_DISPLAY: "0812035331608",
    VICE_NAME: "Nira Saharani",
    VICE_PHONE: "62882005762056",
    VICE_DISPLAY: "0882005762056"
  },

  // --- Konfigurasi Presensi / QR Dinamis ---
  ATTENDANCE: {
    TOKEN_TTL_SECONDS: 300 // Masa berlaku token QR dinamis (30–3600 detik)
  }
});
