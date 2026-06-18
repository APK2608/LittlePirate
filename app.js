/* ============================================================
   LITTLE PIRATE — Anti-Gravity 3D Landing Experience
   Animations, Particles & Interactivity
   ============================================================ */

// ==================== LOADER ====================
(function initLoader() {
  const bar = document.getElementById('loader-bar-fill');
  const loader = document.getElementById('loader');
  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 15 + 5;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = '';
        initAnimations();
      }, 400);
    }
    bar.style.width = progress + '%';
  }, 150);
  document.body.style.overflow = 'hidden';
})();

// ==================== GSAP SETUP ====================
gsap.registerPlugin(ScrollTrigger);

function initAnimations() {
  initHeroFrameSequence();
  initHeroTextAnimations();
  initFireParticles();
  initScrollReveals();
  initCardTilt();
  initReviewCarousel();
  initCounterAnimation();
  initAmbientEmbers();
  initCtaParticles();
  initNavScroll();
  initMobileNav();
  initParallax();
}

// ==================== HERO FRAME SEQUENCE ====================
function initHeroFrameSequence() {
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  const frameCount = 192;
  const frames = [];
  let loadedCount = 0;

  // Set canvas size
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Preload frames
  for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = `images/frame_${String(i).padStart(6, '0')}.jpg`;
    img.onload = () => {
      loadedCount++;
      // Draw first frame once loaded
      if (i === 0) drawFrame(img);
    };
    frames.push(img);
  }

  function drawFrame(img) {
    if (!img.complete || img.naturalWidth === 0) return;

    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    let drawW, drawH, drawX, drawY;

    if (imgRatio > canvasRatio) {
      drawH = canvas.height;
      drawW = drawH * imgRatio;
      drawX = (canvas.width - drawW) / 2;
      drawY = 0;
    } else {
      drawW = canvas.width;
      drawH = drawW / imgRatio;
      drawX = 0;
      drawY = (canvas.height - drawH) / 2;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }

  // GSAP ScrollTrigger for frame scrubbing with pinning
  const frameObj = { frame: 0 };

  gsap.to(frameObj, {
    frame: frameCount - 1,
    snap: 'frame',
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: '+=300%', // Provides a 300vh scroll duration for the frames
      scrub: 0.15,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
    onUpdate: function () {
      const idx = Math.round(frameObj.frame);
      if (frames[idx] && frames[idx].complete) {
        drawFrame(frames[idx]);
      }
    }
  });
}

