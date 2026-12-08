import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initMotion() {
  // 1. Cursor-tracking radial spotlight on all .spotlight-card elements (single rAF loop)
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.spotlight-card'));
  let mouseX = -999;
  let mouseY = -999;
  let rafPending = false;

  const updateSpotlights = () => {
    rafPending = false;
    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      // Only update cards near viewport
      if (rect.bottom < -100 || rect.top > window.innerHeight + 100) continue;
      card.style.setProperty('--mouse-x', `${mouseX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${mouseY - rect.top}px`);
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateSpotlights);
      }
    },
    { passive: true },
  );

  // 2. Tactile magnetic pull on [data-magnetic] buttons
  const magnetics = document.querySelectorAll<HTMLElement>('[data-magnetic]');
  magnetics.forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      xTo(relX * 0.18);
      yTo(relY * 0.22);
    });

    el.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  });

  // 3. Scroll-aware navbar compaction
  const navBar = document.getElementById('site-navbar-pill');
  if (navBar) {
    const onScroll = () => {
      if (window.scrollY > 32) {
        navBar.classList.add('shadow-[0_20px_50px_rgba(0,0,0,0.85)]', 'border-sky-400/20');
      } else {
        navBar.classList.remove('shadow-[0_20px_50px_rgba(0,0,0,0.85)]', 'border-sky-400/20');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 4. GSAP MatchMedia animations (respects prefers-reduced-motion)
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Hero entrance choreography
    const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    heroTl
      .from('[data-hero-nav]', {
        y: -22,
        opacity: 0,
        duration: 0.85,
      })
      .from(
        '[data-hero-item]',
        {
          y: 28,
          opacity: 0,
          duration: 0.95,
          stagger: 0.08,
        },
        '-=0.55',
      )
      .from(
        '[data-workbench-shell]',
        {
          y: 56,
          opacity: 0,
          rotateX: 11,
          scale: 0.955,
          transformOrigin: '50% 0%',
          duration: 1.25,
          ease: 'power4.out',
        },
        '-=0.65',
      );

    // Subtle 3D tilt-to-flat scrub on workbench as user scrolls into it
    const workbench = document.querySelector<HTMLElement>('[data-workbench-shell]');
    const sheen = document.querySelector<HTMLElement>('[data-workbench-sheen]');
    if (workbench) {
      gsap.fromTo(
        workbench,
        { rotateX: 7, scale: 0.985 },
        {
          rotateX: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: workbench,
            start: 'top 82%',
            end: 'top 24%',
            scrub: 0.6,
          },
        },
      );
    }
    if (sheen && workbench) {
      gsap.fromTo(
        sheen,
        { xPercent: -65, opacity: 0.05 },
        {
          xPercent: 85,
          opacity: 0.24,
          ease: 'none',
          scrollTrigger: {
            trigger: workbench,
            start: 'top 85%',
            end: 'bottom 30%',
            scrub: 0.8,
          },
        },
      );
    }

    // Pipeline vertical optical bus progress & stage activation
    const pipelineSection = document.querySelector<HTMLElement>('[data-pipeline-track]');
    const pipelineProgress = document.querySelector<HTMLElement>('[data-pipeline-progress]');
    if (pipelineSection && pipelineProgress) {
      gsap.fromTo(
        pipelineProgress,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: 'top center',
          ease: 'none',
          scrollTrigger: {
            trigger: pipelineSection,
            start: 'top 64%',
            end: 'bottom 58%',
            scrub: 0.35,
          },
        },
      );
    }

    document.querySelectorAll<HTMLElement>('[data-pipeline-step]').forEach((step) => {
      const dot = step.querySelector<HTMLElement>('[data-pipeline-dot]');
      gsap.from(step, {
        y: 36,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: step,
          start: 'top 82%',
          toggleActions: 'play none none reverse',
        },
      });

      if (dot) {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 66%',
          end: 'bottom 40%',
          onEnter: () => dot.classList.add('ring-4', 'ring-cyan-400/30', 'bg-cyan-300', 'scale-110'),
          onLeaveBack: () =>
            dot.classList.remove('ring-4', 'ring-cyan-400/30', 'bg-cyan-300', 'scale-110'),
        });
      }
    });

    // Section headers & Bento / CLI / Download staggered reveals
    document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
      const items = group.querySelectorAll<HTMLElement>('[data-reveal-item]');
      if (!items.length) return;
      gsap.from(items, {
        y: 32,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: group,
          start: 'top 82%',
          once: true,
        },
      });
    });
  });
}
