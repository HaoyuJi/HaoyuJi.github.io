(() => {
  const atlas=document.getElementById('atlas');
  const zh=document.documentElement.lang.startsWith('zh');
  const t=(cn,en)=>zh?cn:en;
  const names=[
    ['动作分割','Segmentation'],['语言与运动','Language & motion'],
    ['行为评估','Assessment'],['水下检测','Underwater vision'],['视觉感知','Visual perception']
  ];
  // Editorial subject tags, never citation or impact data.
  const groups=[
    {'lady':'LaDy','spectral-scalpel':'Spectral','snippet-transformer':'ME-ST','supervised-contrastive':'Contrast','multiscale-segmentation':'MSTAS','multigranularity':'Scale'},
    {'relational-graph':'TRG-Net','lasau':'LaSA','topology-motion':'TMD','part-motion-learning':'LPL'},
    {'behavioral-biomarkers':'LAPS-AS','balance-assessment':'Balance','visual-cognition':'Cognition','affective-imitation':'Imitation'},
    {physflownet:'PhysFlow',dofa:'DoFA',ancnet:'ANCNet'},
    {'dual-loss':'Pose',grouptrack:'GroupTrack',hkafer:'HKAFER','dynamic-memory':'Memory'}
  ];
  const cross=[['lady','topology-motion'],['multiscale-segmentation','dynamic-memory'],
    ['part-motion-learning','behavioral-biomarkers'],['affective-imitation','hkafer'],
    ['dual-loss','snippet-transformer'],['visual-cognition','hkafer'],['lasau','behavioral-biomarkers']];
  const papers=[...document.querySelectorAll('#all .paper-card')].map((card,i)=>{
    const {paper:id,role,year}=card.dataset;
    const group=groups.findIndex(g=>g[id]);
    return {card,id,role,year,group:group<0?4:group,name:groups[group]?.[id]||year,
      index:String(i+1).padStart(2,'0'),title:card.querySelector('h3').textContent};
  });
  const roles={first:t('一作及共一','First / co-first'),corresponding:t('通讯作者','Corresponding'),coauthor:t('其他合著','Co-author')};
  const find=id=>papers.find(p=>p.id===id);
  const params=new URLSearchParams(location.search);
  let selected=find(params.get('node')||history.state?.paperNode)||papers[0];
  let sort=params.get('layout')||history.state?.atlasSort||'topic';
  if(!['year','role','topic'].includes(sort)) sort='topic';
  let graph,preview,lines=[],compact=false,shown;
  function paint(p) {
    if(p===shown) return;
    shown=p;
    const related=new Set([p]);
    for(const {a,b,path} of lines) {
      const hot=a===p||b===p;
      if(hot){related.add(a);related.add(b);}
      path.classList.toggle('hot',hot);
    }
    for(const item of papers) {
      item.button.classList.toggle('active',item===p);
      item.button.classList.toggle('muted',!related.has(item));
      item.button.setAttribute('aria-pressed',String(item===selected));
    }
    const clone=selector=>p.card.querySelector(selector).cloneNode(true);
    const link=clone('.thumb');
    link.className='atlas-cover';
    link.querySelector('img').loading='eager';
    link.querySelector('.signal-trace')?.remove();
    const actions=clone('.card-links');
    actions.querySelector('.method-peek')?.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
      e.preventDefault();p.card.querySelector('.method-peek').click();
    });
    const label=document.createElement('strong');
    label.textContent=p.index+'  /  '+t(...names[p.group]);
    const shortcut=atlas.querySelector('.atlas-mobile');
    shortcut.textContent=p.index+' / '+p.title+' ↗';
    shortcut.href=link.href;
    preview.replaceChildren(label,link,clone('.paper-meta'),clone('h3'),clone('.card-summary'),actions);
  }
  function save() {
    const url=new URL(location.href);
    url.hash='atlas';
    url.searchParams.set('node',selected.id);
    if(sort==='topic') url.searchParams.delete('layout');
    else url.searchParams.set('layout',sort);
    history.replaceState({...history.state,paperNode:selected.id,atlasSort:sort},'',url);
    const language=document.querySelector('[data-lang-switch]');
    const twin=new URL(language.href);
    twin.search=url.search;twin.hash=url.hash;language.href=twin;
  }
  function render() {
    const key=p=>sort==='topic'?p.group:sort==='year'?p.year:p.role==='co-first'?'first':p.role;
    const buckets=new Map();
    for(const p of papers) {
      const k=key(p);
      if(!buckets.has(k)) buckets.set(k,[]);
      buckets.get(k).push(p);
    }
    const entries=[...buckets];
    if(sort==='topic') entries.sort(([a],[b])=>a-b);
    if(sort==='role') entries.sort(([a],[b])=>Object.keys(roles).indexOf(a)-Object.keys(roles).indexOf(b));
    for(const b of atlas.querySelectorAll('[data-sort]')) b.setAttribute('aria-pressed',String(b.dataset.sort===sort));
    const svg=graph.querySelector('svg');
    graph.querySelectorAll('strong').forEach(n=>n.remove());
    svg.replaceChildren();lines=[];
    function join(a,b,weak=false) {
      if(!a||!b) return;
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      const bend=Math.abs(b.y-a.y)<35 ? -Math.min(65,Math.abs(b.x-a.x)*.17) : (b.y-a.y)*.62;
      const endBend=Math.abs(b.y-a.y)<35 ? bend : -bend;
      path.setAttribute('d','M'+a.x+' '+a.y+' C'+a.x+' '+(a.y+bend)+' '+b.x+' '+(b.y+endBend)+' '+b.x+' '+b.y);
      if(weak) path.setAttribute('stroke-dasharray','4 5');
      lines.push({a,b,path});svg.append(path);
    }
    // Rows break into lanes on phones, keeping a 40px target even for large groups.
    const cols=compact?5:6;
    const rows=entries.reduce((n,[,items])=>n+Math.ceil(items.length/cols),0);
    const spatial=sort==='topic'&&!compact;
    const height=spatial?545:rows*(compact?60:74)+entries.length*30+14;
    const width=compact?350:720;
    graph.style.height=height+'px';
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    // Node positions in a common 720 x 545 space, around five topic orbits.
    const orbits=[
      [184,151,138,72],[525,122,121,63],[555,370,112,78],
      [142,411,105,77],[340,305,98,60]
    ];
    let y=0;
    for(const [k,items] of entries) {
      const label=document.createElement('strong');
      label.textContent=sort==='topic'?t(...names[k]):sort==='role'?roles[k]:k;
      if(spatial && k===3) label.textContent=t('水下检测','Underwater');
      if(spatial && k===4) label.textContent=t('视觉感知','Vision');
      label.style.top=(y+8)+'px';graph.append(label);
      if(spatial) {
        const [cx,cy,rx,ry]=orbits[k];
        const ring=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
        for(const [key,v] of Object.entries({cx,cy,rx,ry}))ring.setAttribute(key,v);
        svg.append(ring);
        label.style.cssText='left:'+cx/width*100+'%;top:'+(cy-7)+'px;translate:-50%;white-space:nowrap';
      }
      const lanes=Math.ceil(items.length/cols),step=Math.ceil(items.length/lanes);
      y+=30;
      items.forEach((p,i)=>{
        const j=i%step,lane=Math.floor(i/step),n=Math.min(step,items.length-lane*step);
        const offset=lane%2?n-1-j:j;
        p.x=(offset+.5)*width/n;
        p.y=y+(lane+.45)*(compact?60:74)+(compact?0:(offset%2?7:-7));
        if(spatial){
          const [cx,cy,rx,ry]=orbits[k];
          const angle=2*Math.PI*Object.keys(groups[k]).indexOf(p.id)/items.length-Math.PI/2;
          p.x=cx+rx*Math.cos(angle);p.y=cy+ry*Math.sin(angle);
        }
        p.button.style.left=p.x/width*100+'%';p.button.style.top=p.y+'px';
      });
      y+=lanes*(compact?60:74);
    }
    for(const g of groups) {
      const members=Object.keys(g).map(find).filter(Boolean);
      members.slice(1).forEach((p,i)=>join(members[i],p));
      if(members.length>3) join(members[0],members.at(-1),true);
    }
    for(const [a,b] of cross) join(find(a),find(b),true);
    shown=null;paint(selected);
  }
  function init() {
    if(graph) {paint(selected);return;}
    atlas.innerHTML=`<div class="atlas-bar"><h3>${t('研究图谱','Research atlas')}</h3>
      <div><button data-sort="topic">${t('主题','Topic')}</button><button data-sort="year">${t('年份','Year')}</button><button data-sort="role">${t('署名','Role')}</button></div></div>
      <a class="atlas-mobile" lang="en"></a><div class="atlas-grid"><div class="constellation"><svg aria-hidden="true" preserveAspectRatio="none"></svg></div>
      <aside class="atlas-preview" aria-live="polite"></aside></div>
      <p class="atlas-note">${t('选择节点查看论文。连线表示研究主题关联，不代表引用关系。','Select a node to explore a paper. Lines indicate shared research themes, not citations.')}</p>`;
    graph=atlas.querySelector('.constellation');
    preview=atlas.querySelector('.atlas-preview');
    for(const p of papers) {
      const b=document.createElement('button');
      p.button=b;
      b.innerHTML='<i>'+p.index+'</i><span>'+p.name+'</span>';
      b.setAttribute('aria-label',p.index+' '+p.title);
      b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')paint(p);});
      b.addEventListener('focus',()=>paint(p));
      b.addEventListener('click',()=>{
        selected=p;
        paint(p);
        for(const item of papers) item.button.setAttribute('aria-pressed',String(item===selected));
        save();
      });
      graph.append(b);
    }
    graph.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')paint(selected);});
    graph.addEventListener('keydown',event=>{
      if(!event.key.startsWith('Arrow')) return;
      event.preventDefault();
      const current=papers.find(p=>p.button===event.target);
      if(!current)return;
      const axis=/Left|Right/.test(event.key)?'x':'y', other=axis==='x'?'y':'x';
      const sign=/Left|Up/.test(event.key)?-1:1;
      const cost=p=>sign*(p[axis]-current[axis])+2*Math.abs(p[other]-current[other]);
      papers.filter(p=>sign*(p[axis]-current[axis])>1).sort((a,b)=>cost(a)-cost(b))[0]?.button.focus();
    });
    graph.addEventListener('focusout',e=>{if(!graph.contains(e.relatedTarget))paint(selected);});
    for(const b of atlas.querySelectorAll('[data-sort]')) b.onclick=()=>{sort=b.dataset.sort;render();save();};
    compact=graph.clientWidth<480;
    render();
    new ResizeObserver(()=>{
      if(!graph.clientWidth || compact===(graph.clientWidth<480))return;
      compact=!compact;render();
    }).observe(graph);
  }
  document.querySelector('[data-view="atlas"]').hidden=false;
  atlas.addEventListener('showmap',init);
  if(!atlas.hidden) init();
})();
