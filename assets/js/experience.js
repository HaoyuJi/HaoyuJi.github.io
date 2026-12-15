(() => {
  const motion=matchMedia('(prefers-reduced-motion:no-preference)');
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const mark=document.querySelector('.premiere-mark');
  if(mark) {
    const remove=()=>{mark.remove();clearTimeout(fallback);};
    const fallback=setTimeout(remove,2400);
    mark.addEventListener('animationend',e=>{if(e.animationName==='curtain') remove();});
  }

  // Translate the control by only a fraction of the distance to its edge.
  let magnet,raf,x,y;
  const planes=document.querySelector('.planes');
  function clear() {
    if(magnet) magnet.style.translate='';
    magnet=null;
  }
  function update() {
    raf=0;
    if(document.hidden||!motion.matches) return;
    if(planes && !document.body.matches('.flow-paused,:has(dialog[open])')) {
      planes.style.translate=((x/innerWidth-.5)*16)+'px '+((y/innerHeight-.5)*12-scrollY/Math.max(1,document.documentElement.scrollHeight)*32)+'px';
    }
    if(!magnet) return;
    const rect=magnet.getBoundingClientRect();
    magnet.style.translate=(x-rect.x-rect.width/2)*.09+'px '+(y-rect.y-rect.height/2)*.16+'px';
  }
  document.addEventListener('pointermove',e=>{
    if(!fine.matches || !motion.matches || e.pointerType==='touch') return;
    const next=e.target.closest('.profile-links a,.search-trigger,.gallery-trigger,.resource-links .button,.figure-controls button');
    if(next!==magnet) {
      clear();magnet=next;
      magnet?.classList.add('magnet');
    }
    x=e.clientX;y=e.clientY;
    if(!raf) raf=requestAnimationFrame(update);
  },{passive:true});
  document.addEventListener('pointerleave',clear);
  window.addEventListener('scroll',()=>{
    clear();
    if(planes && fine.matches && motion.matches && x!=null && !raf) raf=requestAnimationFrame(update);
  },{passive:true});
  motion.addEventListener('change',clear);

  // Re-sample the paths drawn for each cover. Never paint over a paper figure.
  const samples=new Map();
  let owner,canvas,ctx,paths,kind,started,frame,last=0,aim=.5,visible=true;
  const detail=document.querySelector('.paper-mast .figure-trigger');
  const themes={
    lady:'dynamics','spectral-scalpel':'spectrum','relational-graph':'graph',lasau:'language',
    'part-motion-learning':'language','topology-motion':'graph','dual-loss':'graph',
    'snippet-transformer':'windows',multigranularity:'windows','multiscale-segmentation':'windows',
    'dynamic-memory':'windows','supervised-contrastive':'graph',
    physflownet:'water',dofa:'water',ancnet:'water',grouptrack:'track',
    'visual-cognition':'focus','behavioral-biomarkers':'windows',
    'affective-imitation':'focus',hkafer:'focus','balance-assessment':'dynamics'
  };
  const palettes=['#ff5f36','#b7ecff','#ffebbf'];
  const tau=2*Math.PI;
  function stop(){
    cancelAnimationFrame(frame);frame=0;
    canvas?.remove();owner=null;
  }
  function activate(node){
    if(!motion.matches || navigator.connection?.saveData || document.hidden || document.querySelector('dialog[open]')) return;
    if(node===owner) return;
    stop();
    const art=node.closest('[data-paper]');
    if(!art) return;
    paths=samples.get(art.dataset.paper)||[...node.querySelectorAll('.signal-trace path')].map(path=>{
      const length=path.getTotalLength();
      return Array.from({length:101},(_,i)=>path.getPointAtLength(length*i/100));
    });
    if(!paths.length) return;
    samples.set(art.dataset.paper,paths);
    canvas ||= document.createElement('canvas');
    canvas.className='kinetics';canvas.setAttribute('aria-hidden','true');
    canvas.width=node.clientWidth>550?1120:800;
    canvas.height=canvas.width*444/800;
    ctx=canvas.getContext('2d');
    if(!ctx) return;
    ctx.scale(canvas.width/800,canvas.width/800);
    owner=node;node.append(canvas);
    kind=themes[art.dataset.paper];
    started=performance.now();last=0;aim=.5;
    frame=requestAnimationFrame(draw);
  }
  function dot(x,y,r,color) {
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function draw(now) {
    if(!owner || !owner.isConnected || owner.closest('[hidden]')) return stop();
    if(now-last<32){frame=requestAnimationFrame(draw);return;}
    last=now;
    // A frame timestamp may precede an activation in the same refresh.
    const age=Math.max(0,now-started)/1000;
    const u=age/5;
    const intensity=Math.min(1,age*3,(6-age)*2);
    if(age>=6) return stop();
    ctx.clearRect(0,0,800,444);
    ctx.save();ctx.globalAlpha=intensity;
    ctx.lineWidth=1.6;
    for(const [j,pts] of paths.entries()){
      const n=Math.floor(((u*(kind==='track'?1.4:1)+j*.23)%1)*100);
      const {x,y}=pts[n], color=palettes[j%3];
      ctx.strokeStyle=color;
      ctx.beginPath();
      for(let k=Math.max(0,n-16);k<=n;k++) ctx.lineTo(pts[k].x,pts[k].y);
      ctx.stroke();
      dot(x,y,12,color+'35');dot(x,y,5,'#fff8df');
      if(kind==='graph' || kind==='dynamics') {
        for(let k=0;k<100;k+=12) {
          const q=pts[k],r=2+5*Math.exp(-Math.abs(k-n)*.18);
          dot(q.x,q.y,r,color);
        }
        if(kind==='dynamics') {
          ctx.beginPath();ctx.arc(x,y,13+8*Math.sin(age*5),0,tau);ctx.stroke();
        }
      }
      if(kind==='language'){
        ctx.font='bold 19px Consolas,monospace';
        const words=['joint','motion','action'];
        for(let k=0;k<3;k++) {
          const d=(u*2+k/3)%1;
          ctx.fillStyle='rgba(255,244,202,'+(Math.sin(d*Math.PI)*.82)+')';
          ctx.fillText(words[j%3],x+(1-d)*(k-1)*180,y-(1-d)*126);
        }
      }
      if(kind==='focus'||kind==='track'||kind==='windows') {
        const size=kind==='windows'?48+j*22:32;
        for(const a of [-1,1])for(const b of [-1,1]){
          const px=x+a*size,py=y+b*size;
          ctx.beginPath();ctx.moveTo(px,py-b*15);ctx.lineTo(px,py);ctx.lineTo(px-a*15,py);ctx.stroke();
        }
      }
    }
    if(kind==='water') {
      for(let i=0;i<42;i++){
        const h=(i*63+age*(8+i%15))%444;
        dot((i*173+Math.sin(i+h*.02)*12)%800,444-h,1+i%3,'#e3fbff95');
      }
      for(let i=0;i<6;i++){
        const x=130*i+60*Math.sin(i+age*.6);
        const ray=ctx.createLinearGradient(x,0,x-120,340);
        ray.addColorStop(0,'#b9f6ff2b');ray.addColorStop(1,'#88ffff00');
        ctx.fillStyle=ray;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+24,0);
        ctx.lineTo(x-35,380);ctx.lineTo(x-190,380);ctx.fill();
      }
    }
    if(kind==='spectrum'){
      const center=(.4*aim+.6*(.5-.5*Math.cos(age*1.35)))*800;
      for(let i=0;i<120;i++){
        const x=i*6.7;
        const h=120*Math.exp(-((x-center)**2)/16500)*(.65+.35*Math.sin(age*6+i));
        ctx.fillStyle='#fff5cc99';ctx.fillRect(x,222-h,2,2*h);
      }
      ctx.fillStyle='#fff6cca0';ctx.fillRect(center,0,2,444);
    }
    ctx.restore();
    frame=requestAnimationFrame(draw);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target===detail) visible=entry.isIntersecting;
      if(!entry.isIntersecting && entry.target===owner)stop();
      if(entry.isIntersecting && entry.target===detail) activate(detail);
    }
  });
  for(const node of document.querySelectorAll('.paper-card .thumb,.paper-mast .figure-trigger')){
    observer.observe(node);
    node.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')activate(node);});
    node.addEventListener('pointerleave',()=>{if(owner===node && node!==detail)stop();});
    if(node.closest('[data-paper]')?.dataset.paper==='spectral-scalpel')
      node.addEventListener('pointermove',e=>{if(owner===node)aim=e.offsetX/node.clientWidth;});
  }
  function sync(){
    if(!motion.matches||document.hidden||document.querySelector('dialog[open]')) stop();
    else if(detail && visible) activate(detail);
  }
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  const dialogs=new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributeFilter:['open']}));
})();
