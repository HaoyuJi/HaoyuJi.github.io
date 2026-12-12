const red='#fa3926',ink='#111519',white='#f6f2e7',steel='#96a6af';
const rnd=n=>+n.toFixed(1);
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rect=(x,y,w,h,c,a=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${a}"/>`;
const disk=(x,y,r,c,attr='')=>`<circle cx="${rnd(x)}" cy="${rnd(y)}" r="${r}" fill="${c}" ${attr}/>`;
const path=(d,c,attr='')=>`<path d="${d}" fill="${c}" ${attr}/>`;
const line=(d,c,w=1,a=1,attr='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" opacity="${a}" ${attr}`);
const group=(children,transform='',a=1)=>`<g transform="${transform}" opacity="${a}">${children}</g>`;
const link=pts=>'M'+pts.map(p=>p.map(rnd).join(' ')).join('L');
const curve=(n,fn)=>link(Array.from({length:n},(_,i)=>fn(i/(n-1))));
const size=(x,y,s=1)=>`translate(${x} ${y}) scale(${s})`;
const label=(x,y,s,text,c)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${s}" font-family="Arial,Helvetica,sans-serif" font-weight="900" letter-spacing="-1">${text}</text>`;
const crosses=(pts,c)=>line(pts.map(([x,y])=>`M${x-5} ${y}h10m-5 -5v10`).join(''),c,1.2);
const grad=(id,a,b,x=0,y=1)=>`<linearGradient id="${id}" x2="${x}" y2="${y}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

// Silhouette, penumbra and edge light. Local limb space has a 100-unit axis.
// Width stays independent of the projected length of a foreshortened bone.
const cuts={
  thigh:['M-13 1Q2-32 43-23L83-15Q118-13 110 8Q104 19 89 15Q62 12 33 19Q-14 27-13 1Z','M-7-10L33-22 82-14 101-5 71-5 45 6Z','M14-21L37-23 78-14 40-17Z'],
  calf:['M-10 0Q-6-18 10-14Q39-12 66-8L101-6 104 7Q71 6 42 13Q14 21-10 0Z','M2 5L20-9 91-5 43 1 31 11Z','M5-12L19-13 66-7 18-9Z'],
  arm:['M-19 2Q-19-20 16-17L55-12Q70-14 87-10L105-8Q117 4 101 9L65 12Q52 18 32 13Q4 18-19 2Z','M-14 0L8-15 31-14 64-6 88-8 99 0 46-1 32 6Z','M-5-10L10-16 24-15 36-9 16-12Z'],
  fore:['M-11 0Q-8-14 19-12Q46-12 64-8L101-5 101 6Q82 6 58 11Q6 18-11 0Z','M-4 1L25-11 91-5 53-2 29 4Z','M4-9L20-12 56-8 25-8Z']
};
const charcoal=[ink,'#464e52','#9dabb1'];
const ash=['#797f7e','#bfc6c4',white];
const flame=['#ad201c',red,'#ff9674'];
const darkRed=['#5d161a','#961f1d','#ef3e28'];
const flat=c=>[c,c,c];
const add=(p,x,y)=>[p[0]+x,p[1]+y];
function axis(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  return `translate(${a}) rotate(${rnd(Math.atan2(dy,dx)*180/Math.PI)}) scale(${(Math.hypot(dx,dy)/100).toFixed(3)} 1)`;
}
function segment(a,b,kind,tones,details){
  const parts=cuts[kind];
  return group(path(parts[0],tones[0])+(details?path(parts[1],tones[1])+path(parts[2],tones[2]):''),axis(a,b));
}
function human(p,{tones=charcoal,bones=white,nodes=red,nearArm,details=true,rig=true}={}){
  const [shade,tone,edge]=tones;
  const [shoulder,head,knee,ankle,heelAngle,knee2,ankle2,heelAngle2,elbow,wrist,elbow2,wrist2]=p;
  const hip=[0,0],farHip=[9,0],farShoulder=add(shoulder,12,1);
  const skin=(points,color,thickness=2)=>rig?line(link(points),color,thickness):'';
  function leg(h,k,a,r,colors) {
    const boot=path('M-12-7L5-8 16-2 43 4 48 10 45 14H24L4 11-13 12-16 6Z',colors[0])+
      (details?path('M-9-4L4-7 20 0 9 2 2 6Z',colors[1])+path('M-12 10L12 9 43 11 43 13H26L-10 11Z',colors[2]):'');
    return segment(h,k,'thigh',colors,details)+segment(k,a,'calf',colors,details)+group(boot,`translate(${a}) rotate(${r})`);
  }
  function arm(s,e,w,colors) {
    const hand=path('M94-5L116-9 136-5 140 1 129 10 111 9 98 5Z',colors[0])+
      (details?path('M102-5L116-8 135-4 126-3 115 1Z',colors[1]):'');
    return segment(s,e,'arm',tones,details)+segment(e,w,'fore',colors,details)+group(hand,axis(e,w));
  }
  const torso=group(
    path('M-16-9L-2-18 18-18 30-27 50-27Q66-36 92-29Q112-28 114-8L116 9Q102 41 78 33L36 23 7 24Q-22 19-16-9Z',shade)+
    (details?path('M10-15L54-26 78-24 64-14 44 4 29 2Z M80 15L109-9 104 13 93 26 76 30Z',tone)+
      path('M24-24L49-27 79-32 70-27 55-24Z M76 30L95 25 80 33 52 24Z',edge):''),axis(hip,shoulder));
  const skull=group(path('M-18-2Q-20-23-3-25Q13-28 20-15L19-5 17-2 23 6 18 7 16 15 12 22Q9 24-1 19L-11 13Z',shade)+
    (details?path('M-12-17L-2-24 14-20 19-13 16-8 2-8-1 0-9-2Z M3 3L17 0 19 6 14 7 14 15 7 12Z',tone)+
      path('M-14-15L-5-24 5-24 15-18 1-20Z M12 2L18 0 22 6 18 6Z',edge):''),size(...head));
  const far=details?[shade,shade,tone]:tones;
  return leg(farHip,knee2,ankle2,heelAngle2,far)+arm(farShoulder,elbow2,wrist2,far)+
    line(link([shoulder,add(head,-5,4)]),shade,29)+skull+torso+
    leg(hip,knee,ankle,heelAngle,tones)+arm(shoulder,elbow,wrist,nearArm||tones)+
    skin([ankle2,knee2,farHip,farShoulder,elbow2,wrist2],bones,1.2)+
    skin([ankle,knee,hip,shoulder,elbow,wrist],bones,2.3)+skin([shoulder,head],bones,1.35)+
    (rig?[ankle2,knee2,elbow2,wrist2,ankle,knee,hip,shoulder,elbow,wrist].map((q,i)=>disk(...q,i<4?3.4:4.8,nodes,`stroke="${bones}" stroke-width="1.6"`)).join(''):'');
}
const poses=[
  [[10,-101],[21,-143],[33,79],[-40,125],47,[-39,72],[-29,158],3,[-22,-44],[23,1],[48,-47],[84,-17]],
  [[18,-103],[30,-144],[56,58],[77,140],-11,[-26,80],[-85,139],52,[-23,-50],[9,1],[58,-49],[111,-68]],
  [[27,-98],[45,-139],[-33,73],[-108,49],81,[74,45],[134,110],-17,[80,-58],[129,-101],[-13,-65],[-42,-8]],
  [[39,-98],[63,-137],[82,23],[68,111],19,[-57,65],[-144,76],62,[-16,-61],[-34,-2],[105,-62],[154,-103]],
  [[19,-99],[35,-141],[27,81],[10,171],1,[-22,72],[-102,42],70,[1,-34],[51,-18],[64,-49],[108,-78]]
];

function lagrangian(){
  // The three stride lengths grow as the eye moves along the force curve.
  const signal=curve(100,t=>[800*t,402+Math.sin(t*26-1)*13+9*Math.cos(46*t)-37*Math.exp(-((t-.74)**2)/.0017)]);
  const tr=['M-12 276C170 280 335 192 527 47','M85 340Q345 300 630 61',signal];
  const track=series(19,i=>line(`M0 ${325+i*3}L800 ${78+i*8}`,i%5===0?white:ink,.7,.4));
  const fig=group(human(poses[2],{tones:['#0b0d10','#586064','#cbd2d3']}),size(468,228,1.23));
  const stripes=series(28,i=>rect(345-(i*21)%135,126+i*6,(i*13)%105+60,i%4===0?4:1,ink,.75));
  return {traces:tr,body:
    `<defs>${grad('sep','#ff4926','#dd1414',.26,1)}
      <clipPath id="smear"><path d="M285 106H700v10H285ZM315 137H700v7H315ZM320 196H700v14H320ZM300 257H700v7H300ZM310 270H740v4H310Z"/></clipPath>
      <g id="athlete">${fig}</g></defs>`+
    rect(0,0,800,444,'url(#sep)')+disk(542,160,202,white)+
    path('M0 0H298L0 161Z',ink)+path('M0 168L310 0H324L0 175Z',ink)+
    path('M0 383L800 191V444H0Z',ink)+path('M0 370L800 170V180L0 381Z',white)+
    path('M343 313L800 215V290L611 295Z','#343c40')+
    path('M519 268L800 194V222L543 282Z M545 287L800 248V316L567 323Z M580 336L800 324V354L604 360Z','#5c6464')+
    track+stripes+
    group(human(poses[0],{rig:false,details:false,tones:flat('#851815')}),size(92,276,.55))+
    group(human(poses[1],{tones:darkRed,details:false,bones:'#ff9b70',nodes:ink}),size(203,248,.77))+
    group(human(poses[2],{tones:flame,details:false,rig:false}),size(389,235,1.16))+
    `<g clip-path="url(#smear)"><use href="#athlete" x="-65" opacity=".53"/></g>`+
    line(tr[0],ink,1.5)+line(tr[1],ink,1,.65,'stroke-dasharray="3 5"')+
    `<use href="#athlete"/>`+
    line('M0 402H800',white,.9,.39)+line(signal,white,2)+
    series(90,i=>rect(i*9,402,2,rnd(5+Math.abs(Math.sin(i*.25)*Math.sin(i*.16+.8)*24)),i>57&&i<72?red:white,.74))+
    line('M523 0V445',red,1,.7)+line('M672 20V414',white,.8,.45,'stroke-dasharray="3 6"')+
    crosses([[32,28],[765,413],[765,28]],white)
  };
}

function scalpel(){
  const ridge=(j)=>{
    const v=j/49, band=(t,m,s)=>Math.exp(-(((t-m)/s)**2));
    return curve(88,t=>{
      const peak=194*band(t,.51+.05*Math.sin(v*5),.1)+97*band(t,.26+.035*Math.cos(v*4),.062)+143*band(t,.78-.06*v,.083);
      return [rnd(8+805*t-100*(1-v)),271+132*v-83*t-peak*(1-.46*v)+Math.sin(t*45+3*v)*12*Math.sin(t*8-3*v)];
    });
  };
  const slices=series(50,i=>path(ridge(i)+'L850 500H-110Z',ink,`stroke="${i>33?'#899ca7':white}" stroke-width="${i%8===0?2.6:1.45}"`));
  const tr=[ridge(4),ridge(21),ridge(39)];
  return {traces:tr,body:`<defs>
    <g id="spectra">${slices}</g>
    <clipPath id="cut"><path d="M438-1H535L367 445H270Z"/></clipPath>
    ${grad('beam','#ed3023','#ff754a',.8,.4)}
    </defs>`+
    rect(0,0,800,444,ink)+disk(573,108,222,red)+
    series(18,i=>line(`M${i*46} 0L${i*46-166} 444`,'#a4b8be',.65,.35))+
    line('M0 126L800 52M0 169L800 96M0 214L800 139',white,.6,.65)+
    `<use href="#spectra"/>`+
    path('M435 0H539L372 444H267Z','url(#beam)')+
    `<g clip-path="url(#cut)"><use href="#spectra" x="14" y="-31"/></g>`+
    path('M441 0H513L346 444H274Z',red,'opacity=".83"')+
    line('M516 0L350 444',white,4)+line('M524 0L358 444',ink,1.3)+
    series(46,i=>line(`M${rnd(638+i*3.3)} 56v${rnd(20+18*Math.cos(i*.24)+12*(i%2))}`,ink,1.9,.92))+
    crosses([[31,28],[769,410],[769,28],[31,410]],white)
  };
}

function language(){
  const traces=['M34 347L685 41','M156 373L800 72','M411 362L800 184'];
  const steps=series(3,i=>{
    const left=i*239-21,top=368-i*52;
    return group(path('M0 0L100-35H335L239 0Z','#b5babb')+
      path('M0 0H239V300H0Z',i===1?'#222a30':ink)+
      path('M239 0L335-35V267L239 300Z','#464f56')+
      path('M38-10L97-22 185-12 161-6Z',ink)+
      label(24,51,34,['STEP','RUN','REACH'][i],i===1?'#ff583a':white),size(left,top));
  });
  const reaching=[[17,-101],[32,-143],[13,82],[18,167],0,[-27,81],[-60,158],12,[76,-124],[111,-178],[-19,-40],[2,19]];
  const figures=[[poses[1],114,261,.65],[poses[4],353,186,.71],[reaching,581,146,.675]];
  return {traces,body:
    rect(0,0,800,444,white)+path('M0 0H595L0 281Z',red)+path('M424 0H800V444H655Z',ink)+
    path('M453 0H752V333Z',red)+rect(713,0,9,330,white)+
    series(25,i=>line(`M0 ${292+i*4}L${611+i*8} 0`,ink,.8,.48))+
    steps+figures.map(([p,x,y,s],i)=>group(human(p,{tones:i===2?ash:charcoal,bones:i===2?ink:white,nodes:i===2?white:red}),size(x,y,s))).join('')+
    traces.map(d=>line(d,white,1.4,.55)).join('')+
    line('M54 65V33H177M244 35H307V122M32 262V317H59',white,2)+
    crosses([[663,24],[422,142],[748,368]],white)
  };
}

function relation(){
  const focal=[514,205], ring=(a,r)=>[rnd(focal[0]+r*Math.cos(a)),rnd(focal[1]+r*Math.sin(a))];
  const nodes=Array.from({length:18},(_,i)=>ring(i*Math.PI/9,150+23*Math.sin(i*3.5)));
  const edges=nodes.map((p,i)=>link([p,nodes[(i+7)%18],nodes[(i+5)%18]])).join('');
  const connectors=['M115 95Q316 36 515 206','M200 207Q351 168 649 272','M290 105Q355 192 412 298','M96 343Q330 432 584 103'];
  const pose=[[11,-103],[22,-145],[32,79],[53,157],0,[-15,82],[-38,165],7,[70,-80],[126,-137],[-29,-50],[4,-2]];
  return {traces:connectors,body:rect(0,0,800,444,ink)+
    path('M0 0H350L99 444H0Z',red)+
    path('M0 0H223L0 383Z',white)+
    disk(...focal,184,'none',`stroke="${white}" stroke-width="18" stroke-dasharray="1 5" opacity=".6"`)+
    disk(...focal,138,red)+
    [39,60,93,140,172,214].map(r=>disk(...focal,r,'none',`stroke="${white}" opacity=".61"`)).join('')+
    line(edges,white,.94,.83)+
    series(18,i=>disk(...nodes[i],i%3===0?11:5,i%3===0?white:ink,`stroke="${i%3===0?ink:red}" stroke-width="2"`))+
    line('M218 205H820M514 0V413',white,1,.42)+
    group(human(pose,{tones:charcoal,bones:white,nodes:red}),size(106,258,1.44))+
    connectors.map((d,i)=>line(d,i===1?red:white,i===0?2.4:1.3)).join('')+
    disk(...focal,30,ink)+disk(...focal,8,white)+
    series(6,i=>rect(633+(i%2)*12,354+i*11,[133,92,128,62,98,72][i],6,i===3?red:white))+
    crosses([[34,34],[771,34],[514,406]],steel)
  };
}

function snippets(){
  // A diagonal strip of successive exposures interrupted by hard edit points.
  const trace=['M-15 214L811 21','M0 417L800 230','M0 351L800 162'];
  const frames=series(6,i=>{
    const c=[ink,white,red,white,ink,red][i];
    return group(rect(0,0,163,244,c)+
      path('M0 210L163 171V244H0Z',i%2?ink:'#626c70','opacity=".24"')+
      group(human(poses[i%5],{tones:c===ink?ash:charcoal,bones:c===ink?ink:white,nodes:c===red?ink:red}),size(71,118,.62))+
      rect(0,236,163,8,c===red?white:red),`translate(${i*170-60} 0) skewY(13)`);
  });
  const perforations=series(32,i=>rect(i*30-54,-20,15,10,white)+rect(i*30-54,300,15,10,white));
  return {traces:trace,body:rect(0,0,800,444,white)+
    path('M0 0H800L0 192Z M0 444H800V245Z',red)+
    series(18,i=>line(`M0 ${19+i*5}L800 ${-162+i*5}`,ink,1.8))+
    group(rect(-65,-32,970,355,ink)+frames+perforations,'translate(-7 177) rotate(-13)')+
    line('M352 0V444M356 0V444',white,2)+
    path('M326 0H382L354 30Z M326 444H382L354 414Z',ink)+
    path('M594 444L800 368V444Z',ink)+
    series(12,i=>rect(683+i*9,421,4,13,i<7?white:red))
  };
}

function topology(){
  const tracks=Array.from({length:30},(_,i)=>{
    const k=i/29;
    return `M${342+2*i} ${69+i*9}C${524+i*3} ${Math.round(383-490*k)} ${641-i*7} ${Math.round(533-428*k)} 820 ${Math.round(26+367*k)}`;
  });
  const tr=[tracks[3],tracks[14],tracks[24]];
  const body=group(human(poses[3],{tones:charcoal,bones:white,nodes:red}),size(209,278,1.42));
  return {traces:tr,body:rect(0,0,800,444,red)+
    path('M325 0H800V444H488Z',white)+path('M0 0H86L0 205Z',ink)+
    disk(226,236,191,ink)+
    disk(226,236,199,'none',`stroke="${ink}" stroke-width="2"`)+
    series(13,i=>line(`M${22+i*28} 0L${189+i*28} 444`,white,.9,.38))+
    rect(226,7,1,420,white,.64)+rect(28,236,414,1,white,.64)+
    tracks.map((d,i)=>line(d,i%7===0?red:ink,i%7===0?5:1.8)).join('')+
    series(8,i=>disk(588+i*27,167+Math.cos(i*1.3)*66,5+i,red))+
    body+line('M319 0L483 444',ink,2)+
    crosses([[54,49],[746,397]],ink)
  };
}

function part(){
  const lifting=[
    [4,-35,27,26],
    [52,-39,111,-80],
    [79,-107,100,-171]
  ];
  const tr=['M105 254Q245 183 485 142','M437 131Q617 40 692 58','M71 401H750'];
  const figs=lifting.map(([ex,ey,wx,wy],i)=>{
    const pose=[[3,-99],[15,-141],[25,79],[30,165],0,[-16,81],[-28,164],6,[ex,ey],[wx,wy],[-24,-33],[-17,27]];
    return group(human(pose,{tones:i===1?ash:charcoal,nearArm:flame,bones:i===1?ink:white,nodes:red})+
      line(link([pose[8],pose[9]]),white,3)+disk(wx,wy,6,white,`stroke="${red}" stroke-width="3"`),size(125+i*223,232,.98));
  }).join('');
  return {traces:tr,body:rect(0,0,800,444,white)+
    path('M227 0H453L516 444H290Z',ink)+
    path('M0 277L800 4V71L0 344Z',red)+
    series(3,i=>disk(138+i*223,228,102,'none',`stroke="${steel}" stroke-dasharray="1 4" stroke-width="5"`))+
    figs+line(tr[2],steel,2)+
    series(3,i=>rect(88+i*223,409,89,6,red))+
    crosses([[32,30],[768,410]],ink)
  };
}

export default {
  lady:lagrangian(), 'spectral-scalpel':scalpel(), lasau:language(),
  'relational-graph':relation(), 'snippet-transformer':snippets(),
  'topology-motion':topology(), 'part-motion-learning':part()
};

export { human, poses };