// ==================== HERO TEXT ANIMATIONS ====================
function initHeroTextAnimations() {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: '+=500',
      scrub: false,
      toggleActions: 'play none none reverse',
    }
  });

  tl.to('#hero-badge', {
    opacity: 1,
    y: 0,
    duration: 0.8,
    ease: 'power3.out',
  })
    .to('#hero-title', {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power3.out',
    }, '-=0.5')
    .to('#hero-subtitle', {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.5')
    .to('#hero-cta', {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.4');

  // Fade out text on scroll deeper
  gsap.to('.hero-overlay', {
    opacity: 0,
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: '+=100%', // Fades out during the first 100vh of the pin
      scrub: true,
    }
  });
}

// ==================== FIRE PARTICLES (Hero) ====================
function initFireParticles() {
  const canvas = document.getElementById('fire-particles-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + Math.random() * 100;
      this.size = Math.random() * 3 + 1;
      this.speedY = -(Math.random() * 2 + 0.5);
      this.speedX = (Math.random() - 0.5) * 0.8;
      this.opacity = Math.random() * 0.8 + 0.2;
      this.life = 0;
      this.maxLife = Math.random() * 200 + 100;
      const colors = [
        '255, 107, 0',   // primary
        '255, 61, 0',    // accent
        '255, 209, 102', // secondary
        '255, 150, 50',  // warm
      ];
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life++;
      this.opacity = (1 - this.life / this.maxLife) * 0.7;
      this.size *= 0.999;
      if (this.life >= this.maxLife || this.y < -10) {
        this.reset();
      }
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
      ctx.shadowColor = `rgba(${this.color}, 0.5)`;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 60; i++) {
    const p = new Particle();
    p.y = Math.random() * canvas.height; // Scatter initial positions
    p.life = Math.random() * p.maxLife;
    particles.push(p);
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
}

// ==================== AMBIENT EMBERS (Global) ====================
function initAmbientEmbers() {
  const canvas = document.getElementById('ambient-embers');
  const ctx = canvas.getContext('2d');
  let embers = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Ember {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + 20;
      this.size = Math.random() * 2 + 0.5;
      this.speedY = -(Math.random() * 1 + 0.3);
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.opacity = Math.random() * 0.4 + 0.1;
      this.life = 0;
      this.maxLife = Math.random() * 400 + 200;
    }
    update() {
      this.x += this.speedX + Math.sin(this.life * 0.02) * 0.3;
      this.y += this.speedY;
      this.life++;
      this.opacity = (1 - this.life / this.maxLife) * 0.3;
      if (this.life >= this.maxLife || this.y < -10) {
        this.reset();
      }
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 107, 0, ${this.opacity})`;
      ctx.shadowColor = 'rgba(255, 107, 0, 0.3)';
      ctx.shadowBlur = 6;
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 25; i++) {
    const e = new Ember();
    e.y = Math.random() * canvas.height;
    e.life = Math.random() * e.maxLife;
    embers.push(e);
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    embers.forEach(e => {
      e.update();
      e.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
}

// ==================== CTA PARTICLES ====================
function initCtaParticles() {
  const canvas = document.getElementById('cta-particles');
  const ctx = canvas.getContext('2d');
  let sparks = [];

  function resize() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Spark {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + 10;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedY = -(Math.random() * 1.5 + 0.5);
      this.speedX = (Math.random() - 0.5) * 1;
      this.opacity = Math.random() * 0.6 + 0.2;
      this.life = 0;
      this.maxLife = Math.random() * 300 + 100;
    }
    update() {
      this.x += this.speedX + Math.sin(this.life * 0.03) * 0.5;
      this.y += this.speedY;
      this.life++;
      this.opacity = (1 - this.life / this.maxLife) * 0.5;
      if (this.life >= this.maxLife || this.y < -10) {
        this.reset();
      }
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 209, 102, ${this.opacity})`;
      ctx.shadowColor = 'rgba(255, 209, 102, 0.4)';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 30; i++) {
    const s = new Spark();
    s.y = Math.random() * canvas.height;
    s.life = Math.random() * s.maxLife;
    sparks.push(s);
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sparks.forEach(s => {
      s.update();
      s.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
}

// ==================== SCROLL REVEALS ====================
function initScrollReveals() {
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  reveals.forEach(el => observer.observe(el));
}

// ==================== CARD TILT ====================
function initCardTilt() {
  const cards = document.querySelectorAll('[data-tilt]');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / centerY * -8;
      const rotateY = (x - centerX) / centerX * 8;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
      card.style.transition = 'transform 0.1s ease';

      // Move glow with cursor
      const glow = card.querySelector('.signature-card-glow');
      if (glow) {
        glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255, 107, 0, 0.15), transparent 60%)`;
        glow.style.opacity = '1';
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      const glow = card.querySelector('.signature-card-glow');
      if (glow) glow.style.opacity = '0';
    });
  });
}

// ==================== REVIEW CAROUSEL ====================
function initReviewCarousel() {
  const carousel = document.getElementById('reviews-carousel');
  if (!carousel) return;

  // Clone children for infinite scroll
  const children = carousel.innerHTML;
  carousel.innerHTML = children + children;
}

// ==================== COUNTER ANIMATION ====================
function initCounterAnimation() {
  const counter = document.getElementById('review-counter');
  if (!counter) return;

  const target = 359;
  let hasAnimated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        animateCounter(counter, 0, target, 2000);
      }
    });
  }, { threshold: 0.5 });

  observer.observe(counter);
}

function animateCounter(el, start, end, duration) {
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (end - start) * eased);

    el.textContent = current + '+';

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// ==================== NAVIGATION ====================
function initNavScroll() {
  const nav = document.getElementById('main-nav');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  // Smooth scroll for nav links
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        // Close mobile nav
        document.getElementById('nav-links').classList.remove('mobile-open');
        document.getElementById('nav-hamburger').classList.remove('active');
      }
    });
  });
}

function initMobileNav() {
  const hamburger = document.getElementById('nav-hamburger');
  const navLinks = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('mobile-open');
  });
}

// ==================== PARALLAX ====================
function initParallax() {
  // Legend section parallax
  gsap.to('#legend .legend-bg img', {
    y: -80,
    ease: 'none',
    scrollTrigger: {
      trigger: '#legend',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    }
  });

  // Final CTA parallax
  gsap.to('#final-cta .final-cta-bg img', {
    y: -60,
    ease: 'none',
    scrollTrigger: {
      trigger: '#final-cta',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    }
  });

  // Ingredients parallax
  gsap.to('#ingredients .ingredients-bg img:first-child', {
    y: -40,
    ease: 'none',
    scrollTrigger: {
      trigger: '#ingredients',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    }
  });

  gsap.to('#ingredients .ingredients-bg img:last-child', {
    y: -60,
    ease: 'none',
    scrollTrigger: {
      trigger: '#ingredients',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    }
  });

  // Order phone section animation
  gsap.from('#order .order-phone-wrapper img', {
    y: 100,
    rotation: -5,
    opacity: 0,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#order',
      start: 'top 70%',
      toggleActions: 'play none none reverse',
    }
  });

  // Signature cards — animation handled by CSS .reveal class
  // (removed GSAP stagger that conflicted with CSS reveal opacity)
}

// ==================== MENU MODAL ====================
function openMenuModal() {
  const modal = document.getElementById('menu-modal');
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeMenuModal() {
  const modal = document.getElementById('menu-modal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

// Close modal on overlay click
document.getElementById('menu-modal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) {
    closeMenuModal();
  }
});

// Close modal on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMenuModal();
  }
});

