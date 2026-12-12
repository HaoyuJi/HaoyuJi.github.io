import { icon } from './icons.mjs';

const order = ['projects','patents','awards','conferences','service'];

// Two inks keep the symbols legible on both the paper and dark backgrounds.
const marks = {
  projects: '<path d="m12 1 10 5.6-10 5.6L2 6.6z" fill="var(--signal)"/><path d="m2 10 10 5.5L22 10v3.5L12 19 2 13.5zm0 6L12 21l10-5v2.5L12 24 2 18.5z"/>',
  patents: '<path fill-rule="evenodd" d="M4 1h11l5 5v8h-3V8h-5V4H7v15h4v3H4zm5 9h6v2H9z"/><path fill="var(--signal)" d="m17 13 2 1 2 .5.3 2.4.5 1.5-1.8 1.4.4 3.7-3-1.7-3 1.7.2-3.6-1.6-1.6.6-2-.1-1.8 1.9-.6z"/>',
  awards: '<path fill="var(--signal)" d="m3 1 5 9 4-3L9 1zm12 0-3 6 4 3 5-9z"/><path fill-rule="evenodd" d="M12 7a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm0 3.1-1.45 3-3.35.5 2.4 2.3-.55 3.3L12 17.6l2.95 1.6-.55-3.3 2.4-2.3-3.35-.5z"/>',
  conferences: '<path d="M8 5a4 4 0 1 1 8 0v5a4 4 0 1 1-8 0z"/><path fill="var(--signal)" d="M3 9h2.8v1a6.2 6.2 0 1 0 12.4 0V9H21v1a9 9 0 0 1-7.5 8.9v1.5H18V23H6v-2.6h4.5v-1.5A9 9 0 0 1 3 10z"/>',
  service: '<path d="M3 5h5v14h12v3H3zm7-3h10v3H10zM2 1h5v3H2z"/><path fill="var(--signal)" d="m9.4 10.5 3.4 3.3 7.7-8.3L23 8l-10.1 10.4-5.8-5.7z"/>'
};
const mark = id => `<svg class="record-mark" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">${marks[id]}</svg>`;
const digits = n => String(n).padStart(2,'0');

