/* ============================================================
   A & G Engineering PLC — script.js
   Premium Industrial Website JavaScript
   ============================================================ */

'use strict';

/* ============================================================
   1. WELDING SPARKS CANVAS ANIMATION
   ============================================================ */
(function initSparks() {
  const canvas = document.getElementById('sparksCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H;
  let particles = [];
  let animFrame;

  const COLORS = [
    'rgba(255, 106, 0,',   // orange
    'rgba(255, 180, 0,',   // yellow-orange
    'rgba(0, 188, 212,',   // electric blue
    'rgba(255, 220, 100,', // bright spark
    'rgba(255, 255, 200,', // white-hot
  ];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Spark {
    constructor(x, y, burst) {
      this.reset(x, y, burst);
    }

    reset(x, y, burst) {
      this.x  = x  !== undefined ? x  : Math.random() * W;
      this.y  = y  !== undefined ? y  : Math.random() * H * 0.7;
      this.vx = (Math.random() - 0.5) * (burst ? 8 : 2.5);
      this.vy = (Math.random() - 1.2) * (burst ? 7 : 3.5);
      this.gravity  = 0.08 + Math.random() * 0.06;
      this.life     = 1;
      this.decay    = 0.012 + Math.random() * 0.022;
      this.size     = burst ? (1.5 + Math.random() * 3) : (0.5 + Math.random() * 1.5);
      this.colorIdx = Math.floor(Math.random() * COLORS.length);
      this.trail    = [];
      this.maxTrail = burst ? 6 : 3;
    }

    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > this.maxTrail) this.trail.shift();
      this.vy += this.gravity;
      this.x  += this.vx;
      this.y  += this.vy;
      this.life -= this.decay;
    }

    draw() {
      if (this.life <= 0) return;

      // Trail
      for (let i = 0; i < this.trail.length; i++) {
        const p = this.trail[i];
        const a = (i / this.trail.length) * this.life * 0.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, this.size * 0.6 * (i / this.trail.length), 0, Math.PI * 2);
        ctx.fillStyle = `${COLORS[this.colorIdx]}${a})`;
        ctx.fill();
      }

      // Core
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `${COLORS[this.colorIdx]}${this.life})`;
      ctx.fill();

      // Glow
      const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 4);
      grad.addColorStop(0, `${COLORS[this.colorIdx]}${this.life * 0.4})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    isDead() { return this.life <= 0 || this.y > H + 20; }
  }

  // Pre-fill with ambient sparks
  function initParticles() {
    particles = [];
    for (let i = 0; i < 60; i++) {
      particles.push(new Spark());
    }
  }

  // Continuous ambient emitters (random positions)
  let emitters = [];
  function createEmitters() {
    emitters = [
      { x: W * 0.1 + Math.random() * W * 0.8, y: H * 0.3 + Math.random() * H * 0.4, rate: 0.4 },
      { x: W * 0.1 + Math.random() * W * 0.8, y: H * 0.2 + Math.random() * H * 0.5, rate: 0.3 },
      { x: W * 0.1 + Math.random() * W * 0.8, y: H * 0.4 + Math.random() * H * 0.3, rate: 0.25 },
    ];
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);

    // Emit from ambient emitters
    emitters.forEach(em => {
      if (Math.random() < em.rate) {
        particles.push(new Spark(em.x + (Math.random()-0.5)*40, em.y));
      }
    });

    // Random ambient sparks occasionally
    if (Math.random() < 0.08) {
      const rx = Math.random() * W;
      const ry = Math.random() * H * 0.6;
      particles.push(new Spark(rx, ry));
    }

    particles = particles.filter(p => !p.isDead());
    particles.forEach(p => { p.update(); p.draw(); });

    // Keep a manageable count
    if (particles.length > 250) particles.splice(0, 20);

    animFrame = requestAnimationFrame(loop);
  }

  // Click burst
  document.addEventListener('click', e => {
    for (let i = 0; i < 30; i++) {
      particles.push(new Spark(e.clientX, e.clientY, true));
    }
  });

  // Init
  resize();
  initParticles();
  createEmitters();
  loop();

  window.addEventListener('resize', () => {
    resize();
    createEmitters();
  });
})();


/* ============================================================
   2. CUSTOM CURSOR GLOW
   ============================================================ */
(function initCursor() {
  const glow = document.getElementById('cursorGlow');
  if (!glow || window.matchMedia('(pointer: coarse)').matches) {
    if (glow) glow.style.display = 'none';
    return;
  }

  let mx = 0, my = 0, cx = 0, cy = 0;
  let raf;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    glow.style.opacity = '1';
  });

  function animate() {
    cx += (mx - cx) * 0.1;
    cy += (my - cy) * 0.1;
    glow.style.left = cx + 'px';
    glow.style.top  = cy + 'px';
    raf = requestAnimationFrame(animate);
  }
  animate();
})();


/* ============================================================
   3. NAVBAR — SCROLL & ACTIVE SECTION
   ============================================================ */
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    // Scrolled class for blur effect
    if (scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = scrollY;

    // Active section highlighting
    let current = '';
    sections.forEach(sec => {
      const top    = sec.offsetTop - 120;
      const bottom = top + sec.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        current = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.dataset.section === current) {
        link.classList.add('active');
      }
    });
  }, { passive: true });
})();


/* ============================================================
   4. HAMBURGER / MOBILE MENU
   ============================================================ */
(function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  function toggleMenu(force) {
    const isOpen = force !== undefined ? force : !hamburger.classList.contains('open');
    hamburger.classList.toggle('open', isOpen);
    mobileMenu.classList.toggle('open', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
  }

  hamburger.addEventListener('click', () => toggleMenu());

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });
})();


/* ============================================================
   5. SCROLL REVEAL ANIMATIONS
   ============================================================ */
(function initReveal() {
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => observer.observe(el));
})();


/* ============================================================
   6. ANIMATED NUMBER COUNTER (STATS)
   ============================================================ */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-num[data-target]');
  let triggered  = false;

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function runCounters() {
    const duration = 2200;
    const start    = performance.now();

    counters.forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      function update(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        el.textContent = Math.round(easeOut(progress) * target);
        if (progress < 1) requestAnimationFrame(update);
      }
      requestAnimationFrame(update);
    });
  }

  // Trigger when hero stats come into view
  const heroSection = document.querySelector('.hero-stats');
  if (!heroSection) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !triggered) {
        triggered = true;
        runCounters();
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  observer.observe(heroSection);
})();


/* ============================================================
   7. SMOOTH SCROLLING FOR NAV LINKS
   ============================================================ */
(function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');
  links.forEach(link => {
    link.addEventListener('click', e => {
      const target = link.getAttribute('href');
      if (target === '#') return;
      const el = document.querySelector(target);
      if (!el) return;
      e.preventDefault();
      const navH  = document.getElementById('navbar').offsetHeight;
      const top   = el.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ============================================================
   8. BACK TO TOP BUTTON
   ============================================================ */
(function initBackTop() {
  const btn = document.getElementById('backTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ============================================================
   9. CONTACT FORM VALIDATION & SUBMISSION
   ============================================================ */
(function initContactForm() {
  const form        = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name:    { el: document.getElementById('name'),    err: document.getElementById('nameError') },
    email:   { el: document.getElementById('email'),   err: document.getElementById('emailError') },
    service: { el: document.getElementById('service'), err: document.getElementById('serviceError') },
    message: { el: document.getElementById('message'), err: document.getElementById('messageError') },
  };

  const submitBtn  = document.getElementById('submitBtn');
  const btnText    = document.getElementById('btnText');
  const btnIcon    = document.getElementById('btnIcon');
  const formSuccess = document.getElementById('formSuccess');

  function clearError(field) {
    field.el.classList.remove('error');
    if (field.err) field.err.textContent = '';
  }

  function showError(field, msg) {
    field.el.classList.add('error');
    if (field.err) field.err.textContent = msg;
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  function validateAll() {
    let valid = true;

    // Name
    clearError(fields.name);
    if (!fields.name.el.value.trim()) {
      showError(fields.name, '// Full name is required');
      valid = false;
    } else if (fields.name.el.value.trim().length < 2) {
      showError(fields.name, '// Name must be at least 2 characters');
      valid = false;
    }

    // Email
    clearError(fields.email);
    if (!fields.email.el.value.trim()) {
      showError(fields.email, '// Email address is required');
      valid = false;
    } else if (!isValidEmail(fields.email.el.value.trim())) {
      showError(fields.email, '// Please enter a valid email address');
      valid = false;
    }

    // Service
    clearError(fields.service);
    if (!fields.service.el.value) {
      showError(fields.service, '// Please select a service');
      valid = false;
    }

    // Message
    clearError(fields.message);
    if (!fields.message.el.value.trim()) {
      showError(fields.message, '// Project details are required');
      valid = false;
    } else if (fields.message.el.value.trim().length < 20) {
      showError(fields.message, '// Please provide more detail (at least 20 characters)');
      valid = false;
    }

    return valid;
  }

  // Real-time clear error on input
  Object.values(fields).forEach(field => {
    field.el.addEventListener('input', () => clearError(field));
    field.el.addEventListener('change', () => clearError(field));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validateAll()) {
      // Shake animation on invalid submit
      submitBtn.style.animation = 'none';
      submitBtn.offsetHeight; // reflow
      submitBtn.style.animation = 'shake 0.4s ease';
      return;
    }

    // Simulate submission
    submitBtn.disabled = true;
    btnText.textContent = 'Sending...';
    btnIcon.className = 'fas fa-spinner fa-spin';

    setTimeout(() => {
      submitBtn.disabled = false;
      btnText.textContent = 'Send Inquiry';
      btnIcon.className   = 'fas fa-paper-plane';
      formSuccess.classList.add('show');
      form.reset();

      // Hide success after 6 seconds
      setTimeout(() => formSuccess.classList.remove('show'), 6000);

      // Burst sparks near form
      const rect = submitBtn.getBoundingClientRect();
      const cx   = rect.left + rect.width / 2;
      const cy   = rect.top;
      document.dispatchEvent(new MouseEvent('click', { clientX: cx, clientY: cy }));
    }, 1800);
  });
})();


/* ============================================================
   10. SERVICE CARD 3D TILT EFFECT
   ============================================================ */
(function initTilt() {
  const cards = document.querySelectorAll('.service-card, .project-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const rotX   = -dy * 6;
      const rotY   =  dx * 6;
      card.style.transform  = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`;
      card.style.transition = 'transform 0.1s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    });
  });
})();


