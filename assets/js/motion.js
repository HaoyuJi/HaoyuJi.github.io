(() => {
  const study=document.querySelector('.study');
  const get=selector=>study.querySelector(selector);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const zh=document.documentElement.lang.startsWith('zh');
  const play=get('.play-study'),range=get('input'),head=get('.playhead');
  const track=get('.pose-controls'),scanner=get('.scanner'),orbit=get('.orbit');
  const marker=get('.joint-halo'),turn=get('.turn-model'),rig=get('.rig-toggle');
  const buttons=[...study.querySelectorAll('[data-scene]')];
  const tau=Math.PI*2;
  // All durations are in milliseconds of visible playback.
  const cadence={orbit:24000,sweep:17800,switchRig:6000,blend:1050};
  const states={
    play:zh?'播放动作分割示意':'Play the segmentation sequence',
    pause:zh?'暂停动画':'Pause animation',
    replay:zh?'重播动作分割示意':'Replay the segmentation sequence'
  };
  const scenes={
    stride:{
      labels:zh?['行走','加速','奔跑','减速','恢复行走']:
        ['Walk','Accelerate','Run','Slow down','Resume walking'],
      centers:[.088,.244,.485,.738,.901],
      // Boundaries also define the colored segments on the timeline.
      edges:[0,.166,.365,.612,.82,1],
      shoulders:[[8.35,48.1],[28.35,36.9],[49.6,24.6],[76.1,36.3],[89.7,47.7]],
      duration:8800,canvas:get('.runner'),initial:.27
    },
    interaction:{
      labels:zh?['举起泡泡棒','吹出泡泡','伸手触碰','放低泡泡棒']:
        ['Raising the wand','Blowing bubbles','Reaching out','Lowering the wand'],
      centers:[.15,.359,.61,.864],edges:[0,.255,.47,.725,1],
      duration:8200,canvas:get('.duet'),initial:-.24
    }
  };
  let scene,poses,frame,model,raf,lastTime,progress=0;
  let playing=!reduce.matches && !navigator.connection?.saveData && (!location.hash || location.hash==='#about');
  let visible=!('IntersectionObserver' in window),covered=false;
  let angle,phase,spin,drag,dragged=false,hold=0;
  let outline=false,blend=0,rigTimer=0,fade;
  let interval=15;
  const smooth=u=>u*u*(3-2*u);
  function displayRig() {
    const label=outline?(zh?'切换到三维网格':'Show 3D mesh'):(zh?'查看关节骨架':'Show joint skeleton');
    rig.title=label;
    rig.setAttribute('aria-label',label);
    rig.setAttribute('aria-pressed',String(outline));
  }
  function changeRig() {
    rigTimer=0;
    outline=!outline;
    fade={from:blend,to:Number(outline),elapsed:0};
    displayRig();
  }
  function draw() {
    const run=scene===scenes.stride;
    let index=0;
    while(index<poses.length-1 && progress>=scene.edges[index+1]) index++;
    if(frame!==index) {
      frame=index;
      poses.forEach((pose,i)=>pose.setAttribute('aria-pressed',String(i===frame)));
      if(run) {
        const [x,y]=scene.shoulders[frame];
        marker.style.left=x+'%';
        marker.style.top=y+'%';
        marker.hidden=frame===2;
      }
    }
    if(model) {
      const start=performance.now();
      model.draw(progress,angle,blend,playing && !drag && !reduce.matches && !navigator.connection?.saveData);
      // A slower device may drop paints, but never stretches a gesture.
      if(performance.now()-start>10) interval=31;
    }
    head.style.transform='translateX('+100*progress+'%)';
    const percent=Math.round(progress*100);
    const label=scene.labels[frame]+' · '+percent+'%';
    if(range.getAttribute('aria-valuetext')!==label) range.setAttribute('aria-valuetext',label);
    range.value=Math.round(progress*1000);
    if(run) {
      scanner.style.transform='translateX('+(100*progress-50)+'%)';
      orbit.style.transform='rotate('+(progress*360-67)+'deg)';
    }
  }
  // One clock advances playback, camera and both representations. Manual
  // changes may animate at a frozen pose without starting playback.
  function update(dt) {
    if(playing) {
      progress=(progress+dt/scene.duration)%1;
      if(!reduce.matches && model && !drag) {
        rigTimer+=dt;
        if(rigTimer>=cadence.switchRig) changeRig();
        hold=Math.max(0,hold-dt);
        if(!spin && !hold) {
          if(scene===scenes.stride) angle=(angle+dt*tau/cadence.orbit)%tau;
          else {
            // Sweep through a shallow arc so neither participant masks the
            // other. A manual orbit recenters smoothly when it is released.
            phase=(phase+dt*tau/cadence.sweep)%tau;
            const diff=.51*Math.sin(phase)-angle;
            angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt/510));
          }
        }
      }
    }
    if(spin) {
      spin.elapsed+=dt;
      const u=reduce.matches?1:Math.min(1,spin.elapsed/500);
      angle=spin.from+spin.delta*(1-(1-u)**3);
      if(u===1) spin=null;
    }
    if(fade) {
      fade.elapsed+=dt;
      const u=reduce.matches?1:Math.min(1,fade.elapsed/cadence.blend);
      blend=fade.from+(fade.to-fade.from)*smooth(u);
      if(u===1) fade=null;
    }
  }
  function tick(now) {
    raf=null;
    if(lastTime===null) lastTime=now;
    const dt=now-lastTime;
    if(dt>=interval) {
      lastTime=now;
      update(Math.min(100,dt));
      draw();
    }
    queue();
  }
  function queue() {
    if(raf || (!playing&&!spin&&!fade) || !visible || document.hidden || covered) return;
    raf=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);
    raf=null;lastTime=null;
    const state=playing?'pause':progress===1?'replay':'play';
    play.dataset.state=state;
    play.setAttribute('aria-label',states[state]);
    play.title=states[state];
    study.classList.toggle('at-rest',!playing && (progress===0 || progress===1));
    study.classList.toggle('playing',playing && visible && !document.hidden && !covered);
    if(reduce.matches && (spin||fade)) {update(0);draw();}
    queue();
  }
  rig.addEventListener('click',()=>{changeRig();sync();});
  function rotateBy(delta) {
    spin={from:angle,delta,elapsed:0};
    hold=3500;
    sync();
  }
  turn.addEventListener('click',()=>rotateBy(scene===scenes.stride?Math.PI/2:angle>0?-.86:.86));
  turn.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault();
      rotateBy(e.key==='ArrowRight'?Math.PI/8:-Math.PI/8);
    } else if(e.key==='Home') {
      e.preventDefault();
      const d=scene.initial-angle;
      rotateBy(Math.atan2(Math.sin(d),Math.cos(d)));
    }
  });
  track.addEventListener('pointerdown',e=>{
    dragged=false;
    if(!model || e.button!==0 || !e.isPrimary) return;
    spin=null;
    drag={id:e.pointerId,x:e.clientX,start:angle,width:track.clientWidth};
    e.target.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)<5 && !dragged) return;
    dragged=true;
    angle=drag.start+dx*tau/drag.width;
    if(!playing) draw();
  });
  track.addEventListener('lostpointercapture',()=>{
    if(dragged) hold=3000;
    drag=null;
  });
  track.addEventListener('click',e=>{
    if(dragged && e.detail) {e.preventDefault();e.stopPropagation();}
    dragged=false;
  },true);
  function seek(t) {
    playing=false;progress=t;
    spin=null;
    draw();sync();
  }
  const observer='ResizeObserver' in window && new ResizeObserver(()=>{
    if(model && scene.canvas.clientWidth) {model.resize();draw();}
  });
  function selectScene(name,start=0) {
    const run=name==='stride';
    if(scene) study.classList.add('changed');
    scene=scenes[name];
    study.classList.toggle('paired',!run);
    get('.stride').hidden=!run;
    get('.interaction').hidden=run;
    if(scene.model===undefined) {
      scene.model=window.createMotionModel?.(scene.canvas,!run) || null;
      if(run) {
        // Keep the gait plate out of the initial network requests.
        const plate=get('.stride template');
        if(!scene.model) {
          plate.content.querySelector('source').remove();
          const img=plate.content.querySelector('img');
          img.removeAttribute('srcset');
          img.src=img.dataset.fallback;
        }
        plate.replaceWith(plate.content);
      } else if(!scene.model) {
        scene.canvas.hidden=true;
        const img=get('.interaction img');
        img.hidden=false;img.src=img.dataset.src;
      }
    }
    model=scene.model;
    model?.resize();
    if(observer) {observer.disconnect();observer.observe(scene.canvas);}
    rig.hidden=turn.hidden=!model;
    for(const btn of buttons) btn.setAttribute('aria-pressed',String(btn.dataset.scene===name));
    poses=scene.labels.map((label,i)=>{
      const b=document.createElement('button');
      b.type='button';b.className='pose';
      b.setAttribute('aria-label',label);
      b.style.left=100*scene.edges[i]+'%';
      b.style.width=100*(scene.edges[i+1]-scene.edges[i])+'%';
      b.addEventListener('click',()=>seek(scene.centers[i]));
      return b;
    });
    track.replaceChildren(...poses);
    frame=-1;
    angle=scene.initial;
    phase=-.49;
    progress=start;
    rigTimer=hold=0;
    spin=drag=fade=null;
    blend=Number(outline);
    draw();sync();
  }
  for(const btn of buttons) btn.addEventListener('click',()=>{
    if(scene!==scenes[btn.dataset.scene]) selectScene(btn.dataset.scene);
  });
  range.addEventListener('input',()=>seek(Number(range.value)/1000));
  play.addEventListener('click',()=>{
    if(progress>=1) progress=0;
    playing=!playing;
    if(!playing) draw();
    sync();
  });
  reduce.addEventListener('change',()=>{if(reduce.matches) seek(progress);});
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting && entry.intersectionRatio>=.12;
      sync();
    },{threshold:[0,.12]}).observe(study);
  }
  const dialogs=[...document.querySelectorAll('dialog')];
  const dialogObserver=new MutationObserver(()=>{
    covered=dialogs.some(d=>d.open);
    sync();
  });
  for(const dialog of dialogs) dialogObserver.observe(dialog,{attributes:true,attributeFilter:['open']});
  get('.study-controls').hidden=false;
  displayRig();
  // Start with bubbles in flight, or hold the reach for a static opening.
  const opening=document.documentElement.classList.contains('premiere');
  selectScene('interaction',playing ? (opening ? .27 : .42) : .59);
})();
