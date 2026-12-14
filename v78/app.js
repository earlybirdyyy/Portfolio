// Portfolio Interactive Scripts

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initProjectFiltering();
  initModals();
  initProjectCardImageCarousels();
  initProjectDescriptions();
  initTestimonials();
  initCardFadeIn();
  initRoleFlip();

  initCalcom();
  updateCurrentYear();
  });

/**
 * Fade-in reveal for all card types (services, tech stack, projects,
 * certifications, testimonial, contact links) as they scroll into view.
 */
function initCardFadeIn() {
  const selector = ".service-card, .tech-card, .project-card, .cert-card, .testimonial-card, .contact-card-link";
  const cards = Array.from(document.querySelectorAll(selector));
  if (!cards.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  // Stagger cards based on their position among siblings in the same grid,
  // so each section cascades in rather than popping all at once.
  const groups = new Map();
  cards.forEach(card => {
    const parent = card.parentElement;
    if (!groups.has(parent)) groups.set(parent, []);
    groups.get(parent).push(card);
  });

  groups.forEach(group => {
    group.forEach((card, i) => {
      card.classList.add("fade-in-card");
      card.style.transitionDelay = `${(i % 6) * 70}ms`;
      observer.observe(card);
    });
  });
}

/**
 * Hero Subtitle — flips "Specialist" / "Engineer" on a timed loop
 */
function initRoleFlip() {
  const el = document.getElementById("role-flip");
  if (!el) return;

  // Don't animate for users who've asked for reduced motion —
  // just leave the original word in place.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const words = ["Specialist", "Engineer"];
  let index = 0;

  // aria-live="off" avoids screen readers re-announcing the word on every swap
  el.setAttribute("aria-live", "off");

  setInterval(() => {
    el.classList.add("role-flip-out");
    setTimeout(() => {
      index = (index + 1) % words.length;
      el.textContent = words[index];
      el.classList.remove("role-flip-out");
    }, 400); // matches the CSS transition duration
  }, 3000);
}

/**
 * Testimonials Section — auto-fading single quote with manual dot/arrow override
 */
function initTestimonials() {
  const slides = document.querySelectorAll(".testimonial-slide");
  const dots = document.querySelectorAll(".testimonial-dot");
  const prevBtn = document.getElementById("testimonial-prev");
  const nextBtn = document.getElementById("testimonial-next");
  if (!slides.length) return;

  let current = 0;
  let autoTimer = null;
  const AUTO_INTERVAL = 6000;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("active", i === current));
    dots.forEach((d, i) => d.classList.toggle("active", i === current));
  }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(() => showSlide(current + 1), AUTO_INTERVAL);
  }

  function stopAuto() {
    if (autoTimer) clearInterval(autoTimer);
  }

  function manualNav(index) {
    showSlide(index);
    startAuto(); // reset the auto-advance timer on manual interaction
  }

  dots.forEach(dot => {
    dot.addEventListener("click", () => manualNav(parseInt(dot.getAttribute("data-index"), 10)));
  });

  if (prevBtn) prevBtn.addEventListener("click", () => manualNav(current - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => manualNav(current + 1));

  showSlide(0);
  startAuto();
}

/**
 * Navigation Bar Scroll and Mobile Menu Toggling
 */
function initNavbar() {
  const navbar = document.querySelector(".navbar");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector(".mobile-menu");
  const menuIcon = document.querySelector(".menu-icon");
  const closeIcon = document.querySelector(".close-icon");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  // Change navbar appearance on scroll
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
      navbar.classList.add("glow-border");
      navbar.style.backgroundColor = "hsl(var(--background) / 0.95)";
    } else {
      navbar.classList.remove("glow-border");
      navbar.style.backgroundColor = "hsl(var(--background) / 0.8)";
    }
  });

  // Toggle mobile menu
  function toggleMenu() {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", !isExpanded);
    mobileMenu.classList.toggle("hidden");
    menuIcon.classList.toggle("hidden");
    closeIcon.classList.toggle("hidden");
  }

  menuToggle.addEventListener("click", toggleMenu);

  // Close mobile menu when a link is clicked
  mobileLinks.forEach(link => {
    link.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
      menuToggle.setAttribute("aria-expanded", "false");
      menuIcon.classList.remove("hidden");
      closeIcon.classList.add("hidden");
    });
  });
}

