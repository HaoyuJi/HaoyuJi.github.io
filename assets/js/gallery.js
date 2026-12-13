(() => {
  const open = document.querySelector('.gallery-trigger');
  const cards = [...document.querySelectorAll('#all .paper-card')];
  if (!open || !window.HTMLDialogElement || !cards.length) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (cn,en) => zh ? cn : en;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const dialog = document.createElement('dialog');
  dialog.className = 'gallery';
  dialog.setAttribute('aria-label',t('论文封面墙','Publication covers'));
  const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m10 5-7 7 7 7M3 12h18"/></svg>';
  dialog.innerHTML = `
    <div class="gallery-top">
      <div class="gallery-label">
        <button class="gallery-grid" type="button">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>
          ${t('全部封面','All covers')}
        </button>
        <strong>${t('论文封面墙','Publication covers')}</strong>
        <span class="gallery-index"></span>
      </div>
      <button class="gallery-mode" type="button"></button>
      <button class="gallery-close" autofocus type="button" aria-label="${t('关闭画廊','Close gallery')}">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></svg>
      </button>
    </div>
    <div class="gallery-window">
    <div class="gallery-stage gallery-panel">
      <div class="gallery-art"><img alt="" draggable="false"></div>
      <div class="gallery-copy">
        <p class="gallery-meta"></p>
        <h3 lang="en" aria-live="polite"></h3>
        <p class="gallery-summary"></p>
        <div class="gallery-actions"></div>
      </div>
      <p class="gallery-source" hidden>
        <span></span>
        <button type="button" class="gallery-zoom" aria-pressed="false">
          <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6"/><path class="zoom-plus" d="M10 7v6"/></svg>
          <span></span>
        </button>
        <a target="_blank" rel="noopener">${t('图片来源','Source')}</a>
        <a target="_blank" rel="noopener">${t('打开原图','Full size')}</a>
      </p>
    </div>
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
  const gridButton = el('.gallery-grid');
  const strip = el('.gallery-strip');
  const countLabel = el('.gallery-index');
  const board = () => dialog.classList.contains('show-board');
  const viewport = el('.gallery-window');
  const art = el('.gallery-art');
  const image = el('.gallery-art img');
  const zoomButton = el('.gallery-zoom');
  const source = el('.gallery-source');
  const wrap = n => (n + cards.length) % cards.length;
  const clamp = (n, limit) => Math.max(-limit, Math.min(limit,n));
  const translate = x => 'translate3d('+x+'px,0,0)';
  let index = 0, overviewTop = 0, thumbs, gesture, neighbor, zoom;
  function buildStrip() {
    thumbs = cards.map((card,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = card.querySelector('h3').textContent;
      button.setAttribute('aria-label',button.title);
      const thumb = document.createElement('img');
      thumb.src = card.querySelector('.thumb img').src;
      thumb.alt = '';
      const meta = document.createElement('span');
      meta.textContent = card.querySelector('.venue').textContent.split(' · ')[0];
      const serial = document.createElement('b');
      serial.textContent = String(i+1).padStart(2,'0');
      const caption = document.createElement('span');
      caption.className = 'cover-name';
      caption.lang = 'en';
      caption.textContent = card.querySelector('h3').textContent;
      button.append(thumb, serial, meta, caption);
      button.addEventListener('click',() => {
        const fromBoard = board();
        if (fromBoard) {
          strip.scrollTop=0;
          dialog.classList.remove('show-board');
          gridButton.focus({preventScroll:true});
          index = i;
        }
        show(i,!fromBoard && useDiagram(i));
      });
      strip.append(button);
      return button;
    });
  }

  function paint(panel, paper, framework) {
    const card = cards[paper];
    const {caption,credit} = card.dataset;
    const title = card.querySelector('h3').textContent;
    const figure = panel.querySelector('img');
    const captionBar = panel.querySelector('.gallery-source');
    panel.classList.toggle('show-framework',framework);
    captionBar.hidden = !framework;
    if (framework) {
      captionBar.querySelector('span').textContent = caption;
      const links = captionBar.querySelectorAll('a');
      links[0].href = credit;
      links[0].textContent = card.hasAttribute('data-schematic') ? t('依据论文','Paper') : t('图片来源','Source');
      links[1].href = card.dataset.framework;
    }
    panel.querySelector('.signal-trace')?.remove();
    const trace = card.querySelector('.signal-trace');
    if (motion.matches && !framework && trace) figure.after(trace.cloneNode(true));
    figure.alt = framework ? caption : title;
    figure.src = framework ? card.dataset.framework : card.querySelector('.thumb img').src;
    panel.querySelector('.gallery-meta').textContent =
      [...card.querySelectorAll('.paper-meta span')].map(n=>n.textContent).join('   ·   ');
    panel.querySelector('h3').textContent = title;
    panel.querySelector('.gallery-summary').textContent = card.querySelector('.card-summary').textContent;
    const actions = card.querySelector('.card-links').cloneNode(true);
    actions.querySelector('.method-peek')?.remove();
    panel.querySelector('.gallery-actions').replaceChildren(actions);
    panel.scrollTop = 0;
  }

  // Only the adjacent paper is mounted during a drag or a slide transition.
  function clearSlide() {
    stage.getAnimations().forEach(animation=>animation.cancel());
    stage.style.transform = '';
    neighbor?.remove();
    neighbor = null;
  }
  function adjacent(direction) {
    neighbor?.remove();
    neighbor = stage.cloneNode(true);
    neighbor.classList.remove('gallery-stage','dragging');
    neighbor.inert = true;
    neighbor.setAttribute('aria-hidden','true');
    if (direction) paint(neighbor,wrap(index+direction),useDiagram(index+direction));
    viewport.append(neighbor);
    if (!direction) neighbor.scrollTop = stage.scrollTop;
  }
  function settle(from, peerFrom, peerTo) {
    const peer = neighbor;
    const timing = {duration:230+170*Math.abs(from)/viewport.clientWidth, easing:'cubic-bezier(.2,.72,.17,1)'};
    stage.style.transform = '';
    peer.style.transform = translate(peerTo);
    stage.animate([{transform:translate(from)},{transform:translate(0)}],timing);
    const exit = peer.animate([{transform:translate(peerFrom)},{transform:translate(peerTo)}],timing);
    exit.onfinish = () => {
      peer.remove();
      if (neighbor === peer) neighbor = null;
    };
  }
  // Keep the reader in diagram mode while navigating between papers.
  const useDiagram = n => !source.hidden && !!cards[wrap(n)].dataset.framework;
  function show(number, framework = useDiagram(number), dx = 0) {
    const direction = Math.sign(number-index);
    const animate = motion.matches && dialog.open;
    const distance = direction * viewport.clientWidth;
    const returnToText = dialog.open && !direction && !framework && !source.hidden;
    if (framework) overviewTop = direction || !dialog.open ? 0 : stage.scrollTop;
    gesture = null;
    stage.classList.remove('dragging');
    clearSlide();
    if (direction && animate) adjacent(0);
    if (stage.contains(document.activeElement) || (mode.matches(':focus') && !cards[wrap(number)].dataset.framework)) {
      el(direction<0 ? '.prev' : '.next').focus({preventScroll:true});
    }
    index = wrap(number);
    resetZoom();
    paint(stage,index,framework);
    if (returnToText) stage.scrollTop = overviewTop;
    countLabel.textContent = String(index+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
    mode.hidden = !cards[index].dataset.framework;
    mode.textContent = framework ? t('返回简介','Overview') :
      cards[index].hasAttribute('data-schematic') ? t('示意图','Sketch') : t('框架图','Diagram');
    thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    if (thumbs.includes(document.activeElement)) thumbs[index].focus({preventScroll:true});
    if (dialog.open && !board()) centerThumb();
    if (!animate) return;
    if (direction) {
      settle(dx+distance,dx,-distance);
      const arrow = el(direction<0 ? '.prev' : '.next');
      arrow.animate([{translate:'0'}, {translate:(direction*4)+'px'}, {translate:'0'}],{duration:260});
    } else {
      stage.animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230});
    }
  }

  function resetZoom() {
    zoom = null;
    stage.classList.remove('zoomed');
    image.style.transform = '';
    zoomButton.setAttribute('aria-pressed','false');
    zoomButton.removeAttribute('title');
    zoomButton.querySelector('span').textContent = t('放大查看','Zoom in');
  }
  function pan(x,y) {
    zoom.x = clamp(x,zoom.maxX);
    zoom.y = clamp(y,zoom.maxY);
    image.style.transform = translate(zoom.x)+' translateY('+zoom.y+'px) scale('+zoom.scale+')';
  }
  function toggleZoom(e) {
    if (source.hidden || !image.complete || !image.naturalWidth) return;
    if (zoom) return resetZoom();
    const box = art.getBoundingClientRect();
    const fit = Math.min(box.width/image.naturalWidth,box.height/image.naturalHeight);
    const scale = Math.min(5, Math.max(2, 1/fit));
    // Clamp to the image itself, excluding the letterboxing around a wide diagram.
    zoom = {
      scale, maxX:Math.max(0,(image.naturalWidth*fit*scale-box.width)/2),
      maxY:Math.max(0,(image.naturalHeight*fit*scale-box.height)/2)
    };
    stage.classList.add('zoomed');
    const anchor = e.currentTarget===art && e.detail;
    pan(anchor ? (box.left+box.width/2-e.clientX)*scale : 0,
        anchor ? (box.top+box.height/2-e.clientY)*scale : 0);
    zoomButton.setAttribute('aria-pressed','true');
    zoomButton.focus({preventScroll:true});
    zoomButton.title = t('拖动或使用方向键平移，点击还原','Drag or use the arrow keys to pan. Click to reset.');
    zoomButton.querySelector('span').textContent = t('还原 · 可拖动','Reset · Drag to pan');
  }
  art.addEventListener('click',toggleZoom);
  zoomButton.addEventListener('click',toggleZoom);
  window.addEventListener('resize',()=>{ if (zoom) resetZoom(); });

  // The contact sheet and the slide navigator share one set of images.
  // Switching layouts never changes the underlying order or page filters.
  function centerThumb() {
    const active=thumbs[index];
    strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
  }
  function openBoard(focus) {
    clearSlide();
    resetZoom();
    dialog.classList.add('show-board');
    countLabel.textContent=String(cards.length).padStart(2,'0');
    if (focus) {
      thumbs[index].focus({preventScroll:true});
      thumbs[index].scrollIntoView({block:'nearest'});
    } else strip.scrollTop=0;
  }
  open.hidden = false;
  function launch(sheet = true, diagram = false) {
    if (!thumbs) buildStrip();
    if (sheet) openBoard(false);
    else {
      dialog.classList.remove('show-board');
      show(index,diagram);
    }
    dialog.showModal();
    if (sheet) { strip.scrollTop=0; strip.scrollLeft=0; }
    else centerThumb();
  }
  for (const link of document.querySelectorAll('.paper-card .method-peek')) {
    const id = link.closest('.paper-card').dataset.paper;
    const position = cards.findIndex(card => card.dataset.paper === id);
    if (position < 0) continue;
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      index = position;
      launch(false,true);
    });
  }
  // #covers can be shared in either language. Keep existing search terms
  // and restore the list's original anchor without adding a history entry.
  const anchor = '#' + open.id;
  open.addEventListener('click',()=>{
    history.replaceState({...history.state, coversFrom:location.hash},'',anchor);
    launch();
  });
  function followAnchor() {
    if (location.hash===anchor && !dialog.open) launch();
    else if (location.hash!==anchor && dialog.open) dialog.close();
  }
  window.addEventListener('hashchange',followAnchor);
  gridButton.addEventListener('click',()=>openBoard(true));

  // Preserve the reading position on Back even if the browser evicts this page.
  el('.gallery-actions').addEventListener('click',e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !e.target.closest('a:not([target])')) return;
    history.replaceState({...history.state, galleryReturn:{index, top:stage.scrollTop}},'');
  });
  window.addEventListener('pageshow',() => {
    const {galleryReturn, ...state} = history.state || {};
    if (galleryReturn) history.replaceState(state,'');
    if (!galleryReturn || dialog.open || performance.getEntriesByType('navigation')[0]?.type!=='back_forward') {
      followAnchor();
      return;
    }
    index = wrap(galleryReturn.index);
    open.focus({preventScroll:true});
    launch(false);
    stage.scrollTop = galleryReturn.top;
  });
  el('.gallery-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e => { if (e.target===dialog) dialog.close(); });
  dialog.addEventListener('close',()=>{
    if (location.hash===anchor) {
      const {coversFrom='#publications', ...state}=history.state || {};
      const url=new URL(location.href);
      url.hash=coversFrom;
      history.replaceState(state,'',url);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
    gesture = null;
    stage.classList.remove('dragging');
    clearSlide();
    resetZoom();
  });
  mode.addEventListener('click',()=>show(index,source.hidden));
  el('.prev').addEventListener('click',()=>show(index-1));
  el('.next').addEventListener('click',()=>show(index+1));
  dialog.addEventListener('keydown',e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !e.key.startsWith('Arrow')) return;
    const dx = Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
    const dy = Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
    if (board()) {
      const cols=getComputedStyle(strip).gridTemplateColumns.split(' ').length;
      const current=thumbs.indexOf(document.activeElement);
      const next=current<0?0:Math.max(0,Math.min(cards.length-1,current+dx+dy*cols));
      thumbs[next].focus();
    }
    else if (zoom && e.target===zoomButton) pan(zoom.x-dx*90,zoom.y-dy*90);
    else if (dx) show(index+dx);
    else return;
    e.preventDefault();
  });

  // Leave vertical scrolling and pinch zoom to the browser. Capture only once
  // the direction is clear, so an ordinary tap still reaches the diagram.
  viewport.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button!==0 || e.target.closest('button,a')) return;
    if ((zoom || e.pointerType==='mouse') && !art.contains(e.target)) return;
    gesture = {
      id:e.pointerId, startX:e.clientX, startY:e.clientY, startTime:e.timeStamp,
      x:zoom?.x, y:zoom?.y, width:viewport.clientWidth
    };
  });
  viewport.addEventListener('pointermove',e => {
    const g = gesture;
    if (!g || g.id!==e.pointerId) return;
    if (!g.dragging && e.pointerType==='mouse' && !(e.buttons&1)) {
      gesture = null;
      return;
    }
    const dx = clamp(e.clientX-g.startX,g.width);
    const dy = e.clientY-g.startY;
    if (!g.dragging) {
      if (Math.max(Math.abs(dx),Math.abs(dy))<7) return;
      if (!zoom && Math.abs(dx)<1.3*Math.abs(dy)) {
        gesture = null;
        return;
      }
      clearSlide();
      viewport.setPointerCapture(e.pointerId);
      g.dragging = true;
      stage.classList.add('dragging');
    }
    if (zoom) return pan(g.x+dx,g.y+dy);
    g.dx = dx;
    if (!motion.matches) return;
    const direction = dx<0 ? 1 : -1;
    if (g.direction!==direction) adjacent(direction);
    g.direction = direction;
    stage.style.transform = translate(dx);
    neighbor.style.transform = translate(dx+direction*g.width);
  });
  function release(e) {
    const g = gesture;
    if (e.type==='lostpointercapture' && e.target!==viewport) return;
    if (!g || e.pointerId!==g.id) return;
    gesture = null;
    stage.classList.remove('dragging');
    if (!g.dragging || zoom) return;
    const amount = Math.abs(g.dx);
    const flick = amount>24 && e.timeStamp-g.startTime<170;
    if (e.type==='pointerup' && (amount>Math.min(120,g.width*.18) || flick)) {
      show(index+(g.dx<0 ? 1 : -1),undefined,g.dx);
    } else if (neighbor && motion.matches) {
      settle(g.dx,g.dx+g.direction*g.width,g.direction*g.width);
    } else clearSlide();
  }
  viewport.addEventListener('pointerup',release);
  viewport.addEventListener('pointercancel',release);
  viewport.addEventListener('lostpointercapture',release);
})();
