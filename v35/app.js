// Portfolio Interactive Scripts

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initProjectFiltering();
  initModals();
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

  // Close modal
  function closeModal() {
    modal.classList.add("hidden");
    mediaContainer.innerHTML = ""; // Stop playing videos
    document.body.style.overflow = ""; // Enable page scroll
  }

  // Bind clicks to Project Cards (entire card is clickable)
  document.querySelectorAll(".project-card").forEach(card => {
    const demoBtn = card.querySelector(".watch-demo-btn");

    const openHandler = (e) => {
      e.stopPropagation();

      const tagSpans = card.querySelectorAll(".project-tags .tag");
      const tags = Array.from(tagSpans).map(t => t.textContent.trim());
      
      openModal({
        title: card.querySelector(".project-title").textContent,
        category: card.getAttribute("data-category"),
        desc: card.querySelector(".project-desc").textContent,
        image: card.getAttribute("data-image"),
        demoUrl: card.getAttribute("data-demo"),
        tags: tags
      });
    };

    card.addEventListener("click", openHandler);
    if (demoBtn) demoBtn.addEventListener("click", openHandler);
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

// ==========================================
// INTERACTIVE TIMELINE (HOW I WORK) LOGIC
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const nodes = document.querySelectorAll('.hw-node');
  const trackFill = document.getElementById('hw-track-fill');
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  let activeIndex = -1;
  function setActiveNode(index) {
    if (activeIndex === index && isTouchDevice) {
      // On mobile, tapping the active node closes it
      clearActiveNodes();
      return;
    }
    activeIndex = index;
    
    nodes.forEach((node, i) => {
      if (i === index) {
        node.classList.add('is-active');
      } else {
        node.classList.remove('is-active');
      }
    });
    // Calculate line progress (0 to 100%)
    const maxIndex = nodes.length - 1;
    const progress = (index / maxIndex) * 100;
    trackFill.style.width = `${progress}%`;
  }
  function clearActiveNodes() {
    nodes.forEach(node => node.classList.remove('is-active'));
    trackFill.style.width = `0%`;
    activeIndex = -1;
  }
  // Event Listeners
  nodes.forEach((node) => {
    const index = parseInt(node.getAttribute('data-index'));
    if (!isTouchDevice) {
      // Desktop: Hover triggers
      node.addEventListener('mouseenter', () => setActiveNode(index));
      // Optional: clear on container leave, or keep last hovered. 
      // Leaving it without 'mouseleave' retains the last hovered step which feels better.
    } else {
      // Mobile: Tap triggers
      node.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent document click from firing
        setActiveNode(index);
      });
    }
  });
  // Mobile: Tapping elsewhere closes the active node
  if (isTouchDevice) {
    document.addEventListener('click', () => {
      if (activeIndex !== -1) {
        clearActiveNodes();
      }
    });
  }
});
