// Portfolio Interactive Scripts

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initProjectCardButtons();
  initProjectFiltering();
  initEarlyImageLoading();
  initProjectCardImageCarousels();
  initModals();
  initServicesScroll();
  initServicesScroll('#case-studies');
  initServicesAnimations();
  initRoleFlip();
  initProofCountUp();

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
function initProofCountUp() {
  const strip = document.querySelector('#home .proof-strip');
  if (!strip) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  const counters = Array.from(strip.querySelectorAll('.proof-stat strong')).map(el => {
    const finalText = el.textContent.trim();
    const value = parseInt(finalText, 10);
    const suffix = finalText.replace(/^\d+/, '');
    el.closest('a').setAttribute('aria-label', el.closest('a').textContent.replace(/\s+/g, ' ').trim());
    el.style.minWidth = `${el.getBoundingClientRect().width}px`;
    el.style.fontVariantNumeric = 'tabular-nums';
    el.textContent = `0${suffix}`;
    return { el, finalText, value, suffix };
  });
  let frame;
  const finish = () => {
    cancelAnimationFrame(frame);
    counters.forEach(({ el, finalText }) => { el.textContent = finalText; });
    motion.removeEventListener('change', onMotionChange);
  };
  const onMotionChange = () => { if (motion.matches) finish(); };
  motion.addEventListener('change', onMotionChange);
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (motion.matches) { finish(); return; }
    let started;
    const tick = now => {
      if (started === undefined) started = now;
      const progress = Math.min((now - started) / 1000, 1);
      counters.forEach(({ el, value, suffix }) => {
        el.textContent = `${Math.floor(value * (1 - Math.pow(1 - progress, 3)))}${suffix}`;
      });
      if (progress < 1) frame = requestAnimationFrame(tick);
      else finish();
    };
    frame = requestAnimationFrame(tick);
  }, { threshold: 0.2 });
  observer.observe(strip);
}

function initRoleFlip() {
  const labels = document.querySelectorAll('#role-flip, [data-role-flip]');
  const el = labels[0];
  if (!el) return;
  const hero = el.closest('#home');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const words = ["AI AUTOMATION SPECIALIST", "AI AUTOMATION ENGINEER"];
  let index = 0;
  let inView = false;
  let interval = null;
  let swap = null;
  labels.forEach(label => label.setAttribute('aria-live', 'off'));
  const syncMotion = () => {
    const active = inView && !document.hidden && !reducedMotion.matches;
    hero.classList.toggle('hero-motion-active', active);
    if (active && interval === null) {
      interval = setInterval(() => {
        labels.forEach(label => label.classList.add('role-flip-out'));
        swap = setTimeout(() => {
          index = (index + 1) % words.length;
          labels.forEach(label => {
            label.textContent = words[index];
            label.classList.remove('role-flip-out');
          });
          swap = null;
        }, 400);
      }, 3000);
    } else if (!active) {
      clearInterval(interval);
      clearTimeout(swap);
      interval = swap = null;
      labels.forEach(label => label.classList.remove('role-flip-out'));
    }
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  });
  observer.observe(hero);
  document.addEventListener('visibilitychange', syncMotion);
  reducedMotion.addEventListener('change', syncMotion);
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
  const cards = [...document.querySelectorAll('.project-card')];
  const filters = [...document.querySelectorAll('.filter-btn')];
  const more = document.getElementById('gallery-toggle');
  const count = document.getElementById('gallery-count');
  if (!cards.length || !more) return;
  let selected = 'All', expanded = false;
  const platforms = card => JSON.parse(card.dataset.platforms || '[]');
  function render() {
    const matches = cards.filter(card => selected === 'All' || platforms(card).includes(selected));
    const visible = expanded ? matches : matches.slice(0, 6);
    cards.forEach(card => {
      card.hidden = !visible.includes(card);
      card.classList.toggle('hidden', card.hidden);
    });
    filters.forEach(button => {
      const on = button.dataset.filter === selected;
      button.classList.toggle('active', on);
      button.setAttribute('aria-pressed', String(on));
    });
    count.textContent = `Showing ${visible.length} of ${matches.length} projects${selected === 'All' ? '' : ' · ' + selected}`;
    more.hidden = matches.length <= 6;
    more.textContent = expanded ? 'Show featured projects' : `View all ${matches.length} projects`;
    more.setAttribute('aria-expanded', String(expanded));
  }
  filters.forEach(button => button.addEventListener('click', () => { selected = button.dataset.filter; expanded = false; render(); }));
  more.addEventListener('click', () => { expanded = !expanded; render(); });
  function showLinkedProject() {
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (target?.classList.contains('project-card')) {
      selected = 'All'; expanded = true; render();
      requestAnimationFrame(() => target.scrollIntoView({ block:'start', behavior:'auto' }));
    }
  }
  render();
  showLinkedProject();
  window.addEventListener('hashchange', showLinkedProject);
}

/** Give every project its own full-size, keyboard-accessible workflow button.
 * Keep demo and case-study controls as siblings so buttons and links never nest. */
