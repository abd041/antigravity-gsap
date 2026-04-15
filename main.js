import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const splitElement = (el, mode) => {
  const source = el.textContent.trim().replace(/\s+/g, ' ');
  if (!source) return [];
  if (mode === 'chars') {
    el.innerHTML = source
      .split('')
      .map((char) => {
        if (char === ' ') return '<span class="char-wrap"><span class="char">&nbsp;</span></span>';
        return `<span class="char-wrap"><span class="char">${char}</span></span>`;
      })
      .join('');
    return [...el.querySelectorAll('.char')];
  }
  if (mode === 'words') {
    el.innerHTML = source
      .split(' ')
      .map((word) => `<span class="word-wrap"><span class="word">${word}</span></span>`)
      .join(' ');
    return [...el.querySelectorAll('.word')];
  }
  const lines = source
    .split('. ')
    .filter(Boolean)
    .map((line, idx, arr) => `${line}${idx < arr.length - 1 ? '.' : ''}`);
  el.innerHTML = lines
    .map((line) => `<span class="line-wrap"><span class="line">${line}</span></span>`)
    .join('<br>');
  return [...el.querySelectorAll('.line')];
};

const splitGroups = { chars: [], words: [], lines: [] };

const splitAll = () => {
  document.querySelectorAll('.split-chars').forEach((el) => splitGroups.chars.push(...splitElement(el, 'chars')));
  document.querySelectorAll('.split-words').forEach((el) => splitGroups.words.push(...splitElement(el, 'words')));
  document.querySelectorAll('.split-lines').forEach((el) => splitGroups.lines.push(...splitElement(el, 'lines')));
};

const setupSmoothScroll = () => {
  const lenis = new Lenis({
    duration: 1.05,
    smoothWheel: true,
    wheelMultiplier: 0.88,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
};

const initCursor = () => {
  if (window.innerWidth < 680) return;
  const cursor = document.querySelector('.custom-cursor');
  const follower = document.querySelector('.cursor-follower');
  const label = document.querySelector('.cursor-label');

  window.addEventListener('mousemove', (event) => {
    gsap.to(cursor, { x: event.clientX, y: event.clientY, duration: 0.08, ease: 'none' });
    gsap.to(follower, { x: event.clientX, y: event.clientY, duration: 0.35, ease: 'power3.out' });
    gsap.to(label, { x: event.clientX, y: event.clientY, duration: 0.42, ease: 'power3.out' });
  });

  const interactive = document.querySelectorAll('a, button, .grid-item, .service-item, .h-panel');
  interactive.forEach((item) => {
    item.addEventListener('mouseenter', () => {
      gsap.to(follower, { scale: 1.8, borderColor: 'rgba(255,255,255,0.7)', duration: 0.25 });
      gsap.to(label, { opacity: 1, duration: 0.2 });
    });
    item.addEventListener('mouseleave', () => {
      gsap.to(follower, { scale: 1, borderColor: 'rgba(0,204,255,0.8)', duration: 0.25 });
      gsap.to(label, { opacity: 0, duration: 0.2 });
    });
  });
};

const initMagneticButtons = () => {
  const buttons = document.querySelectorAll('.magnetic-btn');
  buttons.forEach((button) => {
    button.addEventListener('mousemove', (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      gsap.to(button, { x: x * 0.24, y: y * 0.24, duration: 0.3, ease: 'power3.out' });
    });
    button.addEventListener('mouseleave', () => {
      gsap.to(button, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.35)' });
    });
  });
};

const initLoader = () => {
  const loader = document.querySelector('#loader');
  const count = document.querySelector('.loader-count');
  const bar = document.querySelector('.loader-progress-bar');
  const logoChars = document.querySelectorAll('.loader-logo .char');
  const heroElements = document.querySelectorAll('.hero-title .char, .hero-subtitle .line, .hero-copy, .hero-btn');

  const meter = { value: 0 };
  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => {
      loader.style.display = 'none';
      ScrollTrigger.refresh();
    },
  });

  tl.addLabel('intro')
    .from(logoChars, { yPercent: 120, opacity: 0, stagger: 0.03, duration: 0.85 }, 'intro')
    .to(meter, {
      value: 100,
      duration: prefersReducedMotion ? 0.2 : 2.3,
      ease: 'none',
      onUpdate: () => {
        count.textContent = String(Math.round(meter.value));
        bar.style.width = `${meter.value}%`;
      },
    }, 'intro')
    .fromTo('.loader-glow', { scale: 0.7 }, { scale: 1.1, yoyo: true, repeat: 1, repeatDelay: 0.1, duration: 0.6 }, 'intro+=0.5')
    .addLabel('outro')
    .to('#loader', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, 'outro')
    .from(heroElements, { y: 60, opacity: 0, filter: 'blur(10px)', stagger: 0.018, duration: 1 }, 'outro-=0.2');
};

