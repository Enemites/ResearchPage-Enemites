function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function revealElementsImmediately(): void {
  document.querySelectorAll<HTMLElement>('.animate-on-scroll').forEach((element) => {
    element.classList.add('visible');
  });

  document.querySelectorAll<HTMLElement>('[data-width]').forEach((el) => {
    const val = Number.parseFloat(el.getAttribute('data-width') ?? '0');
    if (Number.isFinite(val)) {
      el.style.transform = `scaleX(${Math.max(0, Math.min(1, val / 100))})`;
    }
  });

  document.querySelectorAll<HTMLElement>('[data-height]').forEach((el) => {
    const val = Number.parseFloat(el.getAttribute('data-height') ?? '0');
    if (Number.isFinite(val)) {
      el.style.transform = `scaleY(${Math.max(0, Math.min(1, val / 100))})`;
    }
  });
}

function revealElement(target: HTMLElement): void {
  if (target.classList.contains('visible')) return;
  target.classList.add('visible');

  target.querySelectorAll<HTMLElement>('[data-width]').forEach((bar) => {
    const val = Number.parseFloat(bar.getAttribute('data-width') ?? '0');
    if (!Number.isFinite(val)) return;
    window.setTimeout(() => {
      bar.style.transform = `scaleX(${Math.max(0, Math.min(1, val / 100))})`;
    }, 160);
  });

  target.querySelectorAll<HTMLElement>('[data-height]').forEach((bar, idx) => {
    const val = Number.parseFloat(bar.getAttribute('data-height') ?? '0');
    if (!Number.isFinite(val)) return;
    window.setTimeout(() => {
      bar.style.transform = `scaleY(${Math.max(0, Math.min(1, val / 100))})`;
    }, 140 + idx * 55);
  });
}

function revealPassedElements(): void {
  document.querySelectorAll<HTMLElement>('.animate-on-scroll:not(.visible)').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      revealElement(el);
    }
  });
}

function initScrollAnimations(): void {
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    revealElementsImmediately();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target as HTMLElement;
        revealElement(target);
        observer.unobserve(target);
      });
      revealPassedElements();
    },
    {
      threshold: 0.08,
      rootMargin: '0px 0px -24px 0px',
    }
  );

  document.querySelectorAll<HTMLElement>('.animate-on-scroll').forEach((element) => {
    observer.observe(element);
  });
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
  if (!nav) return 88;
  return nav.getBoundingClientRect().height + 18;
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

function formatCounterValue(
  value: number,
  prefix: string,
  decimals: number,
  suffix: string
): string {
  return `${prefix}${value.toFixed(decimals)}${suffix}`;
}

function animateCounter(
  element: HTMLElement,
  target: number,
  prefix: string,
  decimals: number,
  suffix: string,
  duration = 1100
): void {
  const startTime = performance.now();

  function update(currentTime: number): void {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;

    element.textContent = formatCounterValue(current, prefix, decimals, suffix);

    if (progress < 1) {
      requestAnimationFrame(update);
      return;
    }

    element.textContent = formatCounterValue(target, prefix, decimals, suffix);
  }

  requestAnimationFrame(update);
}

function initCounterAnimations(): void {
  const statsSection = document.querySelector<HTMLElement>('.stats');
  if (!statsSection || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.querySelectorAll<HTMLElement>('[data-count-target]').forEach((counter) => {
          const target = Number.parseFloat(counter.getAttribute('data-count-target') ?? '');
          if (!Number.isFinite(target)) return;

          const prefix = counter.getAttribute('data-count-prefix') ?? '';
          const decimals = Number.parseInt(counter.getAttribute('data-count-decimals') ?? '0', 10);
          const suffix = counter.getAttribute('data-count-suffix') ?? '';
          animateCounter(counter, target, prefix, Number.isFinite(decimals) ? decimals : 0, suffix);
        });

        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.25 }
  );

  observer.observe(statsSection);
}

interface TocSection {
  link: HTMLAnchorElement;
  section: Element;
}

function initHomeNavSectionSync(): void {
  const navMap: Array<{ section: Element | null; link: Element | null }> = [
    { section: document.querySelector('#publications'), link: document.querySelector('#nav-publications') },
    { section: document.querySelector('#benchmarks'), link: document.querySelector('#nav-benchmarks') },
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

    valid.forEach(({ link }) => {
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
  initScrollAnimations();
  initNavScroll();
  initHomeNavSectionSync();
  initMobileMenu();
  initSmoothScroll();
  initScrollToHashOnLoad();
  initCounterAnimations();
  initTocActiveState();
  initPaperActions();
});