function initProjectCardButtons() {
  document.querySelectorAll('.project-card').forEach(card => {
    if (card.querySelector('.project-card-open')) return;
    const image = card.querySelector('.project-image-wrapper');
    const content = card.querySelector('.project-content');
    const actions = card.querySelector('.project-actions');
    if (!image || !content) return;

    const oldButton = card.querySelector('.project-preview-btn');
    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'project-card-open';
    openButton.setAttribute('aria-label', oldButton?.getAttribute('aria-label') || `View workflow: ${card.querySelector('.project-title')?.textContent.trim() || 'Project'}`);
    const hint = document.createElement('span');
    hint.className = 'project-card-hint';
    hint.setAttribute('aria-hidden','true');
    hint.textContent = 'View workflow ↗';
    image.appendChild(hint);

    // Move existing content rather than cloning it, preserving image state and metadata.
    actions?.remove();
    oldButton?.remove();
    openButton.append(image,content);
    card.insertBefore(openButton,card.firstChild);
    if (actions) card.appendChild(actions);
  });
}


/** Start nearby lazy images before they enter the viewport. */
function initEarlyImageLoading() {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.loading = 'eager';
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '600px 0px' });
  document.querySelectorAll('img[loading="lazy"]').forEach(img => observer.observe(img));
}

/** Project card carousel. Keep later slides unfetched until the card is near view. */
function initProjectCardImageCarousels() {
  const CYCLE_INTERVAL = 1800; // Let each workflow screenshot read before advancing.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const preloads = new WeakMap();
  const preloadObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          preloads.get(entry.target)?.();
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '400px 0px' })
    : null;

  document.querySelectorAll(".project-card[data-images]").forEach((card) => {
    let images;
    try {
      images = JSON.parse(card.getAttribute("data-images"));
    } catch (e) {
      return; // malformed data-images, skip
    }
    if (!Array.isArray(images) || images.length < 2) return;
    let previews;
    try {
      previews = JSON.parse(card.dataset.cardImages || '[]');
    } catch (e) {
      previews = [];
    }
    if (!Array.isArray(previews) || previews.length !== images.length) previews = images;

    const wrapper = card.querySelector(".project-image-wrapper");
    const baseImg = wrapper ? wrapper.querySelector(".project-img") : null;
    if (!wrapper || !baseImg) return;

    wrapper.classList.add("has-carousel");
    // The HTML thumbnail is the first frame; other slides have no src yet.
    baseImg.classList.add("carousel-slide", "active");

    const slideEls = [baseImg];
    for (let i = 1; i < images.length; i++) {
      const slide = baseImg.cloneNode(false);
      slide.classList.remove("active");
      slide.setAttribute('aria-hidden','true');
      slide.removeAttribute('src');
      slide.removeAttribute('srcset');
      slide.removeAttribute('sizes');
      wrapper.appendChild(slide);
      slideEls.push(slide);
    }

    // Dot indicators
    const dotsWrap = document.createElement("div");
    dotsWrap.className = "carousel-dots";
    dotsWrap.setAttribute('aria-hidden','true');
    const dotEls = images.map((_, i) => {
      const dot = document.createElement("span");
      dot.className = "carousel-dot" + (i === 0 ? " active" : "");
      dotsWrap.appendChild(dot);
      return dot;
    });
    wrapper.appendChild(dotsWrap);

    let currentIndex = 0;
    let intervalId = null;
    let cycleToken = 0;
    let changing = false;
    const slideLoads = new Map();

    function loadSlide(index) {
      if (index === 0) return Promise.resolve(true);
      if (slideLoads.has(index)) return slideLoads.get(index);
      const slide = slideEls[index];
      const load = new Promise(resolve => {
        slide.addEventListener('load', () => {
          const decoded = typeof slide.decode === 'function'
            ? slide.decode().catch(() => {}) : Promise.resolve();
          decoded.then(() => resolve(slide.naturalWidth > 0));
        }, { once: true });
        slide.addEventListener('error', () => resolve(false), { once: true });
        slide.loading = 'eager';
        slide.src = previews[index];
      });
      slideLoads.set(index, load);
      return load;
    }

    function preloadNext() {
      if (reduceMotion.matches || document.hidden) return;
      const next = (currentIndex + 1) % slideEls.length;
      if (next !== 0) void loadSlide(next);
    }

    function goTo(index) {
      if (index === currentIndex) return;
      slideEls[currentIndex].classList.remove("active");
      slideEls[currentIndex].setAttribute('aria-hidden','true');
      dotEls[currentIndex].classList.remove("active");
      currentIndex = index;
      slideEls[currentIndex].classList.add("active");
      slideEls[currentIndex].removeAttribute('aria-hidden');
      dotEls[currentIndex].classList.add("active");
    }

    function startCycle() {
      if (intervalId || reduceMotion.matches || document.hidden) return;
      const token = ++cycleToken;
      preloadNext();
      intervalId = setInterval(async () => {
        if (changing) return;
        const next = (currentIndex + 1) % slideEls.length;
        if (next === 0) {
          goTo(0);
          preloadNext();
          return;
        }
        changing = true;
        const ready = await loadSlide(next);
        changing = false;
        if (token !== cycleToken || !ready || reduceMotion.matches) return;
        goTo(next);
        preloadNext();
      }, CYCLE_INTERVAL);
    }

    function stopCycle() {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
      cycleToken++;
      changing = false;
      goTo(0);
    }

    card.addEventListener("pointerenter", event => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') startCycle();
    });
    card.addEventListener("pointerleave", () => {
      stopCycle();
    });
    card.addEventListener('focusin',startCycle);
    card.addEventListener('focusout',event => {
      if (!card.contains(event.relatedTarget)) stopCycle();
    });
    reduceMotion.addEventListener('change',event => { if (event.matches) stopCycle(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopCycle(); });
    if (preloadObserver) {
      preloads.set(card, preloadNext);
      preloadObserver.observe(card);
    }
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

  let modalOpener = null;
  // Open modal helper
  function openModal(data) {
    modalOpener = document.activeElement;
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
    closeBtn.focus();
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
    let preloadedIndex = -1;
    let preloadedImage = null;
    imgEl.addEventListener("load", () => {
      // Once the visible image has loaded, warm only its immediate successor.
      const next = (current + 1) % images.length;
      if (next === preloadedIndex) return;
      preloadedIndex = next;
      preloadedImage = new Image();
      preloadedImage.decoding = "async";
      preloadedImage.src = images[next];
    });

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
    modalOpener?.focus({ preventScroll:true });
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
        desc: card.dataset.detail || card.querySelector(".project-desc").textContent,
        image: card.getAttribute("data-image"),
        images: images,
        tags: tags
      };
    };

    // The large button wraps the complete project preview and opens its workflow.
    card.querySelector(".project-card-open")?.addEventListener("click", () => {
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

  document.querySelectorAll(".cert-card, .training-card").forEach(card => card.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); card.click(); } }));
  modal.addEventListener("keydown", event => { if (event.key !== "Tab") return; const focusable=[...modal.querySelectorAll("button, a[href], iframe, [tabindex=\"0\"]")]; const first=focusable[0],last=focusable.at(-1); if(event.shiftKey && document.activeElement===first) {event.preventDefault(); last?.focus();} else if(!event.shiftKey && document.activeElement===last) {event.preventDefault(); first?.focus();} });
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

