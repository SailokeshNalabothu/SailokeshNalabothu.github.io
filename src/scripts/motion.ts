import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { MOTION } from '../constants/motion';
import { getCurrentTheme, toggleThemeWithTransition } from '../utils/theme';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;
let mm: gsap.MatchMedia | null = null;
let cleanupFns: Array<() => void> = [];
let activeTimers: number[] = [];

function showToast(message: string) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  region.textContent = message;
  region.setAttribute('data-visible', 'true');
  const t = window.setTimeout(() => {
    region.removeAttribute('data-visible');
  }, 2400);
  activeTimers.push(t);
}

function scrambleText(
  el: HTMLElement,
  targetText: string,
  durationMs: number,
  onComplete?: () => void
) {
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#';
  const start = performance.now();

  function frame(now: number) {
    const progress = Math.min((now - start) / durationMs, 1);
    const revealedCount = Math.floor(progress * targetText.length);
    let out = '';
    for (let i = 0; i < targetText.length; i++) {
      const ch = targetText[i];
      if (ch === ' ' || ch === '.' || ch === '@') {
        out += ch;
      } else if (i < revealedCount) {
        out += ch;
      } else {
        out += glyphs[Math.floor(Math.random() * glyphs.length)];
      }
    }
    el.textContent = out;
    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      el.textContent = targetText;
      onComplete?.();
    }
  }
  requestAnimationFrame(frame);
}

function setupRuntimeControls() {
  // Theme toggle (Moment F: 700ms View Transitions circle reveal)
  const themeBtns = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
  const syncThemeLabels = () => {
    const mode = getCurrentTheme();
    themeBtns.forEach((btn) => {
      const label = btn.querySelector('[data-theme-label]');
      if (label) label.textContent = mode === 'dark' ? 'Light' : 'Dark';
      btn.setAttribute('aria-label', `Switch to ${mode === 'dark' ? 'light' : 'dark'} theme`);
    });
  };
  syncThemeLabels();

  themeBtns.forEach((btn) => {
    const onClick = () => {
      toggleThemeWithTransition(btn);
      syncThemeLabels();
    };
    btn.addEventListener('click', onClick);
    cleanupFns.push(() => btn.removeEventListener('click', onClick));
  });

  const onThemeEvent = () => syncThemeLabels();
  window.addEventListener('sl:theme-change', onThemeEvent);
  cleanupFns.push(() => window.removeEventListener('sl:theme-change', onThemeEvent));

  // Mobile navigation drawer
  const menuBtn = document.getElementById('mobile-nav-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  if (menuBtn && mobileDrawer) {
    const onToggle = () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.classList.toggle('hidden', expanded);
    };
    menuBtn.addEventListener('click', onToggle);
    cleanupFns.push(() => menuBtn.removeEventListener('click', onToggle));

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      const close = () => {
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.classList.add('hidden');
      };
      link.addEventListener('click', close);
      cleanupFns.push(() => link.removeEventListener('click', close));
    });
  }

  // Click-to-copy email with 1200ms scramble -> "Copied" -> restore + aria-live toast
  const handleCopyEmail = async (email: string, btn?: HTMLButtonElement | null) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Clipboard API may fail on non-HTTPS; toast still informs user
    }
    showToast(`Copied ${email} to clipboard`);

    const labelEl = btn?.querySelector<HTMLElement>('[data-copy-label]');
    if (labelEl) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        labelEl.textContent = 'Copied';
        const t = window.setTimeout(() => {
          labelEl.textContent = email;
        }, 1200);
        activeTimers.push(t);
      } else {
        scrambleText(labelEl, 'Copied', 220, () => {
          const t = window.setTimeout(() => {
            scrambleText(labelEl, email, 240);
          }, 960);
          activeTimers.push(t);
        });
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((btn) => {
    const onClick = () => {
      const email = btn.getAttribute('data-copy-email') || '';
      if (email) handleCopyEmail(email, btn);
    };
    btn.addEventListener('click', onClick);
    cleanupFns.push(() => btn.removeEventListener('click', onClick));
  });

  // Demo videos play only while >= 60% in view
  const videos = document.querySelectorAll<HTMLVideoElement>('video[data-demo-video]');
  if (videos.length > 0 && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target as HTMLVideoElement;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        });
      },
      { threshold: [0, 0.6, 1] }
    );
    videos.forEach((v) => io.observe(v));
    cleanupFns.push(() => io.disconnect());
  }
}