/* ============================================================
   11. BUTTON SPARK TRAIL ON HOVER
   ============================================================ */
(function initButtonSparks() {
  const btns = document.querySelectorAll('.btn-primary, .btn-outline, .nav-cta');

  btns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Create micro spark dot
      const dot = document.createElement('span');
      dot.style.cssText = `
        position: absolute;
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: ${Math.random() > 0.5 ? '#00bcd4' : '#ff6a00'};
        left: ${x}px;
        top: ${y}px;
        pointer-events: none;
        z-index: 10;
        transform: translate(-50%, -50%);
        animation: btn-spark-fade 0.5s ease forwards;
      `;
      btn.appendChild(dot);
      setTimeout(() => dot.remove(), 500);
    });
  });

  // Inject keyframes once
  if (!document.getElementById('btnSparkStyle')) {
    const style = document.createElement('style');
    style.id = 'btnSparkStyle';
    style.textContent = `
      @keyframes btn-spark-fade {
        0%   { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -150%) scale(0); }
      }
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20%       { transform: translateX(-6px); }
        40%       { transform: translateX(6px); }
        60%       { transform: translateX(-4px); }
        80%       { transform: translateX(4px); }
      }
    `;
    document.head.appendChild(style);
  }
})();


/* ============================================================
   12. SECTION PROGRESS LINE (top of page)
   ============================================================ */
