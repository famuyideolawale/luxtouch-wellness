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

  // ---------- Sticky "Book on WhatsApp" bar (phones) ----------
  // Shows once the visitor is past the first screen; steps aside when a
  // booking area (CTA band, booking form, footer) is already on screen.
  const bookBar = document.querySelector('.mobile-book');
  if (bookBar) {
    const blockers = new Set();
    const update = () => bookBar.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.6 && blockers.size === 0);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => (en.isIntersecting ? blockers.add(en.target) : blockers.delete(en.target)));
        update();
      });
      document.querySelectorAll('.cta-band, #booking-form, .site-footer, .booker').forEach((el) => io.observe(el));
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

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

  // ---------- Loader: drop, ripple, breath; page opens like a ripple ----------
  const curtain = document.querySelector('.curtain');
  const markReady = () => {
    if (root.classList.contains('is-ready')) return;
    root.classList.add('is-ready');
    document.dispatchEvent(new CustomEvent('lux:ready'));
  };

  if (curtain && motionOK) {
    const first = root.classList.contains('first');
    // First visit: wait for the breath to finish (plus a beat), never longer than 7.5s.
    const minHold = new Promise((r) => {
      if (!first) { setTimeout(r, 450); return; }
      let done = false;
      const finish = () => { if (!done) { done = true; setTimeout(r, 350); } };
      curtain.querySelector('.breath')?.addEventListener('animationend', finish, { once: true });
      setTimeout(finish, 7500);
    });
    const heroImg = document.querySelector('.slide.is-active img, .ph-media img');
    const imgReady = new Promise((r) => {
      if (!heroImg || heroImg.complete) return r();
      heroImg.addEventListener('load', r, { once: true });
      heroImg.addEventListener('error', r, { once: true });
    });
    const cap = new Promise((r) => setTimeout(r, 3000));
    Promise.all([minHold, Promise.race([imgReady, cap])]).then(() => {
      curtain.classList.add('is-up');
      setTimeout(markReady, 600);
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
      curtain.classList.add('is-covering');
      curtain.classList.remove('is-up'); // ripple closes back to the centre
      setTimeout(() => { location.href = url.href; }, 1000);
    });

    // Restore when coming back via the browser's back button (bfcache)
    window.addEventListener('pageshow', (e) => {
      if (!e.persisted) return;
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

  // ---------- Hour picker: session length + extra hours, live total ----------
  const EXTRA_RATE = 30000; // naira per extra hour
  const MAX_EXTRA = 4;
  const naira = (n) => `₦${n.toLocaleString('en-NG')}`;
  const hours = (n) => (n === 1 ? '1 hr' : `${n} hrs`);

  // Wires one "− 0 hrs +" control; calls onChange(hours) on every change.
  const makeStepper = (root, onChange) => {
    const out = root.querySelector('output');
    const minus = root.querySelector('[data-step="-1"]');
    const plus = root.querySelector('[data-step="1"]');
    const price = root.closest('.extra')?.querySelector('.extra-price');
    let value = 0;
    const set = (n) => {
      value = Math.max(0, Math.min(MAX_EXTRA, n));
      out.textContent = value ? hours(value) : 'None';
      minus.disabled = value === 0;
      plus.disabled = value === MAX_EXTRA;
      if (price) price.textContent = value ? `+${naira(value * EXTRA_RATE)}` : `${naira(EXTRA_RATE)} / hr`;
      onChange(value);
    };
    minus.addEventListener('click', () => set(value - 1));
    plus.addEventListener('click', () => set(value + 1));
    set(0);
  };

  // Services page: each treatment card
  document.querySelectorAll('.booker').forEach((card) => {
    const name = card.dataset.treatment;
    const rates = [...card.querySelectorAll('.rate')];
    const totalEl = card.querySelector('.total strong');
    const book = card.querySelector('.book');
    let chosen = rates[0];
    let extra = 0;
    const render = () => {
      const base = Number(chosen.dataset.price);
      const from = chosen.hasAttribute('data-from') ? 'from ' : '';
      const total = base + extra * EXTRA_RATE;
      totalEl.textContent = `${from}${naira(total)}`;
      book.href = whatsappLink([
        `Hello Lux Touch Wellness, I'd like to book ${name}.`,
        `Session: ${chosen.dataset.dur} (${from}${naira(base)})`,
        extra ? `Extra time: ${hours(extra)} (${naira(extra * EXTRA_RATE)})` : '',
        `Total: ${from}${naira(total)}`,
        'My city and preferred date/time: '
      ].filter(Boolean).join('\n'));
    };
    rates.forEach((r) => r.addEventListener('click', () => {
      chosen = r;
      rates.forEach((x) => x.setAttribute('aria-checked', String(x === r)));
      render();
    }));
    const stepEl = card.querySelector('.stepper');
    if (stepEl) makeStepper(stepEl, (v) => { extra = v; render(); });
    else render();
  });

  // ---------- Booking form ----------
  const form = document.querySelector('#booking-form');
  if (form) {
    const treatment = form.querySelector('#treatment');
    const duration = form.querySelector('#duration');
    const extraInput = form.querySelector('input[name="extra"]');
    const totalEl = form.querySelector('.form-total strong');
    const GENERIC = ['30 min', '45 min', '60 min', '75 min', '90 min'];
    let extra = 0;

    const rates = () => {
      try { return JSON.parse(treatment.selectedOptions[0]?.dataset.rates || 'null'); } catch { return null; }
    };
    const fillDurations = () => {
      const r = rates();
      const keep = duration.value;
      const opts = r ? Object.entries(r).map(([d, p]) => [d, `${d} · ${naira(p)}`]) : GENERIC.map((d) => [d, d]);
      duration.innerHTML = '';
      [...opts, ['Not sure yet', 'Not sure yet']].forEach(([v, label]) => duration.add(new Option(label, v)));
      if ([...duration.options].some((o) => o.value === keep)) duration.value = keep;
    };
    const estimate = () => {
      const r = rates();
      const base = r && r[duration.value];
      if (!base) return null;
      const from = treatment.selectedOptions[0]?.dataset.key === 'waxing' ? 'from ' : '';
      return `${from}${naira(base + extra * EXTRA_RATE)}`;
    };
    const render = () => {
      extraInput.value = String(extra);
      totalEl.textContent = estimate() || 'Confirmed on WhatsApp';
    };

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

    fillDurations();
    treatment.addEventListener('change', () => { fillDurations(); render(); });
    duration.addEventListener('change', render);
    const stepEl = form.querySelector('.stepper');
    if (stepEl) makeStepper(stepEl, (v) => { extra = v; render(); });
    render();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const est = estimate();
      const msg = [
        'Hello Lux Touch Wellness, I would like to book a session.',
        `Name: ${d.get('name')}`,
        `Phone: ${d.get('phone')}`,
        `Treatment: ${d.get('treatment')}`,
        `Duration: ${d.get('duration')}`,
        extra ? `Extra time: ${hours(extra)} (${naira(extra * EXTRA_RATE)})` : '',
        est ? `Estimated total: ${est}` : '',
        `City: ${d.get('city')}`,
        `Location type: ${d.get('place')}`,
        `Preferred date & time: ${d.get('date')} ${d.get('time')}`,
        d.get('notes') ? `Notes: ${d.get('notes')}` : ''
      ].filter(Boolean).join('\n');
      window.open(whatsappLink(msg), '_blank', 'noopener');
    });
  }
});
