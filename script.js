// Show the expected file name when a picture is not in the images folder yet
document.querySelectorAll('.frame img, .logo img').forEach((img) => {
  const markMissing = () => img.parentElement.classList.add('missing');
  img.addEventListener('error', markMissing);
  img.addEventListener('load', () => img.parentElement.classList.remove('missing'));
  if (img.complete && img.naturalWidth === 0) markMissing();
});

// Internships: hover, focus or tap a role to show its details
const roles = document.querySelectorAll('.role');
function showRole(role) {
  roles.forEach((r) => {
    const on = r === role;
    r.classList.toggle('active', on);
    r.setAttribute('aria-pressed', on);
    document.getElementById(r.dataset.panel).classList.toggle('active', on);
  });
}
roles.forEach((role) => {
  ['mouseenter', 'focus', 'click'].forEach((type) => role.addEventListener(type, () => showRole(role)));
});

// Project filter
const filters = document.querySelectorAll('.filter');
filters.forEach((button) => {
  button.addEventListener('click', () => {
    filters.forEach((b) => b.setAttribute('aria-pressed', b === button));
    document.querySelectorAll('.project').forEach((card) => {
      card.hidden = button.dataset.filter !== 'all' && card.dataset.kind !== button.dataset.filter;
    });
  });
});

// Large picture viewer
const viewer = document.querySelector('.viewer');
const viewerImg = viewer.querySelector('img');
const viewerTitle = viewer.querySelector('#viewer-title');
const viewerMark = viewer.querySelector('.mark');
const viewerLink = viewer.querySelector('.textlink');
const prev = viewer.querySelector('[data-act="prev"]');
const next = viewer.querySelector('[data-act="next"]');
let set = [];
let index = 0;

function render() {
  const frame = set[index];
  const img = frame.querySelector('img');
  viewerImg.src = img.getAttribute('src');
  viewerImg.alt = img.alt;
  viewerTitle.textContent = frame.dataset.title;
  viewerMark.textContent = frame.dataset.mark;
  viewerLink.hidden = !frame.dataset.verify;
  if (frame.dataset.verify) viewerLink.href = frame.dataset.verify;
  prev.hidden = next.hidden = set.length < 2;
}

function step(amount) {
  index = (index + amount + set.length) % set.length;
  render();
}

document.querySelectorAll('.frame').forEach((frame) => {
  frame.addEventListener('click', () => {
    if (frame.classList.contains('missing')) return;
    set = [...document.querySelectorAll(`.frame[data-group="${frame.dataset.group}"]`)]
      .filter((f) => !f.classList.contains('missing') && !f.closest('[hidden]'));
    index = set.indexOf(frame);
    render();
    viewer.showModal();
    document.body.style.overflow = 'hidden';
  });
});

prev.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
viewer.querySelector('[data-act="close"]').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => { document.body.style.overflow = ''; });
viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', (event) => {
  if (set.length < 2) return;
  if (event.key === 'ArrowLeft') step(-1);
  if (event.key === 'ArrowRight') step(1);
});

// Scroll progress bar and current section in the menu
const progress = document.querySelector('.progress');
const links = [...document.querySelectorAll('nav a')];
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  let current = null;
  links.forEach((link) => {
    if (document.querySelector(link.getAttribute('href')).getBoundingClientRect().top < window.innerHeight * 0.4) current = link;
  });
  if (max > 0 && window.scrollY >= max - 2) current = links[links.length - 1];
  links.forEach((link) => link.classList.toggle('current', link === current));
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