(function initProgressBar() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 2px;
    width: 0%;
    background: linear-gradient(90deg, #00bcd4, #ff6a00);
    z-index: 200;
    box-shadow: 0 0 8px rgba(0,188,212,0.6);
    transition: width 0.1s linear;
    pointer-events: none;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const scrolled = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
    bar.style.width = Math.min(scrolled, 100) + '%';
  }, { passive: true });
})();


/* ============================================================
   13. LAZY IMAGE LOADING
   ============================================================ */
(function initLazyImages() {
  const imgs = document.querySelectorAll('img[loading="lazy"]');
  if ('loading' in HTMLImageElement.prototype) return; // Native support

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        observer.unobserve(img);
      }
    });
  });

  imgs.forEach(img => observer.observe(img));
})();


/* ============================================================
   14. SECTION TRANSITION OBSERVER (subtle scale + opacity)
   ============================================================ */
(function initSectionTransitions() {
  const sections = document.querySelectorAll('section');

  const style = document.createElement('style');
  style.textContent = `
    section { transition: opacity 0.5s ease; }
    section.section-dimmed { opacity: 0.5; }
    section.section-active  { opacity: 1; }
  `;
  document.head.appendChild(style);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('section-active');
        entry.target.classList.remove('section-dimmed');
      } else {
        entry.target.classList.remove('section-active');
        // Subtly dim offscreen sections
        // entry.target.classList.add('section-dimmed');
      }
    });
  }, { threshold: 0.1 });

  sections.forEach(sec => observer.observe(sec));
})();
