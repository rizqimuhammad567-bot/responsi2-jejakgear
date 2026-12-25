/**
 * Halaman 3 (booking.html) - Perakit Paket Camping Interaktif (Referensi Video 1)
 * Dengan 02 Spring Drop-In, 03 Morph Submit Button, 05 FLIP Camp Tray,
 * 06 Rolling Numbers (Rp & kg), & 07 Exit Animation (150ms)
 */
(function () {
  let deltaTimer = null;

  function initBookingPage() {
    const pickerGrid = document.getElementById("builderPickerGrid");
    if (!pickerGrid || !window.JejakStore) return;

    const trayItemsEl = document.getElementById("campTrayItems");
    const trayWeightEl = document.getElementById("trayWeightReadout");
    const liveDailyEl = document.getElementById("builderLiveTotal");
    const liveDeltaEl = document.getElementById("builderDeltaToast");
    const presetRowEl = document.getElementById("builderPresetRow");

    const daysValEl = document.getElementById("durationDaysVal");
    const daysDecBtn = document.getElementById("durationDecBtn");
    const daysIncBtn = document.getElementById("durationIncBtn");
    const daysDiscountHint = document.getElementById("durationDiscountHint");

    const cartListEl = document.getElementById("checkoutCartList");
    const cartEmptyEl = document.getElementById("checkoutCartEmpty");
    const costSubtotalEl = document.getElementById("costSubtotal");
    const costDiscountRow = document.getElementById("costDiscountRow");
    const costDiscountEl = document.getElementById("costDiscount");
    const costDeliveryRow = document.getElementById("costDeliveryRow");
    const costDeliveryEl = document.getElementById("costDelivery");
    const costTotalEl = document.getElementById("costTotal");

    const form = document.getElementById("bookingForm");
    const pickupDateInput = document.getElementById("tanggalAmbil");
    const returnDateDisplay = document.getElementById("tanggalKembaliDisplay");
    const deliverySelect = document.getElementById("metodeAmbil");
    const submitBtn = document.getElementById("bookingSubmitBtn");
    const errorSummaryEl = document.getElementById("bookingErrorSummary");
    const statusBannerEl = document.getElementById("bookingStatusBanner");
    const receiptCardEl = document.getElementById("bookingReceiptCard");
    const receiptContentEl = document.getElementById("bookingReceiptContent");
    const copyReceiptBtn = document.getElementById("copyReceiptBtn");
    const newOrderBtn = document.getElementById("newOrderBtn");
    const modeNoticeEl = document.getElementById("sheetsConnectionNotice");

    let lastReceiptPlainText = "";

    const cfg = window.JejakStore.getConfig();
    if (modeNoticeEl) {
      if (cfg.APPS_SCRIPT_URL && cfg.APPS_SCRIPT_URL.trim() !== "") {
        modeNoticeEl.className = "alert-jg alert-jg-ok mb-3";
        modeNoticeEl.innerHTML =
          "<strong>Koneksi Google Sheets aktif:</strong> Data pemesanan akan langsung tercatat di sheet <code>Pesanan_Sewa</code>.";
      } else {
        modeNoticeEl.className = "alert-jg alert-jg-warn mb-3";
        modeNoticeEl.innerHTML =
          "<strong>Mode Simulasi Lokal:</strong> URL Google Apps Script di <code>js/config.js</code> belum diisi. Pesanan tetap dihitung dan dicetak sebagai nota simulasi di browser sampai Spreadsheet kelompok dihubungkan.";
      }
    }

    if (pickupDateInput) {
      const today = window.JejakStore.getTodayIsoDate();
      pickupDateInput.min = today;
      if (!pickupDateInput.value) {
        pickupDateInput.value = window.JejakStore.addDaysToIsoDate(today, 1);
      }
    }

    const params = new URLSearchParams(window.location.search);
    const addParam = params.get("add");
    const presetParam = params.get("preset");
    if (presetParam) {
      window.JejakStore.applyPreset(presetParam);
    } else if (addParam && window.JejakStore.getItemById(addParam)) {
      const curState = window.JejakStore.loadState();
      if (!curState.items[addParam]) {
        window.JejakStore.addItem(addParam, 1);
      }
    }

    function showDelta(amountPerDay, isAdding) {
      if (!liveDeltaEl) return;
      const prefix = isAdding ? "+" : "-";
      liveDeltaEl.textContent =
        prefix + window.JejakStore.formatRupiah(Math.abs(amountPerDay)) + "/hari";
      liveDeltaEl.classList.add("is-visible");
      if (deltaTimer) clearTimeout(deltaTimer);
      deltaTimer = setTimeout(function () {
        liveDeltaEl.classList.remove("is-visible");
      }, 1400);
    }

    function updateReturnDate() {
      if (!pickupDateInput || !returnDateDisplay) return;
      const state = window.JejakStore.loadState();
      const backIso = window.JejakStore.addDaysToIsoDate(
        pickupDateInput.value,
        state.days
      );
      returnDateDisplay.value = backIso || "";
    }

    function syncPresetPill() {
      if (!presetRowEl || !window.JejakMotion) return;
      const activeBtn = presetRowEl.querySelector(".preset-btn.is-active");
      const existingPill = presetRowEl.querySelector(".sliding-pill-bg");
      if (activeBtn) {
        window.JejakMotion.syncSlidingIndicator(presetRowEl, activeBtn);
        if (existingPill) existingPill.style.opacity = "1";
      } else if (existingPill) {
        existingPill.style.opacity = "0";
      }
    }

    function renderPresets(state) {
      if (!presetRowEl) return;
      const presets = window.JejakStore.getPresets();
      let html =
        '<button type="button" class="preset-btn" data-preset="clear">Kosongkan</button>';
      presets.forEach(function (p) {
        const isActive = state.activePreset === p.id;
        html +=
          '<button type="button" class="preset-btn ' +
          (isActive ? "is-active" : "") +
          '" data-preset="' +
          p.id +
          '">' +
          p.name +
          "</button>";
      });
      presetRowEl.innerHTML = html;

      presetRowEl.querySelectorAll("[data-preset]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-preset");
          if (id === "clear") {
            window.JejakStore.clearCart();
          } else {
            window.JejakStore.applyPreset(id);
          }
          renderAll(true);
        });
      });

      requestAnimationFrame(syncPresetPill);
    }

    function renderCampTray(summary, animateLayout) {
      if (!trayItemsEl) return;

      // 05 / FLIP: catat posisi token sebelum diubah
      const prevRects =
        animateLayout && window.JejakMotion
          ? window.JejakMotion.captureRects(trayItemsEl, "[data-tray-id]", "data-tray-id")
          : null;

      if (summary.lineItems.length === 0) {
        trayItemsEl.innerHTML =
          '<div class="tray-empty-msg">' +
          "<strong>Belum ada alat di dalam paketmu</strong>" +
          "<span>Pilih perlengkapan di bawah atau muat salah satu paket cepat di atas untuk mulai menghitung biaya.</span>" +
          "</div>";
      } else {
        trayItemsEl.innerHTML = summary.lineItems
          .map(function (entry) {
            return (
              '<div class="tray-gear-token" data-tray-id="' +
              entry.item.id +
              '">' +
              '<span class="tray-gear-qty tabular-nums">' +
              entry.qty +
              "x</span>" +
              '<img src="' +
              entry.item.image +
              '" width="76" height="76" alt="' +
              entry.item.name +
              '">' +
              '<span class="tray-gear-name">' +
              entry.item.shortName +
              "</span>" +
              "</div>"
            );
          })
          .join("");

        // Mainkan FLIP untuk item lama + Spring Drop-in untuk item baru
        if (animateLayout && window.JejakMotion) {
          if (prevRects && prevRects.size > 0) {
            window.JejakMotion.playFlip(trayItemsEl, "[data-tray-id]", "data-tray-id", prevRects, {
              duration: 240,
              springNew: true
            });
          } else {
            // Dari kosong ke terisi (misal klik preset): spring stagger ringan ~35ms
            const tokens = trayItemsEl.querySelectorAll("[data-tray-id]");
            tokens.forEach(function (tok, idx) {
              setTimeout(function () {
                window.JejakMotion.springAnimate(
                  tok,
                  { y: -16, scale: 0.9, opacity: 0.15 },
                  { y: 0, scale: 1, opacity: 1 },
                  { stiffness: 350, damping: 23 }
                );
              }, Math.min(idx, 5) * 35);
            });
          }
        }
      }

      // 06 / Rolling Numbers pada berat total (kg)
      if (trayWeightEl) {
        if (window.JejakMotion && animateLayout) {
          window.JejakMotion.rollNumber(
            trayWeightEl,
            summary.totalWeightKg,
            function (v) {
              return summary.totalUnits + " unit · Estimasi berat " + v.toFixed(2) + " kg";
            },
            240
          );
        } else {
          trayWeightEl.setAttribute("data-num-val", String(summary.totalWeightKg));
          trayWeightEl.textContent =
            summary.totalUnits + " unit · Estimasi berat " + summary.totalWeightKg.toFixed(2) + " kg";
        }
      }

      const pillarMap = {
        shelter: "pillarShelter",
        sleep: "pillarSleep",
        cook: "pillarCook",
        light: "pillarLight"
      };
      Object.keys(pillarMap).forEach(function (key) {
        const el = document.getElementById(pillarMap[key]);
        if (!el) return;
        const wasReady = el.getAttribute("data-ready") === "true";
        const ready = Boolean(summary.pillars[key]);
        el.classList.toggle("is-ready", ready);
        el.setAttribute("data-ready", ready ? "true" : "false");
        if (!wasReady && ready && window.JejakMotion) {
          window.JejakMotion.pulseBadge(el);
        }
      });

      // 06 / Rolling Numbers pada bar oranye utama
      if (liveDailyEl) {
        if (window.JejakMotion && animateLayout) {
          window.JejakMotion.rollNumber(
            liveDailyEl,
            summary.totalBayar,
            function (v) {
              return window.JejakStore.formatRupiah(Math.round(v / 100) * 100);
            },
            280
          );
        } else {
          liveDailyEl.setAttribute("data-num-val", String(summary.totalBayar));
          liveDailyEl.textContent = window.JejakStore.formatRupiah(summary.totalBayar);
        }
      }
    }

    function removeItemWithExit(itemId) {
      const token = trayItemsEl ? trayItemsEl.querySelector('[data-tray-id="' + itemId + '"]') : null;
      const lineRow = cartListEl ? cartListEl.querySelector('[data-cart-row="' + itemId + '"]') : null;
      const reduced = window.JejakMotion && window.JejakMotion.isReducedMotion();

      if (reduced || (!token && !lineRow)) {
        window.JejakStore.setItemQty(itemId, 0);
        renderAll(true);
        return;
      }

      // 07 / Exit animation (150ms lebih cepat dari masuk) sebelum dihapus dari state
      const exitFrames = [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: "scale(0.88)" }
      ];
      if (token && token.animate) {
        token.animate(exitFrames, { duration: 150, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" });
      }
      if (lineRow && lineRow.animate) {
        lineRow.animate(
          [
            { opacity: 1, transform: "translateX(0)" },
            { opacity: 0, transform: "translateX(14px)" }
          ],
          { duration: 150, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" }
        );
      }

      setTimeout(function () {
        window.JejakStore.setItemQty(itemId, 0);
        renderAll(true);
      }, 150);
    }

    function renderPickerGrid(state) {
      const catalog = window.JejakStore.getCatalog();
      pickerGrid.innerHTML = catalog
        .map(function (item) {
          const qty = state.items[item.id] || 0;
          const isSelected = qty > 0;
          return (
            '<div class="picker-tile ' +
            (isSelected ? "is-selected" : "") +
            '" data-picker-tile="' +
            item.id +
            '">' +
            '<button type="button" class="picker-main-btn" data-toggle-item="' +
            item.id +
            '" aria-pressed="' +
            (isSelected ? "true" : "false") +
            '">' +
            '<img src="' +
            item.image +
            '" width="56" height="56" alt="">' +
            '<span class="picker-name">' +
            item.shortName +
            "</span>" +
            '<span class="picker-price tabular-nums">' +
            window.JejakStore.formatRupiah(item.pricePerDay) +
            "/hr</span>" +
            "</button>" +
            '<div class="picker-stepper">' +
            '<button type="button" class="picker-step-btn" data-step-dec="' +
            item.id +
            '" aria-label="Kurangi ' +
            item.name +
            '"' +
            (qty === 0 ? " disabled" : "") +
            ">-</button>" +
            '<span class="picker-qty-badge tabular-nums">' +
            qty +
            "</span>" +
            '<button type="button" class="picker-step-btn" data-step-inc="' +
            item.id +
            '" aria-label="Tambah ' +
            item.name +
            '"' +
            (qty >= item.stock ? " disabled" : "") +
            ">+</button>" +
            "</div>" +
            "</div>"
          );
        })
        .join("");

      pickerGrid.querySelectorAll("[data-toggle-item]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-toggle-item");
          const item = window.JejakStore.getItemById(id);
          const curQty = window.JejakStore.loadState().items[id] || 0;
          if (curQty === 0) {
            window.JejakStore.setItemQty(id, 1);
            if (item) showDelta(item.pricePerDay, true);
            renderAll(true);
          } else {
            if (item) showDelta(item.pricePerDay * curQty, false);
            removeItemWithExit(id);
          }
        });
      });
    }

    function syncPickerTileInPlace(itemId, state) {
      const item = window.JejakStore.getItemById(itemId);
      const tile = pickerGrid.querySelector('[data-picker-tile="' + itemId + '"]');
      if (!item || !tile) return;
      const qty = state.items[itemId] || 0;
      tile.classList.toggle("is-selected", qty > 0);
      const toggleBtn = tile.querySelector("[data-toggle-item]");
      const decBtn = tile.querySelector("[data-step-dec]");
      const incBtn = tile.querySelector("[data-step-inc]");
      const badge = tile.querySelector(".picker-qty-badge");
      if (toggleBtn) toggleBtn.setAttribute("aria-pressed", qty > 0 ? "true" : "false");
      if (decBtn) decBtn.disabled = qty === 0;
      if (incBtn) incBtn.disabled = qty >= item.stock;
      if (badge) badge.textContent = String(qty);
    }

    // Press-and-hold auto-repeat untuk tombol - / + di Meja Perakit Gear
    if (window.JejakMotion && window.JejakMotion.bindHoldRepeat) {
      window.JejakMotion.bindHoldRepeat(pickerGrid, "[data-step-inc], [data-step-dec]", function (key, isRepeat) {
        const item = window.JejakStore.getItemById(key.id);
        if (!item) return false;
        const curQty = window.JejakStore.loadState().items[key.id] || 0;

        if (key.action === "inc") {
          if (curQty >= item.stock) return false;
          const nextState = window.JejakStore.addItem(key.id, 1);
          showDelta(item.pricePerDay, true);
          syncPickerTileInPlace(key.id, nextState);
          const delivery = deliverySelect ? deliverySelect.value : "";
          const summary = window.JejakStore.computeSummary(nextState, delivery);
          renderPresets(nextState);
          renderCampTray(summary, !isRepeat);
          renderCheckoutSummary(summary, !isRepeat);
          return (nextState.items[key.id] || 0) < item.stock;
        } else {
          if (curQty <= 0) return false;
          showDelta(item.pricePerDay, false);
          if (curQty === 1 && !isRepeat) {
            removeItemWithExit(key.id);
            return false;
          }
          const nextState = window.JejakStore.addItem(key.id, -1);
          syncPickerTileInPlace(key.id, nextState);
          const delivery = deliverySelect ? deliverySelect.value : "";
          const summary = window.JejakStore.computeSummary(nextState, delivery);
          renderPresets(nextState);
          renderCampTray(summary, false);
          renderCheckoutSummary(summary, false);
          return (nextState.items[key.id] || 0) > 0;
        }
      });
    }

    function renderCheckoutSummary(summary, animateNumbers) {
      if (daysValEl) daysValEl.textContent = summary.days + " hari";
      if (daysDecBtn) daysDecBtn.disabled = summary.days <= 1;
      if (daysIncBtn) daysIncBtn.disabled = summary.days >= 7;

      if (daysDiscountHint) {
        if (summary.days >= cfg.MULTI_DAY_DISCOUNT_MIN_DAYS) {
          daysDiscountHint.textContent =
            "Diskon durasi 10% aktif untuk sewa 3 hari atau lebih.";
          daysDiscountHint.style.color = "#6EE7B7";
        } else {
          daysDiscountHint.textContent =
            "Sewa minimal 3 hari otomatis mendapat diskon 10%.";
          daysDiscountHint.style.color = "#C2C9C3";
        }
      }

      if (summary.lineItems.length === 0) {
        if (cartEmptyEl) cartEmptyEl.hidden = false;
        if (cartListEl) cartListEl.innerHTML = "";
      } else {
        if (cartEmptyEl) cartEmptyEl.hidden = true;
        if (cartListEl) {
          cartListEl.innerHTML = summary.lineItems
            .map(function (entry) {
              return (
                '<div class="checkout-cart-row" data-cart-row="' +
                entry.item.id +
                '">' +
                '<img src="' +
                entry.item.image +
                '" width="44" height="44" alt="">' +
                "<div>" +
                '<div class="fw-bold">' +
                entry.item.name +
                "</div>" +
                '<div class="small tabular-nums" style="color:#3E4A43;">' +
                entry.qty +
                " unit x " +
                window.JejakStore.formatRupiah(entry.item.pricePerDay) +
                " x " +
                summary.days +
                " hari</div>" +
                "</div>" +
                '<div class="text-end">' +
                '<div class="fw-bold tabular-nums">' +
                window.JejakStore.formatRupiah(entry.lineSubtotal) +
                "</div>" +
                '<button type="button" class="btn btn-link btn-sm p-0 text-danger text-decoration-none fw-semibold" data-remove-line="' +
                entry.item.id +
                '">Hapus</button>' +
                "</div>" +
                "</div>"
              );
            })
            .join("");

          cartListEl.querySelectorAll("[data-remove-line]").forEach(function (btn) {
            btn.addEventListener("click", function () {
              const id = btn.getAttribute("data-remove-line");
              removeItemWithExit(id);
            });
          });
        }
      }

      // 06 / Rolling Numbers pada ringkasan biaya
      const rollRp = function (el, val, prefix) {
        if (!el) return;
        const pfx = prefix || "";
        if (window.JejakMotion && animateNumbers) {
          window.JejakMotion.rollNumber(
            el,
            val,
            function (v) {
              return pfx + window.JejakStore.formatRupiah(Math.round(v / 100) * 100);
            },
            260
          );
        } else {
          el.setAttribute("data-num-val", String(val));
          el.textContent = pfx + window.JejakStore.formatRupiah(val);
        }
      };

      rollRp(costSubtotalEl, summary.subtotalSewa, "");

      if (costDiscountRow && costDiscountEl) {
        costDiscountRow.hidden = summary.diskonDurasi <= 0;
        rollRp(costDiscountEl, summary.diskonDurasi, "-");
      }
      if (costDeliveryRow && costDeliveryEl) {
        costDeliveryRow.hidden = summary.biayaAntar <= 0;
        rollRp(costDeliveryEl, summary.biayaAntar, "");
      }
      rollRp(costTotalEl, summary.totalBayar, "");

      updateReturnDate();
    }

    function renderAll(animate) {
      const state = window.JejakStore.loadState();
      const delivery = deliverySelect ? deliverySelect.value : "";
      const summary = window.JejakStore.computeSummary(state, delivery);
      renderPresets(state);
      renderCampTray(summary, Boolean(animate));
      renderPickerGrid(state);
      renderCheckoutSummary(summary, Boolean(animate));
    }

    const durationWrap = daysDecBtn ? daysDecBtn.parentElement : null;
    if (durationWrap && window.JejakMotion && window.JejakMotion.bindHoldRepeat) {
      window.JejakMotion.bindHoldRepeat(durationWrap, "#durationDecBtn, #durationIncBtn", function (key, isRepeat) {
        const state = window.JejakStore.loadState();
        const nextDays = key.id === "durationIncBtn" ? state.days + 1 : state.days - 1;
        if (nextDays < 1 || nextDays > 7) return false;
        window.JejakStore.setDays(nextDays);
        renderAll(!isRepeat);
        return nextDays > 1 && nextDays < 7;
      });
    } else {
      if (daysDecBtn) {
        daysDecBtn.addEventListener("click", function () {
          const state = window.JejakStore.loadState();
          window.JejakStore.setDays(state.days - 1);
          renderAll(true);
        });
      }
      if (daysIncBtn) {
        daysIncBtn.addEventListener("click", function () {
          const state = window.JejakStore.loadState();
          window.JejakStore.setDays(state.days + 1);
          renderAll(true);
        });
      }
    }

    if (pickupDateInput) {
      pickupDateInput.addEventListener("change", updateReturnDate);
    }

    if (deliverySelect) {
      deliverySelect.addEventListener("change", function () {
        renderAll(true);
      });
    }

    window.addEventListener("resize", syncPresetPill);

    function setFieldError(inputId, msg) {
      const input = document.getElementById(inputId);
      const errEl = document.getElementById(inputId + "Error");
      if (!input || !errEl) return;
      if (msg) {
        input.setAttribute("aria-invalid", "true");
        errEl.textContent = msg;
        errEl.hidden = false;
      } else {
        input.removeAttribute("aria-invalid");
        errEl.textContent = "";
        errEl.hidden = true;
      }
    }

    function validateForm(summary) {
      const errors = [];
      const nama = (document.getElementById("namaPenyewa").value || "").trim();
      const wa = (document.getElementById("nomorWhatsapp").value || "").trim();
      const jaminan = (document.getElementById("jenisJaminan").value || "").trim();
      const tglAmbil = (pickupDateInput ? pickupDateInput.value : "").trim();

      setFieldError("namaPenyewa", "");
      setFieldError("nomorWhatsapp", "");
      setFieldError("jenisJaminan", "");
      setFieldError("tanggalAmbil", "");

      if (summary.lineItems.length === 0) {
        errors.push({ fieldId: null, msg: "Pilih minimal 1 alat camping di Perakit Paket sebelum mengirim pesanan." });
      }
      if (nama.length < 3) {
        setFieldError("namaPenyewa", "Masukkan nama lengkap minimal 3 huruf.");
        errors.push({ fieldId: "namaPenyewa", msg: "Nama lengkap belum valid." });
      }
      if (!/^(08|\+628|628)[0-9]{8,12}$/.test(wa.replace(/[\s-]/g, ""))) {
        setFieldError("nomorWhatsapp", "Gunakan nomor WhatsApp aktif diawali 08 atau 628 (10-14 digit).");
        errors.push({ fieldId: "nomorWhatsapp", msg: "Format nomor WhatsApp belum sesuai." });
      }
      if (!jaminan) {
        setFieldError("jenisJaminan", "Pilih jenis kartu identitas jaminan.");
        errors.push({ fieldId: "jenisJaminan", msg: "Jenis jaminan wajib dipilih." });
      }
      if (!tglAmbil) {
        setFieldError("tanggalAmbil", "Pilih tanggal pengambilan alat.");
        errors.push({ fieldId: "tanggalAmbil", msg: "Tanggal pengambilan wajib diisi." });
      }

      if (errors.length > 0 && errorSummaryEl) {
        errorSummaryEl.hidden = false;
        errorSummaryEl.innerHTML =
          "<strong>Periksa kembali isian berikut:</strong><ul class='mb-0 mt-1 ps-3'>" +
          errors
            .map(function (e) {
              return "<li>" + e.msg + "</li>";
            })
            .join("") +
          "</ul>";
        if (window.JejakMotion && submitBtn) {
          window.JejakMotion.setButtonMorph(submitBtn, "error", "Kirim Pesanan Sewa");
        }
        const firstField = errors.find(function (e) {
          return e.fieldId;
        });
        if (firstField) {
          document.getElementById(firstField.fieldId).focus();
        } else {
          errorSummaryEl.focus();
        }
        return false;
      }

      if (errorSummaryEl) {
        errorSummaryEl.hidden = true;
        errorSummaryEl.innerHTML = "";
      }
      return true;
    }

    if (form) {
      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        const state = window.JejakStore.loadState();
        const delivery = deliverySelect ? deliverySelect.value : "Ambil di Basecamp";
        const summary = window.JejakStore.computeSummary(state, delivery);

        if (!validateForm(summary)) return;

        const bookingCode = window.JejakStore.generateBookingCode();
        const nama = document.getElementById("namaPenyewa").value.trim();
        const wa = document.getElementById("nomorWhatsapp").value.trim();
        const jaminan = document.getElementById("jenisJaminan").value;
        const tglAmbil = pickupDateInput.value;
        const tglKembali = window.JejakStore.addDaysToIsoDate(tglAmbil, summary.days);
        const catatan = (document.getElementById("catatanSewa").value || "").trim() || "-";

        const rincianAlat = summary.lineItems
          .map(function (entry) {
            return entry.qty + "x " + entry.item.name;
          })
          .join(", ");

        const payload = {
          form_type: "pesanan_sewa",
          kode_booking: bookingCode,
          nama_penyewa: nama,
          nomor_whatsapp: wa,
          jenis_jaminan: jaminan,
          tanggal_ambil: tglAmbil,
          tanggal_kembali: tglKembali,
          durasi_hari: String(summary.days),
          metode_ambil: delivery,
          rincian_alat: rincianAlat,
          total_unit: String(summary.totalUnits),
          total_berat_kg: String(summary.totalWeightKg),
          subtotal_sewa: String(summary.subtotalSewa),
          diskon_durasi: String(summary.diskonDurasi),
          biaya_antar: String(summary.biayaAntar),
          total_bayar: String(summary.totalBayar),
          catatan: catatan
        };

        // 03 / Morph Button: Idle -> Loading
        if (window.JejakMotion) {
          window.JejakMotion.setButtonMorph(submitBtn, "loading", "Menyimpan pesanan...");
        } else if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Menyimpan pesanan...";
        }

        if (statusBannerEl) {
          statusBannerEl.hidden = false;
          statusBannerEl.className = "alert-jg alert-jg-warn mt-3";
          statusBannerEl.textContent = "Sedang memproses data pemesanan...";
        }

        let liveSent = false;
        const scriptUrl = (cfg.APPS_SCRIPT_URL || "").trim();

        try {
          if (scriptUrl) {
            const fd = new FormData();
            Object.keys(payload).forEach(function (k) {
              fd.append(k, payload[k]);
            });
            const resp = await fetch(scriptUrl, { method: "POST", body: fd });
            if (!resp.ok) {
              throw new Error("Server merespons dengan kode " + resp.status);
            }
            liveSent = true;
          } else {
            await new Promise(function (resolve) {
              setTimeout(resolve, 550);
            });
          }

          window.JejakStore.saveLocalOrderRecord(payload);

          lastReceiptPlainText = [
            "RINGKASAN BOOKING JEJAKGEAR",
            "Kode Booking: " + bookingCode,
            "Nama: " + nama,
            "WhatsApp: " + wa,
            "Jaminan: " + jaminan,
            "Jadwal: " + tglAmbil + " s.d. " + tglKembali + " (" + summary.days + " hari)",
            "Pengambilan: " + delivery,
            "Alat: " + rincianAlat,
            "Total Estimasi: " + window.JejakStore.formatRupiah(summary.totalBayar)
          ].join("\n");

          if (receiptContentEl) {
            receiptContentEl.innerHTML =
              '<p class="mb-2"><strong>Kode Booking:</strong> <span class="tabular-nums">' +
              bookingCode +
              "</span></p>" +
              '<p class="mb-2"><strong>Status Penyimpanan:</strong> ' +
              (liveSent
                ? "Terkirim ke Google Sheets (Pesanan_Sewa)"
                : "Tersimpan lokal (Mode Simulasi, isi URL Apps Script di js/config.js untuk kirim ke Google Sheets)") +
              "</p>" +
              '<p class="mb-2"><strong>Jadwal Sewa:</strong> ' +
              tglAmbil +
              " s.d. " +
              tglKembali +
              " (" +
              summary.days +
              " hari)</p>" +
              '<p class="mb-2"><strong>Alat:</strong> ' +
              rincianAlat +
              "</p>" +
              '<p class="mb-0"><strong>Total Estimasi:</strong> <span class="tabular-nums fw-bold">' +
              window.JejakStore.formatRupiah(summary.totalBayar) +
              "</span></p>";
          }

          // 03 / Morph Button: Loading -> Success Checkmark
          if (window.JejakMotion) {
            window.JejakMotion.setButtonMorph(submitBtn, "success", "Pesanan Tercatat");
            window.JejakMotion.animateEnter(receiptCardEl, "up");
          } else if (receiptCardEl) {
            receiptCardEl.hidden = false;
          }

          if (receiptCardEl) {
            receiptCardEl.scrollIntoView({ behavior: window.JejakMotion && window.JejakMotion.isReducedMotion() ? "auto" : "smooth", block: "nearest" });
          }
          if (statusBannerEl) {
            statusBannerEl.className = "alert-jg alert-jg-ok mt-3";
            statusBannerEl.textContent = liveSent
              ? "Pesanan berhasil dicatat ke Google Sheets dengan kode " + bookingCode + "."
              : "Nota booking simulasi berhasil dibuat dengan kode " + bookingCode + ".";
          }

          window.JejakStore.clearCart();
          form.reset();
          if (pickupDateInput) {
            pickupDateInput.value = window.JejakStore.addDaysToIsoDate(
              window.JejakStore.getTodayIsoDate(),
              1
            );
          }
          renderAll(true);

          setTimeout(function () {
            if (window.JejakMotion) {
              window.JejakMotion.setButtonMorph(submitBtn, "idle", "Kirim Pesanan Sewa");
            } else if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = "Kirim Pesanan Sewa";
            }
          }, 1500);
        } catch (err) {
          if (statusBannerEl) {
            statusBannerEl.className = "alert-jg alert-jg-err mt-3";
            statusBannerEl.textContent =
              "Gagal mengirim ke Google Sheets (" +
              err.message +
              "). Periksa koneksi internet atau URL Web App, lalu klik kirim ulang.";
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

    if (copyReceiptBtn) {
      copyReceiptBtn.addEventListener("click", function () {
        if (!lastReceiptPlainText) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastReceiptPlainText).then(function () {
            copyReceiptBtn.textContent = "Ringkasan Tersalin";
            setTimeout(function () {
              copyReceiptBtn.textContent = "Salin Ringkasan";
            }, 2000);
          });
        }
      });
    }

    if (newOrderBtn) {
      newOrderBtn.addEventListener("click", function () {
        if (window.JejakMotion) {
          window.JejakMotion.animateExit(receiptCardEl, "up");
          window.JejakMotion.animateExit(statusBannerEl, "up");
        } else {
          if (receiptCardEl) receiptCardEl.hidden = true;
          if (statusBannerEl) statusBannerEl.hidden = true;
        }
        window.scrollTo({
          top: 0,
          behavior: window.JejakMotion && window.JejakMotion.isReducedMotion() ? "auto" : "smooth"
        });
      });
    }

    renderAll(false);
  }

  document.addEventListener("DOMContentLoaded", initBookingPage);
})();
