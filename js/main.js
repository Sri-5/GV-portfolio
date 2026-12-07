(() => {
  "use strict";

  const PROJECTS = {
    "short-form-talking-head": {
      title: "Short-Form Talking-Head Reel",
      category: "Social",
      format: "Vertical 9:16",
      duration: "0:22",
      aspectClass: "is-vertical",
      src: "assets/video/short-form-talking-head.mp4",
      poster: "assets/posters/short-form-talking-head.webp",
      note: "",
      description:
        "Jump-cut edit of a to-camera video with reaction-clip cutaways and bold yellow captions on key lines."
    },
    "retail-store-anniversary-promo": {
      title: "Retail Store Anniversary Promo",
      category: "Promo",
      format: "Vertical 9:16",
      duration: "0:31",
      aspectClass: "is-vertical",
      src: "assets/video/retail-store-anniversary-promo.mp4",
      poster: "assets/posters/retail-store-anniversary-promo.webp",
      note: "",
      description:
        'Promotional reel for a fashion store\'s anniversary, built on animated "Day One" text, an anniversary graphic, colour-effect transitions and store branding across roughly 14 cuts.'
    },
    "cinematic-fan-edit": {
      title: "Cinematic Fan Edit",
      category: "Cinematic",
      format: "Landscape",
      duration: "0:32",
      aspectClass: "is-landscape-43",
      src: "assets/video/cinematic-fan-edit.mp4",
      poster: "assets/posters/cinematic-fan-edit.webp",
      note: "Fan Edit – practice piece",
      description:
        "Fast-cut montage of film footage (about 40 cuts) with stylised title text, edited for pace and visual impact."
    },
    "short-film-action-sequence": {
      title: "Short-Film Action Sequence",
      category: "Short Film",
      format: "Landscape 16:9",
      duration: "1:54",
      aspectClass: "is-landscape-169",
      src: "assets/video/short-film-action-sequence.mp4",
      poster: "assets/posters/short-film-action-sequence.webp",
      note: "",
      description:
        "Multi-shot action scene cut from handheld footage in a warm, cinematic tone, with a styled end-title card."
    },
    "campus-showcase-video": {
      title: "Campus Showcase Video",
      category: "Informational",
      format: "Landscape 16:9",
      duration: "1:06",
      aspectClass: "is-landscape-169",
      src: "assets/video/campus-showcase-video.mp4",
      poster: "assets/posters/campus-showcase-video.webp",
      note: "",
      description:
        "Informational walkthrough of college facilities, linked by dissolve transitions with bilingual English–Tamil lower-third labels for each location."
    }
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     HELPERS
  ------------------------------------------------------------------------ */
  function formatTimecode(totalSeconds, fps = 24) {
    const clamped = Math.max(0, totalSeconds);
    const hrs = Math.floor(clamped / 3600);
    const mins = Math.floor((clamped % 3600) / 60);
    const secs = Math.floor(clamped % 60);
    const frames = Math.floor((clamped % 1) * fps);
    return [hrs, mins, secs, frames].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function formatPlayerTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  /* ------------------------------------------------------------------------
     MOBILE NAVIGATION
  ------------------------------------------------------------------------ */
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-nav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      primaryNav.classList.toggle("is-open", !expanded);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        primaryNav.classList.remove("is-open");
      });
    });
  }

  /* ------------------------------------------------------------------------
     SCROLL PLAYHEAD & TIMECODE RULER
  ------------------------------------------------------------------------ */
  const playheadEl = document.getElementById("timeline-playhead");
  const progressEl = document.getElementById("timeline-progress");
  const navTimecodeEl = document.getElementById("nav-timecode");
  const heroTimecodeEl = document.getElementById("hero-timecode");
  const navLinks = Array.from(document.querySelectorAll(".primary-nav a"));
  const trackedSections = ["work", "about", "design", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let scrollTicking = false;
  function updateTimelineOnScroll() {
    scrollTicking = false;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    const pct = `${(ratio * 100).toFixed(2)}%`;

    if (playheadEl) playheadEl.style.left = pct;
    if (progressEl) progressEl.style.width = pct;
    if (navTimecodeEl) navTimecodeEl.textContent = formatTimecode(ratio * 75);

    // Highlight active section nav item
    let activeId = "";
    const offset = 140;
    for (const sec of trackedSections) {
      if (sec.getBoundingClientRect().top <= offset) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((a) => {
      const match = a.getAttribute("href") === `#${activeId}`;
      a.classList.toggle("is-current", match);
    });
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateTimelineOnScroll);
      }
    },
    { passive: true }
  );
  updateTimelineOnScroll();

  /* ------------------------------------------------------------------------
     HERO PREVIEW REEL & LIVE TIMECODE
  ------------------------------------------------------------------------ */
  const heroVideo = document.getElementById("hero-reel-video");
  const heroToggleBtn = document.getElementById("hero-play-toggle");
  const heroClipTcEl = document.getElementById("hero-clip-tc");

  function syncHeroButton(playing) {
    if (!heroToggleBtn) return;
    heroToggleBtn.setAttribute("aria-pressed", String(playing));
    heroToggleBtn.setAttribute("aria-label", playing ? "Pause hero preview reel" : "Play hero preview reel");
    heroToggleBtn.textContent = playing ? "PAUSE REEL" : "PLAY REEL";
  }

  if (heroVideo) {
    if (prefersReducedMotion) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
      syncHeroButton(false);
    }

    heroVideo.addEventListener("timeupdate", () => {
      const tc = formatTimecode(heroVideo.currentTime || 0);
      if (heroClipTcEl) heroClipTcEl.textContent = tc;
      if (heroTimecodeEl) heroTimecodeEl.textContent = tc;
    });

    if (heroToggleBtn) {
      heroToggleBtn.addEventListener("click", () => {
        if (heroVideo.paused) {
          heroVideo.play().catch(() => {});
          syncHeroButton(true);
        } else {
          heroVideo.pause();
          syncHeroButton(false);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     CATEGORY FILTERS
  ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll(".filter-chip"));
  const workGrid = document.getElementById("work-grid");
  const clipCards = Array.from(document.querySelectorAll(".clip-card"));
  const workCountEl = document.getElementById("work-count");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      let visibleCount = 0;
      clipCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.hidden = !show;
        if (show) {
          visibleCount += 1;
          card.classList.add("is-visible");
        } else {
          pauseCardPreview(card);
        }
      });

      if (workGrid) {
        workGrid.classList.toggle("is-filtered", filter !== "all");
      }
      if (workCountEl) {
        workCountEl.textContent = `0${visibleCount} / 0${clipCards.length} CLIPS`;
      }
    });
  });

  /* ------------------------------------------------------------------------
     CARD PREVIEW PLAYBACK (LAZY LOAD + VISIBILITY GUARD + SINGLE ACTIVE)
  ------------------------------------------------------------------------ */
  const visibleCards = new Set();

  function pauseCardPreview(card) {
    const trigger = card.querySelector(".clip-trigger");
    const vid = card.querySelector(".clip-preview");
    if (trigger) trigger.classList.remove("is-playing-preview");
    if (vid && !vid.paused) vid.pause();
  }

  function pauseAllPreviewsExcept(activeCard) {
    clipCards.forEach((card) => {
      if (card !== activeCard) pauseCardPreview(card);
    });
  }

  function playCardPreview(card) {
    if (prefersReducedMotion || !visibleCards.has(card)) return;
    const trigger = card.querySelector(".clip-trigger");
    const vid = card.querySelector(".clip-preview");
    if (!trigger || !vid) return;

    if (!vid.src && vid.dataset.src) {
      vid.src = vid.dataset.src;
    }

    pauseAllPreviewsExcept(card);
    vid.currentTime = 0;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          trigger.classList.add("is-playing-preview");
        })
        .catch(() => {});
    } else {
      trigger.classList.add("is-playing-preview");
    }
  }

  if ("IntersectionObserver" in window) {
    const cardVisibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const card = entry.target;
          if (entry.isIntersecting) {
            visibleCards.add(card);
          } else {
            visibleCards.delete(card);
            pauseCardPreview(card);
          }
        });
      },
      { threshold: 0.25 }
    );

    clipCards.forEach((card) => cardVisibilityObserver.observe(card));
  } else {
    clipCards.forEach((card) => visibleCards.add(card));
  }

  clipCards.forEach((card) => {
    const trigger = card.querySelector(".clip-trigger");
    if (!trigger) return;

    trigger.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") playCardPreview(card);
    });
    trigger.addEventListener("pointerleave", () => pauseCardPreview(card));
    trigger.addEventListener("focus", () => playCardPreview(card));
    trigger.addEventListener("blur", () => pauseCardPreview(card));
  });

  /* ------------------------------------------------------------------------
     SCROLL REVEAL
  ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     LIGHTBOX VIDEO PLAYER & ACCESSIBILITY (ESC + FOCUS TRAP)
  ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("video-lightbox");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPlayerWrap = document.getElementById("lightbox-player-wrap");
  const lightboxVideo = document.getElementById("lightbox-video");
  const lightboxCategory = document.getElementById("lightbox-category");
  const lightboxFormat = document.getElementById("lightbox-format");
  const lightboxDuration = document.getElementById("lightbox-duration");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxNote = document.getElementById("lightbox-note");
  const lightboxDesc = document.getElementById("lightbox-desc");

  const ctrlPlay = document.getElementById("ctrl-play");
  const ctrlMute = document.getElementById("ctrl-mute");
  const ctrlSeek = document.getElementById("ctrl-seek");
  const ctrlCurrent = document.getElementById("ctrl-current");
  const ctrlDuration = document.getElementById("ctrl-duration");
  const ctrlFullscreen = document.getElementById("ctrl-fullscreen");

  let lastTriggerEl = null;
  let heroWasPlayingBeforeModal = false;

  function syncPlayerControls() {
    if (!lightboxVideo) return;
    const isPlaying = !lightboxVideo.paused && !lightboxVideo.ended;
    if (ctrlPlay) {
      ctrlPlay.classList.toggle("is-playing", isPlaying);
      ctrlPlay.setAttribute("aria-label", isPlaying ? "Pause video" : "Play video");
    }
    if (ctrlMute) {
      ctrlMute.classList.toggle("is-muted", lightboxVideo.muted);
      ctrlMute.setAttribute("aria-label", lightboxVideo.muted ? "Unmute audio" : "Mute audio");
    }
  }

  function openLightbox(projectKey, triggerEl) {
    const data = PROJECTS[projectKey];
    if (!data || !lightbox || !lightboxVideo || !lightboxPlayerWrap) return;

    lastTriggerEl = triggerEl || document.activeElement;
    pauseAllPreviewsExcept(null);

    if (heroVideo && !heroVideo.paused) {
      heroWasPlayingBeforeModal = true;
      heroVideo.pause();
      syncHeroButton(false);
    } else {
      heroWasPlayingBeforeModal = false;
    }

    lightboxPlayerWrap.classList.remove("is-vertical", "is-landscape-43", "is-landscape-169");
    lightboxPlayerWrap.classList.add(data.aspectClass);

    if (lightboxCategory) lightboxCategory.textContent = data.category.toUpperCase();
    if (lightboxFormat) lightboxFormat.textContent = data.format.toUpperCase();
    if (lightboxDuration) lightboxDuration.textContent = data.duration;
    if (lightboxTitle) lightboxTitle.textContent = data.title;
    if (lightboxDesc) lightboxDesc.textContent = data.description;

    if (lightboxNote) {
      if (data.note) {
        lightboxNote.textContent = data.note;
        lightboxNote.hidden = false;
      } else {
        lightboxNote.textContent = "";
        lightboxNote.hidden = true;
      }
    }

    if (ctrlCurrent) ctrlCurrent.textContent = "00:00";
    if (ctrlDuration) ctrlDuration.textContent = data.duration;
    if (ctrlSeek) ctrlSeek.value = "0";

    lightboxVideo.muted = false;
    lightboxVideo.poster = data.poster;
    lightboxVideo.src = data.src;
    lightboxVideo.load();

    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    syncPlayerControls();

    if (lightboxClose) lightboxClose.focus();

    lightboxVideo.play().then(syncPlayerControls).catch(syncPlayerControls);
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    if (lightboxVideo) {
      lightboxVideo.pause();
      lightboxVideo.removeAttribute("src");
      lightboxVideo.load();
    }
    lightbox.hidden = true;
    document.body.style.overflow = "";

    if (heroWasPlayingBeforeModal && heroVideo && !prefersReducedMotion) {
      heroVideo.play().catch(() => {});
      syncHeroButton(true);
    }

    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  document.querySelectorAll(".clip-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLightbox(btn.dataset.project, btn);
    });
  });

  document.querySelectorAll("[data-close-lightbox]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (ctrlPlay && lightboxVideo) {
    ctrlPlay.addEventListener("click", () => {
      if (lightboxVideo.paused || lightboxVideo.ended) {
        lightboxVideo.play().then(syncPlayerControls).catch(() => {});
      } else {
        lightboxVideo.pause();
        syncPlayerControls();
      }
    });

    lightboxVideo.addEventListener("click", () => {
      ctrlPlay.click();
    });

    lightboxVideo.addEventListener("play", syncPlayerControls);
    lightboxVideo.addEventListener("pause", syncPlayerControls);
    lightboxVideo.addEventListener("ended", syncPlayerControls);

    lightboxVideo.addEventListener("loadedmetadata", () => {
      if (ctrlDuration && Number.isFinite(lightboxVideo.duration)) {
        ctrlDuration.textContent = formatPlayerTime(lightboxVideo.duration);
      }
      if (ctrlSeek && Number.isFinite(lightboxVideo.duration)) {
        ctrlSeek.max = String(lightboxVideo.duration);
      }
    });

    lightboxVideo.addEventListener("timeupdate", () => {
      if (ctrlCurrent) ctrlCurrent.textContent = formatPlayerTime(lightboxVideo.currentTime);
      if (ctrlSeek && Number.isFinite(lightboxVideo.duration) && lightboxVideo.duration > 0) {
        ctrlSeek.max = String(lightboxVideo.duration);
        ctrlSeek.value = String(lightboxVideo.currentTime);
      }
    });
  }

  if (ctrlSeek && lightboxVideo) {
    ctrlSeek.addEventListener("input", () => {
      const target = parseFloat(ctrlSeek.value);
      if (Number.isFinite(target)) {
        lightboxVideo.currentTime = target;
      }
    });
  }

  if (ctrlMute && lightboxVideo) {
    ctrlMute.addEventListener("click", () => {
      lightboxVideo.muted = !lightboxVideo.muted;
      syncPlayerControls();
    });
  }

  if (ctrlFullscreen && lightboxPlayerWrap) {
    ctrlFullscreen.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        lightboxPlayerWrap.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });
  }

  // Keyboard support: Escape closes, Tab stays trapped in dialog
  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeLightbox();
      return;
    }

    if (e.key === "Tab") {
      const focusables = Array.from(
        lightbox.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
