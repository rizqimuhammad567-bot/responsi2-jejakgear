/**
 * Halaman 4 (panduan.html) - Formulir Pertanyaan & Konsultasi Gear (Sheet 2)
 * Dengan 03 Morph Submit Button (Idle -> Loading -> Success Checkmark)
 */
(function () {
  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form || !window.JejakStore) return;

    const submitBtn = document.getElementById("contactSubmitBtn");
    const errorBox = document.getElementById("contactErrorSummary");
    const statusBox = document.getElementById("contactStatusBox");

    function setErr(id, msg) {
      const input = document.getElementById(id);
      const err = document.getElementById(id + "Error");
      if (!input || !err) return;
      if (msg) {
        input.setAttribute("aria-invalid", "true");
        err.textContent = msg;
        err.hidden = false;
      } else {
        input.removeAttribute("aria-invalid");
        err.textContent = "";
        err.hidden = true;
      }
    }

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const nama = (document.getElementById("kontakNama").value || "").trim();
      const kontak = (document.getElementById("kontakWa").value || "").trim();
      const topik = (document.getElementById("kontakTopik").value || "").trim();
      const pesan = (document.getElementById("kontakPesan").value || "").trim();

      setErr("kontakNama", "");
      setErr("kontakWa", "");
      setErr("kontakPesan", "");

      const errs = [];
      if (nama.length < 2) {
        setErr("kontakNama", "Masukkan nama pengirim.");
        errs.push("kontakNama");
      }
      if (kontak.length < 8) {
        setErr("kontakWa", "Masukkan nomor WhatsApp atau alamat email yang aktif.");
        errs.push("kontakWa");
      }
      if (pesan.length < 10) {
        setErr("kontakPesan", "Tulis pertanyaan minimal 10 karakter agar mudah dijawab.");
        errs.push("kontakPesan");
      }

      if (errs.length > 0) {
        if (errorBox) {
          errorBox.hidden = false;
          errorBox.textContent = "Lengkapi semua kolom wajib sebelum mengirim pertanyaan.";
        }
        if (window.JejakMotion && submitBtn) {
          window.JejakMotion.setButtonMorph(submitBtn, "error", "Kirim Pertanyaan");
        }
        document.getElementById(errs[0]).focus();
        return;
      }

      if (errorBox) errorBox.hidden = true;

      if (window.JejakMotion) {
        window.JejakMotion.setButtonMorph(submitBtn, "loading", "Mengirim pertanyaan...");
      } else if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Mengirim pertanyaan...";
      }

      if (statusBox) {
        statusBox.hidden = false;
        statusBox.className = "alert-jg alert-jg-warn mt-3";
        statusBox.textContent = "Sedang mengirim pertanyaan...";
      }

      const cfg = window.JejakStore.getConfig();
      const scriptUrl = (cfg.APPS_SCRIPT_URL || "").trim();

      try {
        let live = false;
        if (scriptUrl) {
          const fd = new FormData();
          fd.append("form_type", "pertanyaan_kontak");
          fd.append("nama_pengirim", nama);
          fd.append("kontak_whatsapp", kontak);
          fd.append("topik", topik);
          fd.append("pesan", pesan);
          const resp = await fetch(scriptUrl, { method: "POST", body: fd });
          if (!resp.ok) throw new Error("Kode respons " + resp.status);
          live = true;
        } else {
          await new Promise(function (resolve) {
            setTimeout(resolve, 500);
          });
        }

        if (window.JejakMotion) {
          window.JejakMotion.setButtonMorph(submitBtn, "success", "Pertanyaan Terkirim");
        }

        if (statusBox) {
          statusBox.className = "alert-jg alert-jg-ok mt-3";
          statusBox.textContent = live
            ? "Pertanyaan berhasil terkirim ke Google Sheets (Pertanyaan_Kontak)."
            : "Pertanyaan tercatat dalam Mode Simulasi Lokal. Hubungkan URL Apps Script di js/config.js untuk menyimpan ke Google Sheets.";
        }
        form.reset();

        setTimeout(function () {
          if (window.JejakMotion) {
            window.JejakMotion.setButtonMorph(submitBtn, "idle", "Kirim Pertanyaan");
          } else if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Kirim Pertanyaan";
          }
        }, 1500);
      } catch (err) {
        if (statusBox) {
          statusBox.className = "alert-jg alert-jg-err mt-3";
          statusBox.textContent =
            "Gagal mengirim pertanyaan (" + err.message + "). Silakan coba kembali.";
        }
        if (window.JejakMotion) {
          window.JejakMotion.setButtonMorph(submitBtn, "error", "Coba Kirim Ulang");
        } else if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Coba Kirim Ulang";
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", initContactForm);
})();
