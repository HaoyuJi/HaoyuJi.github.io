(() => {
  // Keep the published directory URLs canonical while supporting double-click previews.
  if (location.protocol === 'file:') {
    for (const a of document.querySelectorAll('a[href]')) {
      if (a.protocol === 'file:' && a.pathname.endsWith('/')) a.pathname += 'index.html';
    }
  }
  const zh = document.documentElement.lang.startsWith('zh');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Let readers pause only the ambient layers, independently of the 3D study.
  const flowControl = document.querySelector('.flow-control');
  const flowKey = 'haoyuji.flowPaused';
  function setFlow(paused) {
    flowControl.classList.toggle('paused',paused);
    document.body.classList.toggle('flow-paused',paused || document.hidden);
  }
  function restoreFlow() {
    let paused = flowControl.classList.contains('paused');
    try { paused = localStorage.getItem(flowKey)==='1'; } catch {}
    setFlow(paused);
  }
  restoreFlow();
  flowControl.hidden = false;
  flowControl.addEventListener('click',()=>{
    const paused = !flowControl.classList.contains('paused');
    setFlow(paused);
    try { localStorage.setItem(flowKey,paused?'1':'0'); } catch {}
  });
  window.addEventListener('pageshow',restoreFlow);
  document.addEventListener('visibilitychange',restoreFlow);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry])=>{
      entry.target.classList.toggle('still',!entry.isIntersecting);
    });
    observer.observe(document.querySelector('.hero .flow, .paper-mast .flow'));
  }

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
    if (path === new URL(languageHref,location.href).pathname) {
      document.documentElement.classList.add('translating');
      transition.finished.finally(()=>document.documentElement.classList.remove('translating'));
      return;
    }
    const figures = featured
      ? [...document.querySelectorAll('.atlas-cover, .thumb, .record-group[open] .poster')]
        .filter(link=>link.pathname===path)
        .map(link=>link.matches('.poster') ? link.querySelector('img') : link)
      : [document.querySelector('.paper-mast .figure-trigger')];
    const figure = figures.find(node=>{
      if (!node?.offsetWidth) return false;
      const rect = node.getBoundingClientRect();
      return rect.bottom >= header.offsetHeight && rect.top <= innerHeight;
    });
    if (!figure) return;
    figure.style.viewTransitionName = 'paper-figure';
    const clean = () => figure.style.removeProperty('view-transition-name');
    transition.finished.then(clean, clean);
  }
  window.addEventListener('pageswap', e => shareFigure(e.viewTransition, e.activation?.entry.url));
  window.addEventListener('pagereveal', e => shareFigure(e.viewTransition, window.navigation?.activation?.from?.url));
  // A fast history traversal can paint the destination before pagereveal.
  // In that case the browser has restored the page and skipped the animation.
  window.addEventListener('pageshow', () => {
    if (window.navigation?.activation?.navigationType !== 'traverse') return;
    document.activeViewTransition?.ready.catch(error => {
      if (error.name !== 'AbortError' && error.name !== 'InvalidStateError') throw error;
    });
  });
  const nav = [...document.querySelectorAll('#main-nav a')];
  const navBar = document.querySelector('#main-nav');
  const wide = matchMedia('(min-width:781px)');
  let navFrame = 0;
  function indicate(link) {
    cancelAnimationFrame(navFrame);
    if (!wide.matches || reduced.matches) return;
    navFrame = requestAnimationFrame(() => {
      const dest = link || navBar.querySelector('a:focus-visible, a:hover') || navBar.querySelector('[aria-current]');
      if (!dest) {
        navBar.classList.remove('tracking');
        return;
      }
      // Measure only when a different link becomes active.
      const x = dest.offsetLeft, width = dest.offsetWidth;
      navBar.style.setProperty('--nav-offset',x+'px');
      navBar.style.setProperty('--nav-width',width);
      navBar.classList.add('tracking');
    });
  }
  for (const link of nav) {
    link.addEventListener('pointerenter',() => indicate(link));
    link.addEventListener('focus',() => indicate(link));
  }
  navBar.addEventListener('pointerleave',()=>indicate());
  navBar.addEventListener('focusout',()=>indicate());
  window.addEventListener('resize',()=>indicate());
  reduced.addEventListener('change',()=>indicate());
  indicate();

  // Light and parallax affect only the illustration, never the paper text.
  const fine = matchMedia('(pointer:fine) and (hover:hover)');
  for (const target of document.querySelectorAll('.thumb, .paper-mast .figure-trigger, .study')) {
    let frame = 0;
    target.addEventListener('pointermove', e => {
      if (!fine.matches || reduced.matches || e.pointerType==='touch' || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box=target.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const x=(e.clientX-box.left)/box.width, y=(e.clientY-box.top)/box.height;
        target.style.setProperty('--light-x',x*100+'%');
        target.style.setProperty('--light-y',y*100+'%');
        target.style.setProperty('--pan-x',(.5-x)*3+'%');
        target.style.setProperty('--pan-y',(.5-y)*3+'%');
      });
    },{passive:true});
    target.addEventListener('pointerleave',()=>{
      cancelAnimationFrame(frame);
      frame=0;
    });
  }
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
    if (featured) followRecord();
    header.style.setProperty('--read', fraction);
    header.classList.toggle('scrolled', scrollY > 16);
    if (!featured) return;
    if (current.id === activeId) return;
    activeId = current.id;
    indicate();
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
  const resourceBar = document.querySelector('.resource-bar');
  const resources = [...resourceBar.querySelectorAll('button')];
  let resource = '';
  resourceBar.hidden = false;
  resourceBar.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    resource = resource === button.dataset.resource ? '' : button.dataset.resource;
    applyFilters();
    writeState('#all',false);
  });
  const rows = [...all.querySelectorAll('.paper-card')].map(node => ({
    node, resources: node.dataset.resources.split(' '), text: (node.textContent + ' ' + node.dataset.venue).toLowerCase(), year: node.dataset.year, role: node.dataset.role
  }));
  filters.hidden = false;

  function applyFilters() {
    const words = search.value.toLowerCase().trim().split(/\s+/);
    for (const button of resources) {
      button.setAttribute('aria-pressed',String(button.dataset.resource === resource));
    }
    let count = 0;
    for (const row of rows) {
      const matchesRole = !role.value || role.value === row.role ||
        (role.value === 'first' && row.role === 'co-first');
      row.node.hidden = !matchesRole || (resource && !row.resources.includes(resource)) || (year.value && year.value !== row.year) ||
        !words.every(word => row.text.includes(word));
      if (!row.node.hidden) count++;
    }
    const message = zh ? '找到 ' + count + ' 篇论文' : count + (count === 1 ? ' paper' : ' papers');
    result.textContent = count === rows.length ? '' : message;
    if (!count) result.textContent = zh ? '没有匹配的论文，请更换关键词或重置筛选。' : 'No papers found. Try another search or reset the filters.';
    filters.querySelector('button').disabled = !search.value && !role.value && !year.value && !resource;
  }
  const atlas = document.getElementById('atlas');
  function setView(full) {
    const map = location.hash === '#atlas';
    atlas.hidden = !map;
    if (map) atlas.dispatchEvent(new Event('showmap'));
    featured.hidden = full || map;
    all.hidden = !full || map;
    for (const toggle of toggles) {
      if (toggle.dataset.view === (map ? 'atlas' : full ? 'all' : 'featured')) toggle.setAttribute('aria-current', 'true');
      else toggle.removeAttribute('aria-current');
    }
    applyFilters();
  }
  function openSection(target) {
    if (target.open) return;
    // Resolve the destination height before the browser scrolls to a fragment.
    target.classList.add('anchor-open');
    target.open = true;
    requestAnimationFrame(() => requestAnimationFrame(() => target.classList.remove('anchor-open')));
  }
  // The desktop index illustrates the visible open group. Keyboard focus and
  // pointer previews only override it while a section heading is being examined.
  const record = document.querySelector('.record-list');
  const groups = [...record.querySelectorAll('details')];
  const index = document.querySelector('.record-index');
  const keys = [...index.querySelectorAll('a')];
  const prints = [...document.querySelectorAll('[data-art]')];
  const fullIndex = matchMedia('(min-width:921px)');
  let pinned, preview, shown;
  function showPrint(group) {
    const next = group || pinned || groups[0];
    if (next === shown) return;
    shown = next;
    for (const print of prints) print.classList.toggle('current', print.dataset.art === shown.id);
    for (const key of keys) {
      if (key.hash === '#'+shown.id) key.setAttribute('aria-current','location');
      else key.removeAttribute('aria-current');
    }
  }
  function followRecord() {
    if (!fullIndex.matches) return;
    const bounds = record.getBoundingClientRect();
    if (bounds.top > innerHeight || bounds.bottom < 0) return;
    const open = groups.filter(group=>group.open);
    const line = bounds.bottom <= innerHeight ? bounds.bottom : innerHeight * .39;
    pinned = open.filter(group=>group.getBoundingClientRect().top<=line).at(-1) || open[0];
    showPrint(preview);
  }
  index.hidden = false;
  function previewGroup(group) {
    preview = group;
    showPrint(group);
  }
  for (const [i,group] of groups.entries()) {
    const summary = group.querySelector('summary');
    for (const control of [summary,keys[i]]) {
      control.addEventListener('pointerenter',e=>{
        if (e.pointerType==='mouse') previewGroup(group);
      });
      control.addEventListener('pointerleave',()=>previewGroup(null));
      control.addEventListener('focus',()=>{
        if (control.matches(':focus-visible')) previewGroup(group);
      });
      control.addEventListener('blur',()=>previewGroup(null));
    }
    group.addEventListener('toggle',followRecord);
    summary.addEventListener('click',event=>{
      if (event.defaultPrevented) return;
      const opening = !group.open;
      const hash = '#'+group.id;
      const top = summary.getBoundingClientRect().top;
      if (opening && (top > header.offsetHeight + 85 || top < header.offsetHeight)) {
        // Open at full height before scrolling so even the last row has room.
        event.preventDefault();
        openSection(group);
        summary.focus({preventScroll:true});
        group.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
      }
      if (opening || location.hash === hash) {
        history.replaceState(history.state,'',opening ? hash : '#record');
        syncLanguageLink();
      }
    });
  }

  if (navigator.clipboard?.writeText) {
    for (const button of record.querySelectorAll('.copy-patent')) {
      button.hidden = false;
      const number = button.previousElementSibling;
      const label = button.getAttribute('aria-label');
      let reset;
      button.addEventListener('click',async()=>{
        clearTimeout(reset);
        try {
          await navigator.clipboard.writeText(number.textContent);
          button.setAttribute('aria-label',zh ? '已复制专利号' : 'Patent number copied');
          button.classList.add('copied');
        } catch {
          const range = document.createRange();
          range.selectNodeContents(number);
          document.getSelection().removeAllRanges();
          document.getSelection().addRange(range);
        }
        reset = setTimeout(()=>{
          button.classList.remove('copied');
          button.setAttribute('aria-label',label);
        },1800);
      });
    }
  }

  function restoreView(event) {
    const params = new URLSearchParams(location.search);
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('.record-group')) {
      openSection(target);
      // A search result can change the hash before the closed group gains height.
      if (event?.type==='hashchange') {
        target.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
      }
    }
    const selectingList = ['#featured','#all','#first','#atlas'].includes(location.hash);
    if (event && location.hash && !selectingList && event.type === 'hashchange') return;
    resource = resources.find(button=>button.dataset.resource===params.get('resource'))?.dataset.resource || '';
    search.value = params.get('q') || '';
    year.value = params.get('year') || '';
    role.value = location.hash === '#first' ? 'first' : params.get('role') || '';
    const explicitFull = location.hash === '#first' || location.hash === '#all';
    const hasFilters = !!(search.value || role.value || year.value || resource);
    setView(location.hash !== '#featured' && (explicitFull || hasFilters || history.state?.all === true));
  }
  function writeState(hash, push) {
    const url = new URL(location.href);
    if(hash!=='#atlas') {url.searchParams.delete('node');url.searchParams.delete('layout');}
    const fields = {q: search.value, year: year.value, role: role.value, resource};
    for (const [key,value] of Object.entries(fields)) {
      if (value && hash === '#all') url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    url.hash = hash;
    if (url.href !== location.href) {
      history[push ? 'pushState' : 'replaceState']({all:hash === '#all' || hash === '#first'},'',url);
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
    resource = '';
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
        openSection(target);
        return;
      }
      event.preventDefault();
      search.value = '';
      year.value = '';
      resource = '';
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
        if (reduced.matches) continue;
        const node = entry.target;
        const heading = node.matches('h2');
        // Reveal each section once. Use a short wipe for the title so its
        // dimensions, fragment targets and neighboring controls stay fixed.
        node.animate(heading ? [
          {clipPath:'inset(0 92% 0 0)',translate:'-10px 0'},
          {clipPath:'inset(0 -4% 0 0)',translate:'0 0'}
        ] : [
          {opacity:.28,translate:'0 14px'},
          {opacity:1,translate:'0 0'}
        ], {duration:heading?410:490,easing:'cubic-bezier(.2,.75,.25,1)'});
      }
    }, {rootMargin:'0px 0px 20px'});
    for (const node of document.querySelectorAll('.section-head h2, .edu-entry, .cards .paper-card, .record-group')) {
      observer.observe(node);
    }
  }
})();
