# JejakGear - Sistem Informasi Penyewaan Alat Camping Yogyakarta

Proyek **Responsi 2 Praktikum Sistem Informasi Manajemen (SIM) Kelas A 2026**  
**Kelompok 4:** Rahmat Hidayat & Muhammad Rizqi (`25611044`)  
**Dosen Pengampu:** Ghiffari Ahnaf Danarwindu, M.Sc.

---

## Ringkasan Sistem
JejakGear adalah website multi-halaman berbasis **Bootstrap 5 + HTML5 + CSS3 + Vanilla JavaScript** yang terhubung ke **Google Sheets (via Google Apps Script)** dan siap di-deploy ke **GitHub Pages**.

### 4 Halaman Utama (Memenuhi Syarat Minimal 3 Halaman)
1. **`index.html` (Beranda & Showcase Editorial):** Etalase interaktif 5 perlengkapan utama dengan tipografi display monumental dan perpindahan warna latar per item, standar operasional sewa, kisi 6 perlengkapan inti, serta 2 paket rekomendasi siap muat.
2. **`katalog.html` (Katalog Perlengkapan):** Daftar 8 alat camping dengan pencarian real-time, filter kategori, pengurutan (tarif/bobot), stok, serta sinkronisasi keranjang lintas halaman via `localStorage`.
3. **`booking.html` (Perakit Paket Interaktif & Form Booking):** Meja Perakit Gear interaktif untuk menyusun kombinasi alat dan jumlah unit, melihat indikator kelengkapan pendakian (Shelter, Tidur, Masak, Penerangan), estimasi berat total (kg), kalkulasi biaya otomatis (`tarif × unit × durasi` + diskon otomatis 10% untuk sewa >= 3 hari + opsi antar), serta formulir pemesanan ke Google Sheets (`Pesanan_Sewa`).
4. **`panduan.html` (Panduan, Ketentuan & Konsultasi):** Aturan sewa, jaminan, FAQ khusus pendakian, info basecamp, dan formulir konsultasi gear ke Google Sheets (`Pertanyaan_Kontak`).

---

## Cara Menghubungkan Google Sheets (Live Database)
1. Buat Google Spreadsheet baru (contoh nama: `Database JejakGear Responsi 2`).
2. Buka menu **Ekstensi > Apps Script**, hapus isi default, lalu tempel seluruh isi file `Code.gs`.
3. Pilih fungsi **`initialSetup`** di toolbar atas lalu klik **Jalankan** (berikan izin akses Google). Dua sheet otomatis terbuat: `Pesanan_Sewa` dan `Pertanyaan_Kontak`.
4. Klik **Terapkan > Deployment baru**, pilih jenis **Aplikasi Web**:
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja**
5. Salin **URL Aplikasi Web** (berakhiran `/exec`) lalu tempel ke file `js/config.js` pada properti `APPS_SCRIPT_URL`.
6. Lengkapi pula `BASECAMP_ADDRESS` dan `WHATSAPP_DISPLAY` di `js/config.js` setelah disepakati bersama tim.

## Cara Deploy ke GitHub Pages
1. Buat repositori publik baru di GitHub (misal `responsi2-jejakgear`).
2. Push seluruh isi folder `jejakgear/` ke branch `main`.
3. Buka **Settings > Pages > Source: Deploy from a branch (`main` / `/(root)`) > Save**.
