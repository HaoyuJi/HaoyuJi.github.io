import { mkdir, readFile, writeFile, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { searchMetadata, publishSearchFiles } from './search-metadata.mjs';
import { optimizeFigures } from './optimize-figures.mjs';
import { traceOverlay } from './figure-traces.mjs';
import { detail } from './paper-detail.mjs';
import { icon } from './icons.mjs';
import { renderRecord } from './academic-record.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'public');
globalThis.window = {};
for (const name of ['profile-data', 'papers-data', 'figure-data']) {
  await import('../assets/js/' + name + '.js');
}
const { PROFILE_DATA: profile, PAPERS: papers, PAPER_FIGURES: figures } = window;
const siteURL = 'https://haoyuji.github.io/';
// Invalidate only changed styles and scripts, including after a Pages redeploy.
const versions = new Map();
for (const asset of ['styles/site.css', 'styles/record.css', 'styles/paper-detail.css', 'js/site.js',
  'styles/experience.css','js/experience.js','js/atlas.js','js/motion.js', 'js/runner.js', 'js/duet.js', 'styles/gallery.css', 'js/gallery.js', 'styles/stage.css', 'styles/quick-search.css', 'js/quick-search.js', 'js/paper-detail.js', 'images/monogram.svg', 'images/duet.jpg']) {
  const file = 'assets/' + asset;
  const contents = await readFile(path.join(root, file));
  versions.set(file, createHash('sha256').update(contents).digest('hex').slice(0, 10));
}
const strideImage = 'assets/images/stride.webp';
const interactionImage = 'assets/images/duet.jpg';
const selected = ['lady', 'spectral-scalpel', 'lasau', 'relational-graph', 'snippet-transformer', 'physflownet', 'topology-motion'];
const traces = {};
for (const [id, figure] of Object.entries(figures)) {
  const source = await readFile(path.join(root,figure.image),'utf8');
  versions.set(figure.image, createHash('sha256').update(source).digest('hex').slice(0,10));
  traces[id] = traceOverlay(source);
}
const html = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zh = (lang, cn, en) => lang === 'zh' ? cn : en;
const localized = (data, lang, key) => data[key + (lang === 'zh' ? 'Zh' : 'En')];
const rootDir = lang => lang === 'en' ? 'en/' : '';
function rel(from, to) {
  if (to.startsWith('https://')) return to;
  const link = path.posix.relative(path.posix.dirname(from), to) || path.posix.basename(to);
  if (to.endsWith('/index.html') || to === 'index.html') return link.replace(/index\.html$/, '') || './';
  return versions.has(to) ? link + '?v=' + versions.get(to) : link;
}
const homePath = lang => rootDir(lang) + 'index.html';
const paperPath = (lang, id) => rootDir(lang) + 'papers/' + id + '/index.html';
const pubOrder = [...papers].sort((a,b) => b.year - a.year);
function otherLanguage(lang) { return lang === 'en' ? 'zh' : 'en'; }
const isProfileAuthor = name => /^(Haoyu Ji|Ji Haoyu|Ji H\.?|H\. Ji)$/i.test(name);
const authorList = p => (Array.isArray(p.authors) ? p.authors : p.authors.split(',')).map(name => name.trim());
function authors(p) {
  return authorList(p).map(name => isProfileAuthor(name) ? '<strong>'+html(name)+'</strong>' : html(name)).join(', ');
}
function authorship(p, lang) {
  const position = authorList(p).findIndex(isProfileAuthor) + 1;
  if (!position) throw new Error('Missing profile author in ' + p.id);
  const cn = ['一', '二', '三', '四'][position - 1] || String(position);
  const en = ['First', 'Second', 'Third', 'Fourth'][position - 1];
  const rank = zh(lang, '第'+cn+'作者', en ? en+' author' : 'Author '+position);
  if (p.role === 'co-first') {
    return zh(lang, '共同第一作者（署名第'+cn+'）', 'Co-first author (listed '+(en ? en.toLowerCase() : '#'+position)+')');
  }
  return p.role === 'corresponding' ? rank + zh(lang, ' · 通讯作者',' · Corresponding author') : rank;
}
function ext(url, label, cls = '', symbol = '') {
  return '<a class="' + cls + '" href="' + html(url) + '" target="_blank" rel="noopener noreferrer">' + (symbol && icon(symbol)) + html(label) + '</a>';
}
const sections = [['about', '个人简介', 'Profile'], ['education', '教育经历', 'Education'], ['publications', '研究论文', 'Publications'], ['record', '学术履历', 'Academic record']];
const indexPath = lang => 'assets/search-' + lang + '.json';
function searchData(lang) {
  const index = indexPath(lang);
  const home = rel(index,homePath(lang));
  const section = (id, cn, en, extra = '') => ({
    kind:'section', title:zh(lang,cn,en), href:home + '#' + id, keywords:[cn,en,extra].join(' ')
  });
  return [
    ...sections.map(([id,cn,en]) => section(id,cn,en,id==='education' ?
      profile.education.map(e => e.school.zh + ' ' + e.school.en).join(' ') : '')),
    section('atlas','研究图谱','Research atlas'),
    section('lab','动作分割实验','Segmentation lab','Motion lab 互动'),
    ...profile.sections.map(s => section(s.id,s.title.zh,s.title.en)),
    ...pubOrder.map(p => ({
      kind:'paper', title:p.title, meta:venue(p)+' · '+authorship(p,lang),
      href:rel(index,paperPath(lang,p.id)), keywords:[p.authors,p.venue,p.summaryZh,p.summaryEn,p.doi,
        authorship(p,otherLanguage(lang)), '吉昊宇'].join(' ')
    }))
  ];
}
function topbar(lang, file, twin, onHome) {
  const home = rel(file, homePath(lang));
  const search = zh(lang,'站内搜索','Search this site');
  return `<header class="topbar"><div class="container nav-inner">
    <a class="brand" href="${home}"><img src="${rel(file, 'assets/images/monogram.svg')}" width="34" height="34" alt="">Haoyu Ji</a>
    <button class="mobile-menu" aria-controls="main-nav" aria-expanded="false" aria-label="${zh(lang,'导航菜单','Navigation menu')}">${icon('menu')}</button>
    <nav aria-label="${zh(lang,'主导航','Main navigation')}" id="main-nav">${sections.map(([id, cn, en]) => `<a href="${onHome ? '' : home}#${id}" ${onHome && id === 'about' ? 'aria-current="location"' : ''}>${zh(lang,cn,en)}</a>`).join('')}</nav>
    <button class="search-trigger" type="button" data-search-src="${rel(file,indexPath(lang))}" aria-haspopup="dialog" aria-label="${search}" title="${search} (Ctrl / ⌘ K)" hidden>${icon('search')}<kbd>Ctrl K</kbd></button>
    <a class="language" data-lang-switch href="${rel(file,twin)}" hreflang="${lang === 'zh' ? 'en' : 'zh-CN'}" aria-label="${zh(lang,'Switch to English','切换为中文')}">${icon('globe')}<span>${zh(lang, 'English', '中文')}</span></a>
  </div></header>`;
}
function hero(lang, file) {
  const interests = profile.interests[lang];
  let bio = html(profile.bio[lang]);
  for (const term of interests) {
    bio = bio.replace(new RegExp(term, 'i'), '<strong>$&</strong>');
  }
  const mailLabel = zh(lang,'复制邮箱地址','Copy email address');
  const playLabel = zh(lang,'播放动作分割示意','Play the segmentation sequence');
  return `<div class="premiere-mark" aria-hidden="true">
    <svg viewBox="0 0 48 48" fill="currentColor">
      <path d="M2 6h8v36H2z"/>
      <path d="M10 20h10v8H10zM20 6h8v36h-8z"/>
      <path d="M38 6h8v24c0 8-5 12-13 12h-2v-8h2c3 0 5-1 5-5z"/>
      <path fill="#ff4027" d="M30 6h6v7z"/>
    </svg>
  </div>
  <section class="hero" id="about">
    <div class="flow" aria-hidden="true"></div>
    <div class="container hero-grid">
      <div class="intro">
        <div class="identity">
          <div class="portrait-frame">
            <img class="portrait" width="105" height="126" src="${rel(file,'assets/images/haoyu-ji.webp')}" alt="${html(profile.name[lang])}">
          </div>
          <div>
            <h1><span>${profile.name[lang]}</span> <i lang="${lang === 'zh' ? 'en' : 'zh-CN'}">${profile.name[otherLanguage(lang)]}</i></h1>
            <div class="position">${profile.role[lang]}</div>
            <div class="institution">${profile.affiliation[lang]}</div>
          </div>
        </div>
        <p class="intro-text">${bio}</p>
        <div class="profile-links">
          ${ext(profile.scholar.replace('hl=en','hl='+ (lang==='zh'?'zh-CN':'en')), 'Google Scholar', 'scholar','cap')}
          ${ext(profile.orcid,'ORCID','','orcid')}
          ${ext(profile.github,'GitHub','','github')}
          <span class="research-indexes">
            ${ext(profile.dblp,'dblp','','book')}
            ${ext(profile.openreview,'OpenReview','','review')}
          </span>
        </div>
        <div class="email">
          <a href="mailto:${html(profile.email)}">${icon('mail')}${html(profile.email)}</a>
          <button class="copy-email" hidden aria-label="${mailLabel}" title="${mailLabel}">${icon('copy')}${icon('check')}</button>
          <span class="email-feedback" role="status"></span>
        </div>
      </div>
      <figure class="hero-figure">
        <div class="study paired at-rest">
          <div class="fragments" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div class="motion-tools" hidden>
            <button type="button" class="trail-toggle" aria-pressed="false">${icon('rig')}${zh(lang,'轨迹','Trails')}</button>
            <button type="button" class="slice-toggle" aria-pressed="false">${icon('gallery')}${zh(lang,'时间切片','Time slices')}</button>
            <button type="button" class="lab-open" aria-haspopup="dialog">${zh(lang,'分割实验','Motion lab')}${icon('focus')}</button>
          </div>
          <div class="stage-art">
            <div class="exposures" aria-hidden="true"></div>
            <div class="interaction">
              <canvas class="duet" width="1000" height="550" role="img" aria-label="${zh(lang,'研究者举起泡泡棒吹出泡泡，儿童伸手触碰。下方色带表示四个动作阶段。','A researcher raises a wand and blows bubbles. A child reaches out to touch them. Four segments on the timeline show the stages.')}"></canvas>
              <img hidden data-src="${rel(file,interactionImage)}" width="1500" height="825" alt="${zh(lang,'研究者和儿童玩泡泡的动作序列','Sequence of a researcher and child playing with bubbles')}">
              <noscript><style>.interaction canvas,.study .study-controls[hidden]{display:none!important}.hero *,.hero *::before,.hero *::after,.highlights-inner{animation:none!important}</style><img src="${rel(file,interactionImage)}" width="1500" height="825" alt="${zh(lang,'研究者吹出泡泡，儿童伸手触碰。','A child reaches for bubbles blown by a researcher.')}"></noscript>
            </div>
            <div class="stride" hidden>
              <template>
                <picture>
                  <source media="(max-width:600px)" srcset="${rel(file,'assets/images/field-small.webp')}">
                  <img src="${rel(file,'assets/images/field.webp')}" srcset="${rel(file,'assets/images/field-small.webp')} 1000w, ${rel(file,'assets/images/field.webp')} 1680w" sizes="(max-width:920px) 96vw, (max-width:1400px) 55vw, 710px"
                    data-fallback="${rel(file,strideImage)}" width="1000" height="550" alt="${zh(lang,'步态示意图。五个人体姿态展示从行走到奔跑的动作阶段，亮点标示关节。','Illustrative gait sequence from walking to running, with markers at the joints.')}">
                </picture>
              </template>
              <canvas class="runner" width="550" height="550" aria-hidden="true"></canvas>
              <div class="orbit" aria-hidden="true"></div>
              <div class="scanner" aria-hidden="true"><i></i></div>
              <div class="joint-halo" aria-hidden="true"></div>
            </div>
            <div class="pose-controls"></div>
            <button type="button" class="turn-model" hidden aria-label="${zh(lang,'旋转模型，或左右拖动查看不同角度','Rotate the model or drag horizontally to orbit')}" title="${zh(lang,'旋转模型，也可以左右拖动','Rotate model or drag horizontally')}">${icon('rotate')}</button>
          </div>
          <div class="study-controls" hidden>
            <button type="button" class="play-study" aria-label="${playLabel}" title="${playLabel}">${icon('play')}${icon('pause')}${icon('replay')}</button>
            <div class="timeline">
              <span class="segments" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
              <input type="range" min="0" max="1000" value="0" aria-label="${zh(lang,'拖动查看动作阶段','Scrub through the motion sequence')}">
              <span class="playhead"></span>
            </div>
            <button class="rig-toggle" type="button" aria-pressed="false" hidden>${icon('cube')}${icon('rig')}<span>3D</span></button>
            <div class="scenes" role="group" aria-label="${zh(lang,'选择演示场景','Choose motion sequence')}">
              <button type="button" data-scene="interaction" aria-pressed="true" title="${zh(lang,'双人互动','Two-person interaction')}" aria-label="${zh(lang,'双人互动','Two-person interaction')}">${icon('pair')}</button>
              <button type="button" data-scene="stride" aria-pressed="false" title="${zh(lang,'步态与奔跑','Walking and running')}" aria-label="${zh(lang,'步态与奔跑','Walking and running')}">${icon('running')}</button>
            </div>
          </div>
        </div>
      </figure>
    </div>
    <dialog class="motion-lab" aria-labelledby="lab-title">
      <div class="lab-wrap">
        <header><h2 id="lab-title">${zh(lang,'动作分割实验','Segmentation lab')}</h2>
          <button class="lab-close" autofocus>${zh(lang,'退出','Exit')} ×</button>
        </header>
        <div class="lab-slot"></div>
        <section class="lab-panel">
          <p class="lab-intro"></p>
          <div class="cut-track" aria-hidden="true"></div>
          <div class="lab-actions">
            <output class="timecode" aria-live="off"></output>
            <button class="lab-mark">${zh(lang,'标记边界','Mark cut')}</button>
            <button class="lab-undo">${zh(lang,'撤销','Undo')}</button>
            <button class="lab-check">${zh(lang,'对照示范','Compare')}</button>
            <button class="lab-clear">${zh(lang,'重置','Reset')}</button>
          </div>
          <p class="lab-result" role="status"></p>
        </section>
      </div>
    </dialog>
  </section>`;
}
function highlights(lang) {
  const amount = id => profile.sections.find(s => s.id === id).items.length;
  const links = [
    ['all', papers.length, '研究论文', 'Publications'],
    ['first', papers.filter(p => ['first','co-first'].includes(p.role)).length, '一作及共同一作', 'First or co-first author'],
    ['patents', amount('patents'), '专利', 'Patents'],
    ['projects', amount('projects'), '科研项目', 'Research projects']
  ];
  return `<div class="highlights"><div class="container highlights-inner">${links.map(([id,count,cn,en]) =>
    `<a href="#${id}" data-jump="${id}"><strong>${count}</strong><span>${zh(lang,cn,en)}</span>${icon('upRight')}</a>`).join('')}</div></div>`;
}
function education(lang, file) {
  const entries = profile.education.map(item => {
    const ranks = item.ranks.map(rank => {
      const [place, total] = rank.value.split('/');
      return `<div><dt>${html(rank.label[lang])}</dt><dd><b>${place}</b><span>/</span>${total}</dd></div>`;
    }).join('');
    const school = item.code.toLowerCase();
    return `<li class="edu-entry">
      <a class="edu-poster" href="${item.url[lang]}" target="_blank" rel="noopener noreferrer" aria-label="${html(item.school[lang])} · ${zh(lang,'学校官网','University website')}">
        <img class="edu-print" loading="lazy" width="460" height="140" src="${rel(file,'assets/images/'+school+'-print.svg')}" alt="">
        <strong>${item.code}</strong><span class="edu-period">${html(item.period[lang])}</span>${icon('arrow')}
      </a>
      <div class="edu-copy">
        <img loading="lazy" class="seal" src="${rel(file,'assets/images/'+school+'-emblem.png')}" alt="" width="58" height="58">
        <div><h3>${html(item.school[lang])}</h3><p class="edu-program">${html(item.program[lang])}</p></div>
      </div>
      <dl class="edu-ranks">${ranks}</dl>
      <p class="edu-honors">${html(item.honors[lang])}</p>
    </li>`;
  }).join('');
  return `<section id="education" class="education container"><div class="section-head"><h2>${zh(lang,'教育经历','Education')}</h2></div><ol class="edu-list">${entries}</ol></section>`;
}
function venue(p) {
  const short = p.shortVenue || p.venue;
  return !p.year || short.includes(String(p.year)) ? short : short + ' ' + p.year;
}
function statusSuffix(p, lang) {
  if (p.status === 'preprint') return ' · ' + zh(lang,'预印本','Preprint');
  if (p.status === 'accepted') return ' · ' + zh(lang,'已接收','Accepted');
  return '';
}
function quickLinks(p, lang, file) {
  const links = (p.links || []).filter(link => ['PDF','Code'].includes(link.label));
  const figure = figures[p.id].sourceFigure;
  const diagram = figure?.schematic ? zh(lang,'示意图','Sketch') : zh(lang,'框架图','Figure');
  if (!links.some(l=>l.label==='PDF') && p.url) links.unshift({label:'DOI',url:p.url});
  return `<div class="card-links">
    <a href="${rel(file,paperPath(lang,p.id))}">${icon('book')}${zh(lang,'详情','Details')}</a>
    ${figure ? `<a class="method-peek" href="${rel(file,paperPath(lang,p.id))}#framework">${icon('focus')}${diagram}</a>` : ''}
    ${links.map(l => l.label==='Code' ? ext(l.url,zh(lang,'代码','Code'),'','github') : ext(rel(file,l.url),l.label,'',l.label==='DOI' ? 'link' : 'file')).join('')}
  </div>`;
}
const resources = [
  ['pdf','PDF','PDF'], ['code','代码','Code'], ['video','视频','Video'], ['original','论文原图','Original figures']
];
function available(p) {
  const figure = figures[p.id].sourceFigure;
  const labels = (p.links || []).map(l => l.label.toLowerCase());
  return resources.filter(([key]) => key==='original' ? figure && !figure.schematic : labels.includes(key))
    .map(([key]) => key);
}
function paperCard(p, lang, file, featured) {
  const href = rel(file,paperPath(lang,p.id));
  const title = featured ? html(p.title).replace(/^(LaDy|Spectral Scalpel):/, '<em>$1</em>:') : html(p.title);
  const framework = figures[p.id].sourceFigure;
  const extra = framework ? ` data-framework="${rel(file,framework.image)}" data-caption="${html(localized(framework,lang,'caption'))}" data-credit="${html(rel(file,framework.sourceUrl))}"${framework.schematic ? ' data-schematic' : ''}` : '';
  return `<article class="paper-card" data-paper="${p.id}" data-resources="${available(p).join(' ')}" data-year="${p.year}" data-role="${p.role}" data-venue="${html(p.venue)}"${extra}>
    <a class="thumb" href="${href}" aria-label="${html(p.title)}" tabindex="-1"><img src="${rel(file,figures[p.id].image)}" width="800" height="444" loading="lazy" fetchpriority="low" alt="">${traces[p.id] || ''}</a>
    <div class="card-content">
      <div class="paper-meta"><span class="venue">${html(venue(p))}${statusSuffix(p,lang)}</span><span class="role">${html(authorship(p,lang))}</span></div>
      <h3 lang="en"><a href="${href}">${title}</a></h3>
      ${featured ? '' : `<p class="authors">${authors(p)}</p>`}
      <p class="card-summary">${html(localized(p,lang,'summary') || localized(p,lang,'abstract'))}</p>
      ${quickLinks(p,lang,file)}
    </div>
  </article>`;
}
function publications(lang,file) {
  const years = [...new Set(pubOrder.map(p => p.year))];
  const search = zh(lang,'搜索题名、作者、期刊或会议','Search title, author or venue');
  const yearLabel = zh(lang,'全部年份','All years');
  const roleLabel = zh(lang,'全部署名','All roles');
  return `<section id="publications" class="pub-section" tabindex="-1"><div class="container">
    <div class="section-head" id="first">
      <h2>${zh(lang,'研究论文','Publications')}</h2>
      <button type="button" id="covers" class="gallery-trigger" hidden aria-haspopup="dialog" aria-label="${zh(lang,'浏览所有论文封面','Browse all publication covers')}">${icon('gallery')}<span>${zh(lang,'封面墙','Covers')}</span></button>
      <div class="segmented" aria-label="${zh(lang,'论文列表','Publication list')}">
        <a data-view="featured" href="#featured" aria-current="true">${zh(lang,'代表作','Featured')} <span>${selected.length}</span></a>
        <a data-view="atlas" href="#atlas" hidden>${zh(lang,'研究图谱','Atlas')}</a>
        <a data-view="all" href="#all">${zh(lang,'全部论文','All papers')} <span>${papers.length}</span></a>
      </div>
    </div>
    <div class="cards" id="featured">${selected.map(id => paperCard(papers.find(p => p.id===id),lang,file,true)).join('')}</div>
    <div id="atlas" hidden></div>
    <div id="all">
      <form class="filters" hidden role="search">
        <label class="search">${icon('search')}<input type="search" aria-label="${search}" placeholder="${search}" autocomplete="off"></label>
        <select name="year" aria-label="${yearLabel}"><option value="">${yearLabel}</option>${years.map(year => `<option>${year}</option>`).join('')}</select>
        <select name="role" aria-label="${roleLabel}">
          <option value="">${roleLabel}</option>
          <option value="first">${zh(lang,'第一及共同第一作者','First or co-first author')}</option>
          <option value="corresponding">${zh(lang,'通讯作者','Corresponding author')}</option>
          <option value="coauthor">${zh(lang,'其他合著','Other co-author')}</option>
        </select>
        <button type="reset">${zh(lang,'重置','Reset')}</button>
      </form>
      <div class="resource-bar" hidden role="group" aria-label="${zh(lang,'按可用资源筛选','Filter by available resource')}">
        ${resources.map(([key,cn,en])=>`<button type="button" data-resource="${key}" aria-pressed="false">${zh(lang,cn,en)} <span>${papers.filter(p=>available(p).includes(key)).length}</span></button>`).join('')}
      </div>
      <p class="filter-status" role="status"></p>
      <div class="paper-list">${pubOrder.map(p => paperCard(p,lang,file,false)).join('')}</div>
    </div>
  </div></section>`;
}
function record(lang) {
  return renderRecord(lang, {sections:profile.sections, papers, figures, home:homePath(lang), paperPath, rel, html});
}
const publicUrl = file => siteURL + file.replace(/index\.html$/, '');
function page(lang,file,body,p) {
  const twin = p ? paperPath(otherLanguage(lang),p.id) : homePath(otherLanguage(lang));
  const metadata = searchMetadata({
    lang, url:publicUrl(file), twin:publicUrl(twin), siteURL, profile, paper:p,
    image:siteURL + (p ? figures[p.id].image : interactionImage), html, authorList, isProfileAuthor
  });
  return `<!doctype html>
<html lang="${lang==='zh'?'zh-CN':'en'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${metadata}
${p?'':`<script>
try {
  if(!location.hash && !location.search && !sessionStorage.getItem('hj.entered') &&
     !navigator.connection?.saveData && matchMedia('(prefers-reduced-motion:no-preference)').matches) {
    sessionStorage.setItem('hj.entered','1');
    document.documentElement.classList.add('premiere');
  }
} catch {}
</script>`}
<style>@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>
<link rel="icon" href="${rel(file,'assets/images/monogram.svg')}"><link rel="stylesheet" href="${rel(file,'assets/styles/site.css')}"><script defer src="${rel(file,'assets/js/site.js')}"></script>
<link rel="stylesheet" href="${rel(file,'assets/styles/quick-search.css')}"><script defer src="${rel(file,'assets/js/quick-search.js')}"></script>
${p ? `<link rel="stylesheet" href="${rel(file,'assets/styles/paper-detail.css')}"><script defer src="${rel(file,'assets/js/paper-detail.js')}"></script>` : `<link rel="stylesheet" href="${rel(file,'assets/styles/record.css')}"><link rel="stylesheet" href="${rel(file,'assets/styles/stage.css')}"><link rel="stylesheet" href="${rel(file,'assets/styles/gallery.css')}"><script defer src="${rel(file,'assets/js/gallery.js')}"></script><script defer src="${rel(file,'assets/js/runner.js')}"></script><script defer src="${rel(file,'assets/js/duet.js')}"></script><script defer src="${rel(file,'assets/js/motion.js')}"></script>`}
<link rel="stylesheet" href="${rel(file,'assets/styles/experience.css')}">
<script defer src="${rel(file,'assets/js/experience.js')}"></script>
${p?'':`<script defer src="${rel(file,'assets/js/atlas.js')}"></script>`}
</head><body${p?'':' class="home"'}><a class="skip" href="#main">${zh(lang,'跳到正文','Skip to content')}</a>${topbar(lang,file,twin,!p)}<main id="main"><div class="flow" aria-hidden="true"><div class="planes"><i></i><i></i><i></i><i></i></div></div>${body}</main>
<footer><div class="container foot">
  <span>© <a href="${rel(file,homePath(lang))}">${zh(lang,'吉昊宇 · Haoyu Ji 个人主页','Haoyu Ji · Academic Homepage')}</a></span>
  <span>${html(profile.affiliation[lang])}</span>
  <button class="flow-control" type="button" hidden>
    <span>${icon('pause')}${zh(lang,'暂停背景动效','Pause background')}</span>
    <span>${icon('play')}${zh(lang,'恢复背景动效','Resume background')}</span>
  </button>
  <a href="#main">${zh(lang,'回到顶部','Back to top')}${icon('arrow')}</a>
</div></footer></body></html>`;
}
async function save(file, data) {
  const dest = path.join(out,file);
  await mkdir(path.dirname(dest),{recursive:true});
  await writeFile(dest,data);
}
await mkdir(path.join(out,'assets/js'),{recursive:true});
for (const dir of ['styles','images','papers']) await cp(path.join(root,'assets',dir),path.join(out,'assets',dir),{ recursive:true });
await optimizeFigures(out);
for (const name of ['site','experience','atlas','motion','runner','duet','paper-detail','quick-search','gallery']) {
  const file = 'assets/js/' + name + '.js';
  await save(file, await readFile(path.join(root,file)));
}
for (const p of papers) {
  const article = p.venue.startsWith('IEEE Transactions') || p.shortVenue === 'EHRE';
  const volume = p.volume?.match(/^(\d+)(?:\((\d+)\))?$/);
  const preprint = p.status === 'preprint';
  const type = preprint ? 'misc' : article ? 'article' : 'inproceedings';
  const publicationFields = preprint
    ? {archivePrefix: 'arXiv', eprint: p.eprint, primaryClass: p.primaryClass}
    : {[article ? 'journal' : 'booktitle']: p.venue};
  const fields = {title: '{' + p.title + '}', author: p.authors.split(', ').join(' and '),
    ...publicationFields, year: p.year,
    volume: volume?.[1], number: volume?.[2], pages: p.pages?.replace(/[–—]/g,'--'), doi: p.doi,
    url: p.url || new URL(p.links.find(l => l.label==='PDF')?.url || paperPath('en',p.id), siteURL).href};
  const lines = Object.entries(fields).filter(([,value])=> value).map(([key,value])=>'  '+key+' = {'+value+'}');
  await save('papers/'+p.id+'/citation.bib','@'+type+'{'+p.id+p.year+',\n'+lines.join(',\n')+'\n}\n');
}
for (const lang of ['zh','en']) {
  const home=homePath(lang);
  const index = JSON.stringify(searchData(lang));
  versions.set(indexPath(lang),createHash('sha256').update(index).digest('hex').slice(0,10));
  await save(indexPath(lang),index);
  await save(home, page(lang,home,hero(lang,home)+highlights(lang)+education(lang,home)+publications(lang,home)+record(lang)));
  for(const p of papers) {
    const file = paperPath(lang,p.id);
    await save(file, page(lang,file,detail(p,lang,file,{figures,traces,pubOrder,authors,authorship,venue,statusSuffix,homePath,paperPath,rel,html,localized,zh,ext}),p));
  }
}
const pages = ['zh','en'].flatMap(lang => [homePath(lang), ...papers.map(p => paperPath(lang,p.id))]);
await publishSearchFiles({ save, siteURL, urls:pages.map(publicUrl), html });
await save('.nojekyll','');
console.log('Built both homepages and '+papers.length*2+' paper pages in public/.');
