// Test sayfaları için ortak yardımcılar (ana dünyada çalışır).
window.__result = 'none';
window.__log = [];
window.log = (s) => { window.__log.push(s); };
window.isShown = (el) => !!el && el.isConnected && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
window.lock = () => { document.documentElement.style.overflow = 'hidden'; document.body.style.overflow = 'hidden'; };
window.unlock = () => { document.documentElement.style.overflow = ''; document.body.style.overflow = ''; };
window.later = (ms, fn) => setTimeout(fn, ms);
// Kaydırılabilir olsun diye uzun içerik
document.addEventListener('DOMContentLoaded', () => {
  const filler = document.createElement('div');
  filler.innerHTML = '<p>Lorem ipsum dolor sit amet.</p>'.repeat(200);
  document.body.appendChild(filler);
});
window.__state = (sel) => ({
  result: window.__result,
  log: window.__log,
  bannerShown: isShown(document.querySelector(sel)),
  htmlOverflow: getComputedStyle(document.documentElement).overflowY,
  bodyOverflow: getComputedStyle(document.body).overflowY,
  adzeroNames: !!document.querySelector('[id*="adzero" i],[class*="adzero" i]'),
});
