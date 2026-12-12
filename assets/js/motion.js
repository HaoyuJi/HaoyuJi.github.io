(() => {
  const hero = document.querySelector('.hero');
  const study = document.querySelector('.study');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const zh = document.documentElement.lang.startsWith('zh');
  const canvas = hero.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const controls = study.querySelector('.study-controls');
  const play = controls.querySelector('button');
  const slider = controls.querySelector('input');
  const states = {
    play: zh ? '播放动作分割示意' : 'Play the segmentation sequence',
    pause: zh ? '暂停' : 'Pause animation',
    replay: zh ? '重播动作分割示意' : 'Replay the segmentation sequence'
  };
  const phases = zh
    ? ['举起泡泡棒', '吹出泡泡', '伸手触碰', '放低泡泡棒']
    : ['Raising the wand', 'Blowing bubbles', 'Reaching out', 'Lowering the wand'];
  const duration = 8200;
  const centers = [17.6, 42.2, 66.8, 86.6];
  const widths = [21.6, 23, 22, 17];
  // The timeline spans x = 7% ... 93.3% of the illustration.
  const times = centers.map(x => (x - 7) / 86.3);
  let currentFrame = -1;
  let progress = 0;
  let previousTime = null;
  let playing = false;
  let visible = !('IntersectionObserver' in window);
  let raf = 0;

  // The four pose centers follow the keyframes in the wordless illustration.
  function setTime(value) {
    progress = value;
    const frame = times.reduce((best, t, i) => Math.abs(t - value) < Math.abs(times[best] - value) ? i : best, 0);
    study.style.setProperty('--position', (value * 100) + '%');
    if (frame !== currentFrame) {
      currentFrame = frame;
      study.style.setProperty('--frame', centers[frame] + '%');
      study.style.setProperty('--frame-width', widths[frame] + '%');
      poses.forEach((pose, i) => pose.setAttribute('aria-pressed', String(i === frame)));
    }
    slider.value = Math.round(value * 1000);
    slider.setAttribute('aria-valuetext', phases[frame] + ' · ' + Math.round(value * 100) + '%');
    for (const [index, bubble] of bubbles.entries()) {
      const t = Math.max(0, Math.min(1, (value - index * .1 - .1) / .59));
      bubble.style.opacity = Math.sin(t * Math.PI) * .88;
      const drift = (165 + index * 24) * t + 20 * Math.sin(t * 6 + index);
      bubble.style.transform = 'translate(' + drift + '%, ' + (-220 - index * 53) * t + '%) scale(' + (.45 + .6 * t) + ')';
    }
  }
  const bubbles = [...study.querySelectorAll('.bubble-flight i')];
  const poses = phases.map((phase, i) => {
    const pose = document.createElement('button');
    pose.className = 'pose';
    pose.setAttribute('aria-label', phase);
    pose.style.left = centers[i] + '%';
    pose.style.width = widths[i] + '%';
    pose.addEventListener('click', () => {
      playing = false;
      setTime(times[i]);
      updatePlayback();
    });
    study.insertBefore(pose, controls);
    return pose;
  });
  function updatePlayback() {
    const state = playing ? 'pause' : progress >= 1 ? 'replay' : 'play';
    play.dataset.state = state;
    play.setAttribute('aria-label', states[state]);
    play.title = states[state];
    study.classList.toggle('at-rest', state === 'replay' || (!playing && !progress));
    cancelAnimationFrame(raf);
    previousTime = null;
    if (playing && visible && !document.hidden) raf = requestAnimationFrame(step);
  }
  function step(now) {
    if (previousTime !== null) setTime(Math.min(1, progress + (now - previousTime) / duration));
    previousTime = now;
    if (progress === 1) {
      playing = false;
      updatePlayback();
    } else {
      raf = requestAnimationFrame(step);
    }
  }
  slider.addEventListener('input', () => {
    playing = false;
    setTime(Number(slider.value) / 1000);
    updatePlayback();
  });
  play.addEventListener('click', () => {
    if (progress >= 1) setTime(0);
    playing = !playing;
    updatePlayback();
  });
  motion.addEventListener('change', () => {
    playing = false;
    setTime(0);
    updatePlayback();
  });
  document.addEventListener('visibilitychange', updatePlayback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      updatePlayback();
    }, { threshold: 0.1 }).observe(study);
  }
  controls.hidden = false;
  setTime(0);
  playing = !motion.matches && (!location.hash || location.hash === '#about');
  updatePlayback();

  // Fine contours extend the motion traces to the edges of the hero.
  function paintField() {
    const { width, height } = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    ctx.setTransform(width * scale / 1440, 0, 0, height * scale / 550, 0, 0);
    const gradient = ctx.createLinearGradient(0, 0, 1440, 0);
    gradient.addColorStop(0, '#4c989461');
    gradient.addColorStop(.12, '#6eb5a811');
    gradient.addColorStop(.28, '#92bfc300');
    gradient.addColorStop(.53, '#619d9c1a');
    gradient.addColorStop(.74, '#386e850a');
    gradient.addColorStop(1, '#38868761');
    ctx.strokeStyle = gradient;
    ctx.lineWidth = .72;
    for (let line = 0; line < 35; line++) {
      ctx.beginPath();
      ctx.moveTo(-10, 349 + 6 * line);
      ctx.bezierCurveTo(290, 640 - 6 * line, 465, 375 + 10 * line, 706, 422 + 1.5 * line);
      ctx.bezierCurveTo(1020, 467 - 8 * line, 1180, 578 + line * 1.9, 1460, 290 + 5 * line);
      ctx.stroke();
    }
    for (let line = 0; line < 16; line++) {
      ctx.beginPath();
      ctx.moveTo(685, 60 + 11 * line);
      ctx.bezierCurveTo(790, 160 - 8 * line, 1120, -96 + line * 10, 1450, 157 - 7 * line);
      ctx.stroke();
    }
  }
  if (ctx) {
    paintField();
    if ('ResizeObserver' in window) new ResizeObserver(paintField).observe(hero);
    else window.addEventListener('resize', paintField);
  }
})();
