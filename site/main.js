document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NAV_OFFSET = 72;

  /* ------------------------------------------------------------------------
     1. Lenis Smooth Scrolling (disabled for prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  let lenis = null;
  if (!prefersReducedMotion && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    const rafLoop = (time) => {
      lenis.raf(time);
      window.requestAnimationFrame(rafLoop);
    };
    window.requestAnimationFrame(rafLoop);
  }

  /* ------------------------------------------------------------------------
     2. Navbar Scroll State, Mobile Burger & 72px-Offset Anchor Gliding
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('siteHeader');
  const navBurger = document.getElementById('navBurger');
  const navMenu = document.getElementById('navMenu');
  const burgerOpenIcon = navBurger ? navBurger.querySelector('.burger-open') : null;
  const burgerCloseIcon = navBurger ? navBurger.querySelector('.burger-close') : null;

  const setBurgerState = (isOpen) => {
    if (!navBurger || !navMenu) return;
    navMenu.classList.toggle('is-open', isOpen);
    navBurger.setAttribute('aria-expanded', String(isOpen));
    if (burgerOpenIcon && burgerCloseIcon) {
      burgerOpenIcon.hidden = isOpen;
      burgerCloseIcon.hidden = !isOpen;
    }
  };

  if (navBurger && navMenu) {
    navBurger.addEventListener('click', () => {
      const nextOpen = !navMenu.classList.contains('is-open');
      setBurgerState(nextOpen);
    });

    document.addEventListener('click', (e) => {
      if (
        navMenu.classList.contains('is-open') &&
        !navMenu.contains(e.target) &&
        !navBurger.contains(e.target)
      ) {
        setBurgerState(false);
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      setBurgerState(false);

      if (lenis) {
        lenis.scrollTo(targetEl, { offset: -NAV_OFFSET });
      } else {
        const top = targetEl.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
        window.scrollTo({
          top,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. Throttled Scroll Progress Bar + Riding Pencil + Header Border
     ------------------------------------------------------------------------ */
  const progressLine = document.getElementById('scrollProgressLine');
  const scrollPencil = document.getElementById('scrollPencil');
  let scrollTicking = false;

  const updateScrollUI = () => {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 24);
    }

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (progressLine) {
      progressLine.style.transform = `scaleX(${progress})`;
    }
    if (scrollPencil) {
      const tipX = Math.max(0, Math.min(window.innerWidth - 28, progress * window.innerWidth - 13));
      scrollPencil.style.transform = `translate3d(${tipX}px, 0, 0)`;
      scrollPencil.classList.toggle('is-active', scrollY > 6);
    }
  };

  const requestScrollUpdate = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  };

  updateScrollUI();
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });

  /* ------------------------------------------------------------------------
     4. Hero Video: Plays ONCE, Reveals Right-Side Copy ~1s Before Ending
     ------------------------------------------------------------------------ */
  const heroVideo = document.getElementById('heroVideo');
  const heroOverlayCopy = document.getElementById('heroOverlayCopy');
  let heroCopyShown = false;

  const showHeroCopy = () => {
    if (heroCopyShown || !heroOverlayCopy) return;
    heroCopyShown = true;
    heroOverlayCopy.classList.add('is-visible');
  };

  if (heroVideo) {
    if (prefersReducedMotion) {
      heroVideo.pause();
      showHeroCopy();
    } else {
      heroVideo.addEventListener('timeupdate', () => {
        if (heroVideo.duration && heroVideo.duration - heroVideo.currentTime <= 1.1) {
          showHeroCopy();
        }
      });

      heroVideo.addEventListener('ended', () => {
        showHeroCopy();
      });

      heroVideo.addEventListener('error', () => {
        showHeroCopy();
      });

      const playAttempt = heroVideo.play();
      if (playAttempt !== undefined) {
        playAttempt.catch(() => {
          // If browser blocks autoplay, show copy promptly
          showHeroCopy();
        });
      }

      // Safety fallback in case video stalls or takes longer
      setTimeout(showHeroCopy, 9500);
    }
  } else {
    showHeroCopy();
  }

  /* ------------------------------------------------------------------------
     5. Pause any looping videos when off-screen
     ------------------------------------------------------------------------ */
  const loopingVideos = document.querySelectorAll('video[loop]');
  if ('IntersectionObserver' in window && loopingVideos.length > 0) {
    const videoObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (entry.isIntersecting && !prefersReducedMotion) {
            const p = vid.play();
            if (p !== undefined) p.catch(() => {});
          } else {
            vid.pause();
          }
        });
      },
      { threshold: 0.1 }
    );
    loopingVideos.forEach((v) => videoObs.observe(v));
  }

  /* ------------------------------------------------------------------------
     6. IntersectionObserver: Fade-Up Reveals, Squiggle Draw & About 2-Layer
     ------------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll('.reveal-up');
  const underlineTargets = document.querySelectorAll('[data-draw-underline]');
  const aboutIllustration = document.getElementById('aboutIllustration');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
    underlineTargets.forEach((el) => el.classList.add('is-drawn'));
    if (aboutIllustration) aboutIllustration.classList.add('is-entered');
  } else {
    const revealObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    revealTargets.forEach((el) => revealObs.observe(el));

    const drawObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-drawn');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    underlineTargets.forEach((el) => drawObs.observe(el));

    if (aboutIllustration) {
      const aboutObs = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              aboutIllustration.classList.add('is-entered');
              observer.unobserve(aboutIllustration);
            }
          });
        },
        { threshold: 0.25 }
      );
      aboutObs.observe(aboutIllustration);
    }
  }

  /* ------------------------------------------------------------------------
     7. Paper Plane Divider Flight Along Curvy Dashed SVG Path
     ------------------------------------------------------------------------ */
  const planeDividers = document.querySelectorAll('[data-plane-divider]');

  const positionPlaneAt = (divider, t) => {
    const svg = divider.querySelector('.plane-track-svg');
    const path = divider.querySelector('.plane-path');
    const plane = divider.querySelector('.paper-plane');
    if (!svg || !path || !plane) return;

    const totalLen = path.getTotalLength();
    const clampedT = Math.min(1, Math.max(0, t));
    const dist = clampedT * totalLen;
    const pt = path.getPointAtLength(dist);
    const nextPt = path.getPointAtLength(Math.min(totalLen, dist + 2));
    const prevPt = path.getPointAtLength(Math.max(0, dist - 2));

    const rect = divider.getBoundingClientRect();
    const scaleX = rect.width / 1200;
    const scaleY = rect.height / 100;

    const x = pt.x * scaleX - 18;
    const y = pt.y * scaleY - 18;
    const dx = (nextPt.x - prevPt.x) * scaleX;
    const dy = (nextPt.y - prevPt.y) * scaleY;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    plane.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angleDeg}deg)`;
  };

  if (planeDividers.length > 0) {
    planeDividers.forEach((d) => positionPlaneAt(d, prefersReducedMotion ? 0.65 : 0));

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      const planeObs = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const divider = entry.target;
            observer.unobserve(divider);

            const startTime = performance.now();
            const duration = 1600;
            const step = (now) => {
              const raw = Math.min(1, (now - startTime) / duration);
              const eased = 1 - Math.pow(1 - raw, 3);
              positionPlaneAt(divider, eased);
              if (raw < 1) {
                window.requestAnimationFrame(step);
              }
            };
            window.requestAnimationFrame(step);
          });
        },
        { threshold: 0.35 }
      );

      planeDividers.forEach((d) => planeObs.observe(d));
    }
  }

  /* ------------------------------------------------------------------------
     8. Polaroid Lightbox (Escape closes, scrolling pauses while open)
     ------------------------------------------------------------------------ */
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  let lastFocusedTrigger = null;

  const openLightbox = (src, caption, triggerEl) => {
    if (!lightboxModal || !lightboxImg || !lightboxCaption) return;
    lastFocusedTrigger = triggerEl || null;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Project preview';
    lightboxCaption.textContent = caption || '';
    lightboxModal.hidden = false;
    document.body.classList.add('lightbox-open');
    if (lenis) lenis.stop();
    if (lightboxClose) lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightboxModal || lightboxModal.hidden) return;
    lightboxModal.hidden = true;
    lightboxImg.src = '';
    document.body.classList.remove('lightbox-open');
    if (lenis) lenis.start();
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  };

  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(
        btn.getAttribute('data-lightbox-src'),
        btn.getAttribute('data-lightbox-caption'),
        btn
      );
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightboxModal && !lightboxModal.hidden) {
        closeLightbox();
      } else if (navMenu && navMenu.classList.contains('is-open')) {
        setBurgerState(false);
        if (navBurger) navBurger.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     9. Smart Email Links (mailto on phones, Gmail compose tab on desktop)
     ------------------------------------------------------------------------ */
  const updateSmartEmailLinks = () => {
    const isPhone =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;

    document.querySelectorAll('.js-smart-email').forEach((link) => {
      const email = link.getAttribute('data-email') || 'sahanaramalingam20@gmail.com';
      const subject = link.getAttribute('data-subject') || 'Portfolio Inquiry';

      if (isPhone) {
        link.href = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
        link.removeAttribute('target');
        link.removeAttribute('rel');
      } else {
        link.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
    });
  };

  updateSmartEmailLinks();
  window.addEventListener('resize', updateSmartEmailLinks, { passive: true });

  /* ------------------------------------------------------------------------
     10. Footer Year
     ------------------------------------------------------------------------ */
  const footerYear = document.getElementById('footerYear');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }
});