/**
 * Project Tab Filtering
 */
function initProjectFiltering() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      // Remove active class from all buttons and add to clicked
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const filterValue = btn.getAttribute("data-filter");

      projectCards.forEach(card => {
        const category = card.getAttribute("data-category");
        const tagsStr = card.getAttribute("data-tags") || "";
        const tags = tagsStr.split(" ");

        let matches = false;

        if (filterValue === "All") {
          // "All" filter matches every project card
          matches = true;
        } else if (filterValue === "GHL") {
          // GoHighLevel filter matches GHL tags
          matches = tags.some(tag => /go\s*high\s*level|ghl/i.test(tag));
        } else if (filterValue === "Case Study") {
          // Matches Case Study category
          matches = category === "Case Study";
        } else {
          // Matches standard tags like n8n, Zapier, Make.com (case insensitive)
          // Uses substring match on the full tags string so multi-word tags
          // (e.g. "AI Studio") work correctly even though tagsStr is space-delimited
          matches = tagsStr.toLowerCase().includes(filterValue.toLowerCase());
        }

        if (matches) {
          card.classList.remove("hidden");
          // Re-trigger the shared card fade-in transition
          card.classList.remove("in-view");
          card.classList.add("fade-in-card");
          requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add("in-view")));
        } else {
          card.classList.add("hidden");
          card.classList.remove("in-view");
        }
      });
    });
  });

  // Trigger initial filter on load (All is active by default)
  const activeBtn = document.querySelector(".filter-btn.active");
  if (activeBtn) {
    activeBtn.click();
  }
}

/**
 * Project card hover carousel
 * For any project card with a `data-images` attribute (a JSON array of
 * image filenames), stack the images inside the card thumbnail and
 * auto-swipe between them while the user's cursor hovers the card.
 */
function initProjectCardImageCarousels() {
  const CYCLE_INTERVAL = 900; // ms between slides while hovering

  document.querySelectorAll(".project-card[data-images]").forEach((card) => {
    let images;
    try {
      images = JSON.parse(card.getAttribute("data-images"));
    } catch (e) {
      return; // malformed data-images, skip
    }
    if (!Array.isArray(images) || images.length < 2) return;

    const wrapper = card.querySelector(".project-image-wrapper");
    const baseImg = wrapper ? wrapper.querySelector(".project-img") : null;
    if (!wrapper || !baseImg) return;

    wrapper.classList.add("has-carousel");

    // Turn the single <img> into a stack of slides, one per image
    baseImg.classList.add("carousel-slide", "active");
    baseImg.src = images[0];

    const slideEls = [baseImg];
    for (let i = 1; i < images.length; i++) {
      const slide = baseImg.cloneNode(false);
      slide.classList.remove("active");
      slide.src = images[i];
      wrapper.appendChild(slide);
      slideEls.push(slide);
    }

    // Dot indicators
    const dotsWrap = document.createElement("div");
    dotsWrap.className = "carousel-dots";
    const dotEls = images.map((_, i) => {
      const dot = document.createElement("span");
      dot.className = "carousel-dot" + (i === 0 ? " active" : "");
      dotsWrap.appendChild(dot);
      return dot;
    });
    wrapper.appendChild(dotsWrap);

    let currentIndex = 0;
    let intervalId = null;

    function goTo(index) {
      slideEls[currentIndex].classList.remove("active");
      dotEls[currentIndex].classList.remove("active");
      currentIndex = index;
      slideEls[currentIndex].classList.add("active");
      dotEls[currentIndex].classList.add("active");
    }

    function startCycle() {
      stopCycle();
      intervalId = setInterval(() => {
        goTo((currentIndex + 1) % slideEls.length);
      }, CYCLE_INTERVAL);
    }

    function stopCycle() {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }

    card.addEventListener("mouseenter", startCycle);
    card.addEventListener("mouseleave", () => {
      stopCycle();
      goTo(0);
    });
  });
}

