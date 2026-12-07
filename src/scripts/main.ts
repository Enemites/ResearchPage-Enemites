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
    { section: document.querySelector('#publications'), link: document.querySelector('#nav-publications') },
    { section: document.querySelector('#results'), link: document.querySelector('#nav-results') },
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
  initMobileMenu();
  initSmoothScroll();
  initScrollToHashOnLoad();
  initTocActiveState();
  initPaperActions();
});
