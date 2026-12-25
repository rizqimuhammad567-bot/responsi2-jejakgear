/**
 * Halaman 1 (index.html) - Editorial Gear Showcase & Preset Kits
 * Menggunakan 01 Shared Element continuity (klik gear samping -> meluncur ke tengah),
 * 02 Spring physics, 04 Scroll Stagger, dan 06 Rolling Numbers pada tarif.
 */
(function () {
  function initShowcase() {
    const heroStage = document.getElementById("heroStage");
    if (!heroStage || !window.JejakStore) return;

    const arenaEl = document.getElementById("heroShowcaseArena");

    const featured = window.JejakStore.getCatalog().slice(0, 5);
    if (featured.length === 0) return;

    let currentIndex = 0;
    let activeAnimations = [];

    const giantWordEl = document.getElementById("heroGiantWord");
    const mainImgEl = document.getElementById("heroMainImg");
    const prevPreviewBtn = document.getElementById("heroPrevPreview");
    const nextPreviewBtn = document.getElementById("heroNextPreview");
    const prevPreviewImg = document.getElementById("heroPrevPreviewImg");
    const nextPreviewImg = document.getElementById("heroNextPreviewImg");
    const prevPreviewLabel = document.getElementById("heroPrevPreviewLabel");
    const nextPreviewLabel = document.getElementById("heroNextPreviewLabel");

    const counterEl = document.getElementById("heroCounter");
    const titleEl = document.getElementById("heroItemTitle");
    const specEl = document.getElementById("heroItemSpec");
    const noteEl = document.getElementById("heroItemNote");
    const priceEl = document.getElementById("heroPriceVal");
    const weightEl = document.getElementById("heroWeightMeta");
    const ctaLinkEl = document.getElementById("heroBuildCta");
    const prevBtn = document.getElementById("heroPrevBtn");
    const nextBtn = document.getElementById("heroNextBtn");
    const dotsWrap = document.getElementById("heroDotNav");

    function stopInFlight() {
      activeAnimations.forEach(function (anim) {
        if (anim && typeof anim.cancel === "function") anim.cancel();
      });
      activeAnimations = [];
    }

    function renderDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = "";
      featured.forEach(function (item, idx) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hero-dot-btn";
        btn.setAttribute("aria-pressed", idx === currentIndex ? "true" : "false");
        btn.textContent = item.code + " " + item.shortName;
        btn.addEventListener("click", function () {
          if (idx === currentIndex) return;
          const dir = idx > currentIndex ? 1 : -1;
          goTo(idx, dir, null);
        });
        dotsWrap.appendChild(btn);
      });
    }

    function updateDotState() {
      if (!dotsWrap) return;
      const btns = dotsWrap.querySelectorAll(".hero-dot-btn");
      btns.forEach(function (btn, idx) {
        btn.setAttribute("aria-pressed", idx === currentIndex ? "true" : "false");
      });
    }

    function goTo(index, direction, originImgEl, releaseVelocityX) {
      let originDelta = null;
      if (originImgEl && mainImgEl) {
        const sRect = originImgEl.getBoundingClientRect();
        const tRect = mainImgEl.getBoundingClientRect();
        if (sRect.width > 0 && tRect.width > 0) {
          originDelta = {
            x: sRect.left + sRect.width / 2 - (tRect.left + tRect.width / 2),
            y: sRect.top + sRect.height / 2 - (tRect.top + tRect.height / 2),
            scale: Math.max(0.45, Math.min(0.85, sRect.width / tRect.width))
          };
        }
      }

      currentIndex = (index + featured.length) % featured.length;
      const item = featured[currentIndex];
      const prevItem = featured[(currentIndex - 1 + featured.length) % featured.length];
      const nextItem = featured[(currentIndex + 1) % featured.length];

      stopInFlight();

      heroStage.style.backgroundColor = item.heroBg;

      if (giantWordEl) giantWordEl.textContent = item.displayWord;
      if (mainImgEl) {
        mainImgEl.src = item.image;
        mainImgEl.alt = item.name + ", " + item.specLine;
      }

      if (prevPreviewImg) {
        prevPreviewImg.src = prevItem.image;
        prevPreviewImg.alt = "";
      }
      if (prevPreviewLabel) prevPreviewLabel.textContent = prevItem.shortName;
      if (prevPreviewBtn) {
        prevPreviewBtn.setAttribute("aria-label", "Lihat gear sebelumnya: " + prevItem.name);
      }

      if (nextPreviewImg) {
        nextPreviewImg.src = nextItem.image;
        nextPreviewImg.alt = "";
      }
      if (nextPreviewLabel) nextPreviewLabel.textContent = nextItem.shortName;
      if (nextPreviewBtn) {
        nextPreviewBtn.setAttribute("aria-label", "Lihat gear berikutnya: " + nextItem.name);
      }

      if (counterEl) {
        counterEl.innerHTML =
          item.code + " <small>/ 0" + featured.length + "</small>";
      }
      if (titleEl) titleEl.textContent = item.name;
      if (specEl) specEl.textContent = item.specLine;
      if (noteEl) noteEl.textContent = item.heroNote;

      // 06 / Rolling Numbers pada tarif sewa
      if (priceEl) {
        if (window.JejakMotion && direction !== 0) {
          window.JejakMotion.rollNumber(
            priceEl,
            item.pricePerDay,
            function (v) {
              return window.JejakStore.formatRupiah(Math.round(v / 500) * 500);
            },
            260
          );
        } else {
          priceEl.setAttribute("data-num-val", String(item.pricePerDay));
          priceEl.textContent = window.JejakStore.formatRupiah(item.pricePerDay);
        }
      }

      if (weightEl) {
        weightEl.textContent = "Berat " + item.weightKg + " kg · Stok " + item.stock + " unit";
      }
      if (ctaLinkEl) {
        ctaLinkEl.href = "booking.html?add=" + encodeURIComponent(item.id);
        ctaLinkEl.textContent = "Rakit " + item.shortName;
      }

      updateDotState();

      if (direction === 0) return;

      const reduced = window.JejakMotion && window.JejakMotion.isReducedMotion();

      // 02 / Spring physics (atau 01 Shared Element dari preview kiri/kanan) pada gambar utama
      if (mainImgEl && window.JejakMotion) {
        const fromSpring = originDelta
          ? { x: originDelta.x, y: originDelta.y, scale: originDelta.scale, rotate: direction * 2, opacity: 0.65 }
          : { x: direction > 0 ? 58 : -58, y: 0, scale: 0.9, rotate: direction * 3.5, opacity: 0.28 };

        const springOpts = { stiffness: 270, damping: 23, mass: 1 };
        if (typeof releaseVelocityX === "number" && Number.isFinite(releaseVelocityX)) {
          springOpts.velocity = { x: Math.max(-900, Math.min(900, releaseVelocityX)) };
        }

        activeAnimations.push(
          window.JejakMotion.springAnimate(
            mainImgEl,
            fromSpring,
            { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 },
            springOpts
          )
        );
      }

      // Display word belakang & detail teks pendukung
      if (giantWordEl && giantWordEl.animate) {
        const wordShiftX = direction > 0 ? 28 : -28;
        activeAnimations.push(
          giantWordEl.animate(
            reduced
              ? [{ opacity: 0.3 }, { opacity: 1 }]
              : [
                  { opacity: 0.2, translate: wordShiftX + "px 0" },
                  { opacity: 1, translate: "0 0" }
                ],
            { duration: reduced ? 160 : 380, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "both" }
          )
        );
      }

      if (titleEl && titleEl.animate) {
        activeAnimations.push(
          titleEl.animate(
            reduced
              ? [{ opacity: 0.4 }, { opacity: 1 }]
              : [
                  { opacity: 0.35, transform: "translateY(8px)" },
                  { opacity: 1, transform: "translateY(0)" }
                ],
            { duration: reduced ? 140 : 250, delay: reduced ? 0 : 40, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "both" }
          )
        );
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goTo(currentIndex - 1, -1, null);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goTo(currentIndex + 1, 1, null);
      });
    }
    if (prevPreviewBtn) {
      prevPreviewBtn.addEventListener("click", function () {
        goTo(currentIndex - 1, -1, prevPreviewImg);
      });
    }
    if (nextPreviewBtn) {
      nextPreviewBtn.addEventListener("click", function () {
        goTo(currentIndex + 1, 1, nextPreviewImg);
      });
    }

    heroStage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(currentIndex - 1, -1, null);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(currentIndex + 1, 1, null);
      }
    });

    // Gesture 1:1 Pointer/Touch Swipe di #heroShowcaseArena (Track -> Release Physics)
    if (arenaEl && mainImgEl) {
      let pointerId = null;
      let startX = 0;
      let startY = 0;
      let startTime = 0;
      let lastX = 0;
      let dragLocked = false;
      let ignoreGesture = false;

      arenaEl.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target && e.target.closest && e.target.closest(".hero-side-preview")) {
          return;
        }
        stopInFlight();
        pointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        startTime = performance.now();
        dragLocked = false;
        ignoreGesture = false;
      });

      arenaEl.addEventListener("pointermove", function (e) {
        if (pointerId === null || e.pointerId !== pointerId || ignoreGesture) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (!dragLocked) {
          if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
            ignoreGesture = true;
            return;
          }
          if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
            dragLocked = true;
            arenaEl.classList.add("is-dragging");
            if (arenaEl.setPointerCapture) {
              try { arenaEl.setPointerCapture(pointerId); } catch (_err) {}
            }
          } else {
            return;
          }
        }

        lastX = e.clientX;
        const clampedDx = Math.max(-140, Math.min(140, dx));
        const tilt = clampedDx * 0.035;
        mainImgEl.style.transform =
          "translate3d(" + clampedDx.toFixed(1) + "px, 0, 0) rotate(" + tilt.toFixed(2) + "deg)";
        if (giantWordEl) {
          giantWordEl.style.translate = (clampedDx * 0.22).toFixed(1) + "px 0";
        }
      });

      function finishDrag(e) {
        if (pointerId === null || e.pointerId !== pointerId) return;
        const wasLocked = dragLocked;
        const dx = lastX - startX;
        const dt = Math.max(16, performance.now() - startTime);
        const velocityPxMs = dx / dt;

        pointerId = null;
        dragLocked = false;
        ignoreGesture = false;
        arenaEl.classList.remove("is-dragging");
        if (giantWordEl) giantWordEl.style.translate = "";

        if (!wasLocked) return;

        const passedDistance = Math.abs(dx) >= 48;
        const passedVelocity = Math.abs(velocityPxMs) >= 0.32 && Math.abs(dx) >= 20;

        if (passedDistance || passedVelocity) {
          const dir = dx < 0 ? 1 : -1;
          mainImgEl.style.transform = "";
          goTo(currentIndex + dir, dir, null, velocityPxMs * 350);
        } else if (window.JejakMotion) {
          // Snap-back cepat dengan spring saat swipe dibatalkan
          const clampedDx = Math.max(-140, Math.min(140, dx));
          window.JejakMotion.springAnimate(
            mainImgEl,
            { x: clampedDx, y: 0, scale: 1, rotate: clampedDx * 0.035, opacity: 1 },
            { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 },
            { stiffness: 380, damping: 28, mass: 1 }
          );
        } else {
          mainImgEl.style.transform = "";
        }
      }

      arenaEl.addEventListener("pointerup", finishDrag);
      arenaEl.addEventListener("pointercancel", finishDrag);
    }

    renderDots();
    goTo(0, 0, null);
  }

  function initSixGearGrid() {
    const grid = document.getElementById("sixGearGrid");
    const ringNodesWrap = document.getElementById("campRingNodes");
    if (!window.JejakStore) return;
    const sixItems = window.JejakStore.getCatalog().slice(0, 6);

    if (grid) {
      grid.innerHTML = sixItems
        .map(function (item) {
          return (
            '<a class="camp-wheel-tile" data-reveal-item data-gear-link-id="' +
            item.id +
            '" href="booking.html?add=' +
            encodeURIComponent(item.id) +
            '">' +
            '<div class="camp-wheel-meta">' +
            '<span class="camp-wheel-code">' + item.code + "</span>" +
            '<span class="camp-wheel-price tabular-nums">' +
            window.JejakStore.formatRupiah(item.pricePerDay) +
            "/hari</span>" +
            "</div>" +
            '<img src="' +
            item.image +
            '" width="132" height="112" loading="lazy" alt="' +
            item.name +
            '">' +
            '<div>' +
            '<h3 class="camp-wheel-name">' + item.shortName + "</h3>" +
            '<p class="mb-0 small" style="color:#C2C9C3;">' + item.categoryLabel + " · " + item.weightKg + " kg</p>" +
            "</div>" +
            "</a>"
          );
        })
        .join("");
    }

    if (ringNodesWrap) {
      const radiusX = 36.2;
      const radiusY = 35.6;
      ringNodesWrap.innerHTML = sixItems
        .map(function (item, idx) {
          const angleDeg = -90 + idx * 60;
          const angleRad = (angleDeg * Math.PI) / 180;
          const leftPct = (50 + Math.cos(angleRad) * radiusX).toFixed(2);
          const topPct = (48.4 + Math.sin(angleRad) * radiusY).toFixed(2);
          return (
            '<a class="camp-ring-node" href="booking.html?add=' +
            encodeURIComponent(item.id) +
            '" data-gear-link-id="' +
            item.id +
            '" data-ring-angle="' +
            angleDeg +
            '" style="left:' +
            leftPct +
            "%;top:" +
            topPct +
            '%;" aria-label="Rakit ' +
            item.name +
            " (" +
            window.JejakStore.formatRupiah(item.pricePerDay) +
            '/hari)">' +
            '<span class="camp-ring-node-img-wrap">' +
            '<img src="' +
            item.image +
            '" width="78" height="78" loading="lazy" alt="">' +
            "</span>" +
            '<span class="camp-ring-node-label">' +
            item.shortName +
            "</span>" +
            "</a>"
          );
        })
        .join("");

      // Bidirectional hover highlight antara Matras Melingkar & Grid 6 Alat (hanya di perangkat fine pointer)
      const finePointer =
        window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      if (finePointer && grid) {
        function setLinkedHover(gearId, active) {
          const selector = '[data-gear-link-id="' + gearId + '"]';
          document.querySelectorAll(selector).forEach(function (el) {
            el.classList.toggle("is-linked-hover", active);
          });
        }

        ringNodesWrap.querySelectorAll("[data-gear-link-id]").forEach(function (node) {
          const id = node.getAttribute("data-gear-link-id");
          node.addEventListener("mouseenter", function () { setLinkedHover(id, true); });
          node.addEventListener("mouseleave", function () { setLinkedHover(id, false); });
          node.addEventListener("focus", function () { setLinkedHover(id, true); });
          node.addEventListener("blur", function () { setLinkedHover(id, false); });
        });

        grid.querySelectorAll("[data-gear-link-id]").forEach(function (tile) {
          const id = tile.getAttribute("data-gear-link-id");
          tile.addEventListener("mouseenter", function () { setLinkedHover(id, true); });
          tile.addEventListener("mouseleave", function () { setLinkedHover(id, false); });
        });
      }
    }
  }

  /**
   * Scroll-linked Parallax (Section 2) & Circular Mat Convergence (Section 3)
   * Menggunakan transform/opacity langsung pada elemen (GPU-composited),
   * passive scroll + requestAnimationFrame, tanpa membajak scroll (no scroll-jacking),
   * dan otomatis dikunci ke posisi diam saat Reduced Motion aktif.
   */
  function initScrollChoreography() {
    const parallaxFrame = document.getElementById("editorialParallaxFrame");
    const carrierImg = document.getElementById("editorialCarrierImg");
    const floaters = parallaxFrame
      ? Array.prototype.slice.call(parallaxFrame.querySelectorAll("[data-scroll-parallax]"))
      : [];

    const convergeStage = document.getElementById("campConvergeStage");
    const ringMat = document.getElementById("campRingMat");
    const ringNodes = convergeStage
      ? Array.prototype.slice.call(convergeStage.querySelectorAll(".camp-ring-node"))
      : [];

    if (!parallaxFrame && !convergeStage) return;

    let rafId = null;

    function clamp01(v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    }

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function updateFrame() {
      rafId = null;
      const reduced = window.JejakMotion && window.JejakMotion.isReducedMotion();
      const vh = window.innerHeight || 800;
      const vw = window.innerWidth || 1200;

      // 1) Section 2: Scroll-linked parallax pada Carrier & 2 gear pendamping
      if (parallaxFrame && carrierImg) {
        if (reduced) {
          carrierImg.style.transform = "";
          floaters.forEach(function (el) { el.style.transform = ""; });
        } else {
          const rect = parallaxFrame.getBoundingClientRect();
          if (rect.bottom > -120 && rect.top < vh + 120) {
            // progress -1 (baru masuk dari bawah) -> 0 (tengah layar) -> +1 (keluar ke atas)
            const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.65);
            const norm = Math.max(-1, Math.min(1, centerOffset));
            const mobileDamp = vw < 576 ? 0.55 : 1;

            const carrierY = norm * 22 * mobileDamp;
            const carrierRot = -norm * 3.5 * mobileDamp;
            const carrierScale = 1 + (1 - Math.abs(norm)) * 0.035;
            carrierImg.style.transform =
              "translate3d(0, " +
              carrierY.toFixed(1) +
              "px, 0) rotate(" +
              carrierRot.toFixed(2) +
              "deg) scale(" +
              carrierScale.toFixed(3) +
              ")";

            floaters.forEach(function (el) {
              const py = parseFloat(el.getAttribute("data-py") || "24") * mobileDamp;
              const px = parseFloat(el.getAttribute("data-px") || "10") * mobileDamp;
              const prot = parseFloat(el.getAttribute("data-prot") || "10") * mobileDamp;
              const ty = norm * py;
              const tx = norm * px;
              const rot = norm * prot;
              el.style.transform =
                "translate3d(" +
                tx.toFixed(1) +
                "px, " +
                ty.toFixed(1) +
                "px, 0) rotate(" +
                rot.toFixed(2) +
                "deg)";
            });
          }
        }
      }

      // 2) Section 3: 6 Gear menyatu secara radial ke Matras Camp saat di-scroll
      if (convergeStage && ringMat && ringNodes.length > 0) {
        if (reduced) {
          ringMat.style.transform = "";
          ringNodes.forEach(function (node) {
            node.style.transform = "translate3d(-50%, -50%, 0)";
            node.style.opacity = "1";
          });
        } else {
          const rect = convergeStage.getBoundingClientRect();
          // Mulai menyatu saat bagian atas panggung masuk 95% tinggi layar, selesai 100% saat mencapai ~40% tinggi layar
          const rawP = clamp01((vh * 0.96 - rect.top) / (vh * 0.58));
          const eased = easeOutCubic(rawP);
          const remain = 1 - eased;
          const travelRadius = vw < 576 ? 62 : 108;

          const matScale = 0.92 + eased * 0.08;
          ringMat.style.transform = "scale(" + matScale.toFixed(3) + ")";

          ringNodes.forEach(function (node, idx) {
            const angleDeg = parseFloat(node.getAttribute("data-ring-angle") || "0");
            const rad = (angleDeg * Math.PI) / 180;
            const outX = Math.cos(rad) * travelRadius * remain;
            const outY = Math.sin(rad) * travelRadius * remain;
            const spinDir = idx % 2 === 0 ? 1 : -1;
            const rot = spinDir * 14 * remain;
            const scale = 0.86 + eased * 0.14;
            const opacity = 0.28 + eased * 0.72;

            node.style.transform =
              "translate3d(calc(-50% + " +
              outX.toFixed(1) +
              "px), calc(-50% + " +
              outY.toFixed(1) +
              "px), 0) rotate(" +
              rot.toFixed(2) +
              "deg) scale(" +
              scale.toFixed(3) +
              ")";
            node.style.opacity = opacity.toFixed(3);
          });
        }
      }
    }

    function scheduleUpdate() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateFrame);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    // Pantau perubahan mode Reduced Motion (tombol footer atau preferensi OS)
    if (window.MutationObserver) {
      const mo = new MutationObserver(scheduleUpdate);
      mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-reduced-motion"]
      });
    }
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (mq.addEventListener) mq.addEventListener("change", scheduleUpdate);
    }

    updateFrame();
  }

  function initHomePresetKits() {
    const container = document.getElementById("homeKitsContainer");
    if (!container || !window.JejakStore) return;

    const presets = window.JejakStore.getPresets().filter(function (p) {
      return p.id === "solo" || p.id === "grup";
    });

    container.innerHTML = presets
      .map(function (preset, idx) {
        const isFeatured = idx === 1;
        let totalDaily = 0;
        let totalWeight = 0;
        const rows = Object.keys(preset.items)
          .map(function (id) {
            const gear = window.JejakStore.getItemById(id);
            const qty = preset.items[id];
            if (!gear) return "";
            totalDaily += gear.pricePerDay * qty;
            totalWeight += gear.weightKg * qty;
            return (
              "<li><span>" +
              qty +
              "x " +
              gear.name +
              '</span><span class="tabular-nums">' +
              window.JejakStore.formatRupiah(gear.pricePerDay * qty) +
              "</span></li>"
            );
          })
          .join("");

        const twoDayTotal = totalDaily * (preset.days || 2);

        return (
          '<div class="col-lg-6" data-reveal-item>' +
          '<article class="kit-panel ' +
          (isFeatured ? "kit-panel-featured" : "") +
          '">' +
          "<div>" +
          '<span class="section-index" style="' +
          (isFeatured ? "color:#F07A48;" : "") +
          '">Paket 0' +
          (idx + 1) +
          " · Estimasi " +
          totalWeight.toFixed(2) +
          " kg</span>" +
          '<h3 class="kit-title">' +
          preset.name +
          "</h3>" +
          '<p class="kit-subtitle">' +
          preset.subtitle +
          "</p>" +
          '<ul class="kit-item-list">' +
          rows +
          "</ul>" +
          "</div>" +
          "<div>" +
          '<div class="d-flex flex-wrap justify-content-between align-items-baseline gap-2 mb-3">' +
          '<div><span class="small d-block" style="' +
          (isFeatured ? "color:#D5DCD6;" : "color:#3E4A43;") +
          '">Tarif 2 Hari 1 Malam</span>' +
          '<strong class="font-display tabular-nums" style="font-size:2rem;line-height:1;">' +
          window.JejakStore.formatRupiah(twoDayTotal) +
          "</strong></div>" +
          '<span class="small tabular-nums" style="' +
          (isFeatured ? "color:#D5DCD6;" : "color:#3E4A43;") +
          '">(' +
          window.JejakStore.formatRupiah(totalDaily) +
          "/hari)</span>" +
          "</div>" +
          '<button type="button" class="' +
          (isFeatured ? "btn-jg-primary w-100" : "btn-jg-outline-dark w-100") +
          '" data-load-preset="' +
          preset.id +
          '">Muat ke Perakit Gear</button>' +
          "</div>" +
          "</article>" +
          "</div>"
        );
      })
      .join("");

    container.querySelectorAll("[data-load-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const presetId = btn.getAttribute("data-load-preset");
        window.JejakStore.applyPreset(presetId);
        window.location.href = "booking.html?preset=" + encodeURIComponent(presetId);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initShowcase();
    initSixGearGrid();
    initScrollChoreography();
    initHomePresetKits();
  });
})();