function setupMotionSystem() {
  mm = gsap.matchMedia();

  // Reduced motion: opacity fades <= 200ms only, no scrub/pin/parallax/scramble/typing
  mm.add('(prefers-reduced-motion: reduce)', () => {
    document.documentElement.classList.remove('js');
    gsap.fromTo(
      'main',
      { opacity: 0.7 },
      { opacity: 1, duration: MOTION.durMicro, ease: MOTION.easeOut }
    );
  });

  // Full motion system
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 1. Lenis + GSAP ticker sync
    activeLenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    activeLenis.on('scroll', ScrollTrigger.update);
    tickerCallback = (time: number) => activeLenis?.raf(time * 1000);
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    // Anchor navigation smooth scroll via Lenis
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]').forEach((anchor) => {
      const onClick = (e: MouseEvent) => {
        const href = anchor.getAttribute('href') || '';
        const hash = href.startsWith('/#') ? href.slice(1) : href;
        if (hash.startsWith('#') && hash.length > 1) {
          const target = document.querySelector<HTMLElement>(hash);
          if (target && activeLenis) {
            e.preventDefault();
            activeLenis.scrollTo(target, { offset: -68 });
          }
        }
      };
      anchor.addEventListener('click', onClick);
      cleanupFns.push(() => anchor.removeEventListener('click', onClick));
    });

    // Moment J: Top scroll-progress line (scaleX only)
    const progressEl = document.getElementById('scroll-progress');
    if (progressEl) {
      gsap.to(progressEl, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
    }

    // Moment A: Hero Load Sequence (~1.8s first visit per session, 300ms fade repeat)
    const isHeroPage = Boolean(document.getElementById('hero'));
    if (isHeroPage) {
      let playedBefore = false;
      try {
        playedBefore = sessionStorage.getItem('sl-hero-played') === '1';
      } catch {
        playedBefore = false;
      }

      if (playedBefore) {
        // 300ms subtle fade-in on repeat visit within session
        gsap.set('[data-hero-name-word], [data-hero-word], [data-hero-line], [data-hero-fade]', {
          y: 0,
          yPercent: 0,
        });
        gsap.set('[data-hero-hairline]', { scaleX: 1 });
        gsap.fromTo(
          '[data-hero-fade], [data-hero-name-word], [data-hero-word], [data-hero-line]',
          { opacity: 0 },
          { opacity: 1, duration: 0.3, ease: MOTION.easeOut, clearProps: 'transform,opacity' }
        );
      } else {
        try {
          sessionStorage.setItem('sl-hero-played', '1');
        } catch {
          // Ignore storage error
        }

        const tl = gsap.timeline();
        // 0.0s: nav & availability chip fade in
        tl.to(
          '[data-hero-fade]',
          { opacity: 1, duration: MOTION.durReveal, ease: MOTION.easeOut },
          0
        );
        // 0.08s: name words ("Sai" "Lokesh" "Nalabothu") rise sequentially through overflow masks
        tl.to(
          '[data-hero-name-word]',
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.085,
            ease: MOTION.easeOut,
            clearProps: 'transform',
          },
          0.08
        );
        // 0.28s: headline words rise smoothly through overflow masks
        tl.to(
          '[data-hero-word]',
          {
            yPercent: 0,
            opacity: 1,
            duration: MOTION.durHero,
            stagger: 0.065,
            ease: MOTION.easeOut,
            clearProps: 'transform',
          },
          0.28
        );
        // 0.65s: "secure" scrambles for 600ms then locks into accent color
        const scrambleEl = document.querySelector<HTMLElement>('[data-hero-scramble]');
        if (scrambleEl) {
          const targetWord = scrambleEl.getAttribute('data-hero-scramble') || 'secure';
          tl.call(
            () => {
              scrambleEl.style.color = 'var(--text)';
              scrambleText(scrambleEl, targetWord, 600, () => {
                scrambleEl.style.color = 'var(--accent-text)';
              });
            },
            undefined,
            0.65
          );
        }
        // 0.95s: bottom hairline draws scaleX 0 -> 1 (800ms)
        tl.to(
          '[data-hero-hairline]',
          { scaleX: 1, duration: 0.8, ease: MOTION.easeOut },
          0.95
        );
      }
    } else {
      // Case study pages: reveal nav immediately
      gsap.set('[data-hero-fade]', { opacity: 1 });
    }

    // Moment B: Section headings (start "top 80%", once)
    document.querySelectorAll<HTMLElement>('section[id]:not(#hero)').forEach((sec) => {
      const numeral = sec.querySelector<HTMLElement>('[data-numeral]');
      const heading = sec.querySelector<HTMLElement>('[data-heading-line]');
      const hairline = sec.querySelector<HTMLElement>('[data-hairline-draw]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sec,
          start: 'top 80%',
          once: true,
        },
      });

      if (numeral) {
        tl.to(numeral, { yPercent: 0, opacity: 1, duration: MOTION.durReveal, ease: MOTION.easeOut }, 0);
      }
      if (heading) {
        tl.to(heading, { yPercent: 0, opacity: 1, duration: MOTION.durReveal, ease: MOTION.easeOut }, 0.06);
      }
      if (hairline) {
        tl.to(hairline, { scaleX: 1, duration: 0.7, ease: MOTION.easeOut }, 0.12);
      }
    });

    // Contact items staggered scroll entrance
    const contactItems = gsap.utils.toArray<HTMLElement>('[data-contact-item]');
    if (contactItems.length > 0) {
      gsap.to(contactItems, {
        opacity: 1,
        y: 0,
        duration: MOTION.durReveal,
        stagger: 0.065,
        ease: MOTION.easeOut,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '#contact',
          start: 'top 80%',
          once: true,
        },
      });
    }

    // Moment E: Photo clip-path inset(100% 0 0 0) -> inset(0) (1000ms) + image scale 1.06 -> 1 (1400ms)
    const clipWrap = document.querySelector<HTMLElement>('[data-clip-reveal]');
    if (clipWrap) {
      const img = clipWrap.querySelector<HTMLElement>('img');
      const photoTl = gsap.timeline({
        scrollTrigger: {
          trigger: clipWrap,
          start: 'top 80%',
          once: true,
        },
      });
      photoTl.to(
        clipWrap,
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.0, ease: MOTION.easeOut },
        0
      );
      if (img) {
        photoTl.to(
          img,
          { scale: 1, duration: 1.4, ease: MOTION.easeOut },
          0
        );
      }
    }

    // Desktop + fine-pointer only (sticky Work cards, photo parallax <=24px, magnetic CTAs, contextual cursor)
    mm?.add('(min-width: 1024px) and (pointer: fine)', () => {
      // Moment C: Sticky stacked cards scale 1 -> 0.94 & dim to 0.5 as next arrives
      const cards = gsap.utils.toArray<HTMLElement>('[data-work-card]');
      cards.forEach((card, i) => {
        const nextCard = cards[i + 1];
        if (!nextCard) return;
        gsap.to(card, {
          scale: 0.94,
          opacity: 0.5,
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top 78%',
            end: 'top 22%',
            scrub: true,
          },
        });
      });

      // Moment E: <= 24px scrubbed photo parallax
      const photoParallax = document.querySelector<HTMLElement>('[data-photo-parallax]');
      if (photoParallax) {
        gsap.fromTo(
          photoParallax,
          { y: -12 },
          {
            y: 12,
            ease: 'none',
            scrollTrigger: {
              trigger: photoParallax,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      // Moment H: Magnetic pull (max 8px, gsap.quickTo) on hero CTAs & Contact copy button only
      document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
        const qx = gsap.quickTo(btn, 'x', { duration: 0.25, ease: MOTION.easeOut });
        const qy = gsap.quickTo(btn, 'y', { duration: 0.25, ease: MOTION.easeOut });

        const onMove = (e: MouseEvent) => {
          const rect = btn.getBoundingClientRect();
          const rawX = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
          const rawY = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
          qx(Math.max(-8, Math.min(8, rawX)));
          qy(Math.max(-8, Math.min(8, rawY)));
        };
        const onLeave = () => {
          qx(0);
          qy(0);
        };
        btn.addEventListener('mousemove', onMove);
        btn.addEventListener('mouseleave', onLeave);
        cleanupFns.push(() => {
          btn.removeEventListener('mousemove', onMove);
          btn.removeEventListener('mouseleave', onLeave);
        });
      });

      // 3D interactive pointer tilt for Contact logo tiles & action plaques
      document.querySelectorAll<HTMLElement>('[data-tilt-3d]').forEach((card) => {
        gsap.set(card, { transformPerspective: 700, transformOrigin: 'center center' });
        const qRx = gsap.quickTo(card, 'rotateX', { duration: 0.28, ease: MOTION.easeOut });
        const qRy = gsap.quickTo(card, 'rotateY', { duration: 0.28, ease: MOTION.easeOut });

        const onMove = (e: MouseEvent) => {
          const rect = card.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          qRx(-ny * 12);
          qRy(nx * 12);
        };
        const onLeave = () => {
          qRx(0);
          qRy(0);
        };
        card.addEventListener('mousemove', onMove);
        card.addEventListener('mouseleave', onLeave);
        cleanupFns.push(() => {
          card.removeEventListener('mousemove', onMove);
          card.removeEventListener('mouseleave', onLeave);
        });
      });

      // Moment I: Contextual cursor over [data-cursor] ONLY (no idle dot)
      const cursor = document.getElementById('custom-cursor');
      const cursorLabel = document.getElementById('custom-cursor-label');
      if (cursor && cursorLabel) {
        const moveX = gsap.quickTo(cursor, 'x', { duration: 0.14, ease: MOTION.easeOut });
        const moveY = gsap.quickTo(cursor, 'y', { duration: 0.14, ease: MOTION.easeOut });

        const onMove = (e: MouseEvent) => {
          moveX(e.clientX);
          moveY(e.clientY);
        };
        const onDocLeave = () => {
          cursor.removeAttribute('data-active');
        };
        window.addEventListener('mousemove', onMove, { passive: true });
        document.addEventListener('mouseleave', onDocLeave);
        cleanupFns.push(() => {
          window.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseleave', onDocLeave);
        });

        document.querySelectorAll<HTMLElement>('[data-cursor]').forEach((el) => {
          const label = el.getAttribute('data-cursor') || '';
          const onEnter = () => {
            if (!label) return;
            cursorLabel.textContent = label;
            cursor.setAttribute('data-active', 'true');
          };
          const onLeave = () => {
            cursor.removeAttribute('data-active');
          };
          el.addEventListener('mouseenter', onEnter);
          el.addEventListener('mouseleave', onLeave);
          cleanupFns.push(() => {
            el.removeEventListener('mouseenter', onEnter);
            el.removeEventListener('mouseleave', onLeave);
          });
        });
      }
    });

    // Touch / narrow screens: simple normal flow fade-ups on Work cards (no pinning)
    mm?.add('(max-width: 1023px), (pointer: coarse)', () => {
      gsap.utils.toArray<HTMLElement>('[data-work-card]').forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: MOTION.durReveal,
            ease: MOTION.easeOut,
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              once: true,
            },
          }
        );
      });
    });

    // Refresh ScrollTrigger after self-hosted fonts resolve
    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
    });
  });
}

function teardown() {
  activeTimers.forEach((id) => {
    window.clearTimeout(id);
    window.clearInterval(id);
  });
  activeTimers = [];

  cleanupFns.forEach((fn) => fn());
  cleanupFns = [];

  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }

  ScrollTrigger.getAll().forEach((st) => st.kill());
  mm?.revert();
  mm = null;

  if (activeLenis) {
    activeLenis.destroy();
    activeLenis = null;
  }
}

function init() {
  teardown();
  setupRuntimeControls();
  setupMotionSystem();
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', teardown);
