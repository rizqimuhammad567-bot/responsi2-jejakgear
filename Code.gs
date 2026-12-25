/**
 * Google Apps Script - Database Penyewaan Alat Camping JejakGear
 * Kelompok 4 Praktikum SIM A 2026 (Rahmat Hidayat & Muhammad Rizqi)
 *
 * Menangani 2 formulir ke 2 sheet terpisah dalam 1 Google Spreadsheet:
 * 1. Sheet "Pesanan_Sewa"       -> dari halaman booking.html (Perakit Paket & Booking)
 * 2. Sheet "Pertanyaan_Kontak"  -> dari halaman panduan.html (Form Pertanyaan)
 *
 * Cara Setup:
 * 1. Buat Google Spreadsheet baru (misal: "Database JejakGear Responsi 2").
 * 2. Klik Ekstensi > Apps Script, tempel seluruh skrip ini ke Code.gs.
 * 3. Pilih fungsi "initialSetup" lalu klik Jalankan (izinkan akses).
 * 4. Klik Terapkan > Deployment baru > Aplikasi Web:
 *    - Jalankan sebagai: Saya
 *    - Yang memiliki akses: Siapa saja
 * 5. Salin URL Web App (/exec) lalu tempel ke js/config.js (APPS_SCRIPT_URL).
 */

var SHEET_PESANAN = "Pesanan_Sewa";
var SHEET_KONTAK = "Pertanyaan_Kontak";
var scriptProp = PropertiesService.getScriptProperties();

function initialSetup() {
  var doc = SpreadsheetApp.getActiveSpreadsheet();
  scriptProp.setProperty("key", doc.getId());

  var sheetPesanan = doc.getSheetByName(SHEET_PESANAN);
  if (!sheetPesanan) {
    sheetPesanan = doc.insertSheet(SHEET_PESANAN);
  }
  if (sheetPesanan.getLastRow() === 0) {
    var headersPesanan = [
      "timestamp",
      "kode_booking",
      "nama_penyewa",
      "nomor_whatsapp",
      "jenis_jaminan",
      "tanggal_ambil",
      "tanggal_kembali",
      "durasi_hari",
      "metode_ambil",
      "rincian_alat",
      "total_unit",
      "total_berat_kg",
      "subtotal_sewa",
      "diskon_durasi",
      "biaya_antar",
      "total_bayar",
      "catatan"
    ];
    sheetPesanan.appendRow(headersPesanan);
    sheetPesanan.getRange(1, 1, 1, headersPesanan.length).setFontWeight("bold");
    sheetPesanan.setFrozenRows(1);
  }

  var sheetKontak = doc.getSheetByName(SHEET_KONTAK);
  if (!sheetKontak) {
    sheetKontak = doc.insertSheet(SHEET_KONTAK);
  }
  if (sheetKontak.getLastRow() === 0) {
    var headersKontak = [
      "timestamp",
      "nama_pengirim",
      "kontak_whatsapp",
      "topik",
      "pesan"
    ];
    sheetKontak.appendRow(headersKontak);
    sheetKontak.getRange(1, 1, 1, headersKontak.length).setFontWeight("bold");
    sheetKontak.setFrozenRows(1);
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var docId = scriptProp.getProperty("key");
    var doc = docId
      ? SpreadsheetApp.openById(docId)
      : SpreadsheetApp.getActiveSpreadsheet();

    var params = (e && e.parameter) ? e.parameter : {};
    var formType = params.form_type || "pesanan_sewa";
    var targetSheetName =
      formType === "pertanyaan_kontak" ? SHEET_KONTAK : SHEET_PESANAN;

    var sheet = doc.getSheetByName(targetSheetName);
    if (!sheet) {
      initialSetup();
      sheet = doc.getSheetByName(targetSheetName);
    }

    var headers = sheet
      .getRange(1, 1, 1, sheet.getLastColumn())
      .getValues()[0];
    var nextRow = sheet.getLastRow() + 1;

    var newRow = headers.map(function (header) {
      if (header === "timestamp") {
        return new Date();
      }
      return params[header] !== undefined ? params[header] : "";
    });

    sheet.getRange(nextRow, 1, 1, newRow.length).setValues([newRow]);

    return ContentService.createTextOutput(
      JSON.stringify({
        result: "success",
        sheet: targetSheetName,
        row: nextRow
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({
        result: "error",
        error: err.toString()
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({
      status: "ok",
      service: "JejakGear Google Sheets Endpoint"
    })
  ).setMimeType(ContentService.MimeType.JSON);
}
