(() => {
  const paper = document.querySelector('.paper-detail');
  if (!paper) return;

  const copy = paper.querySelector('.copy-cite');
  const status = paper.querySelector('.copy-status');
  const citation = paper.querySelector('.citation-text');
  let resetStatus;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(resetStatus);
    copy.disabled = true;
    try {
      await navigator.clipboard.writeText(citation.textContent.trim());
      status.textContent = copy.dataset.copied;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(citation);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = copy.dataset.manual;
    } finally {
      copy.disabled = false;
      resetStatus = setTimeout(() => { status.textContent = ''; }, 3500);
    }
  });

  const dialog = paper.querySelector('.figure-dialog');
  if (!dialog.showModal) return;
  const stage = dialog.querySelector('.figure-stage');
  const image = stage.querySelector('img');
  const zoom = dialog.querySelector('.figure-zoom');
  const original = dialog.querySelector('.figure-original');
  const caption = dialog.querySelector('#figure-caption');

  function scaleFigure(enlarge, x = 0.5, y = 0.5) {
    stage.classList.toggle('zoomed', enlarge);
    zoom.setAttribute('aria-pressed', String(enlarge));
    zoom.textContent = enlarge ? zoom.dataset.fit : zoom.dataset.zoom;
    stage.scrollLeft = x * stage.scrollWidth - stage.clientWidth / 2;
    stage.scrollTop = y * stage.scrollHeight - stage.clientHeight / 2;
  }

  const links = [...paper.querySelectorAll('.figure-trigger')];
  const swap = dialog.querySelector('.figure-switch');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let current = 0;
  function displayFigure(index) {
    const link = links[index];
    current = index;
    image.src = original.href = link.href;
    caption.textContent = link.querySelector('img').alt;
    swap.textContent = index ? swap.dataset.cover : swap.dataset.method;
    if (!dialog.open) dialog.showModal();
    scaleFigure(false);
    if (motion.matches) image.animate([{opacity:.35,transform:'scale(.985)'},{opacity:1,transform:'none'}],
      {duration:220,easing:'ease-out'});
  }
  if (links.length === 2) {
    swap.hidden = false;
    swap.addEventListener('click',()=>displayFigure(1-current));
    dialog.addEventListener('keydown',e=>{
      if (e.altKey || e.metaKey || e.ctrlKey || e.repeat || stage.classList.contains('zoomed')) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      displayFigure(1-current);
    });
  }
  links.forEach((link,index) => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      displayFigure(index);
    });
  });
  image.addEventListener('click', event => {
    const rect = image.getBoundingClientRect();
    scaleFigure(!stage.classList.contains('zoomed'),
      (event.clientX - rect.left) / rect.width,
      (event.clientY - rect.top) / rect.height);
  });
  zoom.addEventListener('click', () => scaleFigure(!stage.classList.contains('zoomed')));
  dialog.querySelector('.figure-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target === stage) dialog.close();
  });
})();
