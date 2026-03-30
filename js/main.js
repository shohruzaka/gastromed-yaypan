/* ============================================================
   GASTROMED KLINIKASI — main.js
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  // ──────────────────────────────────────────────
  // 1. STICKY HEADER — add shadow class on scroll
  // ──────────────────────────────────────────────
  const header = document.getElementById('header');

  function onScroll() {
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    updateActiveNav();
  }

  window.addEventListener('scroll', onScroll, { passive: true });


  // ──────────────────────────────────────────────
  // 2. MOBILE MENU TOGGLE
  // ──────────────────────────────────────────────
  const menuBtn    = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen   = document.getElementById('icon-open');
  const iconClose  = document.getElementById('icon-close');

  if (menuBtn && mobileMenu) {
    // Override Tailwind's hidden class with our CSS animation approach
    mobileMenu.classList.remove('hidden');

    menuBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('open');

      if (isOpen) {
        mobileMenu.classList.remove('open');
        iconOpen.classList.remove('hidden');
        iconClose.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
      } else {
        mobileMenu.classList.add('open');
        iconOpen.classList.add('hidden');
        iconClose.classList.remove('hidden');
        menuBtn.setAttribute('aria-expanded', 'true');
      }
    });

    // Close menu when a link is clicked
    const mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        iconOpen.classList.remove('hidden');
        iconClose.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!header.contains(e.target)) {
        mobileMenu.classList.remove('open');
        iconOpen.classList.remove('hidden');
        iconClose.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }


  // ──────────────────────────────────────────────
  // 3. ACTIVE NAV LINK — scroll-based on index only
  //    Sub-pages use static `active` class in HTML
  // ──────────────────────────────────────────────
  const isIndexPage = document.body.dataset.page === 'index';
  const sections    = document.querySelectorAll('section[id]');
  const navLinks    = document.querySelectorAll('.nav-link');

  function updateActiveNav() {
    if (!isIndexPage) return; // preserve HTML-set active class on sub-pages
    const scrollY = window.scrollY + 120;

    let currentId = '';
    sections.forEach(section => {
      if (scrollY >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      // On index page nav hrefs now point to page files, so no hash matching needed
      // Just keep no active state on homepage (none of the 4 nav links = homepage)
    });
  }

  updateActiveNav();


  // ──────────────────────────────────────────────
  // 4. SMOOTH SCROLL for anchor links
  // ──────────────────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const headerH = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 8;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });


  // ──────────────────────────────────────────────
  // 5. INTERSECTION OBSERVER — fade-up animations
  // ──────────────────────────────────────────────
  const fadeElements    = document.querySelectorAll('.feature-card, .service-card, .analysis-card, .doctor-card');
  const sectionHeadings = document.querySelectorAll('section h2, section p.text-text-muted');

  // Add fade-up class to elements
  fadeElements.forEach(el => el.classList.add('fade-up'));

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.08,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  fadeElements.forEach(el => observer.observe(el));

  // Stagger grid containers
  document.querySelectorAll('#nega-biz .grid, #tahlillar .grid').forEach(grid => {
    grid.classList.add('stagger-children');

    const gridObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          gridObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });

    gridObserver.observe(grid);
  });


  // ──────────────────────────────────────────────
  // 6. HERO SECTION — parallax subtle effect
  // ──────────────────────────────────────────────
  const hero = document.getElementById('hero');
  if (hero) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      if (scrolled < window.innerHeight) {
        // Move decorative circles at different speeds
        const circles = hero.querySelectorAll('.rounded-full');
        circles.forEach((circle, i) => {
          const speed = 0.05 + i * 0.02;
          circle.style.transform = `translateY(${scrolled * speed}px)`;
        });
      }
    }, { passive: true });
  }


  // ──────────────────────────────────────────────
  // 7. PHONE NUMBER click tracking (analytics stub)
  // ──────────────────────────────────────────────
  document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
      // Stub: could fire gtag event here
      // gtag('event', 'click', { event_category: 'phone', event_label: link.href });
    });
  });


  // ──────────────────────────────────────────────
  // 8. WHATSAPP FLOAT — hide/show on scroll direction
  // ──────────────────────────────────────────────
  const waFloat  = document.querySelector('.whatsapp-float');
  let lastScroll = 0;
  let waHideTimeout;

  if (waFloat) {
    window.addEventListener('scroll', () => {
      const current = window.scrollY;

      // Always visible when near top
      if (current < 300) {
        waFloat.style.opacity = '1';
        waFloat.style.transform = 'scale(1)';
        lastScroll = current;
        return;
      }

      clearTimeout(waHideTimeout);

      if (current > lastScroll + 80) {
        // Scrolling down fast — slightly shrink
        waFloat.style.transform = 'scale(0.85)';
        waFloat.style.opacity = '0.75';
      } else if (current < lastScroll - 10) {
        // Scrolling up — restore
        waFloat.style.transform = 'scale(1)';
        waFloat.style.opacity = '1';
      }

      waHideTimeout = setTimeout(() => {
        waFloat.style.transform = 'scale(1)';
        waFloat.style.opacity = '1';
      }, 1200);

      lastScroll = current;
    }, { passive: true });
  }


  // ──────────────────────────────────────────────
  // 9. CURRENT YEAR in footer copyright (if present)
  // ──────────────────────────────────────────────
  // (Static 2025 is used in HTML; this is a future-proof backup)
  const yearEl = document.querySelector('.footer-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ──────────────────────────────────────────────
  // 10. CONTACT FORM — boglanish.html
  // ──────────────────────────────────────────────
  const contactForm = document.getElementById('contact-form');
  const formError   = document.getElementById('form-error');
  const formSuccess = document.getElementById('form-success');
  const submitBtn   = document.getElementById('submit-btn');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name  = contactForm.querySelector('#name').value.trim();
      const phone = contactForm.querySelector('#phone').value.trim();

      formError.classList.add('hidden');
      formSuccess.classList.add('hidden');

      if (!name) {
        formError.textContent = 'Iltimos, ismingizni kiriting.';
        formError.classList.remove('hidden');
        return;
      }
      if (!phone || phone.replace(/\D/g, '').length < 7) {
        formError.textContent = "Iltimos, to'g'ri telefon raqam kiriting.";
        formError.classList.remove('hidden');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>Yuborilmoqda...';

      // Simulate async send (replace with real API/Telegram bot)
      setTimeout(() => {
        contactForm.reset();
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg> Xabar yuborish`;
        formSuccess.classList.remove('hidden');
        setTimeout(() => formSuccess.classList.add('hidden'), 6000);
      }, 900);
    });
  }

  // ──────────────────────────────────────────────
  // 11. Initial scroll call to set header state
  // ──────────────────────────────────────────────
  onScroll();

});
