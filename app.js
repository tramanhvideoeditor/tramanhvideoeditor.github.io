(function () {
  const DEFAULT_DATA = window.PORTFOLIO_DATA;
  if (!DEFAULT_DATA) return;

  const STORAGE_KEY = "tram_anh_portfolio_draft_v7";
  const DEFAULT_DESIGN = {
    fontDisplay: "Montserrat",
    fontBody: "Barlow Condensed",
    bgColor: "#050507",
    accentColor: "#168bff",
    gradStart: "#74ecff",
    gradEnd: "#0066cc",
    gradAngle: 90,
    displayScale: 100,
    bodySize: 18,
    sectionPadding: 92,
    heroHeightVh: 76,
    heroPosY: 20,
    heroZoom: 100,
    colsWide: 2,
    colsReel: 4,
    sectionOrder: ["about", "skills", "experience", "works", "contact"],
    elements: {}
  };

  const SECTION_LABELS = {
    about: "01 · Giới thiệu & Học vấn",
    skills: "02 · Kỹ năng & Phần mềm",
    experience: "03 · Kinh nghiệm làm việc",
    works: "04 · Dự án Video (Projects)",
    contact: "05 · Liên hệ & Portfolio"
  };

  let state = cloneData(DEFAULT_DATA);
  state.design = Object.assign(cloneData(DEFAULT_DESIGN), state.design || {});
  if (!state.design.elements) state.design.elements = {};

  let activeCategory = "all";
  let currentPlaylist = state.videos;
  let currentIndex = 0;
  let toastTimer = null;
  let isDesignMode = false;
  let selectedElId = null;

  // DOM refs
  const header = document.getElementById("site-header");
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const sectionsFlow = document.getElementById("sections-flow");
  const heroPortraitEl = document.getElementById("hero-portrait-img");
  const heroKickerEl = document.getElementById("hero-kicker");
  const heroDisplayNameEl = document.getElementById("hero-display-name");
  const heroLeadEl = document.getElementById("hero-lead");
  const heroWorksBtn = document.getElementById("hero-works-btn");
  const heroCvBtn = document.getElementById("hero-cv-btn");
  const navCvBtn = document.getElementById("nav-cv-btn");
  const mobileCvLink = document.getElementById("mobile-cv-link");
  const contactCvCta = document.getElementById("contact-cv-cta");
  const bioGreetingEl = document.getElementById("bio-greeting");
  const bioParagraphsEl = document.getElementById("bio-paragraphs");
  const eduSchoolEl = document.getElementById("edu-school");
  const eduMajorEl = document.getElementById("edu-major");
  const eduPeriodEl = document.getElementById("edu-period");
  const toolListEl = document.getElementById("tool-list");
  const skillsGridEl = document.getElementById("skills-grid");
  const expGridEl = document.getElementById("experience-grid");
  const filterBarEl = document.getElementById("filter-bar");
  const worksContainerEl = document.getElementById("works-container");
  const contactLocationEl = document.getElementById("contact-location");
  const contactEmailLink = document.getElementById("contact-email-link");
  const contactPhoneLink = document.getElementById("contact-phone-link");
  const contactEmailCta = document.getElementById("contact-email-cta");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyPhoneBtn = document.getElementById("copy-phone-btn");

  // Lightbox refs
  const lightboxEl = document.getElementById("video-lightbox");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxStage = document.getElementById("lightbox-stage");
  const lightboxIframe = document.getElementById("lightbox-iframe");
  const lightboxCategory = document.getElementById("lightbox-category");
  const lightboxClient = document.getElementById("lightbox-client");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxDriveLink = document.getElementById("lightbox-drive-link");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxDesc = document.getElementById("lightbox-desc");
  const lightboxRole = document.getElementById("lightbox-role");
  const toastEl = document.getElementById("copy-toast");

  // Studio top bar refs
  const studioBar = document.getElementById("studio-bar");
  const studioSelectedLabel = document.getElementById("studio-selected-label");
  const studioElControls = document.getElementById("studio-el-controls");
  const stFontSelect = document.getElementById("st-font-select");
  const stSizeDec = document.getElementById("st-size-dec");
  const stSizeInput = document.getElementById("st-size-input");
  const stSizeInc = document.getElementById("st-size-inc");
  const stXyReadout = document.getElementById("st-xy-readout");
  const stResetEl = document.getElementById("st-reset-el");
  const stToggleDrawer = document.getElementById("st-toggle-drawer");
  const stQuickSave = document.getElementById("st-quick-save");
  const stExitDesign = document.getElementById("st-exit-design");

  // Editor drawer refs
  const editorModal = document.getElementById("editor-modal");
  const openEditorBtn = document.getElementById("open-editor-btn");
  const closeEditorBtn = document.getElementById("close-editor-btn");
  const cmsSyncStatus = document.getElementById("cms-sync-status");
  const edVideoCount = document.getElementById("ed-video-count");

  // Design controls refs
  const dsFontDisplay = document.getElementById("ds-font-display");
  const dsFontBody = document.getElementById("ds-font-body");
  const dsDisplayScale = document.getElementById("ds-display-scale");
  const dsDisplayScaleVal = document.getElementById("ds-display-scale-val");
  const dsBodySize = document.getElementById("ds-body-size");
  const dsBodySizeVal = document.getElementById("ds-body-size-val");
  const dsSectionPad = document.getElementById("ds-section-pad");
  const dsSectionPadVal = document.getElementById("ds-section-pad-val");
  const dsBgColor = document.getElementById("ds-bg-color");
  const dsAccentColor = document.getElementById("ds-accent-color");
  const dsGradStart = document.getElementById("ds-grad-start");
  const dsGradEnd = document.getElementById("ds-grad-end");
  const dsGradAngle = document.getElementById("ds-grad-angle");
  const dsGradAngleVal = document.getElementById("ds-grad-angle-val");
  const dsHeroH = document.getElementById("ds-hero-h");
  const dsHeroHVal = document.getElementById("ds-hero-h-val");
  const dsHeroPosY = document.getElementById("ds-hero-posy");
  const dsHeroPosYVal = document.getElementById("ds-hero-posy-val");
  const dsHeroZoom = document.getElementById("ds-hero-zoom");
  const dsHeroZoomVal = document.getElementById("ds-hero-zoom-val");
  const dsColsWide = document.getElementById("ds-cols-wide");
  const dsColsReel = document.getElementById("ds-cols-reel");
  const dsSectionOrder = document.getElementById("ds-section-order");
  const dsResetPositions = document.getElementById("ds-reset-positions");

  // Profile/Video/Sync controls refs
  const edDisplayName = document.getElementById("ed-display-name");
  const edHeroKicker = document.getElementById("ed-hero-kicker");
  const edHeroLead = document.getElementById("ed-hero-lead");
  const edBioGreeting = document.getElementById("ed-bio-greeting");
  const edBioBody = document.getElementById("ed-bio-body");
  const edEduSchool = document.getElementById("ed-edu-school");
  const edEduMajor = document.getElementById("ed-edu-major");
  const edEduPeriod = document.getElementById("ed-edu-period");
  const edTools = document.getElementById("ed-tools");
  const edSkillsVideo = document.getElementById("ed-skills-video");
  const edSkillsSupport = document.getElementById("ed-skills-support");
  const edEmail = document.getElementById("ed-email");
  const edPhone = document.getElementById("ed-phone");
  const edLocation = document.getElementById("ed-location");
  const edCvUrl = document.getElementById("ed-cv-url");
  const edApplyProfile = document.getElementById("ed-apply-profile");
  const edNewCat = document.getElementById("ed-new-cat");
  const edNewAspect = document.getElementById("ed-new-aspect");
  const edNewClient = document.getElementById("ed-new-client");
  const edNewTitle = document.getElementById("ed-new-title");
  const edNewRole = document.getElementById("ed-new-role");
  const edNewDrive = document.getElementById("ed-new-drive");
  const edAddVideoBtn = document.getElementById("ed-add-video-btn");
  const edVideoList = document.getElementById("ed-video-list");
  const edSyncSheetBtn = document.getElementById("ed-sync-sheet-btn");
  const edCopyJsBtn = document.getElementById("ed-copy-js-btn");
  const edExportJsBtn = document.getElementById("ed-export-js-btn");
  const edResetBtn = document.getElementById("ed-reset-btn");

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function extractDriveId(input) {
    const raw = String(input || "").trim();
    if (!raw) return "";
    const m1 = raw.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
    if (m1) return m1[1];
    const m2 = raw.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
    if (m2) return m2[1];
    if (/^[a-zA-Z0-9_-]{15,}$/.test(raw)) return raw;
    return "";
  }

  function formatBioHtml(text) {
    let safe = escapeHtml(text);
    const highlights = [
      "Video Editor",
      "Content Creator",
      "muốn xem gì",
      "muốn truyền tải"
    ];
    highlights.forEach((phrase) => {
      const rx = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      safe = safe.replace(rx, (m) => `<strong class="canva-highlight">${m}</strong>`);
    });
    return safe;
  }

  function loadSavedDraft() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.profile && Array.isArray(parsed.videos)) {
          state = parsed;
          state.design = Object.assign(cloneData(DEFAULT_DESIGN), state.design || {});
          if (!state.design.elements) state.design.elements = {};
          cmsSyncStatus.textContent = "Đang dùng bản thiết kế đã chỉnh trên trình duyệt";
        }
      }
    } catch {}
  }

  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  // Apply all global & per-element visual design settings cleanly via CSS vars & transforms
  function applyDesign() {
    const d = state.design || DEFAULT_DESIGN;
    const root = document.documentElement.style;

    root.setProperty("--font-display", `"${d.fontDisplay}", "Barlow Condensed", sans-serif`);
    root.setProperty("--font-body", `"${d.fontBody}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`);
    root.setProperty("--bg", d.bgColor || "#050507");
    root.setProperty("--canva-blue", d.accentColor || "#168bff");
    root.setProperty("--grad-start", d.gradStart || "#74ecff");
    root.setProperty("--grad-end", d.gradEnd || "#0066cc");
    root.setProperty("--grad-angle", `${Number(d.gradAngle ?? 90)}deg`);
    root.setProperty("--display-scale", String((Number(d.displayScale || 100)) / 100));
    root.setProperty("--body-size", `${Number(d.bodySize || 18)}px`);
    root.setProperty("--section-pad", `${Number(d.sectionPadding || 92)}px`);
    root.setProperty("--hero-height", `${Number(d.heroHeightVh || 76)}vh`);
    root.setProperty("--hero-pos-y", `${Number(d.heroPosY ?? 20)}%`);
    root.setProperty("--hero-zoom", String((Number(d.heroZoom || 100)) / 100));
    root.setProperty("--cols-wide", String(Number(d.colsWide || 2)));
    root.setProperty("--cols-reel", String(Number(d.colsReel || 4)));

    // Apply section order
    if (sectionsFlow && Array.isArray(d.sectionOrder)) {
      d.sectionOrder.forEach((secId) => {
        const secEl = document.getElementById(secId);
        if (secEl && secEl.parentElement === sectionsFlow) {
          sectionsFlow.appendChild(secEl);
        }
      });
    }

    // Apply per-element overrides (X/Y offset, custom fontFamily, custom fontSize, custom textAlign, customText)
    document.querySelectorAll("[data-design-el]").forEach((el) => {
      const id = el.getAttribute("data-design-el");
      const cfg = (d.elements && d.elements[id]) || {};
      const x = Number(cfg.x || 0);
      const y = Number(cfg.y || 0);
      el.style.transform = x !== 0 || y !== 0 ? `translate(${x}px, ${y}px)` : "";
      el.style.fontFamily = cfg.fontFamily ? `"${cfg.fontFamily}", sans-serif` : "";
      el.style.fontSize = cfg.fontSize ? `${cfg.fontSize}px` : "";
      el.style.textAlign = cfg.align || "";
      if (["H1", "H2", "H3", "P"].includes(el.tagName)) {
        if (el.dataset.origHtml === undefined) el.dataset.origHtml = el.innerHTML;
        if (cfg.customText) {
          el.textContent = cfg.customText;
        } else if (!el.getAttribute("data-inline-field") && el.dataset.origHtml !== undefined) {
          el.innerHTML = el.dataset.origHtml;
        }
      }
    });
  }

  function syncDesignControls() {
    const d = state.design || DEFAULT_DESIGN;
    dsFontDisplay.value = d.fontDisplay;
    dsFontBody.value = d.fontBody;
    dsDisplayScale.value = String(d.displayScale);
    dsDisplayScaleVal.textContent = `${d.displayScale}%`;
    dsBodySize.value = String(d.bodySize);
    dsBodySizeVal.textContent = `${d.bodySize}px`;
    dsSectionPad.value = String(d.sectionPadding);
    dsSectionPadVal.textContent = `${d.sectionPadding}px`;
    dsBgColor.value = d.bgColor;
    dsAccentColor.value = d.accentColor;
    dsGradStart.value = d.gradStart;
    dsGradEnd.value = d.gradEnd;
    dsGradAngle.value = String(d.gradAngle);
    dsGradAngleVal.textContent = `${d.gradAngle}°`;
    dsHeroH.value = String(d.heroHeightVh);
    dsHeroHVal.textContent = `${d.heroHeightVh}vh`;
    dsHeroPosY.value = String(d.heroPosY);
    dsHeroPosYVal.textContent = `${d.heroPosY}%`;
    dsHeroZoom.value = String(d.heroZoom);
    dsHeroZoomVal.textContent = `${d.heroZoom}%`;
    dsColsWide.value = String(d.colsWide);
    dsColsReel.value = String(d.colsReel);
    renderSectionOrderList();
  }

  function renderSectionOrderList() {
    dsSectionOrder.innerHTML = "";
    const order = state.design.sectionOrder || DEFAULT_DESIGN.sectionOrder;
    order.forEach((secId, idx) => {
      const row = document.createElement("div");
      row.className = "ed-video-row";
      row.innerHTML = `
        <div class="ed-video-row-info">
          <div class="ed-video-row-title">${escapeHtml(SECTION_LABELS[secId] || secId)}</div>
        </div>
        <div class="ed-video-row-actions">
          <button type="button" class="ed-mini-btn" data-sec-up="${idx}" title="Lên">↑</button>
          <button type="button" class="ed-mini-btn" data-sec-down="${idx}" title="Xuống">↓</button>
        </div>
      `;
      dsSectionOrder.appendChild(row);
    });

    dsSectionOrder.querySelectorAll("[data-sec-up]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-sec-up"));
        if (i <= 0) return;
        const arr = state.design.sectionOrder;
        [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
        saveDraft();
        applyDesign();
        renderSectionOrderList();
      });
    });

    dsSectionOrder.querySelectorAll("[data-sec-down]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-sec-down"));
        const arr = state.design.sectionOrder;
        if (i >= arr.length - 1) return;
        [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
        saveDraft();
        applyDesign();
        renderSectionOrderList();
      });
    });
  }

  // Canva-style selection & direct pointer dragging
  function selectDesignElement(id) {
    document.querySelectorAll("[data-design-el].design-selected").forEach((el) => {
      el.classList.remove("design-selected");
    });
    selectedElId = id;
    if (!id) {
      studioSelectedLabel.textContent = "Click bất kỳ chữ/khối nào để chọn · Kéo để di chuyển";
      studioElControls.setAttribute("hidden", "");
      return;
    }

    const el = document.querySelector(`[data-design-el="${id}"]`);
    if (!el) return;
    el.classList.add("design-selected");

    const label = el.getAttribute("data-design-label") || id;
    studioSelectedLabel.textContent = `Đang chọn: ${label}`;
    studioElControls.removeAttribute("hidden");

    const cfg = state.design.elements[id] || {};
    const computedPx = Math.round(parseFloat(window.getComputedStyle(el).fontSize) || 18);
    stFontSelect.value = cfg.fontFamily || "";
    stSizeInput.value = String(cfg.fontSize || computedPx);
    stXyReadout.textContent = `X: ${Math.round(cfg.x || 0)} · Y: ${Math.round(cfg.y || 0)}`;

    document.querySelectorAll("[data-st-align]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-st-align") === (cfg.align || ""));
    });
  }

  function updateSelectedElement(patch) {
    if (!selectedElId) return;
    if (!state.design.elements[selectedElId]) state.design.elements[selectedElId] = {};
    Object.assign(state.design.elements[selectedElId], patch);
    saveDraft();
    applyDesign();
    const cfg = state.design.elements[selectedElId];
    stXyReadout.textContent = `X: ${Math.round(cfg.x || 0)} · Y: ${Math.round(cfg.y || 0)}`;
  }

  function initCanvaCanvasInteractions() {
    document.querySelectorAll("[data-design-el]").forEach((el) => {
      const id = el.getAttribute("data-design-el");
      let dragging = false;
      let moved = false;
      let startX = 0;
      let startY = 0;
      let origX = 0;
      let origY = 0;

      el.addEventListener("pointerdown", (e) => {
        if (!isDesignMode) return;
        if (el.getAttribute("contenteditable") === "true") return;
        if (e.button !== 0) return;

        e.stopPropagation();
        selectDesignElement(id);
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        const cfg = state.design.elements[id] || {};
        origX = Number(cfg.x || 0);
        origY = Number(cfg.y || 0);
        el.classList.add("design-dragging");
        try { el.setPointerCapture(e.pointerId); } catch {}
      });

      el.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
        if (!moved) return;
        const nx = Math.round(origX + dx);
        const ny = Math.round(origY + dy);
        if (!state.design.elements[id]) state.design.elements[id] = {};
        state.design.elements[id].x = nx;
        state.design.elements[id].y = ny;
        el.style.transform = `translate(${nx}px, ${ny}px)`;
        stXyReadout.textContent = `X: ${nx} · Y: ${ny}`;
      });

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        el.classList.remove("design-dragging");
        try { el.releasePointerCapture(e.pointerId); } catch {}
        if (moved) {
          saveDraft();
        }
      }

      el.addEventListener("pointerup", endDrag);
      el.addEventListener("pointercancel", endDrag);

      // Prevent links inside draggable blocks from navigating while in Design Mode
      el.addEventListener("click", (e) => {
        if (isDesignMode) {
          e.preventDefault();
          e.stopPropagation();
          selectDesignElement(id);
        }
      });

      // Double-click inline text editing on any heading or paragraph (like Canva!)
      const inlineField = el.getAttribute("data-inline-field");
      const isTextEl = inlineField || ["H1", "H2", "H3", "P"].includes(el.tagName);
      if (isTextEl) {
        el.addEventListener("dblclick", (e) => {
          if (!isDesignMode) return;
          e.stopPropagation();
          el.setAttribute("contenteditable", "true");
          el.focus();
          showToast("Đang sửa chữ trực tiếp — nhấn ra ngoài để lưu.");
        });

        el.addEventListener("blur", () => {
          if (el.getAttribute("contenteditable") !== "true") return;
          el.removeAttribute("contenteditable");
          const val = el.textContent.trim();
          if (val) {
            if (inlineField) {
              state.profile[inlineField] = val;
              syncEditorFields();
            } else {
              if (!state.design.elements[id]) state.design.elements[id] = {};
              state.design.elements[id].customText = val;
            }
            saveDraft();
          }
        });
      }
    });

    // Click empty page space to deselect
    document.addEventListener("click", (e) => {
      if (!isDesignMode) return;
      if (e.target.closest("[data-design-el]") || e.target.closest("#studio-bar") || e.target.closest("#editor-modal")) {
        return;
      }
      selectDesignElement(null);
    });
  }

  function enterDesignMode(openDrawer = true) {
    isDesignMode = true;
    document.body.classList.add("design-mode");
    studioBar.removeAttribute("hidden");
    syncDesignControls();
    syncEditorFields();
    if (openDrawer) {
      editorModal.removeAttribute("hidden");
    }
  }

  function exitDesignMode() {
    isDesignMode = false;
    selectDesignElement(null);
    document.body.classList.remove("design-mode");
    studioBar.setAttribute("hidden", "");
    editorModal.setAttribute("hidden", "");
  }

  function switchEditorTab(target) {
    document.querySelectorAll(".ed-tab").forEach((t) => {
      t.classList.toggle("active", t.getAttribute("data-ed-tab") === target);
    });
    document.querySelectorAll(".ed-panel").forEach((p) => {
      if (p.id === `ed-panel-${target}`) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "");
    });
  }

  // Google Sheets sync
  async function fetchSheetTab(sheetId, tabName) {
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(tabName)}`;
    const res = await fetch(url, { mode: "cors", credentials: "omit" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end <= start) throw new Error("Invalid GViz response");
    const json = JSON.parse(text.slice(start, end + 1));
    if (!json.table || !Array.isArray(json.table.rows)) return [];
    return json.table.rows.map((r) =>
      (r.c || []).map((cell) => (cell && cell.v != null ? String(cell.v) : ""))
    );
  }

  async function syncFromGoogleSheets(explicit = false) {
    const sheetId = state.cms && state.cms.sheetId;
    if (!sheetId) return;
    try {
      const [infoRows, expRows, videoRows] = await Promise.all([
        fetchSheetTab(sheetId, "ThongTin"),
        fetchSheetTab(sheetId, "KinhNghiem"),
        fetchSheetTab(sheetId, "Video")
      ]);

      const map = {};
      infoRows.forEach((row) => {
        if (row[0] && row[0] !== "Truong") map[row[0].trim()] = (row[1] || "").trim();
      });

      if (map.name) {
        state.profile.name = map.name;
        state.profile.displayName = map.name.toUpperCase();
      }
      if (map.heroTagline) state.profile.heroLead = map.heroTagline;
      if (map.location) state.profile.location = map.location;
      if (map.email) state.profile.email = map.email;
      if (map.phone) {
        state.profile.phone = map.phone;
        state.profile.phoneRaw = map.phone.replace(/\s+/g, "");
      }
      if (map.cvUrl) state.profile.cvUrl = map.cvUrl;
      if (map.bio1) state.profile.bioGreeting = map.bio1;
      const bios = [map.bio2, map.bio3, map.bio4].filter(Boolean);
      if (bios.length) state.profile.bioParagraphs = bios;
      if (map.school) state.profile.education.school = map.school;
      if (map.major) state.profile.education.major = map.major;
      if (map.eduPeriod) state.profile.education.period = map.eduPeriod;
      if (map.tools) {
        state.profile.tools = map.tools.split(",").map((t) => t.trim().toUpperCase()).filter(Boolean);
      }
      if (map.skillsVideo) {
        state.profile.skills[0].items = map.skillsVideo.split("|").map((s) => s.trim()).filter(Boolean);
      }
      if (map.skillsSupport) {
        state.profile.skills[1].items = map.skillsSupport.split("|").map((s) => s.trim()).filter(Boolean);
      }

      const parsedExp = expRows
        .filter((r) => r[0] && r[0] !== "CongTy")
        .map((r) => ({
          company: r[0],
          role: r[1] || "",
          period: r[2] || "",
          type: r[3] || "",
          image: r[4] || "assets/exp-luxine.jpg",
          summary: r[5] || ""
        }));
      if (parsedExp.length) state.profile.experience = parsedExp;

      const labelByCat = {
        film: "FILM",
        commercial: "COMMERCIAL",
        bts: "BEHIND THE SCENES",
        interview: "INTERVIEW",
        "talking-head": "TALKING HEAD",
        "short-form": "SHORT-FORM"
      };
      const parsedVideos = videoRows
        .filter((r) => r[0] && r[0] !== "TheLoai" && extractDriveId(r[6]))
        .map((r, i) => {
          const cat = String(r[0]).trim().toLowerCase();
          return {
            id: `sheet-vid-${i}`,
            category: labelByCat[cat] ? cat : "short-form",
            categoryLabel: labelByCat[cat] || "SHORT-FORM",
            client: r[1] || "",
            title: r[2] || `Video #${i + 1}`,
            description: r[3] || "",
            role: r[4] || "EDITOR",
            aspect: String(r[5] || "").includes("16") ? "16:9" : "9:16",
            driveId: extractDriveId(r[6])
          };
        });
      if (parsedVideos.length) state.videos = parsedVideos;

      cmsSyncStatus.textContent = "Đã đồng bộ trực tiếp từ Google Sheets ✓";
      renderAll();
      if (explicit) showToast("Đã tải dữ liệu mới nhất từ Google Sheets!");
    } catch {
      if (explicit) {
        showToast("Hãy bật Chia sẻ (Bất kỳ ai có đường liên kết → Người xem) trên Google Sheet trước nhé!");
      }
    }
  }

  function renderProfile() {
    const p = state.profile;
    if (p.heroImage) {
      heroPortraitEl.src = p.heroImage.startsWith("data:") ? p.heroImage : `${p.heroImage}?v=7`;
    }
    heroKickerEl.textContent = p.heroKicker || "";
    heroDisplayNameEl.textContent = p.displayName || p.name || "";
    heroLeadEl.textContent = p.heroLead || "";
    heroWorksBtn.textContent = `${state.videos.length} DỰ ÁN`;
    heroCvBtn.href = p.cvUrl;
    navCvBtn.href = p.cvUrl;
    mobileCvLink.href = p.cvUrl;
    contactCvCta.href = p.cvUrl;

    bioGreetingEl.textContent = p.bioGreeting;
    bioParagraphsEl.innerHTML = p.bioParagraphs
      .map((para) => `<p>${formatBioHtml(para)}</p>`)
      .join("");

    eduSchoolEl.textContent = p.education.school;
    eduMajorEl.textContent = p.education.major;
    eduPeriodEl.textContent = p.education.period;

    toolListEl.innerHTML = "";
    p.tools.forEach((tool) => {
      const span = document.createElement("span");
      span.className = "tool-chip";
      span.textContent = tool;
      toolListEl.appendChild(span);
    });

    skillsGridEl.innerHTML = "";
    p.skills.forEach((group) => {
      const panel = document.createElement("article");
      panel.className = "skill-panel";
      panel.innerHTML = `
        <h3 class="skill-panel-title">${escapeHtml(group.title)}</h3>
        <ul class="skill-list">
          ${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      `;
      skillsGridEl.appendChild(panel);
    });

    expGridEl.innerHTML = "";
    p.experience.forEach((exp) => {
      const card = document.createElement("article");
      card.className = "exp-card";
      card.innerHTML = `
        <div class="exp-thumb-wrap">
          <img src="${escapeHtml(exp.image)}" alt="${escapeHtml(exp.company)}" class="exp-thumb" />
        </div>
        <div class="exp-body">
          <h3 class="exp-company">${escapeHtml(exp.company)}</h3>
          <p class="exp-role">${escapeHtml(exp.role)}</p>
          <span class="exp-period">${escapeHtml(exp.period)} · ${escapeHtml(exp.type)}</span>
          <p class="exp-summary">${escapeHtml(exp.summary)}</p>
        </div>
      `;
      expGridEl.appendChild(card);
    });

    contactLocationEl.textContent = p.location;
    contactEmailLink.textContent = p.email.toUpperCase();
    contactEmailLink.href = `mailto:${p.email}`;
    contactEmailCta.href = `mailto:${p.email}?subject=${encodeURIComponent("Liên hệ hợp tác Video Editor")}`;
    contactPhoneLink.textContent = p.phone;
    contactPhoneLink.href = `tel:${p.phoneRaw || p.phone.replace(/\s+/g, "")}`;
  }

  function renderFilterTabs() {
    filterBarEl.innerHTML = "";
    state.categories.forEach((cat) => {
      const count =
        cat.id === "all"
          ? state.videos.length
          : state.videos.filter((v) => v.category === cat.id).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.id = `tab-${cat.id}`;
      btn.className = `filter-tab${activeCategory === cat.id ? " active" : ""}`;
      btn.setAttribute("aria-selected", String(activeCategory === cat.id));
      btn.textContent = `${cat.label} (${count})`;
      btn.addEventListener("click", () => {
        activeCategory = cat.id;
        renderFilterTabs();
        renderWorks();
      });
      filterBarEl.appendChild(btn);
    });
  }

  function createVideoCard(video, playlistIndex) {
    const isWide = video.aspect === "16:9";
    const thumbUrl = `https://lh3.googleusercontent.com/d/${video.driveId}=w720`;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "video-card";
    card.id = `video-${video.id}`;
    card.setAttribute("aria-label", `Phát video ${video.title} — ${video.client}`);

    card.innerHTML = `
      <div class="video-poster ${isWide ? "aspect-wide" : "aspect-reel"}">
        <img
          src="${thumbUrl}"
          alt="${escapeHtml(video.title)}"
          class="video-thumb"
          loading="lazy"
          referrerpolicy="no-referrer"
        />
        <div class="video-poster-scrim"></div>
        <span class="video-format-tag">${escapeHtml(video.aspect)}</span>
        <span class="video-play-circle" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>
        </span>
      </div>
      <div class="video-card-body">
        <span class="video-client">${escapeHtml(video.client)}</span>
        <h4 class="video-title">${escapeHtml(video.title)}</h4>
        <p class="video-desc">${escapeHtml(video.description)}</p>
        <span class="video-role">${escapeHtml(video.role)}</span>
      </div>
    `;

    const imgEl = card.querySelector(".video-thumb");
    imgEl.addEventListener("error", () => {
      imgEl.style.display = "none";
    });

    card.addEventListener("click", () => openLightbox(playlistIndex));
    return card;
  }

  function renderWorks() {
    worksContainerEl.innerHTML = "";
    const allSections = [
      { id: "film", title: "FILM", grad: "canva-gradient-rl", sub: "DỰNG PHIM ĐIỆN ẢNH · 16:9", wide: true },
      { id: "commercial", title: "COMMERCIAL", grad: "canva-gradient-lr", sub: "QUẢNG CÁO THƯƠNG MẠI TVC · 16:9", wide: true },
      { id: "bts", title: "BEHIND THE SCENES", grad: "canva-gradient-rl", sub: "HẬU TRƯỜNG GHI HÌNH · 16:9", wide: true },
      { id: "interview", title: "SOCIAL CONTENT — INTERVIEW", grad: "canva-gradient-lr", sub: "PHỎNG VẤN THỰC TẾ & STREET INTERVIEW · 9:16", wide: false },
      { id: "talking-head", title: "TALKING HEAD", grad: "canva-gradient-rl", sub: "CHIA SẺ CHUYÊN MÔN & BRAND STORY · 9:16", wide: false },
      { id: "short-form", title: "SHORT-FORM", grad: "canva-gradient-lr", sub: "TEASER, CULINARY, LIFESTYLE & RECAP · 9:16", wide: false }
    ];

    const sections =
      activeCategory === "all"
        ? allSections
        : allSections.filter((s) => s.id === activeCategory);

    currentPlaylist =
      activeCategory === "all"
        ? state.videos
        : state.videos.filter((v) => v.category === activeCategory);

    sections.forEach((sec) => {
      const items = currentPlaylist.filter((v) => v.category === sec.id);
      if (items.length === 0) return;

      const block = document.createElement("div");
      block.className = "category-block";

      const headerDiv = document.createElement("div");
      headerDiv.className = "category-block-header";
      headerDiv.innerHTML = `
        <h3 class="canva-display ${sec.grad} category-block-title">${escapeHtml(sec.title)}</h3>
        <span class="category-block-sub">${escapeHtml(sec.sub)} · ${items.length} VIDEO</span>
      `;

      const grid = document.createElement("div");
      grid.className = sec.wide
        ? `video-grid-wide${items.length === 1 ? " single-item" : ""}`
        : "video-grid-reel";

      items.forEach((video) => {
        const idx = currentPlaylist.findIndex((x) => x.id === video.id);
        grid.appendChild(createVideoCard(video, idx));
      });

      block.appendChild(headerDiv);
      block.appendChild(grid);
      worksContainerEl.appendChild(block);
    });
  }

  function renderAll() {
    applyDesign();
    renderProfile();
    renderFilterTabs();
    renderWorks();
    syncDesignControls();
    syncEditorFields();
  }

  // Lightbox
  function loadLightboxItem(index) {
    const video = currentPlaylist[index];
    if (!video) return;

    currentIndex = index;
    lightboxStage.classList.toggle("stage-reel", video.aspect === "9:16");
    lightboxCategory.textContent = video.categoryLabel;
    lightboxClient.textContent = video.client;
    lightboxCounter.textContent = `${index + 1} / ${currentPlaylist.length}`;
    lightboxTitle.textContent = video.title;
    lightboxDesc.textContent = video.description;
    lightboxRole.textContent = video.role;
    lightboxDriveLink.href = `https://drive.google.com/file/d/${video.driveId}/view`;
    lightboxIframe.src = `https://drive.google.com/file/d/${video.driveId}/preview`;
  }

  function openLightbox(index) {
    loadLightboxItem(index);
    lightboxEl.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightboxEl.setAttribute("hidden", "");
    lightboxIframe.src = "about:blank";
    document.body.style.overflow = "";
  }

  function syncEditorFields() {
    const p = state.profile;
    edDisplayName.value = p.displayName || p.name || "";
    edHeroKicker.value = p.heroKicker || "";
    edHeroLead.value = p.heroLead || "";
    edBioGreeting.value = p.bioGreeting || "";
    edBioBody.value = (p.bioParagraphs || []).join("\n");
    edEduSchool.value = (p.education && p.education.school) || "";
    edEduMajor.value = (p.education && p.education.major) || "";
    edEduPeriod.value = (p.education && p.education.period) || "";
    edTools.value = (p.tools || []).join(", ");
    edSkillsVideo.value = (p.skills && p.skills[0] ? p.skills[0].items : []).join("\n");
    edSkillsSupport.value = (p.skills && p.skills[1] ? p.skills[1].items : []).join("\n");
    edEmail.value = p.email || "";
    edPhone.value = p.phone || "";
    edLocation.value = p.location || "";
    edCvUrl.value = p.cvUrl || "";
    edVideoCount.textContent = String(state.videos.length);
    renderEditorVideoList();
  }

  function renderEditorVideoList() {
    edVideoList.innerHTML = "";
    state.videos.forEach((v, idx) => {
      const row = document.createElement("div");
      row.className = "ed-video-row";
      row.innerHTML = `
        <div class="ed-video-row-info">
          <div class="ed-video-row-title">${escapeHtml(v.title)}</div>
          <div class="ed-video-row-meta">${escapeHtml(v.categoryLabel)} · ${escapeHtml(v.client)} (${escapeHtml(v.aspect)})</div>
        </div>
        <div class="ed-video-row-actions">
          <button type="button" class="ed-mini-btn" data-move-up="${idx}" title="Lên">↑</button>
          <button type="button" class="ed-mini-btn" data-move-down="${idx}" title="Xuống">↓</button>
          <button type="button" class="ed-mini-btn danger" data-del-vid="${idx}" title="Xoá">Xoá</button>
        </div>
      `;
      edVideoList.appendChild(row);
    });

    edVideoList.querySelectorAll("[data-move-up]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-move-up"));
        if (i <= 0) return;
        [state.videos[i - 1], state.videos[i]] = [state.videos[i], state.videos[i - 1]];
        saveDraft();
        renderAll();
      });
    });

    edVideoList.querySelectorAll("[data-move-down]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-move-down"));
        if (i >= state.videos.length - 1) return;
        [state.videos[i + 1], state.videos[i]] = [state.videos[i], state.videos[i + 1]];
        saveDraft();
        renderAll();
      });
    });

    edVideoList.querySelectorAll("[data-del-vid]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-del-vid"));
        state.videos.splice(i, 1);
        saveDraft();
        renderAll();
        showToast("Đã xoá video khỏi danh sách.");
      });
    });
  }

  function buildDataJsCode() {
    return `window.PORTFOLIO_DATA = ${JSON.stringify(state, null, 2)};\n`;
  }

  // Bind Global Design Controls (instant live preview!)
  function bindDesignControl(el, key, isNumber = false, valEl = null, suffix = "") {
    const eventName = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(eventName, () => {
      state.design[key] = isNumber ? Number(el.value) : el.value;
      if (valEl) valEl.textContent = `${state.design[key]}${suffix}`;
      saveDraft();
      applyDesign();
    });
  }

  bindDesignControl(dsFontDisplay, "fontDisplay", false);
  bindDesignControl(dsFontBody, "fontBody", false);
  bindDesignControl(dsDisplayScale, "displayScale", true, dsDisplayScaleVal, "%");
  bindDesignControl(dsBodySize, "bodySize", true, dsBodySizeVal, "px");
  bindDesignControl(dsSectionPad, "sectionPadding", true, dsSectionPadVal, "px");
  bindDesignControl(dsBgColor, "bgColor", false);
  bindDesignControl(dsAccentColor, "accentColor", false);
  bindDesignControl(dsGradStart, "gradStart", false);
  bindDesignControl(dsGradEnd, "gradEnd", false);
  bindDesignControl(dsGradAngle, "gradAngle", true, dsGradAngleVal, "°");
  bindDesignControl(dsHeroH, "heroHeightVh", true, dsHeroHVal, "vh");
  bindDesignControl(dsHeroPosY, "heroPosY", true, dsHeroPosYVal, "%");
  bindDesignControl(dsHeroZoom, "heroZoom", true, dsHeroZoomVal, "%");
  bindDesignControl(dsColsWide, "colsWide", true);
  bindDesignControl(dsColsReel, "colsReel", true);

  dsResetPositions.addEventListener("click", () => {
    state.design.elements = {};
    saveDraft();
    applyDesign();
    if (selectedElId) selectDesignElement(selectedElId);
    showToast("Đã đặt lại toàn bộ vị trí & cỡ chữ riêng về mặc định.");
  });

  // Floating Canva Toolbar actions
  stFontSelect.addEventListener("change", () => {
    updateSelectedElement({ fontFamily: stFontSelect.value });
  });

  stSizeInput.addEventListener("input", () => {
    const v = Number(stSizeInput.value);
    if (v >= 10 && v <= 200) updateSelectedElement({ fontSize: v });
  });

  stSizeDec.addEventListener("click", () => {
    const v = Math.max(10, (Number(stSizeInput.value) || 20) - 2);
    stSizeInput.value = String(v);
    updateSelectedElement({ fontSize: v });
  });

  stSizeInc.addEventListener("click", () => {
    const v = Math.min(200, (Number(stSizeInput.value) || 20) + 2);
    stSizeInput.value = String(v);
    updateSelectedElement({ fontSize: v });
  });

  document.querySelectorAll("[data-st-align]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const align = btn.getAttribute("data-st-align");
      updateSelectedElement({ align });
      document.querySelectorAll("[data-st-align]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  stResetEl.addEventListener("click", () => {
    if (!selectedElId) return;
    delete state.design.elements[selectedElId];
    saveDraft();
    applyDesign();
    selectDesignElement(selectedElId);
    showToast("Đã đặt lại khối này về vị trí gốc.");
  });

  stToggleDrawer.addEventListener("click", () => {
    if (editorModal.hasAttribute("hidden")) {
      editorModal.removeAttribute("hidden");
    } else {
      editorModal.setAttribute("hidden", "");
    }
  });

  stQuickSave.addEventListener("click", () => {
    editorModal.removeAttribute("hidden");
    switchEditorTab("sync");
  });

  stExitDesign.addEventListener("click", exitDesignMode);

  // Event wiring
  window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 24);
  }, { passive: true });

  mobileToggle.addEventListener("click", () => {
    const isHidden = mobileDrawer.hasAttribute("hidden");
    if (isHidden) {
      mobileDrawer.removeAttribute("hidden");
      mobileToggle.setAttribute("aria-expanded", "true");
    } else {
      mobileDrawer.setAttribute("hidden", "");
      mobileToggle.setAttribute("aria-expanded", "false");
    }
  });

  mobileDrawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileDrawer.setAttribute("hidden", "");
      mobileToggle.setAttribute("aria-expanded", "false");
    });
  });

  copyEmailBtn.addEventListener("click", () => copyText(state.profile.email));
  copyPhoneBtn.addEventListener("click", () => copyText(state.profile.phoneRaw || state.profile.phone));

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxBackdrop.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => {
    loadLightboxItem((currentIndex - 1 + currentPlaylist.length) % currentPlaylist.length);
  });
  lightboxNext.addEventListener("click", () => {
    loadLightboxItem((currentIndex + 1) % currentPlaylist.length);
  });

  openEditorBtn.addEventListener("click", () => enterDesignMode(true));
  closeEditorBtn.addEventListener("click", () => {
    editorModal.setAttribute("hidden", "");
    showToast("Đã thu gọn bảng — bạn có thể kéo thả trực tiếp trên trang!");
  });

  document.querySelectorAll(".ed-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchEditorTab(tab.getAttribute("data-ed-tab")));
  });

  edApplyProfile.addEventListener("click", () => {
    const p = state.profile;
    p.displayName = edDisplayName.value.trim() || p.displayName;
    p.heroKicker = edHeroKicker.value.trim();
    p.heroLead = edHeroLead.value.trim();
    p.bioGreeting = edBioGreeting.value.trim();
    p.bioParagraphs = edBioBody.value.split("\n").map((s) => s.trim()).filter(Boolean);
    p.education.school = edEduSchool.value.trim();
    p.education.major = edEduMajor.value.trim();
    p.education.period = edEduPeriod.value.trim();
    p.tools = edTools.value.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
    if (p.skills[0]) p.skills[0].items = edSkillsVideo.value.split("\n").map((s) => s.trim()).filter(Boolean);
    if (p.skills[1]) p.skills[1].items = edSkillsSupport.value.split("\n").map((s) => s.trim()).filter(Boolean);
    p.email = edEmail.value.trim();
    p.phone = edPhone.value.trim();
    p.phoneRaw = p.phone.replace(/\s+/g, "");
    p.location = edLocation.value.trim();
    p.cvUrl = edCvUrl.value.trim();
    saveDraft();
    renderAll();
    showToast("Đã cập nhật nội dung! Mở tab 'Lưu Web' để xuất bản vĩnh viễn.");
  });

  edNewCat.addEventListener("change", () => {
    const c = edNewCat.value;
    edNewAspect.value = c === "film" || c === "commercial" || c === "bts" ? "16:9" : "9:16";
  });

  edAddVideoBtn.addEventListener("click", () => {
    const driveId = extractDriveId(edNewDrive.value);
    const title = edNewTitle.value.trim();
    if (!driveId || !title) {
      showToast("Vui lòng nhập Tên video và Link Google Drive hợp lệ!");
      return;
    }
    const cat = edNewCat.value;
    const labelMap = {
      film: "FILM",
      commercial: "COMMERCIAL",
      bts: "BEHIND THE SCENES",
      interview: "INTERVIEW",
      "talking-head": "TALKING HEAD",
      "short-form": "SHORT-FORM"
    };
    state.videos.unshift({
      id: `custom-${Date.now()}`,
      category: cat,
      categoryLabel: labelMap[cat] || "SHORT-FORM",
      client: edNewClient.value.trim().toUpperCase() || "DỰ ÁN MỚI",
      title: title.toUpperCase(),
      description: "",
      role: edNewRole.value.trim().toUpperCase() || "EDITOR",
      aspect: edNewAspect.value,
      driveId
    });
    edNewClient.value = "";
    edNewTitle.value = "";
    edNewDrive.value = "";
    saveDraft();
    renderAll();
    showToast("Đã thêm video mới! Mở tab 'Lưu Web' để xuất bản vĩnh viễn.");
  });

  edSyncSheetBtn.addEventListener("click", () => syncFromGoogleSheets(true));

  edCopyJsBtn.addEventListener("click", () => {
    copyText(buildDataJsCode(), "Đã sao chép mã data.js! Giờ mở GitHub dán đè (Ctrl+A, Ctrl+V) và bấm Commit.");
  });

  edExportJsBtn.addEventListener("click", () => {
    const blob = new Blob([buildDataJsCode()], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Đã tải file data.js về máy!");
  });

  edResetBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state = cloneData(DEFAULT_DATA);
    state.design = Object.assign(cloneData(DEFAULT_DESIGN), state.design || {});
    if (!state.design.elements) state.design.elements = {};
    cmsSyncStatus.textContent = "Đã khôi phục thiết kế & nội dung gốc";
    renderAll();
    if (selectedElId) selectDesignElement(selectedElId);
    showToast("Đã khôi phục toàn bộ thiết kế & nội dung mặc định.");
  });

  document.addEventListener("keydown", (e) => {
    if (!lightboxEl.hasAttribute("hidden")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") lightboxPrev.click();
      if (e.key === "ArrowRight") lightboxNext.click();
    } else if (isDesignMode && e.key === "Escape") {
      if (!editorModal.hasAttribute("hidden")) {
        editorModal.setAttribute("hidden", "");
      } else {
        selectDesignElement(null);
      }
    }
  });

  async function copyText(val, customMsg) {
    try {
      await navigator.clipboard.writeText(val);
      showToast(customMsg || `Đã sao chép: ${val}`);
    } catch {
      showToast(customMsg || val);
    }
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  // Init
  loadSavedDraft();
  renderAll();
  initCanvaCanvasInteractions();

  const params = new URLSearchParams(window.location.search);
  if (params.get("edit") === "1") {
    enterDesignMode(true);
  } else {
    syncFromGoogleSheets(false);
  }
})();