const initHero = () => {
  gsap.set('.hero-orb', { xPercent: -50, yPercent: -50 });

  gsap.fromTo(
    '#curve-1, #curve-2',
    { strokeDasharray: 1400, strokeDashoffset: 1400 },
    {
      strokeDashoffset: 0,
      duration: 1.8,
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'top+=400 top', scrub: 1 },
    },
  );

  gsap.to('.hero-orb', {
    motionPath: {
      path: '#hero-orbit-path',
      align: '#hero-orbit-path',
      autoRotate: false,
      alignOrigin: [0.5, 0.5],
    },
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1.2,
    },
  });

  const heroTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
      pin: '.hero-content',
    },
  });

  heroTl
    .addLabel('shrink')
    .to('.hero-title', { scale: 0.16, letterSpacing: '0.36em', transformOrigin: 'center center' }, 'shrink')
    .to('.hero-subtitle, .hero-copy, .hero-btn', { y: -80, opacity: 0 }, 'shrink')
    .to('.hero-curves', { yPercent: -12, opacity: 0.35 }, 'shrink');
};

const initStory = () => {
  gsap.from('.story-text .line', {
    yPercent: 120,
    filter: 'blur(10px)',
    opacity: 0,
    stagger: 0.12,
    duration: 1.1,
    scrollTrigger: {
      trigger: '#story',
      start: 'top 75%',
      end: 'bottom 60%',
      scrub: 0.5,
    },
  });
};

const initImageGrid = () => {
  const items = gsap.utils.toArray('.grid-item');
  const preview = document.querySelector('.grid-preview');
  const previewImg = document.querySelector('.grid-preview-img');

  items.forEach((item, idx) => {
    const media = item.querySelector('.grid-media');
    const img = item.querySelector('img');
    const speed = Number(item.dataset.speed || 0.1);

    gsap.fromTo(
      media,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.2,
        ease: 'power4.out',
        scrollTrigger: { trigger: item, start: 'top 85%' },
      },
    );

    gsap.to(img, {
      yPercent: speed * 100,
      scale: 1.02,
      filter: 'grayscale(0.3)',
      ease: 'none',
      scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true },
    });

    item.addEventListener('mouseenter', () => {
      if (!preview || !previewImg || window.innerWidth < 680) return;
      previewImg.src = img.src;
      gsap.to(preview, { opacity: 1, scale: 1, duration: 0.25 });
      gsap.to(item, { y: -10, duration: 0.35 });
    });
    item.addEventListener('mouseleave', () => {
      gsap.to(preview, { opacity: 0, duration: 0.25 });
      gsap.to(item, { y: 0, duration: 0.35 });
    });
    item.addEventListener('mousemove', (event) => {
      gsap.to(preview, { x: event.clientX + 28, y: event.clientY + 28, duration: 0.2, ease: 'power2.out' });
    });

    gsap.from(item, {
      opacity: 0,
      y: 60 + idx * 8,
      duration: 0.9,
      scrollTrigger: { trigger: item, start: 'top 88%' },
    });
  });
};

const initHorizontalGallery = () => {
  const panels = gsap.utils.toArray('.h-panel');
  const tween = gsap.to(panels, {
    xPercent: -100 * (panels.length - 1),
    ease: 'none',
    scrollTrigger: {
      trigger: '#h-gallery',
      start: 'top top',
      end: () => `+=${window.innerWidth * (panels.length - 1)}`,
      pin: true,
      scrub: 1,
      snap: 1 / (panels.length - 1),
      invalidateOnRefresh: true,
    },
  });

  panels.forEach((panel) => {
    gsap.from(panel.querySelector('img'), {
      scale: 1.3,
      opacity: 0.25,
      scrollTrigger: {
        trigger: panel,
        containerAnimation: tween,
        start: 'left center',
        end: 'right center',
        scrub: true,
      },
    });

    const chars = panel.querySelectorAll('.char');
    if (chars.length) {
      gsap.from(chars, {
        yPercent: 120,
        opacity: 0,
        stagger: 0.01,
        scrollTrigger: {
          trigger: panel,
          containerAnimation: tween,
          start: 'left 70%',
        },
      });
    }
  });
};