/**
 * Project card descriptions
 * Clamps each project description to 3 lines by default. If the text
 * actually overflows 3 lines, shows a "See more" button that expands it
 * (and collapses it back via "See less"). Descriptions short enough to
 * already fit in 3 lines get their button hidden automatically.
 */
function initProjectDescriptions() {
  document.querySelectorAll(".project-card").forEach((card) => {
    const desc = card.querySelector(".project-desc");
    const btn = card.querySelector(".see-more-btn");
    if (!desc || !btn) return;

    // If the text doesn't overflow the 3-line clamp, there's nothing to expand
    const isOverflowing = desc.scrollHeight > desc.clientHeight + 1;
    if (!isOverflowing) {
      btn.classList.add("is-hidden");
      return;
    }

    btn.addEventListener("click", (e) => {
      e.stopPropagation(); // don't trigger the card's image-open click handler
      const expanded = desc.classList.toggle("expanded");
      btn.textContent = expanded ? "See less" : "See more";
    });
  });
}

/**
 * Modals logic for Projects, Certifications, and Trainings preview
 */
function initModals() {
  const modal = document.getElementById("preview-modal");
  const closeBtn = document.querySelector(".modal-close-btn");
  const mediaContainer = document.querySelector(".modal-media-container");
  const categoryLabel = document.querySelector(".modal-category");
  const dateLabel = document.querySelector(".modal-date");
  const modalTitle = document.querySelector(".modal-title");
  const modalDesc = document.querySelector(".modal-desc");
  const tagsContainer = document.querySelector(".modal-tags-container");

  // Open modal helper
  function openModal(data) {
    // Reset contents
    mediaContainer.innerHTML = "";
    tagsContainer.innerHTML = "";
    dateLabel.classList.add("hidden");

    // Title & Description
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    categoryLabel.textContent = data.category;

    // Optional Date (Trainings)
    if (data.date) {
      dateLabel.textContent = data.date;
      dateLabel.classList.remove("hidden");
    }

    // Media (Image or Video Iframe)
    if (data.demoUrl) {
      // 16:9 responsive video container
      const videoWrapper = document.createElement("div");
      videoWrapper.className = "video-ratio-wrapper";
      
      const iframe = document.createElement("iframe");
      iframe.src = data.demoUrl;
      iframe.title = data.title;
      iframe.allowFullscreen = true;
      iframe.setAttribute("webkitallowfullscreen", "true");
      iframe.setAttribute("mozallowfullscreen", "true");
      iframe.setAttribute("frameborder", "0");
      
      videoWrapper.appendChild(iframe);
      mediaContainer.appendChild(videoWrapper);
    } else if (data.images && data.images.length > 1) {
      buildModalCarousel(data.images, data.title);
    } else {
      const img = document.createElement("img");
      img.src = data.image;
      img.alt = data.title;
      mediaContainer.appendChild(img);
    }

    // Tags
    if (data.tags && data.tags.length > 0) {
      data.tags.forEach(tag => {
        const tagSpan = document.createElement("span");
        tagSpan.className = "tag";
        tagSpan.textContent = tag;
        tagsContainer.appendChild(tagSpan);
      });
    }

    // Show modal
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden"; // Disable page scroll
  }

  // Build a carousel (image + prev/next arrows + dots) inside the modal
  function buildModalCarousel(images, title) {
    let current = 0;

    const track = document.createElement("div");
    track.className = "modal-carousel";

    const imgEl = document.createElement("img");
    imgEl.src = images[0];
    imgEl.alt = title;
    track.appendChild(imgEl);

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "modal-carousel-btn modal-carousel-prev";
    prevBtn.setAttribute("aria-label", "Previous image");
    prevBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"></path></svg>';

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "modal-carousel-btn modal-carousel-next";
    nextBtn.setAttribute("aria-label", "Next image");
    nextBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"></path></svg>';

    const dotsWrap = document.createElement("div");
    dotsWrap.className = "modal-carousel-dots";
    const dotEls = images.map((_, i) => {
      const dot = document.createElement("span");
      dot.className = "modal-carousel-dot" + (i === 0 ? " active" : "");
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        show(i);
      });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function show(index) {
      current = (index + images.length) % images.length;
      imgEl.src = images[current];
      dotEls.forEach((d, i) => d.classList.toggle("active", i === current));
    }

    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      show(current - 1);
    });
    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      show(current + 1);
    });

    track.appendChild(prevBtn);
    track.appendChild(nextBtn);
    track.appendChild(dotsWrap);
    mediaContainer.appendChild(track);

    // Left/right arrow key navigation while the modal is open
    modalCarouselKeyHandler = (e) => {
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    };
    document.addEventListener("keydown", modalCarouselKeyHandler);
  }

  let modalCarouselKeyHandler = null;

  // Close modal
  function closeModal() {
    modal.classList.add("hidden");
    mediaContainer.innerHTML = ""; // Stop playing videos
    document.body.style.overflow = ""; // Enable page scroll
    if (modalCarouselKeyHandler) {
      document.removeEventListener("keydown", modalCarouselKeyHandler);
      modalCarouselKeyHandler = null;
    }
  }

  // Bind clicks to Project Cards (entire card is clickable)
  document.querySelectorAll(".project-card").forEach(card => {
    const demoBtn = card.querySelector(".watch-demo-btn:not(.watch-full-demo-btn)");
    const fullDemoBtn = card.querySelector(".watch-full-demo-btn");

    // Shared data-gathering used by both the card click and the demo button
    const getBaseData = () => {
      const tagSpans = card.querySelectorAll(".project-tags .tag");
      const tags = Array.from(tagSpans).map(t => t.textContent.trim());

      let images = null;
      const imagesAttr = card.getAttribute("data-images");
      if (imagesAttr) {
        try {
          images = JSON.parse(imagesAttr);
        } catch (e) {
          images = null;
        }
      }

      return {
        title: card.querySelector(".project-title").textContent,
        category: card.getAttribute("data-category"),
        desc: card.querySelector(".project-desc").textContent,
        image: card.getAttribute("data-image"),
        images: images,
        tags: tags
      };
    };

    // Clicking the card itself always opens the image (never the demo video)
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      openModal(getBaseData());
    });

    // Clicking the "Demo" button opens the demo video instead
    if (demoBtn) {
      demoBtn.addEventListener("click", (e) => {
        e.stopPropagation(); // prevent bubbling up to the card's click handler
        openModal({
          ...getBaseData(),
          demoUrl: card.getAttribute("data-demo")
        });
      });
    }

    // Clicking the "Full Demo" button opens the full demo video instead
    if (fullDemoBtn) {
      fullDemoBtn.addEventListener("click", (e) => {
        e.stopPropagation(); // prevent bubbling up to the card's click handler
        openModal({
          ...getBaseData(),
          demoUrl: card.getAttribute("data-demo-full")
        });
      });
    }
  });

  // Bind clicks to Certification Cards
  document.querySelectorAll(".cert-card").forEach(card => {
    card.addEventListener("click", () => {
      openModal({
        title: card.querySelector(".cert-title").textContent,
        category: card.getAttribute("data-issuer"),
        desc: card.querySelector(".cert-desc").textContent,
        image: card.getAttribute("data-image"),
        tags: []
      });
    });
  });

  // Bind clicks to Training Cards
  document.querySelectorAll(".training-card").forEach(card => {
    card.addEventListener("click", () => {
      openModal({
        title: card.querySelector(".training-title").textContent,
        category: card.getAttribute("data-issuer"),
        date: card.getAttribute("data-date"),
        desc: card.querySelector(".training-desc").textContent,
        image: card.getAttribute("data-image"),
        tags: []
      });
    });
  });

  // Close Event Listeners
  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  
  // ESC key press to close modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) {
      closeModal();
    }
  });
}

