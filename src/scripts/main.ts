function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function initNavScroll(): void {
  const nav = document.querySelector<HTMLElement>('.nav');
  if (!nav || nav.classList.contains('scrolled') || !('IntersectionObserver' in window)) return;

  const sentinel = document.createElement('div');
  sentinel.className = 'nav-scroll-sentinel';
  sentinel.setAttribute('aria-hidden', 'true');
  document.body.prepend(sentinel);

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      nav.classList.toggle('scrolled', !entry.isIntersecting);
    },
    { threshold: 0 }
  );

  observer.observe(sentinel);
}

function initMobileMenu(): void {
  const hamburger = document.querySelector<HTMLButtonElement>('.nav__hamburger');
  const mobileMenu = document.querySelector<HTMLElement>('.nav__mobile-menu');
  if (!hamburger || !mobileMenu) return;

  const closeMenu = (): void => {
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  mobileMenu.querySelectorAll<HTMLAnchorElement>('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (event) => {
    if (!mobileMenu.classList.contains('open')) return;
    const target = event.target as Node | null;
    if (target && !mobileMenu.contains(target) && !hamburger.contains(target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
      hamburger.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && mobileMenu.classList.contains('open')) {
      closeMenu();
    }
  });
}

function getFixedNavScrollOffset(): number {
  const nav = document.querySelector<HTMLElement>('.nav');
  if (!nav) return 80;
  return nav.getBoundingClientRect().height + 16;
}

function scrollToAnchorTarget(target: Element, smooth: boolean): void {
  const offset = getFixedNavScrollOffset();
  const top = target.getBoundingClientRect().top + window.scrollY - offset;

  window.scrollTo({
    top: Math.max(0, top),
    behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto',
  });
}

function highlightReferenceTableRow(target: Element | null): void {
  if (!(target instanceof HTMLTableRowElement) || !target.matches('tr[id^="ref"]')) {
    return;
  }

  document.querySelectorAll<HTMLTableRowElement>('tr.paper-content__ref-target').forEach((row) => {
    row.classList.remove('paper-content__ref-target');
  });

  target.classList.add('paper-content__ref-target');
}

function initSmoothScroll(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href === '/#') return;

      if (href.startsWith('/#') && window.location.pathname !== '/' && window.location.pathname !== '/index.html') {
        return;
      }

      const hash = href.startsWith('/#') ? href.slice(1) : href;
      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      scrollToAnchorTarget(target, true);
      highlightReferenceTableRow(target);
      history.replaceState(null, '', hash);

      const mobileToc = anchor.closest<HTMLDetailsElement>('.paper-toc-mobile');
      if (mobileToc) {
        mobileToc.open = false;
      }
    });
  });
}

function initScrollToHashOnLoad(): void {
  const { hash } = location;
  if (!hash || hash === '#') return;

  const target = document.querySelector(hash);
  if (!target) return;

  requestAnimationFrame(() => {
    scrollToAnchorTarget(target, false);
    highlightReferenceTableRow(target);
  });
}

function initHomeNavSectionSync(): void {
  const navMap: Array<{ section: Element | null; link: Element | null }> = [
    { section: document.querySelector('#research'), link: document.querySelector('#nav-research') },
    { section: document.querySelector('#collective'), link: document.querySelector('#nav-collective') },
    { section: document.querySelector('#publications'), link: document.querySelector('#nav-publications') },
    { section: document.querySelector('#results'), link: document.querySelector('#nav-publications') },
    { section: document.querySelector('#methodology'), link: document.querySelector('#nav-methodology') },
  ];

  const valid = navMap.filter((item): item is { section: Element; link: Element } => Boolean(item.section && item.link));
  const realms = document.querySelector('#realms');
  if (valid.length === 0) return;

  let ticking = false;

  const updateActiveNav = (): void => {
    ticking = false;
    const thresholdY = getFixedNavScrollOffset() + 48;
    let active: Element | null = null;

    for (const { section, link } of valid) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= thresholdY && rect.bottom > thresholdY) {
        active = link;
      }
    }

    if (realms && realms.getBoundingClientRect().top <= thresholdY) {
      active = null;
    }

    const uniqueLinks = new Set(valid.map((item) => item.link));
    uniqueLinks.forEach((link) => {
      link.classList.toggle('nav__link--active', link === active);
    });
  };

  const requestSync = (): void => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateActiveNav);
  };

  window.addEventListener('scroll', requestSync, { passive: true });
  window.addEventListener('resize', requestSync, { passive: true });
  updateActiveNav();
}

