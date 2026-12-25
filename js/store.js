/**
 * Shared State & Utility Store - JejakGear
 * Menyinkronkan keranjang sewa & durasi hari di seluruh 4 halaman via localStorage.
 */
(function () {
  const STORAGE_KEY = "jejakgear_cart_v1";
  const HISTORY_KEY = "jejakgear_local_orders_v1";

  function getCatalog() {
    return (window.JEJAKGEAR_DATA && window.JEJAKGEAR_DATA.items) || [];
  }

  function getPresets() {
    return (window.JEJAKGEAR_DATA && window.JEJAKGEAR_DATA.presets) || [];
  }

  function getConfig() {
    return window.JEJAKGEAR_CONFIG || {
      APPS_SCRIPT_URL: "",
      DELIVERY_FEE: 15000,
      MULTI_DAY_DISCOUNT_MIN_DAYS: 3,
      MULTI_DAY_DISCOUNT_RATE: 0.1
    };
  }

  function formatRupiah(amount) {
    const num = Number(amount) || 0;
    return "Rp " + num.toLocaleString("id-ID");
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { items: {}, days: 2, activePreset: "" };
      const parsed = JSON.parse(raw);
      const safeItems = {};
      const validIds = new Set(getCatalog().map(function (i) { return i.id; }));
      if (parsed && typeof parsed.items === "object" && parsed.items !== null) {
        Object.keys(parsed.items).forEach(function (id) {
          const qty = parseInt(parsed.items[id], 10);
          if (validIds.has(id) && qty > 0) {
            safeItems[id] = qty;
          }
        });
      }
      const days = Math.min(7, Math.max(1, parseInt(parsed.days, 10) || 2));
      return {
        items: safeItems,
        days: days,
        activePreset: typeof parsed.activePreset === "string" ? parsed.activePreset : ""
      };
    } catch (_err) {
      return { items: {}, days: 2, activePreset: "" };
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }
    syncNavCartBadges(state);
    window.dispatchEvent(new CustomEvent("jejakgear:cart-updated", { detail: state }));
  }

  function getItemById(id) {
    return getCatalog().find(function (item) {
      return item.id === id;
    });
  }

  function setItemQty(id, qty) {
    const item = getItemById(id);
    if (!item) return loadState();
    const state = loadState();
    const clamped = Math.min(item.stock, Math.max(0, parseInt(qty, 10) || 0));
    if (clamped === 0) {
      delete state.items[id];
    } else {
      state.items[id] = clamped;
    }
    state.activePreset = "";
    saveState(state);
    return state;
  }

  function addItem(id, delta) {
    const state = loadState();
    const current = state.items[id] || 0;
    return setItemQty(id, current + (delta || 1));
  }

  function setDays(days) {
    const state = loadState();
    state.days = Math.min(7, Math.max(1, parseInt(days, 10) || 1));
    saveState(state);
    return state;
  }

  function applyPreset(presetId) {
    const preset = getPresets().find(function (p) {
      return p.id === presetId;
    });
    if (!preset) return loadState();
    const state = {
      items: Object.assign({}, preset.items),
      days: preset.days || 2,
      activePreset: preset.id
    };
    saveState(state);
    return state;
  }

  function clearCart() {
    const state = { items: {}, days: loadState().days, activePreset: "" };
    saveState(state);
    return state;
  }

  function computeSummary(stateOverride, deliveryMethod) {
    const state = stateOverride || loadState();
    const cfg = getConfig();
    const catalog = getCatalog();
    const lineItems = [];
    let dailyRateTotal = 0;
    let totalUnits = 0;
    let totalWeightKg = 0;
    const pillars = { shelter: false, sleep: false, cook: false, light: false };

    catalog.forEach(function (item) {
      const qty = state.items[item.id] || 0;
      if (qty > 0) {
        const lineDaily = item.pricePerDay * qty;
        const lineSubtotal = lineDaily * state.days;
        lineItems.push({
          item: item,
          qty: qty,
          lineDaily: lineDaily,
          lineSubtotal: lineSubtotal
        });
        dailyRateTotal += lineDaily;
        totalUnits += qty;
        totalWeightKg += item.weightKg * qty;
        if (Object.prototype.hasOwnProperty.call(pillars, item.pillar)) {
          pillars[item.pillar] = true;
        }
      }
    });

    const subtotalSewa = dailyRateTotal * state.days;
    const eligibleDiscount =
      state.days >= cfg.MULTI_DAY_DISCOUNT_MIN_DAYS && subtotalSewa > 0;
    const diskonDurasi = eligibleDiscount
      ? Math.round(subtotalSewa * cfg.MULTI_DAY_DISCOUNT_RATE)
      : 0;
    const biayaAntar =
      deliveryMethod === "Antar Area Sleman & Kota Yogyakarta" && subtotalSewa > 0
        ? cfg.DELIVERY_FEE
        : 0;
    const totalBayar = Math.max(0, subtotalSewa - diskonDurasi + biayaAntar);

    return {
      lineItems: lineItems,
      days: state.days,
      dailyRateTotal: dailyRateTotal,
      totalUnits: totalUnits,
      totalWeightKg: Number(totalWeightKg.toFixed(2)),
      subtotalSewa: subtotalSewa,
      diskonDurasi: diskonDurasi,
      biayaAntar: biayaAntar,
      totalBayar: totalBayar,
      pillars: pillars
    };
  }

  function syncNavCartBadges(stateOverride) {
    const summary = computeSummary(stateOverride);
    document.querySelectorAll("[data-nav-cart-count]").forEach(function (el) {
      const nextText = String(summary.totalUnits);
      const changed = el.textContent !== nextText && el.getAttribute("data-badge-init") === "1";
      el.textContent = nextText;
      el.setAttribute("data-badge-init", "1");
      if (changed && window.JejakMotion) {
        window.JejakMotion.pulseBadge(el);
      }
    });
  }

  function generateBookingCode() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const rand = String(Math.floor(100 + Math.random() * 900));
    return "JG-" + y + m + d + "-" + rand;
  }

  function addDaysToIsoDate(isoDateStr, days) {
    if (!isoDateStr) return "";
    const parts = isoDateStr.split("-");
    if (parts.length !== 3) return "";
    const dt = new Date(
      parseInt(parts[0], 10),
      parseInt(parts[1], 10) - 1,
      parseInt(parts[2], 10)
    );
    if (Number.isNaN(dt.getTime())) return "";
    dt.setDate(dt.getDate() + (parseInt(days, 10) || 1));
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function saveLocalOrderRecord(record) {
    try {
      const existing = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      existing.unshift(record);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(existing.slice(0, 15)));
    } catch (_err) {
      // Abaikan jika penyimpanan lokal penuh
    }
  }

  function getTodayIsoDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  document.addEventListener("DOMContentLoaded", function () {
    syncNavCartBadges();
    // Konfigurasi teks alamat & jam basecamp terpusat
    const cfg = getConfig();
    document.querySelectorAll("[data-config-address]").forEach(function (el) {
      el.textContent = cfg.BASECAMP_ADDRESS;
    });
    document.querySelectorAll("[data-config-hours]").forEach(function (el) {
      el.textContent = cfg.OPERATING_HOURS;
    });
    document.querySelectorAll("[data-config-wa]").forEach(function (el) {
      el.textContent = cfg.WHATSAPP_DISPLAY;
    });
  });

  window.JejakStore = {
    getCatalog: getCatalog,
    getPresets: getPresets,
    getConfig: getConfig,
    getItemById: getItemById,
    formatRupiah: formatRupiah,
    loadState: loadState,
    saveState: saveState,
    setItemQty: setItemQty,
    addItem: addItem,
    setDays: setDays,
    applyPreset: applyPreset,
    clearCart: clearCart,
    computeSummary: computeSummary,
    syncNavCartBadges: syncNavCartBadges,
    generateBookingCode: generateBookingCode,
    addDaysToIsoDate: addDaysToIsoDate,
    saveLocalOrderRecord: saveLocalOrderRecord,
    getTodayIsoDate: getTodayIsoDate
  };
})();
