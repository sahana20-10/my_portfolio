document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     0. Dark / White Theme Switcher
     ------------------------------------------------------------------------ */
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const moonIcon = themeToggleBtn ? themeToggleBtn.querySelector('.theme-icon-moon') : null;
  const sunIcon = themeToggleBtn ? themeToggleBtn.querySelector('.theme-icon-sun') : null;
  const rootEl = document.documentElement;
  const THEME_STORAGE_KEY = 'sahana-portfolio-theme';

  const applyTheme = (theme) => {
    const isDark = theme === 'dark';
    rootEl.setAttribute('data-theme', isDark ? 'dark' : 'light');

    if (moonIcon && sunIcon) {
      moonIcon.hidden = isDark;
      sunIcon.hidden = !isDark;
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Switch to white theme' : 'Switch to dark theme'
      );
    }
  };

  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
  } catch {
    applyTheme('light');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors in private browsing
      }
    });
  }

  /* ------------------------------------------------------------------------
     1. 3-Second Landing Splash Screen
     ------------------------------------------------------------------------ */
  const landingSplash = document.getElementById('landingSplash');
  const skipSplashBtn = document.getElementById('skipSplashBtn');
  const heroVideo = document.getElementById('heroVideo');

  const dismissSplash = () => {
    if (!landingSplash || landingSplash.classList.contains('is-hidden')) return;
    landingSplash.classList.add('is-hidden');
    document.body.classList.remove('is-splashing');

    if (heroVideo && !prefersReducedMotion) {
      try {
        heroVideo.currentTime = 0;
        const p = heroVideo.play();
        if (p !== undefined) p.catch(() => {});
      } catch {
        // Fallback handled below
      }
    }
  };

  if (landingSplash) {
    const splashTimer = setTimeout(dismissSplash, 3000);

    if (skipSplashBtn) {
      skipSplashBtn.addEventListener('click', () => {
        clearTimeout(splashTimer);
        dismissSplash();
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !landingSplash.classList.contains('is-hidden')) {
        clearTimeout(splashTimer);
        dismissSplash();
      }
    });
  } else {
    document.body.classList.remove('is-splashing');
  }

  /* ------------------------------------------------------------------------
     2. Hero Typewriter / Typed-Script Format Effect
     ------------------------------------------------------------------------ */
  const typewriterEl = document.getElementById('typewriterText');
  const phrases = [
    'Developing user-friendly web applications',
    'PHP • JavaScript • MySQL • Java',
    'B.Sc. Computer Science Graduate',
    'Responsive UI & REST API Integration'
  ];

  if (typewriterEl && !prefersReducedMotion) {
    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;

    const tickTypewriter = () => {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        typewriterEl.textContent = currentPhrase.slice(0, charIndex);
        if (charIndex <= 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(tickTypewriter, 350);
          return;
        }
        setTimeout(tickTypewriter, 32);
      } else {
        charIndex += 1;
        typewriterEl.textContent = currentPhrase.slice(0, charIndex);
        if (charIndex >= currentPhrase.length) {
          isDeleting = true;
          setTimeout(tickTypewriter, 1900);
          return;
        }
        setTimeout(tickTypewriter, 55);
      }
    };

    setTimeout(tickTypewriter, 3400);
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Toggle (Unique Bento/Close SVG Icon)
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');
  const navLinks = document.querySelectorAll('.nav-link');
  const menuOpenIcon = navToggle ? navToggle.querySelector('.menu-icon-open') : null;
  const menuCloseIcon = navToggle ? navToggle.querySelector('.menu-icon-close') : null;

  const setMenuIconState = (isOpen) => {
    if (menuOpenIcon && menuCloseIcon) {
      menuOpenIcon.hidden = isOpen;
      menuCloseIcon.hidden = !isOpen;
    }
  };

  const closeMenu = () => {
    if (!navToggle || !primaryNav) return;
    primaryNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    setMenuIconState(false);
  };

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      setMenuIconState(isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        primaryNav.classList.contains('is-open') &&
        !primaryNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Floating Back-to-Top Button
     ------------------------------------------------------------------------ */
  const floatingTopBtn = document.getElementById('floatingTopBtn');

  const updateFloatingTop = () => {
    if (!floatingTopBtn) return;
    const shouldShow = window.scrollY > 260;
    floatingTopBtn.classList.toggle('is-visible', shouldShow);
  };

  if (floatingTopBtn) {
    updateFloatingTop();
    window.addEventListener('scroll', updateFloatingTop, { passive: true });
    floatingTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Active Section Highlighting (Scroll-Spy)
     ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll('main section[id]');

  if ('IntersectionObserver' in window && sections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              const href = link.getAttribute('href');
              link.classList.toggle('active', href === `#${id}`);
            });
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0
      }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     6. Scroll Reveal Animations (with smooth staggered card transitions)
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    document.querySelectorAll('.skills-grid .reveal').forEach((card, idx) => {
      card.style.transitionDelay = `${(idx % 3) * 80}ms`;
    });
    document.querySelectorAll('.projects-grid .reveal').forEach((card, idx) => {
      card.style.transitionDelay = `${(idx % 2) * 80}ms`;
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -24px 0px'
      }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     7. Hero Video Fallback (no play/pause overlay button)
     ------------------------------------------------------------------------ */
  const videoStage = heroVideo ? heroVideo.closest('.video-stage') : null;

  const activateVideoFallback = () => {
    if (videoStage) {
      videoStage.classList.add('video-failed');
    }
  };

  if (heroVideo && videoStage) {
    const sourceEl = heroVideo.querySelector('source');

    heroVideo.addEventListener('error', activateVideoFallback);
    if (sourceEl) {
      sourceEl.addEventListener('error', activateVideoFallback);
    }

    if (prefersReducedMotion) {
      heroVideo.pause();
    } else {
      const playPromise = heroVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
  }

  /* ------------------------------------------------------------------------
     8. Copy Email Button
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const portfolioEmail = 'sahanaramalingam20@gmail.com';

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(portfolioEmail);
        copyEmailBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
        }, 2000);
      } catch {
        copyEmailBtn.textContent = 'Select email';
        setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
        }, 2000);
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. Contact Form (WhatsApp Message Composer)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  const whatsappNumber = '919361730744';

  const showFeedback = (message, type) => {
    if (!formFeedback) return;
    formFeedback.textContent = message;
    formFeedback.className = `form-feedback ${type === 'error' ? 'is-error' : 'is-info'}`;
    formFeedback.hidden = false;
  };

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const nameInput = document.getElementById('senderName');
      const emailInput = document.getElementById('senderEmail');
      const messageInput = document.getElementById('senderMessage');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';

      if (!name) {
        showFeedback('Please enter your name before sending on WhatsApp.', 'error');
        if (nameInput) nameInput.focus();
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        showFeedback('Please enter a valid email address.', 'error');
        if (emailInput) emailInput.focus();
        return;
      }

      if (!message) {
        showFeedback('Please enter a message.', 'error');
        if (messageInput) messageInput.focus();
        return;
      }

      const text = encodeURIComponent(
        `Hi Sahana,\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
      );

      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${text}`;
      showFeedback(
        'Opening WhatsApp with your message pre-filled...',
        'info'
      );

      const opened = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.href = whatsappUrl;
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Copyright Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('copyrightYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
