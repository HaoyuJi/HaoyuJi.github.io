(() => {
  const zh = document.documentElement.lang.startsWith('zh');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menu = document.querySelector('.mobile-menu');
  const header = document.querySelector('.topbar');
  const switcher = document.querySelector('[data-lang-switch]');
  const languageHref = switcher.getAttribute('href');
  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }
  menu.addEventListener('click', () => {
    const opened = document.body.classList.toggle('menu-open');
    menu.setAttribute('aria-expanded', String(opened));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
      closeMenu();
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.topbar') || event.target.closest('nav a')) closeMenu();
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target) && document.body.classList.contains('menu-open')) closeMenu();
  });
  function syncLanguageLink() {
    switcher.setAttribute('href', languageHref + location.search + location.hash);
  }
  syncLanguageLink();
  window.addEventListener('hashchange', syncLanguageLink);

  const featured = document.getElementById('featured');
  // Share just the clicked illustration with its paper page. Do not capture
  // off-screen thumbnails or keep a transition name in the back/forward cache.
  function shareFigure(transition, otherUrl) {
    if (reduced.matches || !transition || !otherUrl) return;
    const path = new URL(otherUrl).pathname;
    const figure = featured
      ? [...document.querySelectorAll('.thumb')].find(a => a.pathname === path && a.offsetWidth)
      : document.querySelector('.paper-mast .figure-trigger');
    if (!figure) return;
    const rect = figure.getBoundingClientRect();
    if (rect.bottom < header.offsetHeight || rect.top > innerHeight) return;
    figure.style.viewTransitionName = 'paper-figure';
    const clean = () => figure.style.removeProperty('view-transition-name');
    transition.finished.then(clean, clean);
  }
  window.addEventListener('pageswap', e => shareFigure(e.viewTransition, e.activation?.entry.url));
  window.addEventListener('pagereveal', e => shareFigure(e.viewTransition, window.navigation?.activation?.from?.url));
  const nav = [...document.querySelectorAll('#main-nav a')];
  const sections = featured ? nav.map(link => document.querySelector(link.hash)) : [];
  let pending = false;
  let activeId = '';
  function onScroll() {
    pending = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const fraction = max > 0 ? Math.max(0, Math.min(scrollY / max, 1)) : 0;
    const edge = header.offsetHeight + 46;
    const current = fraction > .998 ? sections.at(-1) :
      sections.filter(section => section.getBoundingClientRect().top <= edge).at(-1) || sections[0];
    header.style.setProperty('--read', fraction);
    header.classList.toggle('scrolled', scrollY > 16);
    if (!featured) return;
    if (current.id === activeId) return;
    activeId = current.id;
    for (const link of nav) {
      if (link.hash === '#' + activeId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function trackPage() {
    if (!pending) requestAnimationFrame(onScroll);
    pending = true;
  }
  window.addEventListener('scroll', trackPage, { passive: true });
  window.addEventListener('resize', trackPage);
  if ('ResizeObserver' in window) new ResizeObserver(trackPage).observe(document.body);
  trackPage();
  if (!featured) return;

  const copyButton = document.querySelector('.copy-email');
  if (navigator.clipboard?.writeText) {
    const email = document.querySelector('.email a').textContent.trim();
    const status = document.querySelector('.email-feedback');
    let timer;
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(email);
        status.textContent = zh ? '已复制' : 'Copied';
        copyButton.classList.add('copied');
      } catch {
        status.textContent = zh ? '请选中邮箱地址复制' : 'Select the address to copy';
      }
      timer = setTimeout(() => {
        status.textContent = '';
        copyButton.classList.remove('copied');
      }, 2200);
    });
  }

  const all = document.getElementById('all');
  const publications = document.getElementById('publications');
  const toggles = document.querySelectorAll('[data-view]');
  const filters = document.querySelector('.filters');
  const search = filters.querySelector('input');
  const year = filters.elements.namedItem('year');
  const role = filters.elements.namedItem('role');
  const result = document.querySelector('.filter-status');
  const rows = [...all.querySelectorAll('.paper-card')].map(node => ({
    node, text: (node.textContent + ' ' + node.dataset.venue).toLowerCase(), year: node.dataset.year, role: node.dataset.role
  }));
  filters.hidden = false;

  function applyFilters() {
    const words = search.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for (const row of rows) {
      const matchesRole = !role.value || role.value === row.role ||
        (role.value === 'first' && row.role === 'co-first');
      row.node.hidden = !matchesRole || (year.value && year.value !== row.year) ||
        !words.every(word => row.text.includes(word));
      if (!row.node.hidden) count++;
    }
    const message = zh ? '找到 ' + count + ' 篇论文' : count + (count === 1 ? ' paper' : ' papers');
    result.textContent = count === rows.length ? '' : message;
    if (!count) result.textContent = zh ? '没有匹配的论文，请更换关键词或重置筛选。' : 'No papers found. Try another search or reset the filters.';
    filters.querySelector('button').disabled = !search.value && !role.value && !year.value;
  }
  function setView(full) {
    featured.hidden = full;
    all.hidden = !full;
    for (const toggle of toggles) {
      if (toggle.dataset.view === (full ? 'all' : 'featured')) toggle.setAttribute('aria-current', 'true');
      else toggle.removeAttribute('aria-current');
    }
    applyFilters();
  }
  function restoreView(event) {
    const params = new URLSearchParams(location.search);
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('details')) target.open = true;
    const selectingList = ['#featured','#all','#first'].includes(location.hash);
    if (event && location.hash && !selectingList && event.type === 'hashchange') return;
    search.value = params.get('q') || '';
    year.value = params.get('year') || '';
    role.value = location.hash === '#first' ? 'first' : params.get('role') || '';
    const explicitFull = location.hash === '#first' || location.hash === '#all';
    const hasFilters = !!(search.value || role.value || year.value);
    setView(location.hash !== '#featured' && (explicitFull || hasFilters || history.state?.all === true));
  }
  function writeState(hash, push) {
    const url = new URL(location.href);
    const fields = {q: search.value, year: year.value, role: role.value};
    for (const [key,value] of Object.entries(fields)) {
      if (value && hash === '#all') url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    url.hash = hash;
    if (url.href !== location.href) {
      history[push ? 'pushState' : 'replaceState']({all:hash !== '#featured'},'',url);
    }
    syncLanguageLink();
  }
  restoreView();
  window.addEventListener('hashchange', restoreView);
  window.addEventListener('popstate', event => {
    if (event.state || !location.hash || ['#publications','#featured','#first','#all'].includes(location.hash)) restoreView(event);
  });
  filters.addEventListener('submit', event => event.preventDefault());
  filters.addEventListener('input', () => {
    applyFilters();
    writeState('#all', false);
  });
  filters.addEventListener('reset', () => {
    requestAnimationFrame(() => {
      applyFilters();
      writeState('#all', false);
      search.focus({preventScroll:true});
    });
  });
  for (const toggle of document.querySelectorAll('[data-view],[data-jump]')) {
    toggle.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const hash = toggle.hash;
      const target = document.querySelector(hash);
      if (target?.matches('details')) {
        target.open = true;
        return;
      }
      event.preventDefault();
      search.value = '';
      year.value = '';
      role.value = hash === '#first' ? 'first' : '';
      writeState(hash, true);
      setView(hash !== '#featured');
      if (toggle.dataset.jump) {
        publications.focus({preventScroll:true});
        publications.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
      }
    });
  }

  if (!reduced.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!reduced.matches) entry.target.animate(
          [{opacity:.25,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],
          {duration:520,easing:'cubic-bezier(.2,.75,.25,1)'}
        );
      }
    }, {rootMargin:'0px 0px 20px'});
    for (const node of document.querySelectorAll('.edu-entry, .cards .paper-card, .record-group')) {
      observer.observe(node);
    }
  }
})();
