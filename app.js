(function () {
  const DEFAULT_DATA = window.PORTFOLIO_DATA;
  if (!DEFAULT_DATA) return;

  const STORAGE_KEY = "tram_anh_portfolio_draft_v17";
  const ASSET_VER = "19";
  const MAX_HISTORY = 60;

  const GH_TOKEN_KEY = "tram_anh_gh_publish_token";
  const _ghHostMatch = /^([a-z0-9-]+)\.github\.io$/i.exec(window.location.hostname || "");
  const _ghPathSeg = (window.location.pathname || "").replace(/^\/+|\/+$/g, "").split("/")[0];
  const GH_OWNER = _ghHostMatch ? _ghHostMatch[1] : "tramanhvideoeditor";
  const GH_REPO = _ghHostMatch
    ? (_ghPathSeg && _ghPathSeg !== "index.html" ? _ghPathSeg : `${_ghHostMatch[1]}.github.io`)
    : "tramanhvideoeditor.github.io";
  const GH_FILE_PATH = "data.js";

  const DEFAULT_DESIGN = {
    fontDisplay: "Phudu",
    fontBody: "Phudu",
    bgColor: "#050507",
    accentColor: "#168bff",
    gradStart: "#74ecff",
    gradEnd: "#0066cc",
    gradAngle: 90,
    displayScale: 100,
    bodySize: 18,
    sectionPadding: 92,
    heroHeightVh: 82,
    heroPosY: 50,
    heroZoom: 100,
    portraitScale: 100,
    portraitX: 0,
    portraitY: 0,
    portraitHidden: false,
    colsWide: 2,
    colsReel: 4,
    sectionOrder: ["about", "skills", "experience", "works", "contact"],
    hiddenSections: [],
    customFonts: [],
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
  normalizeDesignState();

  let activeCategory = "all";
  let currentPlaylist = state.videos;
  let currentIndex = 0;
  let toastTimer = null;
  let isDesignMode = false;
  let selectedElId = null;

  // Undo / Redo history stack
  let undoStack = [];
  let redoStack = [];
  let inlineBeforeSnap = null;
  let inlineBeforeText = "";

  // DOM refs
  const header = document.getElementById("site-header");
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const sectionsFlow = document.getElementById("sections-flow");
  const layerPickText = document.getElementById("layer-pick-text");
  const layerPickPortrait = document.getElementById("layer-pick-portrait");
  const heroBgEl = document.getElementById("hero-bg-img");
  const heroPortfolioTextEl = document.getElementById("hero-portfolio-text");
  const heroPortraitShadowEl = document.getElementById("hero-portrait-shadow");
  const heroPortraitEl = document.getElementById("hero-portrait-img");
  const heroKickerEl = document.getElementById("hero-kicker");
  const heroDisplayNameEl = document.getElementById("hero-display-name");
  const heroLeadEl = document.getElementById("hero-lead");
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
  const stUndoBtn = document.getElementById("st-undo");
  const stRedoBtn = document.getElementById("st-redo");
  const studioSelectedLabel = document.getElementById("studio-selected-label");
  const studioElControls = document.getElementById("studio-el-controls");
  const stEditTextGroup = document.getElementById("st-edit-text-group");
  const stEditTextBtn = document.getElementById("st-edit-text");
  const stFontGroup = document.getElementById("st-font-group");
  const stFontSelect = document.getElementById("st-font-select");
  const stSizeLbl = document.getElementById("st-size-lbl");
  const stSizeDec = document.getElementById("st-size-dec");
  const stSizeInput = document.getElementById("st-size-input");
  const stSizeInc = document.getElementById("st-size-inc");
  const stAlignGroup = document.getElementById("st-align-group");
  const stColorGroup = document.getElementById("st-color-group");
  const stColorInput = document.getElementById("st-color-input");
  const stXyReadout = document.getElementById("st-xy-readout");
  const stResetEl = document.getElementById("st-reset-el");
  const stDeleteEl = document.getElementById("st-delete-el");
  const stToggleDrawer = document.getElementById("st-toggle-drawer");
  const stQuickSave = document.getElementById("st-quick-save");
  const stExitDesign = document.getElementById("st-exit-design");

  // Editor drawer refs
  const editorModal = document.getElementById("editor-modal");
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
  const dsPortraitScale = document.getElementById("ds-portrait-scale");
  const dsPortraitScaleVal = document.getElementById("ds-portrait-scale-val");
  const dsPortraitX = document.getElementById("ds-portrait-x");
  const dsPortraitXVal = document.getElementById("ds-portrait-x-val");
  const dsPortraitY = document.getElementById("ds-portrait-y");
  const dsPortraitYVal = document.getElementById("ds-portrait-y-val");
  const dsTogglePortrait = document.getElementById("ds-toggle-portrait");
  const dsHeroH = document.getElementById("ds-hero-h");
  const dsHeroHVal = document.getElementById("ds-hero-h-val");
  const dsHeroPosY = document.getElementById("ds-hero-posy");
  const dsHeroPosYVal = document.getElementById("ds-hero-posy-val");
  const dsHeroZoom = document.getElementById("ds-hero-zoom");
  const dsHeroZoomVal = document.getElementById("ds-hero-zoom-val");
  const dsColsWide = document.getElementById("ds-cols-wide");
  const dsColsReel = document.getElementById("ds-cols-reel");
  const dsDeletedCard = document.getElementById("ds-deleted-card");
  const dsDeletedList = document.getElementById("ds-deleted-list");
  const dsRestoreAllDeleted = document.getElementById("ds-restore-all-deleted");
  const dsSectionOrder = document.getElementById("ds-section-order");
  const dsResetPositions = document.getElementById("ds-reset-positions");

  // Profile/Video/Sync controls refs
  const edPortfolioText = document.getElementById("ed-portfolio-text");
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
  const ghTokenStatus = document.getElementById("gh-token-status");
  const ghConnectedBox = document.getElementById("gh-connected-box");
  const ghSetupBox = document.getElementById("gh-setup-box");
  const ghTokenInput = document.getElementById("gh-token-input");
  const edPublishNowBtn = document.getElementById("ed-publish-now-btn");
  const edDisconnectGhBtn = document.getElementById("ed-disconnect-gh-btn");
  const edConnectSaveBtn = document.getElementById("ed-connect-save-btn");

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeDesignState() {
    state.design = Object.assign(cloneData(DEFAULT_DESIGN), state.design || {});
    if (!state.design.elements || typeof state.design.elements !== "object") {
      state.design.elements = {};
    }
    if (!Array.isArray(state.design.hiddenSections)) {
      state.design.hiddenSections = [];
    }
    if (!Array.isArray(state.design.customFonts)) {
      state.design.customFonts = [];
    }
    if (!Array.isArray(state.design.sectionOrder) || !state.design.sectionOrder.length) {
      state.design.sectionOrder = DEFAULT_DESIGN.sectionOrder.slice();
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cssEscape(str) {
    if (window.CSS && typeof window.CSS.escape === "function") {
      return window.CSS.escape(str);
    }
    return String(str).replace(/["\\]/g, "\\$&");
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

  function rgbToHex(rgb) {
    if (!rgb) return "#ffffff";
    if (rgb.startsWith("#")) return rgb;
    const m = rgb.match(/\d+/g);
    if (!m || m.length < 3) return "#ffffff";
    return (
      "#" +
      m
        .slice(0, 3)
        .map((n) => Number(n).toString(16).padStart(2, "0"))
        .join("")
    );
  }

  // ---------- Hero Layer Switcher ----------
  function setHeroLayer(mode) {
    const isPortrait = mode === "portrait";
    document.body.classList.toggle("portrait-layer-active", isPortrait);
    if (layerPickText) layerPickText.classList.toggle("active", !isPortrait);
    if (layerPickPortrait) layerPickPortrait.classList.toggle("active", isPortrait);
  }

  // ---------- Undo / Redo History ----------
  function captureSnapshot() {
    return JSON.stringify(state);
  }

  function updateHistoryButtons() {
    if (stUndoBtn) stUndoBtn.disabled = undoStack.length === 0;
    if (stRedoBtn) stRedoBtn.disabled = redoStack.length === 0;
  }

  function pushHistory(snapshotStr) {
    const snap = snapshotStr || captureSnapshot();
    if (undoStack.length > 0 && undoStack[undoStack.length - 1] === snap) {
      return;
    }
    undoStack.push(snap);
    if (undoStack.length > MAX_HISTORY) {
      undoStack.shift();
    }
    redoStack = [];
    updateHistoryButtons();
  }

  function performUndo() {
    if (!undoStack.length) {
      showToast("Không còn bước nào để quay lại.");
      return;
    }
    const prevSnap = undoStack.pop();
    redoStack.push(captureSnapshot());
    state = JSON.parse(prevSnap);
    normalizeDesignState();
    saveDraft();
    renderAll();
    if (selectedElId) {
      const el = document.querySelector(`[data-design-el="${cssEscape(selectedElId)}"]`);
      if (el && !el.classList.contains("design-hidden")) {
        selectDesignElement(selectedElId);
      } else {
        selectDesignElement(null);
      }
    }
    updateHistoryButtons();
    showToast("↶ Đã quay lại bước trước!");
  }

  function performRedo() {
    if (!redoStack.length) {
      showToast("Không còn bước nào để làm lại.");
      return;
    }
    const nextSnap = redoStack.pop();
    undoStack.push(captureSnapshot());
    state = JSON.parse(nextSnap);
    normalizeDesignState();
    saveDraft();
    renderAll();
    if (selectedElId) {
      const el = document.querySelector(`[data-design-el="${cssEscape(selectedElId)}"]`);
      if (el && !el.classList.contains("design-hidden")) {
        selectDesignElement(selectedElId);
      } else {
        selectDesignElement(null);
      }
    }
    updateHistoryButtons();
    showToast("↷ Đã làm lại bước vừa hoàn tác!");
  }

  // ---------- Custom Local Fonts Helper ----------
  function ensureCustomFontOptions() {
    const fonts = state.design.customFonts || [];
    const selects = [stFontSelect, dsFontDisplay, dsFontBody];
    selects.forEach((sel) => {
      if (!sel) return;
      const customOpt = sel.querySelector('option[value="__custom__"]');
      fonts.forEach((fontName) => {
        if (!sel.querySelector(`option[value="${cssEscape(fontName)}"]`)) {
          const opt = document.createElement("option");
          opt.value = fontName;
          opt.textContent = `${fontName} (Font máy)`;
          if (customOpt) sel.insertBefore(opt, customOpt);
          else sel.appendChild(opt);
        }
      });
    });
  }

  function askForCustomFont(sel, fallbackVal) {
    const raw = window.prompt(
      "Nhập tên font có sẵn trên máy của bạn (VD: Phudu, Inter, SF Pro Display, SVN-Gilroy...):"
    );
    const cleaned = String(raw || "").trim().replace(/["';]/g, "");
    if (!cleaned) {
      sel.value = fallbackVal || "";
      return null;
    }
    if (!state.design.customFonts.includes(cleaned)) {
      state.design.customFonts.push(cleaned);
    }
    ensureCustomFontOptions();
    sel.value = cleaned;
    return cleaned;
  }

  // ---------- Storage ----------
  function loadSavedDraft() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.profile && Array.isArray(parsed.videos)) {
          state = parsed;
          normalizeDesignState();
          if (cmsSyncStatus) {
            cmsSyncStatus.textContent = "Đang dùng bản thiết kế đã chỉnh trên trình duyệt";
          }
        }
      }
    } catch {}
  }

  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  // ---------- Editable Text Detection ----------
  function isDataBoundText(el) {
    if (!el) return false;
    return Boolean(
      el.getAttribute("data-inline-field") ||
        el.getAttribute("data-bind-video") ||
        el.getAttribute("data-bind-exp") !== null ||
        el.getAttribute("data-bind-skill-title") !== null ||
        el.getAttribute("data-bind-skill-item") !== null ||
        el.getAttribute("data-bind-tool") !== null ||
        el.getAttribute("data-bind-bio") !== null ||
        el.getAttribute("data-bind-edu")
    );
  }

  function isEditableTextElement(el) {
    if (!el) return false;
    if (el.getAttribute("data-design-kind") === "portrait") return false;
    if (isDataBoundText(el)) return true;
    const tag = el.tagName;
    if (["H1", "H2", "H3", "H4", "P", "A", "SPAN", "LI"].includes(tag)) {
      return el.children.length === 0;
    }
    return false;
  }

  // ---------- Apply Visual Design ----------
  // Measure the preferred large cover title and compress only its horizontal
  // dimension when needed, so all letters stay within the original cover.
  function fitHeroTitle() {
    if (!heroPortfolioTextEl) return;
    const width = heroPortfolioTextEl.offsetWidth;
    const coverWidth = heroPortfolioTextEl.parentElement.clientWidth;
    if (!width || !coverWidth) return;
    heroPortfolioTextEl.style.setProperty("--title-natural-width", width + "px");
    heroPortfolioTextEl.style.setProperty("--title-fit", String(Math.min(1, coverWidth * .96 / width)));
  }

  function applyDesign() {
    const d = state.design || DEFAULT_DESIGN;
    const root = document.documentElement.style;

    root.setProperty("--font-display", `"${d.fontDisplay}", "Phudu", "Montserrat", sans-serif`);
    root.setProperty("--font-body", `"${d.fontBody}", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`);
    root.setProperty("--bg", d.bgColor || "#050507");
    root.setProperty("--canva-blue", d.accentColor || "#168bff");
    root.setProperty("--grad-start", d.gradStart || "#74ecff");
    root.setProperty("--grad-end", d.gradEnd || "#0066cc");
    root.setProperty("--grad-angle", `${Number(d.gradAngle ?? 90)}deg`);
    root.setProperty("--display-scale", String((Number(d.displayScale || 100)) / 100));
    root.setProperty("--body-size", `${Number(d.bodySize || 18)}px`);
    root.setProperty("--section-pad", `${Number(d.sectionPadding || 92)}px`);
    root.setProperty("--hero-height", `${Number(d.heroHeightVh || 82)}vh`);
    root.setProperty("--hero-pos-y", `${Number(d.heroPosY ?? 50)}%`);
    root.setProperty("--hero-zoom", String((Number(d.heroZoom || 100)) / 100));
    root.setProperty("--portrait-scale", String((Number(d.portraitScale ?? 100)) / 100));
    root.setProperty("--portrait-x", `${Number(d.portraitX || 0)}px`);
    root.setProperty("--portrait-y", `${Number(d.portraitY || 0)}px`);
    root.setProperty("--cols-wide", String(Number(d.colsWide || 2)));
    root.setProperty("--cols-reel", String(Number(d.colsReel || 4)));

    if (heroPortraitEl) {
      heroPortraitEl.classList.toggle("design-hidden", Boolean(d.portraitHidden));
    }
    if (heroPortraitShadowEl) {
      heroPortraitShadowEl.classList.toggle("design-hidden", Boolean(d.portraitHidden));
    }
    if (dsTogglePortrait) {
      dsTogglePortrait.textContent = d.portraitHidden ? "HIỆN LẠI ẢNH CHÂN DUNG" : "ẨN ẢNH CHÂN DUNG";
    }

    // Apply section order & hidden sections
    const hiddenSet = new Set(d.hiddenSections || []);
    if (sectionsFlow && Array.isArray(d.sectionOrder)) {
      d.sectionOrder.forEach((secId) => {
        const secEl = document.getElementById(secId);
        if (secEl && secEl.parentElement === sectionsFlow) {
          sectionsFlow.appendChild(secEl);
          secEl.classList.toggle("design-hidden", hiddenSet.has(secId));
        }
      });
    }

    // Apply per-element overrides
    document.querySelectorAll("[data-design-el]").forEach((el) => {
      const id = el.getAttribute("data-design-el");
      if (id === "hero-portrait") {
        // Portrait uses dedicated CSS vars (--portrait-scale/x/y) & portraitHidden
        return;
      }
      const cfg = (d.elements && d.elements[id]) || {};
      el.classList.toggle("design-hidden", Boolean(cfg.hidden));

      const x = Number(cfg.x || 0);
      const y = Number(cfg.y || 0);
      el.style.transform = x !== 0 || y !== 0 ? `translate(${x}px, ${y}px)` : "";
      el.style.fontFamily = cfg.fontFamily ? `"${cfg.fontFamily}", sans-serif` : "";
      el.style.fontSize = cfg.fontSize ? `${cfg.fontSize}px` : "";
      el.style.textAlign = cfg.align || "";

      if (cfg.color) {
        el.style.color = cfg.color;
        el.classList.add("design-custom-color");
      } else {
        el.style.color = "";
        el.classList.remove("design-custom-color");
      }

      if (isEditableTextElement(el) && !isDataBoundText(el)) {
        if (el.dataset.origHtml === undefined) {
          el.dataset.origHtml = el.innerHTML;
        }
        if (cfg.customText) {
          el.textContent = cfg.customText;
        } else if (el.dataset.origHtml !== undefined) {
          el.innerHTML = el.dataset.origHtml;
        }
      }
    });
    fitHeroTitle();
  }

  function renderHeroPortfolioText(text) {
    if (!heroPortfolioTextEl) return;
    heroPortfolioTextEl.textContent = String(text || "PORTFOLIO");
    fitHeroTitle();
  }

  function syncDesignControls() {
    ensureCustomFontOptions();
    const d = state.design || DEFAULT_DESIGN;
    if (dsFontDisplay) dsFontDisplay.value = d.fontDisplay;
    if (dsFontBody) dsFontBody.value = d.fontBody;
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

    if (dsPortraitScale) {
      dsPortraitScale.value = String(d.portraitScale ?? 100);
      dsPortraitScaleVal.textContent = `${d.portraitScale ?? 100}%`;
    }
    if (dsPortraitX) {
      dsPortraitX.value = String(d.portraitX ?? 0);
      dsPortraitXVal.textContent = `${d.portraitX ?? 0}px`;
    }
    if (dsPortraitY) {
      dsPortraitY.value = String(d.portraitY ?? 0);
      dsPortraitYVal.textContent = `${d.portraitY ?? 0}px`;
    }
    if (dsTogglePortrait) {
      dsTogglePortrait.textContent = d.portraitHidden ? "HIỆN LẠI ẢNH CHÂN DUNG" : "ẨN ẢNH CHÂN DUNG";
    }

    dsHeroH.value = String(d.heroHeightVh);
    dsHeroHVal.textContent = `${d.heroHeightVh}vh`;
    dsHeroPosY.value = String(d.heroPosY);
    dsHeroPosYVal.textContent = `${d.heroPosY}%`;
    dsHeroZoom.value = String(d.heroZoom);
    dsHeroZoomVal.textContent = `${d.heroZoom}%`;
    dsColsWide.value = String(d.colsWide);
    dsColsReel.value = String(d.colsReel);
    renderDeletedList();
    renderSectionOrderList();
    updateHistoryButtons();
  }

  function renderDeletedList() {
    if (!dsDeletedCard || !dsDeletedList) return;
    dsDeletedList.innerHTML = "";
    const entries = [];
    const elems = state.design.elements || {};
    Object.keys(elems).forEach((id) => {
      if (elems[id] && elems[id].hidden) {
        const el = document.querySelector(`[data-design-el="${cssEscape(id)}"]`);
        const label = elems[id].label || (el && el.getAttribute("data-design-label")) || id;
        entries.push({ type: "element", id, label });
      }
    });
    if (state.design.portraitHidden) {
      entries.push({ type: "portrait", id: "__portrait__", label: "Ảnh chân dung trang bìa" });
    }
    (state.design.hiddenSections || []).forEach((secId) => {
      entries.push({ type: "section", id: secId, label: SECTION_LABELS[secId] || secId });
    });

    if (!entries.length) {
      dsDeletedCard.setAttribute("hidden", "");
      return;
    }

    dsDeletedCard.removeAttribute("hidden");
    entries.forEach((item) => {
      const row = document.createElement("div");
      row.className = "ed-video-row";
      row.innerHTML = `
        <div class="ed-video-row-info">
          <div class="ed-video-row-title">${escapeHtml(item.label)}</div>
        </div>
        <div class="ed-video-row-actions">
          <button type="button" class="ed-mini-btn" data-restore-type="${item.type}" data-restore-id="${escapeHtml(item.id)}">Khôi phục</button>
        </div>
      `;
      dsDeletedList.appendChild(row);
    });

    dsDeletedList.querySelectorAll("[data-restore-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pushHistory();
        const type = btn.getAttribute("data-restore-type");
        const id = btn.getAttribute("data-restore-id");
        if (type === "portrait") {
          state.design.portraitHidden = false;
        } else if (type === "section") {
          state.design.hiddenSections = (state.design.hiddenSections || []).filter((x) => x !== id);
        } else if (state.design.elements[id]) {
          delete state.design.elements[id].hidden;
        }
        saveDraft();
        applyDesign();
        syncDesignControls();
        showToast("Đã khôi phục mục vừa chọn!");
      });
    });
  }

  function renderSectionOrderList() {
    dsSectionOrder.innerHTML = "";
    const order = state.design.sectionOrder || DEFAULT_DESIGN.sectionOrder;
    const hiddenSet = new Set(state.design.hiddenSections || []);
    order.forEach((secId, idx) => {
      const isHidden = hiddenSet.has(secId);
      const row = document.createElement("div");
      row.className = "ed-video-row";
      row.innerHTML = `
        <div class="ed-video-row-info">
          <div class="ed-video-row-title" style="${isHidden ? "opacity:0.45;text-decoration:line-through;" : ""}">${escapeHtml(SECTION_LABELS[secId] || secId)}</div>
        </div>
        <div class="ed-video-row-actions">
          <button type="button" class="ed-mini-btn" data-sec-up="${idx}" title="Lên">↑</button>
          <button type="button" class="ed-mini-btn" data-sec-down="${idx}" title="Xuống">↓</button>
          <button type="button" class="ed-mini-btn ${isHidden ? "" : "danger"}" data-sec-toggle="${secId}" title="${isHidden ? "Hiện lại mục này" : "Ẩn/Xoá mục này"}">${isHidden ? "Hiện" : "Xoá"}</button>
        </div>
      `;
      dsSectionOrder.appendChild(row);
    });

    dsSectionOrder.querySelectorAll("[data-sec-up]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-sec-up"));
        if (i <= 0) return;
        pushHistory();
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
        pushHistory();
        [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
        saveDraft();
        applyDesign();
        renderSectionOrderList();
      });
    });

    dsSectionOrder.querySelectorAll("[data-sec-toggle]").forEach((b) => {
      b.addEventListener("click", () => {
        const secId = b.getAttribute("data-sec-toggle");
        pushHistory();
        const set = new Set(state.design.hiddenSections || []);
        if (set.has(secId)) set.delete(secId);
        else set.add(secId);
        state.design.hiddenSections = Array.from(set);
        saveDraft();
        applyDesign();
        syncDesignControls();
        showToast(set.has(secId) ? "Đã ẩn mục khỏi trang — bấm ↶ Quay lại để hoàn tác." : "Đã hiện lại mục trên trang.");
      });
    });
  }

  // ---------- Canva-Style Selection, Dragging, Resizing, Deleting & Inline Text Editing ----------
  function startInlineEdit(el) {
    if (!el || !isEditableTextElement(el)) return;
    inlineBeforeSnap = captureSnapshot();
    inlineBeforeText = el.textContent;
    el.setAttribute("contenteditable", "true");
    el.focus();
    try {
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    } catch {}
    showToast("Đang sửa chữ trực tiếp — gõ xong nhấn Enter hoặc click ra ngoài để lưu!");
  }

  function selectDesignElement(id) {
    document.querySelectorAll("[data-design-el].design-selected").forEach((el) => {
      el.classList.remove("design-selected");
    });
    selectedElId = id;
    if (!id) {
      studioSelectedLabel.textContent = "Click bất kỳ chữ/ảnh nào để sửa · Kéo hoặc bấm 🗑 Xoá";
      studioElControls.setAttribute("hidden", "");
      return;
    }

    const el = document.querySelector(`[data-design-el="${cssEscape(id)}"]`);
    if (!el) {
      selectedElId = null;
      studioElControls.setAttribute("hidden", "");
      return;
    }
    el.classList.add("design-selected");

    const label = el.getAttribute("data-design-label") || id;
    studioSelectedLabel.textContent = label;
    studioElControls.removeAttribute("hidden");

    const isPortrait = id === "hero-portrait";
    const canEditText = isEditableTextElement(el);

    if (stEditTextGroup) stEditTextGroup.style.display = canEditText ? "flex" : "none";
    if (stFontGroup) stFontGroup.style.display = isPortrait ? "none" : "flex";
    if (stAlignGroup) stAlignGroup.style.display = isPortrait ? "none" : "flex";
    if (stColorGroup) stColorGroup.style.display = isPortrait ? "none" : "flex";

    if (isPortrait) {
      setHeroLayer("portrait");
      if (stSizeLbl) stSizeLbl.textContent = "Cỡ ảnh %";
      stSizeInput.min = "30";
      stSizeInput.max = "150";
      stSizeInput.step = "2";
      stSizeInput.value = String(state.design.portraitScale ?? 100);
      stXyReadout.textContent = `X:${Math.round(state.design.portraitX || 0)} Y:${Math.round(state.design.portraitY || 0)}`;
      return;
    }

    if (id === "hero-portfolio-text") {
      setHeroLayer("text");
    }

    if (stSizeLbl) stSizeLbl.textContent = "Cỡ";
    stSizeInput.min = "10";
    stSizeInput.max = "360";
    stSizeInput.step = "2";

    ensureCustomFontOptions();
    const cfg = state.design.elements[id] || {};
    const computed = window.getComputedStyle(el);
    const computedPx = Math.round(parseFloat(computed.fontSize) || 18);
    stFontSelect.value = cfg.fontFamily || "";
    stSizeInput.value = String(cfg.fontSize || computedPx);
    if (stColorInput) {
      stColorInput.value = cfg.color || rgbToHex(computed.color);
    }
    stXyReadout.textContent = `X:${Math.round(cfg.x || 0)} Y:${Math.round(cfg.y || 0)}`;

    document.querySelectorAll("[data-st-align]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-st-align") === (cfg.align || ""));
    });
  }

  function updateSelectedElement(patch, recordUndo = true) {
    if (!selectedElId || selectedElId === "hero-portrait") return;
    if (recordUndo) pushHistory();
    if (!state.design.elements[selectedElId]) state.design.elements[selectedElId] = {};
    Object.assign(state.design.elements[selectedElId], patch);
    saveDraft();
    applyDesign();
    const cfg = state.design.elements[selectedElId];
    stXyReadout.textContent = `X:${Math.round(cfg.x || 0)} Y:${Math.round(cfg.y || 0)}`;
  }

  function deleteSelectedElement() {
    if (!selectedElId) return;
    const id = selectedElId;
    const el = document.querySelector(`[data-design-el="${cssEscape(id)}"]`);
    const label = (el && el.getAttribute("data-design-label")) || id;
    pushHistory();

    if (id === "hero-portrait") {
      state.design.portraitHidden = true;
      selectDesignElement(null);
      saveDraft();
      applyDesign();
      syncDesignControls();
      showToast("Đã xoá ảnh chân dung — bấm ↶ Quay lại (Ctrl+Z) để khôi phục!");
      return;
    }

    if (el && el.hasAttribute("data-video-id")) {
      const vidId = el.getAttribute("data-video-id");
      state.videos = state.videos.filter((v) => v.id !== vidId);
      selectDesignElement(null);
      saveDraft();
      renderAll();
      showToast(`Đã xoá "${label}" — bấm ↶ Quay lại (Ctrl+Z) để khôi phục!`);
      return;
    }

    if (!state.design.elements[id]) state.design.elements[id] = {};
    state.design.elements[id].hidden = true;
    state.design.elements[id].label = label;
    selectDesignElement(null);
    saveDraft();
    applyDesign();
    renderDeletedList();
    showToast(`Đã xoá "${label}" — bấm ↶ Quay lại (Ctrl+Z) để khôi phục!`);
  }

  function commitInlineEdit(el) {
    if (!el || !el.getAttribute || el.getAttribute("contenteditable") !== "true") return;
    el.removeAttribute("contenteditable");
    const id = el.getAttribute("data-design-el");
    const val = el.textContent.trim();

    if (!val) {
      if (id === "hero-portfolio-text") {
        renderHeroPortfolioText(inlineBeforeText);
      } else {
        el.textContent = inlineBeforeText;
      }
      inlineBeforeSnap = null;
      return;
    }

    if (val === inlineBeforeText.trim()) {
      if (id === "hero-portfolio-text") renderHeroPortfolioText(val);
      inlineBeforeSnap = null;
      return;
    }

    if (inlineBeforeSnap) pushHistory(inlineBeforeSnap);
    inlineBeforeSnap = null;

    const inlineField = el.getAttribute("data-inline-field");
    const bindVideo = el.getAttribute("data-bind-video");
    const bindExp = el.getAttribute("data-bind-exp");
    const bindSkillTitle = el.getAttribute("data-bind-skill-title");
    const bindSkillItem = el.getAttribute("data-bind-skill-item");
    const bindTool = el.getAttribute("data-bind-tool");
    const bindBio = el.getAttribute("data-bind-bio");
    const bindEdu = el.getAttribute("data-bind-edu");
    const bindField = el.getAttribute("data-bind-field");

    if (bindVideo && bindField) {
      const vid = state.videos.find((v) => v.id === bindVideo);
      if (vid) {
        vid[bindField] = val;
        renderEditorVideoList();
      }
    } else if (bindExp !== null && bindField) {
      const exp = state.profile.experience[Number(bindExp)];
      if (exp) exp[bindField] = val;
    } else if (bindSkillTitle !== null) {
      const grp = state.profile.skills[Number(bindSkillTitle)];
      if (grp) grp.title = val;
    } else if (bindSkillItem !== null) {
      const [gi, ii] = bindSkillItem.split(":").map(Number);
      if (state.profile.skills[gi] && state.profile.skills[gi].items[ii] !== undefined) {
        state.profile.skills[gi].items[ii] = val;
      }
      syncEditorFields();
    } else if (bindTool !== null) {
      const ti = Number(bindTool);
      if (state.profile.tools[ti] !== undefined) {
        state.profile.tools[ti] = val;
      }
      syncEditorFields();
    } else if (bindBio !== null) {
      const bi = Number(bindBio);
      if (state.profile.bioParagraphs[bi] !== undefined) {
        state.profile.bioParagraphs[bi] = val;
        el.innerHTML = formatBioHtml(val);
      }
      syncEditorFields();
    } else if (bindEdu) {
      state.profile.education[bindEdu] = val;
      syncEditorFields();
    } else if (inlineField) {
      state.profile[inlineField] = val;
      if (inlineField === "heroPortfolioText") {
        renderHeroPortfolioText(val);
      }
      if (inlineField === "phone") {
        state.profile.phoneRaw = val.replace(/\s+/g, "");
        if (contactPhoneLink) contactPhoneLink.href = `tel:${state.profile.phoneRaw}`;
      }
      if (inlineField === "email") {
        if (contactEmailLink) contactEmailLink.href = `mailto:${val}`;
        if (contactEmailCta) contactEmailCta.href = `mailto:${val}?subject=${encodeURIComponent("Liên hệ hợp tác Video Editor")}`;
      }
      syncEditorFields();
    } else if (id) {
      if (!state.design.elements[id]) state.design.elements[id] = {};
      state.design.elements[id].customText = val;
    }

    saveDraft();
    showToast("Đã lưu nội dung chữ mới!");
  }

  function initCanvaCanvasInteractions() {
    let dragEl = null;
    let dragId = null;
    let dragMoved = false;
    let dragSnap = null;
    let startX = 0;
    let startY = 0;
    let origX = 0;
    let origY = 0;
    let dragScale = 1;

    document.addEventListener("pointerdown", (e) => {
      if (!isDesignMode) return;
      if (e.button !== 0) return;
      if (
        e.target.closest("#studio-bar") ||
        e.target.closest("#editor-modal") ||
        e.target.closest("#video-lightbox") ||
        e.target.closest("#hero-layer-bar")
      ) {
        return;
      }
      const el = e.target.closest("[data-design-el]");
      if (!el) return;
      if (el.getAttribute("contenteditable") === "true") return;

      e.stopPropagation();
      const id = el.getAttribute("data-design-el");
      selectDesignElement(id);
      dragEl = el;
      dragId = id;
      dragMoved = false;
      dragSnap = captureSnapshot();
      startX = e.clientX;
      startY = e.clientY;
      const scaledSection = el.closest("#sections-flow > .section, .site-footer");
      dragScale = scaledSection ? Number.parseFloat(getComputedStyle(scaledSection).zoom) || 1 : 1;
      if (id === "hero-portrait") {
        origX = Number(state.design.portraitX || 0);
        origY = Number(state.design.portraitY || 0);
      } else {
        const cfg = state.design.elements[id] || {};
        origX = Number(cfg.x || 0);
        origY = Number(cfg.y || 0);
      }
      el.classList.add("design-dragging");
      try { el.setPointerCapture(e.pointerId); } catch {}
    });

    document.addEventListener("pointermove", (e) => {
      if (!dragEl || !dragId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
      if (!dragMoved) return;
      const nx = Math.round(origX + dx / dragScale);
      const ny = Math.round(origY + dy / dragScale);
      if (dragId === "hero-portrait") {
        state.design.portraitX = nx;
        state.design.portraitY = ny;
        document.documentElement.style.setProperty("--portrait-x", `${nx}px`);
        document.documentElement.style.setProperty("--portrait-y", `${ny}px`);
        if (dsPortraitX) {
          dsPortraitX.value = String(Math.max(-350, Math.min(350, nx)));
          dsPortraitXVal.textContent = `${nx}px`;
        }
        if (dsPortraitY) {
          dsPortraitY.value = String(Math.max(-200, Math.min(200, ny)));
          dsPortraitYVal.textContent = `${ny}px`;
        }
      } else {
        if (!state.design.elements[dragId]) state.design.elements[dragId] = {};
        state.design.elements[dragId].x = nx;
        state.design.elements[dragId].y = ny;
        dragEl.style.transform = `translate(${nx}px, ${ny}px)`;
      }
      stXyReadout.textContent = `X:${nx} Y:${ny}`;
    });

    function finishDrag(e) {
      if (!dragEl) return;
      dragEl.classList.remove("design-dragging");
      try { dragEl.releasePointerCapture(e.pointerId); } catch {}
      if (dragMoved && dragSnap) {
        pushHistory(dragSnap);
        saveDraft();
      }
      dragEl = null;
      dragId = null;
      dragSnap = null;
      dragMoved = false;
    }

    document.addEventListener("pointerup", finishDrag);
    document.addEventListener("pointercancel", finishDrag);

    // Intercept clicks in Design Mode so links/video lightboxes don't fire while selecting
    document.addEventListener(
      "click",
      (e) => {
        if (!isDesignMode) return;
        if (
          e.target.closest("#studio-bar") ||
          e.target.closest("#editor-modal") ||
          e.target.closest("#hero-layer-bar")
        ) {
          return;
        }
        const el = e.target.closest("[data-design-el]");
        if (el) {
          if (el.getAttribute("contenteditable") !== "true") {
            e.preventDefault();
            e.stopPropagation();
            selectDesignElement(el.getAttribute("data-design-el"));
          }
          return;
        }
        selectDesignElement(null);
      },
      true
    );

    // Double-click ANY text element to edit inline immediately
    document.addEventListener("dblclick", (e) => {
      if (!isDesignMode) return;
      if (
        e.target.closest("#studio-bar") ||
        e.target.closest("#editor-modal") ||
        e.target.closest("#hero-layer-bar")
      ) {
        return;
      }
      const el = e.target.closest("[data-design-el]");
      if (!el || !isEditableTextElement(el)) return;
      e.preventDefault();
      e.stopPropagation();
      selectDesignElement(el.getAttribute("data-design-el"));
      startInlineEdit(el);
    });

    document.addEventListener("focusout", (e) => {
      commitInlineEdit(e.target);
    });

    document.addEventListener("keydown", (e) => {
      const active = document.activeElement;
      if (active && active.getAttribute && active.getAttribute("contenteditable") === "true") {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          active.blur();
        }
      }
    });
  }

  function enterDesignMode(openDrawer = true) {
    isDesignMode = true;
    document.body.classList.add("design-mode");
    setHeroLayer("text");
    studioBar.removeAttribute("hidden");
    syncDesignControls();
    syncEditorFields();
    syncGitHubConnectUI();
    if (openDrawer) {
      editorModal.removeAttribute("hidden");
    }
  }

  function exitDesignMode() {
    isDesignMode = false;
    selectDesignElement(null);
    setHeroLayer("text");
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

  // ---------- Google Sheets Sync ----------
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
      if (map.skillsVideo && state.profile.skills[0]) {
        state.profile.skills[0].items = map.skillsVideo.split("|").map((s) => s.trim()).filter(Boolean);
      }
      if (map.skillsSupport && state.profile.skills[1]) {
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
          const rawAspect = String(r[5] || "").trim();
          return {
            id: `sheet-vid-${i}`,
            category: labelByCat[cat] ? cat : "short-form",
            categoryLabel: labelByCat[cat] || "SHORT-FORM",
            client: r[1] || "",
            title: r[2] || `Video #${i + 1}`,
            description: r[3] || "",
            role: r[4] || "EDITOR",
            aspect: rawAspect || "9:16",
            driveId: extractDriveId(r[6])
          };
        });
      if (parsedVideos.length) state.videos = parsedVideos;

      if (cmsSyncStatus) cmsSyncStatus.textContent = "Đã đồng bộ trực tiếp từ Google Sheets ✓";
      renderAll();
      if (explicit) showToast("Đã tải dữ liệu mới nhất từ Google Sheets!");
    } catch {
      if (explicit) {
        showToast("Hãy bật Chia sẻ (Bất kỳ ai có đường liên kết → Người xem) trên Google Sheet trước nhé!");
      }
    }
  }

  // ---------- Renderers (Every Text Node Individually Editable & Deletable!) ----------
  function renderProfile() {
    const p = state.profile;
    if (heroBgEl && p.heroBg) {
      heroBgEl.src = p.heroBg.startsWith("data:") ? p.heroBg : `${p.heroBg}?v=${ASSET_VER}`;
    }
    if (heroPortraitEl && p.heroPortrait) {
      heroPortraitEl.src = p.heroPortrait.startsWith("data:") ? p.heroPortrait : `${p.heroPortrait}?v=${ASSET_VER}`;
    }
    renderHeroPortfolioText(p.heroPortfolioText || "PORTFOLIO");
    if (heroKickerEl) heroKickerEl.textContent = p.heroKicker || "";
    if (heroDisplayNameEl) heroDisplayNameEl.textContent = p.displayName || p.name || "";
    if (heroLeadEl) heroLeadEl.textContent = p.heroLead || "";

    if (navCvBtn) navCvBtn.href = p.cvUrl;
    if (mobileCvLink) mobileCvLink.href = p.cvUrl;
    if (contactCvCta) contactCvCta.href = p.cvUrl;

    if (bioGreetingEl) bioGreetingEl.textContent = p.bioGreeting;
    if (bioParagraphsEl) {
      bioParagraphsEl.innerHTML = p.bioParagraphs
        .map(
          (para, idx) =>
            `<p data-design-el="bio-para-${idx}" data-design-label="Đoạn Giới thiệu ${idx + 1}" data-bind-bio="${idx}">${formatBioHtml(para)}</p>`
        )
        .join("");
    }

    if (eduSchoolEl) eduSchoolEl.textContent = p.education.school;
    if (eduMajorEl) eduMajorEl.textContent = p.education.major;
    if (eduPeriodEl) eduPeriodEl.textContent = p.education.period;

    if (toolListEl) {
      toolListEl.innerHTML = "";
      p.tools.forEach((tool, idx) => {
        if (/^davinci\s+resolve$/i.test(String(tool).trim())) return;
        const span = document.createElement("span");
        span.className = "tool-chip";
        span.setAttribute("data-design-el", `tool-chip-${idx}`);
        span.setAttribute("data-design-label", `Phần mềm: ${tool}`);
        span.setAttribute("data-bind-tool", String(idx));
        span.textContent = tool;
        toolListEl.appendChild(span);
      });
    }

    if (skillsGridEl) {
      skillsGridEl.innerHTML = "";
      p.skills.forEach((group, idx) => {
        const panel = document.createElement("article");
        panel.className = "skill-panel";
        panel.setAttribute("data-design-el", `skill-panel-${idx}`);
        panel.setAttribute("data-design-label", `Khối Kỹ năng ${idx + 1}`);
        panel.innerHTML = `
          <h3 class="skill-panel-title" data-design-el="skill-title-${idx}" data-design-label="Tiêu đề Kỹ năng ${idx + 1}" data-bind-skill-title="${idx}">${escapeHtml(group.title)}</h3>
          <ul class="skill-list">
            ${group.items
              .map(
                (item, iIdx) =>
                  `<li data-design-el="skill-item-${idx}-${iIdx}" data-design-label="Kỹ năng ${idx + 1}.${iIdx + 1}" data-bind-skill-item="${idx}:${iIdx}">${escapeHtml(item)}</li>`
              )
              .join("")}
          </ul>
        `;
        skillsGridEl.appendChild(panel);
      });
    }

    if (expGridEl) {
      expGridEl.innerHTML = "";
      p.experience.forEach((exp, idx) => {
        const card = document.createElement("article");
        card.className = "exp-card";
        card.setAttribute("data-design-el", `exp-card-${idx}`);
        card.setAttribute("data-design-label", `Thẻ Kinh nghiệm: ${exp.company}`);
        card.innerHTML = `
          <div class="exp-thumb-wrap">
            <img src="${escapeHtml(exp.image)}" alt="${escapeHtml(exp.company)}" class="exp-thumb" />
          </div>
          <div class="exp-body">
            <h3 class="exp-company" data-design-el="exp-company-${idx}" data-design-label="Công ty: ${escapeHtml(exp.company)}" data-bind-exp="${idx}" data-bind-field="company">${escapeHtml(exp.company)}</h3>
            <p class="exp-role" data-design-el="exp-role-${idx}" data-design-label="Vị trí (${escapeHtml(exp.company)})" data-bind-exp="${idx}" data-bind-field="role">${escapeHtml(exp.role)}</p>
            <span class="exp-period" data-design-el="exp-period-${idx}" data-design-label="Thời gian (${escapeHtml(exp.company)})" data-bind-exp="${idx}" data-bind-field="period">${escapeHtml(exp.period)}${exp.type ? ` · ${escapeHtml(exp.type)}` : ""}</span>
            <p class="exp-summary" data-design-el="exp-summary-${idx}" data-design-label="Mô tả (${escapeHtml(exp.company)})" data-bind-exp="${idx}" data-bind-field="summary">${escapeHtml(exp.summary)}</p>
          </div>
        `;
        expGridEl.appendChild(card);
      });
    }

    if (contactLocationEl) contactLocationEl.textContent = p.location;
    if (contactEmailLink) {
      contactEmailLink.textContent = p.email.toUpperCase();
      contactEmailLink.href = `mailto:${p.email}`;
    }
    if (contactEmailCta) {
      contactEmailCta.href = `mailto:${p.email}?subject=${encodeURIComponent("Liên hệ hợp tác Video Editor")}`;
    }
    if (contactPhoneLink) {
      contactPhoneLink.textContent = p.phone;
      contactPhoneLink.href = `tel:${p.phoneRaw || p.phone.replace(/\s+/g, "")}`;
    }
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
        applyDesign();
      });
      filterBarEl.appendChild(btn);
    });
  }

  function isLandscapeAspect(aspectStr) {
    const a = String(aspectStr || "");
    return a.includes("16:9") || a.includes("2.39") || a.includes("4:3") || a.includes("1:1");
  }

  function getPosterAspectClass(aspectStr) {
    const a = String(aspectStr || "");
    if (a.includes("2.39")) return "aspect-cinema";
    if (a.includes("16:9")) return "aspect-wide";
    if (a.includes("4:3")) return "aspect-43";
    if (a.includes("1:1")) return "aspect-square";
    return "aspect-reel";
  }

  // Keep captions only on the three specific projects selected by the portfolio owner.
  // Drive IDs are stable even if an old draft or Google Sheets replaces the local IDs.
  const captionVideoDriveIds = new Set(["1Pt7H_AYUl4kSzU1la4lBkNnJ9aTsZWo0","18aLTkPIv7aLSvx-a-gPhNJL1lLr4XGkH","1X1P3XMow9T6q7Xhsv5pMzXtx4PGdOD79"]);
  function getVideoDescription(video) {
    return captionVideoDriveIds.has(String(video.driveId || "")) ? String(video.description || "").trim() : "";
  }

  function createVideoCard(video, playlistIndex) {
    const aspectCls = getPosterAspectClass(video.aspect);
    const thumbUrl = `https://lh3.googleusercontent.com/d/${video.driveId}=w720`;

    // Use <article> so every inner text field (client, title, description, role) is independently selectable & inline-editable!
    const card = document.createElement("article");
    card.className = "video-card";
    card.id = `video-${video.id}`;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("data-design-el", `video-card-${video.id}`);
    card.setAttribute("data-design-label", `Thẻ Video: ${video.title}`);
    card.setAttribute("data-video-id", video.id);
    card.setAttribute("aria-label", `Phát video ${video.title} — ${video.client}`);

    card.innerHTML = `
      <div class="video-poster ${aspectCls}">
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
        <span class="video-client" data-design-el="vid-client-${escapeHtml(video.id)}" data-design-label="Khách hàng (${escapeHtml(video.title)})" data-bind-video="${escapeHtml(video.id)}" data-bind-field="client">${escapeHtml(video.client)}</span>
        <h4 class="video-title" data-design-el="vid-title-${escapeHtml(video.id)}" data-design-label="Tên video (${escapeHtml(video.title)})" data-bind-video="${escapeHtml(video.id)}" data-bind-field="title">${escapeHtml(video.title)}</h4>
        <p class="video-desc" data-design-el="vid-desc-${escapeHtml(video.id)}" data-design-label="Mô tả (${escapeHtml(video.title)})" data-bind-video="${escapeHtml(video.id)}" data-bind-field="description">${escapeHtml(getVideoDescription(video))}</p>
        <span class="video-role" data-design-el="vid-role-${escapeHtml(video.id)}" data-design-label="Vai trò (${escapeHtml(video.title)})" data-bind-video="${escapeHtml(video.id)}" data-bind-field="role">${escapeHtml(video.role)}</span>
      </div>
    `;

    const posterEl = card.querySelector(".video-poster");
    const tagEl = card.querySelector(".video-format-tag");
    const imgEl = card.querySelector(".video-thumb");

    // Preserve 100% original uncropped aspect ratio directly from loaded video thumbnail
    imgEl.addEventListener("load", () => {
      const nw = imgEl.naturalWidth;
      const nh = imgEl.naturalHeight;
      if (nw > 0 && nh > 0) {
        const ratio = nw / nh;
        video._naturalRatio = ratio;
        if (posterEl) {
          posterEl.style.aspectRatio = `${nw} / ${nh}`;
        }
        let label = "9:16";
        if (ratio >= 2.1) label = "2.39:1";
        else if (ratio >= 1.55) label = "16:9";
        else if (ratio >= 1.2) label = "4:3";
        else if (ratio >= 0.92) label = "1:1";
        else if (ratio >= 0.72) label = "4:5";
        else label = "9:16";
        video._detectedAspect = label;
        if (tagEl) tagEl.textContent = label;
      }
    });

    imgEl.addEventListener("error", () => {
      imgEl.style.display = "none";
    });

    card.addEventListener("click", () => {
      if (isDesignMode) return;
      openLightbox(playlistIndex);
    });
    card.addEventListener("keydown", (e) => {
      if (isDesignMode) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(playlistIndex);
      }
    });
    return card;
  }

  function renderWorks() {
    worksContainerEl.innerHTML = "";
    const allSections = [
      { id: "film", title: "FILM", grad: "canva-gradient-rl", sub: "DỰNG PHIM ĐIỆN ẢNH" },
      { id: "commercial", title: "COMMERCIAL", grad: "canva-gradient-lr", sub: "QUẢNG CÁO THƯƠNG MẠI TVC" },
      { id: "bts", title: "BEHIND THE SCENES", grad: "canva-gradient-rl", sub: "HẬU TRƯỜNG GHI HÌNH" },
      { id: "interview", title: "SOCIAL CONTENT — INTERVIEW", grad: "canva-gradient-lr", sub: "PHỎNG VẤN THỰC TẾ & STREET INTERVIEW" },
      { id: "talking-head", title: "TALKING HEAD", grad: "canva-gradient-rl", sub: "CHIA SẺ CHUYÊN MÔN & REVIEW THỰC TẾ" },
      { id: "short-form", title: "SHORT-FORM", grad: "canva-gradient-lr", sub: "PROMO, TEASER, CULINARY, LIFESTYLE & RECAP" }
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
        <h3 class="canva-display ${sec.grad} category-block-title" data-design-el="cat-title-${sec.id}" data-design-label="Tiêu đề mục ${escapeHtml(sec.title)}">${escapeHtml(sec.title)}</h3>
        <span class="category-block-sub" data-design-el="cat-sub-${sec.id}" data-design-label="Phụ đề mục ${escapeHtml(sec.title)}">${escapeHtml(sec.sub)} · ${items.length} VIDEO</span>
      `;
      block.appendChild(headerDiv);

      // Group horizontal/4:3 videos separately from vertical 9:16 videos so EVERY video stays in its exact native aspect ratio without squishing!
      const wideItems = items.filter((v) => isLandscapeAspect(v.aspect));
      const reelItems = items.filter((v) => !isLandscapeAspect(v.aspect));

      if (wideItems.length > 0) {
        const wideGrid = document.createElement("div");
        wideGrid.className = `video-grid-wide${wideItems.length === 1 ? " single-item" : ""}`;
        wideItems.forEach((video) => {
          const idx = currentPlaylist.findIndex((x) => x.id === video.id);
          wideGrid.appendChild(createVideoCard(video, idx));
        });
        block.appendChild(wideGrid);
      }

      if (reelItems.length > 0) {
        const reelGrid = document.createElement("div");
        reelGrid.className = `video-grid-reel${wideItems.length > 0 ? " video-subgrid-gap" : ""}`;
        reelItems.forEach((video) => {
          const idx = currentPlaylist.findIndex((x) => x.id === video.id);
          reelGrid.appendChild(createVideoCard(video, idx));
        });
        block.appendChild(reelGrid);
      }

      worksContainerEl.appendChild(block);
    });
  }

  function renderAll() {
    renderProfile();
    renderFilterTabs();
    renderWorks();
    applyDesign();
    syncDesignControls();
    syncEditorFields();
    if (window.PortfolioMotion) {
      window.PortfolioMotion.update(state.videos, (id) => {
        if (isDesignMode) return;
        if (activeCategory !== "all") {
          activeCategory = "all";
          renderFilterTabs();
          renderWorks();
          applyDesign();
        }
        const index = currentPlaylist.findIndex(video => video.id === id);
        if (index >= 0) openLightbox(index);
      });
    }
  }

  // ---------- Lightbox ----------
  function loadLightboxItem(index) {
    const video = currentPlaylist[index];
    if (!video) return;

    currentIndex = index;
    const isReel = !isLandscapeAspect(video._detectedAspect || video.aspect);
    lightboxStage.classList.toggle("stage-reel", isReel);
    if (video._naturalRatio) {
      lightboxStage.style.aspectRatio = String(video._naturalRatio);
    } else if (String(video.aspect).includes("4:3")) {
      lightboxStage.style.aspectRatio = "4 / 3";
    } else if (String(video.aspect).includes("2.39")) {
      lightboxStage.style.aspectRatio = "2.39 / 1";
    } else {
      lightboxStage.style.aspectRatio = isReel ? "9 / 16" : "16 / 9";
    }

    lightboxCategory.textContent = video.categoryLabel;
    lightboxClient.textContent = video.client;
    lightboxCounter.textContent = `${index + 1} / ${currentPlaylist.length}`;
    lightboxTitle.textContent = video.title;
    const descriptionHidden = Boolean(state.design?.elements?.[`vid-desc-${video.id}`]?.hidden);
    const description = descriptionHidden ? "" : getVideoDescription(video);
    lightboxDesc.textContent = description;
    lightboxDesc.hidden = !description;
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

  // ---------- Editor Form Sync ----------
  function syncEditorFields() {
    const p = state.profile;
    if (edPortfolioText) edPortfolioText.value = p.heroPortfolioText || "PORTFOLIO";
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
        pushHistory();
        [state.videos[i - 1], state.videos[i]] = [state.videos[i], state.videos[i - 1]];
        saveDraft();
        renderAll();
      });
    });

    edVideoList.querySelectorAll("[data-move-down]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-move-down"));
        if (i >= state.videos.length - 1) return;
        pushHistory();
        [state.videos[i + 1], state.videos[i]] = [state.videos[i], state.videos[i + 1]];
        saveDraft();
        renderAll();
      });
    });

    edVideoList.querySelectorAll("[data-del-vid]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-del-vid"));
        pushHistory();
        state.videos.splice(i, 1);
        saveDraft();
        renderAll();
        showToast("Đã xoá video — bấm ↶ Quay lại để hoàn tác.");
      });
    });
  }

  function buildDataJsCode() {
    return `window.PORTFOLIO_DATA = ${JSON.stringify(state, null, 2)};\n`;
  }

  // ---------- Bind Global Design Controls ----------
  function bindDesignControl(el, key, isNumber = false, valEl = null, suffix = "") {
    if (!el) return;
    let gestureSnap = null;
    if (el.tagName === "INPUT") {
      el.addEventListener("pointerdown", () => {
        gestureSnap = captureSnapshot();
      });
      el.addEventListener("focus", () => {
        if (!gestureSnap) gestureSnap = captureSnapshot();
      });
      el.addEventListener("change", () => {
        if (gestureSnap) {
          pushHistory(gestureSnap);
          gestureSnap = null;
        }
      });
    }

    const eventName = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(eventName, () => {
      if (el.tagName === "SELECT") {
        let nextVal = el.value;
        if (nextVal === "__custom__") {
          nextVal = askForCustomFont(el, state.design[key]);
          if (!nextVal) return;
        }
        pushHistory();
        state.design[key] = isNumber ? Number(nextVal) : nextVal;
      } else {
        state.design[key] = isNumber ? Number(el.value) : el.value;
      }
      if (valEl) valEl.textContent = `${state.design[key]}${suffix}`;
      if (selectedElId === "hero-portrait" && key === "portraitScale") {
        stSizeInput.value = String(state.design.portraitScale);
      }
      if (selectedElId === "hero-portrait" && (key === "portraitX" || key === "portraitY")) {
        stXyReadout.textContent = `X:${state.design.portraitX || 0} Y:${state.design.portraitY || 0}`;
      }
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
  bindDesignControl(dsPortraitScale, "portraitScale", true, dsPortraitScaleVal, "%");
  bindDesignControl(dsPortraitX, "portraitX", true, dsPortraitXVal, "px");
  bindDesignControl(dsPortraitY, "portraitY", true, dsPortraitYVal, "px");
  bindDesignControl(dsHeroH, "heroHeightVh", true, dsHeroHVal, "vh");
  bindDesignControl(dsHeroPosY, "heroPosY", true, dsHeroPosYVal, "%");
  bindDesignControl(dsHeroZoom, "heroZoom", true, dsHeroZoomVal, "%");
  bindDesignControl(dsColsWide, "colsWide", true);
  bindDesignControl(dsColsReel, "colsReel", true);

  if (layerPickText) {
    layerPickText.addEventListener("click", (e) => {
      e.stopPropagation();
      setHeroLayer("text");
      selectDesignElement("hero-portfolio-text");
    });
  }

  if (layerPickPortrait) {
    layerPickPortrait.addEventListener("click", (e) => {
      e.stopPropagation();
      setHeroLayer("portrait");
      selectDesignElement("hero-portrait");
      showToast("Đã chọn Ảnh chân dung — kéo để di chuyển hoặc bấm − / + trên thanh công cụ để thu nhỏ / phóng to!");
    });
  }

  if (dsTogglePortrait) {
    dsTogglePortrait.addEventListener("click", () => {
      pushHistory();
      state.design.portraitHidden = !state.design.portraitHidden;
      saveDraft();
      applyDesign();
      syncDesignControls();
      showToast(state.design.portraitHidden ? "Đã ẩn ảnh chân dung — bấm ↶ Quay lại để hoàn tác." : "Đã hiện lại ảnh chân dung.");
    });
  }

  if (dsRestoreAllDeleted) {
    dsRestoreAllDeleted.addEventListener("click", () => {
      pushHistory();
      Object.keys(state.design.elements || {}).forEach((id) => {
        if (state.design.elements[id]) delete state.design.elements[id].hidden;
      });
      state.design.portraitHidden = false;
      state.design.hiddenSections = [];
      saveDraft();
      applyDesign();
      syncDesignControls();
      showToast("Đã khôi phục toàn bộ mục đã xoá!");
    });
  }

  dsResetPositions.addEventListener("click", () => {
    pushHistory();
    state.design.elements = {};
    state.design.portraitScale = DEFAULT_DESIGN.portraitScale;
    state.design.portraitX = 0;
    state.design.portraitY = 0;
    state.design.portraitHidden = false;
    state.design.hiddenSections = [];
    saveDraft();
    applyDesign();
    syncDesignControls();
    if (selectedElId) selectDesignElement(selectedElId);
    showToast("Đã đặt lại toàn bộ vị trí, cỡ ảnh và kiểu chữ về mặc định.");
  });

  // ---------- Floating Canva Toolbar Actions ----------
  if (stUndoBtn) stUndoBtn.addEventListener("click", performUndo);
  if (stRedoBtn) stRedoBtn.addEventListener("click", performRedo);

  if (stEditTextBtn) {
    stEditTextBtn.addEventListener("click", () => {
      if (!selectedElId) return;
      const el = document.querySelector(`[data-design-el="${cssEscape(selectedElId)}"]`);
      if (el) startInlineEdit(el);
    });
  }

  stFontSelect.addEventListener("change", () => {
    if (!selectedElId || selectedElId === "hero-portrait") return;
    let fontVal = stFontSelect.value;
    if (fontVal === "__custom__") {
      const prev = (state.design.elements[selectedElId] && state.design.elements[selectedElId].fontFamily) || "";
      fontVal = askForCustomFont(stFontSelect, prev);
      if (!fontVal) return;
    }
    updateSelectedElement({ fontFamily: fontVal });
  });

  stSizeInput.addEventListener("change", () => {
    const v = Number(stSizeInput.value);
    if (selectedElId === "hero-portrait") {
      const clamped = Math.max(30, Math.min(140, v || 96));
      pushHistory();
      state.design.portraitScale = clamped;
      stSizeInput.value = String(clamped);
      saveDraft();
      applyDesign();
      syncDesignControls();
      return;
    }
    if (v >= 10 && v <= 360) updateSelectedElement({ fontSize: v });
  });

  stSizeDec.addEventListener("click", () => {
    if (selectedElId === "hero-portrait") {
      const v = Math.max(30, (Number(state.design.portraitScale ?? 96)) - 4);
      pushHistory();
      state.design.portraitScale = v;
      stSizeInput.value = String(v);
      saveDraft();
      applyDesign();
      syncDesignControls();
      return;
    }
    const step = Number(stSizeInput.value) > 70 ? 6 : 2;
    const v = Math.max(10, (Number(stSizeInput.value) || 20) - step);
    stSizeInput.value = String(v);
    updateSelectedElement({ fontSize: v });
  });

  stSizeInc.addEventListener("click", () => {
    if (selectedElId === "hero-portrait") {
      const v = Math.min(140, (Number(state.design.portraitScale ?? 96)) + 4);
      pushHistory();
      state.design.portraitScale = v;
      stSizeInput.value = String(v);
      saveDraft();
      applyDesign();
      syncDesignControls();
      return;
    }
    const step = Number(stSizeInput.value) >= 70 ? 6 : 2;
    const v = Math.min(360, (Number(stSizeInput.value) || 20) + step);
    stSizeInput.value = String(v);
    updateSelectedElement({ fontSize: v });
  });

  if (stColorInput) {
    let colorSnap = null;
    stColorInput.addEventListener("pointerdown", () => {
      colorSnap = captureSnapshot();
    });
    stColorInput.addEventListener("input", () => {
      updateSelectedElement({ color: stColorInput.value }, false);
    });
    stColorInput.addEventListener("change", () => {
      if (colorSnap) {
        pushHistory(colorSnap);
        colorSnap = null;
      }
      updateSelectedElement({ color: stColorInput.value }, false);
    });
  }

  document.querySelectorAll("[data-st-align]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const align = btn.getAttribute("data-st-align");
      updateSelectedElement({ align });
      document.querySelectorAll("[data-st-align]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  stResetEl.addEventListener("click", () => {
    if (!selectedElId) return;
    pushHistory();
    if (selectedElId === "hero-portrait") {
      state.design.portraitScale = DEFAULT_DESIGN.portraitScale;
      state.design.portraitX = 0;
      state.design.portraitY = 0;
      state.design.portraitHidden = false;
      saveDraft();
      applyDesign();
      syncDesignControls();
      selectDesignElement("hero-portrait");
      showToast("Đã đặt lại ảnh chân dung về vị trí & kích thước gốc.");
      return;
    }
    delete state.design.elements[selectedElId];
    saveDraft();
    applyDesign();
    renderDeletedList();
    selectDesignElement(selectedElId);
    showToast("Đã đặt lại khối này về vị trí & kiểu chữ gốc.");
  });

  if (stDeleteEl) {
    stDeleteEl.addEventListener("click", deleteSelectedElement);
  }

  stToggleDrawer.addEventListener("click", () => {
    if (editorModal.hasAttribute("hidden")) {
      editorModal.removeAttribute("hidden");
    } else {
      editorModal.setAttribute("hidden", "");
    }
  });

  // ---------- 1-Click Direct Auto-Save to Live GitHub Pages ----------
  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin);
  }

  function getSavedGhToken() {
    try {
      return (localStorage.getItem(GH_TOKEN_KEY) || "").trim();
    } catch {
      return "";
    }
  }

  function syncGitHubConnectUI() {
    const hasToken = Boolean(getSavedGhToken());
    if (ghTokenStatus) {
      ghTokenStatus.textContent = hasToken
        ? "✓ Đã kết nối — Bấm 'Lưu Web' sẽ tự lưu thẳng!"
        : "Chưa kết nối tự động lưu (chỉ cần nhập mã 1 lần)";
      ghTokenStatus.classList.toggle("connected", hasToken);
    }
    if (ghConnectedBox) {
      if (hasToken) ghConnectedBox.removeAttribute("hidden");
      else ghConnectedBox.setAttribute("hidden", "");
    }
    if (ghSetupBox) {
      if (hasToken) ghSetupBox.setAttribute("hidden", "");
      else ghSetupBox.removeAttribute("hidden");
    }
    const edGhLink = document.getElementById("ed-github-btn");
    if (edGhLink) {
      edGhLink.href = `https://github.com/${GH_OWNER}/${GH_REPO}/edit/main/${GH_FILE_PATH}`;
    }
  }

  let isPublishing = false;
  async function publishToGitHub(explicitToken) {
    if (isPublishing) return false;
    saveDraft();
    const token = (explicitToken || getSavedGhToken()).trim();
    if (!token) {
      editorModal.removeAttribute("hidden");
      switchEditorTab("sync");
      syncGitHubConnectUI();
      showToast("Kết nối mã GitHub 1 lần duy nhất để từ sau bấm 'Lưu Web' tự lưu ngay!");
      return false;
    }

    isPublishing = true;
    const prevTopLabel = stQuickSave.textContent;
    stQuickSave.textContent = "⏳ Đang lưu...";
    stQuickSave.disabled = true;
    if (edPublishNowBtn) edPublishNowBtn.disabled = true;
    if (edConnectSaveBtn) edConnectSaveBtn.disabled = true;

    try {
      const apiUrl = `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${GH_FILE_PATH}`;
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json"
      };

      const getRes = await fetch(`${apiUrl}?ref=main`, { headers });
      if (getRes.status === 401 || getRes.status === 403) {
        throw new Error("AUTH_INVALID");
      }
      let sha = undefined;
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      }

      const contentB64 = utf8ToBase64(buildDataJsCode());
      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          message: "Cập nhật Portfolio trực tiếp từ Studio Thiết kế",
          content: contentB64,
          sha,
          branch: "main"
        })
      });

      if (!putRes.ok) {
        if (putRes.status === 401 || putRes.status === 403) {
          throw new Error("AUTH_INVALID");
        }
        throw new Error(`HTTP_${putRes.status}`);
      }

      // Save verified token locally on this browser for future 1-click auto-saves
      try {
        localStorage.setItem(GH_TOKEN_KEY, token);
      } catch {}
      syncGitHubConnectUI();
      if (cmsSyncStatus) cmsSyncStatus.textContent = "✓ Đã tự động lưu thẳng lên Web thật!";
      stQuickSave.textContent = "✓ Đã lưu Web!";
      showToast("✓ Đã tự động lưu thẳng lên Web thật! Mọi người sẽ thấy bản mới sau ~20–30 giây.");
      setTimeout(() => {
        stQuickSave.textContent = "Lưu Web";
      }, 2600);
      return true;
    } catch (err) {
      stQuickSave.textContent = prevTopLabel || "Lưu Web";
      editorModal.removeAttribute("hidden");
      switchEditorTab("sync");
      if (err && err.message === "AUTH_INVALID") {
        try {
          localStorage.removeItem(GH_TOKEN_KEY);
        } catch {}
        syncGitHubConnectUI();
        showToast("Mã GitHub không hợp lệ hoặc thiếu quyền 'repo' — hãy tạo lại mã mới nhé!");
      } else {
        showToast("Chưa lưu được tự động (kiểm tra mạng hoặc thử bấm Lưu Web lại nhé).");
      }
      return false;
    } finally {
      isPublishing = false;
      stQuickSave.disabled = false;
      if (edPublishNowBtn) edPublishNowBtn.disabled = false;
      if (edConnectSaveBtn) edConnectSaveBtn.disabled = false;
    }
  }

  // Clicking top-bar 'Lưu Web' saves & publishes directly in 1 click when connected!
  stQuickSave.addEventListener("click", () => {
    publishToGitHub();
  });

  if (edPublishNowBtn) {
    edPublishNowBtn.addEventListener("click", () => {
      publishToGitHub();
    });
  }

  if (edConnectSaveBtn) {
    edConnectSaveBtn.addEventListener("click", async () => {
      const token = (ghTokenInput && ghTokenInput.value.trim()) || "";
      if (!token) {
        showToast("Hãy dán mã GitHub vừa tạo vào ô trước khi bấm Kết nối nhé!");
        return;
      }
      const ok = await publishToGitHub(token);
      if (ok && ghTokenInput) ghTokenInput.value = "";
    });
  }

  if (edDisconnectGhBtn) {
    edDisconnectGhBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(GH_TOKEN_KEY);
      } catch {}
      syncGitHubConnectUI();
      showToast("Đã ngắt kết nối mã GitHub trên trình duyệt này.");
    });
  }

  stExitDesign.addEventListener("click", exitDesignMode);

  // ---------- General UI Events ----------
  window.addEventListener(
    "scroll",
    () => {
      header.classList.toggle("scrolled", window.scrollY > 24);
    },
    { passive: true }
  );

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

  closeEditorBtn.addEventListener("click", () => {
    editorModal.setAttribute("hidden", "");
    showToast("Đã thu gọn bảng — click trực tiếp bất kỳ chữ hoặc ảnh nào để sửa, thu nhỏ hoặc xoá!");
  });

  document.querySelectorAll(".ed-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchEditorTab(tab.getAttribute("data-ed-tab")));
  });

  edApplyProfile.addEventListener("click", () => {
    pushHistory();
    const p = state.profile;
    if (edPortfolioText) p.heroPortfolioText = edPortfolioText.value.trim() || "PORTFOLIO";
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
    pushHistory();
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
    pushHistory();
    localStorage.removeItem(STORAGE_KEY);
    state = cloneData(DEFAULT_DATA);
    normalizeDesignState();
    if (cmsSyncStatus) cmsSyncStatus.textContent = "Đã khôi phục thiết kế & nội dung gốc";
    renderAll();
    selectDesignElement(null);
    showToast("Đã khôi phục toàn bộ thiết kế & nội dung mặc định.");
  });

  // ---------- Keyboard Shortcuts ----------
  document.addEventListener("keydown", (e) => {
    if (!lightboxEl.hasAttribute("hidden")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") lightboxPrev.click();
      if (e.key === "ArrowRight") lightboxNext.click();
      return;
    }

    if (!isDesignMode) return;

    const active = document.activeElement;
    const isTyping =
      active &&
      (["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName) || active.isContentEditable);

    if (e.key === "Escape") {
      if (active && active.isContentEditable) {
        active.blur();
      } else if (!editorModal.hasAttribute("hidden")) {
        editorModal.setAttribute("hidden", "");
      } else {
        selectDesignElement(null);
      }
      return;
    }

    if (isTyping) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
      e.preventDefault();
      performUndo();
      return;
    }
    if (
      (e.ctrlKey || e.metaKey) &&
      (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))
    ) {
      e.preventDefault();
      performRedo();
      return;
    }

    if ((e.key === "Delete" || e.key === "Backspace") && selectedElId) {
      e.preventDefault();
      deleteSelectedElement();
      return;
    }

    if (selectedElId && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      if (selectedElId === "hero-portrait") {
        pushHistory();
        if (e.key === "ArrowLeft") state.design.portraitX = (state.design.portraitX || 0) - step;
        if (e.key === "ArrowRight") state.design.portraitX = (state.design.portraitX || 0) + step;
        if (e.key === "ArrowUp") state.design.portraitY = (state.design.portraitY || 0) - step;
        if (e.key === "ArrowDown") state.design.portraitY = (state.design.portraitY || 0) + step;
        saveDraft();
        applyDesign();
        syncDesignControls();
        stXyReadout.textContent = `X:${state.design.portraitX || 0} Y:${state.design.portraitY || 0}`;
        return;
      }
      const cfg = state.design.elements[selectedElId] || {};
      let nx = Number(cfg.x || 0);
      let ny = Number(cfg.y || 0);
      if (e.key === "ArrowLeft") nx -= step;
      if (e.key === "ArrowRight") nx += step;
      if (e.key === "ArrowUp") ny -= step;
      if (e.key === "ArrowDown") ny += step;
      updateSelectedElement({ x: nx, y: ny });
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

  // Scale the original composition proportionally to the actual viewport.
  function syncContentScale() {
    const width = Math.max(1240, document.documentElement.clientWidth);
    document.documentElement.style.setProperty("--content-scale", String(width / 1280));
  }
  syncContentScale();
  window.addEventListener("resize", syncContentScale, { passive: true });
  window.addEventListener("resize", fitHeroTitle, { passive: true });
  if (document.fonts) document.fonts.ready.then(fitHeroTitle);
  if (typeof ResizeObserver !== "undefined" && heroPortfolioTextEl) {
    const titleObserver = new ResizeObserver(fitHeroTitle);
    titleObserver.observe(heroPortfolioTextEl);
    titleObserver.observe(heroPortfolioTextEl.parentElement);
  }

  // ---------- Init ----------
  const params = new URLSearchParams(window.location.search);
  // The recruitment link always starts from the published snapshot. Drafts
  // remain available only through the separate editing link.
  if (params.get("edit") === "1") loadSavedDraft();
  renderAll();
  initCanvaCanvasInteractions();

  if (params.get("edit") === "1") {
    enterDesignMode(true);
  } else {
    syncFromGoogleSheets(false);
  }
})();
