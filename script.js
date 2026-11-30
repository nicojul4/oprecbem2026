/* ==========================================================================
   Open Recruitment BEM Universitas Pradita 2026/2027 — Kabinet Kausa Cipta
   Modern Interactive Logic (Vanilla JavaScript)
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Stage Tips & Guidelines Data
     ------------------------------------------------------------------------ */
  const STAGE_TIPS = {
    1: {
      badge: "Tips Tahap 01 • Pendaftaran Online",
      text: "Siapkan tautan folder Google Drive berisi CV kreatif & scan KTM/KRS aktif dengan hak akses publik (Anyone with the link can view) sebelum mengirimkan formulir.",
    },
    2: {
      badge: "Info Tahap 02 • Seleksi Administrasi",
      text: "Tim PSDM BEM 2026 akan memverifikasi kesesuaian berkas, keaslian data, dan esai motivasi. Hasil verifikasi diumumkan pada 15–17 Desember 2026.",
    },
    3: {
      badge: "Persiapan Tahap 03 • Wawancara & FGD",
      text: "Pelajari visi misi BEM Kabinet Kausa Cipta serta fokus divisi pilihanmu. Siapkan gagasan solutif dan tunjukkan komitmen kolaborasi saat sesi FGD.",
    },
    4: {
      badge: "Info Tahap 04 • Pengumuman Resmi",
      text: "Kandidat terpilih akan dihubungi melalui WhatsApp resmi panitia dan diumumkan di portal ini serta Instagram @bem.pradita sebelum agenda Welcoming & Upgrading.",
    },
  };

  /* ------------------------------------------------------------------------
     2. DOM Element References
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const navLinks = document.querySelectorAll(".nav-link");
  const backToTopBtn = document.getElementById("backToTopBtn");
  const toastEl = document.getElementById("toast");

  const stageCards = document.querySelectorAll(".stage-card");
  const stageDetailBadge = document.getElementById("stageDetailBadge");
  const stageDetailText = document.getElementById("stageDetailText");

  let toastTimeout = null;

  /* ------------------------------------------------------------------------
     3. Helper Utilities
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     4. Countdown Timer
     ------------------------------------------------------------------------ */
  function initCountdown() {
    const daysEl = document.getElementById("cdDays");
    const hoursEl = document.getElementById("cdHours");
    const minutesEl = document.getElementById("cdMinutes");
    const secondsEl = document.getElementById("cdSeconds");
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    // Target: 14 Desember 2026 23:59:59 WIB; fallback rolling 14 days
    let targetDate = new Date("2026-12-14T23:59:59+07:00").getTime();
    if (Date.now() > targetDate) {
      targetDate = Date.now() + 14 * 24 * 60 * 60 * 1000;
    }

    function tick() {
      const diff = Math.max(0, targetDate - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      daysEl.textContent = String(days).padStart(2, "0");
      hoursEl.textContent = String(hours).padStart(2, "0");
      minutesEl.textContent = String(minutes).padStart(2, "0");
      secondsEl.textContent = String(seconds).padStart(2, "0");
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     5. Navigation, Mobile Drawer, Scrollspy & Back to Top
     ------------------------------------------------------------------------ */
  function initNavigation() {
    if (navToggle && mobileDrawer) {
      navToggle.addEventListener("click", () => {
        const isOpen = !mobileDrawer.hidden;
        mobileDrawer.hidden = isOpen;
        navToggle.setAttribute("aria-expanded", String(!isOpen));
        navToggle.classList.toggle("is-active", !isOpen);
      });

      mobileDrawer.querySelectorAll("a, button").forEach((el) => {
        el.addEventListener("click", () => {
          mobileDrawer.hidden = true;
          navToggle.setAttribute("aria-expanded", "false");
          navToggle.classList.remove("is-active");
        });
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 780 && !mobileDrawer.hidden) {
          mobileDrawer.hidden = true;
          navToggle.setAttribute("aria-expanded", "false");
          navToggle.classList.remove("is-active");
        }
      });
    }

    // Hero Floating Pills -> Smooth scroll to respective card
    document.querySelectorAll(".simfoni-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        const divisi = pill.dataset.divisi;
        const targetCard = document.getElementById(`card-${divisi}`);
        if (targetCard) {
          targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
          targetCard.classList.add("is-highlighted");
          setTimeout(() => targetCard.classList.remove("is-highlighted"), 1600);
        } else {
          const deptSection = document.getElementById("departemen");
          if (deptSection) {
            deptSection.scrollIntoView({ behavior: "smooth" });
          }
        }
        showToast(`Melihat fokus ${pill.textContent.trim()}`);
      });
    });

    // Scrollspy & Back-to-Top Button
    const sectionIds = ["beranda", "alur-seleksi", "departemen", "faq", "formulir"];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    window.addEventListener(
      "scroll",
      () => {
        const scrollY = window.scrollY;
        if (backToTopBtn) {
          backToTopBtn.hidden = scrollY < 450;
        }

        let currentId = "beranda";
        for (const sec of sections) {
          if (scrollY >= sec.offsetTop - 140) {
            currentId = sec.id;
          }
        }

        navLinks.forEach((link) => {
          const href = link.getAttribute("href");
          link.classList.toggle("active", href === `#${currentId}`);
        });
      },
      { passive: true }
    );

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Timeline Interactive Stages
     ------------------------------------------------------------------------ */
  function initTimeline() {
    stageCards.forEach((card) => {
      const activate = () => {
        stageCards.forEach((c) => {
          c.classList.remove("stage-card--active");
          c.setAttribute("aria-pressed", "false");
        });
        card.classList.add("stage-card--active");
        card.setAttribute("aria-pressed", "true");

        const stageNum = Number(card.dataset.stage);
        const info = STAGE_TIPS[stageNum];
        if (info && stageDetailBadge && stageDetailText) {
          stageDetailBadge.textContent = info.badge;
          stageDetailText.innerHTML = info.text;
        }
      };

      card.addEventListener("click", activate);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Department Cards Action
     ------------------------------------------------------------------------ */
  function initDepartmentActions() {
    document.querySelectorAll(".btn-pick-divisi").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dept = btn.dataset.deptName || "Divisi";
        showToast(`Membuka pendaftaran Google Form (${dept})...`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. FAQ Accordion
     ------------------------------------------------------------------------ */
  function initAccordion() {
    const items = document.querySelectorAll(".accordion-item");
    items.forEach((item) => {
      const trigger = item.querySelector(".accordion-trigger");
      if (!trigger) return;

      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        // Close others for clean focus
        items.forEach((other) => {
          if (other !== item) {
            other.classList.remove("is-open");
            const otherBtn = other.querySelector(".accordion-trigger");
            if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
          }
        });

        item.classList.toggle("is-open", !isOpen);
        trigger.setAttribute("aria-expanded", String(!isOpen));
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Google Form Iframe Loader
     ------------------------------------------------------------------------ */
  function initGoogleFormIframe() {
    const iframe = document.getElementById("gformIframe");
    const skeleton = document.getElementById("gformSkeleton");
    if (!iframe || !skeleton) return;

    iframe.addEventListener("load", () => {
      skeleton.classList.add("is-loaded");
      setTimeout(() => {
        skeleton.style.display = "none";
      }, 350);
    });
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initCountdown();
    initNavigation();
    initTimeline();
    initDepartmentActions();
    initAccordion();
    initGoogleFormIframe();
  });
})();