// HOW I WORK — shared parts carry between scenes while the camera stays still.
document.addEventListener('DOMContentLoaded', () => {
  const section = document.querySelector('.hw-lab');
  if (!section) return;
  const grid = section.querySelector('.hw-stage-grid');
  const cards = [...section.querySelectorAll('.hw-stage-card')];
  const buttons = cards.map(card => card.querySelector('.hw-scene-button'));
  const scenes = cards.map(card => card.querySelector('.hw-scene'));
  const previousButton = section.querySelector('[data-hw-prev]');
  const nextButton = section.querySelector('[data-hw-next]');
  const live = section.querySelector('.hw-announcement');
  const current = section.querySelector('.hw-current');
  const dots = [...section.querySelectorAll('.hw-route-step')];
  const revenue = section.querySelector('#hw-revenue');
  const taskCount = section.querySelector('#hw-task-count');
  const processCTA = section.querySelector('[data-process-cta]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stages = [
    {name:'Blueprint', phases:[[0,'A lead needs follow-up'],[1500,'Mapping the automation'],[4200,'Connecting the idea to a booking'],[5400,'Blueprint approved']]},
    {name:'Fabricate', phases:[[0,'Setting the trigger'],[1700,'Adding the AI decision'],[3600,'Connecting the API'],[5500,'Core ready']]},
    {name:'Assemble', phases:[[0,'Positioning the parts'],[1500,'Connecting the inbox and data'],[3000,'Connecting the calendar and CRM'],[5500,'Your tools, working together']]},
    {name:'Prototype', phases:[[0,'Testing lead #01'],[1600,'Missing time · fixing the rule'],[3400,'Retesting the same lead'],[5000,'The repaired workflow passes']]},
    {name:'Test Drive', phases:[[0,'A real lead enters the workflow'],[2300,'A booking is created'],[3100,'Client feedback: move it to 2 PM'],[4700,'Applying the new time'],[5500,'Client approved']]},
    {name:'Deploy', phases:[[0,'Going live'],[1800,'Inquiry answered'],[3420,'Appointment booked'],[5040,'CRM record synced'],[6000,'Working for your business']]}
  ];
  const svgNS = 'http://www.w3.org/2000/svg';
  const worlds = scenes.map(scene => {
    const world = document.createElementNS('http://www.w3.org/2000/svg','g');
    world.classList.add('hw-camera-world');
    while (scene.firstChild) world.appendChild(scene.firstChild);
    scene.appendChild(world);
    return world;
  });
  const overlay = document.createElementNS(svgNS,'svg');
  overlay.classList.add('hw-shared-overlay');
  overlay.setAttribute('viewBox','0 0 300 210');
  overlay.setAttribute('aria-hidden','true');
  overlay.setAttribute('focusable','false');
  overlay.setAttribute('hidden','');
  grid.appendChild(overlay);
  let active = 0, state = 'idle', elapsed = 0, frame = 0, lastTick = null;
  let inView = false, started = false, camera = null, queued = null;
  let lastPhase = -1;
  const completed = new Set();
  const blocked = () => !inView || document.hidden;
  const wrap = n => (n + cards.length) % cards.length;
  const clamp = n => Math.max(0,Math.min(1,n));
  const smooth = n => { const t = clamp(n); return t*t*(3-2*t); };
  const identity = {scale:1,x:0,y:0};
  if (processCTA) processCTA.hidden = true;

  function renderHeader(index) {
    current.textContent = `${String(index+1).padStart(2,'0')} / 06 · ${stages[index].name}`;
    section.style.setProperty('--hw-position',String(index));
    dots.forEach((dot,i) => {
      dot.classList.toggle('is-active',i === index);
      dot.classList.toggle('is-complete',completed.has(i));
    });
  }

  function renderSelection() {
    cards.forEach((card,i) => {
      card.hidden = i !== active;
      card.inert = i !== active;
      card.setAttribute('aria-hidden',String(i !== active));
      card.classList.toggle('is-active',i === active);
      card.classList.toggle('is-complete',completed.has(i));
      buttons[i].setAttribute('aria-pressed',String(i === active));
      buttons[i].tabIndex = i === active ? 0 : -1;
      card.querySelector('.hw-card-state').textContent = i === active ? 'SELECTED' : completed.has(i) ? 'EXPLORED' : 'EXPLORE';
    });
    renderHeader(active);
    grid.dataset.playback = state;
    positionControls();
  }

  function positionControls() {
    const bounds = scenes[active].getBoundingClientRect();
    const parent = grid.getBoundingClientRect();
    grid.style.setProperty('--hw-arrow-y',`${bounds.top-parent.top+bounds.height/2}px`);
  }

  function setCamera(index,pose) {
    worlds[index].setAttribute('transform',`matrix(${pose.scale} 0 0 ${pose.scale} ${pose.x} ${pose.y})`);
  }

  function mixPose(from,to,t) {
    return {scale:from.scale+(to.scale-from.scale)*t,x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t};
  }

  function positionOverlay(index) {
    const bounds = scenes[index].getBoundingClientRect();
    const parent = grid.getBoundingClientRect();
    Object.assign(overlay.style,{
      left:`${bounds.left-parent.left}px`,top:`${bounds.top-parent.top}px`,
      width:`${bounds.width}px`,height:`${bounds.height}px`
    });
  }

  function sharedPart(index,chip) {
    const scene = scenes[index];
    const selector = chip ? (index === 1 ? '.hb-chip-die' : 'use[href="#hw-robot-body"]') : '[data-hw-robot]';
    const element = scene.querySelector(selector);
    const matrix = scene.getCTM().inverse().multiply(element.getCTM());
    const point = new DOMPoint(0,chip && index !== 1 ? 2 : 0).matrixTransform(matrix);
    let opacity = 1;
    for (let partNode = element; partNode && partNode !== scene; partNode = partNode.parentElement) {
      opacity *= Number(getComputedStyle(partNode).opacity);
    }
    return {element,pose:{x:point.x,y:point.y,scale:Math.hypot(matrix.a,matrix.b)},opacity};
  }

  function freezePart(element) {
    // Preserve the exact pose, even when an arrow interrupts an unfinished step.
    const clone = element.cloneNode(true);
    const originals = [element,...element.querySelectorAll('*')];
    const copies = [clone,...clone.querySelectorAll('*')];
    const properties = ['color','fill','stroke','stroke-width','fill-opacity','stroke-opacity','opacity',
      'stroke-dasharray','stroke-dashoffset','stroke-linecap','stroke-linejoin',
      'transform','transform-origin','transform-box','visibility'];
    originals.forEach((original,i) => {
      const computed = getComputedStyle(original);
      properties.forEach(property => copies[i].style.setProperty(property,computed.getPropertyValue(property)));
      copies[i].style.setProperty('animation','none','important');
      copies[i].style.setProperty('transition','none','important');
      copies[i].removeAttribute('id');
    });
    // The bridge supplies the root placement; children keep their local poses.
    clone.removeAttribute('transform');
    clone.style.transform = 'none';
    return clone;
  }

  function restoreSharedParts() {
    if (camera) camera.restore.forEach(restore => restore());
    overlay.setAttribute('hidden','');
    overlay.replaceChildren();
  }

  function cue(index) {
    const card = cards[index];
    card.classList.remove('is-playing','is-settled');
    card.classList.add('is-cued');
    setCamera(index,identity);
    void card.offsetWidth;
    card.classList.add('is-playing');
    card.querySelector('.hw-phase').textContent = stages[index].phases[0][1];
    if (index === 5) updateResults(0);
    // Force the paused first frame to exist before measuring its landmark.
    void card.offsetWidth;
  }

  function announce(index,options) {
    if (options.announce) live.textContent = `Step ${index+1}: ${stages[index].name}. ${cards[index].querySelector('.hw-card-copy').textContent}`;
    if (options.focusScene) buttons[index].focus({preventScroll:true});
  }

  function beginPrepared(index,options = {}) {
    active = index;
    if (active === 0) completed.clear();
    elapsed = 0;
    lastPhase = -1;
    state = reduce.matches ? 'idle' : 'playing';
    renderSelection();
    if (reduce.matches) {
      cards[index].classList.remove('is-playing','is-cued');
      cards[index].querySelector('.hw-phase').textContent = stages[index].phases.at(-1)[1];
      if (index === 5) { updateResults(6000); if (processCTA) processCTA.hidden = false; }
    } else {
      // The scene and its JS clock start together, after the shared part arrives.
      cards[index].classList.remove('is-cued');
      updatePhase();
    }
    announce(index,options);
    wake();
  }

  function resetCamera() {
    restoreSharedParts();
    cards.forEach((card,i) => {
      card.classList.remove('is-camera-source','is-camera-target','is-cued');
      card.style.removeProperty('opacity');
      setCamera(i,identity);
    });
    camera = null;
    grid.removeAttribute('data-camera-from');
    grid.removeAttribute('data-camera-to');
  }

  function select(index,options = {}) {
    index = wrap(index);
    if (camera) { queued = index === camera.to ? null : {index,options}; return; }
    if (index === active || reduce.matches || !started || blocked()) {
      cards.forEach(card => card.classList.remove('is-playing','is-settled'));
      active = index;
      renderSelection();
      cue(index);
      beginPrepared(index,options);
      return;
    }
    cards[active].classList.add('is-camera-source');
    const target = cards[index];
    target.classList.add('is-camera-target');
    target.hidden = false;
    target.inert = true;
    target.setAttribute('aria-hidden','true');
    target.style.opacity = '0';
    cue(index);
    const chip = active === 1 || index === 1;
    const sourcePart = sharedPart(active,chip);
    const targetPart = sharedPart(index,chip);
    const bridge = document.createElementNS(svgNS,'g');
    const restore = [];
    let sourceArt, targetArt;
    if (chip) {
      sourceArt = document.createElementNS(svgNS,'use');
      sourceArt.setAttribute('href','#hw-robot-chip');
      bridge.appendChild(sourceArt);
      [active,index].forEach(i => {
        const previous = scenes[i].style.getPropertyValue('--hw-core-opacity');
        scenes[i].style.setProperty('--hw-core-opacity','0');
        restore.push(() => previous ? scenes[i].style.setProperty('--hw-core-opacity',previous) : scenes[i].style.removeProperty('--hw-core-opacity'));
      });
    } else {
      sourceArt = freezePart(sourcePart.element);
      targetArt = freezePart(targetPart.element);
      targetArt.style.opacity = '0';
      bridge.append(sourceArt,targetArt);
      [sourcePart,targetPart].forEach(part => {
        const previous = part.element.style.visibility;
        part.element.style.visibility = 'hidden';
        restore.push(() => { part.element.style.visibility = previous; });
      });
    }
    overlay.replaceChildren(bridge);
    positionOverlay(active);
    overlay.removeAttribute('hidden');
    camera = {
      from:active,to:index,options,elapsed:0,duration:1200,chip,
      sourcePart,targetPart,bridge,sourceArt,targetArt,restore,headerChanged:false
    };
    state = 'transition';
    grid.dataset.playback = state;
    grid.dataset.cameraFrom = String(active);
    grid.dataset.cameraTo = String(index);
    updateCamera(0);
    wake();
  }

  function updateCamera(delta) {
    const move = camera;
    move.elapsed += delta;
    const progress = clamp(move.elapsed/move.duration);
    const travel = smooth(progress);
    const pose = mixPose(move.sourcePart.pose,move.targetPart.pose,travel);
    move.bridge.setAttribute('transform',`translate(${pose.x} ${pose.y}) scale(${pose.scale})`);
    const reveal = smooth((progress-.08)/.84);
    // One shared foreground part stays in view as the setting changes behind it.
    cards[move.to].style.opacity = String(reveal);
    if (move.chip) {
      move.sourceArt.style.opacity = String(move.sourcePart.opacity+(move.targetPart.opacity-move.sourcePart.opacity)*travel);
    } else {
      move.sourceArt.style.opacity = String((1-reveal)*move.sourcePart.opacity);
      move.targetArt.style.opacity = String(reveal*move.targetPart.opacity);
    }
    if (reveal >= .5 && !move.headerChanged) { renderHeader(move.to); move.headerChanged = true; }
    if (progress < 1) return;
    const focusedSource = buttons[move.from].contains(document.activeElement);
    restoreSharedParts();
    cards[move.from].classList.remove('is-playing','is-settled');
    active = move.to;
    cards[active].classList.remove('is-camera-target');
    cards[active].style.removeProperty('opacity');
    cards[move.from].classList.remove('is-camera-source');
    setCamera(move.from,identity);
    setCamera(active,identity);
    camera = null;
    grid.removeAttribute('data-camera-from');
    grid.removeAttribute('data-camera-to');
    beginPrepared(active,{...move.options,focusScene:move.options.focusScene || focusedSource});
    if (queued) { const next = queued; queued = null; select(next.index,next.options); }
  }

  function updateResults(time) {
    const count = time >= 5040 ? 3 : time >= 3420 ? 2 : time >= 1800 ? 1 : 0;
    const amount = `$${count*250}`;
    if (revenue && revenue.textContent !== amount) revenue.textContent = amount;
    const countLabel = `${count} / 3 tasks`;
    if (taskCount && taskCount.textContent !== countLabel) taskCount.textContent = countLabel;
  }

  function updatePhase() {
    let phase = 0;
    stages[active].phases.forEach(([at],i) => { if (elapsed >= at) phase = i; });
    if (phase !== lastPhase) {
      cards[active].querySelector('.hw-phase').textContent = stages[active].phases[phase][1];
      lastPhase = phase;
    }
    if (active === 5) updateResults(elapsed);
  }

  function tick(now) {
    frame = 0;
    if (blocked() || reduce.matches) { lastTick = null; return; }
    const delta = lastTick === null ? 0 : now-lastTick;
    lastTick = now;
    if (camera) updateCamera(delta);
    else if (state === 'playing') {
      elapsed = Math.min(6000,elapsed+delta);
      updatePhase();
      if (elapsed >= 6000) {
        completed.add(active);
        cards[active].classList.add('is-settled');
        if (active === 5 && processCTA) processCTA.hidden = false;
        state = 'holding'; elapsed = 0; renderSelection();
      }
    } else if (state === 'holding') {
      elapsed += delta;
      if (elapsed >= 650) select(wrap(active+1));
    }
    if (state !== 'idle' && !frame) frame = requestAnimationFrame(tick);
  }

  function wake() {
    section.classList.toggle('hw-static',reduce.matches);
    section.classList.toggle('hw-motion-paused',blocked());
    if (blocked() || reduce.matches) {
      cancelAnimationFrame(frame); frame = 0; lastTick = null;
    } else if (!frame && state !== 'idle') {
      lastTick = performance.now(); frame = requestAnimationFrame(tick);
    }
  }

  buttons.forEach((button,i) => {
    button.addEventListener('click',() => select(i,{announce:true}));
    button.addEventListener('keydown',event => {
      const base = queued?.index ?? camera?.to ?? active;
      let target;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = wrap(base+1);
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = wrap(base-1);
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = cards.length-1;
      if (target !== undefined) { event.preventDefault(); select(target,{announce:true,focusScene:true}); }
    });
  });
  previousButton.addEventListener('click',() => select(wrap((queued?.index ?? camera?.to ?? active)-1),{announce:true}));
  nextButton.addEventListener('click',() => select(wrap((queued?.index ?? camera?.to ?? active)+1),{announce:true}));
  reduce.addEventListener('change',() => {
    const target = queued?.index ?? camera?.to ?? active;
    queued = null;
    resetCamera();
    select(target);
    wake();
  });
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('resize',() => {
    positionControls();
    if (camera) positionOverlay(camera.from);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      if (inView && !started) { started = true; select(active); }
      wake();
    },{threshold:.06}).observe(grid);
  } else { inView = true; started = true; select(active); }
  renderSelection();
  wake();
});

