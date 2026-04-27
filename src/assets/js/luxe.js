/**
 * Luxe Store — vanilla JS: countdown, carousels, drawer, toasts, newsletter, back-to-top, localStorage, IO.
 * Loaded via webpack app bundle.
 */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => [].slice.call((root || document).querySelectorAll(sel));

  function debounce(fn, wait) {
    let t;
    return function () {
      const ctx = this;
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(function () {
        fn.apply(ctx, args);
      }, wait);
    };
  }

  const STORAGE_RECENT = "luxe::recent";

  function initCountdown() {
    const el = $("[data-luxe-countdown]");
    if (!el) return;
    const endIso = el.getAttribute("data-end");
    if (!endIso) return;
    const end = new Date(endIso).getTime();
    const daysEl = $("[data-cd-days]", el);
    const hEl = $("[data-cd-hours]", el);
    const mEl = $("[data-cd-minutes]", el);
    const sEl = $("[data-cd-seconds]", el);
    function tick() {
      const now = Date.now();
      let diff = Math.max(0, end - now);
      const s = Math.floor(diff / 1000);
      const days = Math.floor(s / 86400);
      const h = Math.floor((s % 86400) / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
      if (hEl) hEl.textContent = String(h).padStart(2, "0");
      if (mEl) mEl.textContent = String(m).padStart(2, "0");
      if (sEl) sEl.textContent = String(sec).padStart(2, "0");
      if (diff <= 0) return;
      requestAnimationFrame(function () {
        setTimeout(tick, 1000);
      });
    }
    tick();
  }

  function initTopbar() {
    const bar = $("[data-luxe-topbar]");
    if (!bar) return;
    const dismiss = $("[data-luxe-topbar-close]", bar);
    if (dismiss) {
      dismiss.addEventListener("click", function () {
        bar.setAttribute("hidden", "");
        try {
          sessionStorage.setItem("luxe-topbar-closed", "1");
        } catch (e) {}
      });
    }
    try {
      if (sessionStorage.getItem("luxe-topbar-closed")) bar.setAttribute("hidden", "");
    } catch (e) {}
  }

  function initHeaderScroll() {
    const header = $("[data-luxe-header]");
    if (!header) return;
    const onScroll = function () {
      if (window.scrollY > 40) header.classList.add("luxe-header--scrolled");
      else header.classList.remove("luxe-header--scrolled");
    };
    onScroll();
    window.addEventListener("scroll", debounce(onScroll, 16), { passive: true });
  }

  function initBackToTop() {
    const btn = $("[data-luxe-backtop]");
    if (!btn) return;
    const toggle = function () {
      if (window.scrollY > 400) btn.classList.add("luxe-backtop--visible");
      else btn.classList.remove("luxe-backtop--visible");
    };
    window.addEventListener("scroll", debounce(toggle, 100), { passive: true });
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function showToast(msg, type) {
    const host = $("[data-luxe-toast-host]");
    if (!host) return;
    const t = document.createElement("div");
    t.className = "luxe-toast" + (type ? " luxe-toast--" + type : "");
    t.setAttribute("role", "status");
    t.textContent = msg;
    host.appendChild(t);
    setTimeout(function () {
      t.classList.add("luxe-toast--in");
    }, 10);
    setTimeout(function () {
      t.classList.remove("luxe-toast--in");
      setTimeout(function () {
        t.remove();
      }, 300);
    }, 3000);
  }

  function initCartDrawer() {
    const toggleBtns = $$("[data-luxe-cart-open]");
    const drawer = $("[data-luxe-cart-drawer]");
    const closeBtn = $("[data-luxe-cart-close]");
    const overlay = $("[data-luxe-overlay]");
    function open() {
      if (drawer) {
        drawer.classList.add("luxe-cart-drawer--open");
        document.body.classList.add("luxe-noscroll");
      }
      if (overlay) overlay.classList.add("luxe-overlay--visible");
    }
    function close() {
      if (drawer) {
        drawer.classList.remove("luxe-cart-drawer--open");
        document.body.classList.remove("luxe-noscroll");
      }
      if (overlay) overlay.classList.remove("luxe-overlay--visible");
    }
    toggleBtns.forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        open();
      });
    });
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (overlay) overlay.addEventListener("click", close);
  }

  function initNewsletterPopup() {
    const pop = $("[data-luxe-newsletter-popup]");
    if (!pop) return;
    try {
      if (localStorage.getItem("luxe-newsletter-dismissed")) return;
    } catch (e) {}
    const show = function () {
      pop.classList.add("luxe-nl--visible");
    };
    setTimeout(show, 5000);
    document.addEventListener("mouseout", function (e) {
      if (!e.relatedTarget && e.clientY < 10) show();
    });
    $("[data-luxe-nl-close]", pop)?.addEventListener("click", function () {
      pop.classList.remove("luxe-nl--visible");
      try {
        localStorage.setItem("luxe-newsletter-dismissed", "1");
      } catch (e) {}
    });
  }

  function initBrandsMarquee() {
    const row = $("[data-luxe-brands]");
    if (!row) return;
    const track = $("[data-luxe-brands-track]", row);
    if (track) {
      row.addEventListener("mouseenter", function () {
        track.classList.add("luxe-brands-track--paused");
      });
      row.addEventListener("mouseleave", function () {
        track.classList.remove("luxe-brands-track--paused");
      });
    }
  }

  function initTestimonialSlider() {
    const root = $("[data-luxe-testimonials]");
    if (!root) return;
    const slides = $$(".luxe-testimonial", root);
    if (!slides.length) return;
    let i = 0;
    setInterval(function () {
      slides[i].classList.remove("luxe-testimonial--active");
      i = (i + 1) % slides.length;
      slides[i].classList.add("luxe-testimonial--active");
    }, 5000);
  }

  function initIOReveal() {
    if (!("IntersectionObserver" in window)) return;
    const els = $$("[data-luxe-reveal]");
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("luxe-revealed");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.05 }
    );
    els.forEach(function (el) {
      io.observe(el);
    });
  }

  function addRecentProduct(product) {
    if (!product || !product.id) return;
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem(STORAGE_RECENT) || "[]");
    } catch (e) {}
    list = list.filter(function (p) {
      return p.id !== product.id;
    });
    list.unshift(product);
    list = list.slice(0, 8);
    try {
      localStorage.setItem(STORAGE_RECENT, JSON.stringify(list));
    } catch (e) {}
  }

  function tryCaptureRecentFromPage() {
    const el = $("[data-luxe-product-json]");
    if (!el) return;
    try {
      const p = JSON.parse(el.textContent || "{}");
      if (p.id) addRecentProduct(p);
    } catch (e) {}
  }

  function initQuickView() {
    document.addEventListener("click", function (e) {
      const t = e.target.closest("[data-luxe-quickview]");
      if (!t) return;
      e.preventDefault();
      const id = t.getAttribute("data-product-id");
      const modal = $("[data-luxe-quickview-modal]");
      if (modal) {
        modal.classList.add("luxe-modal--open");
        modal.setAttribute("data-product-id", id || "");
      }
    });
    $("[data-luxe-qv-close]")?.addEventListener("click", function () {
      $("[data-luxe-quickview-modal]")?.classList.remove("luxe-modal--open");
    });
  }

  function onReady() {
    initCountdown();
    initTopbar();
    initHeaderScroll();
    initBackToTop();
    initCartDrawer();
    initNewsletterPopup();
    initBrandsMarquee();
    initTestimonialSlider();
    initIOReveal();
    tryCaptureRecentFromPage();
    initQuickView();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();
