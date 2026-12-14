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
  }).catch(()=>{});
});

/* ============ 3. MUSIC TOGGLE ============ */
document.getElementById('music-toggle').addEventListener('click', function(){
  const audio = document.getElementById('bg-music');
  if (audio.paused) {
    audio.play();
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
  const msg = document.getElementById('rsvp-msg');
  msg.textContent =
    data.get('hadir') === 'hadir'
      ? `Terima kasih! Konfirmasi hadir (${data.get('jumlah') || 1} orang) diterima.`
      : 'Terima kasih atas konfirmasinya.';
  this.reset();

  // TODO: POST to Google Forms / Formspree / Firebase here.
});

/* ============ 5. WISHES WALL (localStorage demo) ============ */
const WISH_KEY = 'wedding-wishes';
function renderWishes(){
  const list = document.getElementById('wish-list');
  const wishes = JSON.parse(localStorage.getItem(WISH_KEY) || '[]');
  list.innerHTML = wishes.map(w =>
    `<div class="wish"><strong>${w.nama}</strong>${w.pesan}</div>`
  ).join('');
}
document.getElementById('wish-form').addEventListener('submit', function(e){
  e.preventDefault();
  const data = new FormData(this);
  const wishes = JSON.parse(localStorage.getItem(WISH_KEY) || '[]');
  wishes.unshift({ nama: data.get('nama'), pesan: data.get('pesan') });
  localStorage.setItem(WISH_KEY, JSON.stringify(wishes));
  this.reset();
  renderWishes();

  // TODO: replace localStorage with Firebase/Supabase for cross-device persistence.
});
renderWishes();