function initEnemitesBrandCanvas(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#enemites-brand-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Exact 5 faceted polygons of the Enemites brand emblem (from src/icon.svg, viewBox 128x100)
  const emblemPolys: Array<{ pts: Array<[number, number]>; accent?: boolean }> = [
    { pts: [[59.23, 55.99], [24.69, 56.4], [6.0, 70.42], [42.36, 70.21]] },
    { pts: [[115.3, 31.41], [81.37, 31.61], [61.46, 47.26], [79.34, 47.46], [79.74, 48.07], [57.8, 92.36], [84.42, 76.31], [101.89, 45.43]], accent: true },
    { pts: [[12.91, 47.46], [46.83, 46.85], [48.46, 46.04], [66.74, 31.41], [35.66, 31.41], [33.83, 31.82], [31.39, 33.04]] },
    { pts: [[122.0, 7.64], [100.47, 7.85], [95.59, 12.52], [85.84, 22.88], [106.97, 22.88], [108.8, 22.47], [110.42, 21.25]], accent: true },
    { pts: [[23.47, 24.5], [32.41, 23.08], [71.01, 22.88], [90.11, 7.64], [47.44, 7.64], [45.41, 8.05], [41.75, 9.88]] },
  ];

  let width = 720;
  let height = 420;
  let rafId = 0;
  let isVisible = true;
  const reduced = prefersReducedMotion();

  const resize = (): void => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const renderFrame = (timeSec: number): void => {
    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.54;
    const cy = height * 0.51;
    const rows = 30;
    const cols = 64;
    const padX = width * 0.04;
    const spanX = width - padX * 2;
    const spanY = height * 0.72;
    const startY = (height - spanY) * 0.5;

    // 1. Subtle architectural perspective meridian arcs
    ctx.save();
    const orbitRadii = [height * 0.34, height * 0.43, height * 0.52];
    orbitRadii.forEach((rad, idx) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * 1.38, rad * 0.78, -0.22, 0, Math.PI * 2);
      ctx.strokeStyle =
        idx === 1 ? 'rgba(196, 96, 66, 0.24)' : `rgba(242, 239, 231, ${idx === 0 ? 0.1 : 0.06})`;
      ctx.lineWidth = idx === 1 ? 1.1 : 0.8;
      ctx.stroke();
    });
    ctx.restore();

    // 2. Sculptural ground-truth interference wave strata (SpaceXSI x enemites.com motif)
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1); // 0..1
      const yBase = startY + v * spanY;
      const distFromMid = Math.abs(v - 0.5) * 2; // 0 at center, 1 at edges
      const isTerraBand = Math.abs(v - 0.52) < 0.13;

      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        const x = padX + u * spanX;
        const dx = (x - cx) / (width * 0.34);
        const dy = (yBase - cy) / (height * 0.36);
        const r2 = dx * dx + dy * dy;

        // Smooth Gaussian ground-truth saddle converging around the brand emblem
        const envelope = Math.exp(-r2 * 0.92);
        const harmonic =
          Math.sin(u * Math.PI * 3.1 - v * 2.2 + timeSec * 0.45) * 12 +
          Math.cos((u - 0.5) * Math.PI * 2.0 + timeSec * 0.3) * 7;
        const lift = -envelope * 34 * Math.cos(r2 * 1.35 - timeSec * 0.35) + harmonic * (0.42 + envelope * 0.58);
        const y = yBase + lift * (1 - distFromMid * 0.45);

        if (c === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      if (isTerraBand) {
        const alpha = 0.22 + (1 - Math.abs(v - 0.52) / 0.13) * 0.44;
        const grad = ctx.createLinearGradient(padX, 0, width - padX, 0);
        grad.addColorStop(0, 'rgba(196, 96, 66, 0)');
        grad.addColorStop(0.14, `rgba(196, 96, 66, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.86, `rgba(196, 96, 66, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(196, 96, 66, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.15;
      } else {
        const alpha = 0.07 + (1 - distFromMid) * 0.16;
        const grad = ctx.createLinearGradient(padX, 0, width - padX, 0);
        grad.addColorStop(0, 'rgba(242, 239, 231, 0)');
        grad.addColorStop(0.14, `rgba(242, 239, 231, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.86, `rgba(242, 239, 231, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(242, 239, 231, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.85;
      }
      ctx.stroke();
    }

    // 3. Sculptural faceted Enemites brand emblem emerging cleanly at the convergence center
    const emblemScale = Math.min(width / 290, height / 185);
    const ex = cx - 64 * emblemScale;
    const ey = cy - 50 * emblemScale + Math.sin(timeSec * 0.55) * (reduced ? 0 : 2.5);

    ctx.save();
    ctx.translate(ex, ey);
    ctx.scale(emblemScale, emblemScale);

    // Subtle matte obsidian halo behind facets for razor-clean legibility
    emblemPolys.forEach(({ pts }) => {
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(24, 28, 25, 0.86)';
      ctx.stroke();
    });

    emblemPolys.forEach(({ pts, accent }) => {
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = accent ? '#C46042' : '#F2EFE7';
      ctx.fill();
    });
    ctx.restore();

    // 4. Three quiet precision reference nodes along the central orbit
    const nodeAngles = [0.42 + timeSec * 0.07, 2.35 + timeSec * 0.07, 4.45 + timeSec * 0.07];
    nodeAngles.forEach((ang, idx) => {
      const rx = height * 0.43 * 1.38;
      const ry = height * 0.43 * 0.78;
      const tilt = -0.22;
      const lx = Math.cos(ang) * rx;
      const ly = Math.sin(ang) * ry;
      const nx = cx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
      const ny = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);

      ctx.beginPath();
      ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#181C19';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(nx, ny, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = idx === 0 ? '#C46042' : '#F2EFE7';
      ctx.fill();
    });
  };

  resize();
  renderFrame(0.6);

  window.addEventListener(
    'resize',
    () => {
      resize();
      if (reduced) renderFrame(0.6);
    },
    { passive: true }
  );

  if (reduced) return;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
  }

  const startMs = performance.now();
  const loop = (now: number): void => {
    if (isVisible) {
      renderFrame((now - startMs) / 1000);
    }
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  window.addEventListener('pagehide', () => {
    if (rafId) cancelAnimationFrame(rafId);
  });
}

interface TocSection {
  link: HTMLAnchorElement;
  section: Element;
}

function initTocActiveState(): void {
  const tocLinks = document.querySelectorAll<HTMLAnchorElement>('.paper-toc .paper-toc__link');
  const progressFallback = document.querySelector<HTMLElement>('[data-reading-progress]');
  const supportsCssScrollProgress = CSS.supports('animation-timeline: scroll()');
  const sections: TocSection[] = [];

  tocLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (!href?.startsWith('#')) return;

    const section = document.querySelector(href);
    if (section) {
      sections.push({ link, section });
      link.addEventListener('click', () => {
        tocLinks.forEach((item) => item.classList.remove('active'));
        link.classList.add('active');
      });
    }
  });

  if (sections.length === 0 || !('IntersectionObserver' in window)) return;

  const syncClosestSection = (): void => {
    const thresholdY = 160;
    let activeIndex = 0;

    sections.forEach(({ section }, idx) => {
      if (section.getBoundingClientRect().top <= thresholdY) {
        activeIndex = idx;
      }
    });

    tocLinks.forEach((link) => link.classList.remove('active'));
    sections[activeIndex]?.link.classList.add('active');

    if (progressFallback && !supportsCssScrollProgress) {
      const pct = (activeIndex + 1) / sections.length;
      progressFallback.style.transform = `scaleX(${pct.toFixed(3)})`;
    }
  };

  const observer = new IntersectionObserver(
    () => {
      syncClosestSection();
    },
    {
      rootMargin: '-96px 0px -45% 0px',
      threshold: [0, 0.5, 1],
    }
  );

  sections.forEach(({ section }) => observer.observe(section));
  const bibtex = document.querySelector('.paper-bibtex');
  if (bibtex) observer.observe(bibtex);
}

function initPaperActions(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-print-paper]').forEach((button) => {
    button.addEventListener('click', () => {
      window.print();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-copy-bibtex]').forEach((button) => {
    button.addEventListener('click', async () => {
      const targetId = button.getAttribute('data-copy-bibtex');
      const source = targetId ? document.getElementById(targetId) : null;
      const text = source?.textContent?.trim();
      if (!text) return;

      const label = button.querySelector<HTMLElement>('[data-copy-label]') ?? button;
      const original = label.textContent ?? 'Copy BibTeX';

      try {
        await navigator.clipboard.writeText(text);
        label.textContent = 'Copied';
        button.classList.add('is-copied');
        window.setTimeout(() => {
          label.textContent = original;
          button.classList.remove('is-copied');
        }, 1800);
      } catch {
        label.textContent = 'Select below';
        window.setTimeout(() => {
          label.textContent = original;
        }, 1800);
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNavScroll();
  initHomeNavSectionSync();
  initEnemitesBrandCanvas();
  initMobileMenu();
  initSmoothScroll();
  initScrollToHashOnLoad();
  initTocActiveState();
  initPaperActions();
});
