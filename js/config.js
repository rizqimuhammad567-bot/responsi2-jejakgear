/**
 * Konfigurasi Integrasi Google Sheets - JejakGear
 * Kelompok 4 Praktikum SIM A 2026 (Rahmat Hidayat & Muhammad Rizqi)
 *
 * Cara mengaktifkan koneksi live ke Google Sheets:
 * 1. Buka Google Sheets baru, klik Ekstensi > Apps Script.
 * 2. Salin seluruh isi file Code.gs ke editor Apps Script, lalu jalankan fungsi initialSetup().
 * 3. Klik Terapkan > Deployment baru > Aplikasi Web (Akses: Siapa saja).
 * 4. Tempel URL Web App (/exec) pada properti APPS_SCRIPT_URL di bawah ini.
 */
window.JEJAKGEAR_CONFIG = {
  BRAND_NAME: "JejakGear",
  CITY: "Yogyakarta",
  BASECAMP_ADDRESS: "Jl. Kaliurang Km 14,5, Umbulmartani, Ngemplak, Sleman, DI Yogyakarta",
  OPERATING_HOURS: "Setiap hari, 08.00 - 21.00 WIB",
  WHATSAPP_DISPLAY: "0812-2611-0404 (Layanan Simulasi JejakGear)",
  // Tempel URL Web App Google Apps Script (/exec) di sini.
  // Jika masih kosong (""), sistem berjalan dalam Mode Simulasi Lokal (localStorage)
  // agar seluruh alur tetap dapat diuji sebelum Spreadsheet dihubungkan.
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxXno8SuebN3QyKh-G0QsNklN2HNWmkFZkr71TPkP1wpqC7uaQvOlyokFvq-hRadUy5/exec",
  DELIVERY_FEE: 15000,
  MULTI_DAY_DISCOUNT_MIN_DAYS: 3,
  MULTI_DAY_DISCOUNT_RATE: 0.1
};
