const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Dark / Light switch in the top bar. Follows the device until someone flips it, then remembers.
   The slide itself is CSS: the thumb's position comes from the theme, so it never jumps on page load. */
const root = document.documentElement;
const toggles = $$('.theme-toggle');
const deviceDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme || (deviceDark.matches ? 'dark' : 'light')) === 'dark';
const syncToggles = () => toggles.forEach((t) => t.setAttribute('aria-checked', String(isDark())));
syncToggles();
deviceDark.addEventListener('change', syncToggles);
let themeTimer;
toggles.forEach((t) => t.addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  root.classList.add('theme-anim'); // page colours ease across while the thumb slides
  root.dataset.theme = next;
  try { localStorage.setItem('bpe-theme', next); } catch (e) {}
  syncToggles();
  clearTimeout(themeTimer);
  themeTimer = setTimeout(() => root.classList.remove('theme-anim'), 700);
}));

/* Mobile menu */
const menuBtn = $('.menu-btn');
const nav = $('#site-nav');
function setMenu(open) {
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Close' : 'Menu';
  nav.classList.toggle('is-open', open);
}
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* Header slides away while scrolling down, comes back on the first scroll up */
const header = $('.site-header');
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  if (Math.abs(y - lastY) < 8) return;
  const down = y > lastY && y > 200; // stay put near the top of the page
  header.classList.toggle('is-hidden', down && !nav.classList.contains('is-open'));
  lastY = y;
}, { passive: true });
header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

/* Nine chapters: sticky photo follows the chapter in view (desktop) */
const chapters = $$('.chapter');
const frame = $('.stage-frame');
const stageImgs = chapters.map((li) => {
  const src = li.querySelector('img');
  const img = document.createElement('img');
  img.alt = '';
  img.decoding = 'async';
  img.dataset.src = src.getAttribute('src');
  if (src.srcset) img.dataset.srcset = src.getAttribute('srcset');
  frame.append(img);
  return img;
});
// Load a chapter photo only when it (or the one before it) is shown; phones use the inline photos instead
const wide = matchMedia('(min-width: 960px)');
function loadStage(img) {
  if (!img || img.src || !wide.matches) return;
  if (img.dataset.srcset) { img.sizes = '45vw'; img.srcset = img.dataset.srcset; }
  img.src = img.dataset.src;
}
const stageNum = $('.stage-num');
const stageName = $('.stage-name');
function activate(i) {
  loadStage(stageImgs[i]);
  loadStage(stageImgs[i + 1]);
  chapters.forEach((c, j) => c.classList.toggle('is-active', j === i));
  stageImgs.forEach((img, j) => img.classList.toggle('is-active', j === i));
  stageNum.textContent = String(i + 1);
  stageName.textContent = chapters[i].querySelector('h3').textContent;
}
activate(0);
const chapterObserver = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && activate(Number(e.target.dataset.chapter))),
  { rootMargin: '-50% 0px -50% 0px' }
);
chapters.forEach((c) => chapterObserver.observe(c));

/* Gallery filter + lightbox */
const shots = $$('.masonry li');
const filterBtns = $$('.filters button');
filterBtns.forEach((b) =>
  b.addEventListener('click', () => {
    filterBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    shots.forEach((li) => { li.hidden = b.dataset.filter !== 'all' && li.dataset.cat !== b.dataset.filter; });
  })
);
const lightbox = $('#lightbox');
const lbImg = $('#lb-img');
const lbCap = $('#lb-cap');
let current = 0;
const visibleShots = () => shots.filter((li) => !li.hidden);
function showShot(i) {
  const list = visibleShots();
  current = (i + list.length) % list.length;
  const img = list[current].querySelector('img');
  lbImg.src = img.dataset.full || img.src;
  lbImg.alt = img.alt;
  lbCap.textContent = img.alt;
}
shots.forEach((li) =>
  li.querySelector('.shot').addEventListener('click', () => {
    showShot(visibleShots().indexOf(li));
    lightbox.showModal();
  })
);
$('.lb-prev').addEventListener('click', () => showShot(current - 1));
$('.lb-next').addEventListener('click', () => showShot(current + 1));
lightbox.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') showShot(current - 1);
  if (e.key === 'ArrowRight') showShot(current + 1);
});
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

/* Demo mode: every call, message, enquiry and booking opens the pitch dialog. Nothing is sent. */
const demo = $('#demo');
const demoAction = $('#demo-action');
function openDemo(label, does) {
  demoAction.textContent = does
    ? `“${label}” is switched off in this preview. On the live site it will ${does}.`
    : 'Calls, email and the enquiry form are switched off in this preview, so nothing is sent anywhere.';
  setMenu(false);
  demo.showModal();
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-demo]');
  if (!el) return;
  e.preventDefault();
  openDemo(el.dataset.demo, el.dataset.demoDoes);
});
$('#enquiry').addEventListener('submit', (e) => {
  e.preventDefault();
  openDemo('Send enquiry', 'email these details straight to the studio inbox');
});
demo.addEventListener('click', (e) => { if (e.target === demo) demo.close(); });