/**
 * Load Cal.com popup embed script
 */
function initCalcom() {
  (function (C, A, L) {
    let p = function (a, ar) { a.q.push(ar); };
    let d = C.document;
    C.Cal = C.Cal || function () {
      let cal = C.Cal;
      let ar = arguments;
      if (!cal.loaded) {
        cal.ns = {};
        cal.q = cal.q || [];
        d.head.appendChild(d.createElement("script")).src = A;
        cal.loaded = true;
      }
      if (ar[0] === L) {
        const api = function () { p(api, arguments); };
        const namespace = ar[1];
        api.q = api.q || [];
        if (typeof namespace === "string") {
          cal.ns[namespace] = cal.ns[namespace] || api;
          p(cal.ns[namespace], ar);
          p(cal, ["initNamespace", namespace]);
        } else p(cal, ar);
        return;
      }
      p(cal, ar);
    };
  })(window, "https://app.cal.com/embed/embed.js", "init");

  Cal("init", { origin: "https://cal.com" });
  Cal("ui", {
    theme: "dark",
    styles: { branding: { brandColor: "#cc1f36" } },
    hideEventTypeDetails: false,
    layout: "month_view"
  });
}

/**
 * Handle Contact Form Submission via Formspree
 */
async function handleContactSubmit() {
  const name    = document.getElementById("fname").value.trim();
  const email   = document.getElementById("femail").value.trim();
  const company = document.getElementById("fcompany").value.trim();
  const tools   = document.getElementById("ftools").value.trim();
  const message = document.getElementById("fmessage").value.trim();

  if (!name || !email || !message) {
    alert("Please fill in your name, email, and message.");
    return;
  }

  const btn     = document.getElementById("contact-submit-btn");
  const spinner = document.getElementById("contact-spinner");
  const icon    = document.getElementById("contact-send-icon");

  btn.disabled          = true;
  spinner.style.display = "block";
  icon.style.display    = "none";

  document.getElementById("contact-success-msg").classList.remove("show");
  document.getElementById("contact-error-msg").classList.remove("show");

  try {
    const res = await fetch("https://formspree.io/f/xlgyjdan", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ name, email, company, tools, message })
    });

    if (res.ok) {
      document.getElementById("contact-success-msg").classList.add("show");
      ["fname","femail","fcompany","ftools","fmessage"].forEach(id => {
        document.getElementById(id).value = "";
      });
    } else {
      document.getElementById("contact-error-msg").classList.add("show");
      btn.disabled = false;
    }
  } catch (e) {
    document.getElementById("contact-error-msg").classList.add("show");
    btn.disabled = false;
  }

  spinner.style.display = "none";
  icon.style.display    = "block";
}

