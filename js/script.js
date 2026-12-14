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

/* ============ 4. RSVP (demo only) ============ */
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

/* ============ 5. WISHES WALL (localStorage demo) ============ */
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
