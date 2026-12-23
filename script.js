(() => {
  const config = window.PORTFOLIO_CONFIG || {};
  const canvasConfig = config.canvas || {};

  const SKILL_ICONS = {
    service:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h18"/><path d="M5 17a7 7 0 0 1 14 0"/><path d="M12 10V7"/><path d="M10 7h4"/><path d="M2 20h20"/></svg>',
    guest:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    beverage:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>',
    pos:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 15h4"/></svg>',
    languages:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    code:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
  };

  const SUB_LAYERS_ICON =
    '<svg class="skill-panel-sub-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 9 4.5-9 4.5-9-4.5L12 2Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 17.5 9 4.5 9-4.5"/></svg>';

  const VIEW_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';

  const DOWNLOAD_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';

  /**
   * Calculate completed age in years from a structured { day, month, year } birth object.
   */
  function calculateAge(birth, referenceDate = new Date()) {
    if (!birth || !birth.year || !birth.month || !birth.day) return "";
    let age = referenceDate.getFullYear() - birth.year;
    const currentMonth = referenceDate.getMonth() + 1;
    const currentDay = referenceDate.getDate();
    if (currentMonth < birth.month || (currentMonth === birth.month && currentDay < birth.day)) {
      age -= 1;
    }
    return age;
  }

  /**
   * Format structured { day, month, year } birth object as "27 March 1999".
   */
  function formatBirthDate(birth) {
    if (!birth || !birth.year || !birth.month || !birth.day) return "";
    const date = new Date(birth.year, birth.month - 1, birth.day);
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  }

  /**
   * Format structured { district, state, country } location object.
   */
  function formatLocation(location, includeDistrict = false) {
    if (!location) return "";
    const parts = includeDistrict
      ? [location.district, location.state, location.country]
      : [location.state, location.country];
    return parts.filter(Boolean).join(", ");
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function setMultilineText(el, text) {
    if (!el || typeof text !== "string") return;
    el.textContent = "";
    const lines = text.split("\n");
    lines.forEach((line, idx) => {
      if (idx > 0) el.appendChild(document.createElement("br"));
      el.appendChild(document.createTextNode(line));
    });
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value !== undefined) el.textContent = value;
  }

  function renderPortfolio(cfg) {
    if (!cfg) return;

    // Meta & Header
    if (cfg.meta) {
      if (cfg.meta.title) document.title = cfg.meta.title;
      setText("brand-logo", cfg.meta.brandName);
    }

    // Hero
    if (cfg.hero) {
      setText("hero-eyebrow", cfg.hero.eyebrow);
      setMultilineText(document.getElementById("hero-title"), cfg.hero.title);
      setMultilineText(document.getElementById("hero-subtitle"), cfg.hero.subtitle);
      setText("hero-description", cfg.hero.description);

      const highlightsStrip = document.getElementById("highlights-strip");
      if (highlightsStrip && Array.isArray(cfg.hero.highlights)) {
        highlightsStrip.textContent = "";
        cfg.hero.highlights.forEach((item, idx) => {
          const card = createEl("div", "highlight-item");
          card.appendChild(createEl("span", "highlight-num", `#${String(idx + 1).padStart(2, "0")}`));
          card.appendChild(createEl("span", "highlight-value", item.value));
          card.appendChild(createEl("span", "highlight-name", item.label));
          highlightsStrip.appendChild(card);
        });
      }
    }

    // Personal Facts & Contact Details
    if (cfg.personal) {
      const p = cfg.personal;
      setText("fact-birthday", formatBirthDate(p.birth));
      setText("fact-age", String(calculateAge(p.birth)));
      setText("fact-phone", p.phone && p.phone.display);
      setText("fact-email", p.email);
      setText("fact-place", formatLocation(p.location, false));
      setText("fact-education", p.educationSummary);

      if (p.availability) {
        setMultilineText(document.getElementById("about-cta-note"), p.availability.focusNote);
        setText("contact-status-text", p.availability.badge);
      }

      const emailLink = document.getElementById("contact-email-link");
      if (emailLink && p.email) {
        emailLink.href = `mailto:${p.email}`;
        setText("contact-email-value", `${p.email} \u2197`);
      }

      const phoneLink = document.getElementById("contact-phone-link");
      if (phoneLink && p.phone) {
        phoneLink.href = p.phone.href;
        setText("contact-phone-value", `${p.phone.display} \u2197`);
      }

      if (p.location) {
        setText("contact-location-value", formatLocation(p.location, true));
      }
    }

    // About
    if (cfg.about) {
      setText("about-eyebrow", cfg.about.eyebrow);
      setMultilineText(document.getElementById("about-title"), cfg.about.title);

      const paragraphsWrap = document.getElementById("about-paragraphs");
      if (paragraphsWrap && Array.isArray(cfg.about.paragraphs)) {
        paragraphsWrap.textContent = "";
        cfg.about.paragraphs.forEach((para) => {
          paragraphsWrap.appendChild(createEl("p", para.className || "", para.text));
        });
      }

      const interestsList = document.getElementById("interests-list");
      if (interestsList && Array.isArray(cfg.about.interests)) {
        interestsList.textContent = "";
        cfg.about.interests.forEach((interest) => {
          interestsList.appendChild(createEl("span", "interest-pill", interest));
        });
      }
    }

    // Services (Primary Hospitality Capabilities + Visually Secondary Side Skill)
    const servicesGrid = document.getElementById("services-grid");
    const servicesSecondary = document.getElementById("services-secondary");
    if (servicesGrid && Array.isArray(cfg.services)) {
      servicesGrid.textContent = "";
      if (servicesSecondary) servicesSecondary.textContent = "";

      let primaryIndex = 0;
      cfg.services.forEach((service) => {
        if (service.secondary && servicesSecondary) {
          const card = createEl("article", "glass-card service-secondary-card");
          const head = createEl("div", "service-secondary-head");
          head.appendChild(createEl("h3", "card-title", service.title));
          if (service.badge) {
            head.appendChild(createEl("span", "service-secondary-badge", service.badge));
          }
          card.appendChild(head);
          card.appendChild(createEl("p", "card-text", service.description));
          servicesSecondary.appendChild(card);
        } else {
          primaryIndex += 1;
          const card = createEl("article", "glass-card");
          card.appendChild(createEl("span", "card-num", `#${String(primaryIndex).padStart(2, "0")}`));
          card.appendChild(createEl("h3", "card-title", service.title));
          card.appendChild(createEl("p", "card-text", service.description));
          servicesGrid.appendChild(card);
        }
      });
    }

    function renderCertificateLinks(certificates) {
      if (!Array.isArray(certificates) || !certificates.length) return null;
      const wrap = createEl("div", "timeline-certs");
      const hasMultiple = certificates.length > 1;

      certificates.forEach((cert) => {
        const group = createEl("div", "cert-action-group");
        const cleanTitle = (cert.label || "Certificate").replace(/^View\s+/i, "").trim();
        const viewTooltip = hasMultiple ? `View ${cleanTitle}` : "View Certificate";
        const downloadTooltip = hasMultiple ? `Download ${cleanTitle}` : "Download Certificate";

        const viewLink = createEl("a", "cert-icon-btn");
        viewLink.href = cert.url;
        viewLink.target = "_blank";
        viewLink.rel = "noopener noreferrer";
        viewLink.setAttribute("aria-label", viewTooltip);
        viewLink.setAttribute("data-tooltip", viewTooltip);
        viewLink.title = viewTooltip;
        viewLink.innerHTML = VIEW_ICON;
        group.appendChild(viewLink);

        const dlLink = createEl("a", "cert-icon-btn cert-icon-btn--download");
        dlLink.href = cert.url;
        dlLink.setAttribute("download", cert.fileName || "");
        dlLink.setAttribute("aria-label", downloadTooltip);
        dlLink.setAttribute("data-tooltip", downloadTooltip);
        dlLink.title = downloadTooltip;
        dlLink.innerHTML = DOWNLOAD_ICON;
        group.appendChild(dlLink);

        wrap.appendChild(group);
      });
      return wrap;
    }

    function renderTimelineEntries(container, entries) {
      if (!container || !Array.isArray(entries)) return;
      container.querySelectorAll(".timeline-card").forEach((n) => n.remove());
      entries.forEach((item) => {
        const card = createEl("article", "glass-card timeline-card");
        const head = createEl("div", "timeline-head");
        head.appendChild(createEl("h4", "card-title", item.role));
        head.appendChild(createEl("span", "timeline-date", item.period));
        card.appendChild(head);
        card.appendChild(createEl("p", "timeline-org", item.organization));
        if (item.award) {
          card.appendChild(createEl("p", "timeline-award", item.award));
        }
        if (Array.isArray(item.bullets) && item.bullets.length) {
          const ul = createEl("ul", "timeline-list");
          item.bullets.forEach((b) => ul.appendChild(createEl("li", "", b)));
          card.appendChild(ul);
        }
        const certsEl = renderCertificateLinks(item.certificates);
        if (certsEl) card.appendChild(certsEl);
        container.appendChild(card);
      });
    }

    // Resume
    if (cfg.resume) {
      const resumeBtn = document.getElementById("resume-download-btn");
      if (resumeBtn && cfg.resume.filePath) {
        resumeBtn.href = cfg.resume.filePath;
        if (cfg.resume.fileName) {
          resumeBtn.setAttribute("download", cfg.resume.fileName);
        }
      }

      renderTimelineEntries(document.getElementById("experience-list"), cfg.resume.experience);
      renderTimelineEntries(document.getElementById("training-list"), cfg.resume.training);

      const eduList = document.getElementById("education-list");
      if (eduList && Array.isArray(cfg.resume.education)) {
        eduList.querySelectorAll(".timeline-card").forEach((n) => n.remove());
        cfg.resume.education.forEach((item) => {
          const card = createEl("article", "glass-card timeline-card");
          const head = createEl("div", "timeline-head");
          head.appendChild(createEl("h4", "card-title", item.degree));
          head.appendChild(createEl("span", "timeline-date", item.period));
          card.appendChild(head);
          card.appendChild(createEl("p", "timeline-org", item.institution));
          if (item.description) {
            card.appendChild(createEl("p", "card-text", item.description));
          }
          eduList.appendChild(card);
        });
      }

      const awardsList = document.getElementById("awards-list");
      if (awardsList && Array.isArray(cfg.resume.awards)) {
        awardsList.querySelectorAll(".timeline-card").forEach((n) => n.remove());
        cfg.resume.awards.forEach((item) => {
          const card = createEl("article", "glass-card timeline-card");
          card.appendChild(createEl("h4", "card-title", item.title));
          card.appendChild(createEl("p", "timeline-org", item.organization));
          if (item.certificateUrl) {
            const certsEl = renderCertificateLinks([
              {
                label: "View Award Certificate",
                url: item.certificateUrl,
                fileName: item.fileName
              }
            ]);
            if (certsEl) card.appendChild(certsEl);
          }
          awardsList.appendChild(card);
        });
      }
    }

    // Technical Skills (Orbital Nodes + Panels + Stepper)
    if (Array.isArray(cfg.skills)) {
      const orbitalNodes = document.getElementById("orbital-nodes");
      const panelsWrap = document.getElementById("skills-panel-wrap");
      const stepper = document.getElementById("skills-stepper");

      if (orbitalNodes) orbitalNodes.textContent = "";
      if (panelsWrap) panelsWrap.textContent = "";
      if (stepper) {
        stepper.querySelectorAll(".stepper-item").forEach((n) => n.remove());
        stepper.style.setProperty("--skill-count", String(cfg.skills.length || 1));
      }

      cfg.skills.forEach((cat, idx) => {
        const iconSvg = SKILL_ICONS[cat.icon] || "";

        if (orbitalNodes) {
          const node = createEl("button", idx === 0 ? "dial-node is-active" : "dial-node");
          node.type = "button";
          node.dataset.skillIndex = String(idx);
          node.setAttribute("aria-label", cat.name);
          node.innerHTML = iconSvg;
          orbitalNodes.appendChild(node);
        }

        if (panelsWrap) {
          const panel = createEl("div", idx === 0 ? "skill-panel is-active" : "skill-panel");
          panel.dataset.categoryName = cat.name;
          panel.dataset.categoryDesc = cat.shortDesc;

          const watermark = createEl("div", "skill-panel-watermark");
          watermark.setAttribute("aria-hidden", "true");
          watermark.innerHTML = iconSvg;
          panel.appendChild(watermark);

          const head = createEl("div", "skill-panel-head");
          const iconBox = createEl("div", "skill-panel-icon-box");
          const iconEl = createEl("div", "skill-panel-icon");
          iconEl.setAttribute("aria-hidden", "true");
          iconEl.innerHTML = iconSvg;
          iconBox.appendChild(iconEl);
          head.appendChild(iconBox);

          const titleWrap = createEl("div", "skill-panel-title-wrap");
          titleWrap.appendChild(createEl("h3", "skill-panel-title", cat.name));
          titleWrap.appendChild(createEl("p", "skill-panel-desc", cat.description));
          head.appendChild(titleWrap);
          panel.appendChild(head);

          const divider = createEl("div", "skill-panel-divider");
          divider.setAttribute("aria-hidden", "true");
          panel.appendChild(divider);

          const subRow = createEl("div", "skill-panel-sub-row");
          subRow.innerHTML = SUB_LAYERS_ICON;
          subRow.appendChild(createEl("h4", "skill-panel-sub", "Key Competencies"));
          panel.appendChild(subRow);

          const tagsWrap = createEl("div", "skill-panel-tags");
          (cat.tags || []).forEach((tag) => {
            tagsWrap.appendChild(createEl("span", tag.primary ? "tag tag--primary" : "tag", tag.name));
          });
          panel.appendChild(tagsWrap);
          panelsWrap.appendChild(panel);
        }

        if (stepper) {
          const btn = createEl("button", idx === 0 ? "stepper-item is-active" : "stepper-item");
          btn.type = "button";
          btn.dataset.skillIndex = String(idx);
          btn.appendChild(createEl("span", "stepper-label", cat.stepperLabel || cat.name));
          const dot = createEl("span", "stepper-dot");
          dot.setAttribute("aria-hidden", "true");
          btn.appendChild(dot);
          stepper.appendChild(btn);
        }
      });
    }

    // Contact Copy
    if (cfg.contact) {
      setText("contact-eyebrow", cfg.contact.eyebrow);
      setMultilineText(document.getElementById("contact-title"), cfg.contact.title);
      setText("contact-subtitle", cfg.contact.subtitle);
    }
  }

  renderPortfolio(config);

  const FRAME_COUNT = canvasConfig.frameCount || 97;
  const FRAME_DIR = canvasConfig.frameDir || "character_video_enhanced_1080p-jpg-frames";
  const FRAME_PREFIX = canvasConfig.framePrefix || "ezgif-frame-";
  const FRAME_EXT = canvasConfig.frameExt || "jpg";
  const SMOOTHING_SPEED = canvasConfig.smoothingSpeed || 12; // Higher = tighter tracking, lower = floatier inertia

  const canvas = document.getElementById("sequence-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });

  const frames = new Array(FRAME_COUNT);
  const loaded = new Array(FRAME_COUNT).fill(false);

  let currentFrame = 0;
  let targetFrame = 0;
  let lastRenderedFrame = -1;
  let needsRedraw = true;
  let lastTimestamp = performance.now();

  let viewportWidth = 0;
  let viewportHeight = 0;

  function getFramePath(index) {
    const num = String(index + 1).padStart(3, "0");
    return `${FRAME_DIR}/${FRAME_PREFIX}${num}.${FRAME_EXT}`;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;

    canvas.width = Math.round(viewportWidth * dpr);
    canvas.height = Math.round(viewportHeight * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    needsRedraw = true;
  }

  function drawImageCover(img, alpha = 1) {
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;
    if (!imgWidth || !imgHeight) return;

    const scale = Math.max(viewportWidth / imgWidth, viewportHeight / imgHeight);
    const drawWidth = imgWidth * scale;
    const drawHeight = imgHeight * scale;
    const offsetX = (viewportWidth - drawWidth) * 0.5;
    const offsetY = (viewportHeight - drawHeight) * 0.5;

    ctx.globalAlpha = alpha;
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }

  function findNearestLoaded(index) {
    if (loaded[index]) return index;
    for (let offset = 1; offset < FRAME_COUNT; offset++) {
      if (index - offset >= 0 && loaded[index - offset]) return index - offset;
      if (index + offset < FRAME_COUNT && loaded[index + offset]) return index + offset;
    }
    return -1;
  }

  function renderFrame(frameIndex) {
    const index = Math.max(0, Math.min(FRAME_COUNT - 1, frameIndex));
    const primaryIndex = findNearestLoaded(index);
    if (primaryIndex === -1) return;

    ctx.globalAlpha = 1;
    drawImageCover(frames[primaryIndex], 1);
  }

  function updateTargetFromScroll() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) {
      targetFrame = 0;
      return;
    }

    let effectiveScrollY = window.scrollY;
    let effectiveMaxScroll = maxScroll;

    const track = document.getElementById("skills-track");
    if (track && window.innerWidth > 960) {
      const trackStart = track.getBoundingClientRect().top + window.scrollY;
      const pausedDistance = Math.max(0, track.offsetHeight - window.innerHeight);

      if (pausedDistance > 0 && maxScroll > pausedDistance) {
        effectiveMaxScroll = maxScroll - pausedDistance;
        if (window.scrollY > trackStart) {
          if (window.scrollY < trackStart + pausedDistance) {
            effectiveScrollY = trackStart;
          } else {
            effectiveScrollY = window.scrollY - pausedDistance;
          }
        }
      }
    }

    const progress = Math.max(0, Math.min(1, effectiveScrollY / effectiveMaxScroll));
    targetFrame = progress * (FRAME_COUNT - 1);
  }

  function preloadFrames() {
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = "async";
      img.src = getFramePath(i);

      const markReady = () => {
        loaded[i] = true;
        if (i === 0 || Math.abs(currentFrame - i) < 1.5) {
          needsRedraw = true;
        }
      };

      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(markReady, markReady);
        } else {
          markReady();
        }
      };

      frames[i] = img;
    }
  }

  function tick(now) {
    const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
    lastTimestamp = now;

    const diff = targetFrame - currentFrame;
    if (Math.abs(diff) > 0.0005) {
      const ease = 1 - Math.exp(-SMOOTHING_SPEED * dt);
      currentFrame += diff * ease;
    } else {
      currentFrame = targetFrame;
    }

    const frameIndex = Math.round(currentFrame);
    if (needsRedraw || frameIndex !== lastRenderedFrame) {
      renderFrame(frameIndex);
      lastRenderedFrame = frameIndex;
      needsRedraw = false;
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
  window.addEventListener("load", updateTargetFromScroll);
  window.addEventListener("resize", () => {
    resizeCanvas();
    updateTargetFromScroll();
  });

  if (typeof ResizeObserver === "function") {
    new ResizeObserver(updateTargetFromScroll).observe(document.body);
  }

  // Smart interactive header visibility
  const header = document.getElementById("site-header");
  const hoverZone = document.querySelector(".header-hover-zone");
  let isPointerInTopZone = false;
  let hideHeaderTimer = null;

  function syncHeaderState() {
    if (!header) return;
    const scrolled = window.scrollY >= 40;
    header.classList.toggle("is-scrolled", scrolled);

    if (!scrolled || isPointerInTopZone || header.matches(":focus-within")) {
      clearTimeout(hideHeaderTimer);
      header.classList.remove("is-hidden");
    } else {
      header.classList.add("is-hidden");
    }
  }

  function scheduleHideIfNeeded() {
    clearTimeout(hideHeaderTimer);
    hideHeaderTimer = setTimeout(() => {
      if (!isPointerInTopZone && window.scrollY >= 40 && header && !header.matches(":focus-within")) {
        header.classList.add("is-hidden");
      }
    }, 220);
  }

  window.addEventListener("scroll", syncHeaderState, { passive: true });

  window.addEventListener(
    "mousemove",
    (e) => {
      const nearTop = e.clientY <= 84;
      if (nearTop !== isPointerInTopZone) {
        isPointerInTopZone = nearTop;
        if (isPointerInTopZone) {
          syncHeaderState();
        } else {
          scheduleHideIfNeeded();
        }
      }
    },
    { passive: true }
  );

  if (hoverZone) {
    hoverZone.addEventListener("mouseenter", () => {
      isPointerInTopZone = true;
      syncHeaderState();
    });
  }

  if (header) {
    header.addEventListener("mouseenter", () => {
      isPointerInTopZone = true;
      syncHeaderState();
    });
    header.addEventListener("mouseleave", () => {
      isPointerInTopZone = false;
      scheduleHideIfNeeded();
    });
    header.addEventListener("focusin", syncHeaderState);
    header.addEventListener("focusout", scheduleHideIfNeeded);
  }

  // Contact form mailto action
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contact-name").value.trim();
      const email = document.getElementById("contact-email").value.trim();
      const message = document.getElementById("contact-message").value.trim();

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      const recipientEmail = (config.personal && config.personal.email) || "jomijoseph087@gmail.com";
      window.location.href = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;

      if (formStatus) {
        formStatus.textContent = "Opening your email client...";
      }
      contactForm.reset();
    });
  }

  // Liquid glass specular highlight tracking
  document.querySelectorAll(".liquid-glass").forEach((panel) => {
    panel.addEventListener(
      "mousemove",
      (e) => {
        const rect = panel.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        panel.style.setProperty("--mx", `${x.toFixed(1)}%`);
        panel.style.setProperty("--my", `${y.toFixed(1)}%`);
      },
      { passive: true }
    );
  });

  // Scroll-driven orbital skills showcase
  const skillsTrack = document.getElementById("skills-track");
  const skillsStepper = document.getElementById("skills-stepper");
  const stepperTrack = skillsStepper ? skillsStepper.querySelector(".skills-stepper__track") : null;
  const dialProgress = document.getElementById("dial-progress");
  const stepperFill = document.getElementById("stepper-fill");
  const dialCounter = document.getElementById("dial-counter");
  const dialTitle = document.getElementById("dial-title");
  const orbDesc = document.getElementById("orb-desc");
  const orbIcon = document.getElementById("orb-icon");
  const dialNodes = Array.from(document.querySelectorAll(".dial-node"));
  const stepperItems = Array.from(document.querySelectorAll(".stepper-item"));
  const skillPanels = Array.from(document.querySelectorAll(".skill-panel"));
  const ARC_RADIUS = 160;
  const ARC_START_DEG = -76;
  const ARC_END_DEG = 76;
  const ARC_LENGTH = ((ARC_END_DEG - ARC_START_DEG) / 180) * Math.PI * ARC_RADIUS;

  let activeSkillIndex = -1;

  function positionStepperTrack() {
    if (!skillsStepper || !stepperTrack || stepperItems.length < 2 || window.innerWidth <= 960) return;

    const firstDot = stepperItems[0].querySelector(".stepper-dot");
    const lastDot = stepperItems[stepperItems.length - 1].querySelector(".stepper-dot");
    if (!firstDot || !lastDot) return;

    const stepperRect = skillsStepper.getBoundingClientRect();
    const firstRect = firstDot.getBoundingClientRect();
    const lastRect = lastDot.getBoundingClientRect();

    const startX = firstRect.left - stepperRect.left + firstRect.width / 2;
    const endX = lastRect.left - stepperRect.left + lastRect.width / 2;
    const trackWidth = Math.max(0, endX - startX);

    stepperTrack.style.left = `${startX.toFixed(2)}px`;
    stepperTrack.style.right = "auto";
    stepperTrack.style.width = `${trackWidth.toFixed(2)}px`;
  }

  function positionDialNodes() {
    const total = dialNodes.length;
    const cx = 144;
    const cy = 180;
    const startAngle = (ARC_START_DEG * Math.PI) / 180;
    const endAngle = (ARC_END_DEG * Math.PI) / 180;

    dialNodes.forEach((node, idx) => {
      const t = total > 1 ? idx / (total - 1) : 0;
      const angle = startAngle + t * (endAngle - startAngle);
      const x = ((cx + ARC_RADIUS * Math.cos(angle)) / 360) * 100;
      const y = ((cy + ARC_RADIUS * Math.sin(angle)) / 360) * 100;
      node.style.left = `${x.toFixed(2)}%`;
      node.style.top = `${y.toFixed(2)}%`;
    });
  }

  function setActiveSkill(index, arcFraction) {
    const total = skillPanels.length;
    if (!total) return;

    const clamped = Math.max(0, Math.min(total - 1, index));
    const defaultFraction = total > 1 ? clamped / (total - 1) : 1;
    const fraction = typeof arcFraction === "number" ? Math.max(0, Math.min(1, arcFraction)) : defaultFraction;

    if (dialProgress) {
      dialProgress.style.strokeDasharray = ARC_LENGTH.toFixed(2);
      dialProgress.style.strokeDashoffset = (ARC_LENGTH * (1 - fraction)).toFixed(2);
    }

    if (stepperFill) {
      stepperFill.style.width = `${(fraction * 100).toFixed(2)}%`;
    }

    if (clamped === activeSkillIndex) return;
    activeSkillIndex = clamped;

    const panel = skillPanels[clamped];
    const name = panel.dataset.categoryName || "";
    const desc = panel.dataset.categoryDesc || "";
    const panelIcon = panel.querySelector(".skill-panel-icon");

    if (dialCounter) {
      dialCounter.textContent = `${String(clamped + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    }
    if (dialTitle) dialTitle.textContent = name;
    if (orbDesc) orbDesc.textContent = desc;
    if (orbIcon && panelIcon) {
      orbIcon.innerHTML = panelIcon.innerHTML;
    }

    dialNodes.forEach((node, i) => {
      const isActive = i === clamped;
      node.classList.toggle("is-active", isActive);
      node.classList.toggle("is-passed", i < clamped);
      node.setAttribute("aria-selected", String(isActive));
    });

    stepperItems.forEach((item, i) => {
      const isActive = i === clamped;
      item.classList.toggle("is-active", isActive);
      item.classList.toggle("is-passed", i < clamped);
      item.setAttribute("aria-selected", String(isActive));
    });

    skillPanels.forEach((p, i) => {
      p.classList.toggle("is-active", i === clamped);
    });

    if (window.innerWidth <= 960 && stepperItems[clamped]) {
      stepperItems[clamped].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }

  function updateSkillsFromScroll() {
    if (!skillsTrack || window.innerWidth <= 960) return;

    const rect = skillsTrack.getBoundingClientRect();
    const scrollable = skillsTrack.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;

    const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
    const total = skillPanels.length;
    const index = total > 1 ? Math.min(total - 1, Math.floor(progress * (total - 1) + 0.02)) : 0;
    setActiveSkill(index, progress);
  }

  function jumpToSkill(index) {
    const total = skillPanels.length;
    if (skillsTrack && window.innerWidth > 960) {
      const trackTop = skillsTrack.getBoundingClientRect().top + window.scrollY;
      const scrollable = skillsTrack.offsetHeight - window.innerHeight;
      const targetProgress = total > 1 ? index / (total - 1) : 0;
      const clampedProgress = Math.max(0, Math.min(1, targetProgress));
      window.scrollTo({
        top: trackTop + scrollable * clampedProgress,
        behavior: "smooth"
      });
    } else {
      setActiveSkill(index);
    }
  }

  positionDialNodes();
  positionStepperTrack();
  setActiveSkill(0, 0);

  dialNodes.forEach((node) => {
    node.addEventListener("click", () => {
      jumpToSkill(Number(node.dataset.skillIndex));
    });
  });

  stepperItems.forEach((item) => {
    item.addEventListener("click", () => {
      jumpToSkill(Number(item.dataset.skillIndex));
    });
  });

  window.addEventListener("scroll", updateSkillsFromScroll, { passive: true });
  window.addEventListener("resize", () => {
    positionStepperTrack();
    updateSkillsFromScroll();
  });
  window.addEventListener("load", () => {
    positionStepperTrack();
    updateSkillsFromScroll();
  });

  syncHeaderState();
  resizeCanvas();
  updateTargetFromScroll();
  currentFrame = targetFrame;
  preloadFrames();
  requestAnimationFrame(tick);
})();