/** Keep one service in the frame while scroll selects the next chapter. */
function initServicesScroll(sectionSelector = '#services') {
  const section = document.querySelector(sectionSelector);
  const journey = section?.querySelector('.svc-scroll-journey');
  const stage = section?.querySelector('.svc-scroll-stage');
  const grid = section?.querySelector('.svc-grid');
  const hands = section?.querySelector('.svc-robot-hands');
  const cards = Array.from(section?.querySelectorAll('.svc-card') || []);
  const buttons = Array.from(section?.querySelectorAll('[data-svc-step]') || []);
  const count = section?.querySelector('.svc-scroll-count');
  const fill = section?.querySelector('.svc-scroll-fill');
  if (!section || !journey || !stage || cards.length < 2 ||
      !window.CSS?.supports('position', 'sticky')) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isWorkDeck = sectionSelector === '#case-studies';
  const handoffDuration = 1150;
  let stepLength = 0;
  let active = -1;
  let transitioning = false;
  let queued = null;
  let handoffTimer = 0;
  let restartFrame = 0;
  let frame = 0;
  section.classList.add('svc-scroll-ready');

  function revealContent() {
    if (active < 0 || transitioning) return;
    const card = cards[active];
    const rect = card.getBoundingClientRect();
    const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
    if (reduceMotion.matches || visibleHeight >= rect.height * .5) {
      card.classList.add('svc-content-visible');
    }
  }

  function positionHands(from, to) {
    if (!grid || !hands) return;
    const frameRect = grid.getBoundingClientRect();
    const outgoing = cards[from].getBoundingClientRect();
    const incoming = cards[to].getBoundingClientRect();
    const mobile = window.innerWidth < 768;
    const compactArm = window.innerWidth < 1024;
    const scale = mobile ? .62 : compactArm ? .76 : .88;
    const gripOffsetY = mobile ? 44 : 48;
    hands.setAttribute('viewBox', `0 0 ${frameRect.width} ${frameRect.height}`);
    const origins = [
      { x: outgoing.left - frameRect.left, y: outgoing.top - frameRect.top, flip: 1 },
      { x: incoming.right - frameRect.left, y: incoming.top - frameRect.top, flip: -1 }
    ];
    hands.querySelectorAll('.svc-hand').forEach((hand, index) => {
      const { x, y, flip } = origins[index];
      hand.style.transformOrigin = `${x}px ${y}px`;
      hand.querySelector('.svc-hand-pose').setAttribute('transform',
        `translate(${x + flip * (10 - 35 * scale)} ${y + gripOffsetY}) scale(${flip * scale} ${scale})`);
    });
    // Narrow screens use an upright arm so both joints fit above the card.
    const shaft = mobile ? 'M-12-116-20-44-18-22-4 0'
      : compactArm ? 'M-12-100-20-38-18-22-4 0' : 'M-188-112-105-73-45-22-4 0';
    const cable = mobile ? 'M-22-111-31-45-8-33'
      : compactArm ? 'M-22-95-31-39-8-33' : 'M-177-119-101-88-36-33';
    hands.querySelectorAll('.svc-arm-shadow,.svc-arm-outline,.svc-arm-shell').forEach(path => path.setAttribute('d', shaft));
    hands.querySelectorAll('.svc-arm-cable').forEach(path => path.setAttribute('d', cable));
    hands.querySelectorAll('.svc-arm-elbow').forEach(joint => {
      joint.setAttribute('cx', compactArm ? '-20' : '-105');
      joint.setAttribute('cy', mobile ? '-44' : compactArm ? '-38' : '-73');
    });
    hands.querySelectorAll('.svc-arm-wrist').forEach(joint => {
      joint.setAttribute('cx', compactArm ? '-18' : '-44');
      joint.setAttribute('cy', '-22');
    });
    grid.style.setProperty('--svc-exit-x', `${-outgoing.width - origins[0].x - 80}px`);
    grid.style.setProperty('--svc-exit-y', mobile ? '-96px' : '-130px');
    grid.style.setProperty('--svc-entry-x', `${incoming.width + frameRect.width - origins[1].x + 80}px`);
    grid.style.setProperty('--svc-entry-y', mobile ? '-76px' : '-105px');
    grid.style.setProperty('--svc-reach-x', mobile ? '-28px' : '-95px');
    grid.style.setProperty('--svc-reach-y', mobile ? '-80px' : '-85px');
  }

  function updateControls(index) {
    cards.forEach((card, i) => {
      const selected = i === index;
      if (!transitioning) {
        card.inert = !selected;
        card.setAttribute('aria-hidden', String(!selected));
      }
    });
    buttons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
  }

  function commit(index) {
    clearTimeout(handoffTimer);
    handoffTimer = 0;
    if (isWorkDeck && cards.some((card, i) => i !== index && card.contains(document.activeElement))) {
      buttons[index]?.focus({ preventScroll: true });
    }
    cards.forEach((card, i) => {
      const selected = i === index;
      card.classList.remove('svc-is-leaving', 'svc-is-entering');
      if (!selected) card.classList.remove('svc-content-visible');
      card.classList.toggle('svc-is-active', selected);
      if (isWorkDeck) {
        card.classList.toggle('work-is-previous', i === index - 1);
        card.classList.toggle('work-is-next', i === index + 1);
      }
      card.inert = !selected;
      card.setAttribute('aria-hidden', String(!selected));
    });
    active = index;
    transitioning = false;
    stage.classList.remove('svc-is-transitioning');
    stage.dataset.scVerifyState = `idle:${index}`;
    updateControls(index);
    revealContent();
    section.dispatchEvent(new CustomEvent('svc:activate', { detail: { card: cards[index] } }));

    const next = queued;
    queued = null;
    if (next !== null && next !== active) {
      queued = next;
      restartFrame = requestAnimationFrame(() => {
        restartFrame = 0;
        const latest = queued;
        queued = null;
        if (latest !== null) requestActivation(latest);
      });
    }
  }

  function finishHandoff() {
    const incoming = cards.findIndex(card => card.classList.contains('svc-is-entering'));
    commit(incoming >= 0 ? incoming : active);
  }

  function startHandoff(index) {
    const from = active;
    positionHands(from, index);
    transitioning = true;
    updateControls(index);
    stage.dataset.scVerifyState = `transition:${from}>${index}`;
    stage.classList.add('svc-is-transitioning');
    cards[from].classList.add('svc-is-leaving');
    cards[index].classList.add('svc-is-entering');
    cards[index].inert = true;
    cards[index].setAttribute('aria-hidden', 'true');
    handoffTimer = window.setTimeout(finishHandoff, handoffDuration);
  }

  function requestActivation(index) {
    if (index < 0 || index >= cards.length) return;
    if (index === active && !transitioning && !restartFrame) return;
    if (isWorkDeck || active < 0 || reduceMotion.matches) {
      cancelAnimationFrame(restartFrame);
      restartFrame = 0;
      queued = null;
      commit(index);
      return;
    }
    if (transitioning || restartFrame) {
      queued = index;
      return;
    }
    if (index !== active) startHandoff(index);
  }

  function update() {
    frame = 0;
    if (!stepLength) return;
    const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    const travel = stepLength * cards.length;
    const distance = Math.max(0, Math.min(travel, stickyTop - journey.getBoundingClientRect().top));
    requestActivation(Math.min(cards.length - 1, Math.floor(distance / stepLength)));
    fill.style.transform = `scaleX(${distance / travel})`;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function layout() {
    if (transitioning) {
      queued = null;
      finishHandoff();
    }
    stepLength = Math.max(360, Math.round(window.innerHeight * .78));
    if (sectionSelector === '#case-studies') {
      const mobile = window.innerWidth < 768;
      const availableHeight = Math.floor(grid.clientHeight - (mobile ? 48 : 64));
      const size = Math.floor(Math.min(560, availableHeight, grid.clientWidth - (mobile ? 48 : 200)));
      grid.style.setProperty('--work-card-size', `${size}px`);
      grid.style.setProperty('--work-card-height', `${mobile ? Math.min(420, availableHeight) : size}px`);
    }
    journey.style.height = `${stage.offsetHeight + stepLength * cards.length}px`;
    schedule();
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.svcStep);
    const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    const journeyTop = window.scrollY + journey.getBoundingClientRect().top;
    window.scrollTo({
      top: journeyTop - stickyTop + index * stepLength + 1,
      behavior: isWorkDeck ? 'instant' : 'auto'
    });
  }));

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', layout);
  window.addEventListener('pageshow', schedule);
  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches && transitioning) finishHandoff();
    revealContent();
  });
  if ('IntersectionObserver' in window) {
    const contentObserver = new IntersectionObserver(revealContent, { threshold: [.5, 1] });
    cards.forEach(card => contentObserver.observe(card));
  }
  layout();
}

