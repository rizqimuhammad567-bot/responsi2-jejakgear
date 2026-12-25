/**
 * Halaman 2 (katalog.html) - Katalog Perlengkapan, FLIP Layout Animation,
 * Shared Element Detail Modal, Sliding Filter Indicator, & Rolling Cart Dock
 */
(function () {
  let activeCategory = "semua";
  let searchQuery = "";
  let sortMode = "code";
  let dockVisible = false;
  let lastModalTrigger = null;
  let activeModalItemId = null;

  function initCatalogPage() {
    const grid = document.getElementById("catalogGrid");
    if (!grid || !window.JejakStore) return;

    const tabsWrap = document.getElementById("categoryFilterTabs");
    const searchInput = document.getElementById("catalogSearch");
    const sortSelect = document.getElementById("catalogSort");
    const resultCountEl = document.getElementById("catalogResultCount");
    const emptyStateEl = document.getElementById("catalogEmptyState");
    const resetFilterBtn = document.getElementById("catalogResetBtn");
    const cartDock = document.getElementById("catalogCartDock");
    const dockUnitsEl = document.getElementById("dockUnits");
    const dockDailyEl = document.getElementById("dockDailyPrice");

    // Shared Element Modal elements
    const modalEl = document.getElementById("gearDetailModal");
    const modalPanel = document.getElementById("gearDetailPanel");
    const modalBackdrop = document.getElementById("gearDetailBackdrop");
    const modalCloseBtn = document.getElementById("gearDetailClose");
    const modalImg = document.getElementById("modalGearImg");
    const modalCat = document.getElementById("modalGearCat");
    const modalTitle = document.getElementById("modalGearTitle");
    const modalDesc = document.getElementById("modalGearDesc");
    const modalSpec = document.getElementById("modalGearSpec");
    const modalPrice = document.getElementById("modalGearPrice");
    const modalWeight = document.getElementById("modalGearWeight");
    const modalAddBtn = document.getElementById("modalGearAddBtn");
    const modalBuildLink = document.getElementById("modalGearBuildLink");

    const params = new URLSearchParams(window.location.search);
    const paramCat = params.get("kategori");
    const validCats = (window.JEJAKGEAR_DATA.categories || []).map(function (c) {
      return c.id;
    });
    if (paramCat && validCats.indexOf(paramCat) !== -1) {
      activeCategory = paramCat;
    }

    function syncTabIndicator() {
      if (!tabsWrap || !window.JejakMotion) return;
      const activeBtn = tabsWrap.querySelector('.filter-tab-btn[aria-pressed="true"]');
      if (activeBtn) {
        window.JejakMotion.syncSlidingIndicator(tabsWrap, activeBtn);
      }
    }

    function renderCategoryTabs() {
      if (!tabsWrap) return;
      const categories = window.JEJAKGEAR_DATA.categories || [];
      tabsWrap.innerHTML = categories
        .map(function (cat) {
          return (
            '<button type="button" class="filter-tab-btn" data-cat="' +
            cat.id +
            '" aria-pressed="' +
            (cat.id === activeCategory ? "true" : "false") +
            '">' +
            cat.label +
            "</button>"
          );
        })
        .join("");

      tabsWrap.querySelectorAll(".filter-tab-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const nextCat = btn.getAttribute("data-cat") || "semua";
          if (nextCat === activeCategory) return;
          activeCategory = nextCat;
          tabsWrap.querySelectorAll(".filter-tab-btn").forEach(function (b) {
            b.setAttribute("aria-pressed", b.getAttribute("data-cat") === activeCategory ? "true" : "false");
          });
          syncTabIndicator();
          renderGrid(true);
        });
      });

      requestAnimationFrame(syncTabIndicator);
    }

    function getFilteredItems() {
      const items = window.JejakStore.getCatalog().slice();
      const q = searchQuery.trim().toLowerCase();

      const filtered = items.filter(function (item) {
        const matchCat = activeCategory === "semua" || item.category === activeCategory;
        const matchQ =
          !q ||
          item.name.toLowerCase().indexOf(q) !== -1 ||
          item.specLine.toLowerCase().indexOf(q) !== -1 ||
          item.categoryLabel.toLowerCase().indexOf(q) !== -1;
        return matchCat && matchQ;
      });

      if (sortMode === "price-asc") {
        filtered.sort(function (a, b) {
          return a.pricePerDay - b.pricePerDay;
        });
      } else if (sortMode === "price-desc") {
        filtered.sort(function (a, b) {
          return b.pricePerDay - a.pricePerDay;
        });
      } else if (sortMode === "weight-asc") {
        filtered.sort(function (a, b) {
          return a.weightKg - b.weightKg;
        });
      }

      return filtered;
    }

    function updateCartDock() {
      if (!cartDock) return;
      const summary = window.JejakStore.computeSummary();
      if (summary.totalUnits > 0) {
        document.body.classList.add("has-cart-dock");
        if (dockUnitsEl) dockUnitsEl.textContent = summary.totalUnits + " unit dipilih";
        if (dockDailyEl) {
          if (window.JejakMotion) {
            window.JejakMotion.rollNumber(
              dockDailyEl,
              summary.dailyRateTotal,
              function (v) {
                return window.JejakStore.formatRupiah(Math.round(v / 500) * 500) + "/hari";
              },
              240
            );
          } else {
            dockDailyEl.textContent =
              window.JejakStore.formatRupiah(summary.dailyRateTotal) + "/hari";
          }
        }
        if (!dockVisible) {
          dockVisible = true;
          if (window.JejakMotion) {
            window.JejakMotion.animateEnter(cartDock, "bottom");
          } else {
            cartDock.hidden = false;
          }
        }
      } else {
        document.body.classList.remove("has-cart-dock");
        if (dockVisible) {
          dockVisible = false;
          if (window.JejakMotion) {
            window.JejakMotion.animateExit(cartDock, "bottom");
          } else {
            cartDock.hidden = true;
          }
        } else {
          cartDock.hidden = true;
        }
      }
    }

    function openDetailModal(itemId, triggerEl) {
      const item = window.JejakStore.getItemById(itemId);
      if (!item || !modalEl || !modalPanel) return;

      activeModalItemId = item.id;
      lastModalTrigger = triggerEl || document.activeElement;

      if (modalImg) {
        modalImg.src = item.image;
        modalImg.alt = item.name;
      }
      if (modalCat) modalCat.textContent = item.code + " · " + item.categoryLabel;
      if (modalTitle) modalTitle.textContent = item.name;
      if (modalDesc) modalDesc.textContent = item.description;
      if (modalSpec) modalSpec.textContent = item.specLine + " · Stok tersedia " + item.stock + " unit";
      if (modalPrice) modalPrice.textContent = window.JejakStore.formatRupiah(item.pricePerDay) + "/hari";
      if (modalWeight) modalWeight.textContent = item.weightKg + " kg";
      if (modalBuildLink) {
        modalBuildLink.href = "booking.html?add=" + encodeURIComponent(item.id);
      }

      if (window.JejakMotion) {
        window.JejakMotion.openSharedModal(modalEl, modalPanel, triggerEl);
      } else {
        modalEl.hidden = false;
      }
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeDetailModal() {
      if (!modalEl || modalEl.hidden) return;
      const returnFocusEl = lastModalTrigger;
      if (window.JejakMotion) {
        window.JejakMotion.closeSharedModal(modalEl, modalPanel, returnFocusEl, function () {
          if (returnFocusEl && typeof returnFocusEl.focus === "function") {
            returnFocusEl.focus();
          }
        });
      } else {
        modalEl.hidden = true;
        if (returnFocusEl && typeof returnFocusEl.focus === "function") {
          returnFocusEl.focus();
        }
      }
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeDetailModal);
    if (modalBackdrop) modalBackdrop.addEventListener("click", closeDetailModal);
    if (modalAddBtn) {
      modalAddBtn.addEventListener("click", function () {
        if (!activeModalItemId) return;
        window.JejakStore.addItem(activeModalItemId, 1);
        renderGrid(false);
        closeDetailModal();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modalEl && !modalEl.hidden) {
        e.preventDefault();
        closeDetailModal();
      }
    });

    function renderGrid(withFlip) {
      // 05 / Layout animation: rekam posisi kartu sebelum DOM berubah
      const prevRects =
        withFlip && window.JejakMotion
          ? window.JejakMotion.captureRects(grid, "[data-gear-card]", "data-gear-card")
          : null;

      const state = window.JejakStore.loadState();
      const list = getFilteredItems();

      if (resultCountEl) {
        resultCountEl.textContent =
          "Menampilkan " + list.length + " dari " + window.JejakStore.getCatalog().length + " perlengkapan";
      }

      if (list.length === 0) {
        grid.innerHTML = "";
        if (emptyStateEl) {
          if (emptyStateEl.hidden && window.JejakMotion) {
            window.JejakMotion.animateEnter(emptyStateEl, "up");
          } else {
            emptyStateEl.hidden = false;
          }
        }
        updateCartDock();
        return;
      }

      if (emptyStateEl) emptyStateEl.hidden = true;

      grid.innerHTML = list
        .map(function (item) {
          const qty = state.items[item.id] || 0;
          const actionHtml =
            qty > 0
              ? '<div class="qty-stepper" role="group" aria-label="Jumlah ' +
                item.name +
                '">' +
                '<button type="button" class="qty-btn" data-dec="' +
                item.id +
                '" aria-label="Kurangi ' +
                item.name +
                '">-</button>' +
                '<span class="qty-val tabular-nums">' +
                qty +
                "</span>" +
                '<button type="button" class="qty-btn" data-inc="' +
                item.id +
                '" aria-label="Tambah ' +
                item.name +
                '"' +
                (qty >= item.stock ? " disabled" : "") +
                ">+</button>" +
                "</div>"
              : '<button type="button" class="btn-jg-primary" data-add="' +
                item.id +
                '">Tambah</button>';

          return (
            '<div class="col-md-6 col-xl-4" data-gear-card="' +
            item.id +
            '">' +
            '<article class="gear-card">' +
            '<div class="gear-card-media">' +
            '<span class="gear-code-tag">' +
            item.code +
            "</span>" +
            '<span class="gear-weight-tag tabular-nums">' +
            item.weightKg +
            " kg</span>" +
            '<button type="button" class="gear-media-trigger" data-open-detail="' +
            item.id +
            '" aria-label="Lihat detail ' +
            item.name +
            '">' +
            '<img src="' +
            item.image +
            '" width="170" height="170" loading="lazy" alt="' +
            item.name +
            '">' +
            "</button>" +
            "</div>" +
            '<div class="gear-card-body">' +
            '<span class="gear-card-cat">' +
            item.categoryLabel +
            "</span>" +
            '<h2 class="gear-card-title">' +
            item.name +
            "</h2>" +
            '<p class="gear-card-desc">' +
            item.description +
            "</p>" +
            '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">' +
            '<span class="small" style="color:#3E4A43;">Stok ' +
            item.stock +
            " unit</span>" +
            '<button type="button" class="gear-detail-link" data-open-detail="' +
            item.id +
            '">Lihat detail</button>' +
            "</div>" +
            '<div class="gear-card-footer">' +
            "<div>" +
            '<span class="gear-price-num tabular-nums">' +
            window.JejakStore.formatRupiah(item.pricePerDay) +
            "</span>" +
            '<span class="gear-price-unit">per 24 jam</span>' +
            "</div>" +
            actionHtml +
            "</div>" +
            "</div>" +
            "</article>" +
            "</div>"
          );
        })
        .join("");

      if (withFlip && prevRects && window.JejakMotion) {
        window.JejakMotion.playFlip(grid, "[data-gear-card]", "data-gear-card", prevRects, {
          duration: 260
        });
      }

      grid.querySelectorAll("[data-add]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.JejakStore.addItem(btn.getAttribute("data-add"), 1);
          renderGrid(false);
        });
      });

      grid.querySelectorAll("[data-open-detail]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const card = btn.closest(".gear-card");
          const img = card ? card.querySelector(".gear-card-media img") : btn;
          openDetailModal(btn.getAttribute("data-open-detail"), img || btn);
        });
      });

      updateCartDock();
    }

    // Press-and-hold auto-repeat untuk tombol - dan + di Katalog (update in-place agar tombol tidak hancur saat ditahan)
    if (window.JejakMotion && window.JejakMotion.bindHoldRepeat) {
      window.JejakMotion.bindHoldRepeat(grid, "[data-inc], [data-dec]", function (key) {
        const delta = key.action === "inc" ? 1 : -1;
        const item = window.JejakStore.getItemById(key.id);
        if (!item) return false;

        const beforeQty = window.JejakStore.loadState().items[key.id] || 0;
        const nextState = window.JejakStore.addItem(key.id, delta);
        const afterQty = nextState.items[key.id] || 0;

        if (afterQty === 0) {
          renderGrid(false);
          return false;
        }

        // Update angka & tombol disabled langsung di DOM tanpa render ulang seluruh kartu
        const card = grid.querySelector('[data-gear-card="' + key.id + '"]');
        if (card) {
          const valEl = card.querySelector(".qty-val");
          const incBtn = card.querySelector('[data-inc="' + key.id + '"]');
          if (valEl) valEl.textContent = String(afterQty);
          if (incBtn) incBtn.disabled = afterQty >= item.stock;
        }
        updateCartDock();

        if (afterQty === beforeQty || afterQty >= item.stock) {
          return false;
        }
        return true;
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        searchQuery = searchInput.value;
        renderGrid(true);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        sortMode = sortSelect.value;
        renderGrid(true);
      });
    }

    if (resetFilterBtn) {
      resetFilterBtn.addEventListener("click", function () {
        activeCategory = "semua";
        searchQuery = "";
        sortMode = "code";
        if (searchInput) searchInput.value = "";
        if (sortSelect) sortSelect.value = "code";
        renderCategoryTabs();
        renderGrid(true);
      });
    }

    window.addEventListener("resize", syncTabIndicator);

    renderCategoryTabs();
    renderGrid(false);
  }

  document.addEventListener("DOMContentLoaded", initCatalogPage);
})();
