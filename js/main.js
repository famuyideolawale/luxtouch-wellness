/* Lux Touch Wellness — core site behaviour (no dependencies).
   Motion enhancements live in motion.js and are optional. */

// Set your WhatsApp number here (international format, digits only, e.g. 2348012345678).
const WHATSAPP_NUMBER = '';
const INSTAGRAM_URL = 'https://www.instagram.com/luxtouch.wellness/';

function whatsappLink(message) {
  const text = encodeURIComponent(message || 'Hello Lux Touch Wellness, I would like to book a session.');
  return WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${text}` : INSTAGRAM_URL;
}

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const motionOK = root.classList.contains('motion');

  // If the animation library failed to load, never leave content hidden.
  if (!window.gsap) root.classList.remove('gs-pending');

  // Footer year
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // WhatsApp links
  document.querySelectorAll('[data-whatsapp]').forEach((a) => {
    a.href = whatsappLink(a.dataset.whatsapp);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // ---------- Header: solid after scrolling, hides going down ----------
  const header = document.querySelector('.site-header');
  let lastY = window.scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('is-solid', y > 40);
      const goingDown = y > lastY && y > 320;
      if (!root.classList.contains('menu-open')) header.classList.toggle('is-hidden', goingDown);
    }
    lastY = y;
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ---------- Mobile menu ----------
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    [...links.querySelectorAll('a')].forEach((a, n) => a.style.setProperty('--n', n));
    const setMenu = (open) => {
      root.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
      else document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); toggle.focus(); } });
    window.matchMedia('(min-width: 1181px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  // Back to top
  document.querySelectorAll('[data-top]').forEach((b) => b.addEventListener('click', () => {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 2 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }));

  // ---------- Page curtain: lift on load, drop before leaving ----------
  const curtain = document.querySelector('.curtain');
  const markReady = () => {
    if (root.classList.contains('is-ready')) return;
    root.classList.add('is-ready');
    document.dispatchEvent(new CustomEvent('lux:ready'));
  };

  if (curtain && motionOK) {
    const first = root.classList.contains('first');
    const minHold = new Promise((r) => setTimeout(r, first ? 1300 : 150));
    const heroImg = document.querySelector('.slide.is-active img, .ph-media img');
    const imgReady = new Promise((r) => {
      if (!heroImg || heroImg.complete) return r();
      heroImg.addEventListener('load', r, { once: true });
      heroImg.addEventListener('error', r, { once: true });
    });
    const cap = new Promise((r) => setTimeout(r, 3200));
    Promise.all([minHold, Promise.race([imgReady, cap])]).then(() => {
      curtain.classList.add('is-up');
      setTimeout(markReady, 250);
    });

    // Drop the curtain before navigating to another page of this site
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.hash) return; // in-page anchor
      e.preventDefault();
      curtain.classList.remove('is-up');
      curtain.classList.add('is-covering');
      curtain.style.transition = 'none';
      curtain.style.transform = 'translateY(101%)';
      curtain.offsetHeight; // reflow
      curtain.style.transition = 'transform .6s cubic-bezier(.65,0,.35,1)';
      curtain.style.transform = 'translateY(0)';
      setTimeout(() => { location.href = url.href; }, 620);
    });

    // Restore when coming back via the browser's back button (bfcache)
    window.addEventListener('pageshow', (e) => {
      if (!e.persisted) return;
      curtain.style.transition = '';
      curtain.style.transform = '';
      curtain.classList.remove('is-covering');
      curtain.classList.add('is-up');
    });
  } else {
    markReady();
  }

  // ---------- Hero slider (clip-path wipe) ----------
  const hero = document.querySelector('.hero');
  if (hero) {
    const slides = [...hero.querySelectorAll('.slide')];
    const dots = [...hero.querySelectorAll('.dot')];
    const count = hero.querySelector('.slide-count b');
    const DURATION = 7000;
    const reduce = !motionOK;
    let i = 0;
    let timer;
    let leaveTimer;
    hero.style.setProperty('--slide-dur', `${DURATION}ms`);
    if (reduce) hero.classList.add('no-autoplay');

    const show = (n) => {
      const prev = i;
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => {
        s.classList.toggle('is-leaving', k === prev && k !== i);
        s.classList.toggle('is-active', k === i);
        s.setAttribute('aria-hidden', String(k !== i));
        s.querySelectorAll('a').forEach((a) => { a.tabIndex = k === i ? 0 : -1; });
      });
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => slides.forEach((s) => s.classList.remove('is-leaving')), 1700);
      dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
      if (count) count.textContent = String(i + 1).padStart(2, '0');
    };
    const play = () => {
      if (reduce) return;
      clearTimeout(timer);
      timer = setTimeout(() => { show(i + 1); play(); }, DURATION);
    };
    const go = (n) => { if (n !== i) show(n); play(); };

    hero.querySelector('.arrow.prev')?.addEventListener('click', () => go(i - 1));
    hero.querySelector('.arrow.next')?.addEventListener('click', () => go(i + 1));
    dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else play(); });

    let x0 = null;
    hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1);
      x0 = null;
    });

    show(0);
    if (root.classList.contains('is-ready')) play();
    else document.addEventListener('lux:ready', play, { once: true });
  }

  // ---------- Booking form ----------
  const form = document.querySelector('#booking-form');
  if (form) {
    // Preselect treatment / city when arriving from a link
    const params = new URLSearchParams(location.search);
    const key = params.get('treatment');
    if (key) {
      const opt = form.querySelector(`#treatment option[data-key="${CSS.escape(key)}"]`);
      if (opt) opt.selected = true;
    }
    const city = params.get('city');
    if (city) {
      const opt = [...form.querySelectorAll('#city option')].find((o) => o.value === city);
      if (opt) opt.selected = true;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const msg = [
        'Hello Lux Touch Wellness, I would like to book a session.',
        `Name: ${d.get('name')}`,
        `Phone: ${d.get('phone')}`,
        `Treatment: ${d.get('treatment')}`,
        `Duration: ${d.get('duration')}`,
        d.get('extra') && d.get('extra') !== 'None' ? `Extra time: ${d.get('extra')}` : '',
        `City: ${d.get('city')}`,
        `Location type: ${d.get('place')}`,
        `Preferred date & time: ${d.get('date')} ${d.get('time')}`,
        d.get('notes') ? `Notes: ${d.get('notes')}` : ''
      ].filter(Boolean).join('\n');
      window.open(whatsappLink(msg), '_blank', 'noopener');
    });
  }
});
