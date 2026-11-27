/* Lux Touch Wellness — motion layer (GSAP + ScrollTrigger + Lenis).
   Deliberately calm: one fade-up style, one image style, one pinned gallery.
   If the libraries are missing or the visitor prefers reduced motion,
   everything is simply shown. */
(() => {
  const root = document.documentElement;
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger || !root.classList.contains('motion')) {
    root.classList.remove('gs-pending');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  const EASE = 'power3.out';
  const DUR = 1.1;

  /* ---------- Smooth scroll ---------- */
  if (window.Lenis) {
    const lenis = new window.Lenis({ lerp: 0.12 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        const target = id.length > 1 && document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -80, duration: 1.2 });
      });
    });
  }

  const onReady = (fn) => {
    if (root.classList.contains('is-ready')) fn();
    else document.addEventListener('lux:ready', fn, { once: true });
  };

  /* ---------- Pinned treatments gallery (desktop only) ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const sec = document.querySelector('.hscroll');
    if (!sec) return;
    const track = sec.querySelector('.hs-track');
    const bar = sec.querySelector('.hs-progress span');
    const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    const tl = gsap.timeline({
      scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true }
    });
    tl.to(track, { x: () => -distance(), ease: 'none' }, 0);
    if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
  });
  mm.add('(max-width: 899px)', () => {
    const vp = document.querySelector('.hs-viewport');
    const bar = document.querySelector('.hs-progress span');
    if (!vp || !bar) return;
    const upd = () => { const max = vp.scrollWidth - vp.clientWidth; bar.style.transform = `scaleX(${max > 0 ? vp.scrollLeft / max : 0})`; };
    vp.addEventListener('scroll', upd, { passive: true });
    upd();
    return () => vp.removeEventListener('scroll', upd);
  });

  /* ---------- Reveals ---------- */
  const heroIntro = gsap.timeline({ paused: true });
  const inPageHero = (el) => el.closest('.page-hero');

  // Headings and text blocks: one gentle fade-up
  document.querySelectorAll('[data-split], [data-reveal]').forEach((el) => {
    gsap.set(el, { autoAlpha: 0, y: 28 });
    const tween = { autoAlpha: 1, y: 0, duration: DUR, ease: EASE };
    if (inPageHero(el)) heroIntro.to(el, tween, 0.15);
    else ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(el, tween) });
  });

  // Groups: same fade-up, children in sequence
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    const kids = [...group.children];
    gsap.set(kids, { autoAlpha: 0, y: 28 });
    ScrollTrigger.create({
      trigger: group, start: 'top 85%', once: true,
      onEnter: () => gsap.to(kids, { autoAlpha: 1, y: 0, duration: DUR, ease: EASE, stagger: 0.1 })
    });
  });

  // Images: fade in while settling from a slight zoom
  document.querySelectorAll('[data-img-reveal]').forEach((el) => {
    const img = el.querySelector('img');
    gsap.set(el, { autoAlpha: 0 });
    if (img) gsap.set(img, { scale: 1.08 });
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => {
        gsap.to(el, { autoAlpha: 1, duration: 1.2, ease: 'power2.out' });
        if (img) gsap.to(img, { scale: 1, duration: 1.8, ease: 'power2.out' });
      }
    });
  });

  // Inner-page hero photo: soft fade and settle on arrival
  const phImg = document.querySelector('.ph-media img');
  if (phImg) {
    gsap.set(phImg, { autoAlpha: 0, scale: 1.06 });
    heroIntro.to(phImg, { autoAlpha: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 0);
  }

  root.classList.remove('gs-pending');
  onReady(() => heroIntro.play());

  /* ---------- Steps: gold line follows scroll ---------- */
  const stepsLine = document.querySelector('.steps-line span');
  if (stepsLine) {
    gsap.fromTo(stepsLine, { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: '.steps-wrap', start: 'top 80%', end: 'top 40%', scrub: 0.5 }
    });
  }

  /* ---------- Cities: photo follows the pointer (desktop mouse only) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const list = document.querySelector('.city-list');
    const float = document.querySelector('.city-float');
    if (list && float) {
      const imgs = [...float.querySelectorAll('img')];
      const fx = gsap.quickTo(float, 'x', { duration: 0.6, ease: 'power3.out' });
      const fy = gsap.quickTo(float, 'y', { duration: 0.6, ease: 'power3.out' });
      list.addEventListener('pointermove', (e) => { fx(e.clientX); fy(e.clientY); });
      list.querySelectorAll('.city-row').forEach((row, k) => {
        row.addEventListener('pointerenter', () => {
          imgs.forEach((im, j) => im.classList.toggle('on', j === k));
          gsap.to(float, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
        });
      });
      list.addEventListener('pointerleave', () => gsap.to(float, { autoAlpha: 0, scale: 0.85, duration: 0.4, ease: 'power2.out' }));
    }
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
