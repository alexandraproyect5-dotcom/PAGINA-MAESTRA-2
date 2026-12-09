/* ==========================================================================
   GRIZZLY — HOME INTERACTIONS & ANIMATIONS
   ========================================================================== */

(() => {
  "use strict";

  /* 0. Split-Text Preparation + Cinematic Preloader Curtain + Hero Entrance */
  const splitHeroText = () => {
    let baseDelay = 0;
    document.querySelectorAll("[data-split-hero]").forEach((el) => {
      const mode = el.getAttribute("data-split-hero");
      const isChars = mode === "chars";
      const step = isChars ? 24 : 22;
      let idx = 0;

      const wrapTextNode = (textNode) => {
        const frag = document.createDocumentFragment();
        const parts = textNode.textContent.split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(" "));
            return;
          }
          if (isChars) {
            const wordSpan = document.createElement("span");
            wordSpan.className = "split-word";
            Array.from(part).forEach((ch) => {
              const mask = document.createElement("span");
              mask.className = "split-mask";
              const tok = document.createElement("span");
              tok.className = "split-token";
              tok.textContent = ch;
              tok.style.setProperty("--stagger", `${baseDelay + idx * step}ms`);
              idx++;
              mask.appendChild(tok);
              wordSpan.appendChild(mask);
            });
            frag.appendChild(wordSpan);
          } else {
            const mask = document.createElement("span");
            mask.className = "split-mask";
            const tok = document.createElement("span");
            tok.className = "split-token";
            tok.textContent = part;
            tok.style.setProperty("--stagger", `${baseDelay + idx * step}ms`);
            idx++;
            mask.appendChild(tok);
            frag.appendChild(mask);
          }
        });
        return frag;
      };

      const walk = (node) => {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            if (child.textContent.trim()) {
              child.replaceWith(wrapTextNode(child));
            }
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            if (child.classList.contains("accent-oval")) {
              child.classList.add("split-accent-wait");
            }
            walk(child);
          }
        });
      };

      walk(el);
      baseDelay += isChars ? 340 : 200;
    });
  };

  splitHeroText();

  const loader = document.getElementById("siteLoader");
  const revealHero = () => {
    if (loader) loader.classList.add("is-done");
    requestAnimationFrame(() => {
      document.body.classList.add("hero-revealed");
    });
  };
  if (loader && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setTimeout(revealHero, 1400);
  } else {
    revealHero();
  }

  /* 1. Custom Subtle Cursor Circle (Desktop) */
  const cursor = document.getElementById("cursorCircle");
  if (cursor && window.matchMedia("(pointer: fine)").matches) {
    let mx = -100, my = -100;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursor.style.left = mx + "px";
      cursor.style.top = my + "px";
      cursor.classList.add("is-active");
    }, { passive: true });

    document.addEventListener("mouseover", (e) => {
      if (e.target.closest("a, button, input")) {
        cursor.classList.add("is-hover");
      } else {
        cursor.classList.remove("is-hover");
      }
    });
  }

  /* 2. Header Scroll State & Desktop Mega Dropdowns */
  const header = document.getElementById("siteHeader");
  const navItems = Array.from(document.querySelectorAll(".nav-item[data-dropdown]"));

  window.addEventListener("scroll", () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  }, { passive: true });

  const closeAllDropdowns = () => {
    navItems.forEach((item) => {
      item.classList.remove("is-open");
      const btn = item.querySelector(".nav-link");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  };

  navItems.forEach((item) => {
    const trigger = item.querySelector(".nav-link");
    if (!trigger) return;

    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      const wasOpen = item.classList.contains("is-open");
      closeAllDropdowns();
      if (!wasOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });

    item.addEventListener("mouseenter", () => {
      if (window.innerWidth >= 1200) {
        closeAllDropdowns();
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });

    item.addEventListener("mouseleave", () => {
      if (window.innerWidth >= 1200) {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".navbar")) closeAllDropdowns();
  });

  /* 3. Mobile Fullscreen Navigation Drawer */
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      menuToggle.classList.remove("is-open");
      mobileDrawer.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };

    menuToggle.addEventListener("click", () => {
      const open = menuToggle.classList.toggle("is-open");
      mobileDrawer.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDrawer();
        closeAllDropdowns();
      }
    });
  }

  /* 4. Scroll Reveal Animations */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* 5. Word-by-Word Scroll Brightness Reveal (Editorial Statements) */
  const wordRevealBlocks = Array.from(document.querySelectorAll("[data-word-reveal]"));
  wordRevealBlocks.forEach((block) => {
    const words = block.textContent.trim().split(/\s+/);
    block.innerHTML = words
      .map((w) => `<span class="reveal-word">${w}</span>`)
      .join(" ");
  });

  const updateWordReveals = () => {
    const vh = window.innerHeight || 800;
    wordRevealBlocks.forEach((block) => {
      const rect = block.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (rect.height + vh * 0.35)));
      const spans = block.querySelectorAll(".reveal-word");
      const litCount = Math.floor(progress * spans.length);
      spans.forEach((span, idx) => {
        span.classList.toggle("is-lit", idx <= litCount);
      });
    });
  };
  if (wordRevealBlocks.length) {
    updateWordReveals();
    window.addEventListener("scroll", updateWordReveals, { passive: true });
    window.addEventListener("resize", updateWordReveals);
  }

  /* 5B. Interactive Storytelling Deck (Intro + 5 Scroll-Pinned Phases + Graphics) */
  const storyRunway = document.getElementById("storyRunway");
  const storyIntroSlide = document.getElementById("storyIntroSlide");
  const storyDeckLayout = document.getElementById("storyDeckLayout");
  const storySteps = Array.from(document.querySelectorAll("[data-story-step]"));
  const storyScenes = Array.from(document.querySelectorAll("[data-story-scene]"));

  if (storyRunway && storySteps.length) {
    const totalSlides = storySteps.length + 1; // 0 = Intro ("¿CÓMO LO HACEMOS?"), 1..5 = Etapas 01..05
    let currentSlide = -1;

    const setStorySlide = (slideIdx) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, slideIdx));
      if (clamped === currentSlide) return;
      currentSlide = clamped;

      const isIntro = currentSlide === 0;

      if (storyIntroSlide) {
        storyIntroSlide.classList.toggle("is-active", isIntro);
        storyIntroSlide.classList.toggle("is-passed", !isIntro);
      }
      if (storyDeckLayout) {
        storyDeckLayout.classList.toggle("is-active", !isIntro);
        storyDeckLayout.classList.toggle("is-upcoming", isIntro);
      }

      if (!isIntro) {
        const stepIdx = currentSlide - 1;
        storySteps.forEach((step, i) => {
          step.classList.toggle("is-active", i === stepIdx);
          step.classList.toggle("is-passed", i < stepIdx);
          step.classList.toggle("is-upcoming", i > stepIdx);
        });
        storyScenes.forEach((scene, i) => {
          scene.classList.toggle("is-active", i === stepIdx);
          scene.classList.toggle("is-passed", i < stepIdx);
          scene.classList.toggle("is-upcoming", i > stepIdx);
        });
      }
    };

    const updateStoryScroll = () => {
      const vh = window.innerHeight || 800;
      const rect = storyRunway.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - vh);
      const progress = Math.max(0, Math.min(0.9999, -rect.top / scrollable));
      const activeSlide = Math.floor(progress * totalSlides);
      setStorySlide(activeSlide);
    };

    setStorySlide(0);
    updateStoryScroll();
    window.addEventListener("scroll", updateStoryScroll, { passive: true });
    window.addEventListener("resize", updateStoryScroll);
  }

  /* 5C. ¿POR QUÉ OKTO? Scroll-Pinned Overlapping Paragraph Deck + Word Illumination */
  const oktoRunway = document.getElementById("oktoStoryRunway");
  const oktoStoryWrap = oktoRunway ? oktoRunway.querySelector(".okto-story") : null;
  const oktoSlides = Array.from(document.querySelectorAll("[data-okto-slide]"));

  if (oktoRunway && oktoSlides.length) {
    const oktoWordGroups = oktoSlides.map((slide) => {
      const p = slide.querySelector("[data-okto-words]");
      if (!p) return [];
      const words = p.textContent.trim().split(/\s+/);
      p.innerHTML = words.map((w) => `<span class="reveal-word">${w}</span>`).join(" ");
      return Array.from(p.querySelectorAll(".reveal-word"));
    });

    let activeOktoIdx = -1;

    const updateOktoScroll = () => {
      const vh = window.innerHeight || 800;
      const rect = oktoRunway.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - vh);
      const progress = Math.max(0, Math.min(0.9999, -rect.top / scrollable));

      const total = oktoSlides.length;
      const scaled = progress * total;
      const idx = Math.floor(scaled);
      const localProgress = Math.min(1, Math.max(0, (scaled - idx) / 0.78));

      if (idx !== activeOktoIdx) {
        activeOktoIdx = idx;
        if (oktoStoryWrap) {
          oktoStoryWrap.classList.toggle("is-finale", idx === total - 1);
        }
        oktoSlides.forEach((slide, i) => {
          slide.classList.toggle("is-active", i === idx);
          slide.classList.toggle("is-passed", i < idx);
          slide.classList.toggle("is-upcoming", i > idx);
        });
      }

      // Illuminate words progressively inside the active paragraph (passed stays lit, upcoming dim)
      oktoWordGroups.forEach((spans, i) => {
        if (!spans.length) return;
        if (i < idx) {
          spans.forEach((s) => s.classList.add("is-lit"));
        } else if (i > idx) {
          spans.forEach((s) => s.classList.remove("is-lit"));
        } else {
          const litCount = Math.floor(localProgress * spans.length);
          spans.forEach((s, wIdx) => s.classList.toggle("is-lit", wIdx <= litCount));
        }
      });
    };

    updateOktoScroll();
    window.addEventListener("scroll", updateOktoScroll, { passive: true });
    window.addEventListener("resize", updateOktoScroll);
  }

  /* 6. Zero-Lag Segmented Video Clips + Strict Viewport-Only Playback */
  const clipVideos = document.querySelectorAll("video[data-clip-start]");
  clipVideos.forEach((v) => {
    const startFrac = Math.max(0, Math.min(0.95, parseFloat(v.dataset.clipStart) || 0));
    const endFrac = Math.max(startFrac + 0.05, Math.min(0.995, parseFloat(v.dataset.clipEnd) || 1));
    v.disablePictureInPicture = true;

    let clipStart = 0;
    let clipEnd = 0;
    let initialized = false;

    const initBounds = () => {
      const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 0;
      if (!dur) return;
      clipStart = dur * startFrac;
      clipEnd = dur * endFrac;
      if (!initialized) {
        initialized = true;
        try {
          if (clipStart > 0.2) v.currentTime = clipStart;
        } catch (_) {}
      }
    };

    if (v.readyState >= 1) {
      initBounds();
    } else {
      v.addEventListener("loadedmetadata", initBounds, { once: true });
    }

    // Loop strictly within the card's assigned segment without unnecessary re-seeks
    v.addEventListener("timeupdate", () => {
      if (!clipEnd) return;
      if (v.currentTime >= clipEnd) {
        try {
          v.currentTime = clipStart;
        } catch (_) {}
      }
    });
  });

  const autoVideos = document.querySelectorAll("video[data-autoplay]");
  if ("IntersectionObserver" in window && autoVideos.length) {
    const vidObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const v = entry.target;
          if (entry.isIntersecting) {
            if (!v.dataset.loaded) {
              v.dataset.loaded = "1";
              v.preload = "auto";
              if (v.readyState === 0) v.load();
            }
            if (v.paused && !v.closest(".showreel-stage.is-paused")) v.play().catch(() => {});
          } else {
            if (!v.paused) v.pause();
          }
        });
      },
      { threshold: 0.02, rootMargin: "60px 40px" }
    );
    autoVideos.forEach((v) => vidObserver.observe(v));
  }

  /* 6B. OKTØ Choreographed Dual-Web Showreel Controller */
  const showreelEl = document.getElementById("oktoShowreel");
  if (showreelEl) {
    const captionEl = document.getElementById("showreelCaption");
    const toggleBtn = document.getElementById("showreelToggle");
    const toggleLabel = document.getElementById("showreelToggleLabel");
    const progressBar = document.getElementById("showreelProgressBar");
    const reelVideos = Array.from(showreelEl.querySelectorAll("video"));

    const captions = [
      "OKTØ · SHOWREEL",
      "01 · CORPORACIÓN EDUCATIVA BENEDETTI",
      "02 · DR. VICSMILE",
      "OKTØ · EXPERIENCIAS DIGITALES"
    ];
    const SCENE_MS = 4200;
    const TOTAL_MS = SCENE_MS * captions.length;

    let elapsedMs = 0;
    let lastTs = performance.now();
    let isPaused = false;
    let isInView = false;
    let currentScene = -1;

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          isInView = entries[0].isIntersecting;
        },
        { threshold: 0.15 }
      ).observe(showreelEl);
    } else {
      isInView = true;
    }

    const applyScene = (idx) => {
      if (idx === currentScene) return;
      currentScene = idx;
      showreelEl.setAttribute("data-scene", String(idx));
      if (captionEl) captionEl.textContent = captions[idx];
    };
    applyScene(0);

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        isPaused = !isPaused;
        showreelEl.classList.toggle("is-paused", isPaused);
        if (toggleLabel) toggleLabel.textContent = isPaused ? "▶ Showreel" : "❚❚ Showreel";
        reelVideos.forEach((v) => {
          if (isPaused) v.pause();
          else if (isInView) v.play().catch(() => {});
        });
      });
    }

    const stepReel = (now) => {
      const dt = Math.min(80, now - lastTs);
      lastTs = now;
      if (isInView && !isPaused && !document.hidden) {
        elapsedMs = (elapsedMs + dt) % TOTAL_MS;
        const sceneIdx = Math.floor(elapsedMs / SCENE_MS);
        applyScene(sceneIdx);
        if (progressBar) {
          progressBar.style.width = ((elapsedMs / TOTAL_MS) * 100).toFixed(2) + "%";
        }
      }
      requestAnimationFrame(stepReel);
    };
    requestAnimationFrame(stepReel);
  }

  /* 7. Bento Card 5: AI Tool Stack Active Cycler */
  const aiTools = Array.from(document.querySelectorAll(".ai-tool-row"));
  if (aiTools.length) {
    let activeTool = 1;
    setInterval(() => {
      aiTools.forEach((row, idx) => row.classList.toggle("is-active", idx === activeTool));
      activeTool = (activeTool + 1) % aiTools.length;
    }, 2400);
  }

  /* 8. Sticky Services Active Highlight */
  const serviceNavItems = Array.from(document.querySelectorAll(".service-nav-item"));
  const servicePanels = Array.from(document.querySelectorAll(".service-panel"));
  if (serviceNavItems.length && servicePanels.length && "IntersectionObserver" in window) {
    const svcObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            serviceNavItems.forEach((btn) => {
              btn.classList.toggle("is-active", btn.getAttribute("href") === "#" + id);
            });
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    servicePanels.forEach((p) => svcObserver.observe(p));
  }

  /* 9. FAQ Accordion */
  const accordionItems = Array.from(document.querySelectorAll(".accordion-item"));
  accordionItems.forEach((item) => {
    const trigger = item.querySelector(".accordion-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const wasOpen = item.classList.contains("is-open");
      accordionItems.forEach((other) => {
        other.classList.remove("is-open");
        const btn = other.querySelector(".accordion-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* 10. Latest Insights Horizontal Carousel Controls + Progress Bar */
  const insightsTrack = document.getElementById("insightsTrack");
  const insightsPrev = document.getElementById("insightsPrev");
  const insightsNext = document.getElementById("insightsNext");
  const insightsProgress = document.getElementById("insightsProgress");

  if (insightsTrack) {
    const updateProgress = () => {
      if (!insightsProgress) return;
      const maxScroll = insightsTrack.scrollWidth - insightsTrack.clientWidth;
      const pct = maxScroll > 0 ? 20 + (insightsTrack.scrollLeft / maxScroll) * 80 : 100;
      insightsProgress.style.width = Math.min(100, Math.max(20, pct)) + "%";
    };

    insightsTrack.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    if (insightsPrev) {
      insightsPrev.addEventListener("click", () => {
        insightsTrack.scrollBy({ left: -370, behavior: "smooth" });
      });
    }
    if (insightsNext) {
      insightsNext.addEventListener("click", () => {
        insightsTrack.scrollBy({ left: 370, behavior: "smooth" });
      });
    }
  }

  /* 11. Footer Free AI Website Audit Form */
  const auditForm = document.getElementById("auditForm");
  const auditInput = document.getElementById("auditUrl");
  const auditFeedback = document.getElementById("auditFeedback");

  if (auditForm && auditInput && auditFeedback) {
    auditForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = auditInput.value.trim();
      if (!val || !val.includes(".")) {
        auditFeedback.textContent = "Please enter a valid website domain (e.g. yourwebsite.com).";
        return;
      }
      auditFeedback.textContent = `Audit request received for "${val}" — we'll be in touch shortly!`;
      auditInput.value = "";
    });
  }
})();
