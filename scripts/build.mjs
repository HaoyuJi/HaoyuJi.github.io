import { mkdir, readFile, writeFile, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { optimizeFigures } from './optimize-figures.mjs';
import { traceOverlay } from './figure-traces.mjs';
import { detail } from './paper-detail.mjs';
import { icon } from './icons.mjs';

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
for (const asset of ['styles/site.css', 'styles/paper-detail.css', 'js/site.js',
  'js/motion.js', 'styles/gallery.css', 'js/gallery.js', 'styles/stage.css', 'styles/quick-search.css', 'js/quick-search.js', 'js/paper-detail.js', 'images/monogram.svg']) {
  const file = 'assets/' + asset;
  const contents = await readFile(path.join(root, file));
  versions.set(file, createHash('sha256').update(contents).digest('hex').slice(0, 10));
}
const strideImage = 'assets/images/stride.webp';
const interactionImage = 'assets/images/interaction-sequence.webp';
const selected = ['lady', 'spectral-scalpel', 'lasau', 'relational-graph', 'snippet-transformer', 'physflownet', 'topology-motion'];
const traces = {};
for (const id of selected) {
  traces[id] = traceOverlay(id, await readFile(path.join(root,figures[id].image), 'utf8'));
}
const html = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zh = (lang, cn, en) => lang === 'zh' ? cn : en;
const localized = (data, lang, key) => data[key + (lang === 'zh' ? 'Zh' : 'En')];
const rootDir = lang => lang === 'en' ? 'en/' : '';
function rel(from, to) {
  const link = path.posix.relative(path.posix.dirname(from), to) || path.posix.basename(to);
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
  return `<section class="hero" id="about">
    <div class="container hero-grid">
      <div class="intro">
        <div class="identity">
          <img class="portrait" width="105" height="126" src="${rel(file,'assets/images/haoyu-ji.webp')}" alt="${html(profile.name[lang])}">
          <div>
            <h1>${profile.name[lang]}${lang === 'zh' ? '<i lang="en">Haoyu Ji</i>' : ''}</h1>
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
        <div class="study at-rest">
          <div class="stage-art">
            <div class="stride">
              <picture><source media="(max-width:600px)" srcset="${rel(file,'assets/images/stride-small.webp')}">
              <img src="${rel(file,strideImage)}" srcset="${rel(file,'assets/images/stride-small.webp')} 1000w, ${rel(file,strideImage)} 1680w" sizes="(max-width:920px) 96vw, (max-width:1400px) 55vw, 710px"
                fetchpriority="high" width="1000" height="550" alt="${zh(lang,'五帧人体网格展示从行走、加速到奔跑和减速的姿态变化。亮点标示关节。','Five poses from walking through acceleration, running and slowing down, with highlighted joints.')}"></picture>
              <div class="orbit" aria-hidden="true"></div>
              <div class="scanner" aria-hidden="true"><i></i></div>
              <div class="joint-halo" aria-hidden="true"></div>
            </div>
            <div class="interaction" hidden>
              <img width="1672" height="941" data-src="${rel(file,interactionImage)}" alt="${zh(lang,'研究者和儿童玩泡泡。上方四帧骨架呈现交互姿态，下方色带表示动作起止。','Four skeletal poses and a segmented timeline show a researcher and a child playing with bubbles.')}">
              <div class="frame-focus" aria-hidden="true"></div>
              <div class="bubble-flight" aria-hidden="true"><i></i><i></i><i></i></div>
              <span class="interaction-time" aria-hidden="true"></span>
            </div>
            <div class="pose-controls"></div>
          </div>
          <div class="study-controls" hidden>
            <button type="button" class="play-study" aria-label="${playLabel}" title="${playLabel}">${icon('play')}${icon('pause')}${icon('replay')}</button>
            <div class="timeline">
              <span class="segments" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
              <input type="range" min="0" max="1000" value="0" aria-label="${zh(lang,'拖动查看动作阶段','Scrub through the motion sequence')}">
              <span class="playhead"></span>
            </div>
            <div class="scenes" role="group" aria-label="${zh(lang,'选择演示场景','Choose motion sequence')}">
              <button type="button" data-scene="stride" aria-pressed="true" title="${zh(lang,'步态与奔跑','Walking and running')}" aria-label="${zh(lang,'步态与奔跑','Walking and running')}">${icon('running')}</button>
              <button type="button" data-scene="interaction" aria-pressed="false" title="${zh(lang,'双人互动','Two-person interaction')}" aria-label="${zh(lang,'双人互动','Two-person interaction')}">${icon('pair')}</button>
            </div>
          </div>
        </div>
      </figure>
    </div>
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
  const entries = profile.education.map((item, index) => {
    const ranks = item.ranks.map(rank => `<div><dt>${html(rank.label[lang])}</dt><dd>${html(rank.value)}</dd></div>`).join('');
    const emblem = ['hit-emblem.png','ouc-emblem.png'][index];
    return `<li class="edu-entry">
      <img loading="lazy" class="seal" src="${rel(file,'assets/images/'+emblem)}" alt="" width="58" height="58">
      <div class="edu-copy">
        <p class="edu-period">${html(item.period[lang])}</p>
        <h3>${html(item.school[lang])}</h3>
        <p class="edu-program">${html(item.program[lang])}</p>
        <dl class="edu-ranks">${ranks}</dl><p class="edu-honors">${html(item.honors[lang])}</p>
      </div></li>`;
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
  return `<div class="card-links">
    <a href="${rel(file,paperPath(lang,p.id))}">${icon('book')}${zh(lang,'论文详情','Paper details')}</a>
    ${links.map(l => l.label==='Code' ? ext(l.url,zh(lang,'代码','Code'),'','github') : ext(l.url,'PDF','','file')).join('')}
  </div>`;
}
function paperCard(p, lang, file, featured) {
  const href = rel(file,paperPath(lang,p.id));
  const framework = featured && figures[p.id].sourceFigure;
  const extra = framework ? ` data-framework="${rel(file,framework.image)}" data-caption="${html(localized(framework,lang,'caption'))}" data-credit="${html(framework.sourceUrl)}"` : '';
  return `<article class="paper-card" data-year="${p.year}" data-role="${p.role}" data-venue="${html(p.venue)}"${extra}>
    <a class="thumb" href="${href}" aria-label="${html(p.title)}" tabindex="-1"><img src="${rel(file,figures[p.id].image)}" width="800" height="444" loading="lazy" fetchpriority="low" alt="">${featured ? traces[p.id] : ''}</a>
    <div class="card-content">
      <div class="paper-meta"><span class="venue">${html(venue(p))}${statusSuffix(p,lang)}</span><span class="role">${html(authorship(p,lang))}</span></div>
      <h3 lang="en"><a href="${href}">${html(p.title)}</a></h3>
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
      <button type="button" class="gallery-trigger" hidden aria-haspopup="dialog" aria-label="${zh(lang,'浏览七篇代表作','Browse seven featured papers')}">${icon('gallery')}<span>${zh(lang,'代表作画廊','Gallery')}</span></button>
      <div class="segmented" aria-label="${zh(lang,'论文列表','Publication list')}">
        <a data-view="featured" href="#featured" aria-current="true">${zh(lang,'代表作','Featured')} <span>${selected.length}</span></a>
        <a data-view="all" href="#all">${zh(lang,'全部论文','All papers')} <span>${papers.length}</span></a>
      </div>
    </div>
    <div class="cards" id="featured">${selected.map(id => paperCard(papers.find(p => p.id===id),lang,file,true)).join('')}</div>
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
      <p class="filter-status" role="status"></p>
      <div class="paper-list">${pubOrder.map(p => paperCard(p,lang,file,false)).join('')}</div>
    </div>
  </div></section>`;
}
function record(lang) {
  const icons = {projects:'folder', patents:'patent', awards:'award', conferences:'mic', service:'service'};
  function recordItem(item) {
    const posters = (item.posters || []).map(id => {
      const paper = papers.find(p => p.id === id);
      return `<p><a class="poster" href="${rel(homePath(lang),paperPath(lang,id))}">${html(paper.title)}</a></p>`;
    });
    return `<li><h3>${html(item.title[lang])}</h3>
      ${item.meta[lang] ? '<p class="record-meta">'+html(item.meta[lang])+'</p>' : ''}
      ${item.detail[lang] ? '<p>'+html(item.detail[lang])+'</p>' : ''}${posters.join('')}</li>`;
  }
  return `<section id="record" class="record container">
    <div class="section-head"><h2>${zh(lang,'学术履历','Academic record')}</h2></div>
    <div class="record-list">${['projects','patents','awards','conferences','service'].map(id => {
      const section = profile.sections.find(item => item.id === id);
      return `<details id="${id}" class="record-group">
        <summary>${icon(icons[id])}<span>${html(section.title[lang])}</span><small>${section.items.length}</small>${icon('plus')}</summary>
        <ul>${section.items.map(recordItem).join('')}</ul>
      </details>`;
    }).join('')}</div>
  </section>`;
}
const publicUrl = file => siteURL + file.replace(/index\.html$/, '');
function page(lang,file,body,p) {
  const twin = p ? paperPath(otherLanguage(lang),p.id) : homePath(otherLanguage(lang));
  const title = p ? p.title + ' | Haoyu Ji' : zh(lang,'吉昊宇（Haoyu Ji）｜哈尔滨工业大学（深圳）','Haoyu Ji (吉昊宇) | Harbin Institute of Technology, Shenzhen');
  const description = p ? localized(p,lang,'abstract') : zh(lang,'吉昊宇（Haoyu Ji），哈尔滨工业大学（深圳）机械工程博士研究生。研究计算机视觉、人体行为分析与时序动作分割。','Haoyu Ji (吉昊宇) is a PhD student in Mechanical Engineering at Harbin Institute of Technology, Shenzhen, researching computer vision, human behavior analysis and temporal action segmentation.');
  const person = {'@context':'https://schema.org','@type':'ProfilePage',url:publicUrl(file),mainEntity:{
    '@type':'Person','@id':siteURL+'#person',name:profile.name[lang],alternateName:profile.name[otherLanguage(lang)],
    affiliation:{'@type':'CollegeOrUniversity',name:profile.affiliation[lang]},url:siteURL,
    sameAs:[profile.orcid,profile.scholar,profile.dblp,profile.github,profile.openreview]
  }};
  return `<!doctype html>
<html lang="${lang==='zh'?'zh-CN':'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${html(title)}</title>
<meta name="description" content="${html(description)}"><meta name="theme-color" content="${p ? '#f3f6f4' : '#091f29'}"><meta property="og:title" content="${html(title)}"><meta property="og:description" content="${html(description)}"><meta property="og:image" content="${siteURL + (p ? figures[p.id].image : strideImage)}">
<link rel="canonical" href="${publicUrl(file)}"><link rel="alternate" hreflang="${lang==='zh'?'zh-CN':'en'}" href="${publicUrl(file)}"><link rel="alternate" hreflang="${lang==='zh'?'en':'zh-CN'}" href="${publicUrl(twin)}">
${p ? '' : '<script type="application/ld+json">'+JSON.stringify(person).replace(/</g,'\\u003c')+'</script>'}
<style>@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>
<link rel="icon" href="${rel(file,'assets/images/monogram.svg')}"><link rel="stylesheet" href="${rel(file,'assets/styles/site.css')}"><script defer src="${rel(file,'assets/js/site.js')}"></script>
<link rel="stylesheet" href="${rel(file,'assets/styles/quick-search.css')}"><script defer src="${rel(file,'assets/js/quick-search.js')}"></script>
${p ? `<link rel="stylesheet" href="${rel(file,'assets/styles/paper-detail.css')}"><script defer src="${rel(file,'assets/js/paper-detail.js')}"></script>` : `<link rel="stylesheet" href="${rel(file,'assets/styles/stage.css')}"><link rel="stylesheet" href="${rel(file,'assets/styles/gallery.css')}"><script defer src="${rel(file,'assets/js/gallery.js')}"></script><script defer src="${rel(file,'assets/js/motion.js')}"></script>`}
</head><body${p?'':' class="home"'}><a class="skip" href="#main">${zh(lang,'跳到正文','Skip to content')}</a>${topbar(lang,file,twin,!p)}<main id="main">${body}</main>
<footer><div class="container foot"><span>© Haoyu Ji</span><span>${html(profile.affiliation[lang])}</span><a href="#main">${zh(lang,'回到顶部','Back to top')}</a></div></footer></body></html>`;
}
async function save(file, data) {
  const dest = path.join(out,file);
  await mkdir(path.dirname(dest),{recursive:true});
  await writeFile(dest,data);
}
await mkdir(path.join(out,'assets/js'),{recursive:true});
for (const dir of ['styles','images']) await cp(path.join(root,'assets',dir),path.join(out,'assets',dir),{ recursive:true });
await optimizeFigures(out);
for (const name of ['site','motion','paper-detail','quick-search','gallery']) {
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
    volume: volume?.[1], number: volume?.[2], pages: p.pages?.replace(/[–—]/g,'--'), doi: p.doi, url: p.url};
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
await save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(file => '<url><loc>'+html(publicUrl(file))+'</loc></url>').join('\n')+'\n</urlset>\n');
await save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+siteURL+'sitemap.xml\n');
await save('.nojekyll','');
console.log('Built both homepages and '+papers.length*2+' paper pages in public/.');
