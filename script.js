/* ═══════════════════════════════════════════════════════════════
   OBSIDIAN — Premium Grooming Atelier
   script.js
════════════════════════════════════════════════════════════════ */

'use strict';

/* ─── CUSTOM CURSOR ─────────────────────────────────────────── */
(function initCursor() {
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');

  if (!cursor || !follower) return;

  // Check if touch device — hide cursor if so
  if ('ontouchstart' in window) {
    cursor.style.display = 'none';
    follower.style.display = 'none';
    return;
  }

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;
  let animId;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Snap the dot
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Smooth follower via lerp
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;

    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';

    animId = requestAnimationFrame(animateFollower);
  }

  animateFollower();

  // Cursor states
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity   = '0';
    follower.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    cursor.style.opacity   = '1';
    follower.style.opacity = '1';
  });
})();


/* ─── NAVBAR ────────────────────────────────────────────────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  let lastScroll = 0;

  function onScroll() {
    const scrollY = window.scrollY;

    // Add scrolled class for styling
    if (scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = scrollY;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run on load
})();


/* ─── HAMBURGER / MOBILE MENU ───────────────────────────────── */
(function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobLinks   = document.querySelectorAll('.mob-link, .mob-cta');

  if (!hamburger || !mobileMenu) return;

  function toggleMenu() {
    const isOpen = mobileMenu.classList.contains('open');

    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');

    // Prevent body scroll when open
    document.body.style.overflow = isOpen ? '' : 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', toggleMenu);

  mobLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
})();


/* ─── SCROLL REVEAL ─────────────────────────────────────────── */
(function initScrollReveal() {
  const elements = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right'
  );

  if (!elements.length) return;

  // Staggered delays from data-delay attribute
  elements.forEach(el => {
    const delay = el.dataset.delay;
    if (delay) {
      el.style.transitionDelay = delay + 'ms';
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // Only animate once
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  elements.forEach(el => observer.observe(el));
})();


/* ─── SMOOTH SCROLL FOR NAV LINKS ───────────────────────────── */
(function initSmoothScroll() {
  const navH = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '76'
  );

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;

      e.preventDefault();

      const top = target.getBoundingClientRect().top + window.scrollY - navH;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ─── HERO PARALLAX ─────────────────────────────────────────── */
(function initParallax() {
  const heroContent = document.querySelector('.hero-content');
  const heroLines   = document.querySelectorAll('.hero-line');

  if (!heroContent) return;

  function onScroll() {
    const scrollY = window.scrollY;
    if (scrollY > window.innerHeight) return; // Only in viewport

    const y = scrollY * 0.3;
    heroContent.style.transform = `translateY(${y}px)`;
    heroContent.style.opacity = Math.max(0, 1 - scrollY / 600) + '';

    heroLines.forEach((line, i) => {
      const factor = (i + 1) * 0.08;
      line.style.transform = `translateY(${scrollY * factor}px)`;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();


/* ─── CONTACT FORM ──────────────────────────────────────────── */
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  const btn     = form ? form.querySelector('button[type="submit"]') : null;

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name  = form.querySelector('#name').value.trim();
    const email = form.querySelector('#email').value.trim();

    // Basic validation
    if (!name || !email) {
      shakeField(name  ? null : form.querySelector('#name'));
      shakeField(email ? null : form.querySelector('#email'));
      return;
    }

    if (!isValidEmail(email)) {
      shakeField(form.querySelector('#email'));
      return;
    }

    // Simulate submission
    btn.disabled = true;
    btn.querySelector('.btn-text').textContent = 'Sending…';

    setTimeout(() => {
      form.reset();
      btn.disabled = false;
      btn.querySelector('.btn-text').textContent = 'Send Message';

      if (success) {
        success.classList.add('visible');
        setTimeout(() => success.classList.remove('visible'), 6000);
      }
    }, 1400);
  });

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function shakeField(field) {
    if (!field) return;
    field.style.borderColor = '#c0392b';
    field.style.animation = 'none';

    // Force reflow
    field.offsetHeight;

    field.style.animation = 'shake 0.4s ease';

    setTimeout(() => {
      field.style.borderColor = '';
      field.style.animation = '';
    }, 1000);
  }
})();


/* ─── INJECT SHAKE KEYFRAMES ─────────────────────────────────── */
(function injectKeyframes() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-6px); }
      40%       { transform: translateX(6px); }
      60%       { transform: translateX(-4px); }
      80%       { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(style);
})();


/* ─── GALLERY HOVER TILT ─────────────────────────────────────── */
(function initGalleryTilt() {
  const items = document.querySelectorAll('.gallery-item');

  items.forEach(item => {
    item.addEventListener('mousemove', (e) => {
      const rect   = item.getBoundingClientRect();
      const x      = (e.clientX - rect.left) / rect.width  - 0.5;
      const y      = (e.clientY - rect.top)  / rect.height - 0.5;

      const inner = item.querySelector('.gal-inner');
      if (inner) {
        inner.style.transform = `scale(1.04) rotateY(${x * 3}deg) rotateX(${-y * 3}deg)`;
      }
    });

    item.addEventListener('mouseleave', () => {
      const inner = item.querySelector('.gal-inner');
      if (inner) {
        inner.style.transform = '';
        inner.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      }
    });
  });
})();


/* ─── CARD MAGNETIC EFFECT ───────────────────────────────────── */
(function initCardMagnet() {
  const cards = document.querySelectorAll('.service-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x    = ((e.clientX - rect.left) / rect.width  - 0.5) * 10;
      const y    = ((e.clientY - rect.top)  / rect.height - 0.5) * 10;

      card.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94), background var(--transition)';
    });
  });
})();


/* ─── ACTIVE NAV LINK ON SCROLL ──────────────────────────────── */
(function initActiveNavLink() {
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link');
  const navH      = 80;

  function updateActive() {
    const scrollY = window.scrollY + navH + 40;

    let current = '';

    sections.forEach(section => {
      if (scrollY >= section.offsetTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.style.color = '';
      const href = link.getAttribute('href');
      if (href === '#' + current) {
        link.style.color = 'var(--white)';
      }
    });
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();


/* ─── NUMBER COUNTER ANIMATION ───────────────────────────────── */
(function initCounters() {
  const statNums = document.querySelectorAll('.stat__num');
  if (!statNums.length) return;

  function animateNumber(el) {
    const text    = el.textContent;
    const suffix  = text.replace(/[0-9.]/g, '');
    const target  = parseFloat(text);
    const start   = 0;
    const duration = 1800;
    const startTime = performance.now();

    function update(now) {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      const current  = Math.round(start + (target - start) * eased);

      el.textContent = current + suffix;

      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateNumber(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statNums.forEach(el => observer.observe(el));
})();


/* ─── PAGE LOAD ANIMATION ────────────────────────────────────── */
(function initPageLoad() {
  // Ensure fonts are loaded before triggering hero animations
  document.fonts.ready.then(() => {
    const heroElements = document.querySelectorAll('.hero .reveal-up');

    heroElements.forEach((el, i) => {
      setTimeout(() => {
        el.classList.add('visible');
      }, 200 + i * 150);
    });
  });
})();


/* ─── MARQUEE PAUSE ON HOVER ─────────────────────────────────── */
(function initMarquee() {
  const track = document.querySelector('.marquee-track');
  if (!track) return;

  track.addEventListener('mouseenter', () => {
    track.style.animationPlayState = 'paused';
  });

  track.addEventListener('mouseleave', () => {
    track.style.animationPlayState = 'running';
  });
})();