/** Services play on scroll arrival, then once per new hover or keyboard visit. */
function initServicesAnimations() {
  const section = document.querySelector('#services');
  const cards = Array.from(document.querySelectorAll('#services .svc-card'));
  if (!cards.length) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hoverPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const visible = new Set();
  const playedArrival = new WeakSet();
  const pendingFrames = new Map();
  const finishTimers = new Map();
  let observer;

  function finish(card) {
    if (pendingFrames.has(card)) cancelAnimationFrame(pendingFrames.get(card));
    clearTimeout(finishTimers.get(card));
    pendingFrames.delete(card);
    finishTimers.delete(card);
    card.classList.remove('svc-running');
    card.classList.add('svc-done');
  }

  function play(card) {
    if (section.classList.contains('svc-scroll-ready') && !card.classList.contains('svc-is-active')) return;
    if (reduceMotion.matches || document.hidden || !visible.has(card)) return;
    // Hovering an arriving card does not interrupt its current sequence.
    if (card.classList.contains('svc-running') || pendingFrames.has(card)) return;
    card.classList.remove('svc-done');
    const frame = requestAnimationFrame(() => {
      pendingFrames.delete(card);
      if (reduceMotion.matches || document.hidden || !visible.has(card)) {
        finish(card);
        return;
      }
      card.classList.add('svc-running');
      finishTimers.set(card, setTimeout(() => finish(card), 2900));
    });
    pendingFrames.set(card, frame);
  }

  cards.forEach(card => {
    card.addEventListener('pointerenter', () => {
      if (hoverPointer.matches) play(card);
    });
    card.addEventListener('focusin', event => {
      if (!card.contains(event.relatedTarget)) play(card);
    });
  });

  section.addEventListener('svc:activate', event => {
    const activeCard = event.detail.card;
    cards.forEach(card => {
      if (card !== activeCard) {
        visible.delete(card);
        finish(card);
      }
    });
    const stage = section.querySelector('.svc-scroll-stage');
    const rect = stage.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      visible.add(activeCard);
      playedArrival.add(activeCard);
      if (reduceMotion.matches) finish(activeCard);
      else play(activeCard);
    }
  });

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const card = entry.target;
        if (entry.isIntersecting) {
          visible.add(card);
          if (!playedArrival.has(card) && (!document.hidden || reduceMotion.matches)) {
            playedArrival.add(card);
            if (reduceMotion.matches) finish(card);
            else play(card);
          }
        } else {
          visible.delete(card);
          finish(card);
        }
      });
    }, { threshold: 0.15 });
    cards.forEach(card => observer.observe(card));
  } else {
    cards.forEach(card => { visible.add(card); finish(card); });
  }

  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) cards.forEach(finish);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cards.forEach(finish);
    else visible.forEach(card => {
      if (!playedArrival.has(card)) {
        playedArrival.add(card);
        if (reduceMotion.matches) finish(card);
        else play(card);
      }
    });
  });
}