const initStackedCards = () => {
  const cards = gsap.utils.toArray('.stack-card');
  cards.forEach((card, index) => {
    if (index === cards.length - 1) return;
    gsap.to(card, {
      scale: 0.84,
      opacity: 0.24,
      filter: 'blur(8px)',
      transformOrigin: 'top center',
      scrollTrigger: {
        trigger: cards[index + 1],
        start: 'top 70%',
        end: 'top 12%',
        scrub: 1,
      },
    });
  });
};

const initMarquee = () => {
  gsap.fromTo('.marquee-row-a', { xPercent: 0 }, { xPercent: -50, repeat: -1, duration: 18, ease: 'none' });
  gsap.fromTo('.marquee-row-b', { xPercent: -50 }, { xPercent: 0, repeat: -1, duration: 22, ease: 'none' });
};

const initFloating = () => {
  const objects = gsap.utils.toArray('.float-object');
  objects.forEach((object, idx) => {
    gsap.to(object, {
      y: `+=${20 + idx * 10}`,
      rotation: idx % 2 === 0 ? 4 : -4,
      duration: 2.8 + idx * 0.5,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      repeatDelay: 0.2,
    });
  });

  window.addEventListener('mousemove', (event) => {
    const cx = event.clientX - window.innerWidth / 2;
    const cy = event.clientY - window.innerHeight / 2;
    objects.forEach((object) => {
      const depth = Number(object.dataset.depth || 1);
      gsap.to(object, { x: cx / (35 - depth * 4), y: cy / (38 - depth * 4), duration: 1.3, ease: 'power3.out' });
    });
  });
};

const initCinematic = () => {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#cinematic',
      start: 'top top',
      end: '+=120%',
      pin: true,
      scrub: 1,
    },
  });

  tl.fromTo('.cinematic-media video', { scale: 1.35 }, { scale: 1, ease: 'none' })
    .fromTo('.cinematic-overlay', { opacity: 0.6 }, { opacity: 0.22, ease: 'none' }, 0)
    .fromTo('.cinematic-title .line', { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.08 }, 0.15);
};

const initServices = () => {
  const items = gsap.utils.toArray('.service-item');
  const preview = document.querySelector('.grid-preview');
  const previewImg = document.querySelector('.grid-preview-img');

  gsap.from(items, {
    y: 80,
    opacity: 0,
    stagger: 0.12,
    scrollTrigger: { trigger: '#services', start: 'top 70%' },
  });

  items.forEach((item) => {
    item.addEventListener('mouseenter', () => {
      if (!preview || !previewImg || window.innerWidth < 680) return;
      previewImg.src = item.dataset.image;
      gsap.to(preview, { opacity: 1, duration: 0.24 });
      gsap.fromTo(item, { color: '#f4f5f7' }, { color: '#00ccff', duration: 0.25 });
    });
    item.addEventListener('mouseleave', () => {
      gsap.to(preview, { opacity: 0, duration: 0.2 });
      gsap.to(item, { color: '#f4f5f7', duration: 0.25 });
    });
    item.addEventListener('mousemove', (event) => {
      gsap.to(preview, { x: event.clientX + 24, y: event.clientY + 24, duration: 0.2 });
    });
  });
};

const initQuote = () => {
  gsap.from('.quote-text .line', {
    opacity: 0,
    yPercent: 90,
    stagger: 0.13,
    scrollTrigger: { trigger: '#quote', start: 'top 78%' },
  });

  gsap.fromTo(
    '.quote-line path',
    { strokeDasharray: 1000, strokeDashoffset: 1000 },
    {
      strokeDashoffset: 0,
      duration: 1.4,
      scrollTrigger: { trigger: '#quote', start: 'top 72%' },
    },
  );
};

const initFooter = () => {
  gsap.from('.footer-title .line', {
    yPercent: 120,
    opacity: 0,
    stagger: 0.08,
    scrollTrigger: { trigger: '#footer', start: 'top 70%' },
  });

  gsap.from('.footer-meta a', {
    opacity: 0,
    y: 30,
    stagger: 0.08,
    scrollTrigger: { trigger: '#footer', start: 'top 65%' },
  });

  gsap.to('.rotating-icon', {
    rotate: 360,
    repeat: -1,
    duration: 6,
    ease: 'none',
  });
};

const boot = () => {
  splitAll();
  setupSmoothScroll();
  initCursor();
  initMagneticButtons();
  initLoader();
  initHero();
  initStory();
  initImageGrid();
  initHorizontalGallery();
  initStackedCards();
  initMarquee();
  initFloating();
  initCinematic();
  initServices();
  initQuote();
  initFooter();
};

window.addEventListener('DOMContentLoaded', boot);
