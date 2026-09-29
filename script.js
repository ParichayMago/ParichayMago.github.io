const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuToggle?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('is-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();

const heroVideo = document.querySelector('#hero-video');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (heroVideo) {
  if (!reducedMotion.matches) {
    // Autoplay is best-effort; the poster remains visible if a browser blocks it.
    heroVideo.play().catch(() => {});
  }

  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) heroVideo.pause();
  });
}
