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

/* ============ 4. SCROLL REVEAL & DEPTH PARALLAX ============ */
(function(){
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flowTargets = Array.from(document.querySelectorAll('[data-flow]'));
  const parallaxTargets = Array.from(document.querySelectorAll('[data-parallax]'));

  if (prefersReduced || !('IntersectionObserver' in window)) {
    flowTargets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('flow-ready');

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

/* ============ 5. AMPLOP DIGITAL TOGGLE & COPY ============ */
(function(){
  const toggleBtn = document.getElementById('toggle-gift-cards');
  const panel = document.getElementById('gift-cards-panel');

  if (toggleBtn && panel) {
    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
      panel.hidden = isExpanded;
    });
  }

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || '';
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const temp = document.createElement('textarea');
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }

      const original = btn.textContent;
      btn.textContent = 'Copied';
      btn.classList.add('is-copied');
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('is-copied');
      }, 1600);
    });
  });
})();

/* ============ 6. RSVP (demo only) ============ */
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
});

/* ============ 7. WISHES WALL (localStorage demo) ============ */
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
});

/* ============ 8. CODE-CONTROLLED FALLING LEAVES ============ */
const FALLING_LEAVES_CONFIG = {
  enabled: true,
  scope: 'all',
  countDesktop: 12,
  countMobile: 7,
  opacityMaroon: 0.24,
  opacityCream: 0.16,
  speedY: [0.35, 0.9],
  swaySpeed: [0.008, 0.02],
  colorsMaroon: ['#EAD7A1', '#C9A227', '#F5F1E8'],
  colorsCream:  ['#6B1E2E', '#8F3B4A', '#9A7B3A']
};

(function initFallingLeaves(){
  const cfg = FALLING_LEAVES_CONFIG;
  if (!cfg.enabled) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'falling-leaves-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const coverEl = document.getElementById('cover');
  const maroonSections = Array.from(document.querySelectorAll('.tone-maroon'));

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let leaves = [];

  function rand(min, max){
    return min + Math.random() * (max - min);
  }

  function createLeaf(randomY = false){
    return {
      x: rand(0, width || window.innerWidth),
      y: randomY ? rand(-height, height) : rand(-60, -15),
      size: rand(7, 14),
      speedY: rand(cfg.speedY[0], cfg.speedY[1]),
      swayAmp: rand(10, 26),
      swaySpeed: rand(cfg.swaySpeed[0], cfg.swaySpeed[1]),
      phase: rand(0, Math.PI * 2),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-0.015, 0.015),
      seed: Math.floor(Math.random() * 100)
    };
  }

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = width < 600 ? cfg.countMobile : cfg.countDesktop;
    if (!leaves.length) {
      leaves = Array.from({ length: targetCount }, () => createLeaf(true));
    } else if (leaves.length !== targetCount) {
      leaves = leaves.slice(0, targetCount);
      while (leaves.length < targetCount) leaves.push(createLeaf(true));
    }
  }

  function isPointOverMaroon(x, y){
    const coverOpen = coverEl && coverEl.classList.contains('is-hidden');
    if (coverEl && !coverOpen) {
      const r = coverEl.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    }

    return maroonSections.some((sec) => {
      const r = sec.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
  }

  function shouldShowCanvas(){
    if (document.hidden) return false;
    const coverOpen = !coverEl || coverEl.classList.contains('is-hidden');

    if (cfg.scope === 'all') return true;
    if (cfg.scope === 'cover') return !coverOpen;
    if (cfg.scope === 'maroon') {
      if (!coverOpen) return true;
      const vh = window.innerHeight;
      return maroonSections.some((sec) => {
        const r = sec.getBoundingClientRect();
        return r.bottom > 0 && r.top < vh;
      });
    }
    return false;
  }

  function drawLeaf(leaf){
    const swayX = Math.sin(leaf.phase) * leaf.swayAmp;
    const drawX = leaf.x + swayX;
    const overMaroon = isPointOverMaroon(drawX, leaf.y);

    if (cfg.scope === 'maroon' && !overMaroon) return;

    const palette = overMaroon ? cfg.colorsMaroon : cfg.colorsCream;
    const color = palette[leaf.seed % palette.length];
    const alpha = overMaroon ? cfg.opacityMaroon : cfg.opacityCream;

    ctx.save();
    ctx.translate(drawX, leaf.y);
    ctx.rotate(leaf.rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;

    ctx.beginPath();
    ctx.moveTo(0, -leaf.size * 0.6);
    ctx.quadraticCurveTo(leaf.size * 0.65, 0, 0, leaf.size * 0.65);
    ctx.quadraticCurveTo(-leaf.size * 0.65, 0, 0, -leaf.size * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function frame(){
    const visible = shouldShowCanvas();
    canvas.classList.toggle('is-active', visible);

    if (visible) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < leaves.length; i++) {
        const leaf = leaves[i];
        leaf.y += leaf.speedY;
        leaf.phase += leaf.swaySpeed;
        leaf.rot += leaf.rotSpeed;

        if (leaf.y > height + 30) leaves[i] = createLeaf(false);
        drawLeaf(leaf);
      }
    }

    rafId = window.requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId) {
      rafId = window.requestAnimationFrame(frame);
    }
  });

  rafId = window.requestAnimationFrame(frame);
})();

