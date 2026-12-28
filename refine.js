(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // scroll reveal: every section heading and its pieces rise in once
  const groups = [
    ['main .nx h2, #projects h2', 0],
    ['.job', 0.05], ['.lv > div', 0.12], ['.sk', 0.08], ['.act', 0.12],
    ['.fan', 0], ['.gcap', 0], ['.lines', 0], ['.end .e', 0], ['.end > p:not(.e)', 0.1]
  ];
  const targets = [];
  groups.forEach(([sel, step]) => {
    $$(sel).forEach((el, i) => {
      el.classList.add('rv');
      el.style.setProperty('--d', `${(i * step).toFixed(2)}s`);
      targets.push(el);
    });
  });
  const path = document.querySelector('.path');
  if (path) targets.push(path);
  if (!('IntersectionObserver' in window) || calm) {
    targets.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((el) => io.observe(el));
  }

  // hero chips drift a little with the pointer
  const stage = document.querySelector('.stage');
  if (stage && !calm && matchMedia('(pointer: fine)').matches) {
    let raf = 0;
    addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        stage.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3));
        stage.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3));
      });
    }, { passive: true });
  }
})();
