/* ==========================================================================
   Open Recruitment BEM Universitas Pradita 2026/2027 — Kabinet Kausa Cipta
   Modern Interactive Logic (Vanilla JavaScript)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "bem_pradita_2026_demo_status";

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

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function getDemoSubmissions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage error
    }

    // Default verified seed for testing the demo lookup
    const seed = [
      {
        code: "KSC-2026-0001",
        fullName: "Nadia Kusuma Wardhani",
        nim: "2024010012",
        faculty: "Fakultas Teknik & Desain",
        major: "Sistem Informasi",
        batch: "2024",
        email: "nadia.kusuma@student.pradita.ac.id",
        dept1: "Divisi Media Kreatif",
        dept2: "Divisi Internal",
        status: "Lolos Seleksi Administrasi (Jadwal Wawancara Dikirim)",
        statusType: "success",
      },
    ];

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    } catch {
      // Ignore
    }
    return seed;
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
     9. Status Modal & Verification Lookup
     ------------------------------------------------------------------------ */
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function initModals() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        closeModal(modal);
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not([hidden])").forEach((m) => closeModal(m));
      }
    });

    // Modal Trigger Buttons
    const openStatusBtns = [
      document.getElementById("openStatusModalBtn"),
      document.getElementById("openStatusModalMobileBtn"),
    ];
    openStatusBtns.forEach((btn) => {
      if (btn) {
        btn.addEventListener("click", () => openModal("statusModal"));
      }
    });

    // Status Lookup Form
    const statusLookupForm = document.getElementById("statusLookupForm");
    const statusResultBox = document.getElementById("statusResultBox");
    const statusQueryInput = document.getElementById("statusQueryInput");

    if (statusLookupForm && statusResultBox && statusQueryInput) {
      statusLookupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const query = statusQueryInput.value.trim().toLowerCase();
        if (!query) return;

        const records = getDemoSubmissions();
        const found = records.find(
          (r) =>
            r.code.toLowerCase() === query ||
            r.nim.toLowerCase() === query ||
            r.fullName.toLowerCase().includes(query)
        );

        statusResultBox.hidden = false;
        if (!found) {
          statusResultBox.innerHTML = `
            <div style="display:flex; align-items:flex-start; gap:0.6rem;">
              <div style="color:#d97706; font-size:1.1rem; line-height:1;">ℹ</div>
              <div>
                <strong style="color:#0f172a; display:block; font-size:0.92rem;">
                  Berkas Sedang Diproses Panitia PSDM
                </strong>
                <p style="margin:0.25rem 0 0; color:#52637a; font-size:0.85rem; line-height:1.5;">
                  Pendaftaran resmi via Google Form tercatat di sistem panitia. Verifikasi berkas administrasi diumumkan serentak pada <strong>15–17 Desember 2026</strong>.
                </p>
                <p style="margin:0.5rem 0 0; font-size:0.82rem; color:#64748b;">
                  <em>Tip: Coba masukkan kode demo <code>KSC-2026-0001</code> untuk melihat tampilan status terverifikasi.</em>
                </p>
              </div>
            </div>
          `;
          return;
        }

        statusResultBox.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.75rem;">
            <div>
              <strong style="font-size:0.98rem; color:#0f172a; display:block;">${escapeHtml(found.fullName)}</strong>
              <small style="color:#64748b;">NIM: ${escapeHtml(found.nim)} &bull; ${escapeHtml(found.major)}</small>
            </div>
            <span style="font-size:0.75rem; font-weight:700; color:#047857; background:#ecfdf5; border:1px solid rgba(5,150,105,0.25); padding:0.28rem 0.65rem; border-radius:9999px;">
              ${escapeHtml(found.status)}
            </span>
          </div>
          <div style="font-size:0.85rem; color:#475569; border-top:1px dashed #e2e8f0; padding-top:0.6rem; display:grid; gap:0.25rem;">
            <div><strong>Kode Registrasi:</strong> <code>${escapeHtml(found.code)}</code></div>
            <div><strong>Pilihan 1:</strong> ${escapeHtml(found.dept1)}</div>
            <div><strong>Pilihan 2:</strong> ${escapeHtml(found.dept2)}</div>
            <div><strong>Fakultas:</strong> ${escapeHtml(found.faculty)}</div>
          </div>
        `;
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Google Form Iframe Loader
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
    initModals();
    initGoogleFormIframe();
  });
})();
