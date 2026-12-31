
/* Entrance and scroll motion + lightweight, silent project preview reel.
   The editable elements remain intact; motion is disabled in the design studio. */
(() => {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reel = document.getElementById("project-showcase");
  const tracks = reel ? Array.from(reel.querySelectorAll(".showcase-track")) : [];
  const toggle = document.getElementById("showcase-toggle");
  const modal = document.getElementById("video-lightbox");
  const sequence = [["bts-roka-fella","sf-kenko-bento","sf-hells-kitchen-demo","sf-trai-y-duoc-sports","sf-golf-tony","bts-gray-kee"],["sf-trai-y-duoc-nightlife","th-lp-binh-minh","sf-trai-y-duoc-fnb","int-lp-anh-dung","sf-hells-kitchen-1","sf-trai-y-duoc-outfit"]];
  // This manifest lists only previews actually published with the site.
  const available = new Set(["bts-roka-fella","sf-kenko-bento","sf-hells-kitchen-demo","sf-trai-y-duoc-sports","sf-golf-tony","bts-gray-kee","sf-trai-y-duoc-nightlife","th-lp-binh-minh","sf-trai-y-duoc-fnb","int-lp-anh-dung","sf-hells-kitchen-1","sf-trai-y-duoc-outfit"]);
  let signature = "", userPaused = false, reelVisible = false, onOpen = () => {};
  const seen = new WeakSet(), visibleMedia = new Set();
  const studio = () => document.body.classList.contains("design-mode");
  const canMotion = () => !reduced.matches && !studio();
  const canPlay = () => canMotion() && !userPaused && !document.hidden && reelVisible &&
    (!modal || modal.hidden);
  function updatePlayback() {
    if (!reel) return;
    const running = canPlay();
    reel.classList.toggle("showcase-running", running);
    for (const video of reel.querySelectorAll("video")) {
      if (running && visibleMedia.has(video)) {
        if (!video.getAttribute("src")) video.src = video.dataset.src;
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) video.pause();
    }
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(userPaused));
      toggle.textContent = userPaused ? "TIẾP TỤC  ▶" : "TẠM DỪNG  Ⅱ";
      toggle.hidden = reduced.matches || studio();
    }
  }
  const viewportObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visibleMedia.add(entry.target);
      else visibleMedia.delete(entry.target);
    }
    updatePlayback();
  }, {threshold: 0, rootMargin: "60px 100px"}) : null;
  if (reel && "IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      reelVisible = entries[0].isIntersecting;
      updatePlayback();
    }, {threshold: 0}).observe(reel);
  } else reelVisible = true;
  function ratio(aspect) {
    if (String(aspect).includes("2.39")) return 2.39;
    if (String(aspect).includes("16:9")) return 16/9;
    if (String(aspect).includes("4:3")) return 4/3;
    if (String(aspect).includes("1:1")) return 1;
    return 9/16;
  }
  function makeTile(item, duplicate) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "showcase-tile";
    button.style.setProperty("--tile-ratio", String(ratio(item.aspect)));
    button.setAttribute("aria-label", "Xem video " + item.title + " — " + item.client);
    if (duplicate) {
      button.tabIndex = -1;
      button.setAttribute("aria-hidden", "true");
    }
    const poster = available.has(item.id) ? "assets/previews/" + item.id + ".jpg" : "https://lh3.googleusercontent.com/d/" + encodeURIComponent(item.driveId) + "=w720";
    const still = document.createElement("img");
    still.src = poster;
    still.alt = "";
    still.loading = "lazy";
    still.referrerPolicy = "no-referrer";
    button.appendChild(still);
    if (available.has(item.id)) {
      const video = document.createElement("video");
      video.dataset.src = "assets/previews/" + item.id + ".mp4";
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      video.setAttribute("aria-hidden", "true");
      video.addEventListener("playing", () => video.classList.add("preview-playing"));
      video.addEventListener("error", () => video.classList.remove("preview-playing"));
      button.appendChild(video);
      if (viewportObserver) viewportObserver.observe(video);
      else visibleMedia.add(video);
    }
    const label = document.createElement("span");
    label.className = "showcase-caption";
    const title = document.createElement("span");
    title.textContent = item.title;
    const play = document.createElement("span");
    play.className = "showcase-play";
    play.setAttribute("aria-hidden", "true");
    play.textContent = "▶";
    label.append(title, play);
    button.appendChild(label);
    button.addEventListener("click", () => { if (!studio()) onOpen(item.id); });
    return button;
  }
  function update(videos, open) {
    if (!reel) return;
    onOpen = open;
    const byId = new Map(videos.map(item => [item.id, item]));
    const rows = sequence.map(ids => ids.map(id => byId.get(id)).filter(Boolean));
    const next = JSON.stringify(rows.map(row => row.map(v => [v.id,v.driveId,v.title,v.client,v.aspect])));
    if (next !== signature) {
      signature = next;
      for (const video of reel.querySelectorAll("video")) {
        video.pause();
        if (viewportObserver) viewportObserver.unobserve(video);
        visibleMedia.delete(video);
      }
      rows.forEach((row, index) => {
        const track = tracks[index];
        if (!track) return;
        track.replaceChildren();
        track.parentElement.hidden = row.length === 0;
        if (!row.length) return;
        // Identical-width halves create a continuous, seamless motion loop.
        for (let copy = 0; copy < 2; copy++) {
          const group = document.createElement("div");
          group.className = "showcase-group" + (copy ? " showcase-duplicate" : "");
          row.forEach(item => group.appendChild(makeTile(item, copy === 1)));
          track.appendChild(group);
        }
        track.style.setProperty("--reel-duration", (row.length * 7 + 8) + "s");
      });
      reel.hidden = rows.every(row => row.length === 0);
    }
    updatePlayback();
  }
  if (toggle) toggle.addEventListener("click", () => {
    userPaused = !userPaused;
    updatePlayback();
  });

  const selector = "#sections-flow .canva-display, #sections-flow .intro-greeting, #bio-paragraphs p, #sections-flow .edu-cell, #sections-flow .tool-list, #sections-flow .skill-panel, #sections-flow .exp-card, #sections-flow .section-subtitle, #sections-flow .category-block-sub, #sections-flow .video-card, #sections-flow .contact-kicker, #sections-flow .contact-lead, #sections-flow .contact-primary, #sections-flow .contact-grid, #sections-flow .contact-actions";
  const headings = ".canva-display, #hero-portfolio-text, #hero-display-name";
  const revealObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.remove("motion-pending");
      if (canMotion()) el.classList.add(el.matches(headings) ? "motion-heading-in" : "motion-content-in");
      revealObserver.unobserve(el);
    });
  }, {rootMargin: "0px 0px -2% 0px", threshold: 0}) : null;
  function revealScan() {
    if (!canMotion() || !revealObserver) return;
    document.querySelectorAll(selector).forEach(el => {
      if (seen.has(el) || el.classList.contains("design-hidden") || el.closest(".design-hidden")) return;
      seen.add(el);
      const bounds = el.getBoundingClientRect();
      // Objects above the viewport (e.g. a deep link) are already available.
      if (bounds.bottom < 0) return;
      el.classList.add("motion-pending");
      el.style.setProperty("--motion-delay", Math.min(3, Array.from(el.parentElement.children).indexOf(el)) * 55 + "ms");
      revealObserver.observe(el);
    });
  }
  let queued = false;
  function queueScan() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; revealScan(); });
  }
  // Start the layered entrance after the two cover images are decoded.
  // A short deadline prevents a slow image/font request from blocking the page.
  function startHeroIntro() {
    const root = document.documentElement;
    if (!root.classList.contains("hero-intro-pending")) return;
    if (!canMotion() || window.scrollY >= 120) {
      root.classList.remove("hero-intro-pending");
      return;
    }
    const images = [document.getElementById("hero-bg-img"), document.getElementById("hero-portrait-img")].filter(Boolean);
    const ready = Promise.allSettled([
      ...images.map(img => typeof img.decode === "function" ? img.decode() : Promise.resolve()),
      document.fonts ? document.fonts.ready : Promise.resolve()
    ]);
    const activate = () => {
      if (!root.classList.contains("hero-intro-pending")) return;
      root.classList.remove("hero-intro-pending");
      if (canMotion() && window.scrollY < 120) root.classList.add("hero-intro-active");
    };
    Promise.race([ready, new Promise(resolve => setTimeout(resolve, 1100))])
      .then(() => requestAnimationFrame(activate));
  }
  function start() {
    startHeroIntro();
    revealScan();
    const flow = document.getElementById("sections-flow");
    if (flow) new MutationObserver(queueScan).observe(flow, {childList:true, subtree:true});
    const modeObserver = new MutationObserver(() => {
      if (!canMotion()) document.querySelectorAll(".motion-pending").forEach(el => {
        el.classList.remove("motion-pending");
        if (revealObserver) revealObserver.unobserve(el);
      });
      updatePlayback();
      queueScan();
    });
    modeObserver.observe(document.body, {attributes:true, attributeFilter:["class"]});
    if (modal) new MutationObserver(updatePlayback).observe(modal, {attributes:true, attributeFilter:["hidden"]});
    document.addEventListener("visibilitychange", updatePlayback);
    if (reduced.addEventListener) reduced.addEventListener("change", () => {
      if (reduced.matches) document.querySelectorAll(".motion-pending").forEach(el => el.classList.remove("motion-pending"));
      updatePlayback();
      queueScan();
    });
    document.addEventListener("focusin", event => {
      const pending = event.target.closest(".motion-pending");
      if (pending) {
        pending.classList.remove("motion-pending");
        if (revealObserver) revealObserver.unobserve(pending);
      }
    });
    updatePlayback();
  }
  window.PortfolioMotion = {update};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true});
  else start();
})();