/* ============ 9. WEDDING COUNTDOWN (WIB / +07:00) ============ */
(function initCountdown(){
  const targetMs = new Date('2027-01-30T08:00:00+07:00').getTime();
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const doneEl = document.getElementById('cd-done');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  function pad(n){ return String(n).padStart(2, '0'); }

  function update(){
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      if (doneEl) doneEl.hidden = false;
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    daysEl.textContent = String(Math.floor(totalSec / 86400));
    hoursEl.textContent = pad(Math.floor((totalSec % 86400) / 3600));
    minutesEl.textContent = pad(Math.floor((totalSec % 3600) / 60));
    secondsEl.textContent = pad(totalSec % 60);
  }

  update();
  window.setInterval(update, 1000);
})();

/* ============ 10. TYPEWRITER FOR OPENING PRAYER & AR-RUM VERSE ============ */
(function initTypewriter(){
  const targets = Array.from(document.querySelectorAll('[data-typewriter]'));
  if (!targets.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const items = targets.map((el) => {
    const rawText = el.textContent.replace(/\s+/g, ' ').trim();
    const refText = el.getAttribute('data-typewriter-ref') || '';
    const refEl = refText ? document.createElement('span') : null;
    if (refEl) {
      refEl.className = 'verse__ref';
      refEl.textContent = refText;
    }

    if (prefersReduced) {
      el.textContent = rawText;
      if (refEl) el.appendChild(refEl);
      return null;
    }

    // Reserve approximate height so layout doesn't jump when typing starts
    el.style.minHeight = `${el.offsetHeight}px`;
    el.textContent = '';
    el.dataset.typedDone = '0';

    return { el, rawText, refEl };
  }).filter(Boolean);

  if (!items.length) return;

  function typeElement(item, speedMs = 26, onDone){
    const { el, rawText, refEl } = item;
    if (el.dataset.typedDone === '1') {
      if (onDone) onDone();
      return;
    }
    el.dataset.typedDone = '1';
    el.classList.add('is-typing');

    let i = 0;
    function step(){
      i += 1;
      el.textContent = rawText.slice(0, i);
      if (i < rawText.length) {
        const ch = rawText[i - 1];
        const delay = (ch === '.' || ch === ',' || ch === ';') ? speedMs * 4 : speedMs;
        window.setTimeout(step, delay);
      } else {
        if (refEl) {
          el.appendChild(document.createTextNode(' '));
          el.appendChild(refEl);
        }
        window.setTimeout(() => {
          el.classList.remove('is-typing');
          el.style.minHeight = '';
          if (onDone) onDone();
        }, 450);
      }
    }
    step();
  }

  const prayerItem = items.find((x) => x.el.classList.contains('opening-prayer'));
  const verseItem  = items.find((x) => x.el.classList.contains('verse'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);

        if (entry.target === prayerItem?.el) {
          typeElement(prayerItem, 24, () => {
            if (verseItem && verseItem.el.dataset.typedDone !== '1') {
              const rect = verseItem.el.getBoundingClientRect();
              if (rect.top < window.innerHeight * 0.9) {
                typeElement(verseItem, 18);
              }
            }
          });
        } else if (entry.target === verseItem?.el) {
          const startVerse = () => typeElement(verseItem, 18);
          if (prayerItem && prayerItem.el.dataset.typedDone !== '1') {
            // Wait briefly if user scrolled fast past prayer
            window.setTimeout(startVerse, 350);
          } else {
            startVerse();
          }
        }
      });
    },
    { threshold: 0.25 }
  );

  items.forEach((item) => observer.observe(item.el));
})();
renderWishes();
