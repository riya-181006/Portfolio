(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (tag, cls, html) => { const el = document.createElement(tag); if (cls) el.className = cls; if (html) el.innerHTML = html; return el; };

  // Projects: expanding panels
  const projectGrid = document.querySelector('#projects .grid');
  projectGrid.classList.add('booked');
  const strip = make('div', 'pstrip');
  strip.setAttribute('role', 'group');
  strip.setAttribute('aria-label', 'Projects. Use the arrow keys to move between them.');
  projectGrid.after(strip);
  const kinds = { mobile: 'Mobile', web: 'Web', ai: 'AI' };
  let open = 0;
  const lens = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6"/></svg>';
  function openPanel(i) {
    open = i;
    [...strip.children].forEach((el, n) => el.classList.toggle('on', n === i));
  }
  function loadProjects() {
    strip.replaceChildren(...[...projectGrid.querySelectorAll('.project')].filter((card) => !card.hidden).map((card, i) => {
      const frame = card.querySelector('.frame');
      const img = frame.querySelector('img');
      const title = card.querySelector('h3').textContent;
      const el = make('div', 'pslice',
        `<span class="side">${title}</span><img src="${img.getAttribute('src')}" alt="${img.alt}" draggable="false">` +
        `<div class="cap"><span class="kind">${kinds[card.dataset.kind]}</span><h3>${title}</h3><p>${card.querySelector('p').textContent}</p>${card.querySelector('.tags').outerHTML}<span class="acts"><a class="textlink" href="${card.querySelector('a.btn').href}" target="_blank" rel="noopener">View repository</a><button type="button" class="pz" aria-label="Enlarge ${title}">${lens}</button></span></div>`);
      el.tabIndex = 0;
      el.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) openPanel(i); });
      el.addEventListener('focus', () => openPanel(i));
      el.addEventListener('click', (e) => {
        if (e.target.closest('a, .pz')) return;
        openPanel(i);
        if (matchMedia('(max-width: 700px)').matches) setTimeout(() => el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }), 520);
      });
      el.querySelector('.pz').addEventListener('click', () => frame.click());
      el.addEventListener('keydown', (e) => {
        const next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!next || e.target !== el) return;
        e.preventDefault();
        const to = Math.max(0, Math.min(strip.children.length - 1, i + next));
        strip.children[to].focus();
      });
      return el;
    }));
    openPanel(0);
  }
  document.querySelectorAll('.filter').forEach((button) => button.addEventListener('click', loadProjects));
  loadProjects();

})();