/**
 * Update Footer Copyright Year automatically
 */
function updateCurrentYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

// HOW I WORK — six finite scenes, with a shared playback clock.
document.addEventListener('DOMContentLoaded', () => {
  const section = document.querySelector('.hw-lab');
  if (!section) return;
  const cards = [...section.querySelectorAll('.hw-stage-card')];
  const buttons = cards.map(card => card.querySelector('.hw-scene-button'));
  const tourButton = section.querySelector('[data-hw-tour]');
  const replayButton = section.querySelector('[data-hw-replay]');
  const pauseButton = section.querySelector('[data-hw-pause]');
  const live = section.querySelector('.hw-announcement');
  const current = section.querySelector('.hw-current');
  const dots = [...section.querySelectorAll('.hw-route-step')];
  const revenue = section.querySelector('#hw-revenue');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const duration = 6000;
  const stages = [
    {name: 'Blueprint', phases: [[0, 'Mapping the idea'], [1800, 'Drawing the plan'], [4200, 'Checking the blueprint'], [6000, 'Blueprint approved']]},
    {name: 'Fabricate', phases: [[0, 'Building the core'], [1700, 'Fitting the connections'], [3600, 'Bringing the circuits online'], [6000, 'Core ready']]},
    {name: 'Assemble', phases: [[0, 'Positioning the parts'], [1800, 'Connecting the body'], [3800, 'Powering the system'], [6000, 'System assembled']]},
    {name: 'Prototype', phases: [[0, 'Running diagnostics'], [2000, 'Issue found · adjusting'], [3700, 'Checking the repair'], [6000, 'All checks passed']]},
    {name: 'Test Drive', phases: [[0, 'Starting the test run'], [1900, 'Processing a sample lead'], [4000, 'Checking the outcome'], [6000, 'Test run complete']]},
    {name: 'Deploy', phases: [[0, 'Going live'], [1800, 'First task completed'], [3420, 'More work, handled'], [5040, 'Results adding up'], [6000, 'Working for your business']]}
  ];
  let active = 0, playing = false, tour = false, userPaused = false;
  let inView = false, started = false, hasInteracted = false, elapsed = 0, lastStart = 0, timer = 0, nextEvent = 0;
  let events = [], hoverTimer = 0, advanceTimer = 0;
  const completed = new Set();
  const blocked = () => userPaused || !inView || document.hidden;
  function clock() { return elapsed + (playing && !blocked() ? performance.now() - lastStart : 0); }

  function renderControls() {
    tourButton.textContent = tour ? 'Stop sequence' : 'Play full process';
    tourButton.setAttribute('aria-pressed', String(tour));
    pauseButton.textContent = userPaused ? 'Resume motion' : 'Pause motion';
    pauseButton.setAttribute('aria-pressed', String(userPaused));
    pauseButton.disabled = reduce.matches;
    tourButton.disabled = reduce.matches;
    replayButton.disabled = reduce.matches;
    section.classList.toggle('hw-static', reduce.matches);
    section.classList.toggle('hw-motion-paused', blocked());
    section.querySelector('.hw-motion-note').textContent = reduce.matches ? 'Reduced motion · explore each stage' : 'Hover, tap, or use the arrow keys to explore';
  }

  function renderSelection() {
    cards.forEach((card, i) => {
      card.classList.toggle('is-active', i === active);
      card.classList.toggle('is-complete', completed.has(i));
      buttons[i].setAttribute('aria-pressed', String(i === active));
      dots[i].classList.toggle('is-active', i === active);
      dots[i].classList.toggle('is-complete', completed.has(i));
      const state = card.querySelector('.hw-card-state');
      state.textContent = i === active ? 'SELECTED' : completed.has(i) ? 'EXPLORED' : 'EXPLORE';
    });
    current.textContent = `${String(active + 1).padStart(2, '0')} / 06 · ${stages[active].name}`;
    section.style.setProperty('--hw-position', String(active));
  }

  function clearRun() {
    window.clearTimeout(timer);
    window.clearTimeout(advanceTimer);
    playing = false;
    cards.forEach(card => card.classList.remove('is-playing', 'is-settled'));
    cards.forEach((card, i) => { card.querySelector('.hw-phase').textContent = stages[i].phases.at(-1)[1]; });
    elapsed = 0;
  }

  function finish() {
    window.clearTimeout(timer);
    elapsed = duration;
    playing = false;
    completed.add(active);
    // Leave the finished CSS timelines in place; idle details have their own class.
    cards[active].classList.add('is-settled');
    renderSelection();
    if (tour) {
      if (active < cards.length - 1) {
        advanceTimer = window.setTimeout(() => { if (tour && !blocked()) select(active + 1, { keepTour: true, announce: true }); }, 650);
      } else {
        tour = false;
        live.textContent = 'Process complete. The robot is deployed and working.';
        renderControls();
      }
    }
  }

  function schedule() {
    window.clearTimeout(timer);
    if (!playing || blocked()) return;
    const now = clock();
    while (nextEvent < events.length && events[nextEvent].at <= now + 8) {
      events[nextEvent].run();
      nextEvent += 1;
    }
    if (now >= duration - 8) { finish(); return; }
    timer = window.setTimeout(schedule, Math.max(16, (events[nextEvent]?.at ?? duration) - now));
  }

  function select(index, { keepTour = false, announce = false, automatic = false } = {}) {
    window.clearTimeout(hoverTimer);
    if (!automatic) hasInteracted = true;
    clearRun();
    if (!keepTour) tour = false;
    active = Math.max(0, Math.min(cards.length - 1, index));
    if (revenue) revenue.textContent = active === 5 && !reduce.matches ? '$0' : '$750';
    renderSelection();
    const status = cards[active].querySelector('.hw-phase');
    if (announce) live.textContent = `Step ${active + 1}: ${stages[active].name}. ${cards[active].querySelector('.hw-card-copy').textContent}`;
    if (reduce.matches) {
      status.textContent = stages[active].phases.at(-1)[1];
      renderControls();
      return;
    }
    // Restart only the selected scene. Static siblings retain their finished illustrations.
    void cards[active].offsetWidth;
    cards[active].classList.add('is-playing');
    playing = true;
    lastStart = performance.now();
    nextEvent = 0;
    events = stages[active].phases.map(([at, message]) => ({ at, run: () => { status.textContent = message; } }));
    if (active === 5 && revenue) [250, 500, 750].forEach((amount, i) => {
      events.push({ at: [1800, 3420, 5040][i], run: () => { revenue.textContent = `$${amount}`; } });
    });
    events.sort((a, b) => a.at - b.at);
    status.textContent = stages[active].phases[0][1];
    renderControls();
    schedule();
    if (keepTour) {
      const bounds = cards[active].getBoundingClientRect();
      if (bounds.top < 150 || bounds.bottom > window.innerHeight - 24) {
        cards[active].scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }

  // Take the clock snapshot before a visibility or pause flag changes.
  function changePlayback(change) {
    const before = clock();
    change();
    elapsed = before;
    lastStart = performance.now();
    window.clearTimeout(timer);
    window.clearTimeout(advanceTimer);
    renderControls();
    if (playing) schedule();
    else if (tour && !blocked() && completed.has(active) && active < 5) {
      advanceTimer = window.setTimeout(() => select(active + 1, { keepTour: true, announce: true }), 650);
    }
  }

  buttons.forEach((button, i) => {
    button.addEventListener('pointerenter', event => {
      if (!hover.matches || event.pointerType === 'touch' || tour || userPaused) return;
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => select(i), 180);
    });
    button.addEventListener('pointerleave', () => window.clearTimeout(hoverTimer));
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) select(i, { announce: true });
    });
    button.addEventListener('click', () => {
      window.clearTimeout(hoverTimer);
      select(i, { announce: true });
    });
    button.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (i + 1) % cards.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = (i + cards.length - 1) % cards.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = cards.length - 1;
      if (target !== undefined) { event.preventDefault(); buttons[target].focus(); }
    });
  });
  replayButton.addEventListener('click', () => {
    userPaused = false;
    select(active, { announce: true });
  });
  pauseButton.addEventListener('click', () => {
    window.clearTimeout(hoverTimer);
    hasInteracted = true;
    changePlayback(() => { userPaused = !userPaused; });
  });
  tourButton.addEventListener('click', () => {
    if (tour) { tour = false; window.clearTimeout(advanceTimer); renderControls(); return; }
    userPaused = false;
    tour = true;
    completed.clear();
    select(0, { keepTour: true, announce: true });
  });
  reduce.addEventListener('change', () => { tour = false; userPaused = false; select(active); });
  document.addEventListener('visibilitychange', () => {
    // visibilitychange fires after document.hidden changes; preserve the elapsed CSS time.
    if (document.hidden && playing && inView && !userPaused) elapsed += performance.now() - lastStart;
    lastStart = performance.now();
    window.clearTimeout(timer);
    window.clearTimeout(advanceTimer);
    renderControls();
    if (!document.hidden) {
      if (playing) schedule();
      else if (tour && !blocked() && active < 5) advanceTimer = window.setTimeout(() => select(active + 1, { keepTour: true, announce: true }), 650);
    }
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      changePlayback(() => { inView = entries[0].isIntersecting; });
      if (inView && !started) { started = true; select(0, { automatic: true }); }
    }, { threshold: 0.06 });
    observer.observe(section.querySelector('.hw-stage-grid'));
    // Follow the scenes into view on smaller screens without overriding a full tour.
    const visible = new Map();
    const sceneObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => visible.set(Number(entry.target.dataset.stage), entry.intersectionRatio));
      if (!started || hasInteracted || tour || userPaused || (visible.get(active) || 0) >= .25) return;
      const candidate = [...visible].filter(([,ratio]) => ratio >= .55).sort((a,b) => b[1] - a[1] || a[0] - b[0])[0];
      if (candidate && candidate[0] !== active) select(candidate[0], { automatic: true });
    }, { threshold: [0, .25, .55, .9], rootMargin: '-70px 0px 0px 0px' });
    cards.forEach(card => sceneObserver.observe(card));
  } else { inView = true; started = true; select(0); }
  renderSelection();
  renderControls();
});