function renderRecord(lang, {sections, papers, figures, home, paperPath, rel, html}) {
  const t = (cn,en) => lang==='zh' ? cn : en;
  const local = field => html(field[lang]);
  const heading = title => local(title).replaceAll('孤独症','<span class="term">孤独症</span>');
  const groups = order.map(id => sections.find(section => section.id===id));
  const art = id => `<img src="${rel(home,'assets/images/record/'+id+'.svg')}" alt="" width="720" height="432" loading="lazy" decoding="async">`;
  const symbol = name => `<div class="record-symbol">${icon(name)}</div>`;
  const tag = (label, active) => `<span class="record-state${active ? ' emphasis' : ''}">${label}</span>`;

  function project(item) {
    const active = item.status==='ongoing';
    const state = active ? t('在研','Ongoing') : t('已结项','Completed');
    return `<li class="record-row project-row">
      ${symbol(item.symbol)}
      <div class="record-text">
        <div class="record-topline"><h3>${heading(item.title)}</h3>${tag(state,active)}</div>
        <p class="funding"><strong>${local(item.sponsor)}</strong><span>${local(item.budget)}</span><code>${html(item.number)}</code></p>
        <p class="record-detail">${local(item.detail)}</p>
      </div>
    </li>`;
  }

  function patent(item) {
    const granted = item.status==='granted';
    const kind = item.type==='invention' ? t('发明专利','Invention patent') : t('实用新型专利','Utility model');
    const state = granted ? t('授权','Granted') : t('公开','Application published');
    const number = html(item.number);
    const label = t('复制专利号','Copy patent number');
    return `<li class="record-row patent-row">
      <time datetime="${item.date}"><b>${item.date.slice(0,4)}</b><span>${item.date.slice(5).replace('-','.')}</span></time>
      <div class="record-text">
        <h3>${heading(item.title)}</h3>
        <div class="patent-data">
          <div class="patent-id"><code>${number}</code>
            <button type="button" class="copy-patent" title="${label}" aria-label="${label} ${number}" hidden>${icon('copy')}${icon('check')}</button>
          </div>
          <span>${kind}</span>${tag(state,granted)}
        </div>
      </div>
    </li>`;
  }

  function awards(items) {
    const annual = items.filter(item=>item.period);
    const prizes = items.filter(item=>!item.period);
    const labels = item => item.distinctions.map(d=>`<span>${local(d)}</span>`).join('');
    return `<h3 class="award-heading">${icon('cap')}${t('学年荣誉','Academic honors')}</h3>
      <ul class="honors">${annual.map(item=>`<li class="record-row">
        <h4>${item.period}</h4><div class="distinctions">${labels(item)}</div>
      </li>`).join('')}</ul>
      <h3 class="award-heading">${icon('trophy')}${t('竞赛获奖','Competition awards')}</h3>
      <ul class="prizes">${prizes.map(item=>`<li class="record-row">
        ${symbol('award')}<div class="record-text"><h4>${local(item.title)}</h4>
        <div class="distinctions">${labels(item)}</div></div>
      </li>`).join('')}</ul>`;
  }

  function paperLink(id) {
    const paper = papers.find(p=>p.id===id);
    return `<a class="poster" href="${rel(home,paperPath(lang,id))}">
      <img src="${rel(home,figures[id].image)}" alt="" width="800" height="444" loading="lazy">
      <span lang="en">${html(paper.title)}</span>${icon('arrow')}
    </a>`;
  }
  function conference(item) {
    const roles = {
      attend: t('参会','Attendee'),
      chair: t('分会主席','Session chair'),
      poster: item.presentations.length===1 ? t('海报报告','Poster presentation') : t('两项海报报告','Two poster presentations'),
      talk: t('口头报告','Oral presentation')
    };
    const roleIcon = {attend:'ticket',poster:'display',talk:'mic',chair:'chair'};
    return `<li class="record-row conference-row">
      <time datetime="${item.year}">${item.year}</time>
      <div class="record-text">
        <h3>${heading(item.title)}</h3>
        <p class="conference-meta"><span>${icon('pin')}${local(item.location)}</span>
          <span>${icon(roleIcon[item.role])}${roles[item.role]}</span></p>
        ${item.detail ? `<p class="record-detail">${local(item.detail)}</p>` : ''}
        ${item.presentations.map(paperLink).join('')}
      </div>
    </li>`;
  }
  function service(item) {
    const entries = item.venues?.map(html) || item.memberships?.map(local);
    return `<li class="record-row service-row">
      ${symbol(item.symbol)}
      <div class="record-text">
        <h3>${heading(item.title)}</h3>
        ${entries ? `<ul class="service-list">${entries.map(text=>`<li>${text}</li>`).join('')}</ul>` :
          `<p class="session">${local(item.session)}</p><p class="record-detail">${local(item.detail)}</p>`}
      </div>
    </li>`;
  }

  function group({id,title,items}) {
    const row = {projects:project, patents:patent, conferences:conference, service}[id];
    const body = id==='awards' ? awards(items) : `<ul>${items.map(row).join('')}</ul>`;
    return `<details class="record-group" id="${id}">
      <summary>${mark(id)}${art(id)}<span>${local(title)}</span><small>${digits(items.length)}</small>${icon('plus')}</summary>
      <div class="record-body">${body}</div>
    </details>`;
  }

  return `<section id="record" class="record container">
    <div class="record-side">
      <div class="section-head"><h2>${t('学术履历','Academic record')}</h2></div>
      <div class="record-art" aria-hidden="true">${groups.map(({id},i)=>
        `<div data-art="${id}"${i===0?' class="current"':''}>${art(id)}</div>`).join('')}</div>
      <div class="record-index" role="navigation" aria-label="${t('学术履历栏目','Academic record sections')}" hidden>
        ${groups.map(({id,title})=>`<a href="#${id}" data-jump="${id}" aria-label="${local(title)}">${mark(id)}</a>`).join('')}
      </div>
    </div>
    <div class="record-list">${groups.map(group).join('')}</div>
  </section>`;
}

export { renderRecord };
