/* Lux Touch Wellness — site scripts */

// Set your WhatsApp number here (international format, digits only, e.g. 2348012345678).
const WHATSAPP_NUMBER = '';
const INSTAGRAM_URL = 'https://www.instagram.com/luxtouch.wellness/';

function whatsappLink(message) {
  const text = encodeURIComponent(message || 'Hello Lux Touch Wellness, I would like to book a session.');
  return WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${text}` : INSTAGRAM_URL;
}

document.addEventListener('DOMContentLoaded', () => {
  // Year in footer
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // WhatsApp links
  document.querySelectorAll('[data-whatsapp]').forEach((a) => {
    a.href = whatsappLink(a.dataset.whatsapp);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // Mobile nav
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Hero slider
  const hero = document.querySelector('.hero');
  if (hero) {
    const slides = [...hero.querySelectorAll('.slide')];
    const dots = [...hero.querySelectorAll('.dot')];
    const count = hero.querySelector('.slide-count');
    let i = 0;
    let timer;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => {
        s.classList.toggle('is-active', k === i);
        s.setAttribute('aria-hidden', String(k !== i));
        s.querySelectorAll('a').forEach((a) => { a.tabIndex = k === i ? 0 : -1; });
      });
      dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
      if (count) count.textContent = `0${i + 1} / 0${slides.length}`;
    };
    const play = () => { if (!reduce) { clearInterval(timer); timer = setInterval(() => show(i + 1), 6500); } };

    hero.querySelector('.arrow.prev')?.addEventListener('click', () => { show(i - 1); play(); });
    hero.querySelector('.arrow.next')?.addEventListener('click', () => { show(i + 1); play(); });
    dots.forEach((d, k) => d.addEventListener('click', () => { show(k); play(); }));
    hero.addEventListener('mouseenter', () => clearInterval(timer));
    hero.addEventListener('mouseleave', play);

    // Swipe on touch screens
    let x0 = null;
    hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) { show(dx < 0 ? i + 1 : i - 1); play(); }
      x0 = null;
    });

    show(0);
    play();
  }

  // Booking form → WhatsApp message
  const form = document.querySelector('#booking-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const msg = [
        'Hello Lux Touch Wellness, I would like to book a session.',
        `Name: ${d.get('name')}`,
        `Phone: ${d.get('phone')}`,
        `Treatment: ${d.get('treatment')}`,
        `City: ${d.get('city')}`,
        `Location type: ${d.get('place')}`,
        `Preferred date & time: ${d.get('date')} ${d.get('time')}`,
        d.get('notes') ? `Notes: ${d.get('notes')}` : ''
      ].filter(Boolean).join('\n');
      window.open(whatsappLink(msg), '_blank', 'noopener');
    });
  }

  // Reveal on scroll
  const io = 'IntersectionObserver' in window && new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));
});
