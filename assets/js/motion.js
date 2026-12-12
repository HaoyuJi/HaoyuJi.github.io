(() => {
  const study = document.querySelector('.study');
  const get = selector => study.querySelector(selector);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const zh = document.documentElement.lang.startsWith('zh');
  const controls = get('.study-controls');
  const play = get('.play-study');
  const range = get('input');
  const head = get('.playhead');
  const track = get('.pose-controls');
  const scanner = get('.scanner');
  const orbit = get('.orbit');
  const marker = get('.joint-halo');
  const bubbleTime = get('.interaction-time');
  const bubbles = [...study.querySelectorAll('.bubble-flight i')];
  const focus = get('.frame-focus');
  const buttons = [...study.querySelectorAll('[data-scene]')];
  const states = {
    play: zh ? '播放动作分割示意' : 'Play the segmentation sequence',
    pause: zh ? '暂停' : 'Pause animation',
    replay: zh ? '重播动作分割示意' : 'Replay the segmentation sequence'
  };
  const scenes = {
    stride: {
      labels: zh ? ['行走','加速','奔跑腾空','单腿支撑','减速'] :
        ['Walking','Accelerating','Flight phase','Single-leg support','Slowing down'],
      // Model origins and near-side shoulder markers on the 1000 x 550 plate.
      centers: [8.8,24.4,48.5,73.8,90.1],
      shoulders: [[8.35,48.1],[28.35,36.9],[49.6,24.6],[76.1,36.3],[89.7,47.7]],
      duration: 8800
    },
    interaction: {
      labels: zh ? ['举起泡泡棒','吹出泡泡','伸手触碰','放低泡泡棒'] :
        ['Raising the wand','Blowing bubbles','Reaching out','Lowering the wand'],
      centers: [17.6,42.2,66.8,86.6], widths: [21.6,23,22,17], duration: 8200
    }
  };
  let scene, poses, frame, raf, lastTime, progress = 0;
  let playing = false, visible = !('IntersectionObserver' in window);
  let covered = false;
  let selection = 0;

  function pointAt(index) {
    frame = index;
    poses.forEach((pose,i) => pose.setAttribute('aria-pressed',String(i === index)));
    if (scene === scenes.stride) {
      const [x,y] = scene.shoulders[index];
      marker.style.left = x + '%';
      marker.style.top = y + '%';
    } else {
      focus.style.left = scene.centers[index] + '%';
      focus.style.width = scene.widths[index] + '%';
    }
  }

  function draw(t) {
    progress = t;
    const run = scene === scenes.stride;
    const x = run ? 100*t : 7 + 86.3*t;
    const closest = scene.centers.reduce((best,center,i) =>
      Math.abs(center-x) < Math.abs(scene.centers[best]-x) ? i : best,0);
    if (closest !== frame) pointAt(closest);
    head.style.transform = 'translateX(' + 100*t + '%)';
    // Keep the live playhead smooth without updating the accessibility tree
    // many times for the same percentage.
    const percent = Math.round(t*100);
    const label = scene.labels[frame] + ' · ' + percent + '%';
    if (range.getAttribute('aria-valuetext') !== label) range.setAttribute('aria-valuetext',label);
    if (run) {
      scanner.style.transform = 'translateX(' + (x-50) + '%)';
      orbit.style.transform = 'rotate(' + (t*198-67) + 'deg)';
    } else {
      bubbleTime.style.transform = 'translateX(' + 100*t + '%)';
      bubbles.forEach((bubble,i) => {
        const u = Math.max(0,Math.min(1,(t-i*.1-.1)/.59));
        bubble.style.opacity = Math.sin(u*Math.PI)*.88;
        bubble.style.transform = 'translate(' + (165+i*24)*u + '%, ' + (-220-i*53)*u + '%) scale(' + (.45+.6*u) + ')';
      });
    }
  }

  function tick(time) {
    if (lastTime !== null) {
      draw(Math.min(1,progress+(time-lastTime)/scene.duration));
      range.value = Math.round(progress*1000);
    }
    lastTime = time;
    if (progress >= 1) {
      playing = false;
      sync();
    } else raf = requestAnimationFrame(tick);
  }

  // A single clock for both views. No background polling, scrolling handler or
  // per-frame geometry reads. Closing a dialog resumes only an active sequence.
  function sync() {
    const state = playing ? 'pause' : progress >= 1 ? 'replay' : 'play';
    play.dataset.state = state;
    play.setAttribute('aria-label',states[state]);
    play.title = states[state];
    study.classList.toggle('at-rest',!playing && (progress === 0 || progress === 1));
    cancelAnimationFrame(raf);
    lastTime = null;
    const active = playing && visible && !document.hidden && !covered;
    study.classList.toggle('playing',active);
    if (active) raf = requestAnimationFrame(tick);
  }

  function seek(t) {
    playing = false;
    draw(t);
    range.value = Math.round(t*1000);
    sync();
  }

  function selectScene(name,autoplay) {
    const run = name === 'stride';
    scene = scenes[name];
    document.body.classList.toggle('light-stage',!run);
    document.querySelector('meta[name=theme-color]').content = run ? '#091f29' : '#f5faf8';
    get('.stride').hidden = !run;
    get('.interaction').hidden = run;
    for (const btn of buttons) btn.setAttribute('aria-pressed',String(btn.dataset.scene === name));
    poses = scene.labels.map((label,i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pose';
      b.setAttribute('aria-label',label);
      const x = scene.centers[i];
      const start = run ? i ? (x+scene.centers[i-1])/2 : 0 : x-scene.widths[i]/2;
      const end = run ? i===4 ? 100 : (x+scene.centers[i+1])/2 : x+scene.widths[i]/2;
      b.style.left = start+'%';
      b.style.width = (end-start)+'%';
      b.addEventListener('click',() => seek(run ? x/100 : (x-7)/86.3));
      return b;
    });
    track.replaceChildren(...poses);
    frame = -1;
    playing = autoplay;
    draw(0);
    range.value = 0;
    sync();
  }

  for (const btn of buttons) {
    btn.addEventListener('click',async () => {
      const token = ++selection;
      const name = btn.dataset.scene;
      if (scene === scenes[name]) return;
      if (name === 'interaction') {
        const img = get('.interaction img');
        if (!img.src) img.src = img.dataset.src;
        btn.setAttribute('aria-busy','true');
        try { await img.decode(); }
        catch { if (!img.naturalWidth) return; }
        finally { btn.removeAttribute('aria-busy'); }
        if (selection !== token) return;
      }
      const change = () => selectScene(name,!reduce.matches);
      if (!reduce.matches && document.startViewTransition) document.startViewTransition(change);
      else change();
    });
  }
  range.addEventListener('input',() => seek(Number(range.value)/1000));
  play.addEventListener('click',() => {
    if (progress >= 1) draw(0);
    playing = !playing;
    sync();
  });
  reduce.addEventListener('change',() => seek(0));
  document.addEventListener('visibilitychange',sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .12;
      sync();
    },{threshold:[0,.12]}).observe(study);
  }
  const dialogs = [...document.querySelectorAll('dialog')];
  const dialogObserver = new MutationObserver(() => {
    covered = dialogs.some(d => d.open);
    sync();
  });
  for (const dialog of dialogs) dialogObserver.observe(dialog,{attributes:true,attributeFilter:['open']});
  controls.hidden = false;
  const autoplay = !reduce.matches && !navigator.connection?.saveData && (!location.hash || location.hash === '#about');
  selectScene('stride',autoplay);
})();
