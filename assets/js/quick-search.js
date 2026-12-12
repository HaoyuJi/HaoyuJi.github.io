(() => {
  const trigger = document.querySelector('.search-trigger[data-search-src]');
  if (!trigger || !window.HTMLDialogElement) return;

  trigger.hidden = false;
  if (/Mac|iPad|iPhone/.test(navigator.platform)) trigger.querySelector('kbd').textContent = '⌘ K';
  const zh = document.documentElement.lang.startsWith('zh');
  const label = zh ? '站内搜索' : 'Search this site';
  const hint = zh ? '论文、作者、期刊、会议或栏目' : 'Paper, author, venue, section';
  const source = new URL(trigger.dataset.searchSrc, document.baseURI);
  const icon = d => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const dialog = document.createElement('dialog');
  dialog.className = 'quick-search';
  dialog.setAttribute('aria-label', label);
  dialog.innerHTML = `
    <div class="quick-search-field">
      ${icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6')}
      <input type="text" role="combobox" aria-label="${label}" placeholder="${hint}" autofocus
        autocomplete="off" spellcheck="false" aria-controls="quick-results" aria-expanded="true" aria-autocomplete="list">
      <button type="button" aria-label="${zh ? '关闭搜索' : 'Close search'}">${icon('M6 6l12 12M6 18 18 6')}</button>
    </div>
    <div class="quick-search-results" role="listbox" id="quick-results" aria-label="${zh ? '搜索结果' : 'Search results'}"></div>
    <div class="quick-search-foot">
      <span role="status"></span>
      <span aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> ${zh ? '选择' : 'Navigate'} <kbd>↵</kbd> ${zh ? '打开' : 'Open'} <kbd>Esc</kbd> ${zh ? '关闭' : 'Close'}</span>
    </div>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('#quick-results');
  const status = dialog.querySelector('[role="status"]');
  let entries, request, active;
  let offline = false;

  function localIndex() {
    const sections = [...document.querySelectorAll('#main-nav a, .record-group summary span')].map(node => ({
      kind: 'section', title: node.textContent.trim(), href: node.href || '#' + node.closest('details').id
    }));
    const papers = [...document.querySelectorAll('#all .paper-card')].map(card => ({
      kind: 'paper', title: card.querySelector('h3').textContent, href: card.querySelector('h3 a').href,
      meta: card.querySelector('.venue').textContent, keywords: card.querySelector('.authors').textContent
    }));
    return [...sections, ...papers];
  }

  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu, ' ').trim();
  async function load() {
    let data;
    try {
      if (source.protocol === 'file:') throw new Error();
      const response = await fetch(source);
      if (!response.ok) throw new Error();
      data = await response.json();
    } catch {
      offline = true;
      data = localIndex();
    }
    return data.map(({title, meta = '', keywords = '', href, kind}) => ({
      title, meta, kind, href: new URL(href, offline ? document.baseURI : source).href,
      terms: normalize(`${title} ${meta} ${keywords}`)
    }));
  }

  function choose(row) {
    active?.removeAttribute('aria-selected');
    active = row;
    if (!row) return input.removeAttribute('aria-activedescendant');
    row.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', row.id);
    row.scrollIntoView({block: 'nearest'});
  }

  function render() {
    if (!entries) return;
    const words = normalize(input.value).split(' ');
    const hits = entries.filter(entry => words.every(word => entry.terms.includes(word)));
    const rows = hits.map((entry, index) => {
      const row = document.createElement('a');
      row.href = entry.href;
      row.id = 'quick-hit-' + index;
      row.tabIndex = -1;
      row.setAttribute('role', 'option');
      row.innerHTML = icon(entry.kind === 'paper' ? 'M5 3h10l4 4v14H5ZM14 3v5h5M9 12h6M9 16h4' : 'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17') +
        '<span><b></b><small></small></span>' + icon('M20 5v10H4m5-5-5 5 5 5');
      row.querySelector('b').textContent = entry.title;
      row.querySelector('small').textContent = entry.meta;
      return row;
    });
    results.replaceChildren(...rows);
    results.scrollTop = 0;
    choose(rows[0]);
    const count = zh ? `${hits.length} 条结果` : `${hits.length} result${hits.length === 1 ? '' : 's'}`;
    status.textContent = (offline ? (zh ? '仅搜索本页 · ' : 'Local links only · ') : '') +
      (hits.length ? count : (zh ? '没有匹配项，请换个关键词' : 'No matches. Try a different term.'));
  }

  async function open() {
    if (dialog.open) return input.select();
    if (document.querySelector('dialog[open]')) return;
    input.value = '';
    dialog.showModal();
    if (!entries) {
      status.textContent = zh ? '正在加载…' : 'Loading…';
      entries = await (request ??= load());
    }
    if (dialog.open) render();
  }

  trigger.addEventListener('click', open);
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.isComposing && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      open();
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('button, a')) dialog.close();
  });
  input.addEventListener('input', render);
  input.addEventListener('keydown', event => {
    if (event.isComposing || !active) return;
    if (event.key === 'Enter') active.click();
    else if (event.key === 'ArrowDown') choose(active.nextElementSibling || results.firstElementChild);
    else if (event.key === 'ArrowUp') choose(active.previousElementSibling || results.lastElementChild);
    else return;
    event.preventDefault();
  });
})();
