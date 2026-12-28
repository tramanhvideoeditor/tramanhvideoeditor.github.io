(function () {
  const DEFAULT_DATA = window.PORTFOLIO_DATA;
  if (!DEFAULT_DATA) return;

  const STORAGE_KEY = "tram_anh_portfolio_draft_v6";
  let state = cloneData(DEFAULT_DATA);
  let activeCategory = "all";
  let currentPlaylist = state.videos;
  let currentIndex = 0;
  let toastTimer = null;

  // DOM refs
  const header = document.getElementById("site-header");
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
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

  // Editor refs
  const editorModal = document.getElementById("editor-modal");
  const editorBackdrop = document.getElementById("editor-backdrop");
  const openEditorBtn = document.getElementById("open-editor-btn");
  const closeEditorBtn = document.getElementById("close-editor-btn");
  const cmsSyncStatus = document.getElementById("cms-sync-status");
  const edVideoCount = document.getElementById("ed-video-count");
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
          cmsSyncStatus.textContent = "Đang xem bản nháp đã chỉnh sửa trên trình duyệt";
        }
      }
    } catch {}
  }

  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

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
      heroPortraitEl.src = p.heroImage.startsWith("data:") ? p.heroImage : `${p.heroImage}?v=6`;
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
    renderProfile();
    renderFilterTabs();
    renderWorks();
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

  // Visual Editor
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

  function openEditor() {
    syncEditorFields();
    editorModal.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeEditor() {
    editorModal.setAttribute("hidden", "");
    document.body.style.overflow = "";
  }

  function buildDataJsCode() {
    return `window.PORTFOLIO_DATA = ${JSON.stringify(state, null, 2)};\n`;
  }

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

  openEditorBtn.addEventListener("click", openEditor);
  closeEditorBtn.addEventListener("click", closeEditor);
  editorBackdrop.addEventListener("click", closeEditor);

  document.querySelectorAll(".ed-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-ed-tab");
      document.querySelectorAll(".ed-tab").forEach((t) => t.classList.toggle("active", t === tab));
      document.querySelectorAll(".ed-panel").forEach((p) => {
        if (p.id === `ed-panel-${target}`) p.removeAttribute("hidden");
        else p.setAttribute("hidden", "");
      });
    });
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
    showToast("Đã cập nhật xem trước! Vào tab 'Lưu lên Web' để xuất bản vĩnh viễn.");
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
    showToast("Đã thêm video mới! Vào tab 'Lưu lên Web' để xuất bản vĩnh viễn.");
  });

  edSyncSheetBtn.addEventListener("click", () => syncFromGoogleSheets(true));

  edCopyJsBtn.addEventListener("click", () => {
    copyText(buildDataJsCode(), "Đã sao chép mã data.js! Giờ mở GitHub dán đè và bấm Commit changes.");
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
    cmsSyncStatus.textContent = "Đã khôi phục dữ liệu gốc trên web";
    renderAll();
    showToast("Đã khôi phục nội dung mặc định.");
  });

  document.addEventListener("keydown", (e) => {
    if (!lightboxEl.hasAttribute("hidden")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") lightboxPrev.click();
      if (e.key === "ArrowRight") lightboxNext.click();
    } else if (!editorModal.hasAttribute("hidden") && e.key === "Escape") {
      closeEditor();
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
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3000);
  }

  // Init
  loadSavedDraft();
  renderAll();
  const params = new URLSearchParams(window.location.search);
  if (params.get("edit") === "1") {
    openEditor();
  } else {
    // Auto-sync live edits from Google Sheets for every visitor once the Sheet is link-shared
    syncFromGoogleSheets(false);
  }
})();
