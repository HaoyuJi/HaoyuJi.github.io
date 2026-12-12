(() => {
  const open = document.querySelector('.gallery-trigger');
  const cards = [...document.querySelectorAll('#featured .paper-card')];
  if (!window.HTMLDialogElement || !cards.length) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (cn,en) => zh ? cn : en;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const dialog = document.createElement('dialog');
  dialog.className = 'gallery';
  dialog.setAttribute('aria-label',t('代表作画廊','Featured research'));
  const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m10 5-7 7 7 7M3 12h18"/></svg>';
  dialog.innerHTML = `
    <div class="gallery-top">
      <div class="gallery-label">${t('代表作','Featured research')}<span class="gallery-index"></span></div>
      <button class="gallery-mode" type="button"></button>
      <button class="gallery-close" autofocus type="button" aria-label="${t('关闭画廊','Close gallery')}">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></svg>
      </button>
    </div>
    <div class="gallery-stage">
      <div class="gallery-art"><img alt=""></div>
      <div class="gallery-copy">
        <p class="gallery-meta"></p>
        <h3 lang="en" aria-live="polite"></h3>
        <p class="gallery-summary"></p>
        <div class="gallery-actions"></div>
      </div>
      <p class="gallery-source" hidden>
        <span></span>
        <a target="_blank" rel="noopener">${t('图片来源','Source')}</a>
        <a target="_blank" rel="noopener">${t('打开原图','Full size')}</a>
      </p>
    </div>
    <div class="gallery-bottom">
      <button type="button" class="prev" aria-label="${t('上一篇','Previous paper')}">${arrow}</button>
      <div class="gallery-strip"></div>
      <button type="button" class="next" aria-label="${t('下一篇','Next paper')}">${arrow}</button>
    </div>`;
  document.body.append(dialog);
  const el = q => dialog.querySelector(q);
  const stage = el('.gallery-stage');
  const mode = el('.gallery-mode');
  const art = el('.gallery-art img');
  const source = el('.gallery-source');
  const links = source.querySelectorAll('a');
  let index = 0, startTouch;
  let thumbs;
  function buildStrip() {
    thumbs = cards.map((card,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label',card.querySelector('h3').textContent);
      const image = document.createElement('img');
      image.src = card.querySelector('.thumb img').src;
      image.alt = '';
      button.append(image);
      button.addEventListener('click',() => show(i));
      el('.gallery-strip').append(button);
      return button;
    });
  }
  function show(number,framework = false) {
    const old = index;
    index = (number+cards.length)%cards.length;
    const card = cards[index];
    const data = card.dataset;
    const title = card.querySelector('h3').textContent;
    el('.gallery-index').textContent = String(index+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
    mode.hidden = !data.framework;
    mode.textContent = framework ? t('返回简介','Overview') : t('方法框架','Method diagram');
    stage.classList.toggle('show-framework',framework);
    source.hidden = !framework;
    if (framework) {
      source.querySelector('span').textContent = data.caption;
      links[0].href = data.credit;
      links[1].href = data.framework;
    }
    art.alt = framework ? data.caption : title;
    art.src = framework ? data.framework : card.querySelector('.thumb img').src;
    el('.gallery-meta').textContent = [...card.querySelectorAll('.paper-meta span')].map(n=>n.textContent).join('   ·   ');
    el('h3').textContent = title;
    el('.gallery-summary').textContent = card.querySelector('.card-summary').textContent;
    el('.gallery-actions').replaceChildren(card.querySelector('.card-links').cloneNode(true));
    thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    stage.scrollTop = 0;
    if (motion.matches && dialog.open) {
      stage.animate([{opacity:.3,transform:'translateX('+(number===old?0:number>old?12:-12)+'px)'},{opacity:1,transform:'none'}],
        {duration:280,easing:'cubic-bezier(.23,.7,.2,1)'});
    }
  }
  open.hidden = false;
  open.addEventListener('click',() => {
    if (!thumbs) buildStrip();
    show(index);
    dialog.showModal();
  });
  el('.gallery-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e => { if(e.target===dialog) dialog.close(); });
  mode.addEventListener('click',()=>show(index,source.hidden));
  el('.prev').addEventListener('click',()=>show(index-1));
  el('.next').addEventListener('click',()=>show(index+1));
  dialog.addEventListener('keydown',e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key==='ArrowRight') show(index+1);
    else if (e.key==='ArrowLeft') show(index-1);
    else return;
    e.preventDefault();
  });
  stage.addEventListener('touchstart',event => {
    startTouch = event.touches.length===1 ? event.touches[0] : null;
  },{passive:true});
  stage.addEventListener('touchend',event => {
    if (!startTouch) return;
    const dx = event.changedTouches[0].clientX - startTouch.clientX;
    const dy = event.changedTouches[0].clientY - startTouch.clientY;
    if (Math.abs(dx)>50 && Math.abs(dx)>1.5*Math.abs(dy)) show(index + (dx<0 ? 1 : -1));
    startTouch = null;
  },{passive:true});
})();
