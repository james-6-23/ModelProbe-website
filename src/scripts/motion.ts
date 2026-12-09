import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __mpPendingLangScroll?: {
      y: number;
      sectionId: string | null;
      offsetInSection: number;
      ts: number;
    };
    __mpRestoredScrollY?: number;
  }
}

let activeCleanup: (() => void) | null = null;

export function cleanupMotion() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

export function initMotion() {
  cleanupMotion();

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cleanups: Array<() => void> = [];

  // Consume restored scroll Y set synchronously inside astro:after-swap
  let restoredY: number | null = null;
  if (typeof window.__mpRestoredScrollY === 'number') {
    restoredY = window.__mpRestoredScrollY;
    delete window.__mpRestoredScrollY;
    delete window.__mpPendingLangScroll;
  }

  if (restoredY !== null) {
    window.scrollTo({ top: restoredY, behavior: 'instant' });
  }

  // 1. Butter-smooth Lenis inertial scrolling synced to GSAP ticker
  let lenis: Lenis | null = null;
  if (!prefersReduced) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    if (restoredY !== null) {
      lenis.scrollTo(restoredY, { immediate: true, force: true });
    }

    lenis.on('scroll', ScrollTrigger.update);
    const onTick = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    cleanups.push(() => {
      gsap.ticker.remove(onTick);
      lenis?.destroy();
      lenis = null;
    });

    // Anchor links scroll smoothly via Lenis
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
      const onClick = (e: MouseEvent) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector<HTMLElement>(href);
        if (!target || !lenis) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -72, duration: 1.2 });
      };
      anchor.addEventListener('click', onClick);
      cleanups.push(() => anchor.removeEventListener('click', onClick));
    });
  }

  // 2. Monochrome specular rim tracking on .instrument-panel (single rAF loop)
  const panels = Array.from(document.querySelectorAll<HTMLElement>('.instrument-panel'));
  let mouseX = -999;
  let mouseY = -999;
  let rafQueued = false;

  const updateRims = () => {
    rafQueued = false;
    for (const panel of panels) {
      const rect = panel.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) continue;
      panel.style.setProperty('--mouse-x', `${mouseX - rect.left}px`);
      panel.style.setProperty('--mouse-y', `${mouseY - rect.top}px`);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!rafQueued) {
      rafQueued = true;
      requestAnimationFrame(updateRims);
    }
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  cleanups.push(() => window.removeEventListener('pointermove', onPointerMove));

  // 3. Weighted magnetic pull on [data-magnetic] CTAs
  if (!prefersReduced) {
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.16);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.2);
      };
      const onLeave = () => {
        xTo(0);
        yTo(0);
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      });
    });
  }

  // 4. Navbar subtle glass density transition on scroll (dual theme)
  const nav = document.getElementById('site-navbar');
  if (nav) {
    const syncNav = () => {
      if (window.scrollY > 24) {
        nav.classList.add(
          'bg-[#f5f6f8]/82',
          'dark:bg-[#050507]/80',
          'border-black/[0.07]',
          'dark:border-white/[0.08]',
          'backdrop-blur-2xl',
        );
        nav.classList.remove('border-transparent', 'bg-transparent');
      } else {
        nav.classList.remove(
          'bg-[#f5f6f8]/82',
          'dark:bg-[#050507]/80',
          'border-black/[0.07]',
          'dark:border-white/[0.08]',
          'backdrop-blur-2xl',
        );
        nav.classList.add('border-transparent', 'bg-transparent');
      }
    };
    window.addEventListener('scroll', syncNav, { passive: true });
    syncNav();
    cleanups.push(() => window.removeEventListener('scroll', syncNav));
  }

  // 5. 3D mouse-parallax float on Download App Icon
  const tiltIcon = document.getElementById('download-icon-tilt');
  if (tiltIcon && !prefersReduced) {
    const rx = gsap.quickTo(tiltIcon, 'rotateX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(tiltIcon, 'rotateY', { duration: 0.6, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      const r = tiltIcon.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      rx(-ny * 18);
      ry(nx * 18);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
    };
    tiltIcon.addEventListener('pointermove', onMove);
    tiltIcon.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      tiltIcon.removeEventListener('pointermove', onMove);
      tiltIcon.removeEventListener('pointerleave', onLeave);
    });
  }

  // 6. Choreographed GSAP ScrollTrigger Animations
  const skipTopEntrance = restoredY !== null;
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    if (!skipTopEntrance) {
      const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      heroTl
        .from('[data-hero-fade]', {
          y: 16,
          opacity: 0,
          duration: 0.85,
          stagger: 0.06,
        })
        .from(
          '[data-hero-line]',
          {
            yPercent: 110,
            rotateZ: 1.2,
            duration: 1.05,
            stagger: 0.1,
          },
          '-=0.65',
        )
        .from(
          '[data-workbench-shell]',
          {
            y: 64,
            opacity: 0,
            rotateX: 10,
            scale: 0.94,
            transformOrigin: '50% 0%',
            duration: 1.3,
            ease: 'power4.out',
          },
          '-=0.72',
        );
    }

    // Scroll-scrubbed 3D flattening of the macOS Hardware Stage
    const workbench = document.querySelector<HTMLElement>('[data-workbench-shell]');
    const sheen = document.querySelector<HTMLElement>('[data-workbench-sheen]');
    if (workbench) {
      gsap.fromTo(
        workbench,
        { rotateX: 8, scale: 0.965 },
        {
          rotateX: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: workbench,
            start: 'top 86%',
            end: 'top 22%',
            scrub: 0.7,
          },
        },
      );
    }
    if (sheen && workbench) {
      gsap.fromTo(
        sheen,
        { xPercent: -80, opacity: 0 },
        {
          xPercent: 120,
          opacity: 0.18,
          ease: 'none',
          scrollTrigger: {
            trigger: workbench,
            start: 'top 88%',
            end: 'bottom 25%',
            scrub: 0.9,
          },
        },
      );
    }

    // Pipeline Scroll-Linked Morphing Instrument
    const stageCards = Array.from(document.querySelectorAll<HTMLElement>('[data-stage-trigger]'));
    const visualPanes = Array.from(document.querySelectorAll<HTMLElement>('[data-stage-visual]'));
    const stageTimeLabel = document.getElementById('stage-hud-time');
    const stageProgressBar = document.getElementById('stage-hud-progress');

    const stageTimestamps = ['T+00.05s', 'T+00.24s', 'T+01.40s', 'T+02.80s'];

    const activateStage = (activeIdx: number) => {
      stageCards.forEach((card, i) => {
        const bar = card.querySelector('[data-stage-bar]');
        if (i === activeIdx) {
          card.classList.add('opacity-100');
          card.classList.remove('opacity-35');
          bar?.classList.add('scale-y-100', 'bg-[#090a0d]', 'dark:bg-white');
          bar?.classList.remove('scale-y-0', 'bg-black/15', 'dark:bg-white/20');
        } else {
          card.classList.remove('opacity-100');
          card.classList.add('opacity-35');
          bar?.classList.remove('scale-y-100', 'bg-[#090a0d]', 'dark:bg-white');
          bar?.classList.add('scale-y-0', 'bg-black/15', 'dark:bg-white/20');
        }
      });

      visualPanes.forEach((pane, i) => {
        if (i === activeIdx) {
          pane.classList.remove('pointer-events-none', 'opacity-0', 'translate-y-4', 'scale-[0.98]');
          pane.classList.add('opacity-100', 'translate-y-0', 'scale-100');
        } else {
          pane.classList.add('pointer-events-none', 'opacity-0', 'translate-y-4', 'scale-[0.98]');
          pane.classList.remove('opacity-100', 'translate-y-0', 'scale-100');
        }
      });

      if (stageTimeLabel) {
        stageTimeLabel.textContent = stageTimestamps[activeIdx] || 'T+00.05s';
      }
      if (stageProgressBar) {
        stageProgressBar.style.width = `${((activeIdx + 1) / Math.max(stageCards.length, 1)) * 100}%`;
      }
    };

    if (stageCards.length) {
      activateStage(0);
      stageCards.forEach((card, idx) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 56%',
          end: 'bottom 44%',
          onEnter: () => activateStage(idx),
          onEnterBack: () => activateStage(idx),
        });
        card.addEventListener('click', () => activateStage(idx));
      });
    }

    // Subtle editorial scroll reveals for sections
    document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
      const items = group.querySelectorAll<HTMLElement>('[data-reveal-item]');
      if (!items.length) return;
      if (restoredY !== null && group.getBoundingClientRect().top < window.innerHeight * 0.95) {
        return;
      }
      gsap.fromTo(
        items,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 84%',
            once: true,
          },
        },
      );
    });

    if (restoredY !== null) {
      ScrollTrigger.refresh();
    }
  });

  cleanups.push(() => {
    mm.revert();
    ScrollTrigger.getAll().forEach((st) => st.kill());
  });

  activeCleanup = () => {
    for (const fn of cleanups) {
      try {
        fn();
      } catch {
        // ignore
      }
    }
  };
}
