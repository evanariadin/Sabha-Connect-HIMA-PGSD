/* =====================================================================
 * CAKRA SABHA CONNECT 2027 — Contoh konfigurasi Supabase
 *
 * Cara mengaktifkan mode produksi (Supabase):
 *   1. Jalankan supabase/schema.sql di Supabase SQL Editor.
 *   2. Salin file ini menjadi assets/js/config.js (diabaikan oleh Git).
 *   3. Isi SUPABASE_URL dan SUPABASE_ANON_KEY dengan nilai public proyek Anda.
 *   4. Muat ulang halaman. api.js akan otomatis mengganti "Simulasi peran"
 *      dengan login Supabase Auth.
 *
 * Jika config.js tidak ada atau kredensial masih kosong, aplikasi berjalan
 * dalam Mode Lokal (localStorage/IndexedDB) seperti sebelumnya.
 *
 * JANGAN memasukkan service_role key di sini — kode ini dikirim ke browser.
 * ===================================================================== */
window.CSA_CONFIG = window.CSA_CONFIG || {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  SUPABASE_SDK_URL: "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js",
  STORAGE_BUCKET: "csa-files"
};
