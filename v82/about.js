/* Automation ERA About: one scroll playhead, source frames, and readable fallbacks. */
(() => {
  'use strict';
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smooth = (start, end, value) => {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  };

  function sceneState(progress, displayedFrame) {
    const p = clamp(Number.isFinite(progress) ? progress : 0);
    const frame = p <= .25 ? Math.round(p / .25 * 24)
      : p < .55 ? Math.round(24 + (p - .25) / .3 * 72) : 96;
    const visible = Number.isFinite(displayedFrame) ? clamp(displayedFrame, 0, 96) : frame;
    const combined = smooth(.9, .98, p);
    return {
      frame,
      engineer: (1 - smooth(36, 48, visible)) * (1 - combined),
      business: smooth(44, 56, visible) * (1 - smooth(.85, .9, p)),
      combined,
      bullets: {
        engineer: [smooth(.015, .065, p), smooth(.11, .17, p)],
        business: [smooth(44, 56, visible), smooth(.45, .50, p), smooth(.535, .585, p)]
      },
      wipe: smooth(0, .1, p)
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { sceneState };
  if (typeof document === 'undefined') return;

  const ready = () => {
    const menuButton = document.querySelector('.about-menu-toggle');
    const navigation = document.querySelector('.about-navigation');
    function closeMenu() {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      navigation.classList.remove('is-open');
    }
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      navigation.classList.toggle('is-open', open);
    });
    navigation.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
        closeMenu();
        menuButton.focus();
      }
    });

    const root = document.querySelector('.about-story');
    const stage = root.querySelector('.about-stage');
    const media = root.querySelector('.about-scene-media');
    const canvas = root.querySelector('.about-canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    const copies = [...root.querySelectorAll('[data-scene-copy]')];
    const transcript = document.createElement('div');
    transcript.className = 'about-transcript';
    copies.forEach(copy => [...copy.children].forEach(child => transcript.append(child.cloneNode(true))));
    root.prepend(transcript);
    const position = root.querySelector('.about-scene-position');
    const loader = root.querySelector('.about-scene-loading');
    const loadProgress = root.querySelector('progress');
    const loadPercent = root.querySelector('.about-load-percent');
    const failureNote = root.querySelector('.about-fallback-note');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const small = matchMedia('(max-width: 767px)');
    const hasLibraries = !!(window.gsap && window.ScrollTrigger && window.Lenis && ctx);
    let timeline, lenis, store, intersection, loaderTimer, motionContext;
    let galleryRuntime, galleryRecords = [], galleryTime = 0;
    let progress = 0, desiredFrame = 0, displayedFrame = -1;
    let dirty = true, inView = false, loading = false, failed = false, enabled = false, ticking = false;
    const canPin = () => !reduced.matches && (small.matches
      ? innerWidth >= 360 && innerHeight >= 780
      : innerHeight >= (innerWidth < 1100 ? 680 : 560));

    class FrameStore {
      constructor(mobile) {
        this.mobile = mobile;
        this.count = mobile ? 49 : 97;
        this.limit = mobile ? 12 : 24;
        this.blobs = new Map();
        this.decoded = new Map();
        this.pending = new Map();
        this.abort = new AbortController();
      }
      key(source) { return this.mobile ? Math.round(source / 2) : source; }
      source(key) { return this.mobile ? key * 2 : key; }
      url(key) { return `assets/about/${this.mobile ? 'mobile' : 'desktop'}/frame_${String(key + 1).padStart(4, '0')}.webp?v=brand-video-69`; }
      async load() {
        let cursor = 0, finished = 0;
        const worker = async () => {
          while (cursor < this.count) {
            const key = cursor++;
            const response = await fetch(this.url(key), { signal: this.abort.signal });
            if (!response.ok) throw new Error(`Frame ${key} could not load`);
            this.blobs.set(key, await response.blob());
            finished++;
            const percent = Math.round(finished / this.count * 100);
            loadProgress.value = percent;
            loadProgress.textContent = `${percent}%`;
            loadPercent.textContent = `${percent}%`;
            if (key < 10) await this.decode(key);
            dirty = true;
          }
        };
        await Promise.all(Array.from({ length: 4 }, worker));
      }
      async decode(key) {
        if (this.decoded.has(key)) return this.decoded.get(key);
        if (this.pending.has(key)) return this.pending.get(key);
        if (!this.blobs.has(key) || this.abort.signal.aborted) return null;
        const pending = (async () => {
          const blob = this.blobs.get(key);
          let image;
          if ('createImageBitmap' in window) {
            image = await createImageBitmap(blob);
          } else {
            const url = URL.createObjectURL(blob);
            try {
              image = new Image();
              image.src = url;
              await image.decode();
            } finally { URL.revokeObjectURL(url); }
          }
          if (this.abort.signal.aborted) { image.close?.(); return null; }
          this.decoded.set(key, image);
          while (this.decoded.size > this.limit) {
            const oldKey = this.decoded.keys().next().value;
            this.decoded.get(oldKey).close?.();
            this.decoded.delete(oldKey);
          }
          dirty = true;
          return image;
        })();
        this.pending.set(key, pending);
        try { return await pending; }
        finally { this.pending.delete(key); }
      }
      warm(source) {
        const target = this.key(source);
        const offsets = [0, 1, -1, 2, -2, 3, -3, 4, 5];
        offsets.forEach(offset => {
          const key = target + offset;
          if (key >= 0 && key < this.count && !this.decoded.has(key) && !this.pending.has(key)) {
            this.decode(key).catch(() => { if (!this.abort.signal.aborted) fallback(); });
          }
        });
      }
      nearest(source) {
        const target = this.key(source);
        let nearest = null, distance = Infinity;
        this.decoded.forEach((image, key) => {
          if (Math.abs(key - target) < distance) { nearest = key; distance = Math.abs(key - target); }
        });
        if (nearest === null) return null;
        const image = this.decoded.get(nearest);
        this.decoded.delete(nearest);
        this.decoded.set(nearest, image);
        return { image, source: this.source(nearest) };
      }
      dispose() {
        this.abort.abort();
        this.decoded.forEach(image => image.close?.());
        this.decoded.clear();
        this.blobs.clear();
      }
    }

    function resizeCanvas() {
      const rect = media.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * ratio));
      canvas.height = Math.max(1, Math.round(rect.height * ratio));
      dirty = true;
    }

    function paint() {
      if (!enabled || !store || !dirty || !inView || document.hidden) return;
      dirty = false;
      desiredFrame = sceneState(progress).frame;
      const match = store.nearest(desiredFrame);
      store.warm(desiredFrame);
      if (match) {
        ctx.drawImage(match.image, 0, 0, canvas.width, canvas.height);
        displayedFrame = match.source;
        canvas.classList.add('is-drawn');
        canvas.dataset.frame = String(displayedFrame);
      }
      const state = sceneState(progress, displayedFrame < 0 ? 0 : displayedFrame);
      copies.forEach(copy => {
        const opacity = state[copy.dataset.sceneCopy];
        copy.style.opacity = String(opacity);
        copy.style.visibility = opacity < .01 ? 'hidden' : 'visible';
        const direction = copy.dataset.sceneCopy === 'business' ? 1 : -1;
        copy.style.translate = `${direction * 16 * (1 - opacity)}px 0`;
        copy.style.pointerEvents = opacity > .95 ? '' : 'none';
        if (copy.dataset.sceneCopy === 'combined') {
          const amount = smooth(.92, .99, progress);
          const paragraph = copy.querySelector('p');
          paragraph.style.opacity = String(amount);
          paragraph.style.transform = `translateY(${(12 * (1 - amount)).toFixed(2)}px)`;
        }
        copy.querySelectorAll('.about-scene-bullets li').forEach((bullet, index) => {
          const amount = state.bullets[copy.dataset.sceneCopy][index];
          bullet.style.opacity = String(amount);
          bullet.style.visibility = amount < .01 ? 'hidden' : 'visible';
          bullet.style.transform = `translateY(${(12 * (1 - amount)).toFixed(2)}px)`;
        });
      });
      media.style.clipPath = document.querySelector('.about-intro') ? `circle(${(state.wipe * 75).toFixed(2)}% at 50% 50%)` : 'none';
      const label = state.combined > .5 ? 'Both, together' : state.business > .5
        ? 'Wired to Grow Businesses' : state.engineer > .5 ? 'Engineer by Training' : 'Two perspectives';
      position.textContent = label;
      root.dataset.sceneProgress = progress.toFixed(4);
      root.dataset.scenePhase = label;
      root.dataset.cachedFrames = String(store.decoded.size);
    }

    function clearGalleries() {
      galleryRuntime?.destroy(); galleryRuntime = null;
      galleryRecords = [];
      document.querySelectorAll('[data-workflow-story]').forEach(story => {
        story.classList.remove('is-scroll-gallery', 'sc-act--pinned');
        story.removeAttribute('data-sc-act'); story.removeAttribute('data-sc-span');
        story.style.removeProperty('height'); story.style.removeProperty('--sc-p');
        story.querySelector('[data-sc-stage]').classList.remove('sc-stage');
        story.querySelectorAll('.about-workflow-slide').forEach(slide => {
          slide.style.transform = ''; slide.removeAttribute('aria-hidden');
        });
      });
    }

    function setupGalleries() {
      clearGalleries();
      if (reduced.matches || !window.ScrollCraft) return;
      const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--about-nav')) + 24;
      document.querySelectorAll('[data-workflow-story]').forEach(story => {
        const stage = story.querySelector('[data-sc-stage]');
        const slides = [...story.querySelectorAll('.about-workflow-slide')];
        story.classList.add('is-scroll-gallery');
        if (stage.offsetHeight > innerHeight - top + 1) {
          story.classList.remove('is-scroll-gallery'); return;
        }
        story.dataset.scAct = 'pin';
        story.dataset.scSpan = String((stage.offsetHeight + (slides.length - 1) * innerHeight * .65) / innerHeight);
        galleryRecords.push({ story, stage, slides, top, progress: 0 });
      });
      if (galleryRecords.length) {
        galleryRuntime = ScrollCraft.mount(document.querySelector('.about-experience'));
        galleryRecords.forEach(record => { record.act = galleryRuntime.acts.find(act => act.el === record.story); });
      }
      galleryTime = 0;
      renderGalleries(0);
    }

    const galleryPreload = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.about-workflow-slide img').forEach(image => { image.loading = 'eager'; });
      galleryPreload.unobserve(entry.target);
    }), { rootMargin: '600px 0px' });
    document.querySelectorAll('[data-workflow-story]').forEach(story => galleryPreload.observe(story));

    function renderGalleries(time) {
      const dt = galleryTime ? Math.min(64, (time - galleryTime) * 1000) : 64;
      galleryTime = time;
      galleryRecords.forEach(record => {
        const { story, stage, slides, act, top } = record;
        const rect = story.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > innerHeight) return;
        // ScrollCraft owns the section geometry; offset its ruler below the fixed navigation.
        const target = clamp((scrollY - act.top + top) / Math.max(1, act.height - stage.offsetHeight));
        record.progress += (target - record.progress) * (1 - Math.exp(-dt / 75));
        const steps = slides.length - 1;
        const offsets = slides.map((slide, i) => {
          const enter = i === 0 ? 1 : smooth((i - 1 + .12) / steps, (i - 1 + .68) / steps, record.progress);
          const exit = i === steps ? 0 : smooth((i + .12) / steps, (i + .68) / steps, record.progress);
          const offset = 100 * (1 - enter - exit);
          slide.style.transform = `translateY(${offset.toFixed(3)}%)`;
          slide.setAttribute('aria-hidden', String(Math.abs(offset) > 50));
          return offset.toFixed(1);
        });
        stage.dataset.scVerifyState = offsets.join('|');
      });
    }

    function tick(time) { lenis?.raf(time * 1000); paint(); renderGalleries(time); }
    function startTicker() {
      if (ticking || document.hidden) return;
      gsap.ticker.add(tick);
      ticking = true;
      lenis?.start();
    }
    function stopTicker() {
      if (!ticking) return;
      gsap.ticker.remove(tick);
      ticking = false;
      lenis?.stop();
    }

    function clearScene() {
      timeline?.scrollTrigger?.kill();
      timeline?.kill();
      timeline = null;
      enabled = false;
      document.body.classList.remove('about-enhanced');
      root.classList.remove('is-live');
      root.classList.add('is-rest');
      media.style.clipPath = '';
      copies.forEach(copy => { copy.style.opacity = ''; copy.style.visibility = ''; copy.style.translate = ''; copy.style.pointerEvents = ''; copy.removeAttribute('aria-hidden'); });
      const connectingParagraph = root.querySelector('.about-combined p');
      connectingParagraph.style.opacity = ''; connectingParagraph.style.transform = '';
      root.querySelectorAll('.about-scene-bullets li').forEach(bullet => {
        bullet.style.opacity = ''; bullet.style.visibility = ''; bullet.style.transform = '';
      });
      canvas.classList.remove('is-drawn');
      loader.hidden = true;
    }

    function fallback() {
      if (failed) return;
      failed = true;
      clearTimeout(loaderTimer);
      store?.dispose();
      clearScene();
      failureNote.hidden = false;
      ScrollTrigger.refresh();
    }

    function setupTimeline() {
      if (!canPin() || failed) { clearScene(); return; }
      if (enabled) { resizeCanvas(); timeline?.scrollTrigger?.refresh(); return; }
      enabled = true;
      document.body.classList.add('about-enhanced');
      copies.forEach(copy => {
        copy.style.opacity = copy.dataset.sceneCopy === 'engineer' ? '1' : '0';
        copy.style.visibility = copy.dataset.sceneCopy === 'engineer' ? 'visible' : 'hidden';
        copy.setAttribute('aria-hidden', 'true');
      });
      resizeCanvas();
      const bounds = stage.getBoundingClientRect();
      const bottomHeight = root.querySelector('.about-stage-bottom').offsetHeight;
      if (copies.some(copy => {
        const rect = copy.getBoundingClientRect();
        return rect.top < bounds.top + 6 || rect.bottom > bounds.bottom - bottomHeight;
      })) { clearScene(); return; }
      root.classList.add('is-live');
      root.classList.remove('is-rest');
      const playhead = { progress: 0 };
      timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: () => `top top+=${parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--about-nav'))}`,
          end: () => `+=${Math.max(1, root.offsetHeight - stage.offsetHeight)}`,
          scrub: .12,
          invalidateOnRefresh: true,
          onRefresh: () => { resizeCanvas(); dirty = true; }
        }
      }).to(playhead, {
        progress: 1, duration: 1, ease: 'none',
        onUpdate: () => { progress = playhead.progress; dirty = true; }
      });
      dirty = true;
    }

    async function loadFrames() {
      if (failed || !canPin() || !enabled) return;
      if (store && store.mobile !== small.matches) {
        store.dispose(); store = null; loading = false;
        clearTimeout(loaderTimer);
        displayedFrame = -1;
        canvas.classList.remove('is-drawn');
      }
      if (store || loading) return;
      loading = true;
      loader.hidden = false;
      store = new FrameStore(small.matches);
      const activeStore = store;
      loadProgress.value = 0;
      loadPercent.textContent = '0%';
      loaderTimer = setTimeout(fallback, 20000);
      try {
        await activeStore.load();
        if (failed || store !== activeStore) return;
        clearTimeout(loaderTimer);
        loader.hidden = true;
        dirty = true;
      } catch (error) { if (!failed && store === activeStore) fallback(); }
      finally { if (store === activeStore) loading = false; }
    }

    if (!hasLibraries) return;
    gsap.registerPlugin(ScrollTrigger);
    function setupSmoothing() {
      if (reduced.matches || lenis) return;
      lenis = new Lenis({ lerp: .12, smoothWheel: true, syncTouch: false, anchors: { offset: -100 } });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.lagSmoothing(0);
    }
    setupSmoothing();
    if (!reduced.matches) startTicker();
    setupTimeline();
    setupGalleries();
    intersection = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      if (inView) { dirty = true; loadFrames(); }
    }, { rootMargin: '300px 0px' });
    intersection.observe(root);

    function setupSupplementalMotion() {
      if (reduced.matches || motionContext) return;
      motionContext = gsap.context(() => {
      gsap.from('.about-title-line > span', { yPercent: 105, duration: .8, stagger: .08, ease: 'power3.out', clearProps: 'transform' });
      gsap.from('.about-introduction, .about-intro-actions', { opacity: .25, y: 12, duration: .65, stagger: .08, delay: .18, ease: 'power3.out', clearProps: 'all' });
      gsap.from('.about-intro-portrait', { opacity: .35, y: 12, duration: .9, ease: 'power3.out', clearProps: 'all' });
      document.querySelectorAll('[data-about-reveal]').forEach((element, index) => {
        gsap.from(element, { opacity: .3, y: 16, duration: .7, delay: element.classList.contains('about-credential-group') ? index % 3 * .07 : 0, ease: 'power3.out', scrollTrigger: { trigger: element, start: 'top 92%', once: true }, clearProps: 'all' });
      });
      const marquee = document.querySelector('.about-marquee');
      const text = marquee.querySelector('p');
      gsap.fromTo(text, { x: 0 }, { x: () => -Math.max(0, text.scrollWidth - innerWidth + 70), ease: 'none', scrollTrigger: { trigger: marquee, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
      document.querySelectorAll('[data-count]').forEach(element => {
        const value = Number(element.dataset.count);
        const counter = { value: 0 };
        gsap.to(counter, { value, duration: 1.1, ease: 'power2.out', snap: { value: 1 }, scrollTrigger: { trigger: element, start: 'top 92%', once: true }, onStart: () => element.textContent = '0', onUpdate: () => element.textContent = String(counter.value) });
      });
      });
    }
    setupSupplementalMotion();

    let resizeTimer;
    addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { if (!small.matches) closeMenu(); setupTimeline(); loadFrames(); setupGalleries(); ScrollTrigger.refresh(); }, 180);
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        stopTicker(); lenis?.destroy(); lenis = null; clearScene();
        motionContext?.revert(); motionContext = null;
        clearGalleries();
        document.querySelectorAll('[data-count]').forEach(element => element.textContent = element.dataset.count);
      }
      else { setupSmoothing(); startTicker(); setupTimeline(); loadFrames(); setupGalleries(); setupSupplementalMotion(); }
      ScrollTrigger.refresh();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopTicker();
      else { dirty = true; if (!reduced.matches) startTicker(); }
    });
    document.querySelectorAll('.about-credential-group details').forEach(details => {
      details.addEventListener('toggle', () => { galleryRuntime?.layout(); ScrollTrigger.refresh(); });
    });
    document.fonts.ready.then(() => { resizeCanvas(); setupGalleries(); ScrollTrigger.refresh(); });
    addEventListener('pagehide', () => { stopTicker(); intersection.disconnect(); galleryPreload.disconnect(); store?.dispose(); clearGalleries(); }, { once: true });
    addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true });
  else ready();
})();
