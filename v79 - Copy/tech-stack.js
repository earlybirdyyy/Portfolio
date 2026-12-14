/* One reversible scroll playhead assembles the existing SVG network. */
(() => {
  const section = document.querySelector('#tech-stack');
  const track = section?.querySelector('.stack-scroll-track');
  const stage = section?.querySelector('.stack-scroll-stage');
  const map = section?.querySelector('.stack-map');
  const core = map?.querySelector('.stack-core');
  const svg = map?.querySelector('.stack-connections');
  if (!track || !stage || !core || !svg) return;
  const groups = [...map.querySelectorAll('[data-stack-group]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 1023px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = x => Math.max(0, Math.min(1, x));
  const phase = (p, start, end) => clamp((p - start) / (end - start));
  const ease = p => p * p * (3 - 2 * p);
  const routes = [];
  const chipTraces = [...core.querySelectorAll('.stack-chip-branch')].map(wire => ({
    wire, flow: wire.nextElementSibling, length: wire.getTotalLength()
  }));
  const chipTerminals = [...core.querySelectorAll('.stack-chip-terminal, .stack-chip-terminal-center')];
  let runtime = null, frame = 0, resizeFrame = 0, fallbackObserver = null;
  const fallbackAnimations = [];
  let enabled = false, visible = false, progress = 0, target = 0;
  let stickyTop = 76, lastTime = 0, focused = -1;
  let layoutWidth = 0, layoutHeight = 0;
  const part = (tag, className, parent, attrs = {}) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    el.setAttribute('class', className);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
    parent.append(el);
    return el;
  };
  groups.forEach(group => {
    const route = svg.querySelector(`[data-stack-route="${group.dataset.stackGroup}"]`);
    const record = {
      group, element: route, wire: route.querySelector('.stack-wire'),
      active: route.querySelector('.stack-wire-active'), signal: route.querySelector('.stack-signal'),
      companion: part('path', 'stack-wire-companion', route),
      junction: part('circle', 'stack-junction', route, { r: 3.5 }),
      hover: false, completion: 0, length: 0,
      branches: [...group.querySelectorAll('.tech-node')].map(node => {
        const content = document.createElement('span');
        content.className = 'stack-tool-content';
        content.append(...node.childNodes);
        node.append(content);
        return { node, wire: part('path', 'stack-branch-wire', route),
          active: part('path', 'stack-branch-active', route),
          endpoint: part('circle', 'stack-endpoint', route, { r: 2.5 }), length: 0, dx: 0, dy: 16 };
      })
    };
    routes.push(record);
    group.addEventListener('pointerenter', () => { record.hover = fine.matches; schedule(); });
    group.addEventListener('pointerleave', () => { record.hover = false; schedule(); });
    // Focus moves to the category's readable frame without waiting for animation.
    group.addEventListener('focus', () => {
      focused = groups.indexOf(group);
      if (enabled) {
        const p = narrow.matches ? (focused + .7) / groups.length : .9;
        const top = track.getBoundingClientRect().top + scrollY - stickyTop;
        window.scrollTo({ top: top + p * (track.offsetHeight - stage.offsetHeight), behavior: 'instant' });
        target = progress = p;
        render(p);
      }
    });
    group.addEventListener('blur', () => { focused = -1; schedule(); });
  });

  function layoutWires() {
    const bounds = map.getBoundingClientRect();
    const chip = core.getBoundingClientRect();
    const cx = chip.left - bounds.left + chip.width / 2;
    svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    routes.forEach((route, i) => {
      const group = route.group, port = group.querySelector('.stack-port');
      const x = group.offsetLeft + port.offsetLeft + port.offsetWidth / 2;
      const y = group.offsetTop + port.offsetTop + port.offsetHeight / 2;
      const terminals = { automation: [18, 85], ai: [228, 79], development: [12, 161], workspace: [222, 155], crm: [120, 228] };
      const compact = enabled ? narrow.matches : innerWidth <= 850;
      const terminal = compact && enabled ? [120, 228] : compact ? [12, 161] : terminals[group.dataset.stackGroup];
      const sx = chip.left - bounds.left + chip.width * terminal[0] / 240;
      const sy = chip.top - bounds.top + chip.height * terminal[1] / 240;
      let path;
      if (compact && !enabled) {
        path = `M ${sx} ${sy} H ${4 + i * 4} V ${y} H ${x}`;
      } else if (compact || group.dataset.stackGroup === 'crm') {
        path = `M ${sx} ${sy} V ${y} H ${x}`;
      } else {
        const side = x < cx ? -1 : 1, vertical = y < sy ? -1 : 1;
        const elbow = sx + (x - sx) * .52;
        const radius = Math.min(10, Math.abs(y - sy) / 2, Math.abs(x - elbow) / 2);
        path = `M ${sx} ${sy} H ${elbow - side * radius} Q ${elbow} ${sy} ${elbow} ${sy + vertical * radius} V ${y - vertical * radius} Q ${elbow} ${y} ${elbow + side * radius} ${y} H ${x}`;
      }
      [route.wire, route.active, route.companion].forEach(el => el.setAttribute('d', path));
      route.companion.setAttribute('transform', 'translate(0 4)');
      route.junction.setAttribute('cx', x); route.junction.setAttribute('cy', y);
      route.length = route.wire.getTotalLength();
      route.branches.forEach(branch => {
        let nx = branch.node.offsetWidth / 2, ny = 0, el = branch.node;
        while (el && el !== map) { nx += el.offsetLeft; ny += el.offsetTop; el = el.offsetParent; }
        const side = nx > x ? 1 : -1, railY = ny - 7;
        const d = `M ${x} ${y} V ${railY - 4} Q ${x} ${railY} ${x + side * 4} ${railY} H ${nx - side * 4} Q ${nx} ${railY} ${nx} ${railY + 4} V ${ny}`;
        [branch.wire, branch.active].forEach(el => el.setAttribute('d', d));
        branch.endpoint.setAttribute('cx', nx); branch.endpoint.setAttribute('cy', ny);
        branch.length = branch.wire.getTotalLength();
        const vx = nx - sx, vy = ny - sy, distance = Math.hypot(vx, vy) || 1;
        branch.dx = vx / distance * 16; branch.dy = vy / distance * 16;
      });
    });
  }
  function stroke(el, length, amount) {
    el.style.strokeDasharray = `${length} ${length}`;
    el.style.strokeDashoffset = String(length * (1 - amount));
    el.style.visibility = amount > 0 ? 'visible' : 'hidden';
  }
  function render(p, now = performance.now()) {
    const mobile = enabled && narrow.matches, states = [];
    const chipGrowth = enabled ? ease(mobile ? phase(p, .003, .012) : phase(p, .02, .1)) : 1;
    chipTraces.forEach(({ wire, flow, length }) => {
      stroke(wire, length, chipGrowth);
      // These highlight paths use a normalized pathLength of 100 in the SVG.
      stroke(flow, 100, chipGrowth);
      flow.style.opacity = String(chipGrowth * .3);
    });
    chipTerminals.forEach(el => {
      el.style.visibility = chipGrowth >= .99 ? 'visible' : 'hidden';
    });
    let anyComplete = false;
    routes.forEach((route, i) => {
      const local = mobile ? p * groups.length - i : p;
      const departure = mobile && i < groups.length - 1 ? 1 - ease(phase(local, .8, 1)) : 1;
      const trunk = enabled ? mobile ? ease(phase(local, .06, .28)) * departure
        : ease(phase(p, .1 + i * .025, .3 + i * .025)) : 1;
      [route.wire, route.active, route.companion].forEach(el => stroke(el, route.length, trunk));
      route.junction.style.opacity = String(trunk >= .99 ? departure : 0);
      const label = enabled ? mobile ? ease(phase(local, .25, .4)) * departure
        : ease(phase(p, .3 + i * .025, .42 + i * .025)) : 1;
      route.group.style.setProperty('--stack-label', label);
      route.group.style.pointerEvents = label > .9 ? '' : 'none';
      route.completion = 1;
      route.branches.forEach((branch, j) => {
        const start = mobile ? .27 + j * .023 : .35 + i * .045 + j * .012;
        const end = start + .12;
        const branchAmount = enabled ? ease(phase(local, start, end)) * departure : 1;
        const arrival = enabled ? ease(phase(local, end, end + .1)) * departure : 1;
        [branch.wire, branch.active].forEach(el => stroke(el, branch.length, branchAmount));
        branch.endpoint.style.opacity = String(branchAmount >= .99 ? departure : 0);
        branch.node.style.opacity = String(arrival);
        branch.node.style.transform = enabled ? `translate(${(-branch.dx * (1 - arrival)).toFixed(2)}px, ${(-branch.dy * (1 - arrival)).toFixed(2)}px) scale(${.92 + arrival * .08})` : '';
        route.completion = Math.min(route.completion, arrival);
      });
      const complete = route.completion > .99;
      anyComplete ||= complete;
      route.element.classList.toggle('stack-route-active', complete && (route.hover || focused === i));
      let pointProgress = trunk;
      const ambient = enabled && complete && visible && !document.hidden;
      const cycle = ((now / 1000 - i * .55) % 6 + 6) % 6;
      if (ambient) pointProgress = Math.min(cycle / 1.3, 1);
      const signalOn = enabled && ((trunk > 0 && trunk < .99) || (ambient && cycle < 1.3));
      if (signalOn && route.length) {
        const point = route.wire.getPointAtLength(route.length * pointProgress);
        route.signal.setAttribute('transform', `translate(${point.x} ${point.y})`);
      }
      route.signal.style.opacity = signalOn ? '.85' : '0';
      states.push(`${trunk.toFixed(2)}:${route.completion.toFixed(2)}`);
    });
    core.classList.toggle('stack-chip-live', enabled && visible && !document.hidden && anyComplete);
    stage.dataset.scVerifyState = `chip:${chipGrowth.toFixed(2)}|${states.join('|')}`;
    stage.dataset.scVerifyHold = String(enabled && (mobile ? p >= .92 : p >= .85));
    return anyComplete;
  }
  function stopRuntime() {
    runtime?.destroy(); runtime = null;
    cancelAnimationFrame(frame); frame = 0;
    core.classList.remove('stack-chip-live');
  }
  function sample() {
    if (!enabled) return;
    const rect = track.getBoundingClientRect();
    visible = rect.top < innerHeight && rect.bottom > stickyTop;
    target = clamp((stickyTop - rect.top) / Math.max(1, rect.height - stage.offsetHeight));
    if (!visible || document.hidden) { stopRuntime(); progress = target; render(progress); return; }
    if (!runtime) runtime = ScrollCraft.mount(section);
    schedule();
  }
  function animate(now) {
    frame = 0;
    if (!enabled || !visible || document.hidden) return;
    const elapsed = Math.min(64, now - (lastTime || now - 16)); lastTime = now;
    progress += (target - progress) * (1 - Math.exp(-elapsed / 65));
    if (Math.abs(target - progress) < .0002) progress = target;
    const ambient = render(progress, now);
    if (progress !== target || ambient) frame = requestAnimationFrame(animate);
  }
  function schedule() { if (enabled && visible && !document.hidden && !frame) frame = requestAnimationFrame(animate); }
  function configure() {
    resizeFrame = 0; stopRuntime();
    layoutWidth = innerWidth; layoutHeight = innerHeight;
    fallbackObserver?.disconnect();
    fallbackAnimations.splice(0).forEach(animation => animation.cancel());
    stickyTop = Math.ceil((document.querySelector('.navbar')?.getBoundingClientRect().height || 64) + 12);
    section.style.setProperty('--stack-sticky-top', `${stickyTop}px`);
    enabled = !!window.ScrollCraft && !motion.matches && innerHeight - stickyTop >= (narrow.matches ? 562 : 480);
    section.classList.toggle('stack-scroll-ready', enabled);
    section.classList.toggle('stack-mobile', enabled && narrow.matches);
    // Measure the real heading and three-row category, including loaded fonts.
    if (enabled && stage.scrollHeight > stage.clientHeight + 1) {
      enabled = false;
      section.classList.remove('stack-scroll-ready', 'stack-mobile');
    }
    track.removeAttribute('style');
    if (enabled) {
      track.setAttribute('data-sc-act', 'pin');
      track.setAttribute('data-sc-span', narrow.matches ? '5' : '3');
      // Match the unmodified runtime's ruler, including mobile large-viewport vh.
      track.style.height = narrow.matches ? '500vh' : '300vh';
    } else {
      track.removeAttribute('data-sc-act'); track.removeAttribute('data-sc-span');
    }
    layoutWires();
    if (enabled) {
      const rect = track.getBoundingClientRect();
      target = progress = clamp((stickyTop - rect.top) / Math.max(1, rect.height - stage.offsetHeight));
      render(progress); sample();
    } else {
      visible = false; render(1);
      if (!motion.matches && 'IntersectionObserver' in window) {
        fallbackObserver = new IntersectionObserver(entries => entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          fallbackObserver.unobserve(entry.target);
          const route = routes.find(route => route.group === entry.target);
          [route.wire, route.active, route.companion].forEach(el => {
            fallbackAnimations.push(el.animate([{ strokeDashoffset: route.length }, { strokeDashoffset: 0 }], { duration: 350, easing: 'ease-out' }));
          });
          route.branches.forEach((branch, i) => {
            fallbackAnimations.push(branch.node.animate([
              { opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }
            ], { duration: 400, delay: 100 + i * 35, easing: 'ease-out', fill: 'backwards' }));
          });
        }), { threshold: .08 });
        groups.forEach(group => fallbackObserver.observe(group));
      }
    }
  }
  function queueLayout() { if (!resizeFrame) resizeFrame = requestAnimationFrame(configure); }
  function resize() {
    // A phone toolbar changes innerHeight without changing its layout viewport.
    if (narrow.matches && innerWidth === layoutWidth && Math.abs(innerHeight - layoutHeight) <= 120) return;
    queueLayout();
  }
  window.addEventListener('scroll', sample, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('orientationchange', queueLayout);
  window.addEventListener('pagehide', stopRuntime);
  window.addEventListener('pageshow', sample);
  document.addEventListener('visibilitychange', sample);
  motion.addEventListener('change', queueLayout);
  document.fonts?.ready.then(queueLayout);
  if ('ResizeObserver' in window) {
    let previousWidth = 0;
    new ResizeObserver(([entry]) => {
      if (Math.abs(entry.contentRect.width - previousWidth) > 1) { previousWidth = entry.contentRect.width; queueLayout(); }
    }).observe(map);
  }
  configure();
})();
