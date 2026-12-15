(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (tag, cls, html) => { const el = document.createElement(tag); if (cls) el.className = cls; if (html) el.innerHTML = html; return el; };

  // Silk waves behind the hero
  const hero = document.querySelector('.hero');
  const silk = make('canvas', 'silk');
  silk.setAttribute('aria-hidden', 'true');
  hero.prepend(silk);
  const ctx = silk.getContext('2d');
  let w = 0, h = 0, push = 0.5, target = 0.5, seen = true, waving = false;
  function sizeSilk() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    w = silk.clientWidth; h = silk.clientHeight;
    silk.width = w * ratio; silk.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (calm) drawSilk(0);
  }
  function drawSilk(t) {
    push += (target - push) * 0.04;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 4;
    for (let i = 0; i < 42; i++) {
      const k = i / 42;
      ctx.beginPath();
      for (let x = 0; x <= w + 10; x += 10) {
        const u = x / w;
        const y = h * (0.2 + k * 0.6) + Math.sin(u * 5 + t / 1400 + k * 4) * 38 + Math.sin(u * 11 - t / 1900 + k * 9) * 15 + (push - 0.5) * 130 * Math.sin(u * 3.14);
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = `hsla(${255 + k * 70}, 85%, ${55 + 20 * Math.sin(k * 9 + t / 2000)}%, .13)`;
      ctx.stroke();
    }
    waving = seen && !calm;
    if (waving) requestAnimationFrame(drawSilk);
  }
  new ResizeObserver(sizeSilk).observe(silk);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen && !waving && !calm) { waving = true; requestAnimationFrame(drawSilk); }
  }).observe(hero);
  hero.addEventListener('pointermove', (e) => { target = (e.clientY - hero.getBoundingClientRect().top) / h; });

  // Internships: silk path timeline
  const experience = document.querySelector('#internships .experience');
  const trail = make('div', 'trail');
  trail.innerHTML = '<svg class="strands" aria-hidden="true"></svg>';
  const strandBox = trail.querySelector('svg');
  const stops = [...experience.querySelectorAll('.role')].map((role, i) => {
    const panel = document.getElementById(role.dataset.panel);
    const frame = panel.querySelector('.frame');
    const img = frame.querySelector('img');
    const [company, date] = [...role.querySelectorAll('span')].map((s) => s.textContent);
    const stop = make('article', `stop${i === 0 ? ' open' : ''}`,
      `<button type="button" class="stop-head" aria-expanded="${i === 0}" aria-controls="more-${i}"><span class="date">${date}</span><h3>${role.querySelector('strong').textContent}</h3><span class="company">${company}</span></button>` +
      `<div class="more" id="more-${i}"><div><div class="more-in"><div>${panel.querySelector('p').outerHTML}${panel.querySelector('.points').outerHTML}${panel.querySelector('.tags').outerHTML}</div><button type="button" class="cert-peek" aria-label="Enlarge ${frame.dataset.title}"><img src="${img.getAttribute('src')}" alt="${img.alt}" loading="lazy"></button></div></div></div>`);
    const head = stop.querySelector('.stop-head');
    const more = stop.querySelector('.more');
    more.inert = i !== 0;
    head.addEventListener('click', () => {
      const open = !stop.classList.contains('open');
      stop.classList.toggle('open', open);
      head.setAttribute('aria-expanded', open);
      more.inert = !open;
    });
    stop.querySelector('.cert-peek').addEventListener('click', () => frame.click());
    trail.append(stop);
    return stop;
  });
  experience.after(trail);
  experience.classList.add('booked');

  const svgNs = 'http://www.w3.org/2000/svg';
  const strands = [['#a78bfa', 3, -4, 0.9], ['#f472b6', 2, 0, 0.9], ['#6fd6ff', 1.5, 4, 0.7], ['#c4b2ff', 1, 8, 0.6]].map(([colour, size, shift, alpha]) => {
    const path = document.createElementNS(svgNs, 'path');
    path.setAttribute('stroke', colour);
    path.setAttribute('stroke-width', size);
    path.setAttribute('opacity', alpha);
    path.setAttribute('pathLength', '1');
    path.setAttribute('fill', 'none');
    path.style.strokeDasharray = '1 2';
    strandBox.append(path);
    return { path, shift };
  });
  function weaveTrail() {
    const ys = stops.map((s) => s.offsetTop + 27);
    const bottom = ys[ys.length - 1];
    strands.forEach(({ path, shift }) => {
      let d = `M ${23 + shift} 0`;
      let prev = 0;
      [...ys, bottom + 20].forEach((y, i) => {
        const side = i % 2 ? 1 : -1;
        d += ` C ${23 + shift + side * 9} ${prev + (y - prev) * 0.35}, ${23 + shift - side * 9} ${prev + (y - prev) * 0.65}, ${23 + shift} ${y}`;
        prev = y;
      });
      path.setAttribute('d', d);
    });
    strandBox.style.height = `${bottom + 20}px`;
    drawTrail();
  }
  function drawTrail() {
    const box = trail.getBoundingClientRect();
    const progress = calm ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.8 - box.top) / box.height));
    strands.forEach(({ path }) => { path.style.strokeDashoffset = 1 - progress; });
  }
  new ResizeObserver(weaveTrail).observe(trail);
  addEventListener('scroll', drawTrail, { passive: true });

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

  // Certificates: pegged on a silk thread
  const certSection = document.getElementById('certificates');
  const certFrames = [...certSection.querySelectorAll('.frame')];
  [...certSection.children].forEach((child) => { if (child.tagName !== 'H2') child.classList.add('booked'); });
  const chips = make('div', 'filters', '<button type="button" class="btn" data-show="all" aria-pressed="true">All</button><button type="button" class="btn" data-show="data" aria-pressed="false">Data analytics</button><button type="button" class="btn" data-show="programmes" aria-pressed="false">Programmes and events</button>');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Filter certificates');
  certSection.querySelector('h2').after(chips);
  const threadWrap = make('div', 'threadwrap', '<div class="string" tabindex="0" aria-label="Certificates. Scroll sideways."><div class="pegs"></div></div><div class="pager"><button type="button" class="btn">Earlier</button><span></span><button type="button" class="btn">More</button></div>');
  chips.after(threadWrap);
  const string = threadWrap.querySelector('.string');
  const pegs = threadWrap.querySelector('.pegs');
  const [stringPrev, stringNext] = threadWrap.querySelectorAll('.pager .btn');
  function loadThread(group) {
    const list = certFrames.filter((f) => group === 'all' || f.dataset.group === group);
    pegs.replaceChildren(...list.map((frame) => {
      const img = frame.querySelector('img');
      const peg = make('button', 'peg', `<img src="${img.getAttribute('src')}" alt="" loading="lazy"><span>${frame.dataset.title}</span>`);
      peg.type = 'button';
      peg.setAttribute('aria-label', `Open ${frame.dataset.title}`);
      peg.addEventListener('click', () => frame.click());
      return peg;
    }));
    threadWrap.querySelector('.pager span').textContent = `${list.length} certificates`;
    string.scrollLeft = 0;
  }
  chips.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    chips.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === button));
    loadThread(button.dataset.show);
  });
  stringPrev.addEventListener('click', () => string.scrollBy({ left: -string.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' }));
  stringNext.addEventListener('click', () => string.scrollBy({ left: string.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' }));
  loadThread('all');

  // Education: level up bar, oldest school first
  const eduGrid = document.querySelector('#education .grid');
  const schools = [...eduGrid.querySelectorAll('.school')].reverse();
  const ladder = make('div', 'ladder',
    `<div class="track"><div class="fill"></div>${schools.map((_, i) => `<span class="node ${i === schools.length - 1 ? 'now' : 'done'}" style="left:${i * 100 / (schools.length - 1)}%">${i + 1}</span>`).join('')}</div>` +
    `<div class="levels">${schools.map((card, i) => {
      const logo = card.querySelector('.logo img');
      const [school, years] = [...card.querySelectorAll('p')].map((p) => p.textContent);
      return `<div class="level${i === schools.length - 1 ? ' now' : ''}"><img src="${logo.getAttribute('src')}" alt="${logo.alt}"><h3>Level ${i + 1}: ${card.querySelector('h3').textContent}</h3><span>${school} · ${years}</span></div>`;
    }).join('')}</div>`);
  eduGrid.after(ladder);
  eduGrid.classList.add('booked');
  const fill = ladder.querySelector('.fill');
  new IntersectionObserver(([entry], watcher) => {
    if (!entry.isIntersecting) return;
    fill.style.width = '88%';
    watcher.disconnect();
  }, { threshold: 0.4 }).observe(ladder);

  // Technical skills: each card becomes a small keyboard
  const hues = ['#a78bfa', '#f472b6', '#6fd6ff', '#5eead4', '#fbbf24', '#fb923c'];
  document.querySelectorAll('#skills .skill-group').forEach((card, i) => {
    const list = card.querySelector('.tags');
    const keys = make('div', 'keys', [...list.children].map((li) => `<span class="key" tabindex="0"><span>${li.textContent}</span></span>`).join(''));
    card.classList.remove('lift');
    card.style.setProperty('--c', hues[i % hues.length]);
    list.replaceWith(keys);
  });
  document.getElementById('skills').addEventListener('touchstart', () => {}, { passive: true });

  // Volunteering: paint strokes, order ticket, terminal typing
  const [artist, chef, research] = document.querySelectorAll('.activity');
  artist.insertAdjacentHTML('afterbegin', '<svg class="paint" viewBox="0 0 240 280" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" stroke="#e0489f" d="M-20 200 C60 150 130 240 260 170"/><path pathLength="1" stroke="#6a4dff" d="M-20 245 C70 210 150 290 260 225"/><path pathLength="1" stroke="#22a7d8" d="M-20 160 C80 200 160 110 260 125"/></svg>');
  chef.querySelector('p:last-child').classList.add('sr');
  chef.insertAdjacentHTML('beforeend', '<span class="slot" aria-hidden="true"><span class="ticket"><span>Festival dishes<span>cook</span></span><span>MasterChef<span>organise</span></span><span>Mismatch<span>organise</span></span><span>Food events<span>help</span></span></span></span>');
  const about = research.querySelector('p:last-child');
  const line = `> ${about.textContent}`;
  about.classList.add('sr');
  research.insertAdjacentHTML('beforeend', `<span class="code" aria-hidden="true"><span class="ghost">${line}_</span><span class="typed">${line}</span></span>`);
  const typed = research.querySelector('.typed');
  let timer;
  function type(on) {
    clearInterval(timer);
    if (!on || calm) { typed.textContent = line; return; }
    let n = 2;
    typed.textContent = '> _';
    timer = setInterval(() => {
      n++;
      typed.textContent = `${line.slice(0, n)}_`;
      if (n >= line.length) clearInterval(timer);
    }, 35);
  }
  [artist, chef, research].forEach((card) => {
    let touch = false;
    card.tabIndex = 0;
    const set = (on) => {
      if (card.classList.contains('on') === on) return;
      card.classList.toggle('on', on);
      if (card === research) type(on);
    };
    card.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse'; });
    card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') set(true); });
    card.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') set(false); });
    card.addEventListener('focus', () => { if (card.matches(':focus-visible')) set(true); });
    card.addEventListener('blur', () => set(false));
    card.addEventListener('click', () => { if (touch) set(!card.classList.contains('on')); });
  });
})();
