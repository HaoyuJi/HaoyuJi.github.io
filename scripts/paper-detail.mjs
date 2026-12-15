import { icon } from './icons.mjs';

export function detail(p, lang, file, helpers) {
  const { figures, pubOrder, authors, authorship, venue, statusSuffix, homePath, paperPath,
    rel, html, localized, zh, ext } = helpers;
  const t = (cn, en) => zh(lang, cn, en);
  const asset = path => rel(file, path);
  const fig = figures[p.id];
  const home = asset(homePath(lang)) + '#all';
  const doi = p.doi?.replace(/^https?:\/\/doi.org\//, '');
  const publication = [p.venue, p.volume, p.pages && 'pp. ' + p.pages, p.year].filter(Boolean).join(', ');
  const citation = [p.authors, p.title, publication].join('. ') + '.';
  const current = pubOrder.findIndex(item => item.id === p.id);
  const previous = pubOrder[current - 1], next = pubOrder[current + 1];
  const prevLabel = t('上一篇', 'Previous paper'), nextLabel = t('下一篇', 'Next paper');
  const number = n => String(n).padStart(2, '0');
  const arrow = '<svg class="icon paper-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M11 5l-7 7 7 7"/></svg>';
  const title = html(p.title).replace(/^([^:]{1,28}:)(?= )/, '<span class="paper-name">$1</span>');

  function browse(other, direction, label) {
    if (!other) return `<span class="browse-step" aria-hidden="true">${arrow}</span>`;
    return `<a class="browse-step" rel="${direction}" href="${asset(paperPath(lang, other.id))}" aria-label="${label}" title="${html(other.title)}">${arrow}</a>`;
  }

  function resourceLinks() {
    const sources = new Map();
    const labels = {
      Poster: t('海报', 'Poster'), Event: t('会议页面', 'Conference page'), Code: t('代码', 'Code'), Video: t('视频', 'Video'), Program: t('会议日程', 'Conference program'),
      Supplement: t('补充材料', 'Supplement'), 'Google Scholar': t('按题名检索', 'Search by title')
    };
    const symbols = { Code: 'code', PDF: 'file', Supplement: 'folder', Video: 'focus', Program: 'book' };
    if (p.url) sources.set(p.url, [t('论文原文', 'Read paper'), 'book']);
    if (doi && !p.url?.includes(doi)) sources.set('https://doi.org/' + doi, ['DOI', 'link']);
    for (const { url, label } of p.links || []) {
      if (url && !sources.has(url)) sources.set(url, [labels[label] || label, symbols[label] || 'link']);
    }
    const buttons = [...sources].map(([url, [label, symbol]], index) =>
      ext(asset(url), label, index === 0 ? 'button primary' : 'button', symbol)
    );
    const manuscript = (p.links || []).find(l=>l.label==='PDF' && l.url.startsWith('assets/papers/'));
    if (manuscript) buttons.splice(1,0,
      `<a class="button" href="${asset(manuscript.url)}" download>${icon('file')}${t('下载作者稿','Download manuscript')}</a>`);
    return buttons.join('');
  }

  function figure(data, original = false) {
    const caption = html(localized(data, lang, 'caption'));
    const description = original ? 'method-caption' : 'illustration-caption';
    const src = html(asset(data.image));
    return `<figure class="detail-figure">
      <a class="figure-trigger" href="${src}" target="_blank" rel="noopener" aria-label="${t('查看大图', 'Enlarge figure')}" aria-describedby="${description}">
        <img src="${src}" alt="${caption}" ${original ? `loading="lazy" width="${data.width}" height="${data.height}"` : 'width="800" height="444" fetchpriority="high"'}>
        ${original ? '' : helpers.traces[p.id] || ''}
        <span class="figure-expand">${icon('focus')}</span>
      </a>
      <figcaption><span id="${description}">${caption}</span> ${data.sourceUrl ? ext(asset(data.sourceUrl), data.schematic ? t('依据论文','Based on this paper') : t('图片来源', 'Figure source')) : ''}
        ${!original && fig.sourceFigure ? `<a class="method-link" href="#framework">${fig.sourceFigure.schematic ? t('查看方法示意图','View schematic') : t('查看方法框架', 'View method diagram')}${arrow}</a>` : ''}
      </figcaption>
    </figure>`;
  }

  function neighbor(other, label) {
    if (!other) return '';
    return `<a class="paper-neighbor" rel="${other === previous ? 'prev' : 'next'}" href="${asset(paperPath(lang, other.id))}">
      <img src="${html(asset(figures[other.id].image))}" alt="" loading="lazy" width="112" height="62">
      <span><span class="neighbor-type">${arrow}${label} · ${html(venue(other))}</span>
        <span class="neighbor-title" lang="en">${html(other.title)}</span>
      </span>
    </a>`;
  }

  return `<article class="paper-detail" data-paper="${p.id}">
    <header class="paper-mast">
      <div class="flow" aria-hidden="true"></div>
      <nav class="container paper-browse" aria-label="${t('浏览论文', 'Browse publications')}">
        <a class="browse-all" href="${home}">${arrow}${t('全部论文', 'All publications')}</a>
        <span class="browse-rule" aria-hidden="true"></span>
        ${browse(previous, 'prev', prevLabel)}
        <span class="paper-index"><strong>${number(current+1)}</strong> / ${number(pubOrder.length)}</span>
        ${browse(next, 'next', nextLabel)}
      </nav>
      <div class="container paper-mast-inner">
        <div class="detail-heading">
          <div class="paper-meta">
            <span class="venue">${html(venue(p))}</span>
            <span class="role">${html(authorship(p, lang))}</span>
          </div>
          <h1 lang="en">${title}</h1>
          <p class="detail-authors" lang="en">${authors(p)}</p>
          <p class="detail-venue">${html(p.venue)}${statusSuffix(p, lang)}</p>
          <div class="resource-links">
            ${resourceLinks()}
            <a class="button" href="#citation">${icon('cite')}${t('引用', 'Cite')}</a>
          </div>
        </div>
        ${figure(fig)}
      </div>
    </header>
    <div class="container paper-reading">
      <section class="detail-body">
        <h2>${t('研究简介', 'Research overview')}</h2>
        <p>${html(localized(p, lang, 'abstract'))}</p>
      </section>
      ${fig.sourceFigure ? `<section id="framework" class="framework"><h2>${fig.sourceFigure.schematic ? t('方法示意图','Method schematic') : t('方法框架', 'Method overview')}</h2>
        ${figure(fig.sourceFigure, true)}
      </section>` : ''}
      <section id="citation" class="citation">
        <h2>${t('引用', 'Citation')}</h2>
        <div>
          <p class="citation-text" lang="en">${html(citation)}${doi ? ' ' + ext('https://doi.org/' + doi, 'https://doi.org/' + doi) : ''}</p>
          <div class="citation-tools">
            <button type="button" class="button copy-cite" hidden data-copied="${t('已复制', 'Copied')}" data-manual="${t('已选中引文，请手动复制。', 'Citation selected. Copy the highlighted text.')}">
              ${icon('cite')}<span>${t('复制引用', 'Copy citation')}</span>
            </button>
            <a class="button bib-download" download="${html(p.id)}.bib" href="${asset('papers/' + p.id + '/citation.bib')}">${icon('file')}${t('下载 BibTeX', 'Download BibTeX')}</a>
            <span class="copy-status" role="status"></span>
          </div>
        </div>
      </section>
      <div class="paper-neighbors">
        ${neighbor(previous, prevLabel)}
        ${neighbor(next, nextLabel)}
      </div>
    </div>
    <dialog class="figure-dialog" aria-labelledby="figure-caption">
      <div class="figure-view">
        <div class="figure-stage"><img alt=""></div>
        <div class="figure-controls">
          <p id="figure-caption" aria-live="polite"></p>
          <button class="figure-switch" type="button" data-cover="${t('封面','Cover')}" data-method="${t('方法图','Method')}" hidden></button>
          <a class="figure-original" target="_blank" rel="noopener">${t('原图', 'Full size')}</a>
          <button class="figure-zoom" type="button" aria-pressed="false" data-fit="${t('适应窗口', 'Fit image')}" data-zoom="${t('放大', 'Zoom in')}">${t('放大', 'Zoom in')}</button>
          <button class="figure-close" type="button" autofocus>${t('关闭', 'Close')}</button>
        </div>
      </div>
    </dialog>
  </article>`;
}
