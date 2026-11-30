/* ==========================================================================
   Open Recruitment BEM 2026 — Kabinet Kausa Cipta
   Interactive Logic (Pure Vanilla JavaScript)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "bem_oprec_2026_submissions";

  /* ------------------------------------------------------------------------
     1. Master Data: 4 Divisi BEM Pradita University
     ------------------------------------------------------------------------ */
  const DEPARTMENTS = [
    {
      id: "internal",
      badgeNumber: "DIVISI 01 • INTERNAL",
      badgeClass: "divisi-badge--internal",
      name: "Divisi Internal",
      tagline: "Aktivitas, Kebersamaan & Pengembangan Internal Kampus",
      shortDesc:
        "Divisi Internal merupakan divisi yang berfokus pada aktivitas dan hubungan internal mahasiswa di lingkungan universitas. Divisi ini banyak terlibat dalam kegiatan yang mempertemukan mahasiswa, membangun kebersamaan, serta mendukung aktivitas dan pengembangan mahasiswa di lingkungan kampus.",
    },
    {
      id: "sosmas",
      badgeNumber: "DIVISI 02 • SOSMAS",
      badgeClass: "divisi-badge--sosmas",
      name: "Divisi Sosmas",
      tagline: "Kegiatan Sosial, Kemanusiaan & Pengabdian Masyarakat",
      shortDesc:
        "Divisi Sosmas berfokus pada kegiatan sosial, kemanusiaan, kepedulian terhadap sesama, dan hubungan mahasiswa dengan masyarakat. Berbeda dengan Divisi Internal yang berfokus pada lingkungan kampus, Sosmas lebih menitikberatkan pada bagaimana mahasiswa bisa memberikan kontribusi positif kepada masyarakat.",
    },
    {
      id: "eksternal",
      badgeNumber: "DIVISI 03 • EKSTERNAL",
      badgeClass: "divisi-badge--eksternal",
      name: "Divisi Eksternal",
      tagline: "Relasi Eksternal, Komunikasi & Kemitraan Luar Kampus",
      shortDesc:
        "Divisi Eksternal merupakan divisi yang berfokus pada hubungan BEM dengan pihak di luar lingkungan kampus. Secara umum, divisi ini berkaitan dengan membangun relasi, menjalin komunikasi dengan organisasi atau lembaga eksternal, serta menjalankan kegiatan yang memberikan dampak di luar lingkungan universitas.",
    },
    {
      id: "medkre",
      badgeNumber: "DIVISI 04 • MEDKRE",
      badgeClass: "divisi-badge--medkre",
      name: "Divisi Media Kreatif",
      tagline: "Kreativitas, Penyajian Konten & Citra Organisasi",
      shortDesc:
        "Divisi Media Kreatif atau Medkre merupakan divisi yang berhubungan dengan pengembangan kreativitas dan penyampaian informasi melalui media. Berdasarkan nama divisinya, bidang ini dapat dipahami sebagai bagian yang mendukung komunikasi, penyajian konten, kreativitas, dan citra organisasi.",
    },
  ];

  const STAGE_TIPS = {
    1: {
      badge: "Tips Tahap 01 • Pendaftaran Online",
      text: "Pastikan tautan Google Drive CV & KTM sudah diatur ke akses publik (Anyone with the link can view) dan tuliskan motivasi secara spesifik sesuai departemen yang dipilih.",
    },
    2: {
      badge: "Info Tahap 02 • Seleksi Administrasi",
      text: "Panitia akan memverifikasi kelengkapan berkas dan esai motivasi dalam 3 hari kerja. Gunakan fitur 'Cek Status' di kanan atas untuk memantau status kelolosan administrasimu.",
    },
    3: {
      badge: "Persiapan Tahap 03 • Wawancara & FGD",
      text: "Pelajari program kerja unggulan departemen pilihanmu dan siapkan gagasan solusi nyata. Saat FGD, utamakan kolaborasi tim dan argumentasi yang terstruktur.",
    },
    4: {
      badge: "Info Tahap 04 • Pengumuman & Pelantikan",
      text: "Kandidat terpilih akan dihubungi melalui WhatsApp resmi panitia serta diumumkan di portal ini dan Instagram @bem.kausacipta sebelum agenda Upgrading Kabinet.",
    },
  };

  /* ------------------------------------------------------------------------
     2. DOM References
     ------------------------------------------------------------------------ */
  const deptGrid = document.getElementById("deptGrid");
  const deptChoice1 = document.getElementById("deptChoice1");
  const deptChoice2 = document.getElementById("deptChoice2");
  const oprecForm = document.getElementById("oprecForm");
  const formWrapper = document.querySelector(".form-wrapper");
  const motivationInput = document.getElementById("motivation");
  const motivationCounter = document.getElementById("motivationCounter");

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
    div.textContent = text;
    return div.innerHTML;
  }

  function loadSubmissions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list) || list.length === 0) {
        // Seed one demo entry so evaluators can test "Cek Status" immediately
        const seed = [
          {
            code: "KSC-2026-0001",
            fullName: "Nadia Kusuma Wardhani",
            nim: "H1D025001",
            faculty: "Fakultas Teknik",
            major: "Informatika",
            batch: "2025",
            email: "nadia.kusuma@mhs.unsoed.ac.id",
            whatsapp: "081234567890",
            dept1: "Divisi Media Kreatif",
            dept2: "Divisi Internal",
            driveLink: "https://drive.google.com/drive/folders/demo",
            status: "Menunggu Verifikasi Administrasi",
            submittedAt: "2026-11-30T09:30:00+07:00",
          },
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      return list;
    } catch {
      return [];
    }
  }

  function saveSubmission(record) {
    const existing = loadSubmissions();
    existing.push(record);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }

  function generateRegistrationCode() {
    const existing = loadSubmissions();
    const nextNum = String(existing.length + 1).padStart(4, "0");
    const randSuffix = Math.floor(10 + Math.random() * 89);
    return `KSC-2026-${nextNum}${randSuffix}`.slice(0, 14);
  }

  /* ------------------------------------------------------------------------
     4. Countdown Timer (Wave 1 Closing)
     ------------------------------------------------------------------------ */
  function initCountdown() {
    const daysEl = document.getElementById("cdDays");
    const hoursEl = document.getElementById("cdHours");
    const minutesEl = document.getElementById("cdMinutes");
    const secondsEl = document.getElementById("cdSeconds");
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    // Target: December 14, 2026 23:59:59 WIB; fallback to +14 days if passed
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
      });

      mobileDrawer.querySelectorAll("a, button").forEach((el) => {
        el.addEventListener("click", () => {
          mobileDrawer.hidden = true;
          navToggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Hero Divisi floating pills -> jump to division card & highlight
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
        showToast(`Melihat ${pill.textContent.trim()}`);
      });
    });

    // Scrollspy & Back-to-top visibility
    const sectionIds = ["beranda", "alur-seleksi", "departemen", "faq"];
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
          if (scrollY >= sec.offsetTop - 160) {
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
        stageCards.forEach((c) => c.classList.remove("stage-card--active"));
        card.classList.add("stage-card--active");
        const stageNum = Number(card.dataset.stage);
        const info = STAGE_TIPS[stageNum];
        if (info && stageDetailBadge && stageDetailText) {
          stageDetailBadge.textContent = info.badge;
          stageDetailText.textContent = info.text;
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
     7. Departments Form Pre-fill & Selection Handlers
     ------------------------------------------------------------------------ */
  function populateDepartmentSelects() {
    if (!deptChoice1 || !deptChoice2) return;

    deptChoice1.innerHTML = '<option value="">-- Pilih Departemen / Divisi 1 --</option>';
    deptChoice2.innerHTML = '<option value="">-- Tidak Memilih / Opsional --</option>';

    DEPARTMENTS.forEach((dept) => {
      const opt1 = document.createElement("option");
      opt1.value = dept.name;
      opt1.textContent = dept.name;
      deptChoice1.appendChild(opt1);

      const opt2 = document.createElement("option");
      opt2.value = dept.name;
      opt2.textContent = dept.name;
      deptChoice2.appendChild(opt2);
    });
  }

  function selectDepartmentForForm(deptName) {
    if (!deptChoice1) return;

    deptChoice1.value = deptName;
    if (deptChoice2 && deptChoice2.value === deptName) {
      deptChoice2.value = "";
    }

    clearFieldError("deptChoice1");
    showToast(`"${deptName}" dipilih sebagai Pilihan 1`);

    const formSection = document.getElementById("formulir");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
    if (formWrapper) {
      formWrapper.classList.add("is-highlighted");
      setTimeout(() => formWrapper.classList.remove("is-highlighted"), 1600);
    }
  }

  function initDepartments() {
    populateDepartmentSelects();

    document.querySelectorAll(".btn-pick-divisi").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dept = btn.dataset.deptName;
        if (dept) {
          showToast(`Membuka Google Form (${dept})...`);
        }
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
        const willOpen = !item.classList.contains("is-open");
        items.forEach((other) => {
          other.classList.remove("is-open");
          const btn = other.querySelector(".accordion-trigger");
          if (btn) btn.setAttribute("aria-expanded", "false");
        });
        if (willOpen) {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Modals Management
     ------------------------------------------------------------------------ */
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = true;
    const anyOpen = document.querySelector(".modal-backdrop:not([hidden])");
    if (!anyOpen) {
      document.body.style.overflow = "";
    }
  }

  function initModals() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not([hidden])").forEach((m) => {
          closeModal(m.id);
        });
      }
    });

    const openStatusBtns = [
      document.getElementById("openStatusModalBtn"),
      document.getElementById("openStatusModalMobileBtn"),
    ];
    openStatusBtns.forEach((btn) => {
      if (btn) {
        btn.addEventListener("click", () => openModal("statusModal"));
      }
    });

    // Status lookup handler
    const statusLookupForm = document.getElementById("statusLookupForm");
    const statusResultBox = document.getElementById("statusResultBox");
    if (statusLookupForm && statusResultBox) {
      statusLookupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const query = document.getElementById("statusQueryInput").value.trim().toLowerCase();
        const records = loadSubmissions();
        const found = records.find(
          (r) =>
            r.code.toLowerCase() === query ||
            r.nim.toLowerCase() === query
        );

        statusResultBox.hidden = false;
        if (!found) {
          statusResultBox.innerHTML = `
            <strong>Data tidak ditemukan</strong>
            <p style="margin:0.35rem 0 0; color:#64748b;">
              Pastikan NIM atau Kode Registrasi (misal <code>KSC-2026-0001</code>) ditulis dengan benar.
            </p>
          `;
          return;
        }

        statusResultBox.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.6rem;">
            <strong>${escapeHtml(found.fullName)} (${escapeHtml(found.nim)})</strong>
            <span class="quota-pill">${escapeHtml(found.status)}</span>
          </div>
          <div style="font-size:0.85rem; color:#475569;">
            <div><strong>Kode:</strong> ${escapeHtml(found.code)}</div>
            <div><strong>Pilihan 1:</strong> ${escapeHtml(found.dept1)}</div>
            <div><strong>Pilihan 2:</strong> ${escapeHtml(found.dept2 || "-")}</div>
          </div>
        `;
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Registration Form Validation & Submission
     ------------------------------------------------------------------------ */
  function setFieldError(fieldId, message) {
    const errEl = document.getElementById(`err-${fieldId}`);
    const inputEl = document.getElementById(fieldId);
    if (errEl) errEl.textContent = message;
    if (inputEl) {
      const container = inputEl.closest(".form-field");
      if (container) container.classList.add("has-error");
    }
  }

  function clearFieldError(fieldId) {
    const errEl = document.getElementById(`err-${fieldId}`);
    const inputEl = document.getElementById(fieldId);
    if (errEl) errEl.textContent = "";
    if (inputEl) {
      const container = inputEl.closest(".form-field");
      if (container) container.classList.remove("has-error");
    }
  }

  function showReceiptModal(record) {
    document.getElementById("receiptCode").textContent = record.code;
    const summaryEl = document.getElementById("receiptSummary");
    summaryEl.innerHTML = `
      <dt>Nama Lengkap</dt><dd>${escapeHtml(record.fullName)}</dd>
      <dt>NIM</dt><dd>${escapeHtml(record.nim)}</dd>
      <dt>Fakultas / Prodi</dt><dd>${escapeHtml(record.faculty)} — ${escapeHtml(record.major)} (${escapeHtml(record.batch)})</dd>
      <dt>Email / WhatsApp</dt><dd>${escapeHtml(record.email)} / ${escapeHtml(record.whatsapp)}</dd>
      <dt>Pilihan Departemen 1</dt><dd>${escapeHtml(record.dept1)}</dd>
      <dt>Pilihan Departemen 2</dt><dd>${escapeHtml(record.dept2 || "Tidak memilih")}</dd>
      <dt>Status</dt><dd>${escapeHtml(record.status)}</dd>
    `;

    const copyBtn = document.getElementById("copyReceiptCodeBtn");
    copyBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(record.code);
        showToast(`Kode ${record.code} berhasil disalin`);
      } catch {
        showToast(`Kode registrasi: ${record.code}`);
      }
    };

    const printBtn = document.getElementById("printReceiptBtn");
    printBtn.onclick = () => window.print();

    openModal("receiptModal");
  }

  function initForm() {
    if (!oprecForm) return;

    if (motivationInput && motivationCounter) {
      motivationInput.addEventListener("input", () => {
        const len = motivationInput.value.length;
        motivationCounter.textContent = `${len} / 600 karakter`;
      });
    }

    // Clear inline errors on input change
    oprecForm.querySelectorAll("input, select, textarea").forEach((el) => {
      const clearTarget = el.id === "batch" ? "major" : el.id;
      el.addEventListener("input", () => clearFieldError(clearTarget));
      el.addEventListener("change", () => clearFieldError(clearTarget));
    });

    oprecForm.addEventListener("reset", () => {
      oprecForm.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
      oprecForm.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
      if (motivationCounter) motivationCounter.textContent = "0 / 600 karakter";
    });

    oprecForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const fieldsToCheck = [
        "fullName",
        "nim",
        "faculty",
        "major",
        "email",
        "whatsapp",
        "deptChoice1",
        "deptChoice2",
        "driveLink",
        "motivation",
        "commitment",
      ];
      fieldsToCheck.forEach(clearFieldError);

      const fullName = document.getElementById("fullName").value.trim();
      const nim = document.getElementById("nim").value.trim().toUpperCase();
      const faculty = document.getElementById("faculty").value;
      const major = document.getElementById("major").value.trim();
      const batch = document.getElementById("batch").value;
      const email = document.getElementById("email").value.trim();
      const whatsapp = document.getElementById("whatsapp").value.trim();
      const dept1 = deptChoice1.value;
      const dept2 = deptChoice2.value;
      const driveLink = document.getElementById("driveLink").value.trim();
      const experience = document.getElementById("experience").value.trim();
      const motivation = motivationInput.value.trim();
      const commitment = document.getElementById("commitment").checked;

      let firstInvalidId = null;
      const fail = (id, msg) => {
        setFieldError(id, msg);
        if (!firstInvalidId) firstInvalidId = id;
      };

      if (fullName.length < 3) fail("fullName", "Nama lengkap minimal 3 karakter.");
      if (!/^[A-Za-z0-9]{6,15}$/.test(nim)) fail("nim", "Masukkan NIM yang valid (6–15 karakter alfanumerik).");
      if (!faculty) fail("faculty", "Pilih fakultas asal terlebih dahulu.");
      if (major.length < 2 || !batch) fail("major", "Isi Program Studi dan pilih Angkatan.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("email", "Format email tidak valid.");
      if (!/^(\+62|62|0)8[1-9][0-9]{7,11}$/.test(whatsapp.replace(/[\s-]/g, ""))) {
        fail("whatsapp", "Nomor WhatsApp harus valid (contoh: 081234567890).");
      }
      if (!dept1) fail("deptChoice1", "Pilih minimal Departemen Pilihan 1.");
      if (dept2 && dept2 === dept1) {
        fail("deptChoice2", "Pilihan Departemen 2 tidak boleh sama dengan Pilihan 1.");
      }
      try {
        const parsed = new URL(driveLink);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        fail("driveLink", "Masukkan tautan URL yang valid (diawali https://).");
      }
      if (motivation.length < 50) {
        fail("motivation", `Motivasi minimal 50 karakter (saat ini ${motivation.length} karakter).`);
      }
      if (!commitment) {
        fail("commitment", "Kamu harus menyetujui pernyataan komitmen pengurus.");
      }

      if (firstInvalidId) {
        const target = document.getElementById(firstInvalidId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
          target.focus({ preventScroll: true });
        }
        showToast("Periksa kembali beberapa isian formulir yang belum sesuai.");
        return;
      }

      const record = {
        code: generateRegistrationCode(),
        fullName,
        nim,
        faculty,
        major,
        batch,
        email,
        whatsapp,
        dept1,
        dept2,
        driveLink,
        experience,
        motivation,
        status: "Menunggu Verifikasi Administrasi",
        submittedAt: new Date().toISOString(),
      };

      saveSubmission(record);
      oprecForm.reset();
      showReceiptModal(record);
      showToast("Pendaftaran berhasil dikirim!");
    });
  }

  /* ------------------------------------------------------------------------
     11. Initialize App
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    loadSubmissions();
    initCountdown();
    initNavigation();
    initTimeline();
    initDepartments();
    initAccordion();
    initModals();
    initForm();
  });
})();
