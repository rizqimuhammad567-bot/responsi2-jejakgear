/**
 * JejakGear Motion Engine (Vanilla JS, Zero Dependency)
 * Mengimplementasikan 8 pola gerak terukur (berdasarkan prinsip Emil Kowalski):
 * 1. Shared element (FLIP expansion dari kartu ke detail)
 * 2. Spring (fisika per interruptible untuk hero & gear builder)
 * 3. Morph (transisi tombol -> loading -> sukses centang -> kembali)
 * 4. Stagger (jeda 40ms terbatas untuk scroll reveal pertama kali)
 * 5. Layout animation (FLIP smooth glide saat filter, sort, & ubah isi tray)
 * 6. Rolling numbers (digit bergulir halus untuk harga Rupiah & berat kg)
 * 7. Exit animation (masuk 250ms, keluar lebih cepat 150ms)
 * 8. Reduced motion (otomatis hormati OS + kontrol opsional, ganti gerak besar jadi fade)
 */
(function () {
  const REDUCED_STORAGE_KEY = "jejakgear_reduced_motion_v1";
  const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
  const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

  const numberFrames = new WeakMap();
  const activeSprings = new WeakMap();

  function isReducedMotion() {
    if (document.documentElement.getAttribute("data-reduced-motion") === "true") {
      return true;
    }
    return Boolean(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function applyReducedMotionPref(enabled, persist) {
    if (enabled) {
      document.documentElement.setAttribute("data-reduced-motion", "true");
    } else {
      document.documentElement.removeAttribute("data-reduced-motion");
    }
    if (persist) {
      try {
        localStorage.setItem(REDUCED_STORAGE_KEY, enabled ? "true" : "false");
      } catch (_e) {
        // Abaikan jika localStorage dibatasi
      }
    }
    document.querySelectorAll("[data-motion-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", enabled ? "true" : "false");
      btn.textContent = enabled ? "Gerakan: Kurangi (Aktif)" : "Gerakan: Penuh";
    });
  }

  function initReducedMotionToggle() {
    let saved = null;
    try {
      saved = localStorage.getItem(REDUCED_STORAGE_KEY);
    } catch (_e) {
      saved = null;
    }
    const osPref = Boolean(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    const initial = saved !== null ? saved === "true" : osPref;
    applyReducedMotionPref(initial, false);

    document.querySelectorAll("[data-motion-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const next = document.documentElement.getAttribute("data-reduced-motion") !== "true";
        applyReducedMotionPref(next, true);
      });
    });
  }

  /**
   * 02 / SPRING: Damped harmonic spring solver (60-120fps, interruptible)
   * Menganimasikan { x, y, scale, rotate, opacity } dengan fisika per alami.
   */
  function springAnimate(el, fromState, toState, opts) {
    if (!el) return { cancel: function () {} };

    const prev = activeSprings.get(el);
    if (prev && typeof prev.cancel === "function") {
      prev.cancel();
    }

    const options = opts || {};
    if (isReducedMotion()) {
      el.style.transform = "";
      if (toState.opacity !== undefined) el.style.opacity = String(toState.opacity);
      if (el.animate && fromState.opacity !== undefined) {
        const fade = el.animate(
          [{ opacity: fromState.opacity }, { opacity: toState.opacity !== undefined ? toState.opacity : 1 }],
          { duration: 160, easing: "ease-out", fill: "both" }
        );
        activeSprings.set(el, { cancel: function () { fade.cancel(); } });
      }
      return { cancel: function () {} };
    }

    const stiffness = options.stiffness || 300;
    const damping = options.damping || 24;
    const mass = options.mass || 1;
    const keys = ["x", "y", "scale", "rotate", "opacity"];

    const state = {};
    const target = {};
    const velocity = {};
    keys.forEach(function (k) {
      const def = k === "scale" || k === "opacity" ? 1 : 0;
      state[k] = fromState[k] !== undefined ? fromState[k] : def;
      target[k] = toState[k] !== undefined ? toState[k] : def;
      velocity[k] = (options.velocity && options.velocity[k]) || 0;
    });

    let rafId = 0;
    let lastTime = performance.now();
    let cancelled = false;

    function renderFrame() {
      const tf =
        "translate3d(" +
        state.x.toFixed(2) +
        "px, " +
        state.y.toFixed(2) +
        "px, 0) scale(" +
        state.scale.toFixed(4) +
        ") rotate(" +
        state.rotate.toFixed(2) +
        "deg)";
      el.style.transform = tf;
      el.style.opacity = String(Math.max(0, Math.min(1, state.opacity)));
    }

    renderFrame();

    function step(now) {
      if (cancelled) return;
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      let settled = true;
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const disp = state[k] - target[k];
        const force = -stiffness * disp - damping * velocity[k];
        const acc = force / mass;
        velocity[k] += acc * dt;
        state[k] += velocity[k] * dt;

        const tolPos = k === "scale" || k === "opacity" ? 0.002 : 0.15;
        const tolVel = k === "scale" || k === "opacity" ? 0.01 : 0.4;
        if (Math.abs(state[k] - target[k]) > tolPos || Math.abs(velocity[k]) > tolVel) {
          settled = false;
        }
      }

      if (settled) {
        el.style.transform = "";
        el.style.opacity = String(target.opacity);
        activeSprings.delete(el);
        if (typeof options.onComplete === "function") options.onComplete();
        return;
      }

      renderFrame();
      rafId = requestAnimationFrame(step);
    }

    rafId = requestAnimationFrame(step);

    const handle = {
      cancel: function () {
        cancelled = true;
        cancelAnimationFrame(rafId);
      }
    };
    activeSprings.set(el, handle);
    return handle;
  }

  /**
   * 05 / LAYOUT ANIMATION (FLIP): Menggeser item secara halus ke posisi barunya
   */
  function captureRects(container, itemSelector, keyAttr) {
    const map = new Map();
    if (!container) return map;
    container.querySelectorAll(itemSelector).forEach(function (node) {
      const key = node.getAttribute(keyAttr);
      if (key) {
        map.set(key, node.getBoundingClientRect());
      }
    });
    return map;
  }

  function playFlip(container, itemSelector, keyAttr, prevRects, opts) {
    if (!container || !prevRects || prevRects.size === 0) return;
    const options = opts || {};
    const duration = options.duration || 260;
    const reduced = isReducedMotion();

    container.querySelectorAll(itemSelector).forEach(function (node) {
      const key = node.getAttribute(keyAttr);
      if (!key) return;
      const prev = prevRects.get(key);
      if (!prev) {
        // Item baru masuk: spring pop lembut (scale 0.92, bukan scale 0)
        if (reduced) {
          if (node.animate) {
            node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
          }
        } else if (options.springNew) {
          springAnimate(
            node,
            { y: -16, scale: 0.9, opacity: 0.1 },
            { y: 0, scale: 1, opacity: 1 },
            { stiffness: 360, damping: 22 }
          );
        } else if (node.animate) {
          node.animate(
            [
              { opacity: 0, transform: "scale(0.95) translateY(8px)" },
              { opacity: 1, transform: "scale(1) translateY(0)" }
            ],
            { duration: 240, easing: EASE_OUT }
          );
        }
        return;
      }

      if (reduced) return;

      const next = node.getBoundingClientRect();
      const dx = prev.left - next.left;
      const dy = prev.top - next.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

      if (node.animate) {
        node.animate(
          [
            { transform: "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0)" },
            { transform: "translate3d(0, 0, 0)" }
          ],
          { duration: duration, easing: EASE_OUT }
        );
      }
    });
  }

  /**
   * 06 / ROLLING NUMBERS: Menggulir angka Rupiah/bobot secara mulus dengan tabular-nums
   */
  function rollNumber(el, targetValue, formatter, durationMs) {
    if (!el) return;
    const prevRaf = numberFrames.get(el);
    if (prevRaf) cancelAnimationFrame(prevRaf);

    const end = Number(targetValue) || 0;
    const prevAttr = el.getAttribute("data-num-val");
    const start = prevAttr !== null ? Number(prevAttr) : end;
    el.setAttribute("data-num-val", String(end));

    if (isReducedMotion() || prevAttr === null || Math.abs(end - start) < 0.001) {
      el.textContent = formatter(end);
      return;
    }

    const duration = durationMs || 280;
    const t0 = performance.now();

    function tick(now) {
      const p = Math.min(1, (now - t0) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - p, 3);
      const current = start + (end - start) * eased;
      el.textContent = formatter(p >= 1 ? end : current);
      if (p < 1) {
        numberFrames.set(el, requestAnimationFrame(tick));
      } else {
        numberFrames.delete(el);
      }
    }

    numberFrames.set(el, requestAnimationFrame(tick));
  }

  /**
   * Pop halus untuk badge counter saat angkanya berubah
   */
  function pulseBadge(el) {
    if (!el || !el.animate) return;
    if (isReducedMotion()) return;
    el.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.22)" },
        { transform: "scale(1)" }
      ],
      { duration: 240, easing: EASE_OUT }
    );
  }

  /**
   * 03 / MORPH BUTTON: Idle -> Loading Spinner -> Success Checkmark -> Idle
   */
  function setButtonMorph(btn, state, labelText) {
    if (!btn) return;
    btn.setAttribute("data-morph-state", state);

    if (state === "loading") {
      btn.disabled = true;
      btn.innerHTML =
        '<span class="morph-icon morph-spinner" aria-hidden="true"></span>' +
        "<span>" + (labelText || "Menyimpan...") + "</span>";
    } else if (state === "success") {
      btn.disabled = true;
      btn.innerHTML =
        '<svg class="morph-check-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<path class="morph-check-path" d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        "</svg>" +
        "<span>" + (labelText || "Berhasil Dicatat") + "</span>";
    } else if (state === "error") {
      btn.disabled = false;
      btn.textContent = labelText || "Coba Kirim Ulang";
      if (!isReducedMotion() && btn.animate) {
        btn.animate(
          [
            { transform: "translateX(0)" },
            { transform: "translateX(-6px)" },
            { transform: "translateX(6px)" },
            { transform: "translateX(-4px)" },
            { transform: "translateX(3px)" },
            { transform: "translateX(0)" }
          ],
          { duration: 260, easing: "ease-out" }
        );
      }
    } else {
      btn.disabled = false;
      btn.removeAttribute("data-morph-state");
      btn.textContent = labelText || "Kirim";
    }
  }

  /**
   * 04 / STAGGER SCROLL REVEAL: Jeda 40ms terbatas (maks 6 item) saat pertama masuk viewport
   */
  function initScrollReveal() {
    const groups = document.querySelectorAll("[data-reveal-group]");
    if (groups.length === 0) return;

    if (isReducedMotion() || !("IntersectionObserver" in window)) {
      groups.forEach(function (g) {
        g.classList.add("is-revealed");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const group = entry.target;
          const items = group.querySelectorAll("[data-reveal-item]");
          items.forEach(function (item, idx) {
            // Non-uniform decaying stagger (~40ms, capped at item 6 so total <= 240ms)
            const clampedIdx = Math.min(idx, 5);
            const delay = clampedIdx * 42;
            item.style.setProperty("--reveal-delay", delay + "ms");
          });
          group.classList.add("is-revealed");
          observer.unobserve(group);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    groups.forEach(function (g) {
      observer.observe(g);
    });
  }

  /**
   * 07 / EXIT ANIMATION (Masuk 250ms, Keluar 150ms) untuk elemen tampil/hilang
   */
  function animateEnter(el, direction) {
    if (!el) return;
    el.hidden = false;
    if (!el.animate) return;
    if (isReducedMotion()) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      return;
    }
    const yFrom = direction === "bottom" ? "100%" : "12px";
    const scaleFrom = direction === "bottom" ? 1 : 0.97;
    el.animate(
      [
        { opacity: 0, transform: "translateY(" + yFrom + ") scale(" + scaleFrom + ")" },
        { opacity: 1, transform: "translateY(0) scale(1)" }
      ],
      { duration: 250, easing: EASE_OUT }
    );
  }

  function animateExit(el, direction, onDone) {
    if (!el || el.hidden) {
      if (typeof onDone === "function") onDone();
      return;
    }
    if (!el.animate) {
      el.hidden = true;
      if (typeof onDone === "function") onDone();
      return;
    }
    if (isReducedMotion()) {
      const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "ease-out" });
      a.onfinish = function () {
        el.hidden = true;
        if (typeof onDone === "function") onDone();
      };
      return;
    }
    const yTo = direction === "bottom" ? "100%" : "8px";
    const scaleTo = direction === "bottom" ? 1 : 0.95;
    const anim = el.animate(
      [
        { opacity: 1, transform: "translateY(0) scale(1)" },
        { opacity: 0, transform: "translateY(" + yTo + ") scale(" + scaleTo + ")" }
      ],
      { duration: 150, easing: EASE_OUT }
    );
    anim.onfinish = function () {
      el.hidden = true;
      if (typeof onDone === "function") onDone();
    };
  }

  /**
   * 01 / SHARED ELEMENT TRANSITION: Mengembangkan modal detail dari posisi gambar kartu asal
   */
  function openSharedModal(modalEl, panelEl, sourceEl) {
    if (!modalEl || !panelEl) return;
    const sourceRect = sourceEl ? sourceEl.getBoundingClientRect() : null;
    modalEl.hidden = false;
    document.body.style.overflow = "hidden";

    if (isReducedMotion() || !sourceRect || !panelEl.animate) {
      if (panelEl.animate) {
        panelEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
      }
      return;
    }

    const targetRect = panelEl.getBoundingClientRect();
    const dx = sourceRect.left + sourceRect.width / 2 - (targetRect.left + targetRect.width / 2);
    const dy = sourceRect.top + sourceRect.height / 2 - (targetRect.top + targetRect.height / 2);
    const sx = Math.max(0.42, Math.min(0.95, sourceRect.width / targetRect.width));
    const sy = Math.max(0.42, Math.min(0.95, sourceRect.height / targetRect.height));

    const backdrop = modalEl.querySelector(".jg-modal-backdrop");
    if (backdrop && backdrop.animate) {
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    }

    panelEl.animate(
      [
        {
          opacity: 0.4,
          transform:
            "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0) scale(" + sx.toFixed(3) + ", " + sy.toFixed(3) + ")"
        },
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1, 1)" }
      ],
      { duration: 280, easing: EASE_OUT }
    );
  }

  function closeSharedModal(modalEl, panelEl, sourceEl, onDone) {
    if (!modalEl || modalEl.hidden) return;
    const finish = function () {
      modalEl.hidden = true;
      document.body.style.overflow = "";
      if (typeof onDone === "function") onDone();
    };

    if (isReducedMotion() || !panelEl || !panelEl.animate) {
      finish();
      return;
    }

    const backdrop = modalEl.querySelector(".jg-modal-backdrop");
    if (backdrop && backdrop.animate) {
      backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: "ease-out" });
    }

    let toTransform = "translate3d(0, 14px, 0) scale(0.94)";
    if (sourceEl && document.body.contains(sourceEl)) {
      const sRect = sourceEl.getBoundingClientRect();
      const tRect = panelEl.getBoundingClientRect();
      if (sRect.width > 0 && tRect.width > 0) {
        const dx = sRect.left + sRect.width / 2 - (tRect.left + tRect.width / 2);
        const dy = sRect.top + sRect.height / 2 - (tRect.top + tRect.height / 2);
        const sx = Math.max(0.42, Math.min(0.95, sRect.width / tRect.width));
        const sy = Math.max(0.42, Math.min(0.95, sRect.height / tRect.height));
        toTransform =
          "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0) scale(" + sx.toFixed(3) + ", " + sy.toFixed(3) + ")";
      }
    }

    // Exit animation lebih cepat dari masuk: 160ms
    const anim = panelEl.animate(
      [
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1, 1)" },
        { opacity: 0, transform: toTransform }
      ],
      { duration: 160, easing: EASE_OUT }
    );
    anim.onfinish = finish;
  }

  /**
   * Sliding active pill indicator di belakang grup tab/preset
   */
  function syncSlidingIndicator(groupEl, activeBtn) {
    if (!groupEl || !activeBtn) return;
    let pill = groupEl.querySelector(".sliding-pill-bg");
    if (!pill) {
      pill = document.createElement("span");
      pill.className = "sliding-pill-bg";
      pill.setAttribute("aria-hidden", "true");
      groupEl.prepend(pill);
    }
    const left = activeBtn.offsetLeft;
    const top = activeBtn.offsetTop;
    const width = activeBtn.offsetWidth;
    const height = activeBtn.offsetHeight;
    pill.style.width = width + "px";
    pill.style.height = height + "px";
    pill.style.transform = "translate3d(" + left + "px, " + top + "px, 0)";
  }

  /**
   * Smooth Accordion (Masuk 250ms, Keluar 150ms) untuk elemen <details class="faq-item">
   */
  function initSmoothAccordions() {
    document.querySelectorAll("details.faq-item").forEach(function (details) {
      const summary = details.querySelector("summary");
      const content = details.querySelector(".faq-answer");
      if (!summary || !content) return;

      let runningAnim = null;

      summary.addEventListener("click", function (e) {
        if (isReducedMotion()) return;
        e.preventDefault();
        if (runningAnim) runningAnim.cancel();

        if (details.open) {
          // Exit lebih cepat (150ms)
          const startH = content.offsetHeight;
          runningAnim = content.animate(
            [
              { height: startH + "px", opacity: 1, paddingTop: "14px", paddingBottom: "18px" },
              { height: "0px", opacity: 0, paddingTop: "0px", paddingBottom: "0px" }
            ],
            { duration: 150, easing: EASE_OUT }
          );
          content.style.overflow = "hidden";
          runningAnim.onfinish = function () {
            details.open = false;
            content.style.overflow = "";
            runningAnim = null;
          };
        } else {
          // Enter (250ms)
          details.open = true;
          const endH = content.offsetHeight;
          content.style.overflow = "hidden";
          runningAnim = content.animate(
            [
              { height: "0px", opacity: 0, paddingTop: "0px", paddingBottom: "0px" },
              { height: endH + "px", opacity: 1, paddingTop: "14px", paddingBottom: "18px" }
            ],
            { duration: 250, easing: EASE_OUT }
          );
          runningAnim.onfinish = function () {
            content.style.overflow = "";
            runningAnim = null;
          };
        }
      });
    });
  }

  /**
   * Press-and-Hold Auto-Repeat untuk tombol stepper (- / +)
   * Bekerja di mouse & sentuh tanpa konflik dengan klik biasa atau keyboard (Enter/Space).
   * - Jeda awal 360ms agar tap cepat tidak dobel
   * - Auto-repeat 120ms lalu mempercepat ke 75ms jika ditahan lebih lama
   * - Aman saat DOM/tombol di-update, otomatis berhenti di batas min/max atau pointerup
   */
  function bindHoldRepeat(rootEl, buttonSelector, stepFn) {
    if (!rootEl) return;

    let holdDelayTimer = null;
    let holdTickTimer = null;
    let activeBtn = null;
    let activeKey = null;
    let pointerDownId = null;
    let suppressNextClick = false;
    let tickCount = 0;

    function stopHold() {
      if (holdDelayTimer) {
        clearTimeout(holdDelayTimer);
        holdDelayTimer = null;
      }
      if (holdTickTimer) {
        clearTimeout(holdTickTimer);
        holdTickTimer = null;
      }
      if (activeBtn) {
        activeBtn.classList.remove("is-holding");
        activeBtn = null;
      }
      activeKey = null;
      pointerDownId = null;
      tickCount = 0;
    }

    function scheduleTick() {
      const interval = tickCount >= 4 ? 75 : 120;
      holdTickTimer = setTimeout(function () {
        if (!activeKey) return;
        tickCount++;
        const keepGoing = stepFn(activeKey, true);
        if (keepGoing === false) {
          stopHold();
          return;
        }
        scheduleTick();
      }, interval);
    }

    rootEl.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const btn = e.target && e.target.closest ? e.target.closest(buttonSelector) : null;
      if (!btn || btn.disabled) return;

      stopHold();
      const key = {
        action: btn.getAttribute("data-inc")
          ? "inc"
          : btn.getAttribute("data-dec")
          ? "dec"
          : btn.getAttribute("data-step-inc")
          ? "inc"
          : btn.getAttribute("data-step-dec")
          ? "dec"
          : btn.id,
        id:
          btn.getAttribute("data-inc") ||
          btn.getAttribute("data-dec") ||
          btn.getAttribute("data-step-inc") ||
          btn.getAttribute("data-step-dec") ||
          btn.id
      };

      activeBtn = btn;
      activeKey = key;
      pointerDownId = e.pointerId;
      suppressNextClick = true;
      btn.classList.add("is-holding");

      const keepGoing = stepFn(key, false);
      if (keepGoing === false) {
        stopHold();
        return;
      }

      holdDelayTimer = setTimeout(function () {
        if (!activeKey) return;
        scheduleTick();
      }, 360);
    });

    rootEl.addEventListener("contextmenu", function (e) {
      const btn = e.target && e.target.closest ? e.target.closest(buttonSelector) : null;
      if (btn) e.preventDefault();
    });

    rootEl.addEventListener("click", function (e) {
      const btn = e.target && e.target.closest ? e.target.closest(buttonSelector) : null;
      if (!btn || btn.disabled) return;
      // Jika sudah ditangani pointerdown, abaikan click pasangannya;
      // jika dipicu keyboard (Enter/Space, e.detail === 0), tetap jalankan normal!
      if (suppressNextClick && e.detail !== 0) {
        suppressNextClick = false;
        e.preventDefault();
        return;
      }
      suppressNextClick = false;
      const key = {
        action: btn.getAttribute("data-inc")
          ? "inc"
          : btn.getAttribute("data-dec")
          ? "dec"
          : btn.getAttribute("data-step-inc")
          ? "inc"
          : btn.getAttribute("data-step-dec")
          ? "dec"
          : btn.id,
        id:
          btn.getAttribute("data-inc") ||
          btn.getAttribute("data-dec") ||
          btn.getAttribute("data-step-inc") ||
          btn.getAttribute("data-step-dec") ||
          btn.id
      };
      stepFn(key, false);
    });

    window.addEventListener("pointerup", function (e) {
      if (pointerDownId !== null && e.pointerId === pointerDownId) {
        stopHold();
      }
    });
    window.addEventListener("pointercancel", stopHold);
    window.addEventListener("blur", stopHold);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initReducedMotionToggle();
    requestAnimationFrame(initScrollReveal);
    initSmoothAccordions();
  });

  window.JejakMotion = {
    EASE_OUT: EASE_OUT,
    EASE_IN_OUT: EASE_IN_OUT,
    isReducedMotion: isReducedMotion,
    springAnimate: springAnimate,
    captureRects: captureRects,
    playFlip: playFlip,
    rollNumber: rollNumber,
    pulseBadge: pulseBadge,
    setButtonMorph: setButtonMorph,
    animateEnter: animateEnter,
    animateExit: animateExit,
    openSharedModal: openSharedModal,
    closeSharedModal: closeSharedModal,
    syncSlidingIndicator: syncSlidingIndicator,
    bindHoldRepeat: bindHoldRepeat
  };
})();
