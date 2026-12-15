/* ============ 1. PERSONALIZED GUEST NAME ============ */
(function(){
  const params = new URLSearchParams(window.location.search);
  const to = params.get('to');
  if (to) {
    document.getElementById('guest-name').textContent =
      decodeURIComponent(to.replace(/\+/g, ' '));
  }
})();

/* ============ 2. OPEN INVITATION ============ */
document.getElementById('open-invitation').addEventListener('click', () => {
  document.getElementById('cover').classList.add('is-hidden');
  document.getElementById('invitation').scrollIntoView({ behavior: 'smooth' });

  // start music on user interaction (autoplay policy)
  const audio = document.getElementById('bg-music');
  audio.play().then(() => {
    document.getElementById('music-toggle').classList.add('is-playing');
  }).catch(() => {});
});

/* ============ 3. MUSIC TOGGLE ============ */
document.getElementById('music-toggle').addEventListener('click', function(){
  const audio = document.getElementById('bg-music');
  if (audio.paused) {
    audio.play().catch(() => {});
    this.classList.add('is-playing');
  } else {
    audio.pause();
    this.classList.remove('is-playing');
  }
});

/* ============ 4. LIFEFLOW-STYLE SCROLL REVEAL & DEPTH PARALLAX ============ */
(function(){
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flowTargets = Array.from(document.querySelectorAll('[data-flow]'));
  const parallaxTargets = Array.from(document.querySelectorAll('[data-parallax]'));

  if (prefersReduced || !('IntersectionObserver' in window)) {
    flowTargets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('flow-ready');

  // Stagger elements sequentially per section (Lifeflow cascading flow)
  const groups = new Map();
  flowTargets.forEach((el) => {
    const section = el.closest('section') || el.parentElement || document.body;
    if (!groups.has(section)) groups.set(section, []);
    groups.get(section).push(el);
  });

  groups.forEach((items) => {
    items.forEach((el, index) => {
      const delay = Math.min(index * 110, 550);
      el.style.setProperty('--flow-delay', `${delay}ms`);
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.14,
      rootMargin: '0px 0px -48px 0px'
    }
  );

  flowTargets.forEach((el) => observer.observe(el));

  // Smooth RAF-lerped depth parallax on ornaments & frames
  const currentOffsets = parallaxTargets.map(() => 0);
  let rafId = null;

  function tickParallax(){
    const viewportCenter = window.innerHeight * 0.5;
    let active = false;

    parallaxTargets.forEach((el, i) => {
      const speed = parseFloat(el.getAttribute('data-parallax')) || 0;
      const rect = el.getBoundingClientRect();
      const elCenter = rect.top + rect.height * 0.5;
      const targetOffset = Math.max(-28, Math.min(28, (viewportCenter - elCenter) * speed));

      currentOffsets[i] += (targetOffset - currentOffsets[i]) * 0.12;
      if (Math.abs(targetOffset - currentOffsets[i]) > 0.05) {
        active = true;
      }
      el.style.setProperty('--parallax-offset', `${currentOffsets[i].toFixed(2)}px`);
    });

    rafId = active ? window.requestAnimationFrame(tickParallax) : null;
  }

  function onScrollOrResize(){
    if (!rafId) {
      rafId = window.requestAnimationFrame(tickParallax);
    }
  }

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  onScrollOrResize();
})();

/* ============ 5. RSVP (demo only) ============ */
document.getElementById('rsvp-form').addEventListener('submit', function(e){
  e.preventDefault();
  const data = new FormData(this);
  const status = data.get('hadir');
  const count = data.get('jumlah') || 1;
  const msg = document.getElementById('rsvp-msg');
  msg.textContent =
    status === 'Saya akan datang'
      ? `Terima kasih! Konfirmasi (${status}, ${count} orang) diterima.`
      : `Terima kasih atas konfirmasinya (${status}).`;
  this.reset();

  // TODO: POST to Google Forms / Formspree / Firebase here.
});

/* ============ 6. WISHES WALL (localStorage demo) ============ */
const WISH_KEY = 'wedding-wishes-qasmal-andin';

function escapeHTML(str){
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function renderWishes(){
  const list = document.getElementById('wish-list');
  const wishes = JSON.parse(localStorage.getItem(WISH_KEY) || '[]');
  list.innerHTML = wishes.map(w =>
    `<div class="wish"><strong>${escapeHTML(w.nama)}</strong>${escapeHTML(w.pesan)}</div>`
  ).join('');
}

document.getElementById('wish-form').addEventListener('submit', function(e){
  e.preventDefault();
  const data = new FormData(this);
  const nama = String(data.get('nama') || '').trim();
  const pesan = String(data.get('pesan') || '').trim();
  if (!nama || !pesan) return;

  const wishes = JSON.parse(localStorage.getItem(WISH_KEY) || '[]');
  wishes.unshift({ nama, pesan });
  localStorage.setItem(WISH_KEY, JSON.stringify(wishes));
  this.reset();
  renderWishes();

  // TODO: replace localStorage with Firebase/Supabase for cross-device persistence.
});

renderWishes();
